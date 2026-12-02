import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {useIn} from './components/motion';
import {SceneView} from './scenes';
import {C, COL_W, FONT, FPS, GRID, H, LEAD, MODULE_COLOR, T, W, colX} from './theme';
import {SceneCtx} from './timing';
import type {EpisodeProps} from './types';
import {Episode2} from './v2/Episode2';

/** Faint 12-column grid that draws in once and stays as the page structure. */
const GridLines: React.FC = () => {
  const p = useIn(0, 40);
  return (
    <AbsoluteFill>
      {Array.from({length: GRID.cols}).map((_, i) => (
        <React.Fragment key={i}>
          <div style={{position: 'absolute', left: colX(i), top: 0, width: 1, height: H * p, background: C.rule}} />
          <div style={{position: 'absolute', left: colX(i) + COL_W, top: 0, width: 1, height: H * p, background: C.rule}} />
        </React.Fragment>
      ))}
    </AbsoluteFill>
  );
};

/** Persistent header (module · episode) and a red progress line along the bottom. */
const Chrome: React.FC<EpisodeProps> = ({episode}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const mc = MODULE_COLOR[episode.module] ?? C.red;
  const progress = interpolate(frame, [0, durationInFrames - 1], [0, 1]);
  const style: React.CSSProperties = {position: 'absolute', top: 44, fontFamily: FONT.mono, fontSize: T.small - 6, letterSpacing: 1};
  return (
    <AbsoluteFill>
      <div style={{...style, left: GRID.margin, display: 'flex', gap: 14, alignItems: 'center'}}>
        <div style={{width: 12, height: 12, background: mc}} />
        <span>{`M${episode.module}  ${episode.moduleName}`}</span>
      </div>
      <div style={{...style, right: GRID.margin}}>{`${episode.id.replace(/_/g, '.')}`}</div>
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: W * progress, background: C.red}} />
    </AbsoluteFill>
  );
};

/** Background music bed, about 20 dB under the voice, faded in and out. */
export const Music: React.FC<{src: string}> = ({src}) => {
  const {durationInFrames} = useVideoConfig();
  return (
    <Audio
      src={staticFile(src)}
      loop
      volume={(f) =>
        0.1 *
        interpolate(f, [0, 2 * FPS, durationInFrames - 3 * FPS, durationInFrames], [0, 1, 1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      }
    />
  );
};

export const EpisodeComp: React.FC<EpisodeProps> = (props) => {
  const {episode, timed} = props;
  if (episode.layout === 'v2') return <Episode2 {...props} />;
  return (
    <AbsoluteFill style={{background: C.paper, fontFamily: FONT.sans}}>
      <GridLines />
      {timed.map((t) => (
        <Sequence key={t.index} from={t.from} durationInFrames={t.frames} name={`${t.index} ${t.scene.type}`}>
          <SceneCtx.Provider value={{alignment: t.alignment, frames: t.frames}}>
            <SceneView scene={t.scene} episode={episode} />
          </SceneCtx.Provider>
          <Sequence from={Math.round(LEAD * FPS)} layout="none">
            <Audio src={staticFile(`audio/${episode.id}/s${String(t.index).padStart(2, '0')}.mp3`)} />
          </Sequence>
        </Sequence>
      ))}
      <Music src={episode.music ?? 'music/bed-01.mp3'} />
      <Chrome {...props} />
    </AbsoluteFill>
  );
};
