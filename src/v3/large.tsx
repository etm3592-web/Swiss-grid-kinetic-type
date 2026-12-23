/**
 * Swiss picture scenes, large format. Same scene data as pictures.tsx, but every drawing
 * is sized to fill the content area: a three-column sidebar leaves nine columns for the
 * picture, and tile, icon and label sizes are computed from the number of items.
 */
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Reveal, Words, ease} from '../components/motion';
import {useCue} from '../timing';
import {Exit, HRule, K, L, T2, sans, useP} from '../v2/look';
import {fitBlock, fitLabels, textW} from './fit';
import {BIG} from './big';
import {Arrow, Icon, type P, type Pic, Pop} from './parts';

const {x: X0, w: W0, top: Y0, bottom: Y1} = BIG;
const H0 = Y1 - Y0;
const RX = L.right;
const SX = L.margin;
const NUM = 36; // room above a tile for its number
const mono: React.CSSProperties = {fontFamily: '"IBM Plex Mono", monospace', fontWeight: 600};
const two = (n: number) => String(n).padStart(2, '0');
const labelFor = (s: number) => (s >= 280 ? 54 : s >= 230 ? 48 : s >= 190 ? 42 : 36);
const names = (pics: Pic[]) => pics.map((p) => p.label ?? '');

/** Icon in a square, numbered above it or (`inside`) in its corner. */
const Square: React.FC<{x: number; y: number; s: number; pic: Pic; start: number; filled?: boolean; idx?: number; inside?: boolean}> = ({x, y, s, pic, start, filled, idx, inside}) => {
  const line = pic.accent ? K.red : K.ink;
  return (
    <>
      {idx !== undefined && !inside ? (
        <div style={{position: 'absolute', left: x, top: y - NUM}}>
          <Reveal start={start + 2}>
            <div style={{...mono, fontSize: 26, lineHeight: 1.1, color: pic.accent ? K.red : K.grey}}>{two(idx + 1)}</div>
          </Reveal>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y}}>
        <Pop start={start}>
          <div
            style={{
              position: 'relative',
              width: s,
              height: s,
              boxSizing: 'border-box',
              border: `${s >= 200 ? 5 : 4}px solid ${line}`,
              background: filled ? line : K.paper,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {idx !== undefined && inside ? <div style={{...mono, position: 'absolute', left: 10, top: 6, fontSize: 24, lineHeight: 1.1, color: filled ? K.paper : K.grey}}>{two(idx + 1)}</div> : null}
            <Icon name={pic.icon} size={s * 0.68} color={filled ? K.paper : line} />
          </div>
        </Pop>
      </div>
    </>
  );
};

/** Centred keyword that wraps inside `w`. */
const Label: React.FC<{cx: number; y: number; w: number; size: number; start: number; color?: string; bg?: boolean; children?: string}> = ({cx, y, w, size, start, color = K.ink, bg, children}) =>
  children ? (
    <div style={{position: 'absolute', left: cx - w / 2, top: y, width: w, textAlign: 'center'}}>
      <Reveal start={start}>
        <div style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.2, color}}>
          <span style={bg ? {background: K.paper, padding: '0 10px'} : undefined}>{children}</span>
        </div>
      </Reveal>
    </div>
  ) : null;

/** Left-aligned keyword, centred vertically on `cy`. */
const Side: React.FC<{x: number; cy: number; w: number; size: number; start: number; color?: string; children?: string}> = ({x, cy, w, size, start, color = K.ink, children}) =>
  children ? (
    <div style={{position: 'absolute', left: x, top: cy, width: w, transform: 'translateY(-50%)'}}>
      <Reveal start={start}>
        <div style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.18, color}}>{children}</div>
      </Reveal>
    </div>
  ) : null;

/** Kinetic word: slides in from the right while its tracking closes up. */
const KineticWord: React.FC<{start: number; text: string; size: number; color: string}> = ({start, text, size, color}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div style={{overflow: 'hidden', padding: '0.14em 0', margin: '-0.14em 0'}}>
      <div
        style={{
          ...sans,
          fontSize: size,
          fontWeight: 700,
          lineHeight: 1.2,
          color,
          whiteSpace: 'nowrap',
          letterSpacing: (1 - p) * 40 - 2,
          transform: `translateX(${(1 - p) * 220}px)`,
          opacity: p,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/* ---------- opening ---------- */

/** One very large icon with badges around it, and the keywords as tall as the column allows. */
const Hook: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const main = scene.main as Pic;
  const badges = (scene.badges as Pic[]) ?? [];
  const words = (scene.words as (Pic & {text: string})[]) ?? [];
  const ms = cue(main.at, 2);
  const bs = badges.map((b, i) => cue(b.at, 20 + i * 15));
  const ws = words.map((w, i) => cue(w.at, 60 + i * 15));
  const cx = 540;
  const cy = 500;
  const k = 1.3;
  const wx = 1040;
  const longest = Math.max(1, ...words.map((w) => textW(w.text, 100)));
  const size = Math.min(180, Math.floor(((RX - wx) / longest) * 100), Math.floor(620 / (words.length * 1.2)));
  const lineH = size * 1.2;
  const wy = 520 - (words.length * lineH + 30) / 2;
  return (
    <Exit>
      <div style={{position: 'absolute', left: cx - 310, top: cy - 310}}>
        <Pop start={ms}>
          <Icon name={main.icon} size={620} stroke={1.2} />
        </Pop>
      </div>
      {badges.map((b, i) => {
        const s = (b.size ?? 130) * k;
        const bx = cx + (b.x ?? 0) * k;
        const by = cy + (b.y ?? 0) * k;
        const lw = textW(b.label ?? '', 38);
        const lx = Math.min(Math.max(bx, SX + lw / 2), wx - 24 - lw / 2);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: bx - s / 2, top: by - s / 2}}>
              <Pop start={bs[i]}>
                <div style={{width: s, height: s, borderRadius: '50%', background: b.accent ? K.red : K.ink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Icon name={b.icon} size={s * 0.6} color={K.paper} stroke={2} />
                </div>
              </Pop>
            </div>
            {b.label ? (
              <T2 x={lx} y={by + s / 2 + 6} start={bs[i] + 4} size={38} anchor="center" color={b.accent ? K.red : K.ink} lh={1.2}>
                <span style={{background: K.paper, padding: '0 8px'}}>{b.label}</span>
              </T2>
            ) : null}
          </React.Fragment>
        );
      })}
      <div style={{position: 'absolute', left: wx, top: wy}}>
        {words.map((w, i) => (
          <KineticWord key={i} start={ws[i]} text={w.text} size={size} color={w.accent ? K.red : K.ink} />
        ))}
      </div>
      <HRule x={wx} y={wy + words.length * lineH + 14} w={RX - wx} start={(ws.at(-1) ?? 60) + 6} weight={16} color={K.red} />
    </Exit>
  );
};

/** Lesson title across the full width, the section icons as a full-width strip below. */
const Title: React.FC<P> = ({scene, episode}) => {
  const icons = ((scene.icons as string[]) ?? []).slice(0, 8);
  const p = useP();
  const n = Math.max(1, icons.length);
  const gap = 24;
  const w = RX - SX;
  const cell = Math.min(230, (w - gap * (n - 1)) / n);
  const step = n > 1 ? (w - cell) / (n - 1) : 0;
  const top = Y1 - cell;
  const ruleY = top - 34;
  const size = fitBlock(episode.title, w, ruleY - Y0 - 30, 190, 60, 1.24);
  return (
    <Exit>
      <div style={{position: 'absolute', left: SX, top: Y0, width: w, height: ruleY - Y0, display: 'flex', alignItems: 'center'}}>
        <Words text={episode.title} start={4} stagger={3} style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.24, letterSpacing: 0}} />
      </div>
      <HRule x={SX} y={ruleY} w={w} start={14} weight={5} color={K.red} />
      {icons.map((ic, i) => {
        const last = i === icons.length - 1;
        const col = last ? K.red : K.ink;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: SX + i * step,
              top,
              width: cell,
              height: cell,
              border: `5px solid ${col}`,
              boxSizing: 'border-box',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: p(16 + i * 3, 10),
              transform: `translateY(${(1 - p(16 + i * 3, 14)) * 40}px)`,
            }}
          >
            <div style={{...mono, position: 'absolute', left: 12, top: 8, fontSize: 24, lineHeight: 1.1, color: last ? K.red : K.grey}}>{two(i + 1)}</div>
            <Icon name={ic} size={cell * 0.62} color={col} />
          </div>
        );
      })}
    </Exit>
  );
};

/* ---------- tiles ---------- */

/** Rows × columns that give the largest tiles for `labels` in a w × h area. */
const gridFor = (labels: string[], w: number, h: number, gap: number, maxRows = 3) => {
  const n = labels.length;
  let best = {rows: 1, cols: n, s: 0, size: 30, block: 0, cell: w, score: -1};
  for (let rows = 1; rows <= Math.min(maxRows, n); rows++) {
    const cols = Math.ceil(n / rows);
    const cell = w / cols;
    const s0 = Math.min(340, cell - gap, h / rows - NUM - 70);
    const lab = fitLabels(labels, cell - 18, labelFor(s0));
    const text = lab.lines * lab.size * 1.2 + 14;
    const s = Math.min(s0, h / rows - NUM - text - (rows > 1 ? 14 : 0));
    const score = s * (1 + 0.12 * (rows - 1));
    if (score > best.score) best = {rows, cols, s, size: lab.size, block: NUM + s + text, cell: Math.min(cell, s + 230), score};
  }
  return best;
};

/** Pictures joined by arrows in one line. */
const flowGeometry = (n: number, w: number) => {
  const gap = n >= 6 ? 54 : 76;
  return {gap, s: Math.min(330, (w - gap * (n - 1)) / n)};
};

const Tiles: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const context = (scene.context as Pic[]) ?? [];
  const flowRaw = (scene.flow as Pic[]) ?? [];
  const itemsRaw = (scene.items as Pic[]) ?? [];
  // a flow with no items becomes the main row of tiles, joined by arrows
  const flowOnly = !itemsRaw.length && flowRaw.length > 0;
  const flow = flowOnly ? [] : flowRaw;
  const its = flowOnly ? flowRaw : itemsRaw;
  const hub = scene.hub as Pic | undefined;
  const filled = scene.filled === true;
  const subject = scene.subject as Pic | undefined; // one big tile on the left that the items belong to
  const ss = subject ? cue(subject.at, 4) : 0;
  const cs = context.map((c, i) => cue(c.at, 4 + i * 6));
  const fs = flow.map((c, i) => cue(c.at, 30 + i * 10));
  const is = its.map((c, i) => cue(c.at, 60 + i * 12));
  const hs = hub ? cue(hub.at, 300) : 0;

  // top band: context pictures, then a flow with arrows
  const nc = context.length;
  const nf = flow.length;
  const hasTop = nc + nf > 0;
  const cGap = 30;
  const fGap = 74;
  const mid = nc && nf ? 70 : 0;
  const bs = hasTop ? Math.min(190, (W0 - mid - Math.max(0, nc - 1) * cGap - Math.max(0, nf - 1) * fGap) / (nc + nf)) : 0;
  const cLab = fitLabels(names(context), bs + cGap - 6, labelFor(bs));
  const fLab = fitLabels(names(flow), bs + fGap - 10, labelFor(bs));
  const band = bs + 12 + Math.max(nc ? cLab.lines * cLab.size : 0, nf ? fLab.lines * fLab.size : 0) * 1.2;
  const fx0 = X0 + nc * bs + Math.max(0, nc - 1) * cGap + mid;
  const top: React.ReactNode[] = [];
  context.forEach((c, i) => {
    const x = X0 + i * (bs + cGap);
    top.push(<Square key={`c${i}`} x={x} y={Y0} s={bs} pic={c} start={cs[i]} />);
    top.push(
      <Label key={`cl${i}`} cx={x + bs / 2} y={Y0 + bs + 10} w={bs + cGap - 6} size={cLab.size} start={cs[i] + 5}>
        {c.label}
      </Label>,
    );
  });
  flow.forEach((c, i) => {
    const x = fx0 + i * (bs + fGap);
    top.push(<Square key={`f${i}`} x={x} y={Y0} s={bs} pic={c} start={fs[i]} filled />);
    top.push(
      <Label key={`fl${i}`} cx={Math.min(x + bs / 2, RX - Math.min(bs + fGap - 10, textW(c.label ?? '', fLab.size)) / 2)} y={Y0 + bs + 10} w={bs + fGap - 10} size={fLab.size} start={fs[i] + 5} color={c.accent ? K.red : K.ink}>
        {c.label}
      </Label>,
    );
    if (i) top.push(<Arrow key={`a${i}`} x1={x - fGap + 8} y1={Y0 + bs / 2} x2={x - 8} y2={Y0 + bs / 2} p={p(fs[i] - 4, 10)} w={6} />);
  });
  const ruleY = Y0 + band + 24;
  const areaTop = hasTop ? ruleY + 22 : Y0;
  const areaH = Y1 - areaTop;

  let main: React.ReactNode;
  if (hub) {
    main = <Ring its={its} is={is} hub={hub} hs={hs} filled={filled} top={areaTop} />;
  } else if (flowOnly) {
    const {gap, s} = flowGeometry(its.length, W0);
    const lab = fitLabels(names(its), s + gap - 12, labelFor(s));
    const y = areaTop + (areaH - (s + 14 + lab.lines * lab.size * 1.2)) / 2 + NUM / 2;
    const x0 = X0 + (W0 - its.length * s - (its.length - 1) * gap) / 2;
    main = its.map((it, i) => {
      const x = x0 + i * (s + gap);
      return (
        <React.Fragment key={i}>
          <Square x={x} y={y} s={s} pic={it} start={is[i]} filled={filled} idx={i} />
          <Label cx={Math.min(x + s / 2, RX - Math.min(s + gap - 12, textW(it.label ?? '', lab.size)) / 2)} y={y + s + 14} w={s + gap - 12} size={lab.size} start={is[i] + 5} color={it.accent ? K.red : K.ink}>
            {it.label}
          </Label>
          {i ? <Arrow x1={x - gap + 8} y1={y + s / 2} x2={x - 8} y2={y + s / 2} p={p(is[i] - 4, 10)} w={6} /> : null}
        </React.Fragment>
      );
    });
  } else {
    const subW = subject ? 430 : 0;
    const gx = X0 + subW;
    const gw = W0 - subW;
    const g = gridFor(names(its), gw, areaH, subject ? 34 : 44);
    const rowH = areaH / g.rows;
    main = its.map((it, i) => {
      const r = Math.floor(i / g.cols);
      const inRow = Math.min(g.cols, its.length - r * g.cols);
      const cx = gx + gw / 2 + (i % g.cols - (inRow - 1) / 2) * g.cell;
      const y = areaTop + r * rowH + (rowH - g.block) / 2 + NUM;
      return (
        <React.Fragment key={i}>
          <Square x={cx - g.s / 2} y={y} s={g.s} pic={it} start={is[i]} filled={filled} idx={i} />
          <Label cx={cx} y={y + g.s + 12} w={g.cell - 14} size={g.size} start={is[i] + 5} color={it.accent ? K.red : K.ink}>
            {it.label}
          </Label>
        </React.Fragment>
      );
    });
  }
  const subS = 320;
  const subLab = fitLabels([subject?.label ?? ''], subS + 20, 56);
  const subY = areaTop + (areaH - subS - 14 - subLab.lines * subLab.size * 1.2) / 2;
  return (
    <Exit>
      {top}
      {hasTop ? <HRule x={X0} y={ruleY} w={W0} start={is[0] - 6} weight={3} color={K.track} /> : null}
      {subject ? (
        <>
          <Square x={X0} y={subY} s={subS} pic={subject} start={ss} filled />
          <Label cx={X0 + subS / 2} y={subY + subS + 14} w={subS + 20} size={subLab.size} start={ss + 5} color={subject.accent ? K.red : K.ink}>
            {subject.label}
          </Label>
          <Arrow x1={X0 + subS + 14} y1={subY + subS / 2} x2={X0 + subS + 90} y2={subY + subS / 2} p={p((is[0] ?? ss) - 6, 10)} color={K.red} w={8} />
        </>
      ) : null}
      {main}
    </Exit>
  );
};

/** Items on an ellipse around a red hub. */
const Ring: React.FC<{its: Pic[]; is: number[]; hub: Pic; hs: number; filled: boolean; top: number}> = ({its, is, hub, hs, filled, top}) => {
  const p = useP();
  const n = its.length;
  const s = n >= 7 ? 150 : 188;
  const lab = fitLabels(names(its), 330, n >= 7 ? 36 : 42, 1);
  const block = s + 10 + lab.size * 1.2;
  const cx = X0 + W0 / 2;
  const cy = (top + Y1) / 2;
  const ry = (Y1 - top - block) / 2;
  const rx = W0 / 2 - 165;
  const hr = 112;
  const pos = its.map((_, i) => {
    const a = -Math.PI / 2 + (i / n) * 2 * Math.PI;
    return {x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a)};
  });
  const hubLab = fitLabels([hub.label ?? ''], hr * 2 - 40, 46, 1);
  return (
    <>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {pos.map((q, i) => {
          const t = Math.min(p(hs, 16), p(is[i], 16));
          return <line key={i} x1={cx} y1={cy} x2={cx + (q.x - cx) * t} y2={cy + (q.y - cy) * t} stroke={K.red} strokeWidth={6} strokeDasharray="14 10" opacity={t} />;
        })}
      </svg>
      {its.map((it, i) => (
        <React.Fragment key={i}>
          <Square x={pos[i].x - s / 2} y={pos[i].y - block / 2} s={s} pic={it} start={is[i]} filled={filled} idx={i} inside />
          <Label cx={pos[i].x} y={pos[i].y - block / 2 + s + 8} w={360} size={lab.size} start={is[i] + 5} color={it.accent ? K.red : K.ink} bg>
            {it.label}
          </Label>
        </React.Fragment>
      ))}
      <div style={{position: 'absolute', left: cx - hr, top: cy - hr}}>
        <Pop start={hs}>
          <div style={{width: hr * 2, height: hr * 2, borderRadius: '50%', background: K.red, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name={hub.icon} size={104} color={K.paper} stroke={1.9} />
            <div style={{...sans, fontSize: hubLab.size, fontWeight: 700, lineHeight: 1.2, color: K.paper, whiteSpace: 'nowrap'}}>{hub.label}</div>
          </div>
        </Pop>
      </div>
    </>
  );
};

/* ---------- diagrams ---------- */

const Stairs: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = (scene.items as Pic[]) ?? [];
  const dims = (scene.dims as Pic[]) ?? [];
  const is = its.map((c, i) => cue(c.at, 10 + i * 30));
  const ds = dims.map((c, i) => cue(c.at, 300 + i * 6));
  const n = its.length;
  const stepW = W0 / n;
  const lab = fitLabels(names(its), stepW - 14, 50);
  const dimS = 92;
  const dimW = W0 / Math.max(1, dims.length);
  const dLab = fitLabels(names(dims), dimW - dimS - 26, 40, 2, 0.95);
  const base = Y1 - (dims.length ? dimS + 26 : 0) - lab.lines * lab.size * 1.2 - 14;
  const ic = Math.min(200, stepW * 0.72);
  const stepH = (base - Y0 - ic - 12) / n;
  return (
    <Exit>
      {its.map((it, i) => {
        const x = X0 + i * stepW;
        const cx = x + (stepW - 8) / 2;
        const h = stepH * (i + 1) * p(is[i], 18);
        const hot = it.accent || i === n - 1;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: base - h, width: stepW - 8, height: h, background: hot ? K.red : K.ink}} />
            <div style={{position: 'absolute', left: x + 20, top: base - h + 8, ...sans, fontSize: 60, fontWeight: 700, lineHeight: 1.1, color: K.paper, opacity: p(is[i] + 8, 8)}}>{i + 1}</div>
            <div style={{position: 'absolute', left: cx - ic / 2, top: base - stepH * (i + 1) - ic - 6}}>
              <Pop start={is[i] + 6}>
                <Icon name={it.icon} size={ic} stroke={1.6} color={hot ? K.red : K.ink} />
              </Pop>
            </div>
            <Label cx={cx} y={base + 10} w={stepW - 10} size={lab.size} start={is[i] + 8} color={hot ? K.red : K.ink}>
              {it.label}
            </Label>
          </React.Fragment>
        );
      })}
      <HRule x={X0} y={base} w={W0} start={is[0]} weight={5} />
      {dims.map((d, i) => {
        const x = X0 + i * dimW;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: Y1 - dimS}}>
              <Pop start={ds[i]}>
                <Icon name={d.icon} size={dimS} color={K.red} stroke={1.7} />
              </Pop>
            </div>
            <Side x={x + dimS + 12} cy={Y1 - dimS / 2} w={dimW - dimS - 22} size={dLab.size} start={ds[i] + 3}>
              {d.label}
            </Side>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

const Pyramid: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = (scene.items as (Pic & {note?: string})[]) ?? []; // bottom first
  const is = its.map((c, i) => cue(c.at, 10 + i * 40));
  const n = its.length;
  const hasNotes = its.some((it) => it.note);
  const tierH = H0 / n;
  const maxW = hasNotes ? 850 : W0;
  const minW = hasNotes ? 440 : 560;
  const cx = X0 + maxW / 2;
  const ic = Math.min(120, tierH - 46);
  const wAt = (i: number) => maxW - ((maxW - minW) * i) / Math.max(1, n - 1);
  const size = Math.min(56, ...its.map((it, i) => ((wAt(i) - ic - 84) / Math.max(1, textW(it.label ?? '', 100))) * 100));
  const nx = X0 + maxW + 30;
  const nLab = fitLabels(
    its.map((it) => it.note ?? ''),
    RX - nx,
    46,
  );
  return (
    <Exit>
      {its.map((it, i) => {
        const w = wAt(i);
        const y = Y1 - (i + 1) * tierH;
        const q = p(is[i], 16);
        const hot = i === n - 1;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: cx - w / 2,
                top: y + 5,
                width: w,
                height: tierH - 10,
                background: hot ? K.red : i % 2 ? '#2B2A27' : K.ink,
                transform: `scaleX(${q})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 24,
              }}
            >
              <Icon name={it.icon} size={ic} color={K.paper} stroke={1.7} />
              <div style={{...sans, fontSize: size, fontWeight: 700, color: K.paper, opacity: q, whiteSpace: 'nowrap'}}>{it.label}</div>
            </div>
            {it.note ? (
              <>
                <HRule x={cx + w / 2 + 12} y={y + tierH / 2 - 2} w={Math.max(0, nx - 14 - (cx + w / 2 + 12))} start={is[i] + 6} weight={4} color={K.track} />
                <Side x={nx} cy={y + tierH / 2} w={RX - nx} size={nLab.size} start={is[i] + 10} color={hot ? K.red : K.ink}>
                  {it.note}
                </Side>
              </>
            ) : null}
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

const Nested: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const rings = (scene.rings as Pic[]) ?? []; // inner first
  const eq = scene.equation as {terms: Pic[]; result: Pic; at: string} | undefined;
  const note = scene.note as Pic | undefined;
  const rs = rings.map((r, i) => cue(r.at, 10 + i * 40));
  const es = eq ? cue(eq.at, 200) : 0;
  const ns = note ? cue(note.at, 300) : 0;
  const n = rings.length;
  const R = H0 / 2;
  const cx = eq ? X0 + R : X0 + W0 / 2;
  const r0 = 158;
  const rAt = (i: number) => r0 + ((R - r0) * i) / Math.max(1, n - 1);
  // circles share a low axis, so every ring keeps a wide crescent on top for its icon and name
  const yAt = (i: number) => Y0 + R + (R - rAt(i)) * 0.78;
  const ex = X0 + 2 * R + 60;
  const terms = eq ? [...eq.terms, eq.result] : [];
  const gap = 58;
  const es1 = terms.length ? (H0 - gap * (terms.length - 1)) / terms.length : 0;
  const eLab = fitLabels(names(terms), RX - ex - es1 - 22, 54, 1);
  return (
    <Exit>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {[...rings.keys()].reverse().map((i) => (
          <circle key={i} cx={cx} cy={yAt(i)} r={rAt(i) * p(rs[i], 18)} fill={i === 0 ? K.red : i === 1 ? '#DCD8CF' : 'rgba(17,17,17,0.04)'} stroke={K.ink} strokeWidth={5} />
        ))}
      </svg>
      {rings.map((r, i) => {
        const inner = i === 0;
        const top = yAt(i) - rAt(i);
        const room = inner ? 2 * r0 : yAt(i - 1) - rAt(i - 1) - top;
        const size = inner ? 54 : 46;
        const ic = inner ? 130 : Math.min(110, room - size * 1.2 - 16);
        const y = top + (room - ic - size * 1.2) / 2 + (inner ? 0 : 4);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: cx - ic / 2, top: y}}>
              <Pop start={rs[i] + 6}>
                <Icon name={r.icon} size={ic} stroke={1.7} color={inner ? K.paper : K.ink} />
              </Pop>
            </div>
            <Label cx={cx} y={y + ic} w={400} size={size} start={rs[i] + 8} color={inner ? K.paper : K.ink}>
              {r.label}
            </Label>
          </React.Fragment>
        );
      })}
      {terms.map((t, i) => {
        const last = i === terms.length - 1;
        const y = Y0 + i * (es1 + gap);
        const st = last ? es + 30 : es + i * 6;
        const mx = ex + es1 / 2;
        return (
          <React.Fragment key={i}>
            <Square x={ex} y={y} s={es1} pic={last ? {...t, accent: true} : t} start={st} filled={last} />
            <Side x={ex + es1 + 22} cy={y + es1 / 2} w={RX - ex - es1 - 22} size={eLab.size} start={st + 4} color={last ? K.red : K.ink}>
              {t.label}
            </Side>
            {i < terms.length - 2 ? (
              <div style={{position: 'absolute', left: mx - 24, top: y + es1 + gap / 2 - 24, opacity: p(st + 6, 8)}}>
                <Icon name="plus" size={48} color={K.red} stroke={3} />
              </div>
            ) : i === terms.length - 2 ? (
              <Arrow x1={mx} y1={y + es1 + 6} x2={mx} y2={y + es1 + gap - 4} p={p(es + 24, 10)} color={K.red} w={6} />
            ) : null}
          </React.Fragment>
        );
      })}
      {note?.label ? (
        <div style={{position: 'absolute', left: SX, bottom: 1080 - Y1, width: BIG.sideW, overflow: 'hidden'}}>
          <div
            style={{
              background: K.ink,
              padding: '26px 28px',
              transform: `translateX(${(p(ns, 14) - 1) * 100}%)`,
              visibility: p(ns, 14) === 0 ? 'hidden' : 'visible',
              ...sans,
              fontSize: fitLabels([note.label], BIG.sideW - 56, 50).size,
              fontWeight: 700,
              lineHeight: 1.25,
              color: K.paper,
            }}
          >
            {note.label}
          </div>
        </div>
      ) : null}
    </Exit>
  );
};

type Group = Pic & {subs?: Pic[]};
const Columns: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const groups = (scene.groups as Group[]) ?? [];
  const n = groups.length;
  const gap = n >= 4 ? 30 : 44;
  const w = (W0 - gap * (n - 1)) / n;
  const gs: number[] = [];
  const subS: number[][] = [];
  groups.forEach((g, i) => {
    gs.push(cue(g.at, 10 + i * 60));
    subS.push((g.subs ?? []).map((sb, j) => cue(sb.at, gs[i] + 10 + j * 15)));
  });
  const k = Math.max(1, ...groups.map((g) => (g.subs ?? []).length));
  // few supporting pictures, or narrow columns: keyword under the picture instead of beside it
  const stacked = k === 1 || (n >= 4 && k === 2);
  const head = fitLabels(names(groups), w - 6, n >= 4 ? 44 : 52);
  const headH = head.lines * head.size * 1.2;
  const s = Math.min(w * 0.7, k === 1 ? 270 : k === 2 ? 210 : k === 3 ? 190 : 150);
  const ruleY = Y0 + NUM + s + 10 + headH + 12;
  const rowH = (Y1 - ruleY - 18) / k;
  const subs = groups.flatMap((g) => g.subs ?? []);
  const sLab0 = fitLabels(names(subs), w - 6, 42);
  const ic = stacked ? Math.min(220, w * 0.66, rowH - 24 - sLab0.lines * sLab0.size * 1.2) : Math.min(rowH - 18, w * 0.38, 170);
  const sLab = stacked ? sLab0 : fitLabels(names(subs), w - ic - 18, 42, 2, 0.95);
  return (
    <Exit>
      {groups.map((g, i) => {
        const x = X0 + i * (w + gap);
        const cx = x + w / 2;
        return (
          <React.Fragment key={i}>
            <Square x={cx - s / 2} y={Y0 + NUM} s={s} pic={g} start={gs[i]} filled idx={i} />
            <Label cx={cx} y={Y0 + NUM + s + 10} w={w} size={head.size} start={gs[i] + 5} color={g.accent ? K.red : K.ink}>
              {g.label}
            </Label>
            <HRule x={x} y={ruleY} w={w} start={gs[i] + 6} weight={5} />
            {(g.subs ?? []).map((sb, j) => {
              const y = ruleY + 18 + j * rowH;
              const st = subS[i][j];
              const col = sb.accent ? K.red : K.ink;
              return stacked ? (
                <React.Fragment key={j}>
                  <Square x={cx - ic / 2} y={y + 4} s={ic} pic={sb} start={st} />
                  <Label cx={cx} y={y + ic + 12} w={w} size={sLab.size} start={st + 4} color={col}>
                    {sb.label}
                  </Label>
                </React.Fragment>
              ) : (
                <React.Fragment key={j}>
                  <Square x={x} y={y + (rowH - ic) / 2} s={ic} pic={sb} start={st} />
                  <Side x={x + ic + 18} cy={y + rowH / 2} w={w - ic - 18} size={sLab.size} start={st + 4} color={col}>
                    {sb.label}
                  </Side>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

const Equation: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const lhs = (scene.lhs as Pic[]) ?? [];
  const wrong = scene.wrong as Pic | undefined;
  const result = scene.result as Pic;
  const conds = (scene.items as Pic[]) ?? [];
  const ls = lhs.map((c, i) => cue(c.at, 4 + i * 20));
  const ws = wrong ? cue(wrong.at, 20) : 0;
  const rs = cue(result.at, 60);
  const cs = conds.map((c, i) => cue(c.at, 80 + i * 12));
  const m = lhs.length + 1;
  const gap = m >= 4 ? 96 : 130;
  const topH = conds.length ? 366 : H0;
  const s0 = Math.min((W0 - gap * (m - 1)) / m, conds.length ? 250 : 340);
  const lab = fitLabels(names([...lhs, result]), s0 + gap - 24, labelFor(s0));
  const textH = 12 + lab.lines * lab.size * 1.2;
  const s = Math.min(s0, topH - NUM - textH);
  const y = Y0 + NUM + (conds.length ? 0 : (H0 - NUM - s - textH) / 2);
  const step = (W0 - s) / (m - 1);
  const xs = Array.from({length: m}, (_, i) => X0 + i * step);
  const rx = xs[m - 1];
  const my = y + s / 2;
  const ruleY = y + s + textH + 14;
  const g = conds.length ? gridFor(names(conds), W0, Y1 - ruleY - 16, 44, 1) : undefined;
  return (
    <Exit>
      {lhs.map((t, i) => (
        <React.Fragment key={i}>
          <Square x={xs[i]} y={y} s={s} pic={t} start={ls[i]} filled={t.accent} idx={i} />
          <Label cx={xs[i] + s / 2} y={y + s + 12} w={s + gap - 24} size={lab.size} start={ls[i] + 5} color={t.accent ? K.red : K.ink}>
            {t.label}
          </Label>
          {i < lhs.length - 1 ? (
            <div style={{position: 'absolute', left: xs[i] + (s + step) / 2 - 44, top: my - 44, opacity: p(ls[i + 1] - 4, 8)}}>
              <Icon name="plus" size={88} color={K.red} stroke={3} />
            </div>
          ) : null}
        </React.Fragment>
      ))}
      {wrong ? (
        <div style={{position: 'absolute', left: rx, top: y, opacity: p(ws + 8, 8) * (1 - p(rs, 8))}}>
          <div style={{width: s, height: s, border: `5px dashed ${K.grey}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name={wrong.icon} size={s * 0.66} color={K.grey} />
          </div>
        </div>
      ) : null}
      {wrong ? <Arrow x1={xs[m - 2] + s + 16} y1={my} x2={rx - 14} y2={my} p={p(ws, 12)} color={K.grey} w={8} /> : null}
      <Arrow x1={xs[m - 2] + s + 16} y1={my} x2={rx - 14} y2={my} p={p(rs - 6, 12)} color={K.red} w={8} />
      <div style={{opacity: p(rs, 4)}}>
        <Square x={rx} y={y} s={s} pic={result} start={rs} filled />
      </div>
      <Label cx={Math.min(rx + s / 2, RX - textW(result.label ?? '', lab.size) / 2)} y={y + s + 12} w={s + gap - 24} size={lab.size} start={rs + 5} color={result.accent ? K.red : K.ink}>
        {result.label}
      </Label>
      {g ? <HRule x={X0} y={ruleY} w={W0} start={cs[0] - 6} weight={3} color={K.track} /> : null}
      {g
        ? conds.map((c, i) => {
            const cx = X0 + (W0 / conds.length) * (i + 0.5);
            const cy = ruleY + 16 + (Y1 - ruleY - 16 - g.block) / 2 + NUM;
            return (
              <React.Fragment key={i}>
                <Square x={cx - g.s / 2} y={cy} s={g.s} pic={{...c, accent: true}} start={cs[i]} idx={i} />
                <Label cx={cx} y={cy + g.s + 12} w={W0 / conds.length - 14} size={g.size} start={cs[i] + 5} color={K.red}>
                  {c.label}
                </Label>
              </React.Fragment>
            );
          })
        : null}
    </Exit>
  );
};

/* ---------- closing ---------- */

type Row = {icons: string[]; label: string; at: string};
const Rows: React.FC<{rows: Row[]; starts: number[]}> = ({rows, starts}) => {
  const step = H0 / Math.max(1, rows.length);
  const s = Math.min(150, step - 34);
  const pitch = s + 14;
  const widest = Math.max(1, ...rows.map((r) => r.icons.length));
  const lab = fitLabels(
    rows.map((r) => r.label),
    W0 - widest * pitch - 20,
    60,
  );
  return (
    <>
      {rows.map((r, i) => {
        const y = Y0 + i * step;
        return (
          <React.Fragment key={i}>
            <HRule x={X0} y={y} w={W0} start={starts[i]} weight={4} />
            {r.icons.map((ic, j) => (
              <Square key={j} x={X0 + j * pitch} y={y + (step - s) / 2 + 2} s={s} pic={{icon: ic, accent: j === r.icons.length - 1}} start={starts[i] + 2 + j * 3} filled />
            ))}
            <Side x={X0 + r.icons.length * pitch + 20} cy={y + step / 2 + 2} w={W0 - r.icons.length * pitch - 20} size={lab.size} start={starts[i] + 6}>
              {r.label}
            </Side>
          </React.Fragment>
        );
      })}
    </>
  );
};

const Recap: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const rows = (scene.rows as Row[]) ?? [];
  const starts = rows.map((r, i) => cue(r.at, 10 + i * 30));
  return (
    <Exit hold>
      <Rows rows={rows} starts={starts} />
    </Exit>
  );
};

/** Outro: the next-lesson card pushes the recap up and fills the content area. */
const Next: React.FC<P> = ({scene, episode, prev}) => {
  const p = useP()(4, 22);
  const rows = prev?.type === 'p-recap' ? ((prev.rows as Row[]) ?? []) : [];
  const title = episode.next ?? '';
  const pad = 64;
  const size = fitBlock(title, W0 - 2 * pad, 290, 104, 48, 1.22);
  return (
    <Exit>
      <div style={{position: 'absolute', left: 0, top: Y0, width: 1920, height: H0, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, top: -Y0, width: 1920, height: 1080, transform: `translateY(${-p * H0}px)`, visibility: p === 1 ? 'hidden' : 'visible'}}>
          <Rows rows={rows} starts={rows.map(() => -60)} />
        </div>
        <div
          style={{
            position: 'absolute',
            left: X0,
            top: 0,
            width: W0,
            height: H0,
            boxSizing: 'border-box',
            background: K.ink,
            padding: pad,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            transform: `translateY(${(1 - p) * 100}%)`,
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 40}}>
            <Icon name={(scene.icon as string) ?? 'arrow-right'} size={260} color={K.red} stroke={1.6} />
            <Reveal start={12}>
              <div style={{...sans, fontSize: 60, fontWeight: 700, color: K.red}}>{(scene.label as string) ?? 'ตอนต่อไป'}</div>
            </Reveal>
          </div>
          <Words text={title} start={16} stagger={2} style={{...sans, fontSize: size, fontWeight: 700, color: K.paper, lineHeight: 1.22}} />
        </div>
      </div>
    </Exit>
  );
};

export const LARGE_SCENES: Record<string, React.FC<P>> = {
  'p-hook': Hook,
  'p-title': Title,
  'p-tiles': Tiles,
  'p-stairs': Stairs,
  'p-pyramid': Pyramid,
  'p-nested': Nested,
  'p-columns': Columns,
  'p-equation': Equation,
  'p-recap': Recap,
  'p-next': Next,
};
