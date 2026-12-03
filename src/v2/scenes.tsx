/**
 * Scene templates for the sidebar look (v2). Each scene draws into the content area on
 * the right and may add take-aways under the section title in the sidebar. Everything
 * appears on narration cues (`at`), so it stays locked to the existing voice-over.
 */
import React from 'react';
import {Reveal} from '../components/motion';
import {useCue} from '../timing';
import type {Episode, Scene} from '../types';
import type {Section} from './Episode2';
import {CardsG, ChecklistG, ColumnsG, CompareG, HookText, LadderG, ListG, StatementG, TitleAgenda} from './generic';
import {PICTURE_SCENES} from '../v3/pictures';
import {Box, Exit, HRule, K, L, OutlineTag, T2, fmt, gauss, lerp, num, quantile, rng, sans, useP} from './look';

type P = {scene: Scene; episode: Episode; hold: boolean; cont: boolean; prev?: Scene; section?: Section};
type Cue = {text?: string; at?: string};
const CX = L.cx;
const CW = L.cw;
const RX = L.right;
const SX = L.margin;
const SW = L.sideW;

const DrawLine: React.FC<{pts: [number, number][]; p: number; stroke: string; width?: number}> = ({pts, p, stroke, width = 3}) => (
  <path
    d={pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
    fill="none"
    stroke={stroke}
    strokeWidth={width}
    pathLength={1}
    strokeDasharray="1 1"
    strokeDashoffset={1 - p}
    strokeLinejoin="round"
  />
);

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
    {children}
  </svg>
);

/* =============================== 01 hook ================================ */
type Line = Cue & {accent?: boolean};
const Headline: React.FC<{lines: Line[]; starts: number[]}> = ({lines, starts}) => (
  <div style={{position: 'absolute', left: SX, top: 150, width: 940}}>
    {lines.map((l, i) => (
      <Reveal key={i} start={starts[i]}>
        <div style={{...sans, fontSize: 100, fontWeight: 700, lineHeight: 1.18, color: l.accent ? K.red : K.ink}}>{l.text}</div>
      </Reveal>
    ))}
  </div>
);

type Series = {label: string; values: number[]; at: string; digits?: number; highlight?: number};
const Hook2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const lines = (scene.lines as Line[]) ?? [];
  const cats = scene.categories as string[];
  const series = scene.series as Series[];
  const subs = scene.subs as {values: string[]; at: string} | undefined;
  const ls = lines.map((l, i) => cue(l.at, i * 10));
  const s0 = cue(series[0].at, 4);
  const s1 = cue(series[1].at, 150);
  const ss = subs ? cue(subs.at, s1) : 0;
  const m = p(s1, 26);
  const max0 = Math.max(...series[0].values);
  const max1 = Math.max(...series[1].values);
  const x0 = 1120;
  const w = RX - x0;
  const top = 330;
  const base = 790;
  const gap = 40;
  const bw = (w - gap * (cats.length - 1)) / cats.length;
  const hl = m < 0.5 ? series[0].highlight ?? 0 : series[1].highlight ?? 0;
  return (
    <>
      <Exit hold={hold}>
        <Headline lines={lines} starts={ls} />
      </Exit>
      <Exit>
        <OutlineTag x={x0} y={150} start={s0} text="ข้อมูลสมมติ" />
        <div style={{position: 'absolute', left: x0, top: 215, ...sans, fontSize: 26, fontWeight: 700}}>
          <div style={{position: 'absolute', whiteSpace: 'nowrap', opacity: 1 - m, color: K.grey}}>
            <Reveal start={s0 + 2}>{series[0].label}</Reveal>
          </div>
          <div style={{position: 'absolute', whiteSpace: 'nowrap', opacity: m, color: K.red}}>{series[1].label}</div>
        </div>
        <Svg>
          {cats.map((_, i) => {
            const g = p(s0 + i * 4, 22);
            const h = lerp(series[0].values[i] / max0, series[1].values[i] / max1, m) * (base - top) * g;
            return <rect key={i} x={x0 + i * (bw + gap)} y={base - h} width={bw} height={h} fill={i === hl ? K.red : K.bar} />;
          })}
          <line x1={x0} x2={x0 + w * p(s0, 20)} y1={base} y2={base} stroke={K.ink} strokeWidth={3} />
        </Svg>
        {cats.map((c, i) => {
          const g = p(s0 + i * 4, 22);
          const h = lerp(series[0].values[i] / max0, series[1].values[i] / max1, m) * (base - top) * g;
          const x = x0 + i * (bw + gap) + bw / 2;
          const v = m < 0.5 ? fmt(series[0].values[i], series[0].digits ?? 0) : fmt(series[1].values[i], series[1].digits ?? 0);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: x, top: base - h - 52, transform: 'translateX(-50%)', ...sans, fontSize: 36, fontWeight: 700, opacity: g, color: i === hl ? K.red : K.ink}}>{v}</div>
              <T2 x={x} y={base + 14} start={s0 + i * 4 + 4} anchor="center" size={28}>
                {c}
              </T2>
              {subs ? (
                <T2 x={x} y={base + 56} start={ss + i * 3} anchor="center" size={23} color={K.grey} weight={400}>
                  {subs.values[i]}
                </T2>
              ) : null}
            </React.Fragment>
          );
        })}
      </Exit>
    </>
  );
};

/* ============================ 01 title / agenda ============================ */
const Title2: React.FC<P> = ({scene, prev}) => {
  const items = (scene.items as string[]) ?? [];
  const lines = ((prev?.lines as Line[]) ?? []).map((l) => l);
  const x = 1120;
  return (
    <Exit>
      <Headline lines={lines} starts={lines.map(() => -100)} />
      <T2 x={x} y={150} start={2} size={26} color={K.grey} weight={500}>
        {(scene.label as string) ?? 'ในตอนนี้'}
      </T2>
      {items.map((it, i) => {
        const y = 210 + i * 86;
        const s = 6 + i * 7;
        return (
          <React.Fragment key={i}>
            <HRule x={x} y={y} w={RX - x} start={s} color={K.track} />
            <T2 x={x} y={y + 18} start={s + 2} size={32} color={K.red}>
              {String(i + 1).padStart(2, '0')}
            </T2>
            <T2 x={x + 70} y={y + 16} start={s + 3} size={34}>
              {it}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* ===================== 02 visual channels + truncated axis ===================== */
const Channels2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const ch = (scene.channels as Cue[]) ?? [];
  const trap = scene.trap as {at: string; values: number[]; labels: string[]; cut: number; max: number; titles: string[]; captions: string[]};
  const side = scene.side as Cue;
  const box = scene.box as Cue;
  const cs = ch.map((c, i) => cue(c.at, 10 + i * 15));
  const ts = cue(trap.at, 120);
  const sd = cue(side.at, ts);
  const bs = cue(box.at, 220);
  const size = 170;
  const glyph = (i: number, s: number, x: number, y: number) => {
    if (i === 0)
      return [1, 0.7, 0.42].map((k, j) => <rect key={j} x={x + 22} y={y + 30 + j * 26} width={(size - 44) * k * p(s + 4 + j * 3, 18)} height={16} fill={j === 0 ? K.red : K.ink} />);
    if (i === 1)
      return (
        <>
          <line x1={x + 22} x2={x + 22 + (size - 44) * p(s + 2, 14)} y1={y + 62} y2={y + 62} stroke={K.ink} strokeWidth={2} />
          {[0.05, 0.35, 0.6, 0.95].map((k, j) => (
            <circle key={j} cx={x + 22 + (size - 44) * k} cy={y + 62} r={9 * p(s + 6 + j * 3, 10)} fill={j === 3 ? K.red : K.ink} />
          ))}
        </>
      );
    return ['#F2B8BB', '#EC7A80', '#E33A44', '#E30513'].map((c, j) => (
      <rect key={j} x={x + 22 + (j % 2) * 44} y={y + 22 + Math.floor(j / 2) * 44} width={38 * p(s + 4 + j * 2, 12)} height={38} fill={c} />
    ));
  };
  return (
    <>
      <Exit hold={hold}>
        <Svg>
          {ch.map((_, i) => {
            const x = CX + i * (size + 24);
            const y = 160;
            const g = p(cs[i], 14);
            return (
              <g key={i} opacity={g}>
                <rect x={x} y={y} width={size} height={size} fill="none" stroke={K.ink} strokeWidth={3} />
                {glyph(i, cs[i], x, y)}
              </g>
            );
          })}
        </Svg>
        {ch.map((c, i) => (
          <T2 key={i} x={CX + i * (size + 24) + 16} y={160 + size - 48} start={cs[i] + 4} size={26}>
            {c.text}
          </T2>
        ))}
        <div style={{position: 'absolute', left: CX + 3 * (size + 24) + 20, top: 175, width: RX - (CX + 3 * (size + 24) + 20)}}>
          <Reveal start={cs[2] + 10}>
            <div style={{...sans, fontSize: 28, fontWeight: 700, lineHeight: 1.35}}>{scene.channelsNote as string}</div>
          </Reveal>
        </div>
        <HRule x={CX} y={380} w={CW} start={ts - 4} />
        {[0, trap.cut].map((min, k) => {
          const x0 = CX + k * 560;
          const top = 500;
          const base = 760;
          const th = base - top;
          return (
            <React.Fragment key={k}>
              <T2 x={x0} y={400} start={ts + k * 12} size={28} color={k ? K.red : K.ink}>
                {trap.titles[k]}
              </T2>
              <Svg>
                {trap.values.map((v, j) => {
                  const h = ((v - min) / (trap.max - min)) * th * p(ts + 6 + k * 12 + j * 3, 22);
                  return <rect key={j} x={x0 + 70 + j * 190} y={base - h} width={130} height={h} fill={k === 1 && j === 1 ? K.red : j === 1 ? K.ink : K.bar} />;
                })}
                <line x1={x0 + 40} x2={x0 + 40 + 430 * p(ts + k * 12, 18)} y1={base} y2={base} stroke={K.ink} strokeWidth={3} />
              </Svg>
              <T2 x={x0 + 30} y={base - 18} start={ts + k * 12 + 4} anchor="right" size={23} color={k ? K.red : K.grey} weight={600}>
                {String(min)}
              </T2>
              {trap.values.map((v, j) => {
                const h = ((v - min) / (trap.max - min)) * th;
                return (
                  <React.Fragment key={j}>
                    <T2 x={x0 + 70 + j * 190 + 65} y={base - h - 48} start={ts + 16 + k * 12 + j * 3} anchor="center" size={34}>
                      {String(v)}
                    </T2>
                    <T2 x={x0 + 70 + j * 190 + 65} y={base + 10} start={ts + 10 + k * 12} anchor="center" size={23} color={K.grey} weight={400}>
                      {trap.labels[j]}
                    </T2>
                  </React.Fragment>
                );
              })}
              <T2 x={x0 + 40} y={base + 54} start={ts + 22 + k * 12} size={26} color={k ? K.red : K.ink}>
                {trap.captions[k]}
              </T2>
            </React.Fragment>
          );
        })}
        <T2 x={SX} y={590} start={sd} size={32} width={SW} lh={1.35}>
          {side.text}
        </T2>
        <Box x={SX} y={720} w={SW} start={bs}>
          {box.text}
        </Box>
      </Exit>
    </>
  );
};

/* ==================== 03 table: count · percent · rate ==================== */
type Col = {head: string; sub?: string; at?: string; w: number; bar?: boolean; accent?: boolean};
const Table2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const cols = scene.columns as Col[];
  const rows = scene.rows as string[][];
  const side = (scene.side as Cue[]) ?? [];
  const hl = scene.highlight as {col: number; at: string};
  const rank = scene.rank as {at: string; rows: {label: string; order: string[]}[]};
  const box = scene.box as Cue;
  const colS = cols.map((c, i) => cue(c.at, i * 12));
  const sideS = side.map((s, i) => cue(s.at, 60 + i * 60));
  const hS = cue(hl.at, 300);
  const rS = cue(rank.at, hS);
  const bS = cue(box.at, 360);
  const left = (i: number) => CX + cols.slice(0, i).reduce((a, c) => a + c.w, 0);
  const maxes = cols.map((c, i) => (c.bar ? Math.max(...rows.map((r) => num(r[i]))) : 0));
  const top = 200;
  const headH = 92;
  const rowH = 88;
  const tb = top + headH + rows.length * rowH;
  const hp = p(hS, 16);
  return (
    <Exit hold={hold}>
      {hp > 0 ? (
        <div style={{position: 'absolute', left: left(hl.col) - 10, top: top - 10, width: cols[hl.col].w + 10, height: (tb - top + 20) * hp, border: `4px solid ${K.red}`}} />
      ) : null}
      {cols.map((c, i) => (
        <React.Fragment key={i}>
          <T2 x={left(i)} y={top} start={colS[i]} size={28} color={c.accent ? K.red : K.ink}>
            {c.head}
          </T2>
          {c.sub ? (
            <T2 x={left(i)} y={top + 42} start={colS[i] + 2} size={21} color={K.grey} weight={400}>
              {c.sub}
            </T2>
          ) : null}
        </React.Fragment>
      ))}
      <HRule x={CX} y={top + headH - 8} w={CW} start={colS[0]} weight={3} />
      {rows.map((r, ri) => {
        const y = top + headH + ri * rowH;
        return (
          <React.Fragment key={ri}>
            <HRule x={CX} y={y + rowH - 2} w={CW} start={colS[0] + 4 + ri * 2} color={K.track} />
            {r.map((cell, ci) => {
              const c = cols[ci];
              const s = colS[ci] + ri * 3;
              if (c.bar) {
                const v = num(cell);
                const isMax = v === maxes[ci];
                const bx = 110;
                const bw = ((c.w - bx - 30) * v) / maxes[ci];
                return (
                  <React.Fragment key={ci}>
                    <T2 x={left(ci)} y={y + 22} start={s + 2} size={34} color={isMax ? K.red : K.ink}>
                      {cell}
                    </T2>
                    <div style={{position: 'absolute', left: left(ci) + bx, top: y + rowH / 2 - 14, height: 24, width: bw * p(s + 4, 22), background: isMax ? K.red : K.bar}} />
                  </React.Fragment>
                );
              }
              return (
                <T2 key={ci} x={left(ci)} y={y + 22} start={s + 2} size={32} weight={ci === 0 ? 700 : 500}>
                  {cell}
                </T2>
              );
            })}
          </React.Fragment>
        );
      })}
      {rank.rows.map((rr, i) => {
        const y = tb + 40 + i * 76;
        return (
          <React.Fragment key={i}>
            <T2 x={CX} y={y + 10} start={rS + i * 10} size={24} color={K.grey} weight={500}>
              {rr.label}
            </T2>
            {rr.order.map((o, j) => (
              <div key={j} style={{position: 'absolute', left: CX + 230 + j * 150, top: y}}>
                <Reveal start={rS + i * 10 + 3 + j * 2}>
                  <div style={{...sans, width: 130, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 700, background: j === 0 ? K.red : 'transparent', color: j === 0 ? K.paper : K.ink, border: `2px solid ${j === 0 ? K.red : K.ink}`}}>
                    {`${j + 1}. ${o}`}
                  </div>
                </Reveal>
              </div>
            ))}
          </React.Fragment>
        );
      })}
      {side.map((s, i) => (
        <T2 key={i} x={SX} y={560 + i * 58} start={sideS[i]} size={28} width={SW}>
          {s.text}
        </T2>
      ))}
      <Box x={SX} y={720} w={SW} start={bS} color={K.red}>
        {box.text}
      </Box>
    </Exit>
  );
};

/* =============== 04 percentage points vs percent change =============== */
const Delta2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const before = scene.before as {label: string; value: number; at: string};
  const after = scene.after as {label: string; value: number; at: string};
  const m1 = scene.m1 as {label: string; expr: string; result: string; at: string};
  const m2 = scene.m2 as {label: string; formula: string; expr: string; result: string; at: string};
  const box = scene.box as Cue & {small?: string};
  const s0 = cue(before.at, 20);
  const s1 = cue(after.at, 50);
  const r0 = cue(m1.at, 90);
  const r1 = cue(m2.at, 150);
  const bs = cue(box.at, 260);
  const u = 46; // px per percent
  const vx = CX + after.value * u + 40;
  const bar = (y: number, v: number, color: string, s: number) => <div style={{position: 'absolute', left: CX, top: y, height: 66, width: v * u * p(s, 22), background: color}} />;
  return (
    <Exit hold={hold}>
      <T2 x={CX} y={150} start={s0} size={24} color={K.grey} weight={500}>
        {before.label}
      </T2>
      {bar(190, before.value, K.ink, s0 + 2)}
      <div
        style={{
          position: 'absolute',
          left: CX + before.value * u,
          top: 190,
          width: (after.value - before.value) * u * p(r0, 16),
          height: 66,
          border: p(r0, 16) > 0 ? `3px dashed ${K.ink}` : 'none',
          boxSizing: 'border-box',
        }}
      />
      <T2 x={vx} y={196} start={s0 + 8} size={46}>
        {`${before.value}%`}
      </T2>
      <T2 x={CX} y={280} start={s1} size={24} color={K.grey} weight={500}>
        {after.label}
      </T2>
      {bar(320, after.value, K.red, s1 + 2)}
      <T2 x={vx} y={326} start={s1 + 8} size={46} color={K.red}>
        {`${after.value}%`}
      </T2>
      <HRule x={CX} y={440} w={CW} start={r0} />
      <T2 x={CX} y={458} start={r0 + 2} size={24} color={K.grey} weight={500}>
        {m1.label}
      </T2>
      <T2 x={CX} y={500} start={r0 + 6} size={54}>
        {m1.expr} <span style={{color: K.red}}>{m1.result}</span>
      </T2>
      <HRule x={CX} y={610} w={CW} start={r1} />
      <T2 x={CX} y={628} start={r1 + 2} size={24} color={K.grey} weight={500}>
        {m2.label}
      </T2>
      <T2 x={CX} y={668} start={r1 + 6} size={30}>
        {m2.formula}
      </T2>
      <T2 x={CX} y={730} start={r1 + 16} size={54}>
        {m2.expr}
      </T2>
      <T2 x={CX + 560} y={704} start={r1 + 26} size={92} color={K.red}>
        {m2.result}
      </T2>
      <Box x={SX} y={620} w={SW} start={bs} small={box.small}>
        {box.text}
      </Box>
    </Exit>
  );
};

/* ===================== 05 mean · median · mode ===================== */
const Center2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const vals = scene.values as number[];
  const labels = scene.labels as string[];
  const intro = cue(scene.introAt as string, 4);
  const mAt = scene.mean as Cue & {formula: string; result: string};
  const dAt = scene.median as Cue & {note: string};
  const oAt = scene.mode as Cue;
  const tail = scene.tail as Cue & {lines: string[]};
  const box = scene.box as Cue;
  const ms = cue(mAt.at, 30);
  const ds = cue(dAt.at, 120);
  const os = cue(oAt.at, 200);
  const ts = cue(tail.at, 300);
  const bs = cue(box.at, 420);

  const sorted = [...vals].sort((a, b) => a - b);
  const n = vals.length;
  const mean = vals.reduce((a, b) => a + b, 0) / n;
  const median = quantile(sorted, 0.5);
  const counts = new Map<number, number>();
  vals.forEach((v) => counts.set(v, (counts.get(v) ?? 0) + 1));
  const modeCount = Math.max(...counts.values());
  const mode = [...counts.entries()].find(([, c]) => c === modeCount)![0];
  const modeIdx = vals.map((v, i) => (v === mode ? i : -1)).filter((i) => i >= 0);
  const medIdx = Math.floor(n / 2);

  const x0 = 960;
  const bw = 66;
  const gap = 29;
  const base = 790;
  const unit = 520 / Math.max(...vals);
  const Y = (v: number) => base - v * unit;
  const bx = (i: number) => x0 + i * (bw + gap);
  const pm = p(ms + 4, 22);
  const pd = p(ds + 4, 22);
  const po = p(os + 4, 16);
  const pt = p(ts, 14);
  return (
    <Exit hold={hold}>
      <OutlineTag x={CX} y={150} start={intro} text="ข้อมูลสมมติ" />
      <Svg>
        {vals.map((v, i) => {
          const h = v * unit * p(intro + i * 2, 20);
          const isTail = i === n - 1 && pt > 0;
          const isMed = i === medIdx && pd > 0;
          return <rect key={i} x={bx(i)} y={base - h} width={bw} height={h} fill={isTail ? K.red : isMed ? K.ink : K.bar} />;
        })}
        <line x1={CX} x2={CX + CW * p(intro, 20)} y1={base} y2={base} stroke={K.ink} strokeWidth={3} />
        <line x1={x0 - 20} x2={x0 - 20 + (RX - x0 + 20) * pm} y1={Y(mean)} y2={Y(mean)} stroke={K.red} strokeWidth={4} />
        <line x1={x0 - 20} x2={x0 - 20 + (RX - x0 + 20) * pd} y1={Y(median)} y2={Y(median)} stroke={K.ink} strokeWidth={4} />
        {pd > 0 ? <rect x={bx(medIdx) - 8} y={Y(vals[medIdx]) - 60} width={bw + 16} height={base - Y(vals[medIdx]) + 60 + 44} fill="none" stroke={K.red} strokeWidth={3} opacity={pd} /> : null}
        <path
          d={`M${bx(modeIdx[0])},${base + 52} v10 H${bx(modeIdx.at(-1)!) + bw} v-10`}
          fill="none"
          stroke={K.red}
          strokeWidth={3}
          opacity={po}
        />
      </Svg>
      {vals.map((v, i) => (
        <React.Fragment key={i}>
          <T2 x={bx(i) + bw / 2} y={Y(v) - 46} start={intro + 6 + i * 2} anchor="center" size={32} color={i === n - 1 && pt > 0 ? K.red : K.ink}>
            {String(v)}
          </T2>
          <T2 x={bx(i) + bw / 2} y={base + 12} start={intro + 8 + i * 2} anchor="center" size={22} color={K.grey} weight={400}>
            {labels[i]}
          </T2>
        </React.Fragment>
      ))}
      <T2 x={CX} y={Y(mean) - 42} start={ms + 10} size={29} color={K.red}>
        {`ค่าเฉลี่ย ${fmt(mean, 1)}`}
      </T2>
      <T2 x={CX} y={Y(median) - 18} start={ds + 10} size={29}>
        {`มัธยฐาน ${fmt(median)}`}
      </T2>
      <T2 x={(bx(modeIdx[0]) + bx(modeIdx.at(-1)!) + bw) / 2} y={base + 70} start={os + 8} anchor="center" size={26} color={K.red}>
        {`ฐานนิยม ${mode} · พบ ${modeCount} ครั้ง`}
      </T2>
      <div style={{position: 'absolute', right: 1920 - (bx(n - 1) - 24), top: Y(vals[n - 1]) + 6, textAlign: 'right'}}>
        {tail.lines.map((l, i) => (
          <Reveal key={i} start={ts + 6 + i * 3}>
            <div style={{...sans, fontSize: 30, fontWeight: 700, color: K.red, lineHeight: 1.3}}>{l}</div>
          </Reveal>
        ))}
      </div>
      <T2 x={SX} y={560} start={ms + 6} size={29}>
        {mAt.formula}
      </T2>
      <T2 x={SX} y={604} start={ms + 14} size={29} color={K.red}>
        {mAt.result}
      </T2>
      <T2 x={SX} y={664} start={ds + 8} size={26} color={K.grey} weight={500} width={SW}>
        {dAt.note}
      </T2>
      <Box x={SX} y={740} w={SW} start={bs}>
        {box.text}
      </Box>
    </Exit>
  );
};

/* ===================== 06 spread: range · IQR · P95 · SD ===================== */
type SpreadItem = {key: 'range' | 'outlier' | 'iqr' | 'p95' | 'sd'; en?: string; text?: string; at: string};
const Spread2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const vals = [...(scene.values as number[])].sort((a, b) => a - b);
  const unit = (scene.unit as string) ?? '';
  const axisMax = (scene.axisMax as number) ?? 100;
  const its = scene.items as SpreadItem[];
  const side = scene.side as Cue;
  const box = scene.box as Cue;
  const dotsAt = cue(scene.dotsAt as string, 4);
  const sideS = cue(side.at, dotsAt);
  const st: Record<string, number> = {};
  its.forEach((it, i) => (st[it.key] = cue(it.at, 40 + i * 60)));
  const bS = cue(box.at, st.outlier ?? 100);

  const min = vals[0];
  const max = vals[vals.length - 1];
  const q1 = quantile(vals, 0.25);
  const med = quantile(vals, 0.5);
  const q3 = quantile(vals, 0.75);
  const p95 = quantile(vals, 0.95);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);

  const x0 = CX + 20;
  const w = CW - 40;
  const X = (v: number) => x0 + (v / axisMax) * w;
  const r = rng(11);
  const jit = vals.map(() => (r() - 0.5) * 70);
  const dotY = 290;
  const boxY = 410;
  const sdY = 488;
  const base = 540;
  const value: Record<string, string> = {
    range: `${fmt(max - min)} ${unit}`,
    iqr: `${fmt(q3 - q1, 1)} ${unit}`,
    p95: `${fmt(p95, 1)} ${unit}`,
    sd: `${fmt(sd, 1)} ${unit}`,
  };
  const detail: Record<string, string> = {
    range: `สูงสุด ${fmt(max)} − ต่ำสุด ${fmt(min)}`,
    iqr: `Q3 ${fmt(q3, 1)} − Q1 ${fmt(q1, 1)}`,
    p95: '95% ของค่าต่ำกว่านี้',
    sd: `ค่าเฉลี่ย ${fmt(mean, 1)} ± ${fmt(sd, 1)}`,
  };
  const pr = p(st.range ?? 0, 22);
  const po = p(st.outlier ?? 0, 14);
  const pi = p(st.iqr ?? 0, 20);
  const p9 = p(st.p95 ?? 0, 20);
  const ps = p(st.sd ?? 0, 20);
  const cards = its.filter((i) => i.en);
  return (
    <Exit hold={hold}>
      <OutlineTag x={CX} y={150} start={dotsAt} text="ข้อมูลสมมติ" />
      <Svg>
        <path d={`M${X(min)},${222} v-14 H${X(min) + (X(max) - X(min)) * pr} v14`} fill="none" stroke={K.ink} strokeWidth={3} opacity={pr > 0 ? 1 : 0} />
        <line x1={X(p95)} x2={X(p95)} y1={base} y2={base - (base - 240) * p9} stroke={K.red} strokeWidth={4} strokeDasharray="10 8" />
        {vals.map((v, i) => (
          <circle key={i} cx={X(v)} cy={dotY + jit[i]} r={10 * p(dotsAt + i * 0.6, 10)} fill={v === max && po > 0 ? K.red : K.ink} opacity={v === max ? 1 : 0.75} />
        ))}
        <circle cx={X(max)} cy={dotY + jit[vals.length - 1]} r={26} fill="none" stroke={K.red} strokeWidth={4} opacity={po} />
        <line x1={X(min)} x2={X(q1)} y1={boxY} y2={boxY} stroke={K.ink} strokeWidth={2} opacity={pi} />
        <line x1={X(q3)} x2={X(max)} y1={boxY} y2={boxY} stroke={K.ink} strokeWidth={2} opacity={pi} />
        <rect x={X(q1)} y={boxY - 30} width={(X(q3) - X(q1)) * pi} height={60} fill={K.bar} stroke={K.ink} strokeWidth={pi > 0 ? 3 : 0} />
        <line x1={X(med)} x2={X(med)} y1={boxY - 30} y2={boxY + 30} stroke={K.ink} strokeWidth={6} opacity={pi > 0.9 ? 1 : 0} />
        <rect x={X(mean - sd * ps)} y={sdY - 9} width={(X(mean + sd) - X(mean - sd)) * ps} height={18} fill={K.ink} />
        <circle cx={X(mean)} cy={sdY} r={11 * ps} fill={K.paper} stroke={K.ink} strokeWidth={4} />
        <line x1={x0} x2={x0 + w * p(dotsAt, 20)} y1={base} y2={base} stroke={K.ink} strokeWidth={3} />
      </Svg>
      <T2 x={(X(min) + X(max)) / 2} y={168} start={(st.range ?? 0) + 6} anchor="center" size={26}>
        Range
      </T2>
      <T2 x={X(max)} y={dotY + jit[vals.length - 1] + 30} start={(st.outlier ?? 0) + 4} anchor="center" size={24} color={K.red}>
        ค่าผิดปกติ
      </T2>
      <T2 x={X(q3) + 14} y={boxY - 62} start={(st.iqr ?? 0) + 8} size={24}>
        IQR
      </T2>
      <T2 x={X(p95) + 12} y={boxY - 4} start={(st.p95 ?? 0) + 6} size={24} color={K.red}>
        P95
      </T2>
      <T2 x={X(mean + sd) + 16} y={sdY - 18} start={(st.sd ?? 0) + 6} size={24}>
        ±SD
      </T2>
      {Array.from({length: axisMax / 10 + 1}, (_, i) => i * 10).map((t) => (
        <T2 key={t} x={X(t)} y={base + 8} start={dotsAt + 6} anchor="center" size={21} color={K.grey} weight={400}>
          {String(t)}
        </T2>
      ))}
      <T2 x={x0 + w} y={base + 42} start={dotsAt + 10} anchor="right" size={22} color={K.grey} weight={500}>
        {scene.axisLabel as string}
      </T2>
      {cards.map((it, i) => {
        const s = st[it.key];
        const x = CX + i * (CW / 4);
        const cw = CW / 4 - 24;
        const color = it.key === 'p95' ? K.red : K.ink;
        return (
          <React.Fragment key={it.key}>
            <HRule x={x} y={650} w={cw} start={s} weight={6} color={color} />
            <T2 x={x} y={668} start={s + 2} size={23} color={K.grey} weight={500}>{`${it.en} · ${it.text}`}</T2>
            <T2 x={x} y={706} start={s + 6} size={50} color={color}>
              {value[it.key]}
            </T2>
            <T2 x={x} y={778} start={s + 9} size={22} color={K.grey} weight={400}>
              {detail[it.key]}
            </T2>
          </React.Fragment>
        );
      })}
      <T2 x={SX} y={560} start={sideS} size={32} width={SW} lh={1.35}>
        {side.text}
      </T2>
      <Box x={SX} y={700} w={SW} start={bS} color={K.red} size={28}>
        {box.text}
      </Box>
    </Exit>
  );
};

/* ===================== 07 comparing over time ===================== */
type Panel = {kind: 'yoy' | 'mom' | 'ma' | 'index'; en: string; text: string; at: string; labels?: string[]};
const season = (m: number) => 100 + 18 * Math.sin(((m - 2) / 12) * 2 * Math.PI) + (m === 11 ? 14 : 0);

const Mini: React.FC<{panel: Panel; s: number; x: number; y: number; w: number; h: number}> = ({panel, s, x, y, w, h}) => {
  const p = useP();
  const d = p(s + 6, 40);
  const r = rng(panel.kind.length * 97);
  let series: {pts: number[]; color: string; width: number; label?: string}[] = [];
  let mark: {i: number; text: string} | null = null;
  let ref: number | null = null;
  if (panel.kind === 'yoy') {
    const ly = Array.from({length: 12}, (_, m) => season(m) + gauss(r) * 2);
    const ty = Array.from({length: 12}, (_, m) => season(m) * 1.08 + gauss(r) * 2);
    series = [
      {pts: ly, color: K.bar, width: 4, label: panel.labels?.[0]},
      {pts: ty, color: K.ink, width: 4, label: panel.labels?.[1]},
    ];
    mark = {i: 11, text: `+${fmt((ty[11] / ly[11] - 1) * 100)}%`};
  } else if (panel.kind === 'mom') {
    const v = [92, 95, 101, 104, 109, 105.7];
    series = [{pts: v, color: K.ink, width: 4}];
    mark = {i: v.length - 1, text: `${fmt((v[5] / v[4] - 1) * 100, 1)}%`};
  } else if (panel.kind === 'ma') {
    const raw = Array.from({length: 56}, (_, i) => 100 + i * 0.35 + (i % 7 >= 5 ? 14 : 0) + gauss(r) * 6);
    const ma = raw.map((_, i) => {
      const win = raw.slice(Math.max(0, i - 6), i + 1);
      return win.reduce((a, b) => a + b, 0) / win.length;
    });
    series = [
      {pts: raw, color: K.bar, width: 2.5, label: panel.labels?.[0]},
      {pts: ma, color: K.red, width: 5, label: panel.labels?.[1]},
    ];
  } else {
    const a = Array.from({length: 12}, (_, i) => 2400 * (1 + i * 0.011) + gauss(r) * 8);
    const b = Array.from({length: 12}, (_, i) => 300 * (1 + i * 0.032) + gauss(r) * 2);
    series = [
      {pts: a.map((v) => (v / a[0]) * 100), color: K.ink, width: 4, label: panel.labels?.[0]},
      {pts: b.map((v) => (v / b[0]) * 100), color: K.red, width: 4, label: panel.labels?.[1]},
    ];
    ref = 100;
  }
  const all = series.flatMap((q) => q.pts).concat(ref ?? []);
  const lo = Math.min(...all) - 4;
  const hi = Math.max(...all) + 4;
  const Y = (v: number) => y + h - ((v - lo) / (hi - lo)) * h;
  const lw = w - 140;
  const Xs = (n: number, i: number) => x + (i / (n - 1)) * lw;
  const labelY = series.map((q) => Y(q.pts[q.pts.length - 1]));
  if (labelY.length === 2 && Math.abs(labelY[0] - labelY[1]) < 40) {
    const mid = (labelY[0] + labelY[1]) / 2;
    const up = labelY[0] < labelY[1] ? 0 : 1;
    labelY[up] = mid - 20;
    labelY[1 - up] = mid + 20;
  }
  const n0 = series[0].pts.length;
  return (
    <>
      <Svg>
        <line x1={x} x2={x + lw * p(s, 16)} y1={y + h} y2={y + h} stroke={K.ink} strokeWidth={2} />
        {ref !== null ? <line x1={x} x2={x + lw * p(s, 16)} y1={Y(ref)} y2={Y(ref)} stroke={K.grey} strokeWidth={2} strokeDasharray="8 8" /> : null}
        {series.map((q, k) => (
          <DrawLine key={k} pts={q.pts.map((v, i) => [Xs(q.pts.length, i), Y(v)])} p={d} stroke={q.color} width={q.width} />
        ))}
        {mark && panel.kind === 'yoy' ? (
          <g opacity={p(s + 46, 10)}>
            <line x1={Xs(12, 11)} x2={Xs(12, 11)} y1={Y(series[0].pts[11])} y2={Y(series[1].pts[11])} stroke={K.red} strokeWidth={4} />
            <circle cx={Xs(12, 11)} cy={Y(series[0].pts[11])} r={8} fill={K.grey} />
            <circle cx={Xs(12, 11)} cy={Y(series[1].pts[11])} r={8} fill={K.red} />
          </g>
        ) : null}
        {mark && panel.kind === 'mom' ? (
          <g opacity={p(s + 46, 10)}>
            <circle cx={Xs(n0, n0 - 2)} cy={Y(series[0].pts[n0 - 2])} r={9} fill={K.ink} />
            <circle cx={Xs(n0, n0 - 1)} cy={Y(series[0].pts[n0 - 1])} r={9} fill={K.red} />
          </g>
        ) : null}
      </Svg>
      {series.map((q, k) =>
        q.label ? (
          <T2 key={k} x={x + lw + 14} y={labelY[k] - 16} start={s + 44} size={22} color={q.color === K.bar ? K.grey : q.color}>
            {q.label}
          </T2>
        ) : null,
      )}
      {mark ? (
        <T2
          x={Xs(n0, mark.i) + (panel.kind === 'yoy' ? -18 : 14)}
          y={panel.kind === 'yoy' ? Y(series[1].pts[mark.i]) - 48 : Y(series[0].pts[mark.i]) + 6}
          anchor={panel.kind === 'yoy' ? 'right' : 'left'}
          start={s + 50}
          size={28}
          color={K.red}
        >
          {mark.text}
        </T2>
      ) : null}
      {ref !== null ? (
        <T2 x={x - 8} y={Y(ref) - 14} start={s + 8} anchor="right" size={20} color={K.grey} weight={500}>
          100
        </T2>
      ) : null}
    </>
  );
};

const Time2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const side = scene.side as Cue;
  const sS = cue(side.at, 6);
  const panels = scene.panels as Panel[];
  const starts = panels.map((q, i) => cue(q.at, 10 + i * 90));
  const pw = (CW - 40) / 2;
  return (
    <Exit hold={hold}>
      {panels.map((q, i) => {
        const x = CX + (i % 2) * (pw + 40);
        const y = 160 + Math.floor(i / 2) * 370;
        return (
          <React.Fragment key={i}>
            <HRule x={x} y={y} w={pw} start={4 + i * 4} weight={3} color={K.track} />
            <HRule x={x} y={y} w={pw} start={starts[i]} weight={3} />
            <T2 x={x + pw} y={y + 16} start={6 + i * 4} anchor="right" size={24} color={K.grey} weight={600}>
              {String(i + 1).padStart(2, '0')}
            </T2>
            <div style={{position: 'absolute', left: x, top: y + 16, display: 'flex', gap: 16, alignItems: 'baseline'}}>
              <Reveal start={starts[i] + 2}>
                <div style={{...sans, fontSize: 26, fontWeight: 700, color: K.red}}>{q.en}</div>
              </Reveal>
              <Reveal start={starts[i] + 4}>
                <div style={{...sans, fontSize: 30, fontWeight: 700}}>{q.text}</div>
              </Reveal>
            </div>
            <Mini panel={q} s={starts[i] + 4} x={x + 40} y={y + 90} w={pw - 40} h={210} />
          </React.Fragment>
        );
      })}
      <T2 x={SX} y={560} start={sS} size={32} width={SW} lh={1.35}>
        {side.text}
      </T2>
    </Exit>
  );
};

/* ===================== 08 correlation + Euler diagram ===================== */
type Plot = {r: number; text: string; at: string};
const scatter = (target: number, seed: number, n = 36) => {
  const r = rng(seed);
  const pts = Array.from({length: n}, () => {
    const a = gauss(r);
    const b = gauss(r);
    return [a, target * a + Math.sqrt(1 - target * target) * b] as [number, number];
  });
  const mx = pts.reduce((s, q) => s + q[0], 0) / n;
  const my = pts.reduce((s, q) => s + q[1], 0) / n;
  const sxy = pts.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0);
  const sxx = pts.reduce((s, q) => s + (q[0] - mx) ** 2, 0);
  const syy = pts.reduce((s, q) => s + (q[1] - my) ** 2, 0);
  return {pts, r: sxy / Math.sqrt(sxx * syy)};
};

const Correl2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const p = useP();
  const plots = scene.plots as Plot[];
  const scaleAt = cue(scene.scaleAt as string, 6);
  const ps = plots.map((q, i) => cue(q.at, 10 + i * 30));
  const euler = scene.euler as {outer: string; inner: string; lines: string[]; at: string};
  const es = cue(euler.at, 160);
  const box = scene.box as Cue & {small?: string};
  const bs = cue(box.at, 200);
  const data = plots.map((q, i) => scatter(q.r, 31 + i * 7));
  const sx = CX + 20;
  const sw = CW - 40;
  const scaleY = 210;
  const R = (v: number) => sx + ((v + 1) / 2) * sw;
  const size = 230;
  const gap = (CW - size * 3) / 2;
  const top = 260;
  const ex = CX + 130;
  const ey = 760;
  const pe = p(es, 22);
  const pi = p(es + 12, 22);
  return (
    <Exit hold={hold}>
      <Svg>
        <line x1={sx} x2={sx + sw * p(scaleAt, 20)} y1={scaleY} y2={scaleY} stroke={K.ink} strokeWidth={3} />
        {[-1, 0, 1].map((t) => (
          <line key={t} x1={R(t)} x2={R(t)} y1={scaleY - 10} y2={scaleY + 10} stroke={K.ink} strokeWidth={3} opacity={p(scaleAt + 6, 10)} />
        ))}
        {data.map((d, i) => (
          <circle key={i} cx={R(d.r)} cy={scaleY} r={12 * p(ps[i] + 10, 12)} fill={i === 2 ? K.grey : K.red} />
        ))}
        {data.map((d, i) => {
          const x0 = CX + i * (size + gap);
          const g = p(ps[i], 16);
          return (
            <g key={i}>
              <rect x={x0} y={top} width={size} height={size} fill="none" stroke={K.ink} strokeWidth={2} opacity={g} />
              {d.pts.map(([a, b], j) => (
                <circle
                  key={j}
                  cx={x0 + size / 2 + Math.max(-2.6, Math.min(2.6, a)) * (size / 6)}
                  cy={top + size / 2 - Math.max(-2.6, Math.min(2.6, b)) * (size / 6)}
                  r={7 * p(ps[i] + 4 + j * 0.4, 8)}
                  fill={i === 2 ? K.bar : K.ink}
                />
              ))}
            </g>
          );
        })}
        <circle cx={ex} cy={ey} r={125 * pe} fill="rgba(17,17,17,0.05)" stroke={K.ink} strokeWidth={3} />
        <circle cx={ex + 30} cy={ey + 48} r={56 * pi} fill={K.red} />
      </Svg>
      {[-1, 0, 1].map((t) => (
        <T2 key={t} x={R(t)} y={scaleY - 52} start={scaleAt + 8} anchor="center" size={24} color={K.grey} weight={600}>
          {t > 0 ? '+1' : t < 0 ? '−1' : '0'}
        </T2>
      ))}
      {plots.map((q, i) => {
        const x0 = CX + i * (size + gap);
        return (
          <React.Fragment key={i}>
            <T2 x={x0} y={top + size + 14} start={ps[i] + 8} size={28} color={i === 2 ? K.grey : K.red}>{`r = ${fmt(data[i].r, 2)}`}</T2>
            <T2 x={x0} y={top + size + 52} start={ps[i] + 10} size={26}>
              {q.text}
            </T2>
          </React.Fragment>
        );
      })}
      <HRule x={CX} y={612} w={CW} start={es - 4} color={K.track} />
      <T2 x={ex} y={ey - 104} start={es + 6} anchor="center" size={24}>
        {euler.outer}
      </T2>
      <T2 x={ex + 30} y={ey + 32} start={es + 18} anchor="center" size={22} color={K.paper}>
        {euler.inner}
      </T2>
      <div style={{position: 'absolute', left: ex + 170, top: 660, width: RX - (ex + 170)}}>
        {euler.lines.map((l, i) => (
          <Reveal key={i} start={es + 14 + i * 6} style={{marginBottom: 10}}>
            <div style={{...sans, fontSize: i === 2 ? 25 : 31, fontWeight: i === 2 ? 500 : 700, color: i === 1 ? K.red : i === 2 ? K.grey : K.ink, lineHeight: 1.3}}>{l}</div>
          </Reveal>
        ))}
      </div>
      <Box x={SX} y={600} w={SW} start={bs} color={K.red} small={box.small}>
        {box.text}
      </Box>
    </Exit>
  );
};

/* ===================== 09 summary + next episode ===================== */
type SumItem = Cue & {sub?: string};
const SummaryList: React.FC<{items: SumItem[]; starts: number[]}> = ({items, starts}) => (
  <>
    {items.map((it, i) => {
      const y = 150 + i * 122;
      return (
        <React.Fragment key={i}>
          <HRule x={CX} y={y} w={CW} start={starts[i]} />
          <T2 x={CX} y={y + 20} start={starts[i] + 2} size={40} color={K.red}>
            {String(i + 1).padStart(2, '0')}
          </T2>
          <T2 x={CX + 80} y={y + 18} start={starts[i] + 3} size={40}>
            {it.text}
          </T2>
          {it.sub ? (
            <T2 x={CX + 80} y={y + 74} start={starts[i] + 6} size={23} color={K.grey} weight={400}>
              {it.sub}
            </T2>
          ) : null}
        </React.Fragment>
      );
    })}
  </>
);

const Summary2: React.FC<P> = ({scene, hold}) => {
  const cue = useCue();
  const items = (scene.items as SumItem[]) ?? [];
  const starts = items.map((it, i) => cue(it.at, 10 + i * 30));
  return (
    <Exit hold={hold}>
      <SummaryList items={items} starts={starts} />
    </Exit>
  );
};

const Outro2: React.FC<P> = ({scene, episode, prev, cont}) => {
  const items = cont && prev?.type === 'summary' ? ((prev.items as SumItem[]) ?? []) : [];
  const p = useP()(4, 16);
  return (
    <Exit>
      <SummaryList items={items} starts={items.map(() => -100)} />
      <div style={{position: 'absolute', left: CX, top: 640, width: CW, overflow: 'hidden'}}>
        <div style={{background: K.ink, padding: '30px 36px 34px', transform: `translateY(${(1 - p) * 100}%)`}}>
          <Reveal start={10}>
            <div style={{...sans, fontSize: 24, fontWeight: 600, color: K.red}}>{(scene.label as string) ?? 'ตอนต่อไป'}</div>
          </Reveal>
          <Reveal start={13}>
            <div style={{...sans, fontSize: (episode.next ?? '').length > 34 ? 38 : 46, fontWeight: 700, color: K.paper, marginTop: 6, lineHeight: 1.3}}>{episode.next}</div>
          </Reveal>
          {scene.sub ? (
            <Reveal start={16}>
              <div style={{...sans, fontSize: 24, color: '#BDB8AF', marginTop: 8}}>{scene.sub as string}</div>
            </Reveal>
          ) : null}
        </div>
      </div>
    </Exit>
  );
};

// Picture-based (v3) variants keep the scene types hook/title/outro so the extra seconds in Root still apply.
const PH = PICTURE_SCENES['p-hook'];
const PT = PICTURE_SCENES['p-title'];
const PN = PICTURE_SCENES['p-next'];
const HookAny: React.FC<P> = (p) => (p.scene.main ? <PH {...p} /> : p.scene.series ? <Hook2 {...p} /> : <HookText {...p} />);
const TitleAny: React.FC<P> = (p) => (p.scene.icons ? <PT {...p} /> : p.prev?.series ? <Title2 {...p} /> : <TitleAgenda {...p} />);
const OutroAny: React.FC<P> = (p) => (p.scene.icon ? <PN {...p} /> : <Outro2 {...p} />);

const SCENES2: Record<string, React.FC<P>> = {
  hook: HookAny,
  title: TitleAny,
  list: ListG,
  statement: StatementG,
  columns: ColumnsG,
  cards: CardsG,
  ladder: LadderG,
  compare: CompareG,
  checklist: ChecklistG,
  channels: Channels2,
  table: Table2,
  delta: Delta2,
  center: Center2,
  spread: Spread2,
  time: Time2,
  correl: Correl2,
  summary: Summary2,
  outro: OutroAny,
  ...PICTURE_SCENES,
};

export const SceneView2: React.FC<P> = (props) => {
  const Comp = SCENES2[props.scene.type];
  return Comp ? <Comp {...props} /> : null;
};
