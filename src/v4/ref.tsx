/**
 * "Ref" look (2026-12-12): clean tech-explainer style from the user's reference video.
 * Off-white paper, navy ink, one violet accent, pastel tiles and pills, mono labels with
 * corner crosshairs, giant tight headlines, stat cards, serif "dictionary" entries,
 * a skewed gradient band for the title, a receipt-style recap.
 * Narration audio is the episode's existing ElevenLabs track (public/audio/<id>/sNN.mp3).
 */
import '@fontsource/inter/500.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/prompt/500.css';
import '@fontsource/prompt/600.css';
import '@fontsource/prompt/700.css';
import '@fontsource/noto-serif-thai/500.css';
import '@fontsource/noto-serif-thai/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, LEAD} from '../theme';
import {SceneCtx, useCue, useSceneFrames} from '../timing';
import type {EpisodeProps, Scene} from '../types';
import {Icon} from '../v3/pictures';
import {Music} from '../Episode';

// ---------------------------------------------------------------- tokens
export const R = {
  paper: '#FBFBFD',
  ink: '#0F1B33',
  violet: '#5B50F0',
  violetSoft: '#E4E1FF',
  grey: '#6B7182',
  light: '#A3A8B8',
  hair: '#E3E5EC',
  empty: '#F1F2F6',
  white: '#FFFFFF',
};
const PASTEL = {
  sky: {bg: '#D8E8FF', fg: '#2F5DA8'},
  mint: {bg: '#D3F1E3', fg: '#23805A'},
  peach: {bg: '#FFE2D1', fg: '#B4572A'},
  pink: {bg: '#FFDCE7', fg: '#B23A63'},
  lav: {bg: '#E4E0FF', fg: '#5148C8'},
};
type Tone = keyof typeof PASTEL;
const TONES: Tone[] = ['lav', 'mint', 'peach', 'sky', 'pink'];

const DISPLAY = '"Inter", "Prompt", sans-serif';
const BODY = '"Prompt", "Inter", sans-serif';
const MONO = '"IBM Plex Mono", "IBM Plex Sans Thai", monospace';
const SERIF = '"Noto Serif Thai", serif';

const X0 = 222; // content left edge (matches the reference's 148px @1280)
const X1 = 1698;

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const useP = () => {
  const f = useCurrentFrame();
  return (start: number, dur = 16) =>
    interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};
const segW = new Intl.Segmenter('th', {granularity: 'word'});
const segG = new Intl.Segmenter('th', {granularity: 'grapheme'});
const words = (s: string) => Array.from(segW.segment(s), (x) => x.segment);
const graphemes = (s: string) => Array.from(segG.segment(s), (x) => x.segment);

// ---------------------------------------------------------------- primitives
const Mono: React.FC<{children: React.ReactNode; size?: number; color?: string; style?: React.CSSProperties}> = ({
  children,
  size = 22,
  color = R.grey,
  style,
}) => (
  <div style={{fontFamily: MONO, fontSize: size, letterSpacing: '0.14em', textTransform: 'uppercase', color, ...style}}>{children}</div>
);

/** Masked slide-up of one element. */
const Up: React.FC<{start: number; children: React.ReactNode; style?: React.CSSProperties; dur?: number}> = ({start, children, style, dur = 16}) => {
  const p = useP()(start, dur);
  return (
    <div style={{overflow: 'hidden', padding: '0.22em 0 0.14em', margin: '-0.22em 0 -0.14em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 105}%)`, visibility: p === 0 ? 'hidden' : 'visible'}}>{children}</div>
    </div>
  );
};

/** Headline that arrives word by word, reference-style: heavy, tight, navy. */
const Head: React.FC<{text: string; start: number; size?: number; color?: string; step?: number; style?: React.CSSProperties}> = ({
  text,
  start,
  size = 76,
  color = R.ink,
  step = 3,
  style,
}) => (
  <div
    style={{
      display: 'flex',
      flexWrap: 'wrap',
      fontFamily: DISPLAY,
      fontWeight: 700,
      fontSize: size,
      letterSpacing: '-0.035em',
      lineHeight: 1.12,
      color,
      ...style,
    }}
  >
    {words(text).map((w, i) => (
      <Up key={i} start={start + i * step}>
        <span style={{whiteSpace: 'pre'}}>{w}</span>
      </Up>
    ))}
  </div>
);

const Pop: React.FC<{start: number; children: React.ReactNode; style?: React.CSSProperties; from?: number}> = ({start, children, style, from = 0.7}) => {
  const p = useP()(start, 14);
  return <div style={{transform: `scale(${from + (1 - from) * p})`, opacity: p, ...style}}>{children}</div>;
};

const Tile: React.FC<{icon: string; size?: number; tone?: Tone; solid?: boolean; radius?: number}> = ({icon, size = 180, tone = 'lav', solid, radius}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: radius ?? size * 0.2,
      background: solid ? R.violet : PASTEL[tone].bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    }}
  >
    <Icon name={icon} size={size * 0.5} color={solid ? R.white : R.ink} stroke={1.6} />
  </div>
);

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => (
  <div
    style={{
      background: R.white,
      borderRadius: 22,
      border: `1px solid ${R.hair}`,
      boxShadow: '0 30px 80px rgba(20,24,70,0.10), 0 4px 14px rgba(20,24,70,0.05)',
      ...style,
    }}
  >
    {children}
  </div>
);

const Hair: React.FC<{p: number; width: number; color?: string; style?: React.CSSProperties}> = ({p, width, color = R.hair, style}) => (
  <div style={{height: 2, width: width * p, background: color, ...style}} />
);

/** Scene wrapper: quick fade-out over the last frames (the reference cuts hard, this just softens). */
const SceneBox: React.FC<{children: React.ReactNode; bg?: string}> = ({children, bg}) => {
  const f = useCurrentFrame();
  const n = useSceneFrames();
  const o = interpolate(f, [n - 7, n], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o, background: bg}}>{children}</AbsoluteFill>;
};

// ---------------------------------------------------------------- chrome
const Cross: React.FC<{x: number; y: number}> = ({x, y}) => (
  <div style={{position: 'absolute', left: x - 12, top: y - 12, width: 24, height: 24}}>
    <div style={{position: 'absolute', left: 11, top: 0, width: 2, height: 24, background: '#C6CAD6'}} />
    <div style={{position: 'absolute', left: 0, top: 11, width: 24, height: 2, background: '#C6CAD6'}} />
  </div>
);

type Section = {title?: string};

const Chrome: React.FC<EpisodeProps> = ({episode, timed}) => {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const cur = timed.filter((t) => t.from <= frame).at(-1);
  const secIdx = typeof cur?.scene.section === 'number' ? (cur.scene.section as number) : 0;
  const sec = ((episode.sections as Section[]) ?? [])[secIdx]?.title ?? episode.title;
  const t = frame / FPS;
  const tc = `T+${String(Math.floor(t)).padStart(3, '0')}.${String(Math.floor((t % 1) * 1000)).padStart(3, '0')}s`;
  // the hook's violet slide turns the chrome white
  const onViolet = cur?.index === 0 && frame - cur.from >= (cur.scene.__violetAt as number ?? 1e9);
  const c = onViolet ? 'rgba(255,255,255,0.8)' : R.grey;
  const prog = interpolate(frame, [0, durationInFrames - 1], [0, 1]);
  return (
    <AbsoluteFill>
      <Cross x={63} y={64} />
      <Cross x={1857} y={64} />
      <Cross x={63} y={1016} />
      <Cross x={1857} y={1016} />
      <Mono size={20} color={c} style={{position: 'absolute', left: 92, top: 51}}>{`MODULE ${String(episode.module).padStart(2, '0')} / บทที่ ${episode.number}`}</Mono>
      <Mono size={20} color={c} style={{position: 'absolute', right: 92, top: 51}}>{tc}</Mono>
      <div style={{position: 'absolute', left: 92, top: 994, width: 1736, height: 2, background: onViolet ? 'rgba(255,255,255,0.3)' : R.hair}} />
      <div style={{position: 'absolute', left: 92, top: 993, width: 1736 * prog, height: 3, background: onViolet ? R.white : R.violet}} />
      <Mono size={20} color={c} style={{position: 'absolute', left: 92, top: 1003}}>{`${String(secIdx).padStart(2, '0')} — ${sec}`}</Mono>
      <Mono size={20} color={c} style={{position: 'absolute', right: 92, top: 1003}}>{`${episode.moduleName} · EP ${episode.id.replace(/_/g, '.')}`}</Mono>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scenes (episode 1_1)
type Item = {icon: string; label: string; at?: string; accent?: boolean; note?: string};

/** s00 — the hook: an SMS link, zero seconds of thinking, "ใช้เป็น" ≠ "รู้ดิจิทัล". */
const Hook: React.FC<{scene: Scene}> = () => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const cClick = cue('กดลิงก์');
  const cNo = cue('โดยไม่คิด');
  const cUse = cue('ใช้เป็น');
  const cNe = cue('ไม่ได้แปลว่า');
  const cDig = cue('รู้ดิจิทัล');
  const msg = 'คุณได้รับสิทธิ์พิเศษ! กดรับที่ลิงก์นี้ →';
  const g = graphemes(msg);
  const shown = Math.round(interpolate(f, [8, cClick - 4], [0, g.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const click = p(cClick, 8);
  const press = interpolate(f, [cClick + 6, cClick + 10, cClick + 16], [1, 0.95, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // the pointer travels to the link
  const mv = p(cClick - 10, 18);
  const px = interpolate(mv, [0, 1], [1500, 1180]);
  const py = interpolate(mv, [0, 1], [640, 330]);

  if (f >= cNe) {
    return (
      <AbsoluteFill style={{background: R.violet}}>
        <div style={{position: 'absolute', left: 80, top: 300, display: 'flex', alignItems: 'baseline', gap: 50, color: R.white, fontFamily: DISPLAY, fontWeight: 800, letterSpacing: '-0.05em'}}>
          <Pop start={cNe} from={0.4}>
            <div style={{fontSize: 330, lineHeight: 1}}>≠</div>
          </Pop>
          <Up start={cDig} dur={12}>
            <div style={{fontSize: 250, lineHeight: 1.15}}>รู้ดิจิทัล.</div>
          </Up>
        </div>
      </AbsoluteFill>
    );
  }
  if (f >= cUse) {
    return (
      <SceneBox>
        <div style={{position: 'absolute', right: 110, top: 150, fontFamily: DISPLAY, fontWeight: 800, fontSize: 300, letterSpacing: '-0.05em', color: R.ink, lineHeight: 1.2}}>
          <Up start={cUse} dur={10}>
            ใช้เป็น
          </Up>
        </div>
      </SceneBox>
    );
  }
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center'}}>
        <div
          style={{
            transform: `scale(${press})`,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '24px 36px',
            borderRadius: 999,
            border: `2px solid ${click > 0 ? R.violet : R.hair}`,
            background: click > 0 ? R.violetSoft : '#F6F7FA',
            fontFamily: BODY,
            fontWeight: 500,
            fontSize: 40,
            color: R.ink,
            minWidth: 900,
          }}
        >
          <Icon name="message" size={44} color={R.violet} />
          <span>
            {g.slice(0, shown).join('')}
            <span style={{opacity: f % 20 < 10 && shown < g.length ? 1 : 0}}>|</span>
          </span>
        </div>
      </div>
      {/* pointer */}
      <div style={{position: 'absolute', left: px, top: py, opacity: p(cClick - 12, 8)}}>
        <Icon name="pointer-filled" size={70} color={R.ink} />
      </div>
      {/* the "thinking" row that never happens */}
      <div style={{position: 'absolute', left: 510, top: 450, opacity: p(14)}}>
        <div style={{display: 'flex', gap: 16, alignItems: 'center', fontFamily: BODY, fontSize: 32, color: R.light}}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: '50%',
              border: `3px solid ${R.hair}`,
              borderTopColor: R.grey,
              transform: `rotate(${f * 12}deg)`,
            }}
          />
          {f < cClick ? 'กำลังคิด…' : 'ข้ามการคิด'}
        </div>
        <div style={{marginTop: 30, width: 900, height: 18, borderRadius: 9, background: R.empty}} />
        <div style={{marginTop: 16, width: 700, height: 18, borderRadius: 9, background: R.empty}} />
        <Mono size={20} style={{marginTop: 70}}>เวลาที่ใช้คิดก่อนกด</Mono>
        <div style={{fontFamily: MONO, fontSize: 64, color: f >= cNo ? R.violet : R.ink, marginTop: 6}}>
          {'0.00 s'}
        </div>
      </div>
    </SceneBox>
  );
};

/** s01 — title on a skewed pastel gradient band. */
const Title: React.FC<{episode: EpisodeProps['episode']}> = ({episode}) => {
  const f = useCurrentFrame();
  const p = useP();
  const band = p(0, 22);
  const drift = f * 0.4;
  return (
    <SceneBox>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 230,
          width: 1920,
          height: 620,
          clipPath: `polygon(0 34%, ${100 * band}% 0, ${100 * band}% 66%, 0 100%)`,
          background: [
            `radial-gradient(circle at ${22 + drift * 0.05}% 55%, rgba(170,160,255,0.75) 0, transparent 32%)`,
            `radial-gradient(circle at ${52 - drift * 0.04}% 40%, rgba(255,214,190,0.85) 0, transparent 38%)`,
            `radial-gradient(circle at ${82 + drift * 0.03}% 55%, rgba(255,190,215,0.8) 0, transparent 34%)`,
            'linear-gradient(90deg, #DCE9FF 0%, #EEE6FF 45%, #FFE7DE 100%)',
          ].join(','),
        }}
      />
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: DISPLAY, fontWeight: 800, fontSize: 170, letterSpacing: '-0.05em', color: R.ink, lineHeight: 1.2}}>
          <Up start={6} dur={14}>
            <span>
              ทักษะดิจิทัล<span style={{color: R.violet}}>.</span>
            </span>
          </Up>
        </div>
        <Up start={16}>
          <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 44, color: '#3C4560', marginTop: 10}}>ความหมายและความสำคัญ</div>
        </Up>
        <div style={{display: 'flex', justifyContent: 'center', gap: 60, marginTop: 40, opacity: p(26)}}>
          <Mono size={20}>{`MODULE ${String(episode.module).padStart(2, '0')}`}</Mono>
          <Mono size={20}>{`บทที่ ${episode.number}`}</Mono>
          <Mono size={20}>บทแรกของหลักสูตร</Mono>
        </div>
      </div>
    </SceneBox>
  );
};

/** s02 — four industries, three steps, four questions. */
const Context: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const ctx = scene.context as Item[];
  const flow = scene.flow as Item[];
  const items = scene.items as Item[];
  const cCtx = ctx.map((c) => cue(c.at));
  const cFlow = flow.map((c) => cue(c.at));
  const cQ = cue('บทนี้จะตอบ');
  const cItems = items.map((c) => cue(c.at));

  if (f >= cQ) {
    return (
      <SceneBox>
        <div style={{position: 'absolute', left: X0, top: 140, display: 'flex', alignItems: 'baseline', gap: 26}}>
          <Head text="บทนี้ตอบ" start={cQ} />
          <Pop start={cQ + 6}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, color: R.violet, letterSpacing: '-0.04em'}}>4</div>
          </Pop>
          <Head text="คำถาม" start={cQ + 8} />
        </div>
        <div style={{position: 'absolute', left: X0, top: 340, display: 'flex', gap: 32}}>
          {items.map((it, i) => {
            const on = 0.18 + 0.82 * p(cItems[i], 16);
            const solid = !!it.accent && f >= cItems[i];
            return (
              <div key={i} style={{opacity: on * p(cQ + 4 + i * 3, 12), transform: `translateY(${(1 - on) * 40}px)`}}>
                <Card style={{width: 345, height: 440, padding: 34, boxSizing: 'border-box', position: 'relative', overflow: 'hidden', background: solid ? R.violet : R.white}}>
                  <Mono size={20} color={solid ? 'rgba(255,255,255,0.8)' : R.grey}>{`คำถาม ${String(i + 1).padStart(2, '0')}`}</Mono>
                  <div style={{position: 'absolute', right: 10, top: -40, fontFamily: DISPLAY, fontWeight: 800, fontSize: 300, color: solid ? 'rgba(255,255,255,0.14)' : R.empty}}>?</div>
                  <div style={{marginTop: 70}}>
                    <Tile icon={it.icon} size={130} tone={TONES[i]} />
                  </div>
                  <div style={{marginTop: 40, fontFamily: BODY, fontWeight: 600, fontSize: 46, color: solid ? R.white : R.ink}}>{it.label}</div>
                </Card>
              </div>
            );
          })}
        </div>
      </SceneBox>
    );
  }
  const tones: Tone[] = ['sky', 'lav', 'mint', 'peach'];
  const lineP = p(cFlow[0] - 6, Math.max(20, cFlow[2] - cFlow[0]));
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: X0, top: 140}}>
        <Head text="ดิจิทัลอยู่ในทุกขั้นตอน" start={4} />
      </div>
      <div style={{position: 'absolute', left: X0, top: 300, width: X1 - X0, display: 'flex', justifyContent: 'space-between'}}>
        {ctx.map((c, i) => (
          <Pop key={i} start={cCtx[i]}>
            <Tile icon={c.icon} size={230} tone={tones[i]} />
            <Mono size={22} style={{marginTop: 20}}>{`${String(i + 1).padStart(2, '0')} · ${c.label}`}</Mono>
          </Pop>
        ))}
      </div>
      {/* flow line */}
      <div style={{position: 'absolute', left: X0, top: 760, width: X1 - X0, height: 3, background: R.hair}} />
      <div style={{position: 'absolute', left: X0, top: 759, width: (X1 - X0) * lineP, height: 5, background: R.violet}} />
      <div style={{position: 'absolute', left: X0 - 14 + (X1 - X0) * lineP, top: 747, width: 28, height: 28, borderRadius: '50%', background: R.violet, opacity: lineP > 0 && lineP < 1 ? 1 : 0}} />
      {flow.map((c, i) => {
        const x = X0 + ((X1 - X0) * (i + 0.5)) / 3;
        return (
          <div key={i} style={{position: 'absolute', left: x - 150, top: 700, width: 300, textAlign: 'center'}}>
            <Pop start={cFlow[i]}>
              <div style={{width: 120, height: 120, margin: '0 auto', borderRadius: '50%', background: R.white, border: `3px solid ${R.violet}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={c.icon} size={58} color={R.ink} />
              </div>
              <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 38, color: R.ink, marginTop: 16}}>{c.label}</div>
            </Pop>
          </div>
        );
      })}
    </SceneBox>
  );
};

/** Hand-drawn ring (enso) that draws itself. */
const Enso: React.FC<{cx: number; cy: number; r: number; p: number; color: string; width?: number; rot?: number}> = ({cx, cy, r, p, color, width = 16, rot = -100}) => {
  const len = 2 * Math.PI * r * 0.93;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, opacity: p > 0.01 ? 1 : 0}} width={1920} height={1080}>
      <g transform={`rotate(${rot} ${cx} ${cy})`}>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${len * p} ${2 * Math.PI * r}`} />
        <circle cx={cx} cy={cy} r={r - width * 0.45} fill="none" stroke={color} strokeOpacity={0.35} strokeWidth={width * 0.3} strokeLinecap="round" strokeDasharray={`${len * p * 0.8} ${2 * Math.PI * r}`} />
      </g>
    </svg>
  );
};

/** s03 — three words, dictionary-style, with nested rings. */
const Dictionary: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const rings = scene.rings as Item[];
  const c = rings.map((r) => cue(r.at));
  const cEq = cue('ความรู้ ทักษะ');
  const cNote = cue('วัดเป็นระดับ');
  const eq = scene.equation as {terms: Item[]; result: Item};
  const idx = f >= c[2] ? 2 : f >= c[1] ? 1 : 0;
  const entries = [
    {word: 'ทักษะดิจิทัล', kind: 'คำนาม · ความสามารถ', def: 'ใช้อุปกรณ์ ซอฟต์แวร์ และบริการออนไลน์ ให้งานสำเร็จ', foot: 'เห็นได้จากการลงมือทำ', footAt: 'มองเห็นได้'},
    {word: 'การรู้ดิจิทัล', kind: 'คำนาม · กว้างกว่าทักษะ', def: 'เข้าใจ · มีวิจารณญาณ · ใช้อย่างปลอดภัย', foot: 'ใช้เป็น + คิดเป็น', footAt: 'การใช้อย่างปลอดภัย'},
    {word: 'สมรรถนะดิจิทัล', kind: 'คำนาม · วัดได้', def: '', foot: 'วัดเป็นระดับได้', footAt: 'วัดเป็นระดับ'},
  ];
  const e = entries[idx];
  const s = c[idx];
  const footAt = idx === 2 ? cNote : cue(e.footAt);
  const numerals = ['๑', '๒', '๓'];
  const cx = 1430;
  const cy = 520;
  const radii = [110, 205, 300];
  return (
    <SceneBox>
      {/* faint numeral behind, like the reference's kanji */}
      <div style={{position: 'absolute', left: 980, top: 180, fontFamily: SERIF, fontWeight: 700, fontSize: 900, lineHeight: 1, color: '#EFEDFF', opacity: p(s, 20)}}>
        {numerals[idx]}
      </div>
      {radii.map((r, i) => (
        <Enso key={i} cx={cx} cy={cy} r={r} p={p(c[i] + 2, 28)} color={i === idx ? R.ink : '#C9CCDA'} width={i === idx ? 16 : 10} rot={-100 + i * 40} />
      ))}
      {rings.map((r, i) => (
        <div key={i} style={{position: 'absolute', left: cx - 120, width: 240, top: i === 0 ? cy - 40 : cy - radii[i] + 22, textAlign: 'center', opacity: p(c[i] + 14)}}>
          {i === 0 ? <Icon name={r.icon} size={80} color={idx === 0 ? R.violet : R.light} /> : <Mono size={20} color={i === idx ? R.violet : R.light}>{r.label}</Mono>}
        </div>
      ))}
      <div key={idx} style={{position: 'absolute', left: X0, top: 280, width: 760}}>
        <Up start={s}>
          <Mono size={20}>{`${e.kind}  ·  ${idx + 1} / 3`}</Mono>
        </Up>
        <Up start={s + 3}>
          <div style={{fontFamily: SERIF, fontWeight: 500, fontSize: 112, color: R.ink, lineHeight: 1.25, letterSpacing: '-0.01em'}}>{e.word}</div>
        </Up>
        <div style={{height: 2, background: R.hair, width: 700 * p(s + 8, 20), margin: '18px 0 26px'}} />
        {e.def && (
          <Up start={s + 10}>
            <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 38, color: R.ink, lineHeight: 1.45}}>{e.def}</div>
          </Up>
        )}
        {idx === 2 && (
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 6}}>
            {eq.terms.map((t, i) => (
              <React.Fragment key={i}>
                {i > 0 && <div style={{fontFamily: DISPLAY, fontSize: 48, color: R.light, opacity: p(cEq + i * 8)}}>+</div>}
                <Pop start={cEq + i * 8}>
                  <Tile icon={t.icon} size={110} tone={TONES[i + 1]} />
                  <Mono size={18} style={{marginTop: 10, textAlign: 'center'}}>{t.label}</Mono>
                </Pop>
              </React.Fragment>
            ))}
            <div style={{fontFamily: DISPLAY, fontSize: 48, color: R.violet, opacity: p(cEq + 30)}}>→</div>
            <Pop start={cEq + 30}>
              <Tile icon={eq.result.icon} size={110} solid />
              <Mono size={18} color={R.violet} style={{marginTop: 10, textAlign: 'center'}}>{eq.result.label}</Mono>
            </Pop>
          </div>
        )}
        <Up start={footAt} style={{marginTop: 34}}>
          <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 36, color: R.violet}}>{e.foot}</div>
        </Up>
      </div>
    </SceneBox>
  );
};

/** s04 — five domains: a pill stream that colours in, a stat card on top. */
const Domains: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const c = items.map((it) => cue(it.at));
  const hub = scene.hub as Item;
  const cAI = cue(hub.at);
  const vocab = [
    ['ค้นหา', 'ข้อมูล', 'แหล่งที่มา', 'ประเมิน', 'จัดเก็บ', 'ตาราง', 'สืบค้น', 'ข่าว'],
    ['อีเมล', 'แชท', 'ประชุมออนไลน์', 'แชร์ไฟล์', 'ทีม', 'มารยาท', 'คลาวด์', 'ร่วมกัน'],
    ['วิดีโอ', 'กราฟิก', 'เขียน', 'ตัดต่อ', 'ลิขสิทธิ์', 'โพสต์', 'พอดแคสต์', 'สไลด์'],
    ['รหัสผ่าน', '2FA', 'ฟิชชิง', 'สำรองข้อมูล', 'ความเป็นส่วนตัว', 'อัปเดต', 'มัลแวร์', 'PDPA'],
    ['แก้ปัญหา', 'ตั้งค่า', 'เลือกเครื่องมือ', 'อัตโนมัติ', 'เรียนรู้', 'ซ่อม', 'ปรับปรุง', 'วิเคราะห์'],
  ];
  const dTone: Tone[] = ['sky', 'mint', 'peach', 'pink', 'lav'];
  const active = c.filter((x) => f >= x).length;
  const rows = 14;
  return (
    <SceneBox>
      {Array.from({length: rows}).map((_, r) => {
        const dir = r % 2 ? 1 : -1;
        const shift = -300 + dir * f * 0.9;
        const pills = Array.from({length: 22}).map((__, k) => {
          const d = Math.floor(random(`d${r}-${k}`) * 5);
          const w = vocab[d][Math.floor(random(`w${r}-${k}`) * 8)];
          return {d, w};
        });
        return (
          <div key={r} style={{position: 'absolute', left: shift, top: 96 + r * 64, display: 'flex', gap: 14, whiteSpace: 'nowrap'}}>
            {pills.map((pl, k) => {
              const on = p(c[pl.d] + Math.floor(random(`t${r}-${k}`) * 14), 10);
              const t = PASTEL[dTone[pl.d]];
              return (
                <div
                  key={k}
                  style={{
                    padding: '6px 22px',
                    borderRadius: 999,
                    fontFamily: BODY,
                    fontSize: 24,
                    background: on > 0.5 ? t.bg : R.empty,
                    color: on > 0.5 ? t.fg : '#BFC3CF',
                    opacity: 0.55 + 0.45 * on,
                  }}
                >
                  {pl.w}
                </div>
              );
            })}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 520, top: 290, opacity: p(4), transform: `translateY(${(1 - p(4)) * 30}px)`}}>
        <Card style={{width: 880, padding: '40px 52px', boxSizing: 'border-box', position: 'relative'}}>
          <Mono size={20}>กรอบสมรรถนะดิจิทัลสากล</Mono>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 6}}>
            <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 190, color: R.ink, letterSpacing: '-0.05em', lineHeight: 1.05}}>{active}</div>
            <div style={{fontFamily: BODY, fontSize: 48, color: R.grey}}>ด้าน</div>
          </div>
          <div style={{height: 2, background: R.hair, margin: '18px 0 24px'}} />
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <div style={{display: 'flex', gap: 14}}>
              {items.map((it, i) => (
                <Pop key={i} start={c[i]}>
                  <Tile icon={it.icon} size={76} tone={dTone[i]} radius={18} />
                </Pop>
              ))}
            </div>
            <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 38, color: R.ink}}>{active > 0 ? items[active - 1].label : ''}</div>
          </div>
          {/* + AI everywhere */}
          <div style={{position: 'absolute', right: -40, top: -36, transform: `scale(${p(cAI, 14)}) rotate(${-6 * p(cAI, 14)}deg)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, background: R.violet, color: R.white, borderRadius: 999, padding: '14px 28px', fontFamily: BODY, fontWeight: 600, fontSize: 34, boxShadow: '0 16px 40px rgba(91,80,240,0.35)'}}>
              <Icon name={hub.icon} size={38} color={R.white} />
              AI ในทุกด้าน
            </div>
          </div>
        </Card>
      </div>
    </SceneBox>
  );
};

/** s05 — four levels as a staircase built from cluster squares. */
const Levels: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const dims = scene.dims as Item[];
  const c = items.map((it) => cue(it.at));
  const cd = dims.map((it) => cue(it.at));
  const COLS = 32;
  const ROWS = 10;
  const S = 34;
  const G = 10;
  const gx = 261;
  const gy = 250;
  const shades = ['#E4E0FF', '#C6BFFF', '#958AFF', R.violet];
  const level = c.filter((x) => f >= x).length;
  const arrow = p(cd[0], 40);
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: X0, top: 130, display: 'flex', alignItems: 'baseline', gap: 22}}>
        <Head text="สมรรถนะมี" start={2} size={68} />
        <Pop start={8}>
          <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, color: R.violet, letterSpacing: '-0.04em'}}>4</div>
        </Pop>
        <Head text="ระดับ" start={10} size={68} />
      </div>
      <div style={{position: 'absolute', right: 222, top: 112, textAlign: 'right'}}>
        <Mono size={20}>ระดับ</Mono>
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 96, color: level ? R.violet : R.light, letterSpacing: '-0.04em', lineHeight: 1.05}}>
          {`${level}/4`}
        </div>
      </div>
      {Array.from({length: COLS * ROWS}).map((_, k) => {
        const col = k % COLS;
        const row = Math.floor(k / COLS); // 0 = top
        const band = Math.floor(col / 8);
        const h = Math.round((band + 1) * 2.5);
        const filled = ROWS - row <= h;
        const delay = Math.floor(random(`s${k}`) * 18) + (ROWS - row) * 2;
        const on = filled ? p(c[band] + delay, 8) : 0;
        const dotted = !filled && random(`e${k}`) < 0.35;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: gx + col * (S + G),
              top: gy + row * (S + G),
              width: S,
              height: S,
              borderRadius: 7,
              boxSizing: 'border-box',
              background: on > 0 ? shades[band] : dotted ? 'transparent' : R.empty,
              border: on > 0 ? `1.5px solid ${band === 3 ? R.violet : '#B8B0FF'}` : dotted ? `1.5px dashed ${R.hair}` : 'none',
              transform: `scale(${on > 0 ? 0.6 + 0.4 * on : 1})`,
              opacity: p(0, 20),
            }}
          />
        );
      })}
      {/* the growth arrow across the stairs */}
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        <line x1={gx} y1={gy + ROWS * (S + G) - 60} x2={gx + (COLS * (S + G) - 20) * arrow} y2={gy + ROWS * (S + G) - 60 - (ROWS * (S + G) - 90) * arrow} stroke={R.ink} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 14" opacity={arrow > 0 ? 1 : 0} />
      </svg>
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: gx + i * 8 * (S + G), top: 700, width: 8 * (S + G) - G}}>
          <Up start={c[i] + 4}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <Icon name={it.icon} size={40} color={i === 3 ? R.violet : R.ink} />
              <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 36, color: i === 3 ? R.violet : R.ink}}>{it.label}</div>
            </div>
            <Mono size={18} style={{marginTop: 4}}>{`LV.${i + 1}`}</Mono>
          </Up>
        </div>
      ))}
      <div style={{position: 'absolute', left: gx, top: 840, width: COLS * (S + G) - G, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{opacity: p(cd[0] - 6)}}>
          <Mono size={20} style={{width: 260}}>สิ่งที่แยกแต่ละระดับ</Mono>
        </div>
        {dims.map((d, i) => (
          <Pop key={i} start={cd[i]}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999, background: PASTEL[TONES[i]].bg, fontFamily: BODY, fontWeight: 500, fontSize: 30, color: R.ink}}>
              <Icon name={d.icon} size={32} color={R.ink} />
              {d.label}
            </div>
          </Pop>
        ))}
      </div>
    </SceneBox>
  );
};

/** s06 — buying a system ≠ transformation; system + people = worth it. */
const Equation: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const lhs = scene.lhs as Item[];
  const result = scene.result as Item;
  const items = scene.items as Item[];
  const cSys = cue(lhs[0].at);
  const cWrong = cue('ระบบที่ดี');
  const cPpl = cue(lhs[1].at);
  const cRes = cue(result.at);
  const ci = items.map((it) => cue(it.at));
  if (f < cPpl) {
    const strike = p(cSys + 24, 14);
    return (
      <SceneBox>
        <div style={{position: 'absolute', left: X0, top: 330, display: 'flex', alignItems: 'center', gap: 50}}>
          <Pop start={cSys}>
            <Tile icon={lhs[0].icon} size={230} tone="sky" />
          </Pop>
          <div style={{position: 'relative'}}>
            <Head text="ซื้อระบบใหม่" start={cSys + 4} size={150} />
            <div style={{position: 'absolute', left: -10, top: '55%', height: 14, width: `${104 * strike}%`, background: R.violet, borderRadius: 7}} />
          </div>
        </div>
        <div style={{position: 'absolute', left: X0, top: 650}}>
          <Up start={cSys + 30}>
            <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 56, color: R.violet}}>≠ เปลี่ยนผ่านสู่ดิจิทัล</div>
          </Up>
        </div>
        <div style={{position: 'absolute', right: 222, top: 650, opacity: p(cWrong)}}>
          <Icon name={(scene.wrong as Item).icon} size={110} color={R.light} />
        </div>
      </SceneBox>
    );
  }
  const op = (s: string, at: number, color = R.light) => <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 110, color, opacity: p(at)}}>{s}</div>;
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 46}}>
        <Pop start={cPpl - 4}>
          <Tile icon={lhs[0].icon} size={210} tone="sky" />
          <Mono size={22} style={{marginTop: 16, textAlign: 'center'}}>{lhs[0].label}</Mono>
        </Pop>
        {op('+', cPpl)}
        <Pop start={cPpl + 2}>
          <Tile icon={lhs[1].icon} size={210} solid />
          <Mono size={22} color={R.violet} style={{marginTop: 16, textAlign: 'center'}}>{lhs[1].label}</Mono>
        </Pop>
        {op('=', cRes)}
        <Pop start={cRes + 4}>
          <Tile icon={result.icon} size={210} tone="peach" />
          <Mono size={22} style={{marginTop: 16, textAlign: 'center'}}>{result.label}</Mono>
        </Pop>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 640, display: 'flex', justifyContent: 'center', gap: 28}}>
        {items.map((it, i) => (
          <Pop key={i} start={ci[i]}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '18px 36px', borderRadius: 999, border: `2px solid ${R.hair}`, background: R.white, fontFamily: BODY, fontWeight: 600, fontSize: 40, color: R.ink}}>
              <Icon name="check" size={40} color={R.violet} stroke={2.4} />
              {it.label}
            </div>
          </Pop>
        ))}
      </div>
    </SceneBox>
  );
};

/** s07 / s09 helpers */
type Group = Item & {subs: Item[]};

/** s07 — who it matters to: three columns with hairline rows. */
const Columns: React.FC<{scene: Scene; title: string}> = ({scene, title}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const groups = scene.groups as Group[];
  const cg: number[] = [];
  const cs: number[][] = [];
  for (const g of groups) {
    cg.push(cue(g.at));
    cs.push(g.subs.map((s) => cue(s.at)));
  }
  const cur = cg.filter((x) => f >= x).length - 1;
  const tones: Tone[] = ['lav', 'mint', 'peach'];
  const colW = 440;
  const gap = (X1 - X0 - colW * 3) / 2;
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: X0, top: 130}}>
        <Head text={title} start={2} size={68} />
      </div>
      {groups.map((g, i) => {
        const x = X0 + i * (colW + gap);
        const on = p(cg[i], 18);
        const isCur = i === cur;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 290, width: colW, opacity: 0.25 + 0.75 * on}}>
            <div style={{height: 4, background: isCur ? R.violet : R.hair, width: colW * on}} />
            <Mono size={20} style={{marginTop: 18}}>{`${String(i + 1).padStart(2, '0')}`}</Mono>
            <div style={{display: 'flex', alignItems: 'center', gap: 24, marginTop: 14}}>
              <Tile icon={g.icon} size={130} tone={tones[i]} />
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 56, color: R.ink, letterSpacing: '-0.02em'}}>{g.label}</div>
            </div>
            <div style={{marginTop: 34}}>
              {g.subs.map((s, k) => {
                const sp = p(cs[i][k], 14);
                return (
                  <div key={k} style={{borderTop: `2px solid ${R.hair}`, padding: '28px 0', display: 'flex', alignItems: 'center', gap: 18, opacity: sp, transform: `translateX(${(1 - sp) * -20}px)`}}>
                    <Icon name={s.icon} size={42} color={s.accent ? R.violet : R.ink} />
                    <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 40, color: s.accent ? R.violet : R.ink}}>{s.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </SceneBox>
  );
};

/** s08 — roles as a stepped pyramid (left-aligned bars, notes to the right). */
const Pyramid: React.FC<{scene: Scene}> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const c = items.map((it) => cue(it.at));
  const widths = [1180, 920, 660, 400];
  const tones: Tone[] = ['sky', 'mint', 'lav', 'peach'];
  const H = 128;
  const bottom = 880;
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: X0, top: 130}}>
        <Head text="ทักษะตามระดับตำแหน่ง" start={2} size={68} />
      </div>
      {items.map((it, i) => {
        const top = bottom - (i + 1) * H - i * 14;
        const on = p(c[i], 20);
        const top4 = i === 3;
        return (
          <React.Fragment key={i}>
            <div
              style={{
                position: 'absolute',
                left: X0,
                top,
                height: H,
                width: widths[i] * on,
                borderRadius: 20,
                background: top4 ? R.violet : PASTEL[tones[i]].bg,
                overflow: 'hidden',
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 22, height: H, paddingLeft: 36, whiteSpace: 'nowrap'}}>
                <Icon name={it.icon} size={56} color={top4 ? R.white : R.ink} />
                <div style={{fontFamily: BODY, fontWeight: 600, fontSize: 44, color: top4 ? R.white : R.ink}}>{it.label}</div>
                <Mono size={20} color={top4 ? 'rgba(255,255,255,0.75)' : R.grey} style={{marginLeft: 10}}>{`LV.${i + 1}`}</Mono>
              </div>
            </div>
            <div style={{position: 'absolute', left: X0 + widths[i] + 36, top: top + H / 2 - 26}}>
              <Up start={c[i] + 12}>
                <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 38, color: top4 ? R.violet : R.ink}}>{it.note}</div>
              </Up>
            </div>
          </React.Fragment>
        );
      })}
    </SceneBox>
  );
};

/** Short glitch: RGB-free slice jitter used on hard switches. */
const Glitch: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const f = useCurrentFrame();
  const d = f - at;
  if (d < 0 || d > 7) return <>{children}</>;
  const slices = 6;
  return (
    <div style={{position: 'relative'}}>
      <div style={{visibility: 'hidden'}}>{children}</div>
      {Array.from({length: slices}).map((_, k) => (
        <div
          key={k}
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: `inset(${(k * 100) / slices}% 0 ${100 - ((k + 1) * 100) / slices}% 0)`,
            transform: `translateX(${(random(`g${at}-${d}-${k}`) - 0.5) * 60}px)`,
          }}
        >
          {children}
        </div>
      ))}
    </div>
  );
};

/** s09 — three mindsets as big kinetic statements. */
const Mindsets: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const groups = scene.groups as Group[];
  const cg: number[] = [];
  const cs: number[][] = [];
  for (const g of groups) {
    cg.push(cue(g.at));
    cs.push(g.subs.map((s) => cue(s.at)));
  }
  const cIntro = 0;
  const i = Math.max(0, cg.filter((x) => f >= x).length - 1);
  const intro = f < cg[0];
  const g = groups[i];
  const lines: [string, string][] = [
    ['คนเป็นหลัก.', 'AI ช่วย — คนตรวจ'],
    ['คิดเชิงวิพากษ์.', 'ใครเผยแพร่? หลักฐาน?'],
    ['เรียนรู้ต่อเนื่อง.', 'ทุกสัปดาห์'],
  ];
  return (
    <SceneBox>
      {intro ? (
        <div style={{position: 'absolute', left: X0, top: 330}}>
          <Head text="สามกรอบคิด" start={cIntro + 2} size={140} />
          <Up start={cIntro + 14}>
            <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 46, color: R.grey, marginTop: 10}}>ที่กำกับการใช้ทักษะทุกด้าน</div>
          </Up>
        </div>
      ) : (
        <>
          <div style={{position: 'absolute', right: 140, top: 170, opacity: 0.9 * p(cg[i], 20)}}>
            <Icon name={g.icon} size={620} color="#EFEDFF" stroke={1.2} />
          </div>
          <div style={{position: 'absolute', left: X0, top: 230}}>
            <Mono size={20}>{`กรอบคิด ${String(i + 1).padStart(2, '0')} / 03`}</Mono>
          </div>
          <div style={{position: 'absolute', left: X0, top: 320}}>
            <Glitch at={cg[i]}>
              <Head key={i} text={lines[i][0]} start={cg[i]} size={124} step={4} />
            </Glitch>
            <div style={{marginTop: 30}}>
              <Head key={`b${i}`} text={lines[i][1]} start={cs[i][0]} size={84} color={R.violet} step={4} />
            </div>
            <div style={{display: 'flex', gap: 22, marginTop: 56}}>
              {g.subs.map((s, k) => (
                <Pop key={`${i}-${k}`} start={cs[i][k]}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px', borderRadius: 999, background: s.accent ? R.violetSoft : R.empty, fontFamily: BODY, fontWeight: 500, fontSize: 30, color: s.accent ? R.violet : R.ink}}>
                    <Icon name={s.icon} size={32} color={s.accent ? R.violet : R.ink} />
                    {s.label}
                  </div>
                </Pop>
              ))}
            </div>
          </div>
        </>
      )}
    </SceneBox>
  );
};

/** s10 — recap as a receipt. */
const Receipt: React.FC<{scene: Scene}> = ({scene}) => {
  const cue = useCue();
  const p = useP();
  const rows = scene.rows as {icons: string[]; label: string; at: string}[];
  const c = rows.map((r) => cue(r.at));
  const data = [
    ['ทักษะ', 'ใช้เป็น'],
    ['รู้ดิจิทัล', 'มีวิจารณญาณ'],
    ['สมรรถนะ', '5 ด้าน · 4 ระดับ'],
    ['สำคัญต่อ', 'เรา · องค์กร · สังคม'],
  ];
  const n = useSceneFrames();
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: 460, top: 190, width: 1000}}>
        <Mono size={20}>สรุปบทที่ 01</Mono>
        <div style={{height: 2, background: R.ink, width: 1000 * p(2, 20), marginTop: 18}} />
        {rows.map((r, i) => (
          <div key={i} style={{opacity: p(c[i], 12)}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '30px 0'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
                {r.icons.map((ic) => (
                  <Icon key={ic} name={ic} size={36} color={R.grey} />
                ))}
                <Mono size={22}>{data[i][0]}</Mono>
              </div>
              <div style={{fontFamily: DISPLAY, fontWeight: 700, fontSize: 52, letterSpacing: '-0.02em', color: i === 3 ? R.violet : R.ink}}>
                <Up start={c[i] + 3}>{data[i][1]}</Up>
              </div>
            </div>
            <Hair p={p(c[i] + 4, 20)} width={1000} />
          </div>
        ))}
        <div style={{marginTop: 50, textAlign: 'center', fontFamily: BODY, fontSize: 32, color: R.grey, opacity: p(n - 70, 20)}}>
          ใช้เป็น ≠ รู้ดิจิทัล — ตอนนี้เรารู้ความต่างแล้ว
        </div>
      </div>
    </SceneBox>
  );
};

/** s11 — outro: the wordmark and what's next. */
const Outro: React.FC<{episode: EpisodeProps['episode']; scene: Scene}> = ({episode, scene}) => {
  const cue = useCue();
  const p = useP();
  const cNext = cue('แนวโน้ม');
  return (
    <SceneBox>
      <div style={{position: 'absolute', left: 0, right: 0, top: 400, textAlign: 'center'}}>
        <div style={{display: 'inline-block', fontFamily: DISPLAY, fontWeight: 800, fontSize: 84, letterSpacing: '-0.04em', color: R.ink, lineHeight: 1.2}}>
          <Up start={2}>
            <span>
              ทักษะดิจิทัล<span style={{color: R.violet}}>.</span>
            </span>
          </Up>
        </div>
        <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 22, marginTop: 50, opacity: p(cNext - 10, 16)}}>
          <Mono size={22} color={R.violet}>บทต่อไป →</Mono>
          <Icon name={(scene.icon as string) ?? 'arrow-right'} size={40} color={R.ink} />
          <div style={{fontFamily: BODY, fontWeight: 500, fontSize: 38, color: R.ink}}>{episode.next}</div>
        </div>
      </div>
    </SceneBox>
  );
};

const RefScene: React.FC<{scene: Scene; index: number; episode: EpisodeProps['episode']}> = ({scene, index, episode}) => {
  switch (index) {
    case 0:
      return <Hook scene={scene} />;
    case 1:
      return <Title episode={episode} />;
    case 2:
      return <Context scene={scene} />;
    case 3:
      return <Dictionary scene={scene} />;
    case 4:
      return <Domains scene={scene} />;
    case 5:
      return <Levels scene={scene} />;
    case 6:
      return <Equation scene={scene} />;
    case 7:
      return <Columns scene={scene} title="สำคัญต่อใคร" />;
    case 8:
      return <Pyramid scene={scene} />;
    case 9:
      return <Mindsets scene={scene} />;
    case 10:
      return <Receipt scene={scene} />;
    default:
      return <Outro episode={episode} scene={scene} />;
  }
};

/** Frame (local) at which the hook switches to violet — the chrome needs it. */
const violetAt = (t: EpisodeProps['timed'][number]) => {
  const idx = t.alignment.text.indexOf('ไม่ได้แปลว่า');
  return idx < 0 ? 1e9 : Math.round((t.alignment.starts[idx] + LEAD - 0.15) * FPS);
};

export const RefEpisode: React.FC<EpisodeProps> = (props) => {
  const {episode} = props;
  const timed = props.timed.map((t) => (t.index === 0 ? {...t, scene: {...t.scene, __violetAt: violetAt(t)}} : t));
  return (
    <AbsoluteFill style={{background: R.paper, fontFamily: BODY}}>
      {timed.map((t) => (
        <Sequence key={t.index} from={t.from} durationInFrames={t.frames} name={`${t.index} ${t.scene.type}`}>
          <SceneCtx.Provider value={{alignment: t.alignment, frames: t.frames}}>
            <RefScene scene={t.scene} index={t.index} episode={episode} />
          </SceneCtx.Provider>
          <Sequence from={Math.round(LEAD * FPS)} layout="none">
            <Audio src={staticFile(`audio/${episode.id}/s${String(t.index).padStart(2, '0')}.mp3`)} />
          </Sequence>
        </Sequence>
      ))}
      <Music src={episode.music ?? 'music/bed-01.mp3'} />
      <Chrome episode={episode} timed={timed} />
    </AbsoluteFill>
  );
};
