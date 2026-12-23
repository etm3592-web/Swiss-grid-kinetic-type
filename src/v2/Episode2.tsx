import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Reveal} from '../components/motion';
import {FPS, LEAD} from '../theme';
import {SceneCtx} from '../timing';
import type {Alignment, EpisodeProps} from '../types';
import {Exit, K, L, sans, useP} from './look';
import {SceneView2} from './scenes';
import {BIG} from '../v3/big';
import {fitBlock} from '../v3/fit';
import {Icon} from '../v3/parts';
import {SideComposition, applyStyle, isBauhaus, isSwiss} from '../v3/bauhaus';
import {Words} from '../components/motion';
import {GRID, colX, COL_W} from '../theme';
import {Music} from '../Episode';

export type Section = {title?: string; sub?: string; chip?: string; tag?: string; sidebar?: boolean; icon?: string};

const titleSize = (t: string) => {
  const n = t.replace(/[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g, '').length;
  return n <= 16 ? 60 : n <= 26 ? 52 : 46;
};
/** Scenes drawn by the large picture templates (the chart scenes of 2.3.1 keep the wide sidebar). */
const isPicture = (s: Record<string, unknown>) => String(s.type).startsWith('p-') || (s.type === 'outro' && Boolean(s.icon));
const secOf = (s: Record<string, unknown>) => (typeof s.section === 'number' ? s.section : 0);

/** Header: series mark + breadcrumb on the left, section counter on the right, rule below. */
const Header: React.FC<EpisodeProps> = ({episode, timed}) => {
  const frame = useCurrentFrame();
  const p = useP();
  const sections = (episode.sections as Section[]) ?? [];
  const cur = timed.filter((t) => t.from <= frame).at(-1);
  const n = cur ? secOf(cur.scene) + 1 : 1;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: L.margin, top: L.headerY - 22, display: 'flex', alignItems: 'center', gap: 16}}>
        {isBauhaus() ? (
          <div style={{display: 'flex', alignItems: 'flex-end', gap: 4, transform: `scale(${p(0, 10)})`}}>
            <div style={{width: 24, height: 24, borderRadius: '50%', background: K.red}} />
            <div style={{width: 18, height: 18, background: K.ink}} />
            <div style={{width: 22, height: 20, background: K.ink, clipPath: 'polygon(50% 0, 100% 100%, 0 100%)'}} />
          </div>
        ) : (
          <div style={{width: 22, height: 22, background: K.red, transform: `scale(${p(0, 10)})`}} />
        )}
        <Reveal start={2}>
          <div style={{...sans, fontSize: 32, fontWeight: 700}}>{episode.moduleName}</div>
        </Reveal>
        <div style={{width: 36}} />
        <Reveal start={6}>
          <div style={{...sans, fontSize: 28, color: K.grey, fontWeight: 400}}>{episode.title}</div>
        </Reveal>
      </div>
      <div style={{position: 'absolute', right: 1920 - L.right, top: L.headerY - 24, ...sans, fontSize: 34, fontWeight: 700}}>
        <Reveal start={4}>{`${String(n).padStart(2, '0')} / ${String(sections.length).padStart(2, '0')}`}</Reveal>
      </div>
      <div style={{position: 'absolute', left: L.margin, top: L.headerRule, height: 3, width: (L.right - L.margin) * p(0, 24), background: K.ink}} />
    </AbsoluteFill>
  );
};

/** Swiss grid: the 12 columns drawn as hairlines, top → bottom, at the start of the episode. */
const SwissGrid: React.FC = () => {
  const p = useP();
  const xs: number[] = [];
  for (let c = 0; c < GRID.cols; c++) xs.push(colX(c), colX(c) + COL_W);
  return (
    <AbsoluteFill>
      {xs.map((x, i) => (
        <div key={i} style={{position: 'absolute', left: x, top: 0, width: 1, height: 1080 * p(i, 30), background: K.track, opacity: 0.7}} />
      ))}
    </AbsoluteFill>
  );
};

const Progress: React.FC = () => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const w = L.right - L.margin;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: L.margin, top: L.progressY, width: w, height: 4, background: K.track}} />
      <div style={{position: 'absolute', left: L.margin, top: L.progressY, width: w * interpolate(frame, [0, durationInFrames - 1], [0, 1]), height: 4, background: K.red}} />
    </AbsoluteFill>
  );
};

/** Section sidebar: number, title, subtitle, chip and the vertical divider. `big` = narrow sidebar beside a large picture. */
const Sidebar: React.FC<{sec: Section; n: number; big: boolean}> = ({sec, n, big}) => {
  const p = useP();
  const size = big ? fitBlock(sec.title ?? '', BIG.sideW, 440, 60, 40, 1.22) : titleSize(sec.title ?? '');
  // chips that only repeat the chapter numbering ("หัวข้อ 2.1") are not shown
  const chip = sec.chip && !/^หัวข้อ\s*[\d.]/.test(sec.chip) ? sec.chip : undefined;
  return (
    <Exit>
      <div style={{position: 'absolute', left: L.margin, top: 152, width: big ? BIG.sideW : L.sideW}}>
        <Reveal start={2}>
          {isSwiss() ? (
            <div style={{...sans, fontSize: 170, fontWeight: 700, color: K.red, lineHeight: 0.95, letterSpacing: -8, marginLeft: -8}}>{String(n).padStart(2, '0')}</div>
          ) : isBauhaus() ? (
            <div
              style={{
                ...sans,
                width: 58,
                height: 58,
                borderRadius: '50%',
                background: K.red,
                color: K.paper,
                fontSize: 26,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 10,
              }}
            >
              {String(n).padStart(2, '0')}
            </div>
          ) : (
            <div style={{...sans, fontSize: 30, fontWeight: 700, color: K.red}}>{String(n).padStart(2, '0')}</div>
          )}
        </Reveal>
        {isSwiss() ? (
          <Words text={sec.title ?? ''} start={6} stagger={3} style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.22, marginTop: 14}} />
        ) : (
          <Reveal start={4}>
            <div style={{...sans, fontSize: size, fontWeight: 700, lineHeight: 1.22}}>{sec.title}</div>
          </Reveal>
        )}
        {sec.sub ? (
          <Reveal start={8} style={{marginTop: 18}}>
            <div style={{...sans, fontSize: 27, color: K.grey, lineHeight: 1.35}}>{sec.sub}</div>
          </Reveal>
        ) : null}
        {chip ? (
          <Reveal start={10} style={{marginTop: 22}}>
            <span style={{...sans, display: 'inline-block', background: K.ink, color: K.paper, fontSize: 23, fontWeight: 500, padding: '8px 14px'}}>{chip}</span>
          </Reveal>
        ) : null}
        {sec.icon && isBauhaus() ? (
          <div style={{marginTop: 44}}>
            <SideComposition n={n} icon={<Icon name={sec.icon} size={96} color={K.paper} stroke={1.8} />} />
          </div>
        ) : sec.icon && !isSwiss() ? (
          <div style={{marginTop: 40, transform: `scale(${0.6 + 0.4 * p(8, 16)})`, transformOrigin: 'left center', opacity: p(8, 16)}}>
            <Icon name={sec.icon} size={170} color={K.red} stroke={1.3} />
          </div>
        ) : null}
      </div>
      <div style={{position: 'absolute', left: big ? BIG.divider : L.divider, top: L.top, width: 3, height: (L.bottom - L.top) * p(0, 22), background: K.ink}} />
    </Exit>
  );
};

/* ---------- subtitles: the narration split into short phrases, timed from the alignment ---------- */
const COMBINING = /[ัิ-ฺ็-๎]/g;
const vis = (s: string) => s.replace(COMBINING, '').length;
const MAX = 40;

export const chunkNarration = (al: Alignment) => {
  const text = al.text;
  const toks: {s: number; e: number}[] = [];
  let i = 0;
  while (i < text.length) {
    while (i < text.length && text[i] === ' ') i++;
    const s = i;
    while (i < text.length && text[i] !== ' ') i++;
    if (i > s) toks.push({s, e: i});
  }
  const out: {s: number; e: number}[] = [];
  let cur: {s: number; e: number} | null = null;
  for (const t of toks) {
    if (cur && vis(text.slice(cur.s, t.e)) > MAX) {
      out.push(cur);
      cur = null;
    }
    cur = cur ? {s: cur.s, e: t.e} : {...t};
  }
  if (cur) out.push(cur);
  return out.map((c) => ({text: text.slice(c.s, c.e), t0: al.starts[c.s] ?? 0}));
};

const Subtitle: React.FC<{alignment: Alignment}> = ({alignment}) => {
  const f = useCurrentFrame();
  const chunks = React.useMemo(() => chunkNarration(alignment), [alignment]);
  const t = f / FPS - LEAD + 0.05;
  const cur = chunks.filter((c) => c.t0 <= t).at(-1);
  if (!cur) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: L.margin,
        top: L.subY,
        height: 72,
        maxWidth: L.right - L.margin,
        background: K.ink,
        color: K.paper,
        display: 'flex',
        alignItems: 'center',
        padding: '0 26px',
        ...sans,
        fontSize: 36,
        fontWeight: 500,
        whiteSpace: 'nowrap',
      }}
    >
      {cur.text}
    </div>
  );
};

export const Episode2: React.FC<EpisodeProps> = (props) => {
  const {episode, timed} = props;
  applyStyle(episode.style);
  const sections = (episode.sections as Section[]) ?? [];
  // group consecutive scenes of the same section so the sidebar persists across them
  const groups: {sec: number; from: number; frames: number; big: boolean}[] = [];
  for (const t of timed) {
    const s = secOf(t.scene);
    const g = groups.at(-1);
    const big = isSwiss() && isPicture(t.scene);
    if (g && g.sec === s) {
      g.frames += t.frames;
      g.big = g.big && big;
    } else groups.push({sec: s, from: t.from, frames: t.frames, big});
  }
  return (
    <AbsoluteFill style={{background: K.paper, ...sans, color: K.ink}}>
      {isSwiss() ? <SwissGrid /> : null}
      {groups.map((g, i) =>
        sections[g.sec] && sections[g.sec].sidebar !== false ? (
          <Sequence key={`side${i}`} from={g.from} durationInFrames={g.frames} name={`side ${g.sec + 1}`}>
            <SceneCtx.Provider value={{alignment: timed[0].alignment, frames: g.frames}}>
              <Sidebar sec={sections[g.sec]} n={g.sec + 1} big={g.big} />
            </SceneCtx.Provider>
          </Sequence>
        ) : null,
      )}
      {timed.map((t, i) => {
        const next = timed[i + 1];
        const hold = Boolean(next && secOf(next.scene) === secOf(t.scene));
        const prev = timed[i - 1];
        const cont = Boolean(prev && secOf(prev.scene) === secOf(t.scene));
        return (
          <Sequence key={t.index} from={t.from} durationInFrames={t.frames} name={`${t.index} ${t.scene.type}`}>
            <SceneCtx.Provider value={{alignment: t.alignment, frames: t.frames}}>
              <SceneView2 scene={t.scene} episode={episode} hold={hold} cont={cont} prev={prev?.scene} section={sections[secOf(t.scene)]} />
              <Subtitle alignment={t.alignment} />
            </SceneCtx.Provider>
            <Sequence from={Math.round(LEAD * FPS)} layout="none">
              <Audio src={staticFile(`audio/${episode.id}/s${String(t.index).padStart(2, '0')}.mp3`)} />
            </Sequence>
          </Sequence>
        );
      })}
      <Music src={episode.music ?? 'music/bed-01.mp3'} />
      <Header {...props} />
      <Progress />
    </AbsoluteFill>
  );
};
