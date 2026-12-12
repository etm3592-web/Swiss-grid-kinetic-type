import React from 'react';
import {CalculateMetadataFunction, Composition, staticFile} from 'remotion';
import {EpisodeComp} from './Episode';
import {RefEpisode} from './v4/ref';
import {NoteEpisode} from './v5/note';
import {EPISODES} from './episodes';
import {FPS, H, LEAD, TAIL, W} from './theme';
import type {Alignment, EpisodeProps, TimedScene} from './types';

// Scenes that should breathe a little longer than their narration.
const EXTRA: Record<string, number> = {hook: 0.6, title: 1.2, outro: 1.5};

const REF_IDS = ['1_1'];

const calc: CalculateMetadataFunction<EpisodeProps> = async ({props}) => {
  const {episode} = props;
  const timed: TimedScene[] = [];
  let from = 0;
  for (const [index, scene] of episode.scenes.entries()) {
    const res = await fetch(staticFile(`audio/${episode.id}/s${String(index).padStart(2, '0')}.json`));
    const alignment = (await res.json()) as Alignment;
    const seconds = LEAD + alignment.duration + TAIL + (EXTRA[scene.type] ?? 0);
    const frames = Math.ceil(seconds * FPS);
    timed.push({scene, index, from, frames, alignment});
    from += frames;
  }
  return {durationInFrames: from, props: {...props, timed}};
};

export const Root: React.FC = () => (
  <>
    {EPISODES.map((episode) => (
      <Composition
        key={episode.id}
        id={`ep-${episode.id.replace(/_/g, '-')}`}
        component={EpisodeComp}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={FPS}
        defaultProps={{episode, timed: []}}
        calculateMetadata={calc}
      />
    ))}
    {/* Second reference look ("note", cream cards + yellow highlighter), sample. */}
    {EPISODES.filter((e) => REF_IDS.includes(e.id)).map((episode) => (
      <Composition
        key={`note-${episode.id}`}
        id={`note-${episode.id.replace(/_/g, '-')}`}
        component={NoteEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={FPS}
        defaultProps={{episode, timed: []}}
        calculateMetadata={calc}
      />
    ))}
    {/* Reference-video look (sample): one composition per episode that has a ref design. */}
    {EPISODES.filter((e) => REF_IDS.includes(e.id)).map((episode) => (
      <Composition
        key={`ref-${episode.id}`}
        id={`ref-${episode.id.replace(/_/g, '-')}`}
        component={RefEpisode}
        width={W}
        height={H}
        fps={FPS}
        durationInFrames={FPS}
        defaultProps={{episode, timed: []}}
        calculateMetadata={calc}
      />
    ))}
  </>
);
