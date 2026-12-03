export type Cued = {text: string; at?: string; [k: string]: unknown};

export type Scene = {
  type: string;
  narration: string;
  kicker?: string;
  [k: string]: unknown;
};

export type Episode = {
  id: string;
  source: string;
  module: number;
  moduleName: string;
  number: string;
  title: string;
  next?: string;
  music?: string;
  layout?: string;
  style?: string;
  sections?: unknown[];
  scenes: Scene[];
};

export type Alignment = {
  text: string;
  characters: string[];
  starts: number[];
  ends: number[];
  duration: number;
};

export type TimedScene = {
  scene: Scene;
  index: number;
  from: number; // frame where the scene starts in the episode
  frames: number; // scene length in frames
  alignment: Alignment;
};

export type EpisodeProps = {
  episode: Episode;
  timed: TimedScene[];
};
