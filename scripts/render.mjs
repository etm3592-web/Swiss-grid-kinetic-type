// Render one episode to out/<id>.mp4.  Usage: node scripts/render.mjs <episodeId>
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';

const id = process.argv[2];
if (!id) {
  console.error('usage: node scripts/render.mjs <episodeId>');
  process.exit(1);
}
const args = ['remotion', 'render', 'src/index.ts', `ep-${id.replace(/_/g, '-')}`, `out/${id}.mp4`, '--codec=h264', '--crf=20'];
const chromium = process.env.BROWSER_EXECUTABLE ?? '/opt/pw-browsers/chromium';
if (fs.existsSync(chromium)) args.push(`--browser-executable=${chromium}`);
execFileSync('npx', args, {stdio: 'inherit'});
