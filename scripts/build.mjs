// Full pipeline for one or more episodes: narration → episode index → MP4.
// Usage: node scripts/build.mjs <id> [<id> ...]
import {execFileSync} from 'node:child_process';

const run = (cmd, args, env = {}) => execFileSync(cmd, args, {stdio: 'inherit', env: {...process.env, ...env}});
for (const id of process.argv.slice(2)) {
  run('node', ['scripts/tts.mjs', id], {NODE_USE_ENV_PROXY: '1'});
  run('node', ['scripts/sync-episodes.mjs']);
  run('node', ['scripts/render.mjs', id]);
}
