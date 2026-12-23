/**
 * Text fitting for the large Swiss layouts. Widths come from the real advances of
 * IBM Plex Sans Thai Bold (per 100px), so the result is the same on every render worker
 * and does not depend on when the web font finishes loading.
 */
import {splitWords} from '../components/motion';

const TH_FIRST = 0x0e01;
// U+0E01 … U+0E4E; vowels and tone marks that sit above or below a consonant take no width
const TH = [
  64, 57, 61, 67, 69, 66, 55, 57, 61, 57, 61, 94, 92, 65, 65, 63, 66, 96, 95, 63, 68, 64, 63, 56, 63, 62, 62, 70, 70, 75, 75, 65, 62, 60, 55, 63, 60, 63, 53, 72, 68, 64, 62, 68, 60, 66, 60,
  41, 0, 52, 52, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 66, 33, 60, 33, 33, 33, 52, 60, 0, 0, 0, 0, 0, 0, 0, 0,
];
// U+0020 … U+007E
const LA = [
  24, 32, 49, 63, 60, 97, 72, 27, 34, 34, 60, 60, 31, 40, 31, 46, 60, 60, 60, 60, 60, 60, 60, 60, 60, 60, 33, 33, 60, 60, 60, 50, 90, 68, 67, 65, 70, 61, 58, 72, 72, 43, 56, 70, 53, 82, 72,
  71, 66, 71, 67, 62, 58, 69, 65, 97, 67, 65, 61, 33, 46, 33, 60, 56, 60, 57, 61, 52, 61, 56, 36, 55, 60, 29, 29, 58, 30, 89, 60, 56, 61, 61, 40, 50, 38, 60, 54, 84, 56, 53, 52, 37, 40, 37,
  60,
];

/** Width of `s` on one line at `size` px. */
export const textW = (s: string, size: number) => {
  let w = 0;
  for (const c of s) {
    const k = c.charCodeAt(0);
    w += TH[k - TH_FIRST] ?? LA[k - 32] ?? (c === '·' ? 33 : 62);
  }
  return (w * size) / 100;
};

/** Greedy line breaking: the width of every line, or undefined when a single word is wider than `width`. */
const breakLines = (s: string, size: number, width: number) => {
  const max = width * 0.97;
  const lines = [0];
  for (const word of splitWords(s)) {
    const w = textW(word, size);
    if (w > max) return undefined;
    if (lines[lines.length - 1] + w > max && word !== ' ') lines.push(0);
    lines[lines.length - 1] += w;
  }
  return lines;
};
export const lineCount = (s: string, size: number, width: number) => breakLines(s, size, width)?.length ?? Infinity;

/**
 * Largest size (≤ max) at which a heading fits a width × height block. One line is preferred
 * when it costs under a quarter of the size, and a short leftover word on the last line is avoided.
 */
export const fitBlock = (s: string, width: number, height: number, max: number, min = 24, lh = 1.2) => {
  let fallback = 0;
  let best = 0;
  for (let size = max; size >= min; size -= 2) {
    const lines = breakLines(s, size, width);
    if (!lines || lines.length * size * lh > height) continue;
    if (lines.length === 1 && size >= (best || fallback || max) * 0.75) return size;
    fallback ||= size;
    if (!best && lines[lines.length - 1] >= width * 0.35) best = size;
  }
  return best >= fallback * 0.8 ? best || min : fallback;
};

/** One shared size for a set of labels: a single line down to `keep` × target, otherwise up to `maxLines`. */
export const fitLabels = (labels: string[], width: number, target: number, maxLines = 2, keep = 0.78) => {
  const most = (size: number) => Math.max(1, ...labels.map((l) => lineCount(l, size, width)));
  for (let size = target; size >= target * keep; size -= 1) if (most(size) === 1) return {size, lines: 1};
  for (let size = Math.round(target * 0.92); size > 22; size -= 1) if (most(size) <= maxLines) return {size, lines: most(size)};
  return {size: 22, lines: maxLines};
};
