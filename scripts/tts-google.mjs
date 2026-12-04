// Generate Thai narration per scene with Google Cloud Text-to-Speech.
// Usage: node scripts/tts-google.mjs <episodeId> [--force] [--list]
// Writes public/audio/<id>/sNN.mp3 and sNN.json in the same format as scripts/tts.mjs / tts-azure.mjs
// (text, characters, starts, ends, duration, hash), so timing and subtitles work unchanged.
//
// Voice and speed come from the episode JSON:
//   "voice": {"provider": "google", "name": "th-TH-Chirp3-HD-Kore", "rate": 1.0}
// rate is Google's speakingRate (0.25–2.0, 1.0 = normal).
// The key is read from GOOGLE_TTS_KEY; without it no key header is sent and the network
// proxy is expected to inject it (a Network secret on texttospeech.googleapis.com, header X-Goog-Api-Key).
//
// Timing: Standard / WaveNet / Neural2 voices return real word times (SSML marks via v1beta1 timepoints).
// Chirp 3: HD voices do not support SSML marks, so word times are estimated: words (Intl.Segmenter, Thai)
// are spread over the speech span found by ffmpeg silencedetect, weighted by length.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {execFileSync, spawnSync} from 'node:child_process';

const KEY = process.env.GOOGLE_TTS_KEY;
const API = 'https://texttospeech.googleapis.com';
const headers = {'Content-Type': 'application/json', ...(KEY ? {'X-Goog-Api-Key': KEY} : {})};

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const force = args.includes('--force');

if (args.includes('--list')) {
  const r = await fetch(`${API}/v1/voices?languageCode=th-TH`, {headers});
  const j = await r.json();
  if (!r.ok) {
    console.error(r.status, JSON.stringify(j).slice(0, 400));
    process.exit(1);
  }
  for (const v of j.voices ?? []) console.log(`${v.name}\t${v.ssmlGender}\t${v.naturalSampleRateHertz}`);
  process.exit(0);
}
if (!id) {
  console.error('usage: node scripts/tts-google.mjs <episodeId> [--force] | --list');
  process.exit(1);
}

const episode = JSON.parse(fs.readFileSync(`data/episodes/${id}.json`, 'utf8'));
const voice = {name: 'th-TH-Chirp3-HD-Kore', rate: 1.0, ...(episode.voice ?? {})};
const isChirp = /Chirp/i.test(voice.name);
const outDir = path.join('public', 'audio', id);
fs.mkdirSync(outDir, {recursive: true});

const hash = (s) => crypto.createHash('sha1').update(`google|${voice.name}|${voice.rate}|${s}`).digest('hex');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const seg = new Intl.Segmenter('th', {granularity: 'word'});
/** Words with their character offsets; whitespace / punctuation runs are dropped. */
const words = (text) => [...seg.segment(text)].filter((s) => s.isWordLike).map((s) => ({text: s.segment, at: s.index}));

const synth = async (text) => {
  const ws = words(text);
  let body;
  if (isChirp) {
    body = {input: {text}, voice: {languageCode: 'th-TH', name: voice.name}, audioConfig: {audioEncoding: 'MP3', speakingRate: voice.rate, sampleRateHertz: 24000}};
  } else {
    // a mark before every word, so the response gives each word's start time
    let ssml = '';
    let pos = 0;
    ws.forEach((w, k) => {
      ssml += esc(text.slice(pos, w.at)) + `<mark name="w${k}"/>` + esc(w.text);
      pos = w.at + w.text.length;
    });
    ssml += esc(text.slice(pos));
    body = {
      input: {ssml: `<speak>${ssml}</speak>`},
      voice: {languageCode: 'th-TH', name: voice.name},
      audioConfig: {audioEncoding: 'MP3', speakingRate: voice.rate, sampleRateHertz: 24000},
      enableTimePointing: ['SSML_MARK'],
    };
  }
  const r = await fetch(`${API}/${isChirp ? 'v1' : 'v1beta1'}/text:synthesize`, {method: 'POST', headers, body: JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${r.status} ${JSON.stringify(j).slice(0, 400)}`);
  const audio = Buffer.from(j.audioContent, 'base64');
  return {audio, ws, marks: j.timepoints ?? []};
};

const probe = (file) => {
  const duration = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
  // speech span = audio minus leading / trailing silence
  const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'silencedetect=n=-40dB:d=0.15', '-f', 'null', '-']).stderr.toString();
  const st = [...log.matchAll(/silence_start: ([\d.]+)/g)].map((m) => Number(m[1]));
  const en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
  let t0 = 0;
  let t1 = duration;
  if (st.length && st[0] < 0.05 && en.length) t0 = en[0];
  if (st.length && st[st.length - 1] > t0 && (en.length < st.length || en[en.length - 1] >= duration - 0.15)) t1 = st[st.length - 1];
  return {duration, t0, t1: Math.max(t1, t0 + 0.1)};
};

/** Character start/end times from word start times (each word lasts until the next one starts). */
const toCharTimes = (text, ws, wordStarts, speechEnd, duration) => {
  const starts = new Array(text.length).fill(-1);
  const ends = new Array(text.length).fill(-1);
  ws.forEach((w, k) => {
    const a = wordStarts[k];
    if (a == null) return;
    const b = Math.max(a + 0.05, wordStarts[k + 1] ?? speechEnd);
    const n = w.text.length;
    for (let c = 0; c < n; c++) {
      starts[w.at + c] = a + ((b - a) * c) / n;
      ends[w.at + c] = a + ((b - a) * (c + 1)) / n;
    }
  });
  let last = 0;
  for (let i = 0; i < text.length; i++) {
    if (starts[i] < 0) {
      let j = i + 1;
      while (j < text.length && starts[j] < 0) j++;
      starts[i] = j < text.length ? Math.max(last, starts[j] - 0.01) : last;
      ends[i] = starts[i];
    }
    last = ends[i];
  }
  ends[text.length - 1] = Math.max(ends[text.length - 1], duration);
  return {starts, ends};
};

for (const [i, scene] of episode.scenes.entries()) {
  const name = `s${String(i).padStart(2, '0')}`;
  const metaPath = path.join(outDir, `${name}.json`);
  const mp3Path = path.join(outDir, `${name}.mp3`);
  const h = hash(scene.narration);
  if (!force && fs.existsSync(metaPath) && fs.existsSync(mp3Path)) {
    const meta = JSON.parse(fs.readFileSync(metaPath, 'utf8'));
    if (meta.hash === h) {
      console.log(`${name}: cached (${meta.duration.toFixed(2)}s)`);
      continue;
    }
  }
  let r;
  for (let attempt = 1; ; attempt++) {
    try {
      r = await synth(scene.narration);
      break;
    } catch (e) {
      if (attempt >= 3 || /^40[013] /.test(e.message)) {
        console.error(`${name}: failed`, e.message);
        process.exit(1);
      }
      await new Promise((ok) => setTimeout(ok, 2000 * attempt));
    }
  }
  fs.writeFileSync(mp3Path, r.audio);
  const {duration, t0, t1} = probe(mp3Path);
  let wordStarts;
  if (!isChirp && r.marks.length) {
    wordStarts = [];
    for (const m of r.marks) wordStarts[Number(m.markName.slice(1))] = m.timeSeconds;
  } else {
    // estimate: spread words over the speech span, weighted by length (+1 for the gap between words)
    const total = r.ws.reduce((s, w) => s + w.text.length + 1, 0) || 1;
    let acc = 0;
    wordStarts = r.ws.map((w) => {
      const t = t0 + ((t1 - t0) * acc) / total;
      acc += w.text.length + 1;
      return t;
    });
  }
  const {starts, ends} = toCharTimes(scene.narration, r.ws, wordStarts, t1, duration);
  const meta = {hash: h, text: scene.narration, characters: scene.narration.split(''), starts, ends, duration, words: r.ws.length, timing: isChirp ? 'estimated' : 'marks'};
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  console.log(`${name}: ${duration.toFixed(2)}s, ${r.ws.length} words (${meta.timing})`);
}
