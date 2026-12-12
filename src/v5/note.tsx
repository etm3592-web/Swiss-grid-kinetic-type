/**
 * "Note" look (2026-12-12): warm explainer style from the user's second reference video,
 * re-laid out for 16:9. Cream paper (one dark chapter), segmented chapter progress on top,
 * a kicker pill, two-line headline with a yellow highlighter on line two, white cards,
 * icon boxes joined by dashed lines, bar charts in beige / teal / coral, numbered checklists,
 * tilted yellow stickers. Narration is the episode's existing ElevenLabs track.
 */
import '@fontsource/anuphan/400.css';
import '@fontsource/anuphan/500.css';
import '@fontsource/anuphan/600.css';
import '@fontsource/anuphan/700.css';
import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FPS, LEAD} from '../theme';
import {SceneCtx, useCue, useSceneFrames} from '../timing';
import type {EpisodeProps, Scene} from '../types';
import {Icon} from '../v3/pictures';
import {Music} from '../Episode';

// ---------------------------------------------------------------- tokens
const N = {
  cream: '#F5F1E8',
  cream2: '#EEE8DB',
  ink: '#1D1D1F',
  sub: '#6E6A62',
  faint: '#A9A296',
  line: '#E6DFD1',
  dash: '#C8BEAC',
  yellow: '#FFD23F',
  yellowSoft: '#FFF1BF',
  teal: '#2F7F74',
  tealSoft: '#CDE9E2',
  coral: '#E2785C',
  coralSoft: '#F9DCD2',
  beige: '#D8CDB9',
  red: '#D9483B',
  white: '#FFFFFF',
  dark: '#1B1C20',
  darkCard: '#25262B',
  darkLine: '#3A3B41',
};
const FONT = '"Anuphan", "Prompt", sans-serif';
const MONO = '"IBM Plex Mono", "Anuphan", monospace';
const LX = 110; // left column
const RX = 780; // content panel
const RW = 1030;

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const useP = () => {
  const f = useCurrentFrame();
  return (start: number, dur = 14) =>
    interpolate(f, [start, start + dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
};
/** Springy 0→1 (slight overshoot) for stickers and pops. */
const useSpring = () => {
  const f = useCurrentFrame();
  return (start: number) => spring({frame: f - start, fps: FPS, config: {damping: 11, stiffness: 160, mass: 0.7}});
};

type Item = {icon: string; label: string; at?: string; accent?: boolean; note?: string};
type Group = Item & {subs: Item[]};
type Ep = EpisodeProps['episode'];

// ---------------------------------------------------------------- primitives
const Up: React.FC<{start: number; children: React.ReactNode; style?: React.CSSProperties}> = ({start, children, style}) => {
  const p = useP()(start, 14);
  return (
    <div style={{overflow: 'hidden', padding: '0.2em 0 0.12em', margin: '-0.2em 0 -0.12em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 105}%)`, visibility: p === 0 ? 'hidden' : 'visible'}}>{children}</div>
    </div>
  );
};

const Fade: React.FC<{start: number; children: React.ReactNode; style?: React.CSSProperties; y?: number}> = ({start, children, style, y = 24}) => {
  const p = useP()(start, 14);
  return <div style={{opacity: p, transform: `translateY(${(1 - p) * y}px)`, ...style}}>{children}</div>;
};

const Pop: React.FC<{start: number; children: React.ReactNode; style?: React.CSSProperties}> = ({start, children, style}) => {
  const s = useSpring()(start);
  return <div style={{transform: `scale(${0.5 + 0.5 * s})`, opacity: Math.min(1, s * 1.4), ...style}}>{children}</div>;
};

/** Headline: line one plain, line two with a yellow highlighter sweep. */
const Headline: React.FC<{l1: string; l2?: string; start?: number; size?: number; dark?: boolean; center?: boolean}> = ({
  l1,
  l2,
  start = 0,
  size = 74,
  dark,
  center,
}) => {
  const p = useP();
  const hl = p(start + 12, 18);
  const color = dark ? N.white : N.ink;
  return (
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.18, color, letterSpacing: '-0.01em', textAlign: center ? 'center' : 'left'}}>
      <Up start={start}>{l1}</Up>
      {l2 && (
        <Up start={start + 5}>
          <span style={{position: 'relative', display: 'inline-block'}}>
            <span
              style={{
                position: 'absolute',
                left: -8,
                right: -8,
                bottom: '0.06em',
                height: '0.46em',
                background: N.yellow,
                transform: `scaleX(${hl}) skewX(-6deg)`,
                transformOrigin: 'left center',
                borderRadius: 4,
              }}
            />
            <span style={{position: 'relative'}}>{l2}</span>
          </span>
        </Up>
      )}
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode; style?: React.CSSProperties; dark?: boolean}> = ({children, style, dark}) => (
  <div
    style={{
      background: dark ? N.darkCard : N.white,
      borderRadius: 20,
      border: `1.5px solid ${dark ? N.darkLine : N.line}`,
      boxShadow: dark ? '0 20px 50px rgba(0,0,0,0.35)' : '0 14px 40px rgba(90,70,30,0.09), 0 2px 6px rgba(90,70,30,0.05)',
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

const IconBox: React.FC<{icon: string; size?: number; bg?: string; color?: string; border?: string}> = ({icon, size = 64, bg = N.white, color = N.ink, border = N.line}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: bg,
      border: `1.5px solid ${border}`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxSizing: 'border-box',
    }}
  >
    <Icon name={icon} size={size * 0.52} color={color} stroke={1.8} />
  </div>
);

/** Round "hub" with a yellow ring, like the reference's brain badge. */
const Ring: React.FC<{icon: string; label?: string; size?: number; ring?: number}> = ({icon, label, size = 170, ring = 1}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      background: N.white,
      border: `${6 * ring}px solid ${N.yellow}`,
      boxShadow: `0 0 0 ${10 * ring}px ${N.yellowSoft}, 0 14px 40px rgba(90,70,30,0.12)`,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxSizing: 'border-box',
    }}
  >
    <Icon name={icon} size={size * 0.38} color={N.coral} stroke={1.8} />
    {label && <div style={{fontFamily: FONT, fontWeight: 600, fontSize: size * 0.13, color: N.ink, marginTop: 4}}>{label}</div>}
  </div>
);

const Num: React.FC<{n: number; size?: number}> = ({n, size = 40}) => (
  <div style={{width: size, height: size, borderRadius: 8, background: N.ink, color: N.white, fontFamily: FONT, fontWeight: 700, fontSize: size * 0.55, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
    {n}
  </div>
);

const Check: React.FC<{start: number; size?: number}> = ({start, size = 40}) => {
  const s = useSpring()(start);
  return (
    <div style={{width: size, height: size, borderRadius: '50%', background: s > 0.05 ? N.teal : N.line, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * s})`, flexShrink: 0}}>
      <Icon name="check" size={size * 0.62} color={N.white} stroke={3} />
    </div>
  );
};

/** Tilted yellow sticker slapped on at `start`. */
const Sticker: React.FC<{start: number; children: React.ReactNode; rot?: number; style?: React.CSSProperties; tone?: 'yellow' | 'red' | 'teal'}> = ({
  start,
  children,
  rot = -6,
  style,
  tone = 'yellow',
}) => {
  const s = useSpring()(start);
  const bg = tone === 'yellow' ? N.yellow : tone === 'red' ? N.red : N.teal;
  const fg = tone === 'yellow' ? N.ink : N.white;
  return (
    <div
      style={{
        position: 'absolute',
        transform: `rotate(${rot}deg) scale(${1.6 - 0.6 * s})`,
        opacity: Math.min(1, s * 2),
        background: bg,
        color: fg,
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: 34,
        padding: '10px 26px',
        borderRadius: 12,
        boxShadow: '0 10px 24px rgba(0,0,0,0.16)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Tag pill: soft colour, small. */
const Tag: React.FC<{children: React.ReactNode; bg?: string; color?: string; size?: number}> = ({children, bg = N.tealSoft, color = N.teal, size = 24}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 6, background: bg, color, borderRadius: 999, padding: '4px 16px', fontFamily: FONT, fontWeight: 600, fontSize: size, whiteSpace: 'nowrap'}}>
    {children}
  </div>
);

const Dashed: React.FC<{x1: number; y1: number; x2: number; y2: number; p: number; color?: string}> = ({x1, y1, x2, y2, p, color = N.dash}) => (
  <line x1={x1} y1={y1} x2={x1 + (x2 - x1) * p} y2={y1 + (y2 - y1) * p} stroke={color} strokeWidth={3} strokeDasharray="8 9" strokeLinecap="round" opacity={p > 0.01 ? 1 : 0} />
);

/** Scene frame: kicker row + left headline; content goes in children (absolute). */
const Page: React.FC<{kicker: string; l1: string; l2?: string; dark?: boolean; children?: React.ReactNode; hStart?: number; size?: number}> = ({
  kicker,
  l1,
  l2,
  dark,
  children,
  hStart = 0,
  size,
}) => {
  const f = useCurrentFrame();
  const n = useSceneFrames();
  const o = interpolate(f, [n - 6, n], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: LX, top: 92}}>
        <Fade start={0} y={8}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 18px', borderRadius: 999, background: dark ? N.darkCard : N.white, border: `1.5px solid ${dark ? N.darkLine : N.line}`, fontFamily: FONT, fontWeight: 600, fontSize: 24, color: dark ? N.white : N.ink}}>
            <span style={{color: N.yellow, fontSize: 26}}>✦</span>
            {kicker}
          </div>
        </Fade>
      </div>
      <div style={{position: 'absolute', left: LX, top: 170, width: RX - LX - 50}}>
        <Headline l1={l1} l2={l2} start={hStart + 3} dark={dark} size={size} />
      </div>
      {children}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- chrome
type Section = {title?: string};
const Chrome: React.FC<EpisodeProps & {darkScenes: number[]}> = ({episode, timed, darkScenes}) => {
  const frame = useCurrentFrame();
  const secs = ((episode.sections as Section[]) ?? []).length || 1;
  const cur = timed.filter((t) => t.from <= frame).at(-1);
  const dark = cur ? darkScenes.includes(cur.index) : false;
  // fill per section
  const range = Array.from({length: secs}).map((_, s) => {
    const ts = timed.filter((t) => (t.scene.section ?? 0) === s);
    if (!ts.length) return [0, 0];
    return [ts[0].from, ts.at(-1)!.from + ts.at(-1)!.frames];
  });
  const segW = (1920 - LX * 2 - (secs - 1) * 12) / secs;
  return (
    <AbsoluteFill>
      {range.map(([a, b], i) => {
        const fill = b > a ? interpolate(frame, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: LX + i * (segW + 12), top: 52, width: segW, height: 8, borderRadius: 4, background: dark ? N.darkLine : N.beige, overflow: 'hidden'}}>
            <div style={{width: `${fill * 100}%`, height: '100%', background: N.yellow}} />
          </div>
        );
      })}
      <div style={{position: 'absolute', right: LX, top: 98, fontFamily: FONT, fontWeight: 600, fontSize: 22, color: dark ? '#8E8C88' : N.faint}}>
        {`${episode.moduleName} · EP ${episode.id.replace(/_/g, '.')}`}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- scenes (episode 1_1)
/** s00 — "ใช้เป็น = รู้ดิจิทัล?" with a phone, an SMS link and a "ไม่คิด!" sticker. */
const Hook: React.FC<{scene: Scene}> = () => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const cPhone = cue('คนที่ใช้มือถือ');
  const cSms = cue('เอสเอ็มเอส');
  const cClick = cue('กดลิงก์');
  const cNo = cue('โดยไม่คิด');
  const cNe = cue('ไม่ได้แปลว่า');
  const tap = interpolate(f, [cNo - 4, cNo, cNo + 6], [1, 0.9, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <Page kicker="ทักษะดิจิทัล · เข้าใจในบทเดียว" l1="ใช้เป็น" l2="= รู้ดิจิทัล?" size={104}>
      <div style={{position: 'absolute', left: LX + 470, top: 150}}>
        <Pop start={14}>
          <div style={{width: 84, height: 84, borderRadius: '50%', background: N.ink, color: N.white, fontFamily: FONT, fontWeight: 700, fontSize: 58, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>?</div>
        </Pop>
      </div>
      <div style={{position: 'absolute', left: LX, top: 500, width: 600}}>
        <Fade start={20}>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 38, color: N.teal, lineHeight: 1.4}}>คนที่ใช้มือถือคล่องที่สุด อาจกดลิงก์โดยไม่คิด</div>
        </Fade>
      </div>
      {/* phone card */}
      <div style={{position: 'absolute', left: 1000, top: 170}}>
        <Fade start={cPhone}>
          <Card style={{width: 520, height: 760, padding: 30, borderRadius: 48, border: `10px solid ${N.ink}`, background: N.cream}}>
            <div style={{width: 140, height: 10, borderRadius: 5, background: N.ink, margin: '0 auto 40px', opacity: 0.85}} />
            <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: p(cSms)}}>
              <IconBox icon="message" size={58} bg={N.yellowSoft} border={N.yellow} />
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, color: N.sub}}>SMS · เมื่อสักครู่</div>
            </div>
            <div style={{marginTop: 20, opacity: p(cSms + 4), transform: `translateY(${(1 - p(cSms + 4)) * 20}px)`}}>
              <Card style={{padding: '22px 26px', borderRadius: 22}}>
                <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 32, color: N.ink, lineHeight: 1.4}}>ยินดีด้วย! คุณได้รับสิทธิ์พิเศษ กดรับได้ที่ลิงก์</div>
                <div style={{fontFamily: MONO, fontSize: 26, color: '#2F6FD6', textDecoration: 'underline', marginTop: 10, transform: `scale(${tap})`, transformOrigin: 'left center'}}>bit.ly/xxxx</div>
              </Card>
            </div>
            <div style={{position: 'relative', left: 230, top: -10, opacity: p(cClick), transform: `translate(${(1 - p(cClick, 20)) * 120}px, ${(1 - p(cClick, 20)) * 160}px) scale(${tap})`}}>
              <Icon name="hand-finger" size={110} color={N.ink} stroke={1.6} />
            </div>
          </Card>
        </Fade>
        <Sticker start={cNo} rot={-8} style={{left: -80, top: 560, fontSize: 44}} tone="red">
          ไม่คิด!
        </Sticker>
        <Sticker start={cNe} rot={6} style={{left: 250, top: 40, fontSize: 46}}>
          ใช้เป็น ≠ รู้ดิจิทัล
        </Sticker>
      </div>
    </Page>
  );
};

/** s01 — title card. */
const Title: React.FC<{scene: Scene; episode: Ep}> = ({scene}) => {
  const icons = (scene.icons as string[]) ?? [];
  const f = useCurrentFrame();
  const n = useSceneFrames();
  const o = interpolate(f, [n - 6, n], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <Fade start={0} y={8}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '8px 22px', borderRadius: 999, background: N.white, border: `1.5px solid ${N.line}`, fontFamily: FONT, fontWeight: 600, fontSize: 26}}>
            <span style={{color: N.yellow}}>✦</span>บทที่ 01 · บทแรกของหลักสูตร
          </div>
        </Fade>
        <div style={{marginTop: 30, position: 'relative'}}>
          <Headline l1="ทักษะดิจิทัล" l2="ความหมาย & ความสำคัญ" start={3} size={118} center />
        </div>
        <Fade start={22}>
          <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 40, color: N.teal, marginTop: 24}}>หลักสูตรพื้นฐานทักษะดิจิทัล</div>
        </Fade>
        <div style={{display: 'flex', gap: 18, marginTop: 50}}>
          {icons.map((ic, i) => (
            <Pop key={ic} start={20 + i * 3}>
              <IconBox icon={ic} size={76} />
            </Pop>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** s02 — industries, workflow, then the four questions. */
const Context: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const ctx = scene.context as Item[];
  const flow = scene.flow as Item[];
  const items = scene.items as Item[];
  const cc = ctx.map((c) => cue(c.at));
  const cf = flow.map((c) => cue(c.at));
  const cQ = cue('บทนี้จะตอบ');
  const ci = items.map((c) => cue(c.at));
  if (f >= cQ) {
    return (
      <Page kicker="เป้าหมายของบทนี้" l1="บทนี้ตอบ" l2="4 คำถาม" hStart={cQ}>
        <div style={{position: 'absolute', left: RX, top: 190}}>
          <Fade start={cQ + 4}>
            <Card style={{width: RW, padding: '26px 34px'}}>
              {items.map((it, i) => {
                const on = f >= ci[i];
                return (
                  <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '26px 0', borderTop: i ? `1.5px solid ${N.line}` : 'none', opacity: on ? 1 : 0.35}}>
                    <Num n={i + 1} size={48} />
                    <IconBox icon={it.icon} size={70} bg={on ? (it.accent ? N.yellowSoft : N.cream) : N.white} />
                    <div style={{flex: 1, fontFamily: FONT, fontWeight: 600, fontSize: 44, color: N.ink}}>{['หมายถึงอะไร?', 'ประกอบด้วยอะไร?', 'วัดเป็นระดับยังไง?', 'ทำไมจึงสำคัญ?'][i]}</div>
                    <Tag bg={on ? N.tealSoft : N.cream2} color={on ? N.teal : N.faint}>{it.label}</Tag>
                    <Check start={ci[i] + 6} size={46} />
                  </div>
                );
              })}
            </Card>
          </Fade>
        </div>
      </Page>
    );
  }
  const colW = (RW - 3 * 20) / 4;
  return (
    <Page kicker="ทำไมต้องรู้" l1="ดิจิทัลอยู่ใน" l2="ทุกขั้นตอน">
      <div style={{position: 'absolute', left: RX, top: 190, display: 'flex', gap: 20}}>
        {ctx.map((c, i) => (
          <Pop key={i} start={cc[i]}>
            <Card style={{width: colW, height: 260, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18}}>
              <Icon name={c.icon} size={92} color={[N.coral, N.teal, '#4A6FD8', N.ink][i]} stroke={1.6} />
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 38, color: N.ink}}>{c.label}</div>
            </Card>
          </Pop>
        ))}
      </div>
      <div style={{position: 'absolute', left: RX, top: 500}}>
        <Fade start={cf[0] - 6}>
          <Card style={{width: RW, height: 330, position: 'relative'}}>
            <div style={{position: 'absolute', left: 34, top: 24, fontFamily: FONT, fontWeight: 600, fontSize: 26, color: N.sub}}>ขั้นตอนงาน</div>
            <svg style={{position: 'absolute', left: 0, top: 0}} width={RW} height={330}>
              <Dashed x1={210} y1={170} x2={515} y2={170} p={p(cf[1] - 8, 12)} />
              <Dashed x1={515} y1={170} x2={820} y2={170} p={p(cf[2] - 8, 12)} />
            </svg>
            {flow.map((c, i) => (
              <div key={i} style={{position: 'absolute', left: 210 + i * 305 - 110, top: 90, width: 220, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
                <Pop start={cf[i]}>
                  <IconBox icon={c.icon} size={120} bg={i === 1 ? N.yellowSoft : N.white} border={i === 1 ? N.yellow : N.line} />
                </Pop>
                <Fade start={cf[i] + 4}>
                  <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 34, color: N.ink, marginTop: 14}}>{c.label}</div>
                </Fade>
              </div>
            ))}
          </Card>
        </Fade>
      </div>
    </Page>
  );
};

/** s03 — three terms as dictionary cards, then the competency equation. */
const Terms: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const rings = scene.rings as Item[];
  const c = rings.map((r) => cue(r.at));
  const cEq = cue('ความรู้ ทักษะ');
  const cNote = cue('วัดเป็นระดับ');
  const eq = scene.equation as {terms: Item[]; result: Item};
  const cur = c.filter((x) => f >= x).length - 1;
  const defs = [
    {word: 'ทักษะดิจิทัล', tag: 'ใช้เป็น', def: 'ใช้อุปกรณ์ ซอฟต์แวร์ บริการออนไลน์ ให้งานสำเร็จ'},
    {word: 'การรู้ดิจิทัล', tag: 'กว้างกว่า', def: 'เข้าใจ · มีวิจารณญาณ · ใช้อย่างปลอดภัย'},
    {word: 'สมรรถนะดิจิทัล', tag: 'วัดได้', def: 'ความรู้ + ทักษะ + เจตคติ → พฤติกรรมในงานจริง'},
  ];
  return (
    <Page kicker="หัวข้อ 1.1 · นิยาม" l1="สามคำ" l2="ที่มักใช้ปนกัน">
      <div style={{position: 'absolute', left: LX, top: 470, width: 580}}>
        <Fade start={cEq}>
          <Card style={{padding: '24px 26px'}}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24, color: N.sub, marginBottom: 16}}>สมรรถนะ =</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              {eq.terms.map((t, i) => (
                <React.Fragment key={i}>
                  {i > 0 && <div style={{fontFamily: FONT, fontSize: 34, color: N.faint}}>+</div>}
                  <Pop start={cEq + i * 7} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                    <IconBox icon={t.icon} size={84} bg={[N.cream, N.tealSoft, N.coralSoft][i]} />
                    <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24}}>{t.label}</div>
                  </Pop>
                </React.Fragment>
              ))}
              <div style={{fontFamily: FONT, fontSize: 34, color: N.teal}}>→</div>
              <Pop start={cEq + 26} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
                <IconBox icon={eq.result.icon} size={84} bg={N.yellow} border={N.yellow} />
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24}}>{eq.result.label}</div>
              </Pop>
            </div>
          </Card>
        </Fade>
      </div>
      <div style={{position: 'absolute', left: RX, top: 180, width: RW}}>
        {defs.map((d, i) => {
          const on = i === cur;
          return (
            <Fade key={i} start={c[i]} style={{marginBottom: 26}}>
              <Card style={{padding: '26px 34px', border: `${on ? 4 : 1.5}px solid ${on ? N.yellow : N.line}`, position: 'relative'}}>
                <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 50, color: N.ink}}>{d.word}</div>
                  <div style={{fontFamily: MONO, fontSize: 24, color: N.faint}}>/ คำนาม /</div>
                  <div style={{flex: 1}} />
                  <IconBox icon={rings[i].icon} size={64} bg={on ? N.yellowSoft : N.cream} border={on ? N.yellow : N.line} />
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
                  <span style={{background: N.yellow, padding: '0 10px', borderRadius: 6, fontFamily: FONT, fontWeight: 700, fontSize: 30}}>{d.tag}</span>
                  <span style={{fontFamily: FONT, fontWeight: 500, fontSize: 30, color: N.sub}}>{d.def}</span>
                </div>
              </Card>
            </Fade>
          );
        })}
        <Sticker start={cNote} rot={-5} style={{right: 20, top: 620}} tone="teal">
          วัดเป็นระดับได้ ✓
        </Sticker>
      </div>
    </Page>
  );
};

/** s04 — five domains around a hub, dashed spokes, "+AI" sticker. */
const Domains: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const c = items.map((it) => cue(it.at));
  const hub = scene.hub as Item;
  const cAI = cue(hub.at);
  const cx = RX + RW / 2;
  const cy = 570;
  const r = 330;
  const pts = items.map((_, i) => {
    const a = (-90 + i * 72) * (Math.PI / 180);
    return [cx + Math.cos(a) * r * 1.15, cy + Math.sin(a) * r * 0.95];
  });
  const count = c.filter((x) => f >= x).length;
  return (
    <Page kicker="หัวข้อ 1.2 · องค์ประกอบ" l1={`${count || 5} ด้าน`} l2="ของสมรรถนะดิจิทัล">
      <div style={{position: 'absolute', left: LX, top: 470, width: 560, fontFamily: FONT, fontWeight: 600, fontSize: 34, color: N.teal, lineHeight: 1.5, opacity: p(10)}}>
        ตามกรอบสมรรถนะดิจิทัลสากล
      </div>
      <svg style={{position: 'absolute', left: 0, top: 0}} width={1920} height={1080}>
        {pts.map(([x, y], i) => (
          <Dashed key={i} x1={cx} y1={cy} x2={x} y2={y} p={p(c[i] - 6, 12)} color={f >= cAI ? '#B9A6FF' : N.dash} />
        ))}
      </svg>
      <div style={{position: 'absolute', left: cx - 95, top: cy - 95}}>
        <Pop start={4}>
          <Ring icon="user-star" label="คนทำงาน" size={190} />
        </Pop>
      </div>
      {items.map((it, i) => (
        <div key={i} style={{position: 'absolute', left: pts[i][0] - 110, top: pts[i][1] - 60, width: 220, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Pop start={c[i]}>
            <div style={{position: 'relative'}}>
              <IconBox icon={it.icon} size={96} bg={[N.cream, N.tealSoft, N.coralSoft, N.yellowSoft, N.white][i]} />
              <div style={{position: 'absolute', left: -14, top: -14}}>
                <Num n={i + 1} size={34} />
              </div>
              <div style={{position: 'absolute', right: -16, top: -16, transform: `scale(${p(cAI + i * 3, 10)})`}}>
                <div style={{width: 38, height: 38, borderRadius: '50%', background: '#7C5CFF', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Icon name="sparkles" size={24} color={N.white} />
                </div>
              </div>
            </div>
          </Pop>
          <Fade start={c[i] + 3}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 32, color: N.ink, marginTop: 10, background: N.cream, padding: '0 8px', borderRadius: 6}}>{it.label}</div>
          </Fade>
        </div>
      ))}
      <Sticker start={cAI} rot={-6} style={{left: LX, top: 600}}>
        + AI แทรกอยู่ทุกด้าน
      </Sticker>
    </Page>
  );
};

/** s05 — four levels as a growing bar chart, then what separates them. */
const Levels: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const dims = scene.dims as Item[];
  const c = items.map((it) => cue(it.at));
  const cd = dims.map((it) => cue(it.at));
  const cur = c.filter((x) => f >= x).length - 1;
  const H = 300;
  const bw = 150;
  const notes = ['ทำตามคำแนะนำ', 'ทำงานประจำได้เอง', 'ชี้แนะคนอื่นได้', 'นำการเปลี่ยนแปลง'];
  return (
    <Page kicker="หัวข้อ 1.3 · ระดับ" l1="สมรรถนะ" l2="มี 4 ระดับ">
      <div style={{position: 'absolute', left: LX, top: 470, width: 560}}>
        {cur >= 0 && (
          <Fade key={cur} start={c[cur]}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 26, color: N.sub}}>{`ระดับ ${cur + 1} · ${items[cur].label}`}</div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 46, color: N.teal, marginTop: 8}}>{notes[cur]}</div>
          </Fade>
        )}
      </div>
      <div style={{position: 'absolute', left: RX, top: 180}}>
        <Fade start={c[0] - 10}>
          <Card style={{width: RW, height: 500, padding: '24px 34px', position: 'relative'}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30}}>ระดับสมรรถนะดิจิทัล</div>
            <div style={{fontFamily: FONT, fontSize: 22, color: N.faint}}>ยิ่งสูง ยิ่งรับผิดชอบกว้าง</div>
            {[0.25, 0.5, 0.75, 1].map((g) => (
              <div key={g} style={{position: 'absolute', left: 34, right: 34, top: 430 - H * g, height: 1, background: N.line}} />
            ))}
            {items.map((it, i) => {
              const h = H * ((i + 1) / 4) * p(c[i], 22);
              const isCur = i === cur;
              const x = 110 + i * 220;
              return (
                <React.Fragment key={i}>
                  <div style={{position: 'absolute', left: x, top: 430 - h, width: bw, height: h, borderRadius: '10px 10px 0 0', background: isCur ? N.teal : N.beige}} />
                  <div style={{position: 'absolute', left: x - 20, width: bw + 40, top: 430 - h - 58, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: isCur ? N.teal : N.ink, opacity: p(c[i] + 8)}}>{`LV.${i + 1}`}</div>
                  <div style={{position: 'absolute', left: x - 30, width: bw + 60, top: 444, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, opacity: p(c[i]), fontFamily: FONT, fontWeight: 600, fontSize: 26}}>
                    <Icon name={it.icon} size={28} color={N.ink} />
                    {it.label}
                  </div>
                </React.Fragment>
              );
            })}
          </Card>
        </Fade>
      </div>
      <div style={{position: 'absolute', left: RX, top: 710}}>
        <Fade start={cd[0] - 6}>
          <Card style={{width: RW, padding: '22px 30px'}} dark>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24, color: '#B5B2AA', marginBottom: 16}}>
              <span style={{color: N.yellow}}>● </span>สิ่งที่แยกแต่ละระดับ
            </div>
            <div style={{display: 'flex', gap: 16}}>
              {dims.map((d, i) => (
                <Pop key={i} start={cd[i]}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderRadius: 12, background: '#33343A', color: N.white, fontFamily: FONT, fontWeight: 600, fontSize: 28}}>
                    <Icon name={d.icon} size={30} color={N.yellow} />
                    {d.label}
                  </div>
                </Pop>
              ))}
            </div>
          </Card>
        </Fade>
      </div>
    </Page>
  );
};

/** s06 — dark chapter: buying a system vs system + people. */
const Equation: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const lhs = scene.lhs as Item[];
  const result = scene.result as Item;
  const items = scene.items as Item[];
  const cSys = cue(lhs[0].at);
  const cPpl = cue(lhs[1].at);
  const cRes = cue(result.at);
  const ci = items.map((it) => cue(it.at));
  const rows = [
    {icon: lhs[0].icon, label: 'ซื้อระบบใหม่อย่างเดียว', v: 0.22, at: cSys + 10, hi: false},
    {icon: lhs[1].icon, label: 'ระบบ + คนใช้เป็น', v: 0.95, at: cPpl, hi: true},
  ];
  return (
    <Page kicker="แต่…" l1="ซื้อระบบใหม่" l2="≠ เปลี่ยนผ่านดิจิทัล" dark>
      <div style={{position: 'absolute', left: RX, top: 190}}>
        <Fade start={cSys}>
          <Card dark style={{width: RW, padding: '28px 34px', position: 'relative'}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: N.white}}>ความคุ้มค่าของการลงทุน</div>
            <div style={{fontFamily: FONT, fontSize: 22, color: '#8E8C88', marginBottom: 20}}>ระบบเดียวกัน ผลต่างกันที่คน</div>
            {rows.map((r, i) => {
              const on = f >= r.at;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '20px 18px', borderRadius: 14, border: `3px solid ${r.hi && on ? N.yellow : 'transparent'}`, marginTop: 8, opacity: on ? 1 : 0.3}}>
                  <Icon name={r.icon} size={44} color={r.hi ? N.coral : '#9A978F'} />
                  <div style={{width: 360, fontFamily: FONT, fontWeight: 600, fontSize: 32, color: N.white}}>{r.label}</div>
                  <div style={{flex: 1, height: 26, borderRadius: 13, background: '#33343A'}}>
                    <div style={{width: `${r.v * 100 * p(r.at, 24)}%`, height: '100%', borderRadius: 13, background: r.hi ? N.coral : '#6B6A66'}} />
                  </div>
                </div>
              );
            })}
            <Sticker start={cRes} rot={4} style={{right: 30, top: 24}}>
              {`${result.label}!`}
            </Sticker>
          </Card>
        </Fade>
      </div>
      <div style={{position: 'absolute', left: RX, top: 580}}>
        <Fade start={ci[0] - 4}>
          <div style={{width: RW, padding: '24px 30px', borderRadius: 18, background: '#1F3B34', border: '2px solid #2F6B5E', boxSizing: 'border-box'}}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 26, color: '#9FD3C6', marginBottom: 16}}>ระบบจะคุ้มค่าก็ต่อเมื่อคน…</div>
            <div style={{display: 'flex', gap: 30}}>
              {items.map((it, i) => (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 14, opacity: p(ci[i])}}>
                  <Check start={ci[i]} size={44} />
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 36, color: N.white}}>{it.label}</div>
                </div>
              ))}
            </div>
          </div>
        </Fade>
      </div>
    </Page>
  );
};

/** s07 — who it matters to: three cards + a tagged list. */
const WhoMatters: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const groups = scene.groups as Group[];
  const cg: number[] = [];
  const cs: number[][] = [];
  for (const g of groups) {
    cg.push(cue(g.at));
    cs.push(g.subs.map((s) => cue(s.at)));
  }
  const cur = cg.filter((x) => f >= x).length - 1;
  const tone = [
    {bg: N.yellowSoft, fg: '#8A6A00'},
    {bg: N.tealSoft, fg: N.teal},
    {bg: N.coralSoft, fg: '#A8462C'},
  ];
  const colW = (RW - 40) / 3;
  const subs = groups.flatMap((g, gi) => g.subs.map((s, k) => ({...s, gi, at: cs[gi][k]})));
  return (
    <Page kicker="หัวข้อ 1.4 · ความสำคัญ" l1="สำคัญต่อ" l2="ใครบ้าง">
      <div style={{position: 'absolute', left: RX, top: 180, display: 'flex', gap: 20}}>
        {groups.map((g, i) => (
          <Pop key={i} start={cg[i]}>
            <Card style={{width: colW, height: 190, display: 'flex', alignItems: 'center', gap: 20, padding: '0 28px', border: `${i === cur ? 4 : 1.5}px solid ${i === cur ? N.yellow : N.line}`}}>
              <IconBox icon={g.icon} size={92} bg={tone[i].bg} border={tone[i].bg} />
              <div>
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 42}}>{g.label}</div>
                <div style={{fontFamily: FONT, fontSize: 22, color: N.faint}}>{`${g.subs.length} เหตุผล`}</div>
              </div>
            </Card>
          </Pop>
        ))}
      </div>
      <div style={{position: 'absolute', left: RX, top: 400}}>
        <Fade start={cs[0][0] - 4}>
          <Card style={{width: RW, padding: '10px 26px'}}>
            {subs.map((s, k) => (
              <div key={k} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '12px 0', borderTop: k ? `1.5px solid ${N.line}` : 'none', opacity: f >= s.at ? 1 : 0.18}}>
                <Icon name={s.icon} size={36} color={s.accent ? N.coral : N.ink} />
                <div style={{flex: 1, fontFamily: FONT, fontWeight: 600, fontSize: 32, color: N.ink}}>{s.label}</div>
                <Tag bg={tone[s.gi].bg} color={tone[s.gi].fg}>{groups[s.gi].label}</Tag>
              </div>
            ))}
          </Card>
        </Fade>
      </div>
    </Page>
  );
};

/** s08 — roles as a ranked bar list (top role first). */
const Roles: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const p = useP();
  const items = scene.items as Item[];
  const c = items.map((it) => cue(it.at));
  const cur = c.filter((x) => f >= x).length - 1;
  const order = [3, 2, 1, 0];
  return (
    <Page kicker="หัวข้อ 1.5 · ตามตำแหน่ง" l1="ทักษะต่างกัน" l2="ตามระดับตำแหน่ง">
      <div style={{position: 'absolute', left: LX, top: 470, width: 560}}>
        {cur >= 0 && (
          <Fade key={cur} start={c[cur] + 6}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 26, color: N.sub}}>{items[cur].label} ต้อง…</div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 48, color: N.teal, marginTop: 8}}>{items[cur].note}</div>
          </Fade>
        )}
      </div>
      <div style={{position: 'absolute', left: RX, top: 190}}>
        <Fade start={c[0] - 10}>
          <Card style={{width: RW, padding: '28px 34px'}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30}}>ขอบเขตทักษะดิจิทัลที่ต้องใช้</div>
            <div style={{fontFamily: FONT, fontSize: 22, color: N.faint, marginBottom: 18}}>ยิ่งตำแหน่งสูง ยิ่งต้องมองภาพกว้าง</div>
            {order.map((i) => {
              const it = items[i];
              const on = f >= c[i];
              const isCur = i === cur;
              return (
                <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 16px', marginTop: 8, borderRadius: 14, border: `3px solid ${isCur ? N.yellow : 'transparent'}`, opacity: on ? 1 : 0.25}}>
                  <IconBox icon={it.icon} size={60} bg={isCur ? N.yellowSoft : N.cream} border={isCur ? N.yellow : N.line} />
                  <div style={{width: 230, fontFamily: FONT, fontWeight: 700, fontSize: 32}}>{it.label}</div>
                  <div style={{flex: 1, height: 24, borderRadius: 12, background: N.cream2}}>
                    <div style={{width: `${(0.3 + 0.23 * i) * 100 * p(c[i], 22)}%`, height: '100%', borderRadius: 12, background: isCur ? N.coral : N.beige}} />
                  </div>
                  <div style={{width: 70, textAlign: 'right', fontFamily: FONT, fontWeight: 700, fontSize: 28, color: isCur ? N.coral : N.sub}}>{`LV.${i + 1}`}</div>
                </div>
              );
            })}
          </Card>
        </Fade>
      </div>
    </Page>
  );
};

/** s09 — three mindsets: numbered cards with question / check chips. */
const Mindsets: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const groups = scene.groups as Group[];
  const cg: number[] = [];
  const cs: number[][] = [];
  for (const g of groups) {
    cg.push(cue(g.at));
    cs.push(g.subs.map((s) => cue(s.at)));
  }
  const cur = cg.filter((x) => f >= x).length - 1;
  return (
    <Page kicker="หัวข้อ 1.6 · กรอบคิด" l1="3 กรอบคิด" l2="ของคนทำงานดิจิทัล">
      <div style={{position: 'absolute', left: RX, top: 180, width: RW}}>
        {groups.map((g, i) => (
          <Fade key={i} start={cg[i]} style={{marginBottom: 22}}>
            <Card style={{padding: '24px 30px', border: `${i === cur ? 4 : 1.5}px solid ${i === cur ? N.yellow : N.line}`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
                <Num n={i + 1} size={46} />
                <IconBox icon={g.icon} size={70} bg={N.cream} />
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 44}}>{g.label}</div>
              </div>
              <div style={{display: 'flex', gap: 14, marginTop: 16, marginLeft: 66}}>
                {g.subs.map((s, k) => (
                  <Pop key={k} start={cs[i][k]}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '8px 18px', borderRadius: 12, background: s.accent ? N.yellowSoft : N.cream, border: `1.5px solid ${s.accent ? N.yellow : N.line}`, fontFamily: FONT, fontWeight: 600, fontSize: 28}}>
                      <Icon name={s.icon} size={30} color={s.accent ? N.coral : N.ink} />
                      {s.label}
                    </div>
                  </Pop>
                ))}
              </div>
            </Card>
          </Fade>
        ))}
      </div>
    </Page>
  );
};

/** s10 — recap checklist. */
const Recap: React.FC<{scene: Scene}> = ({scene}) => {
  const f = useCurrentFrame();
  const cue = useCue();
  const rows = scene.rows as {icons: string[]; label: string; at: string}[];
  const c = rows.map((r) => cue(r.at));
  const n = useSceneFrames();
  return (
    <Page kicker="สรุป" l1="สรุปบทนี้" l2="4 ข้อจำง่าย">
      <div style={{position: 'absolute', left: RX, top: 190}}>
        <Card style={{width: RW, padding: '18px 34px'}}>
          {rows.map((r, i) => {
            const on = f >= c[i];
            return (
              <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '24px 0', borderTop: i ? `1.5px solid ${N.line}` : 'none', opacity: on ? 1 : 0.3}}>
                <Num n={i + 1} size={46} />
                <div style={{display: 'flex', gap: 6}}>
                  {r.icons.map((ic) => (
                    <IconBox key={ic} icon={ic} size={56} bg={N.cream} />
                  ))}
                </div>
                <div style={{flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 38}}>{r.label}</div>
                <Check start={c[i] + 5} size={46} />
              </div>
            );
          })}
        </Card>
      </div>
      <div style={{position: 'absolute', left: RX, top: 790, display: 'flex', alignItems: 'center', gap: 20}}>
        <Fade start={n - 75}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <Tag bg={N.white} color={N.ink} size={32}>ใช้เป็น</Tag>
            <div style={{fontFamily: FONT, fontSize: 36, color: N.faint}}>→</div>
            <Tag bg={N.yellow} color={N.ink} size={32}>รู้ดิจิทัล</Tag>
            <div style={{fontFamily: FONT, fontSize: 36, color: N.faint}}>→</div>
            <Tag bg={N.teal} color={N.white} size={32}>มีสมรรถนะ</Tag>
          </div>
        </Fade>
      </div>
    </Page>
  );
};

/** s11 — next episode card. */
const Outro: React.FC<{scene: Scene; episode: Ep}> = ({scene, episode}) => {
  const cue = useCue();
  const cNext = cue('แนวโน้ม');
  return (
    <Page kicker="บทต่อไป" l1="ไปต่อกันที่" l2="แนวโน้มเทคโนโลยี">
      <div style={{position: 'absolute', left: RX + 140, top: 200}}>
        <Fade start={4}>
          <Card style={{width: 760, padding: '44px 40px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Pop start={8}>
              <Ring icon={(scene.icon as string) ?? 'arrow-right'} size={170} />
            </Pop>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 30, color: N.sub, marginTop: 30}}>บทที่ 02</div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 40, textAlign: 'center', lineHeight: 1.4, marginTop: 6}}>{episode.next}</div>
            <Pop start={cNext + 10} style={{marginTop: 30}}>
              <div style={{background: N.yellow, borderRadius: 999, padding: '12px 34px', fontFamily: FONT, fontWeight: 700, fontSize: 32}}>ดูบทต่อไป →</div>
            </Pop>
          </Card>
        </Fade>
      </div>
    </Page>
  );
};

const DARK = [6];

const NoteScene: React.FC<{scene: Scene; index: number; episode: Ep}> = ({scene, index, episode}) => {
  switch (index) {
    case 0:
      return <Hook scene={scene} />;
    case 1:
      return <Title scene={scene} episode={episode} />;
    case 2:
      return <Context scene={scene} />;
    case 3:
      return <Terms scene={scene} />;
    case 4:
      return <Domains scene={scene} />;
    case 5:
      return <Levels scene={scene} />;
    case 6:
      return <Equation scene={scene} />;
    case 7:
      return <WhoMatters scene={scene} />;
    case 8:
      return <Roles scene={scene} />;
    case 9:
      return <Mindsets scene={scene} />;
    case 10:
      return <Recap scene={scene} />;
    default:
      return <Outro scene={scene} episode={episode} />;
  }
};

const Background: React.FC<{timed: EpisodeProps['timed']}> = ({timed}) => {
  const frame = useCurrentFrame();
  const cur = timed.filter((t) => t.from <= frame).at(-1);
  const dark = cur ? DARK.includes(cur.index) : false;
  return (
    <AbsoluteFill
      style={{
        background: dark
          ? `radial-gradient(circle at 70% 20%, #2A2B31 0, ${N.dark} 60%)`
          : `radial-gradient(circle at 25% 10%, #FBF8F2 0, ${N.cream} 45%, ${N.cream2} 100%)`,
      }}
    />
  );
};

export const NoteEpisode: React.FC<EpisodeProps> = ({episode, timed}) => {
  useVideoConfig();
  return (
    <AbsoluteFill style={{fontFamily: FONT, color: N.ink}}>
      <Background timed={timed} />
      {timed.map((t) => (
        <Sequence key={t.index} from={t.from} durationInFrames={t.frames} name={`${t.index} ${t.scene.type}`}>
          <SceneCtx.Provider value={{alignment: t.alignment, frames: t.frames}}>
            <NoteScene scene={t.scene} index={t.index} episode={episode} />
          </SceneCtx.Provider>
          <Sequence from={Math.round(LEAD * FPS)} layout="none">
            <Audio src={staticFile(`audio/${episode.id}/s${String(t.index).padStart(2, '0')}.mp3`)} />
          </Sequence>
        </Sequence>
      ))}
      <Music src={episode.music ?? 'music/bed-01.mp3'} />
      <Chrome episode={episode} timed={timed} darkScenes={DARK} />
    </AbsoluteFill>
  );
};
