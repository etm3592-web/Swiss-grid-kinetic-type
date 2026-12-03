// Generate Thai narration per scene with ElevenLabs (text-to-speech with timestamps).
// Usage: node scripts/tts.mjs <episodeId> [--force]
// Writes public/audio/<id>/sNN.mp3 and public/audio/<id>/sNN.json (alignment + duration).
// Re-uses existing files when the narration text has not changed, so credits are only
// spent on scenes whose narration was edited.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const VOICE_ID = process.env.VOICE_ID ?? 'bcdIY58WBBzAMmef52NW'; // "Zie - Friendly Thai Tech Narrator"
const MODEL_ID = process.env.MODEL_ID ?? 'eleven_v3';
const API_KEY = process.env.ELEVENLABS_API_KEY ?? 'proxy-injected';

const [id, flag] = process.argv.slice(2);
if (!id) {
  console.error('usage: node scripts/tts.mjs <episodeId> [--force]');
  process.exit(1);
}
const force = flag === '--force';
const episode = JSON.parse(fs.readFileSync(`data/episodes/${id}.json`, 'utf8'));
const outDir = path.join('public', 'audio', id);
fs.mkdirSync(outDir, {recursive: true});

const hash = (s) => crypto.createHash('sha1').update(`${VOICE_ID}|${MODEL_ID}|${s}`).digest('hex');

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
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${VOICE_ID}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json', 'xi-api-key': API_KEY},
      body: JSON.stringify({text: scene.narration, model_id: MODEL_ID, language_code: 'th'}),
    },
  );
  const body = await res.json();
  if (!res.ok || !body.audio_base64) {
    console.error(`${name}: failed`, JSON.stringify(body).slice(0, 300));
    process.exit(1);
  }
  fs.writeFileSync(mp3Path, Buffer.from(body.audio_base64, 'base64'));
  const a = body.alignment;
  const meta = {
    hash: h,
    text: scene.narration,
    characters: a.characters,
    starts: a.character_start_times_seconds,
    ends: a.character_end_times_seconds,
    duration: a.character_end_times_seconds.at(-1),
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta));
  console.log(`${name}: ${meta.duration.toFixed(2)}s`);
}
