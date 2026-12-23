/** Building blocks shared by the picture scene templates. */
import React from 'react';
import * as TI from '@tabler/icons-react';
import {interpolate, useCurrentFrame} from 'remotion';
import {ease} from '../components/motion';
import type {Episode, Scene} from '../types';
import {K} from '../v2/look';

export type P = {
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
export const Pop: React.FC<{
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

/** Arrow drawn left → right between two points. */
export const Arrow: React.FC<{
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
  const h = Math.max(14, w * 3.5);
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
