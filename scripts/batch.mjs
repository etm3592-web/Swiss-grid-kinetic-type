// Bundle once, then for each episode: optional contact sheet of every scene, and the MP4.
// Usage: node scripts/batch.mjs [--stills-only] [--out-dir=DIR] <id> [<id> ...]
// Narration must exist already (npm run tts -- <id>); run `npm run sync` first.
import {bundle} from '@remotion/bundler';
import {renderMedia, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const stillsOnly = args.includes('--stills-only');
const noStills = args.includes('--no-stills');
const outDir = args.find((a) => a.startsWith('--out-dir='))?.split('=')[1] ?? 'out';
const copyTo = args.find((a) => a.startsWith('--copy-to='))?.split('=')[1];
const ids = args.filter((a) => !a.startsWith('--'));
const browserExecutable = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;

fs.mkdirSync(outDir, {recursive: true});
// Tabler's single-file build holds the same icons as its 5,000 ES modules and bundles in seconds instead of minutes.
const icons = path.resolve('node_modules/@tabler/icons-react/dist/cjs/tabler-icons-react.cjs');
const serveUrl = await bundle({
  entryPoint: path.resolve('src/index.ts'),
  webpackOverride: (c) => ({...c, resolve: {...c.resolve, alias: {...c.resolve?.alias, '@tabler/icons-react$': icons}}}),
});

for (const id of ids) {
  const composition = await selectComposition({
    serveUrl,
    id: `ep-${id.replace(/_/g, '-')}`,
    browserExecutable,
  });
  const timed = composition.props.timed;
  if (!noStills) {
    const sheetDir = path.join(outDir, 'stills', id);
    fs.mkdirSync(sheetDir, {recursive: true});
    const files = [];
    for (const t of timed) {
      const file = path.join(sheetDir, `s${String(t.index).padStart(2, '0')}.png`);
      await renderStill({composition, serveUrl, output: file, frame: t.from + t.frames - 14, browserExecutable, scale: 1 / 3});
      files.push(file);
    }
    const n = files.length;
    const layout = files.map((_, k) => `${(k % 3) * 640}_${Math.floor(k / 3) * 360}`).join('|');
    execFileSync('ffmpeg', [
      '-y', '-v', 'error',
      ...files.flatMap((f) => ['-i', f]),
      '-filter_complex', `xstack=inputs=${n}:layout=${layout}:fill=white`,
      path.join(outDir, `${id}_sheet.png`),
    ]);
    console.log(`${id}: sheet ${path.join(outDir, `${id}_sheet.png`)}`);
  }
  if (stillsOnly) continue;
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 20,
    outputLocation: path.join(outDir, `${id}.mp4`),
    browserExecutable,
    concurrency: 4,
  });
  console.log(`${id}: ${(composition.durationInFrames / composition.fps).toFixed(1)}s → ${path.join(outDir, `${id}.mp4`)}`);
  if (copyTo) fs.copyFileSync(path.join(outDir, `${id}.mp4`), path.join(copyTo, `${id}.mp4`));
}
