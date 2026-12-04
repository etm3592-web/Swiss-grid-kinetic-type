// Merge a hand-authored picture spec (scripts/pics/<id>.mjs) into data/episodes/<id>.json.
// Narration, section and timing fields of every scene are kept byte-identical, so cached audio is reused.
// Usage: node scripts/apply-pics.mjs <id> [<id> ...]   (validates cues, icon names and counts)
import fs from 'node:fs';
import {createRequire} from 'node:module';
const require = createRequire(import.meta.url);
const TI = require('@tabler/icons-react');
const pascal = (s) => s.split('-').map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join('');
const PIC = new Set(['hook', 'title', 'outro', 'p-tiles', 'p-stairs', 'p-pyramid', 'p-nested', 'p-columns', 'p-equation', 'p-recap']);

let bad = 0;
for (const id of process.argv.slice(2)) {
  const file = `data/episodes/${id}.json`;
  const ep = JSON.parse(fs.readFileSync(file, 'utf8'));
  const spec = (await import(`./pics/${id}.mjs?${Date.now()}`)).default;
  const errs = [];
  const warn = [];
  if (spec.scenes.length !== ep.scenes.length) errs.push(`scene count ${spec.scenes.length} ≠ ${ep.scenes.length}`);
  const secIcons = spec.sections ?? [];
  ep.sections = ep.sections.map((s, i) => (secIcons[i] ? {...s, icon: secIcons[i]} : s));
  ep.style = 'swiss';
  ep.scenes = ep.scenes.map((orig, i) => {
    const sp = spec.scenes[i];
    if (sp === null || sp === undefined) return orig;
    const keep = {narration: orig.narration, section: orig.section};
    for (const k of ['seconds', 'pause', 'extra']) if (k in orig) keep[k] = orig[k];
    if (orig.type === 'outro' && orig.label) keep.label = orig.label;
    const s = {...sp, ...keep};
    if (s.type === 'title' && !s.icons) s.icons = secIcons.slice(1).filter(Boolean).slice(0, 8);
    if (!PIC.has(s.type)) errs.push(`s${i}: unknown type ${s.type}`);
    // walk all objects: check icons and cues
    const walk = (o, where) => {
      if (Array.isArray(o)) return o.forEach((x, k) => walk(x, `${where}[${k}]`));
      if (o && typeof o === 'object') {
        if (typeof o.icon === 'string' && !TI[`Icon${pascal(o.icon)}`]) errs.push(`s${i} ${where}: icon "${o.icon}" missing`);
        if (Array.isArray(o.icons)) o.icons.forEach((ic) => typeof ic === 'string' && !TI[`Icon${pascal(ic)}`] && errs.push(`s${i} ${where}: icon "${ic}" missing`));
        if (typeof o.at === 'string' && !s.narration.includes(o.at)) errs.push(`s${i} ${where}: cue "${o.at}" not in narration`);
        if (typeof o.label === 'string' && !Array.isArray(o.icons) && o.label.length > 18) warn.push(`s${i} ${where}: long label "${o.label}"`);
        for (const [k, v] of Object.entries(o)) if (k !== 'narration') walk(v, `${where}.${k}`);
      }
    };
    walk(s, '');
    const n = (k) => (s[k] ?? []).length;
    if (s.type === 'p-tiles' && (n('items') > 10 || (s.hub && n('items') > 8) || n('context') + n('flow') > 9)) errs.push(`s${i}: too many tiles`);
    if (s.type === 'p-columns' && (n('groups') < 2 || n('groups') > 4 || s.groups.some((g) => (g.subs ?? []).length > 4))) errs.push(`s${i}: columns 2–4 groups, ≤4 subs`);
    if ((s.type === 'p-stairs' || s.type === 'p-pyramid') && (n('items') < 2 || n('items') > 5)) errs.push(`s${i}: ${s.type} 2–5 items`);
    if (s.type === 'p-recap' && (n('rows') < 2 || n('rows') > 5)) errs.push(`s${i}: recap 2–5 rows`);
    if (s.type === 'hook' && (!s.main || n('badges') > 4 || n('words') > 4)) errs.push(`s${i}: hook needs main, ≤4 badges/words`);
    return s;
  });
  for (const e of warn) console.log(`${id} warn: ${e}`);
  for (const e of errs) console.log(`${id} ERROR: ${e}`);
  if (errs.length) bad++;
  else {
    fs.writeFileSync(file, JSON.stringify(ep, null, 2) + '\n');
    console.log(`${id}: ok (${ep.scenes.length} scenes)`);
  }
}
process.exit(bad ? 1 : 0);
