/**
 * Picture-based scene templates (v3). Each idea is shown as an icon, a diagram or a
 * chart with a one- to three-word keyword; the narration (and the subtitle box) carries
 * the sentence. Icons come from Tabler Icons (MIT), named in the episode JSON in
 * kebab-case, e.g. "device-mobile" → IconDeviceMobile.
 */
import React from 'react';
import * as TI from '@tabler/icons-react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Reveal, ease} from '../components/motion';
import {useCue} from '../timing';
import type {Episode, Scene} from '../types';
import {Box, Exit, HRule, K, L, T2, sans, useP} from '../v2/look';
import {Shape, type ShapeKind, isBauhaus, isSwiss} from './bauhaus';
import {Words} from '../components/motion';
import {COL_W, GRID, colX} from '../theme';

type P = {
  scene: Scene;
  episode: Episode;
  hold: boolean;
  cont: boolean;
  prev?: Scene;
};
export type Pic = {
  icon?: string;
  label?: string;
  en?: string;
  at?: string;
  accent?: boolean;
  x?: number;
  y?: number;
  size?: number;
  color?: string;
};
const CX = L.cx;
const CW = L.cw;
const RX = L.right;
const SX = L.margin;
const SW = L.sideW;

const pascal = (s: string) =>
  s
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
export const Icon: React.FC<{
  name?: string;
  size: number;
  color?: string;
  stroke?: number;
}> = ({name, size, color = K.ink, stroke = 1.7}) => {
  if (!name) return null;
  const C = (TI as unknown as Record<string, React.FC<{size: number; color: string; stroke: number}>>)[`Icon${pascal(name)}`];
  return C ? <C size={size} color={color} stroke={stroke} /> : null;
};

/** Pop-in wrapper: scale 0.6 → 1 with expo ease, centred on its own box. */
const Pop: React.FC<{
  start: number;
  children: React.ReactNode;
  style?: React.CSSProperties;
}> = ({start, children, style}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 14], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
  return <div style={{transform: `scale(${0.6 + 0.4 * p})`, opacity: p, ...style}}>{children}</div>;
};

/** Framed icon with its keyword underneath. */
export const Tile: React.FC<{
  x: number;
  y: number;
  s: number;
  pic: Pic;
  start: number;
  filled?: boolean;
  labelSize?: number;
  frame?: boolean;
  idx?: number;
  shape?: ShapeKind;
}> = ({x, y, s, pic, start, filled, labelSize, frame = true, idx, shape}) => {
  if (isBauhaus()) return <BTile x={x} y={y} s={s} pic={pic} start={start} labelSize={labelSize} shape={shape ?? (idx !== undefined && idx % 2 ? 'square' : 'circle')} />;
  const bg = filled ? (pic.accent ? K.red : K.ink) : 'transparent';
  const fg = filled ? K.paper : pic.accent ? K.red : K.ink;
  const ls = labelSize ?? (s >= 200 ? 34 : s >= 150 ? 30 : 26);
  return (
    <>
      {isSwiss() && idx !== undefined && s >= 120 ? (
        <div style={{position: 'absolute', left: x, top: y - 34}}>
          <Reveal start={start + 2}>
            <div style={{fontFamily: '"IBM Plex Mono", monospace', fontSize: 20, fontWeight: 600, color: pic.accent ? K.red : K.grey}}>{String(idx + 1).padStart(2, '0')}</div>
          </Reveal>
        </div>
      ) : null}
      <div style={{position: 'absolute', left: x, top: y, width: s, height: s}}>
        <Pop start={start} style={{width: s, height: s}}>
          <div
            style={{
              width: s,
              height: s,
              boxSizing: 'border-box',
              border: frame ? `3px solid ${pic.accent && !filled ? K.red : K.ink}` : 'none',
              background: bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name={pic.icon} size={s * 0.58} color={fg} />
          </div>
        </Pop>
      </div>
      {pic.label ? (
        <div
          style={{
            position: 'absolute',
            left: x - 16,
            top: y + s + 14,
            width: s + 32, // inside the gap to the next tile; long Thai labels wrap
            textAlign: 'center',
          }}
        >
          <Reveal start={start + 5}>
            <div
              style={{
                ...sans,
                fontSize: ls,
                fontWeight: 700,
                lineHeight: 1.2,
                color: pic.accent ? K.red : K.ink,
              }}
            >
              {pic.label}
            </div>
          </Reveal>
          {pic.en ? (
            <Reveal start={start + 7}>
              <div
                style={{
                  ...sans,
                  fontSize: 20,
                  fontWeight: 500,
                  color: K.grey,
                  marginTop: 2,
                }}
              >
                {pic.en}
              </div>
            </Reveal>
          ) : null}
        </div>
      ) : null}
    </>
  );
};

/** Bauhaus tile: a solid circle / square / triangle with a white icon, keyword below. */
const BTile: React.FC<{
  x: number;
  y: number;
  s: number;
  pic: Pic;
  start: number;
  labelSize?: number;
  shape: ShapeKind;
}> = ({x, y, s, pic, start, labelSize, shape}) => {
  const ls = labelSize ?? (s >= 200 ? 34 : s >= 150 ? 30 : 26);
  const col = pic.accent ? K.red : K.ink;
  return (
    <>
      <Shape kind={shape} x={x} y={y} w={s} color={col} start={start}>
        <Icon name={pic.icon} size={s * (shape === 'triangle' ? 0.4 : 0.52)} color={K.paper} stroke={1.8} />
      </Shape>
      {pic.label ? (
        <div
          style={{
            position: 'absolute',
            left: x - 40,
            top: y + s + 14,
            width: s + 80,
            textAlign: 'center',
          }}
        >
          <Reveal start={start + 5}>
            <div
              style={{
                ...sans,
                fontSize: ls,
                fontWeight: 700,
                lineHeight: 1.2,
                color: col,
              }}
            >
              {pic.label}
            </div>
          </Reveal>
        </div>
      ) : null}
    </>
  );
};

/** Arrow drawn left → right between two points. */
const Arrow: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  p: number;
  color?: string;
  w?: number;
}> = ({x1, y1, x2, y2, p, color = K.ink, w = 4}) => {
  const xe = x1 + (x2 - x1) * p;
  const ye = y1 + (y2 - y1) * p;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const h = 14;
  return (
    <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      <line x1={x1} y1={y1} x2={xe} y2={ye} stroke={color} strokeWidth={w} opacity={p > 0 ? 1 : 0} />
      {p > 0.95 ? (
        <path
          d={`M${x2},${y2} L${x2 - h * Math.cos(ang - 0.45)},${y2 - h * Math.sin(ang - 0.45)} L${x2 - h * Math.cos(ang + 0.45)},${y2 - h * Math.sin(ang + 0.45)} Z`}
          fill={color}
        />
      ) : null}
    </svg>
  );
};

const Keyword: React.FC<{
  x: number;
  y: number;
  start: number;
  text: string;
  size?: number;
  color?: string;
  anchor?: 'left' | 'center' | 'right';
  width?: number;
}> = (p) => (
  <T2 x={p.x} y={p.y} start={p.start} size={p.size ?? 40} color={p.color} anchor={p.anchor} width={p.width} lh={1.2}>
    {p.text}
  </T2>
);

/** Kinetic word: slides in from the right while its tracking closes up. */
const KineticWord: React.FC<{start: number; text: string; size: number; color: string}> = ({start, text, size, color}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  return (
    <div style={{overflow: 'hidden', padding: '0.12em 0', margin: '-0.12em 0'}}>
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

/* =====================================================================
 * p-hook: one big icon scene + small badges popping around it, keywords on the right.
 * ===================================================================== */
const PHook: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const main = scene.main as Pic;
  const badges = (scene.badges as Pic[]) ?? [];
  const words = (scene.words as (Pic & {text: string})[]) ?? [];
  const ms = cue(main.at, 2);
  const bs = badges.map((b, i) => cue(b.at, 20 + i * 15));
  const ws = words.map((w, i) => cue(w.at, 60 + i * 15));
  // shrink the keywords when the longest line would run past the right margin (Thai marks take no width)
  const lineW = (txt: string) => [...txt.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '')].reduce((a, c) => a + (c === ' ' ? 0.28 : 0.6), 0);
  const hookSize = Math.min(130, Math.floor((RX - 1080 - 10) / Math.max(1, ...words.map((w) => lineW(w.text)))));
  const cxm = 520;
  const cym = 520;
  const bh = isBauhaus();
  return (
    <Exit>
      {bh ? (
        <>
          <Shape kind="circle" x={cxm - 250} y={cym - 250} w={500} color={K.red} start={ms} />
          <Shape kind="triangle" x={cxm - 440} y={cym + 150} w={230} h={200} color={K.ink} start={ms + 6} />
          <Shape kind="quarter" x={1080} y={760} w={140} color={K.ink} start={ws[2] ?? 90} />
          <Shape kind="circle" x={1240} y={760} w={140} color={K.red} start={(ws[2] ?? 90) + 4} />
        </>
      ) : null}
      <div style={{position: 'absolute', left: cxm - 230, top: cym - 260}}>
        <Pop start={ms}>
          <Icon name={main.icon} size={460} stroke={bh ? 1.4 : 1.2} color={bh ? K.paper : K.ink} />
        </Pop>
      </div>
      {badges.map((b, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: cxm + (b.x ?? 0) - (b.size ?? 130) / 2,
            top: cym + (b.y ?? 0) - (b.size ?? 130) / 2,
          }}
        >
          <Pop start={bs[i]}>
            <div
              style={{
                width: b.size ?? 130,
                height: b.size ?? 130,
                borderRadius: '50%',
                background: b.accent ? K.red : K.ink,
                boxSizing: 'border-box',
                border: bh ? `8px solid ${K.paper}` : 'none',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={b.icon} size={(b.size ?? 130) * 0.55} color={K.paper} stroke={2} />
            </div>
          </Pop>
          {b.label ? (
            <div
              style={{
                position: 'absolute',
                left: (b.size ?? 130) / 2,
                top: (b.size ?? 130) + 10,
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
              }}
            >
              <Reveal start={bs[i] + 4}>
                <div
                  style={{
                    ...sans,
                    fontSize: 28,
                    fontWeight: 700,
                    color: b.accent ? K.red : K.ink,
                    background: bh ? K.paper : 'transparent',
                    padding: bh ? '0 10px' : 0,
                  }}
                >
                  {b.label}
                </div>
              </Reveal>
            </div>
          ) : null}
        </div>
      ))}
      <div style={{position: 'absolute', left: 1080, top: 230}}>
        {isSwiss()
          ? words.map((w, i) => <KineticWord key={i} start={ws[i]} text={w.text} size={hookSize} color={w.accent ? K.red : K.ink} />)
          : words.map((w, i) => (
              <Reveal key={i} start={ws[i]}>
                <div
                  style={{
                    ...sans,
                    fontSize: 120,
                    fontWeight: 700,
                    lineHeight: 1.2,
                    color: w.accent ? K.red : K.ink,
                  }}
                >
                  {w.text}
                </div>
              </Reveal>
            ))}
      </div>
      {isSwiss() ? <HRule x={1080} y={230 + words.length * Math.round(hookSize * 1.2) + 10} w={RX - 1080} start={(ws.at(-1) ?? 60) + 6} weight={14} color={K.red} /> : null}
    </Exit>
  );
};

/* =====================================================================
 * p-title: lesson title + a strip of the section icons (no labels).
 * ===================================================================== */
const B_SHAPES: ShapeKind[] = ['circle', 'square', 'triangle', 'quarter', 'square', 'circle', 'half', 'circle'];
const B_RED = [1, 0, 0, 1, 1, 0, 1, 0];
const BTitle: React.FC<P> = ({scene, episode}) => {
  const icons = ((scene.icons as string[]) ?? []).slice(0, 8);
  const cell = 170;
  const x0 = RX - 4 * cell;
  const y0 = 250;
  return (
    <Exit>
      <T2 x={SX} y={190} start={2} size={34} color={K.red}>{`บทที่ ${episode.id.replace(/_/g, '.')}`}</T2>
      <div style={{position: 'absolute', left: SX, top: 250, width: 900}}>
        <Reveal start={5}>
          <div style={{...sans, fontSize: 80, fontWeight: 700, lineHeight: 1.18}}>{episode.title}</div>
        </Reveal>
      </div>
      <Shape kind="square" x={SX} y={720} w={220} h={18} color={K.red} start={12} />
      {icons.map((ic, i) => {
        const k = B_SHAPES[i % B_SHAPES.length];
        const x = x0 + (i % 4) * cell;
        const y = y0 + Math.floor(i / 4) * cell;
        const col = B_RED[i % B_RED.length] ? K.red : K.ink;
        const half = k === 'half';
        return (
          <Shape key={i} kind={k} x={x + 6} y={half ? y + cell / 2 - 6 : y + 6} w={cell - 12} h={half ? cell / 2 : cell - 12} color={col} start={10 + i * 3}>
            <Icon name={ic} size={half ? 48 : k === 'triangle' ? 56 : 72} color={K.paper} stroke={1.8} />
          </Shape>
        );
      })}
      <Shape kind="circle" x={x0 - 120} y={y0 + 2 * cell + 40} w={90} color={K.ink} start={36} />
      <Shape kind="square" x={x0 + 3 * cell} y={y0 + 2 * cell + 20} w={cell} h={24} color={K.ink} start={38} />
    </Exit>
  );
};

const KTitle: React.FC<P> = ({scene, episode}) => {
  const icons = ((scene.icons as string[]) ?? []).slice(0, 8);
  const p = useP();
  const c0 = GRID.cols - icons.length;
  return (
    <Exit>
      <div style={{position: 'absolute', left: SX - 10, top: 120}}>
        <KineticWord start={2} text={episode.id.replace(/_/g, '.')} size={300} color={K.red} />
      </div>
      <Words
        text={episode.title}
        start={8}
        stagger={3}
        style={{...sans, position: 'absolute', left: colX(5), top: 200, width: L.right - colX(5), fontSize: 72, fontWeight: 700, lineHeight: 1.2}}
      />
      <HRule x={SX} y={600} w={L.right - SX} start={14} weight={3} />
      {icons.map((ic, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: colX(c0 + i),
            top: 640,
            width: COL_W,
            height: COL_W,
            border: `3px solid ${i === icons.length - 1 ? K.red : K.ink}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: p(16 + i * 3, 10),
            transform: `translateY(${(1 - p(16 + i * 3, 14)) * 40}px)`,
          }}
        >
          <Icon name={ic} size={COL_W * 0.55} color={i === icons.length - 1 ? K.red : K.ink} />
        </div>
      ))}
      {icons.map((_, i) => (
        <div
          key={`n${i}`}
          style={{
            position: 'absolute',
            left: colX(c0 + i),
            top: 640 + COL_W + 12,
            opacity: p(20 + i * 3, 10),
            fontFamily: '"IBM Plex Mono", monospace',
            fontSize: 20,
            color: K.grey,
          }}
        >
          {String(i + 1).padStart(2, '0')}
        </div>
      ))}
    </Exit>
  );
};

const PTitle: React.FC<P> = (props) => (isBauhaus() ? <BTitle {...props} /> : isSwiss() ? <KTitle {...props} /> : <PTitleSwiss {...props} />);
const PTitleSwiss: React.FC<P> = ({scene, episode}) => {
  const icons = (scene.icons as string[]) ?? [];
  const p = useP();
  const n = icons.length;
  const s = Math.min(130, (L.right - SX - (n - 1) * 24) / Math.max(1, n));
  return (
    <Exit>
      <T2 x={SX} y={170} start={2} size={34} color={K.red}>{`บทที่ ${episode.id.replace(/_/g, '.')}`}</T2>
      <div style={{position: 'absolute', left: SX, top: 225, width: 1500}}>
        <Reveal start={5}>
          <div
            style={{
              ...sans,
              fontSize: episode.title.length > 34 ? 72 : 88,
              fontWeight: 700,
              lineHeight: 1.2,
            }}
          >
            {episode.title}
          </div>
        </Reveal>
      </div>
      {icons.map((ic, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: SX + i * (s + 24),
            top: 660,
            width: s,
            height: s,
            border: `3px solid ${K.ink}`,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: p(10 + i * 3, 10),
            transform: `translateY(${(1 - p(10 + i * 3, 14)) * 30}px)`,
          }}
        >
          <Icon name={ic} size={s * 0.55} />
        </div>
      ))}
    </Exit>
  );
};

/* =====================================================================
 * p-tiles: a row/grid of icon tiles, optional lead-in "context" row with
 * arrows, optional hub that links every tile (e.g. "AI in every area").
 * ===================================================================== */
const PTiles: React.FC<P> = ({scene}) => {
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
  const hasTop = context.length + flow.length > 0;

  // top band: context icons (small, unframed) then a flow with arrows
  const topY = 170;
  const cS = 96;
  const nodes: React.ReactNode[] = [];
  context.forEach((c, i) => nodes.push(<Tile key={`c${i}`} x={CX + i * (cS + 36)} y={topY} s={cS} pic={c} start={cs[i]} labelSize={22} shape="square" />));
  const fx0 = CX + context.length * (cS + 36) + (context.length ? 60 : 0);
  const fstep = flow.length ? Math.min(200, (RX - fx0 - cS) / Math.max(1, flow.length - 1)) : 0;
  flow.forEach((c, i) => {
    nodes.push(<Tile key={`f${i}`} x={fx0 + i * fstep} y={topY} s={cS} pic={isBauhaus() ? {...c, accent: true} : c} start={fs[i]} labelSize={22} filled shape="circle" />);
    if (i) nodes.push(<Arrow key={`a${i}`} x1={fx0 + (i - 1) * fstep + cS + 8} y1={topY + cS / 2} x2={fx0 + i * fstep - 10} y2={topY + cS / 2} p={p(fs[i] - 4, 10)} />);
  });

  // main tiles
  const n = its.length;
  const areaTop = hasTop ? 420 : 200;
  let tilesEl: React.ReactNode;
  if (hub) {
    // ring around the hub
    const cx = CX + CW / 2;
    const cy = areaTop + (880 - areaTop) / 2 - 20;
    const R = Math.min(300, (880 - areaTop) / 2 - 40);
    const s = 120;
    const hp = p(hs, 16);
    tilesEl = (
      <>
        <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
          {its.map((_, i) => {
            const a = -Math.PI / 2 + (i / n) * 2 * Math.PI;
            return (
              <line
                key={i}
                x1={cx}
                y1={cy}
                x2={cx + (R - 70) * Math.cos(a) * hp + 0}
                y2={cy + (R - 70) * Math.sin(a) * hp}
                stroke={K.red}
                strokeWidth={4}
                strokeDasharray="10 8"
                opacity={hp}
              />
            );
          })}
        </svg>
        {its.map((it, i) => {
          const a = -Math.PI / 2 + (i / n) * 2 * Math.PI;
          return (
            <Tile key={i} x={cx + R * Math.cos(a) - s / 2} y={cy + R * Math.sin(a) - s / 2 - 16} s={s} pic={{...it, label: undefined}} start={is[i]} filled={filled} idx={i} />
          );
        })}
        {its.map((it, i) => {
          const a = -Math.PI / 2 + (i / n) * 2 * Math.PI;
          const lx = cx + R * Math.cos(a);
          const ly = cy + R * Math.sin(a) - 16;
          const right = Math.cos(a) > 0.3;
          const left = Math.cos(a) < -0.3;
          return (
            <T2
              key={`l${i}`}
              x={right ? lx + s / 2 + 18 : left ? lx - s / 2 - 18 : lx}
              y={left || right ? ly - 22 : ly + s / 2 + 10}
              start={is[i] + 5}
              size={30}
              anchor={right ? 'left' : left ? 'right' : 'center'}
            >
              {it.label}
            </T2>
          );
        })}
        <div style={{position: 'absolute', left: cx - 70, top: cy - 70}}>
          <Pop start={hs}>
            <div
              style={{
                width: 140,
                height: 140,
                borderRadius: '50%',
                background: K.red,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={hub.icon} size={64} color={K.paper} stroke={2} />
              <div
                style={{
                  ...sans,
                  fontSize: 26,
                  fontWeight: 700,
                  color: K.paper,
                }}
              >
                {hub.label}
              </div>
            </div>
          </Pop>
        </div>
      </>
    );
  } else {
    const perRow = n <= 5 || flowOnly ? n : Math.ceil(n / 2);
    const rows = Math.ceil(n / perRow);
    const gap = flowOnly ? 64 : 36;
    const gx = subject ? CX + 320 : CX;
    const gw = subject ? CW - 320 : CW;
    const s = Math.min(rows === 1 ? 190 : 150, (gw - gap * (perRow - 1)) / perRow - 10);
    const rowH = (880 - areaTop) / rows;
    tilesEl = its.map((it, i) => {
      const r = Math.floor(i / perRow);
      const c = i % perRow;
      const inRow = Math.min(perRow, n - r * perRow);
      const span = inRow * s + (inRow - 1) * gap;
      const x = gx + (gw - span) / 2 + c * (s + gap);
      const y = areaTop + r * rowH + (rowH - s - 70) / 2;
      return (
        <React.Fragment key={i}>
          <Tile x={x} y={y} s={s} pic={it} start={is[i]} filled={filled} idx={i} />
          {flowOnly && c ? <Arrow x1={x - gap + 8} y1={y + s / 2} x2={x - 10} y2={y + s / 2} p={p(is[i] - 4, 10)} /> : null}
        </React.Fragment>
      );
    });
  }
  return (
    <Exit>
      {nodes}
      {hasTop ? <HRule x={CX} y={370} w={CW} start={is[0] - 6} color={K.track} /> : null}
      {subject ? (
        <>
          <Tile x={CX} y={areaTop + (680 - 220 - 70) / 2} s={220} pic={subject} start={ss} filled labelSize={36} shape="square" />
          <Arrow x1={CX + 236} y1={areaTop + (680 - 70) / 2} x2={CX + 300} y2={areaTop + (680 - 70) / 2} p={p((is[0] ?? ss) - 6, 10)} color={K.red} />
        </>
      ) : null}
      {tilesEl}
    </Exit>
  );
};

/* =====================================================================
 * p-stairs: ascending steps, one icon + keyword per level; optional
 * dimension icons along the bottom.
 * ===================================================================== */
const PStairs: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = (scene.items as Pic[]) ?? [];
  const dims = (scene.dims as Pic[]) ?? [];
  const is = its.map((c, i) => cue(c.at, 10 + i * 30));
  const ds = dims.map((c, i) => cue(c.at, 300 + i * 6));
  const n = its.length;
  const base = dims.length ? 700 : 840;
  const stepW = CW / n;
  const stepH = (base - 330) / n;
  return (
    <Exit>
      {its.map((it, i) => {
        const x = CX + i * stepW;
        const h = stepH * (i + 1) * p(is[i], 18);
        const top = base - stepH * (i + 1);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: x,
                top: base - h,
                width: stepW - 8,
                height: h,
                background: it.accent ? K.red : i === n - 1 ? K.red : K.ink,
              }}
            />
            <div
              style={{
                position: 'absolute',
                left: x + 18,
                top: base - h + 12,
                ...sans,
                fontSize: 34,
                fontWeight: 700,
                color: K.paper,
                opacity: p(is[i] + 8, 8),
              }}
            >
              {i + 1}
            </div>
            <div
              style={{
                position: 'absolute',
                left: x + (stepW - 8) / 2 - 55,
                top: top - 130,
              }}
            >
              <Pop start={is[i] + 6}>
                <Icon name={it.icon} size={110} stroke={1.6} color={i === n - 1 ? K.red : K.ink} />
              </Pop>
            </div>
            <T2 x={x + (stepW - 8) / 2} y={base + 14} start={is[i] + 8} anchor="center" size={32} color={i === n - 1 ? K.red : K.ink}>
              {it.label}
            </T2>
          </React.Fragment>
        );
      })}
      <HRule x={CX} y={base} w={CW} start={is[0]} weight={3} />
      {dims.map((d, i) => {
        const w = CW / dims.length;
        const x = CX + i * w;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: 800}}>
              <Pop start={ds[i]}>
                <Icon name={d.icon} size={60} color={K.red} stroke={1.8} />
              </Pop>
            </div>
            <T2 x={x + 72} y={810} start={ds[i] + 3} size={26} width={w - 80}>
              {d.label}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* =====================================================================
 * p-pyramid: tiers built bottom → top, icon + keyword on each tier.
 * ===================================================================== */
const BPyramid: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = (scene.items as (Pic & {note?: string})[]) ?? []; // bottom first
  const is = its.map((c, i) => cue(c.at, 10 + i * 40));
  const n = its.length;
  const apex = 170;
  const base = 860;
  const H = base - apex;
  const baseW = 720;
  const cx = CX + 370;
  const tierH = H / n;
  const wAt = (y: number) => (baseW * (y - apex)) / H;
  const lx = CX + 800;
  return (
    <Exit>
      {its.map((it, i) => {
        const yB = base - i * tierH;
        const yT = yB - tierH + (i === n - 1 ? 0 : 8);
        const wB = wAt(yB);
        const wT = wAt(yT);
        const q = p(is[i], 16);
        const col = i === n - 1 || i % 2 === 1 ? K.red : K.ink;
        const ym = (yB + yT) / 2;
        const icS = Math.min(70, tierH * 0.46);
        const icY = i === n - 1 ? yB - icS - 14 : ym - icS / 2;
        return (
          <React.Fragment key={i}>
            <svg
              width={1920}
              height={1080}
              style={{
                position: 'absolute',
                inset: 0,
                opacity: q,
                transform: `translateY(${(1 - q) * 24}px)`,
              }}
            >
              <polygon points={`${cx - wB / 2},${yB} ${cx + wB / 2},${yB} ${cx + wT / 2},${yT} ${cx - wT / 2},${yT}`} fill={col} />
              <line x1={cx + wAt(ym) / 2 + 14} x2={cx + wAt(ym) / 2 + 14 + (lx - 16 - (cx + wAt(ym) / 2 + 14)) * p(is[i] + 6, 14)} y1={ym} y2={ym} stroke={K.ink} strokeWidth={3} />
            </svg>
            <div
              style={{
                position: 'absolute',
                left: cx - icS / 2,
                top: icY,
                opacity: p(is[i] + 4, 10),
              }}
            >
              <Icon name={it.icon} size={icS} color={K.paper} stroke={1.9} />
            </div>
            <T2 x={lx} y={ym - (it.note ? 40 : 22)} start={is[i] + 8} size={32} color={col}>
              {it.label}
            </T2>
            {it.note ? (
              <T2 x={lx} y={ym + 4} start={is[i] + 11} size={24} weight={500} color={K.grey} width={RX - lx}>
                {it.note}
              </T2>
            ) : null}
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

const PPyramid: React.FC<P> = (props) => (isBauhaus() ? <BPyramid {...props} /> : <PPyramidSwiss {...props} />);
const PPyramidSwiss: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const its = (scene.items as (Pic & {note?: string})[]) ?? []; // bottom first
  const is = its.map((c, i) => cue(c.at, 10 + i * 40));
  const n = its.length;
  const base = 860;
  const tierH = (base - 180) / n;
  const maxW = 760;
  const minW = 240;
  const cx = CX + 400;
  return (
    <Exit>
      {its.map((it, i) => {
        const w = maxW - ((maxW - minW) * i) / Math.max(1, n - 1);
        const y = base - (i + 1) * tierH;
        const q = p(is[i], 16);
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: cx - w / 2,
                top: y + 4,
                width: w,
                height: tierH - 8,
                background: i === n - 1 ? K.red : i % 2 ? '#2B2A27' : K.ink,
                transform: `scaleX(${q})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 18,
              }}
            >
              <Icon name={it.icon} size={Math.min(64, tierH - 40)} color={K.paper} stroke={1.8} />
              <div
                style={{
                  ...sans,
                  fontSize: 30,
                  fontWeight: 700,
                  color: K.paper,
                  opacity: q,
                }}
              >
                {it.label}
              </div>
            </div>
            {it.note ? (
              <>
                <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
                  <line
                    x1={cx + w / 2 + 14}
                    x2={cx + w / 2 + 14 + (CX + 830 - (cx + w / 2 + 14)) * p(is[i] + 6, 14)}
                    y1={y + tierH / 2}
                    y2={y + tierH / 2}
                    stroke={K.track}
                    strokeWidth={2}
                  />
                </svg>
                <T2 x={CX + 840} y={y + tierH / 2 - 22} start={is[i] + 10} size={28} width={RX - CX - 840} color={i === n - 1 ? K.red : K.ink}>
                  {it.note}
                </T2>
              </>
            ) : null}
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* =====================================================================
 * p-nested: nested circles (inner → outer) + an optional icon equation.
 * ===================================================================== */
const PNested: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const rings = (scene.rings as Pic[]) ?? []; // inner first
  const eq = scene.equation as {terms: Pic[]; result: Pic; at: string} | undefined;
  const note = scene.note as Pic | undefined;
  const rs = rings.map((r, i) => cue(r.at, 10 + i * 40));
  const es = eq ? cue(eq.at, 200) : 0;
  const ns = note ? cue(note.at, 300) : 0;
  const cx = CX + 360;
  const cy = 520;
  const radii = rings.map((_, i) => 110 + i * 120);
  return (
    <Exit>
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0}}>
        {[...rings.keys()].reverse().map((i) => {
          const r = radii[i] * p(rs[i], 18);
          const bh = isBauhaus();
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy + (radii.at(-1)! - radii[i]) * 0.55}
              r={r}
              fill={i === 0 ? K.red : i === 1 ? (bh ? K.ink : '#DCD8CF') : bh ? K.paper : 'rgba(17,17,17,0.04)'}
              stroke={bh && i < 2 ? 'none' : K.ink}
              strokeWidth={bh ? 8 : 3}
            />
          );
        })}
      </svg>
      {rings.map((r, i) => {
        const ry = cy + (radii.at(-1)! - radii[i]) * 0.55;
        const top = ry - radii[i];
        return (
          <React.Fragment key={i}>
            {i === 0 ? (
              <div style={{position: 'absolute', left: cx - 40, top: ry - 62}}>
                <Pop start={rs[i] + 6}>
                  <Icon name={r.icon} size={80} color={K.paper} stroke={1.8} />
                </Pop>
              </div>
            ) : (
              <div style={{position: 'absolute', left: cx - 30, top: top + 16}}>
                <Pop start={rs[i] + 6}>
                  <Icon name={r.icon} size={60} stroke={1.8} color={isBauhaus() && i === 1 ? K.paper : K.ink} />
                </Pop>
              </div>
            )}
            <T2 x={cx} y={i === 0 ? ry + 22 : top + 80} start={rs[i] + 8} anchor="center" size={30} color={i === 0 || (isBauhaus() && i === 1) ? K.paper : K.ink}>
              {r.label}
            </T2>
          </React.Fragment>
        );
      })}
      {eq ? (
        <>
          {(() => {
            const x0 = CX + 760;
            const s = 96;
            const items: React.ReactNode[] = [];
            eq.terms.forEach((t, i) => {
              const y = 190 + i * 150;
              items.push(<Tile key={`t${i}`} x={x0} y={y} s={s} pic={{...t, label: undefined}} start={es + i * 6} idx={i} />);
              items.push(
                <T2 key={`tl${i}`} x={x0 + s + 24} y={y + s / 2 - 24} start={es + i * 6 + 4} size={34}>
                  {t.label}
                </T2>,
              );
              if (i < eq.terms.length - 1)
                items.push(
                  <div
                    key={`p${i}`}
                    style={{
                      position: 'absolute',
                      left: x0 + s / 2 - 16,
                      top: y + s + 8,
                      opacity: p(es + i * 6 + 6, 8),
                    }}
                  >
                    <Icon name="plus" size={32} color={K.red} stroke={3} />
                  </div>,
                );
            });
            const ry = 190 + eq.terms.length * 150 + 10;
            items.push(<Arrow key="ar" x1={x0 + s / 2} y1={ry - 40} x2={x0 + s / 2} y2={ry + 30} p={p(es + 24, 10)} color={K.red} />);
            items.push(<Tile key="res" x={x0} y={ry + 40} s={s} pic={{...eq.result, label: undefined, accent: true}} start={es + 30} filled shape="circle" />);
            items.push(
              <T2 key="resl" x={x0 + s + 24} y={ry + 40 + s / 2 - 24} start={es + 34} size={34} color={K.red}>
                {eq.result.label}
              </T2>,
            );
            return items;
          })()}
        </>
      ) : null}
      {note?.label ? (
        <Box x={SX} y={isBauhaus() ? 750 : 640} w={SW} start={ns}>
          {note.label}
        </Box>
      ) : null}
    </Exit>
  );
};

/* =====================================================================
 * p-columns: 2–4 groups, each a big header icon + small icon chips.
 * ===================================================================== */
type Group = Pic & {subs?: Pic[]};
const PColumns: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const groups = (scene.groups as Group[]) ?? [];
  const n = groups.length;
  const gap = 40;
  const w = (CW - gap * (n - 1)) / n;
  const gs: number[] = [];
  const subS: number[][] = [];
  groups.forEach((g, i) => {
    gs.push(cue(g.at, 10 + i * 60));
    subS.push((g.subs ?? []).map((sb, j) => cue(sb.at, gs[i] + 10 + j * 15)));
  });
  return (
    <Exit>
      {groups.map((g, i) => {
        const x = CX + i * (w + gap);
        const s = 150;
        return (
          <React.Fragment key={i}>
            <Tile x={x + (w - s) / 2} y={170} s={s} pic={{...g, label: undefined}} start={gs[i]} filled idx={i} />
            <T2 x={x + w / 2} y={340} start={gs[i] + 5} anchor="center" size={36} color={g.accent ? K.red : K.ink}>
              {g.label}
            </T2>
            <HRule x={x} y={405} w={w} start={gs[i] + 6} weight={3} />
            {(g.subs ?? []).map((sb, j) => {
              const y = 435 + j * 132;
              return (
                <React.Fragment key={j}>
                  {isBauhaus() ? (
                    <Shape kind={(i + j) % 2 ? 'square' : 'circle'} x={x + 6} y={y} w={92} color={sb.accent ? K.red : K.ink} start={subS[i][j]}>
                      <Icon name={sb.icon} size={50} color={K.paper} stroke={1.9} />
                    </Shape>
                  ) : (
                    <div style={{position: 'absolute', left: x + 6, top: y}}>
                      <Pop start={subS[i][j]}>
                        <div
                          style={{
                            width: 92,
                            height: 92,
                            border: `3px solid ${sb.accent ? K.red : K.ink}`,
                            boxSizing: 'border-box',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon name={sb.icon} size={56} color={sb.accent ? K.red : K.ink} stroke={1.8} />
                        </div>
                      </Pop>
                    </div>
                  )}
                  <T2 x={x + 118} y={y + 26} start={subS[i][j] + 4} size={28} width={w - 120} lh={1.2}>
                    {sb.label}
                  </T2>
                </React.Fragment>
              );
            })}
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* =====================================================================
 * p-equation: A (+ B …) → result, then a row of condition tiles.
 * ===================================================================== */
const PEquation: React.FC<P> = ({scene}) => {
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
  const s = 150;
  const y = 190;
  const xs = lhs.map((_, i) => CX + i * (s + 110));
  const rx = RX - s - 50; // room for a label wider than the tile
  return (
    <Exit>
      {lhs.map((t, i) => (
        <React.Fragment key={i}>
          <Tile x={xs[i]} y={y} s={s} pic={t} start={ls[i]} filled={t.accent} idx={i} />
          {i < lhs.length - 1 ? (
            <div
              style={{
                position: 'absolute',
                left: xs[i] + s + 30,
                top: y + s / 2 - 25,
                opacity: p(ls[i + 1] - 4, 8),
              }}
            >
              <Icon name="plus" size={50} color={K.red} stroke={3} />
            </div>
          ) : null}
        </React.Fragment>
      ))}
      {wrong ? (
        <>
          <Arrow x1={xs.at(-1)! + s + 30} y1={y + s / 2} x2={rx - 40} y2={y + s / 2} p={p(ws, 12)} color={K.grey} />
          <div
            style={{
              position: 'absolute',
              left: rx,
              top: y,
              opacity: p(ws + 8, 8) * (1 - p(rs, 8)),
            }}
          >
            <div
              style={{
                width: s,
                height: s,
                border: `3px dashed ${K.grey}`,
                boxSizing: 'border-box',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name={wrong.icon} size={s * 0.55} color={K.grey} />
            </div>
          </div>
        </>
      ) : null}
      <Tile x={rx} y={y} s={s} pic={result} start={rs} filled shape="circle" />
      {conds.length ? <HRule x={CX} y={470} w={CW} start={cs[0] - 6} color={K.track} /> : null}
      {conds.map((c, i) => {
        const cw = 190;
        const gap = (CW - cw * conds.length) / Math.max(1, conds.length - 1);
        return <Tile key={i} x={CX + i * (cw + gap)} y={520} s={cw} pic={{...c, accent: true}} start={cs[i]} idx={isBauhaus() ? i + 1 : i} />;
      })}
    </Exit>
  );
};

const recapStep = (n: number) => (n >= 4 ? 128 : 150);

/* =====================================================================
 * p-recap: summary rows, each a few small icons + a short keyword line.
 * ===================================================================== */
const PRecap: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const rows = (scene.rows as {icons: string[]; label: string; at: string}[]) ?? [];
  const rs = rows.map((r, i) => cue(r.at, 10 + i * 30));
  const step = recapStep(rows.length);
  return (
    <Exit hold>
      {rows.map((r, i) => {
        const y = 170 + i * step;
        return (
          <React.Fragment key={i}>
            <HRule x={CX} y={y} w={CW} start={rs[i]} />
            {r.icons.map((ic, j) => (
              <div key={j} style={{position: 'absolute', left: CX + j * 92, top: y + 24}}>
                <Pop start={rs[i] + 2 + j * 3}>
                  <div
                    style={{
                      width: 80,
                      height: 80,
                      borderRadius: isBauhaus() && j % 2 === 0 ? '50%' : 0,
                      background: j === r.icons.length - 1 ? K.red : K.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon name={ic} size={48} color={K.paper} stroke={1.8} />
                  </div>
                </Pop>
              </div>
            ))}
            <T2 x={CX + r.icons.length * 92 + 24} y={y + 40} start={rs[i] + 6} size={38} width={CW - r.icons.length * 92 - 24}>
              {r.label}
            </T2>
          </React.Fragment>
        );
      })}
    </Exit>
  );
};

/* p-next: outro card with an icon. Re-draws the recap above it. */
const PNext: React.FC<P> = ({scene, episode, prev}) => {
  const p = useP()(4, 16);
  const rows = prev?.type === 'p-recap' ? ((prev.rows as {icons: string[]; label: string}[]) ?? []) : [];
  const step = recapStep(rows.length);
  return (
    <Exit>
      {rows.map((r, i) => {
        const y = 170 + i * step;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: CX,
                top: y,
                width: CW,
                height: 2,
                background: K.ink,
              }}
            />
            {r.icons.map((ic, j) => (
              <div
                key={j}
                style={{
                  position: 'absolute',
                  left: CX + j * 92,
                  top: y + 24,
                  width: 80,
                  height: 80,
                  borderRadius: isBauhaus() && j % 2 === 0 ? '50%' : 0,
                  background: j === r.icons.length - 1 ? K.red : K.ink,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={ic} size={48} color={K.paper} stroke={1.8} />
              </div>
            ))}
            <div
              style={{
                position: 'absolute',
                left: CX + r.icons.length * 92 + 24,
                top: y + 40,
                width: CW - r.icons.length * 92 - 24,
                ...sans,
                fontSize: 38,
                fontWeight: 700,
                lineHeight: 1.2,
              }}
            >
              {r.label}
            </div>
          </React.Fragment>
        );
      })}
      <div
        style={{
          position: 'absolute',
          left: CX,
          top: rows.length ? 190 + rows.length * step : 660,
          width: CW,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            background: K.ink,
            padding: '28px 36px',
            display: 'flex',
            gap: 30,
            alignItems: 'center',
            transform: `translateY(${(1 - p) * 100}%)`,
          }}
        >
          <Icon name={(scene.icon as string) ?? 'arrow-right'} size={96} color={K.red} stroke={1.8} />
          <div>
            <Reveal start={10}>
              <div style={{...sans, fontSize: 24, fontWeight: 600, color: K.red}}>{(scene.label as string) ?? 'ตอนต่อไป'}</div>
            </Reveal>
            <Reveal start={13}>
              <div
                style={{
                  ...sans,
                  fontSize: (episode.next ?? '').length > 34 ? 36 : 44,
                  fontWeight: 700,
                  color: K.paper,
                  marginTop: 6,
                  lineHeight: 1.25,
                }}
              >
                {episode.next}
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </Exit>
  );
};

export const PICTURE_SCENES: Record<string, React.FC<P>> = {
  'p-hook': PHook,
  'p-title': PTitle,
  'p-tiles': PTiles,
  'p-stairs': PStairs,
  'p-pyramid': PPyramid,
  'p-nested': PNested,
  'p-columns': PColumns,
  'p-equation': PEquation,
  'p-recap': PRecap,
  'p-next': PNext,
};
