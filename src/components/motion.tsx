import React from 'react';
import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {C, FONT, GRID, H, T, W} from '../theme';
import {useSceneFrames} from '../timing';

export const ease = Easing.bezier(0.16, 1, 0.3, 1); // expo-out
const IN = 14; // frames for an entrance
const OUT = 10; // frames for the scene exit

/** 0 → 1 progress of an entrance that starts at `start`. */
export const useIn = (start: number, dur = IN) => {
  const f = useCurrentFrame();
  return interpolate(f, [start, start + dur], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: ease,
  });
};

/** 0 → 1 progress of the scene exit (last OUT frames). */
export const useOut = () => {
  const f = useCurrentFrame();
  const frames = useSceneFrames();
  return interpolate(f, [frames - OUT, frames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.in(Easing.cubic),
  });
};

/**
 * Masked reveal: the child slides up from behind a hard edge (no fades, no bounce).
 * Padding keeps Thai upper/lower vowels and tone marks inside the mask.
 */
export const Reveal: React.FC<{
  start: number;
  dir?: 'up' | 'left';
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({start, dir = 'up', dur, style, children}) => {
  const p = useIn(start, dur);
  const off = (1 - p) * 110;
  return (
    <div style={{overflow: 'hidden', padding: '0.18em 0 0.12em', margin: '-0.18em 0 -0.12em', ...style}}>
      <div
        style={{
          transform: dir === 'up' ? `translateY(${off}%)` : `translateX(${-off}%)`,
          visibility: p === 0 ? 'hidden' : 'visible',
        }}
      >
        {children}
      </div>
    </div>
  );
};

const segmenter = new Intl.Segmenter('th', {granularity: 'word'});
const PREFIX = new Set(['ความ', 'การ']); // noun prefixes: never leave one hanging at the end of a line
export const splitWords = (s: string) =>
  Array.from(segmenter.segment(s), (x) => x.segment).reduce<string[]>((out, w) => {
    const prev = out.at(-1);
    if (prev && PREFIX.has(prev) && w !== ' ') out[out.length - 1] = prev + w;
    else out.push(w);
    return out;
  }, []);

/** Kinetic headline: Thai-aware word segmentation, each word rises in turn. */
export const Words: React.FC<{
  text: string;
  start: number;
  stagger?: number;
  style?: React.CSSProperties;
  accent?: string[];
}> = ({text, start, stagger = 2, style, accent = []}) => {
  const words = splitWords(text);
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', ...style}}>
      {words.map((w, i) =>
        w === ' ' ? (
          <span key={i} style={{width: '0.3em'}} />
        ) : (
          <Reveal key={i} start={start + i * stagger}>
            <span style={{color: accent.includes(w) ? C.red : undefined, whiteSpace: 'pre'}}>{w}</span>
          </Reveal>
        ),
      )}
    </div>
  );
};

/** A rule that draws from left to right. */
export const Rule: React.FC<{
  start: number;
  width: number | string;
  weight?: number;
  color?: string;
  dur?: number;
  style?: React.CSSProperties;
}> = ({start, width, weight = 2, color = C.ink, dur = 18, style}) => {
  const p = useIn(start, dur);
  return (
    <div style={{width, height: weight, ...style}}>
      <div style={{width: `${p * 100}%`, height: '100%', background: color}} />
    </div>
  );
};

/** Small section label with a red square, top-left of the grid. */
export const Kicker: React.FC<{text?: string; start?: number}> = ({text, start = 0}) => {
  if (!text) return null;
  return (
    <div style={{position: 'absolute', left: GRID.margin, top: GRID.top + 40, display: 'flex', alignItems: 'center', gap: 20}}>
      <Square start={start} size={22} />
      <Reveal start={start + 2}>
        <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: T.small + 4, letterSpacing: 0.5}}>{text}</div>
      </Reveal>
    </div>
  );
};

export const Square: React.FC<{start: number; size: number; color?: string}> = ({start, size, color = C.red}) => {
  const p = useIn(start, 10);
  return <div style={{width: size, height: size, background: color, transform: `scale(${p})`}} />;
};

/** Scene wrapper: full-bleed canvas whose content slides up and out on exit. */
export const SceneFrame: React.FC<{children: React.ReactNode}> = ({children}) => {
  const o = useOut();
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        width: W,
        height: H,
        transform: `translateY(${-o * 60}px)`,
        opacity: 1 - o,
        fontFamily: FONT.sans,
        color: C.ink,
      }}
    >
      {children}
    </div>
  );
};
