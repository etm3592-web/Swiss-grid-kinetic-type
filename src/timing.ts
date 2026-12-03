import {createContext, useContext} from 'react';
import {FPS, LEAD} from './theme';
import type {Alignment} from './types';

export type SceneTiming = {
  alignment: Alignment;
  frames: number;
};

export const SceneCtx = createContext<SceneTiming | null>(null);

/**
 * Frame (local to the scene) at which the narration reaches the phrase `at`.
 * Falls back to `fallback` when the phrase is missing, so a typo never breaks a render.
 */
export const useCue = () => {
  const ctx = useContext(SceneCtx);
  if (!ctx) throw new Error('useCue outside a scene');
  const {alignment} = ctx;
  let searchFrom = 0;
  return (at: string | undefined, fallback = 0, opts: {offset?: number} = {}) => {
    if (!at) return fallback;
    let idx = alignment.text.indexOf(at, searchFrom);
    if (idx < 0) idx = alignment.text.indexOf(at);
    if (idx < 0) {
      // eslint-disable-next-line no-console
      console.warn(`cue not found: "${at}"`);
      return fallback;
    }
    searchFrom = idx + 1;
    const t = alignment.starts[idx] + LEAD + (opts.offset ?? -0.15);
    return Math.max(0, Math.round(t * FPS));
  };
};

export const useSceneFrames = () => {
  const ctx = useContext(SceneCtx);
  if (!ctx) throw new Error('useSceneFrames outside a scene');
  return ctx.frames;
};
