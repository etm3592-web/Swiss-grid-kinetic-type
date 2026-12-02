// Convert v1 episode JSON files to the sidebar layout (v2) without touching narration.
// Usage: node scripts/to-v2.mjs <id> [<id> ...]   (use "all" for every v1 episode)
import fs from 'node:fs';

let ids = process.argv.slice(2);
if (ids[0] === 'all') ids = fs.readdirSync('data/episodes').filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5));

for (const id of ids) {
  const path = `data/episodes/${id}.json`;
  const e = JSON.parse(fs.readFileSync(path, 'utf8'));
  if (e.layout === 'v2') {
    console.log(`${id}: already v2`);
    continue;
  }
  const sections = [{sidebar: false}];
  let prevKicker = null;
  for (const s of e.scenes) {
    if (s.type === 'hook' || s.type === 'title') {
      s.section = 0;
      continue;
    }
    if (s.type === 'outro') {
      s.section = sections.length - 1;
      continue;
    }
    const k = s.kicker ?? '';
    if (k !== prevKicker || sections.length === 1) {
      const m = k.match(/^([0-9][0-9.–\-]*)\s+(.*)$/);
      const sec = m ? {title: m[2], chip: `หัวข้อ ${m[1]}`} : {title: k || 'สาระสำคัญ'};
      sec.source = `ที่มา: เนื้อหาบทที่ ${e.id.replace(/_/g, '.')}`;
      sections.push(sec);
      prevKicker = k;
    }
    s.section = sections.length - 1;
  }
  const agenda = sections.slice(1).map((s) => s.title).filter((t) => t !== 'สรุป' && t !== 'เป้าหมายของบทนี้');
  const title = e.scenes.find((s) => s.type === 'title');
  if (title) title.items = agenda;
  const out = {...e, layout: 'v2', sections};
  // keep key order readable: sections before scenes
  const {scenes, ...rest} = out;
  fs.writeFileSync(path, JSON.stringify({...rest, scenes}, null, 2) + '\n');
  console.log(`${id}: ${sections.length} sections`);
}
