/**
 * Sidebar-look (v2) versions of the original scene templates: list, statement, columns,
 * cards, ladder, compare and checklist, plus a text-only hook and a title/agenda card.
 * They read the same JSON fields as the v1 templates, so existing episodes convert
 * without touching their narration (and therefore their audio).
 */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Reveal, Words} from '../components/motion';
import {useCue} from '../timing';
import type {Cued, Episode, Scene} from '../types';
import {Box, Exit, HRule, K, L, T2, sans, useP} from './look';

type P = {scene: Scene; episode: Episode; hold: boolean; cont: boolean; prev?: Scene};
type Item = Cued & {en?: string; sub?: string; level?: number; accent?: boolean; strike?: boolean; old?: string; new?: string};
const CX = L.cx;
const CW = L.cw;
const SX = L.margin;
const SW = L.sideW;
const TOP = 160;
const BOTTOM = 880;
const items = (s: Scene) => (s.items as Item[] | undefined) ?? [];
const vis = (s: string) => s.replace(/[ัิ-ฺ็-๎]/g, '').length;

/** Sidebar take-away (callout / note / footer of the v1 templates). */
const SideNote: React.FC<{item?: Item; red?: boolean; fallback: number}> = ({item, red, fallback}) => {
  const cue = useCue();
  if (!item?.text) return null;
  const s = cue(item.at, fallback);
  return (
    <Box x={SX} y={640} w={SW} start={s} color={red ? K.red : K.ink} size={vis(item.text) > 34 ? 28 : 32}>
      {item.text}
    </Box>
  );
};

/* ---------------- hook: big stacked lines (text only) ---------------- */
export const HookText: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const f = useCurrentFrame();
  const lines = (scene.lines as Item[]) ?? [];
  const longest = Math.max(...lines.map((l) => vis(l.text)));
  const size = longest > 16 ? 96 : longest > 11 ? 116 : 136;
  return (
    <Exit>
      <div style={{position: 'absolute', left: SX, top: 170, width: L.right - SX}}>
        {lines.map((l, i) => {
          const s = cue(l.at, i * 10);
          const strikeP = interpolate(f, [s + 10, s + 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{position: 'relative', width: 'fit-content'}}>
              <Reveal start={s}>
                <div style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.2, color: l.accent ? K.red : K.ink}}>{l.text}</div>
              </Reveal>
              {l.strike ? <div style={{position: 'absolute', left: 0, top: '54%', height: 14, width: `${strikeP * 100}%`, background: K.red}} /> : null}
            </div>
          );
        })}
      </div>
    </Exit>
  );
};

/* ---------------- title: lesson name + agenda ---------------- */
export const TitleAgenda: React.FC<P> = ({scene, episode}) => {
  const agenda = (scene.items as string[]) ?? [];
  const x = 1120;
  const n = agenda.length;
  const rowH = Math.min(86, 680 / Math.max(1, n));
  const size = vis(episode.title) > 34 ? 60 : 72;
  return (
    <Exit>
      <T2 x={SX} y={160} start={2} size={30} color={K.red}>{`บทที่ ${episode.id.replace(/_/g, '.')}`}</T2>
      <div style={{position: 'absolute', left: SX, top: 210, width: 920}}>
        <Words text={episode.title} start={6} stagger={2} style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.25}} />
      </div>
      {n ? (
        <T2 x={x} y={150} start={2} size={26} color={K.grey} weight={500}>
          ในตอนนี้
        </T2>
      ) : null}
      {agenda.map((it, i) => {
        const y = 205 + i * rowH;
        const s = 8 + i * Math.max(2, Math.min(6, 60 / n));
        return (
          <React.Fragment key={i}>
            <HRule x={x} y={y} w={L.right - x} start={s} color={K.track} />
            <T2 x={x} y={y + rowH / 2 - 22} start={s + 2} size={rowH >= 70 ? 30 : 26} color={K.red}>
              {String(i + 1).padStart(2, '0')}
            </T2>
            <T2 x={x + 64} y={y + rowH / 2 - 24} start={s + 3} size={rowH >= 70 ? 32 : 27} width={L.right - x - 64} lh={1.2}>
              {it}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* ---------------- list: numbered rows ---------------- */
export const ListG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const n = its.length;
  const rowH = Math.min(130, (BOTTOM - TOP) / n);
  const size = n <= 4 ? 44 : 36;
  const starts = its.map((it, i) => cue(it.at, 10 + i * 12));
  return (
    <Exit>
      {its.map((it, i) => {
        const y = TOP + i * rowH;
        return (
          <React.Fragment key={i}>
            <HRule x={CX} y={y} w={CW} start={starts[i]} />
            <T2 x={CX} y={y + rowH / 2 - size * 0.7} start={starts[i] + 2} size={size} color={K.red}>
              {String(i + 1).padStart(2, '0')}
            </T2>
            <T2 x={CX + size * 2} y={y + rowH / 2 - size * 0.7} start={starts[i] + 3} size={size} width={CW - size * 2} lh={1.25}>
              {it.text}
            </T2>
          </React.Fragment>
        );
      })}
      <HRule x={CX} y={TOP + n * rowH} w={CW} start={(starts.at(-1) ?? 40) + 6} />
      <SideNote item={scene.callout as Item} red fallback={200} />
    </Exit>
  );
};

/* ---------------- statement: headline + supporting rows ---------------- */
export const StatementG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const head = scene.headline as Item;
  const its = items(scene);
  const hs = cue(head?.at, 6);
  const starts = its.map((it, i) => cue(it.at, 30 + i * 12));
  const hsize = vis(head?.text ?? '') > 26 ? 60 : 76;
  return (
    <Exit>
      <div style={{position: 'absolute', left: CX, top: TOP, width: CW}}>
        <Words text={head?.text ?? ''} start={hs} style={{...sans, fontSize: hsize, fontWeight: 700, lineHeight: 1.25}} accent={['=', '≠', '→']} />
      </div>
      {its.map((it, i) => {
        const y = 450 + i * 140;
        return (
          <React.Fragment key={i}>
            <HRule x={CX} y={y} w={CW} start={starts[i]} weight={6} color={i === 0 ? K.red : K.ink} />
            <T2 x={CX} y={y + 24} start={starts[i] + 4} size={40} width={CW} lh={1.3}>
              {it.text}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* ---------------- columns: 2–4 concepts side by side ---------------- */
export const ColumnsG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const n = its.length;
  const gap = 32;
  const w = (CW - gap * (n - 1)) / n;
  const tsize = n >= 4 ? 36 : 48;
  const starts = its.map((it, i) => cue(it.at, 10 + i * 20));
  return (
    <Exit>
      {its.map((it, i) => {
        const x = CX + i * (w + gap);
        const s = starts[i];
        const subs = it.sub ? it.sub.split(' · ') : [];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: TOP, width: w}}>
            <HRule x={0} y={0} w={w} start={s} weight={8} />
            <Reveal start={s + 3} style={{marginTop: 26}}>
              <div style={{...sans, fontSize: 24, fontWeight: 700, color: K.red}}>{`${String(i + 1).padStart(2, '0')}  ${it.en ?? ''}`}</div>
            </Reveal>
            <Reveal start={s + 5} style={{marginTop: 18}}>
              <div style={{...sans, fontSize: tsize, fontWeight: 700, lineHeight: 1.25}}>{it.text}</div>
            </Reveal>
            <div style={{marginTop: 22}}>
              {subs.map((line, j) => (
                <Reveal key={j} start={s + 9 + j * 3} style={{marginTop: 8}}>
                  <div style={{...sans, fontSize: n >= 4 ? 28 : 31, lineHeight: 1.35, color: '#4A4741'}}>{line}</div>
                </Reveal>
              ))}
            </div>
          </div>
        );
      })}
      <SideNote item={scene.note as Item} fallback={240} />
    </Exit>
  );
};

/* ---------------- cards: grid, optionally numbered ---------------- */
export const CardsG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = items(scene);
  const n = its.length;
  const perRow = n <= 3 ? n : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : n === 9 ? 3 : 4;
  const rows = Math.ceil(n / perRow);
  const gap = 24;
  const w = (CW - gap * (perRow - 1)) / perRow;
  const rowH = Math.min(360, (BOTTOM - TOP) / rows);
  const numbered = Boolean(scene.numbered);
  const tsize = (perRow >= 4 ? 31 : perRow === 3 ? 38 : 42) + (rows === 1 ? 4 : 0);
  const starts = its.map((it, i) => cue(it.at, 10 + i * 10));
  return (
    <Exit>
      {its.map((it, i) => {
        const r = Math.floor(i / perRow);
        const c = i % perRow;
        const x = CX + c * (w + gap);
        const y = TOP + r * rowH;
        const s = starts[i];
        const blk = rows === 1 ? 96 : rowH > 200 ? 72 : 52;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: w, height: rowH - 20}}>
            <HRule x={0} y={0} w={w} start={s} weight={numbered ? 3 : 3} />
            {numbered ? (
              <div style={{marginTop: 18, width: blk, height: blk, background: i === 0 ? K.red : K.ink, transform: `scale(${p(s + 2, 10)})`, transformOrigin: 'left top', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <div style={{...sans, fontSize: blk * 0.55, fontWeight: 700, color: K.paper}}>{i + 1}</div>
              </div>
            ) : null}
            {it.en ? (
              <Reveal start={s + 4} style={{marginTop: numbered ? 14 : 18}}>
                <div style={{...sans, fontSize: rows === 1 ? 24 : 22, fontWeight: 600, color: numbered ? K.grey : K.red}}>{it.en}</div>
              </Reveal>
            ) : null}
            <Reveal start={s + 6} style={{marginTop: it.en ? 6 : 18}}>
              <div style={{...sans, fontSize: tsize, fontWeight: 700, lineHeight: 1.3}}>{it.text}</div>
            </Reveal>
          </div>
        );
      })}
      <SideNote item={scene.note as Item} fallback={240} />
    </Exit>
  );
};

/* ---------------- ladder: levels as blocks ---------------- */
export const LadderG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = items(scene);
  const n = its.length;
  const max = Math.max(...its.map((i) => i.level ?? 1));
  const rowH = Math.min(140, (BOTTOM - TOP) / n);
  const barMax = 400;
  const tx = CX + barMax + 40;
  const starts = its.map((it, i) => cue(it.at, 10 + i * 15));
  const footer = scene.footer as Item | undefined;
  const fs = footer ? cue(footer.at, 200) : 0;
  return (
    <Exit>
      {its.map((it, i) => {
        const y = TOP + i * rowH;
        const s = starts[i];
        const bw = Math.max(80, ((it.level ?? 1) / max) * barMax) * p(s, 20);
        const bh = Math.min(84, rowH - 34);
        return (
          <React.Fragment key={i}>
            <HRule x={CX} y={y} w={CW} start={s} color={K.track} />
            <div style={{position: 'absolute', left: CX, top: y + 16, width: bw, height: bh, background: it.accent ? K.red : K.ink}} />
            <T2 x={CX + 16} y={y + 20} start={s + 6} size={28} color={K.paper}>
              {String(it.level ?? i + 1)}
            </T2>
            <T2 x={tx} y={y + 14} start={s + 3} size={rowH >= 120 ? 36 : 32} width={L.right - tx} lh={1.25} color={it.accent ? K.red : K.ink}>
              {it.text}
            </T2>
            {it.sub ? (
              <T2 x={tx} y={y + 14 + (rowH >= 120 ? 50 : 44)} start={s + 6} size={24} width={L.right - tx} weight={400} color={K.grey}>
                {it.sub}
              </T2>
            ) : null}
          </React.Fragment>
        );
      })}
      {footer?.text ? (
        <T2 x={SX} y={640} start={fs} size={30} width={SW} lh={1.35}>
          {footer.text}
        </T2>
      ) : null}
    </Exit>
  );
};

/* ---------------- compare: old → new rows ---------------- */
export const CompareG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const f = useCurrentFrame();
  const rows = (scene.rows as Item[]) ?? [];
  const plain = scene.plain === true;
  const n = rows.length;
  const head = 60;
  const rowH = Math.min(150, (BOTTOM - TOP - head) / n);
  const rx = CX + 560;
  const starts = rows.map((r, i) => cue(r.at, 10 + i * 20));
  return (
    <Exit>
      <T2 x={CX} y={TOP} start={2} size={26} color={K.grey} weight={600}>
        {String(scene.left ?? '')}
      </T2>
      <T2 x={rx} y={TOP} start={4} size={26} color={K.red}>
        {String(scene.right ?? '')}
      </T2>
      <HRule x={CX} y={TOP + head - 8} w={CW} start={2} weight={3} />
      {rows.map((r, i) => {
        const s = starts[i];
        const y = TOP + head + i * rowH;
        const strike = interpolate(f, [s + 14, s + 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <React.Fragment key={i}>
            {i ? <HRule x={CX} y={y} w={CW} start={s} color={K.track} /> : null}
            <div style={{position: 'absolute', left: CX, top: y + 24, width: 470}}>
              <Reveal start={s + 2}>
                <span style={{...sans, fontSize: 32, lineHeight: 1.3, fontWeight: plain ? 600 : 500, color: plain ? K.ink : K.grey, position: 'relative'}}>
                  {r.old}
                  {plain ? null : <span style={{position: 'absolute', left: 0, top: '55%', height: 3, width: `${strike * 100}%`, background: K.grey}} />}
                </span>
              </Reveal>
            </div>
            <T2 x={CX + 490} y={y + 22} start={s + 14} size={34} color={K.red}>
              →
            </T2>
            <T2 x={rx} y={y + 22} start={s + 18} size={36} width={L.right - rx} lh={1.3}>
              {r.new}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* ---------------- checklist ---------------- */
export const ChecklistG: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = items(scene);
  const n = its.length;
  const two = n > 4;
  const half = two ? Math.ceil(n / 2) : n;
  const rowH = Math.min(150, (BOTTOM - TOP) / half);
  const colW = two ? (CW - 40) / 2 : CW;
  const starts = its.map((it, i) => cue(it.at, 10 + i * 12));
  return (
    <Exit>
      {its.map((it, i) => {
        const col = i < half ? 0 : 1;
        const row = i < half ? i : i - half;
        const x = CX + col * (colW + 40);
        const y = TOP + row * rowH;
        const s = starts[i];
        return (
          <React.Fragment key={i}>
            <HRule x={x} y={y} w={colW} start={s} color={K.track} />
            <div style={{position: 'absolute', left: x, top: y + 22, width: 44, height: 44, border: `4px solid ${K.ink}`, boxSizing: 'border-box', opacity: p(s, 6)}}>
              <div style={{position: 'absolute', inset: 6, background: K.red, transform: `scale(${p(s + 6, 8)})`}} />
            </div>
            <T2 x={x + 70} y={y + 18} start={s + 2} size={two ? 32 : 36} width={colW - 70} lh={1.3}>
              {it.text}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};
