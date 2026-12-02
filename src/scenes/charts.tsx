/**
 * Information-graphic scene templates: bar charts, data tables, histograms, box plots,
 * time-series small multiples, scatter plots and Euler/Venn diagrams.
 * Every mark is driven by the narration cues (`at`), so the visuals stay locked to the
 * existing voice-over. Chart numbers that can be computed (mean, median, quartiles, r…)
 * are computed from the data in the episode JSON, never typed by hand.
 */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Kicker, Reveal, Rule, SceneFrame, Square, ease} from '../components/motion';
import {C, FONT, GRID, T, colX, span} from '../theme';
import {useCue} from '../timing';
import type {Episode, Scene} from '../types';

type P = {scene: Scene; episode: Episode};
type Cue = {text?: string; at?: string};

const mono: React.CSSProperties = {fontFamily: FONT.mono, letterSpacing: 1};
const BAR = '#C9C5BC'; // neutral bar fill: recedes behind the red / ink highlights
const GREEN = '#0E8A5F';
const SOFT = '#55534E';

const useP = () => {
  const f = useCurrentFrame();
  return (start: number, dur = 18) =>
    interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fmt = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d});
const num = (s: string) => Number(String(s).replace(/[^0-9.\-]/g, ''));

/** Deterministic random numbers, so every frame draws the same points. */
const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());

const quantile = (sorted: number[], q: number) => {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (pos - lo);
};

/** Red (or ink) band across the bottom of the grid. */
const Banner: React.FC<{text: string; start: number; color?: string}> = ({text, start, color = C.red}) => {
  const p = useP()(start, 16);
  return (
    <div style={{position: 'absolute', left: colX(0), bottom: GRID.bottom - 16, width: span(12), height: 100, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: color, transform: `scaleX(${p})`, transformOrigin: 'left'}} />
      <div style={{position: 'absolute', left: 36, top: 20}}>
        <Reveal start={start + 6}>
          <div style={{fontSize: T.h3 - 2, fontWeight: 700, color: C.paper}}>{text}</div>
        </Reveal>
      </div>
    </div>
  );
};

/** A small label pinned at an absolute position. */
const Tag: React.FC<{x: number; y: number; start: number; color?: string; size?: number; children: React.ReactNode; anchor?: 'left' | 'center' | 'right'; bold?: boolean}> = ({
  x,
  y,
  start,
  color = C.ink,
  size = T.small,
  children,
  anchor = 'left',
  bold,
}) => {
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(${tx})`, whiteSpace: 'nowrap'}}>
      <Reveal start={start}>
        <div style={{...mono, fontSize: size, color, fontWeight: bold ? 600 : 400}}>{children}</div>
      </Reveal>
    </div>
  );
};

/** SVG path that draws itself from start to end. */
const DrawPath: React.FC<{d: string; p: number; stroke: string; width?: number; dash?: string}> = ({d, p, stroke, width = 3, dash}) =>
  dash ? (
    <path d={d} fill="none" stroke={stroke} strokeWidth={width} strokeDasharray={dash} opacity={p > 0 ? 1 : 0} style={{clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`}} />
  ) : (
    <path d={d} fill="none" stroke={stroke} strokeWidth={width} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} strokeLinejoin="round" strokeLinecap="butt" />
  );

const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

/* =====================================================================
 * barhook — kinetic hook lines + a bar chart that re-ranks when the
 * measure changes (e.g. count → rate per 10,000 users).
 * ===================================================================== */
type Series = {label: string; values: number[]; at: string; digits?: number; highlight?: number};
const BarHook: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const lines = (scene.lines as (Cue & {accent?: boolean})[]) ?? [];
  const cats = scene.categories as string[];
  const series = scene.series as Series[];
  const subs = scene.subs as {values: string[]; at: string} | undefined;
  const lineStarts = lines.map((l, i) => cue(l.at, i * 10));
  const s0 = cue(series[0].at, 4);
  const s1 = cue(series[1].at, 150);
  const subStart = subs ? cue(subs.at, s1) : 0;
  const m = p(s1, 26);
  const max0 = Math.max(...series[0].values);
  const max1 = Math.max(...series[1].values);

  const x0 = colX(6);
  const w = span(6);
  const top = 330;
  const base = 820;
  const gap = 44;
  const bw = (w - gap * (cats.length - 1)) / cats.length;
  const hl = m < 0.5 ? series[0].highlight ?? 0 : series[1].highlight ?? 0;
  return (
    <SceneFrame>
      <div style={{position: 'absolute', left: colX(0), top: 0, bottom: 0, width: span(5), display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8}}>
        {lines.map((l, i) => (
          <Reveal key={i} start={lineStarts[i]}>
            <div style={{fontSize: 84, fontWeight: 700, lineHeight: 1.25, color: l.accent ? C.red : C.ink}}>{l.text}</div>
          </Reveal>
        ))}
      </div>
      {/* measure label: crossfades when the series changes */}
      <div style={{position: 'absolute', left: x0, top: top - 90, width: w, height: 50}}>
        <div style={{position: 'absolute', opacity: 1 - m, ...mono, fontSize: T.small + 2, color: SOFT}}>
          <Reveal start={s0}>{series[0].label}</Reveal>
        </div>
        <div style={{position: 'absolute', opacity: m, ...mono, fontSize: T.small + 2, color: C.red}}>{series[1].label}</div>
      </div>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {cats.map((_, i) => {
          const g = p(s0 + i * 4, 22);
          const h = lerp(series[0].values[i] / max0, series[1].values[i] / max1, m) * (base - top) * g;
          const x = x0 + i * (bw + gap);
          return <rect key={i} x={x} y={base - h} width={bw} height={h} fill={i === hl ? C.red : C.ink} />;
        })}
        <line x1={x0} x2={x0 + w * p(s0, 20)} y1={base} y2={base} stroke={C.ink} strokeWidth={3} />
      </svg>
      {cats.map((c, i) => {
        const g = p(s0 + i * 4, 22);
        const h = lerp(series[0].values[i] / max0, series[1].values[i] / max1, m) * (base - top) * g;
        const x = x0 + i * (bw + gap) + bw / 2;
        const v = m < 0.5 ? fmt(series[0].values[i], series[0].digits ?? 0) : fmt(series[1].values[i], series[1].digits ?? 0);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: base - h - 50, transform: 'translateX(-50%)', ...mono, fontSize: T.small + 4, fontWeight: 600, opacity: g}}>{v}</div>
            <Tag x={x} y={base + 16} start={s0 + i * 4 + 4} anchor="center" size={T.small + 4}>
              {c}
            </Tag>
            {subs ? (
              <Tag x={x} y={base + 66} start={subStart + i * 3} anchor="center" color={SOFT}>
                {subs.values[i]}
              </Tag>
            ) : null}
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};

/* =====================================================================
 * channels — how charts encode data (length / position / colour) and how
 * a truncated axis exaggerates a small difference.
 * ===================================================================== */
const Channels: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const ch = (scene.channels as Cue[]) ?? [];
  const trap = scene.trap as {at: string; values: number[]; labels: string[]; cut: number; max: number; title: string; captions: string[]};
  const banner = scene.banner as Cue | undefined;
  const cs = ch.map((c, i) => cue(c.at, 10 + i * 15));
  const ts = cue(trap.at, 120);
  const bs = banner ? cue(banner.at, 200) : 0;

  const gx = colX(2);
  const gw = span(3);
  const glyph = (i: number, s: number) => {
    const q = p(s + 4, 20);
    if (i === 0)
      return [1, 0.68, 0.38].map((k, j) => <rect key={j} x={gx} y={24 + j * 34} width={gw * k * p(s + 4 + j * 3, 20)} height={22} fill={j === 0 ? C.red : C.ink} />);
    if (i === 1)
      return (
        <>
          <line x1={gx} x2={gx + gw * q} y1={60} y2={60} stroke={C.ink} strokeWidth={2} />
          {[0.12, 0.35, 0.58, 0.9].map((k, j) => (
            <circle key={j} cx={gx + gw * k} cy={60} r={14 * p(s + 6 + j * 3, 12)} fill={j === 3 ? C.red : C.ink} />
          ))}
        </>
      );
    const shades = ['#F6C9CB', '#EE8E93', '#E8525B', '#E30613', '#8E0410'];
    return shades.map((c, j) => <rect key={j} x={gx + j * (gw / 5)} y={24} width={gw / 5 - 8} height={72 * p(s + 4 + j * 2, 14)} fill={c} />);
  };

  // Truncated-axis demo: same data, two baselines.
  const ty = 330;
  const th = 330;
  const cw = span(3) - 40;
  const charts = [0, trap.cut];
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      {ch.map((c, i) => {
        const y = 290 + i * 170;
        return (
          <React.Fragment key={i}>
            <Rule start={cs[i]} width={span(5)} weight={2} style={{position: 'absolute', left: colX(0), top: y}} />
            <div style={{position: 'absolute', left: colX(0), top: y + 30}}>
              <Reveal start={cs[i] + 2}>
                <div style={{...mono, fontSize: T.small - 2, color: C.red}}>{String(i + 1).padStart(2, '0')}</div>
              </Reveal>
              <Reveal start={cs[i] + 3}>
                <div style={{fontSize: T.h3, fontWeight: 700}}>{c.text}</div>
              </Reveal>
            </div>
            <svg width={1920} height={130} style={{position: 'absolute', left: 0, top: y + 14}}>
              {glyph(i, cs[i])}
            </svg>
          </React.Fragment>
        );
      })}
      <Tag x={colX(6)} y={ty - 70} start={ts} color={SOFT}>
        {trap.title}
      </Tag>
      {charts.map((min, k) => {
        const x0 = colX(6) + k * span(3) + k * GRID.gutter;
        const base = ty + th;
        const bw = 120;
        return (
          <React.Fragment key={k}>
            <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
              {trap.values.map((v, j) => {
                const h = ((v - min) / (trap.max - min)) * th * p(ts + 6 + k * 10 + j * 3, 22);
                return <rect key={j} x={x0 + 40 + j * (bw + 50)} y={base - h} width={bw} height={h} fill={k === 1 && j === 1 ? C.red : C.ink} />;
              })}
              <line x1={x0} x2={x0 + cw * p(ts + k * 10, 18)} y1={base} y2={base} stroke={C.ink} strokeWidth={3} />
              <line x1={x0} x2={x0} y1={base - th * p(ts + k * 10, 18)} y2={base} stroke={C.ink} strokeWidth={2} />
            </svg>
            <Tag x={x0 - 12} y={base - 22} start={ts + k * 10 + 4} anchor="right" size={T.small - 2} color={k ? C.red : SOFT}>
              {String(min)}
            </Tag>
            {trap.values.map((v, j) => {
              const h = ((v - min) / (trap.max - min)) * th;
              return (
                <React.Fragment key={j}>
                  <Tag x={x0 + 40 + j * (bw + 50) + bw / 2} y={base - h - 46} start={ts + 14 + k * 10 + j * 3} anchor="center" bold>
                    {String(v)}
                  </Tag>
                  <Tag x={x0 + 40 + j * (bw + 50) + bw / 2} y={base + 12} start={ts + 8 + k * 10} anchor="center" color={SOFT} size={T.small - 2}>
                    {trap.labels[j]}
                  </Tag>
                </React.Fragment>
              );
            })}
            <div style={{position: 'absolute', left: x0, top: base + 62, width: cw}}>
              <Reveal start={ts + 18 + k * 12}>
                <div style={{fontSize: T.body - 2, fontWeight: 600, lineHeight: 1.35, color: k ? C.red : C.ink}}>{trap.captions[k]}</div>
              </Reveal>
            </div>
          </React.Fragment>
        );
      })}
      {banner?.text ? <Banner text={banner.text} start={bs} /> : null}
    </SceneFrame>
  );
};

/* =====================================================================
 * table — a data table whose columns (or rows) appear on cue; numeric
 * columns can carry in-cell bars; one column can be highlighted.
 * ===================================================================== */
type Col = {head: string; sub?: string; at?: string; span: number; bar?: boolean; accent?: boolean; bold?: boolean};
type Row = string[] | {cells: string[]; at?: string};
const Table: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const cols = scene.columns as Col[];
  const rows = (scene.rows as Row[]).map((r) => (Array.isArray(r) ? {cells: r} : r));
  const formulas = (scene.formulas as Cue[] | undefined) ?? [];
  const hl = scene.highlight as {col: number; at: string} | undefined;
  const banner = scene.banner as Cue | undefined;
  const rowH = (scene.rowHeight as number) ?? 112;
  const top = (scene.top as number) ?? (formulas.length ? 340 : 280);
  const headH = 92;

  // cue calls in narration order
  const colS = cols.map((c, i) => cue(c.at, i * 12));
  const rowS = rows.map((r, i) => (r.at ? cue(r.at, 10 + i * 30) : 0));
  const fS = formulas.map((f, i) => cue(f.at, 40 + i * 60));
  const hS = hl ? cue(hl.at, 300) : 0;
  const bS = banner ? cue(banner.at, 300) : 0;

  const colLeft = (i: number) => colX(cols.slice(0, i).reduce((a, c) => a + c.span, 0));
  const maxes = cols.map((c, i) => (c.bar ? Math.max(...rows.map((r) => num(r.cells[i]))) : 0));
  const tableBottom = top + headH + rows.length * rowH;
  const hp = hl ? p(hS, 16) : 0;
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      {formulas.map((f, i) => (
        <div key={i} style={{position: 'absolute', left: colX(i * 6), top: 236, display: 'flex', alignItems: 'center', gap: 18}}>
          <Square start={fS[i]} size={18} />
          <Reveal start={fS[i] + 2}>
            <div style={{...mono, fontSize: T.small + 2, fontWeight: 600}}>{f.text}</div>
          </Reveal>
        </div>
      ))}
      {hl ? (
        <div
          style={{
            position: 'absolute',
            left: colLeft(hl.col) - 12,
            top: top - 8,
            width: span(cols[hl.col].span) + 24,
            height: (tableBottom - top + 16) * hp,
            background: 'rgba(227,6,19,0.08)',
            border: hp > 0 ? `4px solid ${C.red}` : 'none',
          }}
        />
      ) : null}
      {/* header */}
      {cols.map((c, i) => (
        <div key={i} style={{position: 'absolute', left: colLeft(i), top, width: span(c.span)}}>
          <Reveal start={colS[i]}>
            <div style={{fontSize: T.small + 4, fontWeight: 700, color: c.accent ? C.red : C.ink}}>{c.head}</div>
          </Reveal>
          {c.sub ? (
            <Reveal start={colS[i] + 2}>
              <div style={{...mono, fontSize: T.small - 4, color: SOFT}}>{c.sub}</div>
            </Reveal>
          ) : null}
        </div>
      ))}
      <Rule start={colS[0]} width={span(12)} weight={4} style={{position: 'absolute', left: colX(0), top: top + headH - 6}} />
      {rows.map((r, ri) => {
        const y = top + headH + ri * rowH;
        return (
          <React.Fragment key={ri}>
            <Rule start={Math.max(rowS[ri], colS[0]) + 4} width={span(12)} weight={1.5} color={C.rule} style={{position: 'absolute', left: colX(0), top: y + rowH - 1}} />
            {r.cells.map((cell, ci) => {
              const s = Math.max(colS[ci], rowS[ri]) + ri * 3;
              const c = cols[ci];
              const x = colLeft(ci);
              const w = span(c.span);
              if (c.bar) {
                const v = num(cell);
                const isMax = v === maxes[ci];
                const bx = 150;
                const bwid = ((w - bx - 30) * v) / maxes[ci];
                return (
                  <React.Fragment key={ci}>
                    <div style={{position: 'absolute', left: x, top: y + 30, width: bx - 10}}>
                      <Reveal start={s + 2}>
                        <div style={{...mono, fontSize: T.body, fontWeight: 600, color: isMax ? C.red : C.ink}}>{cell}</div>
                      </Reveal>
                    </div>
                    <div style={{position: 'absolute', left: x + bx, top: y + rowH / 2 - 12, height: 24, width: bwid * p(s + 4, 22), background: isMax ? C.red : C.ink}} />
                  </React.Fragment>
                );
              }
              return (
                <div key={ci} style={{position: 'absolute', left: x, top: y + 22, width: w - 24}}>
                  <Reveal start={s + 2}>
                    <div style={{fontSize: T.body, fontWeight: ci === 0 || c.bold ? 700 : 500, lineHeight: 1.35, color: c.accent ? C.red : C.ink, ...(/^[0-9.,%+\-−]+/.test(cell) ? mono : {})}}>
                      {cell}
                    </div>
                  </Reveal>
                </div>
              );
            })}
          </React.Fragment>
        );
      })}
      {banner?.text ? <Banner text={banner.text} start={bS} /> : null}
    </SceneFrame>
  );
};

/* =====================================================================
 * deltabar — percentage points vs percent change, shown on one bar pair.
 * ===================================================================== */
const DeltaBar: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const before = scene.before as {label: string; value: number; at: string};
  const after = scene.after as {label: string; value: number; at: string};
  const rows = scene.rows as {en: string; formula: string; result: string; at: string}[];
  const note = scene.note as Cue | undefined;
  const max = (scene.axisMax as number) ?? 20;
  const unit = (scene.unit as string) ?? '%';

  const s0 = cue(before.at, 20);
  const s1 = cue(after.at, 50);
  const r0 = cue(rows[0].at, 90);
  const r1 = cue(rows[1].at, 150);
  const ns = note ? cue(note.at, 260) : 0;

  const x0 = colX(0) + 90;
  const top = 300;
  const base = 800;
  const H_ = base - top;
  const y = (v: number) => base - (v / max) * H_;
  const bw = 170;
  const bx = [x0 + 60, x0 + 60 + bw + 90];
  const g0 = p(s0, 22);
  const g1 = p(s1, 22);
  const d0 = p(r0, 16);
  const d1 = p(r1, 16);
  const ticks = Array.from({length: max / 5 + 1}, (_, i) => i * 5);
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {ticks.map((t) => (
          <line key={t} x1={x0} x2={x0 + span(5) - 90} y1={y(t)} y2={y(t)} stroke={t === 0 ? C.ink : C.rule} strokeWidth={t === 0 ? 3 : 1.5} opacity={p(s0 - 10, 14)} />
        ))}
        {/* before */}
        <rect x={bx[0]} y={y(before.value * g0)} width={bw} height={base - y(before.value * g0)} fill={C.ink} />
        {/* after: base part + delta */}
        <rect x={bx[1]} y={y(Math.min(after.value, before.value) * g1)} width={bw} height={base - y(Math.min(after.value, before.value) * g1)} fill={C.ink} />
        <rect
          x={bx[1]}
          y={y(before.value + (after.value - before.value) * p(s1 + 8, 18))}
          width={bw}
          height={y(before.value) - y(before.value + (after.value - before.value) * p(s1 + 8, 18))}
          fill={d0 > 0 ? C.red : C.ink}
          opacity={g1 > 0 ? 1 : 0}
        />
        {/* guide at the old level */}
        <line x1={bx[0]} x2={bx[0] + (bx[1] + bw - bx[0]) * d0} y1={y(before.value)} y2={y(before.value)} stroke={C.red} strokeWidth={2} strokeDasharray="8 8" />
        {/* bracket on the delta */}
        <path d={`M${bx[1] + bw + 16},${y(after.value)} h16 V${y(before.value)} h-16`} fill="none" stroke={C.red} strokeWidth={3} opacity={d0} />
        {/* outline the base (for percent change) */}
        <rect x={bx[0] - 6} y={y(before.value) - 6} width={bw + 12} height={base - y(before.value) + 6} fill="none" stroke={C.red} strokeWidth={4} opacity={d1} />
      </svg>
      {ticks.map((t) => (
        <Tag key={t} x={x0 - 16} y={y(t) - 20} start={s0 - 8} anchor="right" size={T.small - 4} color={SOFT}>
          {`${t}${unit}`}
        </Tag>
      ))}
      <Tag x={bx[0] + bw / 2} y={y(before.value) - 54} start={s0 + 8} anchor="center" bold size={T.small + 4}>{`${before.value}${unit}`}</Tag>
      <Tag x={bx[1] + bw / 2} y={y(after.value) - 54} start={s1 + 8} anchor="center" bold size={T.small + 4}>{`${after.value}${unit}`}</Tag>
      <Tag x={bx[0] + bw / 2} y={base + 16} start={s0} anchor="center" size={T.small + 2}>{before.label}</Tag>
      <Tag x={bx[1] + bw / 2} y={base + 16} start={s1} anchor="center" size={T.small + 2}>{after.label}</Tag>
      <Tag x={bx[1] + bw + 44} y={(y(after.value) + y(before.value)) / 2 - 22} start={r0 + 4} color={C.red} bold>
        {`+${after.value - before.value}`}
      </Tag>
      <Tag x={bx[0] + bw / 2} y={(y(before.value) + base) / 2 - 22} start={r1 + 4} anchor="center" color={C.paper} bold>
        ฐาน
      </Tag>
      {rows.map((r, i) => {
        const s = i ? r1 : r0;
        const yy = 300 + i * 260;
        const half = i === 1;
        return (
          <div key={i} style={{position: 'absolute', left: colX(6), top: yy, width: span(6)}}>
            <Rule start={s} width={span(6)} weight={i ? 4 : 10} color={i ? C.ink : C.red} />
            <Reveal start={s + 2} style={{marginTop: 20}}>
              <div style={{...mono, fontSize: T.small - 2, color: SOFT}}>{r.en}</div>
            </Reveal>
            <Reveal start={s + 4} style={{marginTop: 10}}>
              <div style={{...mono, fontSize: T.body + 2}}>{r.formula}</div>
            </Reveal>
            <Reveal start={s + 10} style={{marginTop: 10}}>
              <div style={{fontSize: T.h2 + 8, fontWeight: 700, color: i ? C.ink : C.red}}>{r.result}</div>
            </Reveal>
            {half ? (
              <svg width={150} height={150} style={{position: 'absolute', right: 0, top: 40}}>
                <circle cx={75} cy={75} r={58} fill="none" stroke={C.rule} strokeWidth={22} opacity={p(s + 6, 10)} />
                <circle
                  cx={75}
                  cy={75}
                  r={58}
                  fill="none"
                  stroke={C.red}
                  strokeWidth={22}
                  pathLength={1}
                  strokeDasharray={`${0.5 * p(s + 12, 24)} 1`}
                  transform="rotate(-90 75 75)"
                />
              </svg>
            ) : null}
          </div>
        );
      })}
      {note?.text ? <Banner text={note.text} start={ns} color={C.ink} /> : null}
    </SceneFrame>
  );
};

/* =====================================================================
 * center — mean / median / mode on a histogram that morphs from a
 * symmetric to a right-skewed distribution.
 * ===================================================================== */
type Measure = {key: 'mean' | 'median' | 'mode'; text: string; en: string; sub: string; at: string};
const stats = (bins: number[], from: number, step: number) => {
  const mids = bins.map((_, i) => from + step * (i + 0.5));
  const n = bins.reduce((a, b) => a + b, 0);
  const mean = bins.reduce((a, c, i) => a + c * mids[i], 0) / n;
  let acc = 0;
  let median = mids[0];
  for (let i = 0; i < bins.length; i++) {
    if (acc + bins[i] >= n / 2) {
      median = from + step * (i + (n / 2 - acc) / bins[i]);
      break;
    }
    acc += bins[i];
  }
  const mx = Math.max(...bins);
  const tops = mids.filter((_, i) => bins[i] === mx);
  const mode = tops.reduce((a, b) => a + b, 0) / tops.length;
  return {mean, median, mode};
};
const MCOLOR: Record<string, string> = {mean: C.ink, median: C.red, mode: GREEN};

const Center: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const bins = scene.bins as {from: number; step: number; sym: number[]; skew: number[]; tick: number};
  const axis = scene.axis as {sym: string; skew: string};
  const measures = scene.measures as Measure[];
  const banner = scene.banner as Cue | undefined;
  const intro = cue(scene.introAt as string, 4);
  const ms = measures.map((m, i) => cue(m.at, 20 + i * 40));
  const sk = cue(scene.skewAt as string, 300);
  const pull = cue(scene.pullAt as string, 380);
  const bs = banner ? cue(banner.at, 420) : 0;

  const m = p(sk, 30);
  const a = stats(bins.sym, bins.from, bins.step);
  const b = stats(bins.skew, bins.from, bins.step);
  const cur = {mean: lerp(a.mean, b.mean, m), median: lerp(a.median, b.median, m), mode: lerp(a.mode, b.mode, m)};
  const n = bins.sym.length;
  const x0 = colX(4);
  const w = span(8);
  const top = 450;
  const base = 800;
  const max = Math.max(...bins.sym, ...bins.skew);
  const X = (v: number) => x0 + ((v - bins.from) / (bins.step * n)) * w;
  const bw = w / n;
  const order = ['mode', 'median', 'mean'];
  const ticks = Array.from({length: Math.floor(n / bins.tick) + 1}, (_, i) => bins.from + i * bins.tick * bins.step);
  const pp = p(pull, 20);
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      {measures.map((mm, i) => {
        const y = 290 + i * 180;
        return (
          <div key={i} style={{position: 'absolute', left: colX(0), top: y, width: span(4) - 20, display: 'flex', gap: 24}}>
            <div style={{width: 8, height: 120, background: MCOLOR[mm.key], transform: `scaleY(${p(ms[i], 14)})`, transformOrigin: 'top'}} />
            <div>
              <Reveal start={ms[i] + 2}>
                <div style={{...mono, fontSize: T.small - 2, color: SOFT}}>{mm.en}</div>
              </Reveal>
              <Reveal start={ms[i] + 3}>
                <div style={{fontSize: T.h3, fontWeight: 700, color: mm.key === 'median' ? C.red : C.ink}}>{mm.text}</div>
              </Reveal>
              <Reveal start={ms[i] + 5}>
                <div style={{fontSize: T.small + 2, color: SOFT}}>{mm.sub}</div>
              </Reveal>
            </div>
          </div>
        );
      })}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {bins.sym.map((_, i) => {
          const g = p(intro + i * 1.5, 18);
          const h = (lerp(bins.sym[i], bins.skew[i], m) / max) * (base - top) * g;
          return <rect key={i} x={x0 + i * bw + 2} y={base - h} width={bw - 4} height={h} fill={BAR} />;
        })}
        <line x1={x0} x2={x0 + w * p(intro, 20)} y1={base} y2={base} stroke={C.ink} strokeWidth={3} />
        {measures.map((mm, i) => {
          const x = X(cur[mm.key]);
          const k = order.indexOf(mm.key);
          const yTop = 300 + k * 44 + 40;
          const g = p(ms[i] + 4, 18);
          return (
            <line
              key={mm.key}
              x1={x}
              x2={x}
              y1={base}
              y2={base - (base - yTop) * g}
              stroke={MCOLOR[mm.key]}
              strokeWidth={mm.key === 'median' ? 6 : 4}
              strokeDasharray={mm.key === 'mean' ? '12 8' : undefined}
            />
          );
        })}
        {/* pull arrow: median → mean */}
        <g opacity={pp}>
          <line x1={X(b.median)} x2={X(b.median) + (X(b.mean) - X(b.median)) * pp} y1={430} y2={430} stroke={C.red} strokeWidth={4} />
          <path d={`M${X(b.median) + (X(b.mean) - X(b.median)) * pp},430 l-14,-10 v20 z`} fill={C.red} />
        </g>
      </svg>
      {measures.map((mm, i) => {
        const k = order.indexOf(mm.key);
        return (
          <Tag key={mm.key} x={X(cur[mm.key]) + 12} y={300 + k * 44} start={ms[i] + 8} color={mm.key === 'median' ? C.red : mm.key === 'mode' ? GREEN : C.ink} bold>
            {`${mm.text} ${fmt(cur[mm.key], 1)}`}
          </Tag>
        );
      })}
      {ticks.map((t) => (
        <Tag key={t} x={X(t)} y={base + 12} start={intro + 6} anchor="center" size={T.small - 4} color={SOFT}>
          {String(t)}
        </Tag>
      ))}
      <div style={{position: 'absolute', left: x0, top: base + 62, ...mono, fontSize: T.small, color: SOFT}}>
        <div style={{position: 'absolute', whiteSpace: 'nowrap', opacity: 1 - m}}>
          <Reveal start={intro + 8}>{axis.sym}</Reveal>
        </div>
        <div style={{position: 'absolute', whiteSpace: 'nowrap', opacity: m, color: C.ink}}>{axis.skew}</div>
      </div>
      <Tag x={X(bins.from + bins.step * (n - 4))} y={base - 120} start={sk + 24} color={SOFT} anchor="center">
        หางยาว →
      </Tag>
      {banner?.text ? <Banner text={banner.text} start={bs} /> : null}
    </SceneFrame>
  );
};

/* =====================================================================
 * spread — dot strip + box plot: range, outlier, IQR, P95, SD.
 * ===================================================================== */
type SpreadItem = {key: 'range' | 'outlier' | 'iqr' | 'p95' | 'sd'; en?: string; text?: string; at: string};
const Spread: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const vals = [...(scene.values as number[])].sort((a, b) => a - b);
  const unit = (scene.unit as string) ?? '';
  const axisMax = (scene.axisMax as number) ?? 100;
  const its = scene.items as SpreadItem[];
  const dotsAt = cue(scene.dotsAt as string, 4);
  const st: Record<string, number> = {};
  its.forEach((it, i) => (st[it.key] = cue(it.at, 40 + i * 60)));

  const min = vals[0];
  const max = vals[vals.length - 1];
  const q1 = quantile(vals, 0.25);
  const med = quantile(vals, 0.5);
  const q3 = quantile(vals, 0.75);
  const p95 = quantile(vals, 0.95);
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length);

  const x0 = colX(0) + 20;
  const w = span(12) - 40;
  const X = (v: number) => x0 + (v / axisMax) * w;
  const r = rng(11);
  const jit = vals.map(() => (r() - 0.5) * 80);
  const dotY = 400;
  const boxY = 500;
  const sdY = 590;
  const base = 650;
  const value: Record<string, string> = {
    range: `${fmt(max - min)} ${unit}`,
    iqr: `${fmt(q3 - q1, 1)} ${unit}`,
    p95: `${fmt(p95, 1)} ${unit}`,
    sd: `${fmt(sd, 1)} ${unit}`,
  };
  const detail: Record<string, string> = {
    range: `${fmt(max)} − ${fmt(min)}`,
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
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* range bracket */}
        <path d={`M${X(min)},${312} v-16 H${X(min) + (X(max) - X(min)) * pr} v16`} fill="none" stroke={C.ink} strokeWidth={3} opacity={pr > 0 ? 1 : 0} />
        {/* p95 line */}
        <line x1={X(p95)} x2={X(p95)} y1={base} y2={base - (base - 340) * p9} stroke={C.red} strokeWidth={4} strokeDasharray="10 8" />
        {/* dots */}
        {vals.map((v, i) => (
          <circle key={i} cx={X(v)} cy={dotY + jit[i]} r={11 * p(dotsAt + i * 0.6, 10)} fill={v === max && po > 0 ? C.red : C.ink} opacity={0.85} />
        ))}
        <circle cx={X(max)} cy={dotY + jit[vals.length - 1]} r={30} fill="none" stroke={C.red} strokeWidth={4} opacity={po} />
        {/* box */}
        <rect x={X(q1)} y={boxY - 34} width={(X(q3) - X(q1)) * pi} height={68} fill={BAR} stroke={C.ink} strokeWidth={pi > 0 ? 3 : 0} />
        <line x1={X(med)} x2={X(med)} y1={boxY - 34} y2={boxY + 34} stroke={C.red} strokeWidth={6} opacity={pi > 0.9 ? 1 : 0} />
        <line x1={X(min)} x2={X(q1)} y1={boxY} y2={boxY} stroke={C.ink} strokeWidth={2} opacity={pi} />
        <line x1={X(q3)} x2={X(max)} y1={boxY} y2={boxY} stroke={C.ink} strokeWidth={2} opacity={pi} />
        {/* SD band */}
        <rect x={X(mean - sd * ps)} y={sdY - 10} width={(X(mean + sd) - X(mean - sd)) * ps} height={20} fill={GREEN} opacity={0.9} />
        <circle cx={X(mean)} cy={sdY} r={12 * ps} fill={C.paper} stroke={GREEN} strokeWidth={4} />
        {/* axis */}
        <line x1={x0} x2={x0 + w * p(dotsAt, 20)} y1={base} y2={base} stroke={C.ink} strokeWidth={3} />
      </svg>
      <Tag x={(X(min) + X(max)) / 2} y={246} start={(st.range ?? 0) + 6} anchor="center" bold>
        Range
      </Tag>
      <Tag x={X(max) - 40} y={dotY + jit[vals.length - 1] - 82} start={(st.outlier ?? 0) + 4} anchor="center" color={C.red} bold>
        ค่าผิดปกติ
      </Tag>
      <Tag x={X(q3) + 16} y={boxY - 62} start={(st.iqr ?? 0) + 8} bold>
        IQR
      </Tag>
      <Tag x={X(p95) + 14} y={boxY + 28} start={(st.p95 ?? 0) + 6} color={C.red} bold>
        P95
      </Tag>
      <Tag x={X(mean + sd) + 18} y={sdY - 22} start={(st.sd ?? 0) + 6} color={GREEN} bold>
        ±SD
      </Tag>
      {Array.from({length: axisMax / 10 + 1}, (_, i) => i * 10).map((t) => (
        <Tag key={t} x={X(t)} y={base + 10} start={dotsAt + 6} anchor="center" size={T.small - 4} color={SOFT}>
          {String(t)}
        </Tag>
      ))}
      <Tag x={x0 + w} y={base + 50} start={dotsAt + 10} anchor="right" color={SOFT}>
        {scene.axisLabel as string}
      </Tag>
      {cards.map((it, i) => {
        const s = st[it.key];
        const x = colX(i * 3);
        const color = it.key === 'p95' ? C.red : it.key === 'sd' ? GREEN : C.ink;
        return (
          <div key={it.key} style={{position: 'absolute', left: x, top: 760, width: span(3)}}>
            <Rule start={s} width={span(3)} weight={8} color={color} />
            <Reveal start={s + 2} style={{marginTop: 14}}>
              <div style={{...mono, fontSize: T.small - 2, color: SOFT}}>{`${it.en} · ${it.text}`}</div>
            </Reveal>
            <Reveal start={s + 6} style={{marginTop: 4}}>
              <div style={{...mono, fontSize: T.h3, fontWeight: 600, color}}>{value[it.key]}</div>
            </Reveal>
            <Reveal start={s + 9}>
              <div style={{fontSize: T.small, color: SOFT}}>{detail[it.key]}</div>
            </Reveal>
          </div>
        );
      })}
    </SceneFrame>
  );
};

/* =====================================================================
 * timegrid — four small multiples: YoY, MoM/WoW, moving average, index.
 * ===================================================================== */
type Panel = {kind: 'yoy' | 'mom' | 'ma' | 'index'; en: string; text: string; at: string; labels?: string[]};
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];
const season = (m: number) => 100 + 18 * Math.sin(((m - 2) / 12) * 2 * Math.PI) + (m === 11 ? 14 : 0);

const MiniChart: React.FC<{panel: Panel; s: number; x: number; y: number; w: number; h: number}> = ({panel, s, x, y, w, h}) => {
  const p = useP();
  const d = p(s + 6, 40);
  const r = rng(panel.kind.length * 97);
  let series: {pts: number[]; color: string; width: number; label?: string}[] = [];
  let mark: {i: number; text: string} | null = null;
  let ref: number | null = null;
  if (panel.kind === 'yoy') {
    const ly = MONTHS.map((_, m) => season(m) + gauss(r) * 2);
    const ty = MONTHS.map((_, m) => season(m) * 1.08 + gauss(r) * 2);
    series = [
      {pts: ly, color: BAR, width: 4, label: panel.labels?.[0]},
      {pts: ty, color: C.ink, width: 4, label: panel.labels?.[1]},
    ];
    mark = {i: 11, text: `+${fmt((ty[11] / ly[11] - 1) * 100)}%`};
  } else if (panel.kind === 'mom') {
    const v = [92, 95, 101, 104, 109, 105.7];
    series = [{pts: v, color: C.ink, width: 4}];
    mark = {i: v.length - 1, text: `${fmt((v[5] / v[4] - 1) * 100, 1)}%`.replace('-', '−')};
  } else if (panel.kind === 'ma') {
    const raw = Array.from({length: 56}, (_, i) => 100 + i * 0.35 + (i % 7 >= 5 ? 14 : 0) + gauss(r) * 6);
    const ma = raw.map((_, i) => {
      const win = raw.slice(Math.max(0, i - 6), i + 1);
      return win.reduce((a, b) => a + b, 0) / win.length;
    });
    series = [
      {pts: raw, color: BAR, width: 2.5, label: panel.labels?.[0]},
      {pts: ma, color: C.red, width: 5, label: panel.labels?.[1]},
    ];
  } else {
    const a = Array.from({length: 12}, (_, i) => 2400 * (1 + i * 0.011) + gauss(r) * 8);
    const b = Array.from({length: 12}, (_, i) => 300 * (1 + i * 0.032) + gauss(r) * 2);
    series = [
      {pts: a.map((v) => (v / a[0]) * 100), color: C.ink, width: 4, label: panel.labels?.[0]},
      {pts: b.map((v) => (v / b[0]) * 100), color: C.red, width: 4, label: panel.labels?.[1]},
    ];
    ref = 100;
  }
  const all = series.flatMap((q) => q.pts).concat(ref ?? []);
  const lo = Math.min(...all) - 4;
  const hi = Math.max(...all) + 4;
  const Y = (v: number) => y + h - ((v - lo) / (hi - lo)) * h;
  const lw = w - 150; // room for end labels
  const Xs = (n: number, i: number) => x + (i / (n - 1)) * lw;
  const labelY = series.map((q) => Y(q.pts[q.pts.length - 1]));
  if (labelY.length === 2 && Math.abs(labelY[0] - labelY[1]) < 40) {
    const mid = (labelY[0] + labelY[1]) / 2;
    const up = labelY[0] < labelY[1] ? 0 : 1;
    labelY[up] = mid - 20;
    labelY[1 - up] = mid + 20;
  }
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        <line x1={x} x2={x + lw * p(s, 16)} y1={y + h} y2={y + h} stroke={C.ink} strokeWidth={2} />
        {ref !== null ? <line x1={x} x2={x + lw * p(s, 16)} y1={Y(ref)} y2={Y(ref)} stroke={SOFT} strokeWidth={2} strokeDasharray="8 8" /> : null}
        {series.map((q, k) => (
          <DrawPath key={k} d={linePath(q.pts.map((v, i) => [Xs(q.pts.length, i), Y(v)]))} p={d} stroke={q.color} width={q.width} />
        ))}
        {mark && panel.kind === 'yoy'
          ? (() => {
              const xi = Xs(12, mark.i);
              return (
                <g opacity={p(s + 46, 10)}>
                  <line x1={xi} x2={xi} y1={Y(series[0].pts[mark.i])} y2={Y(series[1].pts[mark.i])} stroke={C.red} strokeWidth={4} />
                  <circle cx={xi} cy={Y(series[0].pts[mark.i])} r={9} fill={SOFT} />
                  <circle cx={xi} cy={Y(series[1].pts[mark.i])} r={9} fill={C.red} />
                </g>
              );
            })()
          : null}
        {mark && panel.kind === 'mom'
          ? (() => {
              const n = series[0].pts.length;
              return (
                <g opacity={p(s + 46, 10)}>
                  <circle cx={Xs(n, n - 2)} cy={Y(series[0].pts[n - 2])} r={10} fill={C.ink} />
                  <circle cx={Xs(n, n - 1)} cy={Y(series[0].pts[n - 1])} r={10} fill={C.red} />
                </g>
              );
            })()
          : null}
      </svg>
      {series.map((q, k) =>
        q.label ? (
          <Tag key={k} x={x + lw + 14} y={labelY[k] - 20} start={s + 44} size={T.small - 4} color={q.color === BAR ? SOFT : q.color} bold>
            {q.label}
          </Tag>
        ) : null,
      )}
      {mark ? (
        <Tag
          x={Xs(panel.kind === 'yoy' ? 12 : series[0].pts.length, mark.i) + (panel.kind === 'yoy' ? -20 : 16)}
          y={panel.kind === 'yoy' ? Y(series[1].pts[mark.i]) - 50 : Y(series[0].pts[mark.i]) + 8}
          anchor={panel.kind === 'yoy' ? 'right' : 'left'}
          start={s + 50}
          color={C.red}
          bold
        >
          {mark.text}
        </Tag>
      ) : null}
      {ref !== null ? (
        <Tag x={x - 10} y={Y(ref) - 18} start={s + 8} anchor="right" size={T.small - 4} color={SOFT}>
          100
        </Tag>
      ) : null}
    </>
  );
};

const TimeGrid: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const panels = scene.panels as Panel[];
  const starts = panels.map((q, i) => cue(q.at, 10 + i * 90));
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      {panels.map((q, i) => {
        const col = (i % 2) * 6;
        const row = Math.floor(i / 2);
        const x = colX(col);
        const y = 250 + row * 380;
        const w = span(6) - GRID.gutter;
        return (
          <React.Fragment key={i}>
            <Rule start={4 + i * 4} width={w} weight={6} color={C.rule} style={{position: 'absolute', left: x, top: y}} />
            <Rule start={starts[i]} width={w} weight={6} style={{position: 'absolute', left: x, top: y}} />
            <div style={{position: 'absolute', left: x + w - 60, top: y + 18}}>
              <Reveal start={6 + i * 4}>
                <div style={{...mono, fontSize: T.small + 2, color: SOFT}}>{String(i + 1).padStart(2, '0')}</div>
              </Reveal>
            </div>
            <div style={{position: 'absolute', left: x, top: y + 18, display: 'flex', gap: 20, alignItems: 'baseline'}}>
              <Reveal start={starts[i] + 2}>
                <div style={{...mono, fontSize: T.small + 2, fontWeight: 600, color: C.red}}>{q.en}</div>
              </Reveal>
              <Reveal start={starts[i] + 4}>
                <div style={{fontSize: T.small + 6, fontWeight: 700}}>{q.text}</div>
              </Reveal>
            </div>
            <MiniChart panel={q} s={starts[i] + 4} x={x + 60} y={y + 110} w={w - 60} h={210} />
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};

/* =====================================================================
 * correl — scatter plots for r ≈ +1 / −1 / 0 on an r scale, then an
 * Euler (Venn) diagram: causation sits inside correlation, not equal to it.
 * ===================================================================== */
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

const Correl: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const plots = scene.plots as Plot[];
  const scaleAt = cue(scene.scaleAt as string, 6);
  const ps = plots.map((q, i) => cue(q.at, 10 + i * 30));
  const euler = scene.euler as {outer: string; inner: string; example: string; exampleSub: string; at: string};
  const es = cue(euler.at, 160);
  const banner = scene.banner as Cue | undefined;
  const bs = banner ? cue(banner.at, 200) : 0;

  const data = plots.map((q, i) => scatter(q.r, 31 + i * 7));
  const sx = colX(0);
  const sw = span(8);
  const scaleY = 290;
  const R = (v: number) => sx + ((v + 1) / 2) * sw;
  const size = 300;
  const gap = (sw - size * 3) / 2;
  const top = 380;
  const ex = colX(8) + span(4) / 2;
  const ey = 560;
  const pe = p(es, 22);
  const pi = p(es + 14, 22);
  return (
    <SceneFrame>
      <Kicker text={scene.kicker as string} />
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {/* r scale */}
        <line x1={sx} x2={sx + sw * p(scaleAt, 20)} y1={scaleY} y2={scaleY} stroke={C.ink} strokeWidth={3} />
        {[-1, 0, 1].map((t) => (
          <line key={t} x1={R(t)} x2={R(t)} y1={scaleY - 12} y2={scaleY + 12} stroke={C.ink} strokeWidth={3} opacity={p(scaleAt + 6, 10)} />
        ))}
        {data.map((d, i) => (
          <circle key={i} cx={R(d.r)} cy={scaleY} r={13 * p(ps[i] + 10, 12)} fill={i === 2 ? SOFT : C.red} />
        ))}
        {/* scatter plots */}
        {data.map((d, i) => {
          const x0 = sx + i * (size + gap);
          const g = p(ps[i], 16);
          return (
            <g key={i}>
              <rect x={x0} y={top} width={size} height={size} fill="none" stroke={C.ink} strokeWidth={2} opacity={g} />
              {d.pts.map(([a, b], j) => (
                <circle
                  key={j}
                  cx={x0 + size / 2 + Math.max(-2.6, Math.min(2.6, a)) * (size / 6)}
                  cy={top + size / 2 - Math.max(-2.6, Math.min(2.6, b)) * (size / 6)}
                  r={8 * p(ps[i] + 4 + j * 0.4, 8)}
                  fill={i === 2 ? SOFT : C.ink}
                />
              ))}
            </g>
          );
        })}
        {/* Euler diagram */}
        <circle cx={ex} cy={ey} r={260 * pe} fill="rgba(17,17,17,0.04)" stroke={C.ink} strokeWidth={4} />
        <circle cx={ex + 70} cy={ey + 110} r={115 * pi} fill={C.red} />
      </svg>
      {[-1, 0, 1].map((t) => (
        <Tag key={t} x={R(t)} y={scaleY - 62} start={scaleAt + 8} anchor="center" size={T.small - 2} color={SOFT}>
          {t > 0 ? '+1' : t < 0 ? '−1' : '0'}
        </Tag>
      ))}
      {plots.map((q, i) => {
        const x0 = sx + i * (size + gap);
        return (
          <div key={i} style={{position: 'absolute', left: x0, top: top + size + 18, width: size + 20}}>
            <Reveal start={ps[i] + 8}>
              <div style={{...mono, fontSize: T.small + 2, fontWeight: 600, color: i === 2 ? SOFT : C.red}}>{`r = ${fmt(data[i].r, 2).replace('-', '−')}`}</div>
            </Reveal>
            <Reveal start={ps[i] + 10}>
              <div style={{fontSize: T.small + 4, fontWeight: 600}}>{q.text}</div>
            </Reveal>
          </div>
        );
      })}
      <Tag x={ex} y={ey - 220} start={es + 6} anchor="center" bold size={T.small + 4}>
        {euler.outer}
      </Tag>
      <div style={{position: 'absolute', left: ex - 195, top: ey - 150, width: 380}}>
        <Reveal start={es + 22}>
          <div style={{fontSize: T.small - 2, fontWeight: 600, lineHeight: 1.3, whiteSpace: 'nowrap'}}>{euler.example}</div>
        </Reveal>
        <Reveal start={es + 26}>
          <div style={{fontSize: T.small - 2, color: SOFT, lineHeight: 1.3}}>{euler.exampleSub}</div>
        </Reveal>
      </div>
      <Tag x={ex + 70} y={ey + 88} start={es + 20} anchor="center" color={C.paper} bold size={T.small + 2}>
        {euler.inner}
      </Tag>
      {banner?.text ? <Banner text={banner.text} start={bs} /> : null}
    </SceneFrame>
  );
};

export const CHART_SCENES: Record<string, React.FC<P>> = {
  barhook: BarHook,
  channels: Channels,
  table: Table,
  deltabar: DeltaBar,
  center: Center,
  spread: Spread,
  timegrid: TimeGrid,
  correl: Correl,
};

