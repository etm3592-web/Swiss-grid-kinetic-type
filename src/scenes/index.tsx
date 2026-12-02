import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Kicker, Reveal, Rule, SceneFrame, Square, Words, useIn} from '../components/motion';
import {C, FONT, GRID, H, MODULE_COLOR, T, colX, span} from '../theme';
import {useCue, useSceneFrames} from '../timing';
import type {Cued, Episode, Scene} from '../types';
import {CHART_SCENES} from './charts';

type P = {scene: Scene; episode: Episode};
type Item = Cued & {en?: string; sub?: string; level?: number; accent?: boolean; strike?: boolean; old?: string; new?: string};

const items = (s: Scene) => (s.items as Item[] | undefined) ?? [];
const CONTENT_TOP = 300;
const mono: React.CSSProperties = {fontFamily: FONT.mono, letterSpacing: 1};

/* ---------- Hook: oversized kinetic lines ---------- */
const Hook: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const lines = (scene.lines as Item[]) ?? [];
  const f = useCurrentFrame();
  return (
    <SceneFrame>
      <div style={{position: 'absolute', left: colX(0), top: 0, bottom: 0, width: span(12), display: 'flex', flexWrap: 'wrap', alignItems: 'center', alignContent: 'center'}}>
        {lines.map((l, i) => {
          const s = cue(l.at, i * 10);
          const strikeP = interpolate(f, [s + 10, s + 22], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
          return (
            <div key={i} style={{position: 'relative', display: 'inline-block', marginRight: 40}}>
              <Reveal start={s}>
                <div style={{fontSize: T.hero, fontWeight: 700, lineHeight: 1.25, color: l.accent ? C.red : C.ink}}>{l.text}</div>
              </Reveal>
              {l.strike ? (
                <div style={{position: 'absolute', left: 0, top: '55%', height: 16, width: `${strikeP * 100}%`, background: C.red}} />
              ) : null}
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/* ---------- Title card ---------- */
const Title: React.FC<P> = ({episode}) => {
  const mc = MODULE_COLOR[episode.module] ?? C.red;
  return (
    <SceneFrame>
      <div style={{position: 'absolute', left: colX(0), top: GRID.top + 40, display: 'flex', gap: 20, alignItems: 'center'}}>
        <Square start={0} size={22} color={mc} />
        <Reveal start={3}>
          <div style={{...mono, fontSize: T.small}}>{`บทที่ ${episode.id.replace(/_/g, '.')}`}</div>
        </Reveal>
      </div>
      <div style={{position: 'absolute', left: colX(0), top: 330}}>
        <Reveal start={4} dur={20}>
          <div style={{...mono, fontSize: 300, fontWeight: 600, lineHeight: 1, color: C.red, letterSpacing: -12}}>{episode.number}</div>
        </Reveal>
      </div>
      <Rule start={8} width={span(12)} weight={4} style={{position: 'absolute', left: colX(0), top: 690}} />
      <div style={{position: 'absolute', left: colX(0), top: 730, width: span(11)}}>
        <Words text={episode.title} start={14} style={{fontSize: T.h1 - 8, fontWeight: 700, lineHeight: 1.3}} />
      </div>
    </SceneFrame>
  );
};

/* ---------- Numbered list (rows with rules) ---------- */
const List: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const big = its.length <= 4;
  const rowH = big ? 130 : 104;
  const callout = scene.callout as Item | undefined;
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      <div style={{position: 'absolute', left: colX(0), top: CONTENT_TOP, width: span(12)}}>
        {its.map((it, i) => {
          const s = cue(it.at, 10 + i * 12);
          return (
            <div key={i} style={{position: 'relative', height: rowH}}>
              <Rule start={s} width={span(12)} weight={2} />
              <div style={{position: 'absolute', left: 0, top: 26, ...mono, fontSize: T.small, color: C.red}}>
                <Reveal start={s + 2}>{String(i + 1).padStart(2, '0')}</Reveal>
              </div>
              <div style={{position: 'absolute', left: colX(2) - GRID.margin, top: 14, width: span(10)}}>
                <Reveal start={s + 3}>
                  <div style={{fontSize: big ? T.h2 : T.h3, fontWeight: 600, lineHeight: 1.35}}>{it.text}</div>
                </Reveal>
              </div>
            </div>
          );
        })}
        <Rule start={cue(its.at(-1)?.at, 40) + 6} width={span(12)} weight={2} />
      </div>
      {callout ? <Callout item={callout} /> : null}
    </SceneFrame>
  );
};

const Callout: React.FC<{item: Item}> = ({item}) => {
  const cue = useCue();
  const s = cue(item.at, 60);
  const p = useIn(s, 16);
  return (
    <div style={{position: 'absolute', left: colX(0), bottom: GRID.bottom, width: span(12), height: 120, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, background: C.red, transform: `scaleX(${p})`, transformOrigin: 'left'}} />
      <div style={{position: 'absolute', left: 40, top: 28}}>
        <Reveal start={s + 6}>
          <div style={{fontSize: T.h3, fontWeight: 700, color: C.paper}}>{item.text}</div>
        </Reveal>
      </div>
    </div>
  );
};

/* ---------- Statement: one headline + supporting rows ---------- */
const Statement: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const head = scene.headline as Item;
  const its = items(scene);
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      <div style={{position: 'absolute', left: colX(0), top: CONTENT_TOP, width: span(12)}}>
        <Words text={head.text} start={cue(head.at, 6)} style={{fontSize: T.h1, fontWeight: 700, lineHeight: 1.3}} accent={['=']} />
      </div>
      <div style={{position: 'absolute', left: colX(0), top: 600, width: span(12), display: 'flex', gap: GRID.gutter}}>
        {its.map((it, i) => {
          const s = cue(it.at, 30 + i * 12);
          const w = span(12 / its.length);
          return (
            <div key={i} style={{width: w}}>
              <Rule start={s} width={w} weight={6} color={i === 0 ? C.red : C.ink} />
              <Reveal start={s + 4} style={{marginTop: 24}}>
                <div style={{fontSize: its.length > 3 ? T.h3 : T.h2, fontWeight: 700, lineHeight: 1.35}}>{it.text}</div>
              </Reveal>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};

/* ---------- Columns: 2–4 concepts side by side ---------- */
const Columns: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const n = its.length;
  const cols = 12 / n;
  const note = scene.note as Item | undefined;
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      {its.map((it, i) => {
        const s = cue(it.at, 10 + i * 20);
        const x = colX(i * cols);
        const w = span(cols);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: CONTENT_TOP, width: w}}>
            <Rule start={s} width={w} weight={10} color={C.ink} />
            <Reveal start={s + 3} style={{marginTop: 24}}>
              <div style={{...mono, fontSize: T.small, color: C.red}}>{`${String(i + 1).padStart(2, '0')}  ${it.en ?? ''}`}</div>
            </Reveal>
            <Reveal start={s + 5} style={{marginTop: 28}}>
              <div style={{fontSize: n > 3 ? T.h3 : T.h2, fontWeight: 700, lineHeight: 1.3}}>{it.text}</div>
            </Reveal>
            {it.sub ? (
              <div style={{marginTop: 32, width: w - 24}}>
                {(it.sub.split(' · ').length > 3 ? [it.sub] : it.sub.split(' · ')).map((line, j) => (
                  <Reveal key={j} start={s + 9 + j * 3}>
                    <div style={{fontSize: T.body + 4, lineHeight: 1.5, color: '#333'}}>{line}</div>
                  </Reveal>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
      {note ? <Note item={note} /> : null}
    </SceneFrame>
  );
};

const Note: React.FC<{item: Item}> = ({item}) => {
  const cue = useCue();
  const s = cue(item.at, 80);
  return (
    <div style={{position: 'absolute', left: colX(0), bottom: GRID.bottom + 10, display: 'flex', alignItems: 'center', gap: 24}}>
      <Square start={s} size={36} />
      <Reveal start={s + 3}>
        <div style={{fontSize: T.h3, fontWeight: 700}}>{item.text}</div>
      </Reveal>
    </div>
  );
};

/* ---------- Cards: a grid of items (numbered or with English labels) ---------- */
const Cards: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const perRow = (scene.columns as number) ?? (its.length > 6 ? 3 : its.length);
  const cols = 12 / perRow;
  const rows = Math.ceil(its.length / perRow);
  const top = CONTENT_TOP;
  const rowH = rows === 1 ? 520 : (H - GRID.bottom - top - 20) / rows;
  const numbered = Boolean(scene.numbered);
  const note = scene.note as Item | undefined;
  const numSize = rows > 2 ? 80 : rows > 1 ? 104 : 132;
  const textSize = numbered ? (perRow >= 5 ? T.body + 2 : T.h3 - 4) : T.body + 4;
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      {its.map((it, i) => {
        const s = cue(it.at, 10 + i * 10);
        const r = Math.floor(i / perRow);
        const c = i % perRow;
        const x = colX(c * cols);
        const w = span(cols);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: top + r * rowH, width: w, height: rowH - 20}}>
            <Rule start={s} width={w} weight={numbered ? 10 : 3} />
            {numbered ? (
              <Reveal start={s + 3} style={{marginTop: 20}}>
                <div style={{...mono, fontSize: numSize, fontWeight: 600, lineHeight: 1, color: C.red}}>{i + 1}</div>
              </Reveal>
            ) : null}
            <Reveal start={s + 4} style={{marginTop: numbered ? (rows > 1 ? 20 : 36) : 18}}>
              <div style={{...mono, fontSize: T.small - 2, color: numbered ? C.grey : C.red}}>{it.en}</div>
            </Reveal>
            <Reveal start={s + 6} style={{marginTop: 12}}>
              <div style={{fontSize: textSize, fontWeight: 700, lineHeight: 1.35}}>{it.text}</div>
            </Reveal>
          </div>
        );
      })}
      {note ? <Note item={note} /> : null}
    </SceneFrame>
  );
};

/* ---------- Ladder: levels drawn as stepped bars ---------- */
const Ladder: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const max = Math.max(...its.map((i) => i.level ?? 1));
  const footer = scene.footer as Item | undefined;
  const rowH = its.length > 4 ? 112 : 140;
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      {its.map((it, i) => {
        const s = cue(it.at, 10 + i * 15);
        const p = useIn(s, 20);
        const barMax = span(7);
        const bw = ((it.level ?? 1) / max) * barMax * p;
        const y = CONTENT_TOP + i * rowH;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: colX(0), top: y, width: span(5)}}>
              <Reveal start={s}>
                <div style={{fontSize: T.h3, fontWeight: 700, lineHeight: 1.3}}>{it.text}</div>
              </Reveal>
              <Reveal start={s + 4}>
                <div style={{fontSize: T.small, color: '#444', lineHeight: 1.4}}>{it.sub}</div>
              </Reveal>
            </div>
            <div style={{position: 'absolute', left: colX(5), top: y + 10, height: rowH - 40, width: bw, background: it.accent ? C.red : C.ink}} />
          </React.Fragment>
        );
      })}
      {footer ? (
        <div style={{position: 'absolute', left: colX(0), bottom: GRID.bottom, width: span(12)}}>
          <Rule start={cue(footer.at, 200)} width={span(12)} weight={2} />
          <Reveal start={cue(footer.at, 200) + 4} style={{marginTop: 18}}>
            <div style={{fontSize: T.small + 4, fontWeight: 600}}>{footer.text}</div>
          </Reveal>
        </div>
      ) : null}
    </SceneFrame>
  );
};

/* ---------- Compare: old vs new rows ---------- */
const Compare: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const rows = (scene.rows as Item[]) ?? [];
  const plain = scene.plain === true;
  const f = useCurrentFrame();
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      <div style={{position: 'absolute', left: colX(0), top: CONTENT_TOP - 20, ...mono, fontSize: T.small, color: C.grey}}>{String(scene.left ?? '')}</div>
      <div style={{position: 'absolute', left: colX(6), top: CONTENT_TOP - 20, ...mono, fontSize: T.small, color: C.red}}>{String(scene.right ?? '')}</div>
      {rows.map((r, i) => {
        const s = cue(r.at, 10 + i * 20);
        const y = CONTENT_TOP + 30 + i * 150;
        const strike = interpolate(f, [s + 14, s + 24], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <React.Fragment key={i}>
            <Rule start={s} width={span(12)} weight={2} style={{position: 'absolute', left: colX(0), top: y}} />
            <div style={{position: 'absolute', left: colX(0), top: y + 34, width: span(5)}}>
              <Reveal start={s + 2}>
                <span style={{fontSize: T.h3, color: plain ? C.ink : C.grey, position: 'relative', fontWeight: plain ? 500 : 400}}>
                  {r.old}
                  {plain ? null : <span style={{position: 'absolute', left: 0, top: '55%', height: 4, width: `${strike * 100}%`, background: C.grey}} />}
                </span>
              </Reveal>
            </div>
            <div style={{position: 'absolute', left: colX(6), top: y + 34, width: span(6)}}>
              <Reveal start={s + 18}>
                <div style={{fontSize: T.h3, fontWeight: 700}}>{r.new}</div>
              </Reveal>
            </div>
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};

/* ---------- Checklist ---------- */
const Checklist: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  const half = Math.ceil(its.length / 2);
  return (
    <SceneFrame>
      <Kicker text={scene.kicker} />
      {its.map((it, i) => {
        const s = cue(it.at, 10 + i * 12);
        const col = i < half ? 0 : 6;
        const row = i < half ? i : i - half;
        const tick = useIn(s + 6, 8);
        return (
          <div key={i} style={{position: 'absolute', left: colX(col), top: CONTENT_TOP + row * 150, width: span(6) - GRID.gutter, display: 'flex', gap: 28}}>
            <div style={{width: 56, height: 56, flex: 'none', border: `4px solid ${C.ink}`, position: 'relative', opacity: useIn(s, 6)}}>
              <div style={{position: 'absolute', inset: 8, background: C.red, transform: `scale(${tick})`}} />
            </div>
            <div>
              <Reveal start={s}>
                <div style={{...mono, fontSize: T.small - 4, color: C.grey}}>{String(i + 1).padStart(2, '0')}</div>
              </Reveal>
              <Reveal start={s + 2}>
                <div style={{fontSize: T.body + 6, fontWeight: 600, lineHeight: 1.35}}>{it.text}</div>
              </Reveal>
            </div>
          </div>
        );
      })}
    </SceneFrame>
  );
};

/* ---------- Summary ---------- */
const Summary: React.FC<P> = ({scene}) => {
  const cue = useCue();
  const its = items(scene);
  return (
    <SceneFrame>
      <div style={{position: 'absolute', left: colX(0), top: GRID.top + 40, width: span(3)}}>
        <Reveal start={0}>
          <div style={{fontSize: T.h1, fontWeight: 700, color: C.red}}>{scene.kicker}</div>
        </Reveal>
      </div>
      {its.map((it, i) => {
        const s = cue(it.at, 10 + i * 20);
        const y = 330 + i * 200;
        return (
          <React.Fragment key={i}>
            <Rule start={s} width={span(12)} weight={4} style={{position: 'absolute', left: colX(0), top: y}} />
            <div style={{position: 'absolute', left: colX(0), top: y + 30, ...mono, fontSize: T.h2, fontWeight: 600, color: C.red}}>
              <Reveal start={s + 2}>{i + 1}</Reveal>
            </div>
            <div style={{position: 'absolute', left: colX(1), top: y + 28, width: span(11)}}>
              <Words text={it.text} start={s + 3} style={{fontSize: T.h2 + 8, fontWeight: 700, lineHeight: 1.3}} />
            </div>
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};

/* ---------- Outro ---------- */
const Outro: React.FC<P> = ({episode, scene}) => {
  const frames = useSceneFrames();
  const label = (scene.label as string | undefined) ?? 'บทต่อไป →';
  return (
    <SceneFrame>
      <div style={{position: 'absolute', left: colX(0), top: 330, ...mono, fontSize: T.small + 4, color: C.red}}>
        <Reveal start={2}>{label}</Reveal>
      </div>
      <div style={{position: 'absolute', left: colX(0), top: 400, width: span(11)}}>
        <Words text={episode.next ?? ''} start={8} style={{fontSize: T.h1 - 16, fontWeight: 700, lineHeight: 1.3}} />
      </div>
      <Rule start={20} width={span(12)} weight={4} style={{position: 'absolute', left: colX(0), top: 860}} />
      <div style={{position: 'absolute', left: colX(0), top: 890, ...mono, fontSize: T.small}}>
        <Reveal start={Math.min(26, frames - 20)}>{`โมดูล ${episode.module} · ${episode.moduleName}`}</Reveal>
      </div>
    </SceneFrame>
  );
};

const Fallback: React.FC<P> = ({scene}) => (
  <SceneFrame>
    <Kicker text={scene.kicker ?? scene.type} />
  </SceneFrame>
);

export const SCENES: Record<string, React.FC<P>> = {
  hook: Hook,
  title: Title,
  list: List,
  statement: Statement,
  columns: Columns,
  cards: Cards,
  ladder: Ladder,
  compare: Compare,
  checklist: Checklist,
  summary: Summary,
  outro: Outro,
  ...CHART_SCENES,
};

export const SceneView: React.FC<P> = (p) => {
  const Comp = SCENES[p.scene.type] ?? Fallback;
  return <Comp {...p} />;
};

