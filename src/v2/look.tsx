/**
 * "Sidebar" look (v2): warm paper, black/red/grey, a persistent header with a section
 * counter, a left sidebar that names the current section, a content area on the right,
 * black subtitle boxes and an episode progress line along the bottom.
 */
import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {Reveal, ease} from '../components/motion';
import {FONT} from '../theme';
import {useSceneFrames} from '../timing';

export const K = {
  paper: '#EFEEE7',
  ink: '#111111',
  red: '#E30513',
  bar: '#B8B2A9',
  grey: '#8C877F',
  track: '#D6D2CA',
  rule: '#111111',
};

export const L = {
  margin: 96,
  right: 1824,
  headerY: 62,
  headerRule: 104,
  top: 150,
  bottom: 900,
  sideW: 560,
  divider: 690,
  cx: 740, // content area left
  cw: 1084, // content area width
  subY: 944,
  progressY: 1038,
};

export const sans: React.CSSProperties = {fontFamily: FONT.sans, fontVariantNumeric: 'tabular-nums'};

export const useP = () => {
  const f = useCurrentFrame();
  return (start: number, dur = 18) =>
    interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};

/** Content that fades and lifts away in the last frames of its sequence (unless `hold`). */
export const Exit: React.FC<{hold?: boolean; children: React.ReactNode; style?: React.CSSProperties}> = ({hold, children, style}) => {
  const f = useCurrentFrame();
  const frames = useSceneFrames();
  const o = hold
    ? 0
    : interpolate(f, [frames - 10, frames], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)});
  return <div style={{position: 'absolute', inset: 0, opacity: 1 - o, transform: `translateY(${-o * 30}px)`, ...style}}>{children}</div>;
};

/** Absolutely placed text that slides up into view at `start`. */
export const T2: React.FC<{
  x: number;
  y: number;
  start: number;
  size?: number;
  color?: string;
  weight?: number;
  anchor?: 'left' | 'center' | 'right';
  width?: number;
  lh?: number;
  children: React.ReactNode;
}> = ({x, y, start, size = 28, color = K.ink, weight = 700, anchor = 'left', width, lh = 1.3, children}) => {
  const tx = anchor === 'center' ? '-50%' : anchor === 'right' ? '-100%' : '0';
  return (
    <div style={{position: 'absolute', left: x, top: y, width, transform: `translateX(${tx})`, whiteSpace: width ? 'normal' : 'nowrap', textAlign: anchor}}>
      <Reveal start={start}>
        <div style={{...sans, fontSize: size, color, fontWeight: weight, lineHeight: lh}}>{children}</div>
      </Reveal>
    </div>
  );
};

/** Black (or red) box with white text, used for take-aways in the sidebar. */
export const Box: React.FC<{x: number; y: number; w: number; start: number; color?: string; small?: string; children: React.ReactNode; size?: number}> = ({
  x,
  y,
  w,
  start,
  color = K.ink,
  small,
  children,
  size = 32,
}) => {
  const p = useP()(start, 14);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, overflow: 'hidden'}}>
      <div style={{background: color, padding: '22px 26px', transform: `translateX(${(p - 1) * 100}%)`, visibility: p === 0 ? 'hidden' : 'visible'}}>
        {small ? <div style={{...sans, fontSize: 22, color: color === K.red ? K.paper : K.red, fontWeight: 600, marginBottom: 6}}>{small}</div> : null}
        <div style={{...sans, fontSize: size, color: K.paper, fontWeight: 700, lineHeight: 1.35}}>{children}</div>
      </div>
    </div>
  );
};

/** Thin rule that draws left → right. */
export const HRule: React.FC<{x: number; y: number; w: number; start: number; weight?: number; color?: string}> = ({x, y, w, start, weight = 2, color = K.rule}) => {
  const p = useP()(start, 18);
  return <div style={{position: 'absolute', left: x, top: y, width: w * p, height: weight, background: color}} />;
};

/** Red outlined label, e.g. "ข้อมูลสมมติ". */
export const OutlineTag: React.FC<{x: number; y: number; start: number; text: string}> = ({x, y, start, text}) => (
  <div style={{position: 'absolute', left: x, top: y}}>
    <Reveal start={start}>
      <div style={{...sans, border: `2px solid ${K.red}`, color: K.red, fontSize: 22, fontWeight: 600, padding: '4px 12px'}}>{text}</div>
    </Reveal>
  </div>
);

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const fmt = (v: number, d = 0) => v.toLocaleString('en-US', {minimumFractionDigits: d, maximumFractionDigits: d}).replace('-', '−');
export const num = (s: string) => Number(String(s).replace(/[^0-9.\-]/g, ''));

export const rng = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
export const gauss = (r: () => number) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r());
export const quantile = (sorted: number[], q: number) => {
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos);
  return sorted[lo] + (sorted[Math.min(lo + 1, sorted.length - 1)] - sorted[lo]) * (pos - lo);
};
