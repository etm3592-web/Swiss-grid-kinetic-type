import '@fontsource/ibm-plex-sans-thai/400.css';
import '@fontsource/ibm-plex-sans-thai/600.css';
import '@fontsource/ibm-plex-sans-thai/700.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/600.css';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// Swiss grid: 12 columns, 96px outer margin, 24px gutter, 8px baseline.
export const GRID = {
  margin: 96,
  cols: 12,
  gutter: 24,
  top: 96,
  bottom: 96,
};
export const COL_W = (W - GRID.margin * 2 - GRID.gutter * (GRID.cols - 1)) / GRID.cols;

/** Left x of column `c` (0-based). */
export const colX = (c: number) => GRID.margin + c * (COL_W + GRID.gutter);
/** Width spanning `n` columns. */
export const span = (n: number) => n * COL_W + (n - 1) * GRID.gutter;

export const C = {
  paper: '#F2F0EB',
  ink: '#111111',
  red: '#E30613',
  grey: '#8A8A85',
  rule: '#D6D3CC',
};

/** One extra colour per module (folder). Red stays the main accent everywhere. */
export const MODULE_COLOR: Record<number, string> = {
  1: '#1F4FD8',
  2: '#0E8A5F',
  3: '#E35D0E',
  4: '#6B3FD1',
  5: '#C79A00',
  6: '#3C3C3C',
};

export const FONT = {
  sans: '"IBM Plex Sans Thai", sans-serif',
  mono: '"IBM Plex Mono", monospace',
};

// Type scale (px). Nothing under 28px so it stays readable on a phone.
export const T = {
  hero: 190,
  h1: 104,
  h2: 64,
  h3: 48,
  body: 36,
  small: 28,
};

// Timing around each narration clip (seconds).
export const LEAD = 0.5;
export const TAIL = 0.9;
