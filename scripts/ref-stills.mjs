// Contact sheet for a "ref" composition at several points per scene.
// Usage: node scripts/ref-stills.mjs <id> [fractions=0.3,0.65,0.95] [--scenes=0,3] [--comp=ref|note]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [id, fr = '0.3,0.65,0.95'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const only = process.argv.find((a) => a.startsWith('--scenes='))?.split('=')[1]?.split(',').map(Number);
const comp = process.argv.find((a) => a.startsWith('--comp='))?.split('=')[1] ?? 'ref';
const fracs = fr.split(',').map(Number);
const browserExecutable = fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined;
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: `${comp}-${id.replace(/_/g, '-')}`, browserExecutable});
const dir = path.join(`out/${comp}/stills`, id);
fs.mkdirSync(dir, {recursive: true});
const files = [];
for (const t of composition.props.timed) {
  if (only && !only.includes(t.index)) continue;
  for (const [k, f] of fracs.entries()) {
    const file = path.join(dir, `s${String(t.index).padStart(2, '0')}_${k}.png`);
    await renderStill({composition, serveUrl, output: file, frame: t.from + Math.min(t.frames - 10, Math.round(t.frames * f)), browserExecutable, scale: 1 / 3});
    files.push(file);
  }
}
const cols = fracs.length;
const layout = files.map((_, k) => `${(k % cols) * 640}_${Math.floor(k / cols) * 360}`).join('|');
const out = path.join(`out/${comp}`, `${id}_sheet${only ? '_' + only.join('-') : ''}.png`);
execFileSync('ffmpeg', ['-y', '-v', 'error', ...files.flatMap((f) => ['-i', f]), '-filter_complex', `xstack=inputs=${files.length}:layout=${layout}:fill=white`, out]);
console.log(out, (composition.durationInFrames / 30).toFixed(1) + 's');
