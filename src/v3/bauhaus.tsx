/**
 * Bauhaus style for the picture-based look: white paper, black and red only, solid
 * circles, squares and triangles, and the geometric Thai face "Prompt".
 * The v2 palette (K) and type (sans) are shared objects, so the style is switched per
 * episode by `applyStyle(episode.style)` at the top of Episode2, before any child renders.
 */
import '@fontsource/prompt/400.css';
import '@fontsource/prompt/500.css';
import '@fontsource/prompt/600.css';
import '@fontsource/prompt/700.css';
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease} from '../components/motion';
import {K, sans} from '../v2/look';

const BASE = {K: {...K}, font: sans.fontFamily};
let current = '';

export const applyStyle = (style?: string) => {
  const s = style ?? '';
  if (s === current) return;
  current = s;
  Object.assign(K, BASE.K);
  sans.fontFamily = BASE.font;
  if (s === 'bauhaus') {
    Object.assign(K, {paper: '#FFFFFF', ink: '#111111', red: '#E30513', grey: '#6F6F6F', track: '#E2E2E2', bar: '#BDBDBD', rule: '#111111'});
    sans.fontFamily = '"Prompt", "IBM Plex Sans Thai", sans-serif';
  }
};
export const isBauhaus = () => current === 'bauhaus';
/** Swiss & kinetic: the v2 paper palette and Plex type, plus a visible 12-column grid, big numerals and word-by-word type. */
export const isSwiss = () => current === 'swiss';

export type ShapeKind = 'circle' | 'square' | 'triangle' | 'half' | 'quarter';

/** A solid Bauhaus shape that pops in at `start`. `rot` turns half/quarter circles and triangles. */
export const Shape: React.FC<{
  kind: ShapeKind;
  x: number;
  y: number;
  w: number;
  h?: number;
  color: string;
  start: number;
  rot?: number;
  children?: React.ReactNode;
  style?: React.CSSProperties;
}> = ({kind, x, y, w, h, color, start, rot = 0, children, style}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [start, start + 16], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const hh = h ?? w;
  const shapeStyle: React.CSSProperties =
    kind === 'circle'
      ? {borderRadius: '50%'}
      : kind === 'triangle'
        ? {clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}
        : kind === 'half'
          ? {borderRadius: `${w}px ${w}px 0 0`}
          : kind === 'quarter'
            ? {borderRadius: `${w}px 0 0 0`}
            : {};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: hh, transform: `scale(${0.5 + 0.5 * p}) rotate(${rot}deg)`, opacity: p, ...style}}>
      <div style={{position: 'absolute', inset: 0, background: color, ...shapeStyle}} />
      {children ? (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            paddingTop: kind === 'triangle' ? hh * 0.3 : 0,
            transform: `rotate(${-rot}deg)`,
          }}
        >
          {children}
        </div>
      ) : null}
    </div>
  );
};

/**
 * Small Bauhaus composition for the sidebar: one big shape holding the section icon,
 * two supporting shapes. The arrangement changes with the section number.
 */
export const SideComposition: React.FC<{n: number; icon: React.ReactNode; start?: number}> = ({n, icon, start = 6}) => {
  const v = n % 4;
  const R = K.red;
  const I = K.ink;
  const parts: React.ReactNode[] = [];
  if (v === 0) {
    parts.push(<Shape key="a" kind="square" x={150} y={30} w={150} color={I} start={start} />);
    parts.push(
      <Shape key="b" kind="circle" x={0} y={0} w={210} color={R} start={start + 4}>
        {icon}
      </Shape>,
    );
    parts.push(<Shape key="c" kind="triangle" x={320} y={60} w={150} h={150} color={I} start={start + 8} />);
  } else if (v === 1) {
    parts.push(
      <Shape key="a" kind="square" x={0} y={0} w={200} color={I} start={start}>
        {icon}
      </Shape>,
    );
    parts.push(<Shape key="b" kind="circle" x={160} y={-20} w={110} color={R} start={start + 4} />);
    parts.push(<Shape key="c" kind="half" x={240} y={130} w={200} h={100} color={R} start={start + 8} />);
  } else if (v === 2) {
    parts.push(<Shape key="a" kind="triangle" x={170} y={10} w={230} h={200} color={R} start={start} />);
    parts.push(
      <Shape key="b" kind="circle" x={0} y={10} w={200} color={I} start={start + 4}>
        {icon}
      </Shape>,
    );
    parts.push(<Shape key="c" kind="square" x={400} y={120} w={90} color={I} start={start + 8} />);
  } else {
    parts.push(<Shape key="a" kind="quarter" x={190} y={20} w={190} color={I} start={start} />);
    parts.push(
      <Shape key="b" kind="circle" x={0} y={0} w={210} color={R} start={start + 4}>
        {icon}
      </Shape>,
    );
    parts.push(<Shape key="c" kind="circle" x={390} y={140} w={70} color={I} start={start + 8} />);
  }
  return <div style={{position: 'relative', width: 500, height: 220}}>{parts}</div>;
};
