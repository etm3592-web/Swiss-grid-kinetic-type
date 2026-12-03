// Generate Thai narration per scene with Azure Speech (neural TTS + word boundaries).
// Usage: node scripts/tts-azure.mjs <episodeId> [--force]
// Writes public/audio/<id>/sNN.mp3 and sNN.json in the same format as scripts/tts.mjs
// (text, characters, starts, ends, duration, hash), so timing and subtitles work unchanged.
//
// Voice and speed come from the episode JSON: "voice": {"provider": "azure", "name": "th-TH-PremwadeeNeural", "rate": "+0%"}.
// The key is read from AZURE_SPEECH_KEY; without it a placeholder is sent and the network
// proxy is expected to inject the real key (a Network secret on <region>.tts.speech.microsoft.com; the account uses region eastasia).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sdk from 'microsoft-cognitiveservices-speech-sdk';

const KEY = process.env.AZURE_SPEECH_KEY ?? 'proxy-injected';
const REGION_ENV = process.env.AZURE_SPEECH_REGION;

const [id, flag] = process.argv.slice(2);
if (!id) {
  console.error('usage: node scripts/tts-azure.mjs <episodeId> [--force]');
  process.exit(1);
}
const force = flag === '--force';
const episode = JSON.parse(fs.readFileSync(`data/episodes/${id}.json`, 'utf8'));
const voice = {name: 'th-TH-PremwadeeNeural', rate: '+0%', region: 'eastasia', ...(episode.voice ?? {})};
const REGION = REGION_ENV ?? voice.region;
const outDir = path.join('public', 'audio', id);
fs.mkdirSync(outDir, {recursive: true});

const hash = (s) => crypto.createHash('sha1').update(`azure|${voice.name}|${voice.rate}|${s}`).digest('hex');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TICK = 1e7; // Azure reports offsets in 100 ns ticks

const synth = (text) =>
  new Promise((resolve, reject) => {
    const cfg = sdk.SpeechConfig.fromSubscription(KEY, REGION);
    cfg.speechSynthesisVoiceName = voice.name;
    cfg.speechSynthesisOutputFormat = sdk.SpeechSynthesisOutputFormat.Audio48Khz192KBitRateMonoMp3;
    cfg.setProperty(sdk.PropertyId.SpeechServiceResponse_RequestWordBoundary, 'true');
    cfg.setProperty(sdk.PropertyId.SpeechServiceResponse_RequestPunctuationBoundary, 'false');
    const s = new sdk.SpeechSynthesizer(cfg, null);
    const words = [];
    s.wordBoundary = (_, e) => {
      if (e.boundaryType === sdk.SpeechSynthesisBoundaryType.Word) words.push({text: e.text, t0: e.audioOffset / TICK, dur: (e.duration ?? 0) / TICK});
    };
    const ssml = `<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="th-TH"><voice name="${voice.name}"><prosody rate="${voice.rate}">${esc(text)}</prosody></voice></speak>`;
    s.speakSsmlAsync(
      ssml,
      (r) => {
        s.close();
        if (r.reason === sdk.ResultReason.SynthesizingAudioCompleted) resolve({audio: Buffer.from(r.audioData), duration: r.audioDuration / TICK, words});
        else reject(new Error(r.errorDetails || `synthesis failed (${r.reason})`));
      },
      (err) => {
        s.close();
        reject(new Error(String(err)));
      },
    );
  });

/** Spread word timings over the characters of `text`. Characters inside a word are interpolated; gaps keep the last time. */
const toCharTimes = (text, words, duration) => {
  const starts = new Array(text.length).fill(-1);
  const ends = new Array(text.length).fill(-1);
  let cursor = 0;
  for (const w of words) {
    const at = text.indexOf(w.text, cursor);
    if (at < 0) continue; // the voice may normalise a token; neighbours fill it in
    const n = w.text.length;
    const dur = w.dur || 0.05;
    for (let k = 0; k < n; k++) {
      starts[at + k] = w.t0 + (dur * k) / n;
      ends[at + k] = w.t0 + (dur * (k + 1)) / n;
    }
    cursor = at + n;
  }
  let last = 0;
  for (let i = 0; i < text.length; i++) {
    if (starts[i] < 0) {
      // next known start, else the previous end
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
      if (attempt >= 3) {
        console.error(`${name}: failed`, e.message.slice(0, 300));
        process.exit(1);
      }
      await new Promise((ok) => setTimeout(ok, 2000 * attempt));
    }
  }
  fs.writeFileSync(mp3Path, r.audio);
  const {starts, ends} = toCharTimes(scene.narration, r.words, r.duration);
  const meta = {hash: h, text: scene.narration, characters: scene.narration.split(""), starts, ends, duration: r.duration, words: r.words.length};
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  console.log(`${name}: ${r.duration.toFixed(2)}s, ${r.words.length} words`);
}
