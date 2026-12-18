import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog, rand} from '../shared/anim';
import {Fireflies, StarField} from '../shared/looks';
import {Cap, Stage, stageFor, Tag} from '../shared/paths';
import {CURVES, ease, Grain, GuideGlow, NightSky} from '../shared/reelSkill';
import {Procrast01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import voiceOver from './procrast01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // spoken word k of sentence i
// Captions whose digits stand for several spoken words: caption word → spoken word index.
// 13: "A 2025 study of 1,035 people…" is spoken "A twenty twenty-five study of one thousand and thirty-five people…"
const CAP_WORDS: Record<number, number[]> = {13: [0, 1, 3, 4, 5, 9, 10, 11, 12, 13]};
const capAt = (i: number) => (CAP_WORDS[i] ? CAP_WORDS[i].map((k) => VO_LINES[i].at[k]) : VO_LINES[i].at);

const INK = '#ece8de', INK_SHADE = '#c9c3b6';
const FLOOR = 960;

// ---------- the person (side view, neutral: not the host) ----------
type Arms = 'down' | 'carry' | 'dust' | 'lift';
const Person: React.FC<{x: number; y?: number; s?: number; face?: number; walk?: number; phase?: number; arms?: Arms; armT?: number; lean?: number; o?: number; sag?: number}> = ({
  x, y = FLOOR, s = 1, face = 1, walk = 0, phase = 0, arms = 'down', armT = 0, lean = 0, o = 1, sag = 0,
}) => {
  if (o <= 0) return null;
  const a = walk * Math.sin(phase) * 0.45;
  const leg = (ang: number) => `M0 -50 L${(Math.sin(ang) * 50).toFixed(1)} ${(-50 + Math.cos(ang) * 50).toFixed(1)}`;
  const hand = arms === 'carry' ? [26, -72] : arms === 'lift' ? [24, -58] : arms === 'dust' ? [18 + Math.sin(armT * 2.2) * 6, -66 + Math.cos(armT * 2.2) * 3] : [6 + walk * Math.sin(phase + Math.PI) * 10, -54];
  const bob = walk ? Math.abs(Math.sin(phase)) * -3 : 0;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s * face} ${s * (1 - sag)}) rotate(${lean})`} opacity={o}>
      <ellipse cx={0} cy={2} rx={26} ry={6} fill="#000" opacity={0.35} style={{filter: 'blur(3px)'}} />
      <path d={leg(-a)} stroke={INK_SHADE} strokeWidth={11} strokeLinecap="round" />
      <path d={leg(a)} stroke={INK} strokeWidth={11} strokeLinecap="round" />
      <path d="M-15 -44 C-18 -80 -12 -104 0 -104 C12 -104 18 -80 15 -44 Z" fill={INK} />
      <path d="M5 -102 C12 -94 16 -70 15 -44 L8 -44 C9 -66 9 -88 5 -102Z" fill={INK_SHADE} opacity={0.5} />
      <circle cx={2} cy={-123} r={15} fill="#f3f0e8" />
      <path d={`M2 -92 L${hand[0]} ${hand[1]}`} stroke={INK_SHADE} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
};

// ---------- the box (heavy, labelled with the task) ----------
const Box: React.FC<{x: number; y?: number; w: number; st: Stage; label?: string; glow?: number; o?: number; squash?: number; rot?: number}> = ({
  x, y = FLOOR, w, st, label, glow = 0, o = 1, squash = 0, rot = 0,
}) => {
  if (o <= 0 || w <= 0) return null;
  const h = w * 0.78;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${1 + squash * 0.5} ${1 - squash})`} opacity={o}>
      <ellipse cx={0} cy={2} rx={w * 0.62} ry={w * 0.09} fill="#000" opacity={0.4} style={{filter: 'blur(3px)'}} />
      {glow > 0 && <rect x={-w * 0.75} y={-h * 1.25} width={w * 1.5} height={h * 1.5} rx={w * 0.3} fill={st.accent} opacity={0.22 * glow} style={{filter: `blur(${w * 0.18}px)`}} />}
      <rect x={-w / 2} y={-h} width={w} height={h} rx={w * 0.05} fill="#4a3a22" stroke={st.accent} strokeOpacity={0.75} strokeWidth={2} />
      <rect x={-w / 2} y={-h} width={w} height={h * 0.2} rx={w * 0.05} fill="#5a4729" />
      <rect x={-w * 0.07} y={-h} width={w * 0.14} height={h} fill="#6b5532" opacity={0.85} />
      {label && w >= 70 && (
        <g>
          <rect x={-w * 0.38} y={-h * 0.56} width={w * 0.76} height={w * 0.18} rx={w * 0.04} fill="rgba(2,21,16,0.85)" stroke={st.accent} strokeOpacity={0.6} strokeWidth={1.2} />
          <text x={0} y={-h * 0.56 + w * 0.125} textAnchor="middle" fontFamily={st.mono} fontWeight={700} fontSize={w * 0.1} letterSpacing={w * 0.012} fill={st.accent}>{label}</text>
        </g>
      )}
    </g>
  );
};

const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number; italic?: boolean}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15, italic}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap',
    fontFamily: italic ? st.serifItalic : st.mono, fontStyle: italic ? 'italic' : 'normal', fontWeight: italic ? 500 : 700, fontSize: size,
    letterSpacing: italic ? '0.01em' : '0.28em', color}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 50, right: 50, top: 1060, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: '#9fc7b4'}}>
    {text}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span>
  </div>
);
const Svg: React.FC<{children: React.ReactNode; o?: number; zoom?: number}> = ({children, o = 1, zoom = 1}) => (
  <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible', opacity: o}}>
    <g transform={`translate(360 ${FLOOR}) scale(${zoom}) translate(-360 ${-FLOOR})`}>{children}</g>
  </svg>
);
const ZOOM = 1.4; // floor scenes: the person and the box read larger

/** Bedroom at night: window, bed with someone in it, a clock. `warm` 0..1 lifts the light (peace of mind). */
const Bedroom: React.FC<{st: Stage; time: string; timeFlip?: number; warm?: number; children?: React.ReactNode}> = ({st, time, timeFlip = 1, warm = 0, children}) => (
  <AbsoluteFill>
    <Svg>
      <rect x={90} y={440} width={190} height={220} rx={14} fill="#04231a" stroke="#2f6b55" strokeWidth={3} />
      <line x1={185} y1={440} x2={185} y2={660} stroke="#2f6b55" strokeWidth={3} />
      <line x1={90} y1={550} x2={280} y2={550} stroke="#2f6b55" strokeWidth={3} />
      {[[120, 470], [250, 500], [150, 610], [225, 585], [205, 470]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={2} fill="#eafff4" opacity={0.8} />)}
      <circle cx={240} cy={485} r={14} fill={st.accent} opacity={0.9} /><circle cx={247} cy={480} r={12} fill="#04231a" />
      <ellipse cx={330} cy={900} rx={260} ry={70} fill={st.accent} opacity={0.05 + 0.18 * warm} style={{filter: 'blur(40px)'}} />
      <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
      {/* bed */}
      <rect x={110} y={868} width={440} height={58} rx={10} fill="#0b3a2a" />
      <rect x={110} y={926} width={14} height={34} fill="#0b3a2a" /><rect x={536} y={926} width={14} height={34} fill="#0b3a2a" />
      <rect x={96} y={800} width={22} height={160} rx={8} fill="#0f4a35" />
      <ellipse cx={170} cy={856} rx={46} ry={18} fill="#d9e8df" />
      <circle cx={196} cy={838} r={17} fill="#f3f0e8" />
      <path d="M215 872 C230 836 300 832 380 838 C460 842 520 846 548 872 Z" fill="#1b5a45" />
      {children}
    </Svg>
    <div style={{position: 'absolute', left: 470, top: 560, width: 180, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 30, letterSpacing: '0.08em',
      color: warm > 0.5 ? '#f6e2a8' : st.accent, textShadow: `0 0 18px rgba(232,191,104,${0.35 + 0.3 * warm})`, transform: `scaleY(${timeFlip})`}}>{time}</div>
  </AbsoluteFill>
);

export const Procrast01: React.FC<Procrast01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const feelings = p.feelings.split(',').map((x) => x.trim());
  const steps = p.steps.split(',').map((x) => x.trim());
  const N = VO_SENT.length;
  /** scene window: fades in over 6 frames at a, out over the 6 frames before b (inside the pause) */
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);
  const pulse = (k: number) => 0.5 + 0.5 * Math.sin(k);

  // ---- 1 · hook: the box at the foot of the bed ----
  const o1 = win(0, S(2));
  const creep = ease(f, W(0, 6), 12, CURVES.overshoot); // "comes to bed with you": it slides one step closer
  // ---- 2 · the exit ----
  const o2 = win(S(2), S(3));
  const exitT = prog(f, W(2, 11), 10);
  // ---- 3 · the phone ----
  const o3 = win(S(3), S(6));
  const swipe = (at: number) => ease(f, at, 9, CURVES.standard);
  const scroll = swipe(S(3) + 12) + swipe(S(4)) + swipe(W(4, 2)) + swipe(S(5) - 4);
  const speed = Math.abs(scroll - [S(3) + 12, S(4), W(4, 2), S(5) - 4].reduce((acc, at) => acc + ease(f - 1, at, 9, CURVES.standard), 0));
  // ---- 4–5 · relief, then it drains; the box reminds ----
  const o4 = win(S(6), S(9));
  const relief = interpolate(f, [S(6) + 6, E(6), S(7) + 4, E(7)], [0, 1, 1, 0.12], {...clamp, easing: EASE.inOut});
  const boxIn = prog(f, S(8), 10);
  const remind = f >= W(8, 10) ? pulse((f - W(8, 10)) / 3) * (1 - prog(f, E(8), 8)) : 0;
  // ---- 6 · the box scene: set it down, walk away, it follows ----
  const o6 = win(S(9), S(11));
  const t0 = S(9);
  const down = ease(f, t0, 10, CURVES.in); // the box drops to the floor
  const land = t0 + 10;
  const walkA = interpolate(f, [land + 14, S(10) + 6], [0, 1], {...clamp, easing: EASE.inOut});
  const personX = 300 + 230 * walkA;
  const walking = f > land + 14 && f < S(10) + 6;
  const hops = interpolate(f, [S(10) + 2, S(10) + 26], [0, 3], clamp);
  const hopUp = Math.sin((hops % 1) * Math.PI) * 30 * (hops < 3 ? 1 : 0);
  const boxX = 355 + (95 / 3) * hops;
  const boxDrop = interpolate(down, [0, 1], [-28, 0]);
  const landSquash = f >= land ? 0.22 * Math.sin(Math.min(1, (f - land) / 8) * Math.PI) * (1 - prog(f, land + 8, 1)) : 0;
  const hopSquash = hops > 0 && hops < 3 && hops % 1 < 0.12 ? 0.12 : hops >= 3 ? 0.18 * (1 - prog(f, S(10) + 26, 8)) : 0;
  const glance = f >= S(10) + 18 ? -1 : 1;
  // ---- 7 · now vs later (Sirois & Pychyl) ----
  const o7 = win(S(11), S(13));
  const pass = ease(f, W(12, 8), 16, CURVES.inOut); // "inherits"
  // ---- 8 · the 2025 study ----
  const o8 = win(S(13), S(15));
  const count = Math.round(interpolate(f, [W(13, 5), W(13, 9) + 6], [0, 1035], {...clamp, easing: EASE.inOut}));
  const dial = 0.34 + 0.22 * ease(f, W(14, 4), 20, CURVES.inOut); // modest: a self-reported nudge toward "soon"
  // ---- 9–12 · three steps ----
  const o9 = win(S(15), S(22));
  const open = [S(16), S(18), S(21)].map((a) => ease(f, a, 12, CURVES.inOut));
  const active = f >= S(21) ? 2 : f >= S(18) ? 1 : f >= S(16) ? 0 : -1;
  const panel = (k: number) => (k === 0 ? win(S(16), S(18)) : k === 1 ? win(S(18), S(21)) : win(S(21), S(22)));
  const shrink = ease(f, W(20, 0), 18, CURVES.inOut);
  const rewardRun = interpolate(f, [S(21) + 6, W(21, 8)], [0, 1], {...clamp, easing: EASE.inOut});
  // ---- 13 · begin ----
  const o13 = win(S(22), S(23));
  const walk13 = interpolate(f, [S(22) + 2, W(22, 6)], [0, 1], {...clamp, easing: EASE.inOut});
  const lift = prog(f, W(22, 7), 10);
  // ---- 14 · relief vs peace of mind ----
  const o14 = win(S(23), S(25));
  const fin = ease(f, W(24, 0), 22, CURVES.inOut); // "Finishing it": the box folds and dissolves
  const flip = f >= W(24, 0) ? Math.abs(Math.cos(Math.min(1, (f - W(24, 0)) / 8) * Math.PI)) : 1;
  // ---- 15 · CTA ----
  const o15 = win(S(25), VO_DURATION + 10);
  const sendT = prog(f, S(25) + 2, 10);
  const lastHop = f >= W(25, 9) ? Math.sin(Math.min(1, (f - W(25, 9)) / 10) * Math.PI) * 18 : 0;

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <NightSky />
      <StarField n={50} color="#eafff4" maxY={720} />

      {/* 1 · hook */}
      {o1 > 0 && <AbsoluteFill style={{opacity: o1}}>
        <Bedroom st={st} time="11:47 PM">
          <Box x={640 - 22 * creep} w={84} st={st} label={p.task} glow={0.6 + 0.4 * pulse(f / 7) + (f >= S(1) ? 0.6 * (1 - prog(f, S(1) + 4, 16)) : 0)} />
        </Bedroom>
      </AbsoluteFill>}

      {/* 2 · the brain looks for an exit */}
      {o2 > 0 && <AbsoluteFill style={{opacity: o2}}>
        <Svg>
          <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
          {exitT > 0 && <g opacity={exitT}>
            <rect x={560} y={FLOOR - 250 * exitT} width={110} height={250 * exitT} rx={8} fill="#f6e2a8" opacity={0.9} style={{filter: 'blur(1px)'}} />
            <rect x={520} y={FLOOR - 300} width={190} height={320} fill={gold} opacity={0.16} style={{filter: 'blur(30px)'}} />
          </g>}
          <Box x={300} w={150} st={st} label={p.task} glow={0.5} />
        </Svg>
        <Tag text="OVERWHELMING" x={300} y={500} t={prog(f, W(2, 3), 7)} st={st} fs={19} />
        <Tag text="BORING" x={190} y={570} t={prog(f, W(2, 4), 7)} st={st} fs={19} />
        <Tag text="UNCOMFORTABLE" x={330} y={640} t={prog(f, W(2, 6), 7)} st={st} fs={19} />
        <Lbl st={st} text="EXIT" x={615} y={FLOOR - 278} o={exitT} color={gold} size={16} />
      </AbsoluteFill>}

      {/* 3 · the phone */}
      {o3 > 0 && <AbsoluteFill style={{opacity: o3, transform: `scale(${0.9 + 0.1 * prog(f, S(3), 10)})`}}>
        <Svg>
          <defs>
            <clipPath id="pc3"><rect x={210} y={440} width={300} height={580} rx={34} /></clipPath>
            <filter id="mb3" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation={`0 ${Math.min(14, speed * 70)}`} /></filter>
          </defs>
          <rect x={200} y={430} width={320} height={600} rx={42} fill="#03140f" stroke="#2f6b55" strokeWidth={3} />
          <g clipPath="url(#pc3)"><g filter="url(#mb3)" transform={`translate(0 ${-scroll * 300})`}>
            {Array.from({length: 18}, (_, i) => {
              const hue = ['#0f4a35', '#1b7352', '#3a2f4f', '#4a3a22', '#174e63', '#24875f'][i % 6];
              return <g key={i}>
                <rect x={226} y={458 + i * 150} width={268} height={128} rx={14} fill={hue} />
                <circle cx={360} cy={522 + i * 150} r={18} fill="#f5f1e8" opacity={0.75} />
                <path d={`M354 ${512 + i * 150} L370 ${522 + i * 150} L354 ${532 + i * 150} Z`} fill={hue} />
              </g>;
            })}
          </g></g>
        </Svg>
        {f >= S(5) && <div style={{position: 'absolute', left: 360, top: 735, transform: `translate(-50%,-50%) rotate(-9deg) scale(${pop(f, S(5), 9, 1.25)})`,
          padding: '8px 26px', border: `3px solid ${gold}`, borderRadius: 10, background: 'rgba(2,21,16,0.8)', fontFamily: st.mono, fontWeight: 700, fontSize: 40, letterSpacing: '0.2em', color: gold}}>LATER</div>}
      </AbsoluteFill>}

      {/* 4–5 · relief, then it drains */}
      {o4 > 0 && <AbsoluteFill style={{opacity: o4}}>
        <AbsoluteFill style={{background: `radial-gradient(circle 300px at 330px 820px, rgba(246,214,140,${0.28 * relief}), transparent 75%)`}} />
        <Svg zoom={ZOOM}>
          <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
          <Person x={320} lean={-4 * relief} />
          <Box x={520} w={96} st={st} label={p.task} o={boxIn} glow={0.4 + 1.1 * remind} squash={0.05 * remind} />
          <rect x={160} y={1030} width={400} height={14} rx={7} fill="#0b3a2a" />
          <rect x={160} y={1030} width={400 * relief} height={14} rx={7} fill={gold} />
        </Svg>
        <Lbl st={st} text="RELIEF" x={360} y={1034} o={prog(f, S(6), 8)} color={gold} size={14} />
        <Lbl st={st} text="The relief is the trap." x={360} y={1130} o={win(S(8), E(8) + 1)} italic size={30} color={gold} />
      </AbsoluteFill>}

      {/* 6 · the box scene */}
      {o6 > 0 && <AbsoluteFill style={{opacity: o6}}>
        <Svg zoom={ZOOM}>
          <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
          <Person x={personX} face={walkA >= 1 ? glance : 1} walk={walking ? 1 : 0} phase={(f - land) / 2.6}
            arms={f < land ? 'carry' : f < land + 14 ? 'dust' : 'down'} armT={f - land} lean={f < land ? 6 * down : 0} />
          {/* dust where it lands */}
          {f >= land && f < land + 16 && Array.from({length: 7}, (_, i) => {
            const k = (f - land) / 16, side = i % 2 ? 1 : -1;
            return <circle key={i} cx={355 + side * (40 + 50 * k + i * 4)} cy={FLOOR - 6 - 14 * k * rand(i)} r={4 + 6 * k} fill="#9fc7b4" opacity={0.5 * (1 - k)} />;
          })}
          <Box x={f < land ? 340 + 15 * down : boxX} y={FLOOR + (f < land ? boxDrop - 60 * (1 - down) : -hopUp)} w={104} st={st} label={p.task} glow={0.5} squash={landSquash + hopSquash} />
        </Svg>
        <Lbl st={st} text="It follows you." x={360} y={1090} o={win(S(10), E(10) + 1)} italic size={32} color={gold} />
      </AbsoluteFill>}

      {/* 7 · now vs later */}
      {o7 > 0 && <AbsoluteFill style={{opacity: o7}}>
        <AbsoluteFill style={{background: 'radial-gradient(circle 200px at 180px 850px, rgba(246,214,140,0.16), transparent 80%)'}} />
        <Svg zoom={ZOOM}>
          <line x1={360} y1={622} x2={360} y2={990} stroke="#2f6b55" strokeWidth={2} strokeDasharray="6 8" />
          <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
          <Person x={180} lean={-3} />
          <Person x={540} face={-1} o={0.6} sag={0.06 * pass} lean={5 * pass} />
          <Box x={260 + 200 * pass} y={FLOOR - Math.sin(pass * Math.PI) * 60} w={86} st={st} label={p.task} glow={0.5} />
        </Svg>
        <Lbl st={st} text="NOW" x={180} y={500} color={gold} size={18} o={prog(f, S(11), 8)} />
        <Lbl st={st} text="LATER" x={540} y={500} size={18} o={prog(f, S(11) + 6, 8)} />
        <Lbl st={st} text="FUTURE YOU" x={540} y={1000} size={13} o={prog(f, W(12, 6), 8)} />
        <Source st={st} text={p.source1} o={prog(f, S(11) + 8, 10)} />
      </AbsoluteFill>}

      {/* 8 · the 2025 study */}
      {o8 > 0 && <AbsoluteFill style={{opacity: o8}}>
        <Tag text="2025 STUDY" x={360} y={470} t={prog(f, W(13, 1), 7)} st={st} fs={20} color={gold} />
        <Svg>
          {Array.from({length: 1035}, (_, i) => {
            const c = i % 45, r = Math.floor(i / 45);
            const on = i < count;
            return <circle key={i} cx={96 + c * 12} cy={530 + r * 12} r={3.6} fill={on ? gold : '#1d4a3a'} opacity={on ? (f >= S(14) ? 0.45 : 0.95) : 0.7} />;
          })}
        </Svg>
        <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 64, color: gold,
          opacity: prog(f, W(13, 5), 8)}}>{count.toLocaleString('en-US')}<span style={{fontFamily: st.mono, fontStyle: 'normal', fontSize: 16, letterSpacing: '0.24em', marginLeft: 14, color: '#9fc7b4'}}>PEOPLE</span></div>
        {f >= S(14) && <AbsoluteFill style={{opacity: prog(f, S(14), 8)}}>
          <Svg>
            <rect x={140} y={968} width={440} height={8} rx={4} fill="#0b3a2a" />
            <rect x={140} y={968} width={440 * dial} height={8} rx={4} fill={gold} opacity={0.8} />
            <circle cx={140 + 440 * dial} cy={972} r={14} fill={gold} />
          </Svg>
          <Lbl st={st} text="LATER" x={140} y={1006} size={13} />
          <Lbl st={st} text="SOON" x={580} y={1006} size={13} color={gold} />
          <Lbl st={st} text="I'll get to it soon" x={360} y={936} italic size={24} color="#cfe6da" />
        </AbsoluteFill>}
        <Source st={st} text={p.source2} o={prog(f, S(13) + 8, 10)} />
      </AbsoluteFill>}

      {/* 9–12 · three steps: sealed cards open one by one */}
      {o9 > 0 && <AbsoluteFill style={{opacity: o9}}>
        {active >= 0 && <GuideGlow x={[170, 360, 550][active]} y={535} r={120} o={0.9} dim={0.2} />}
        {[0, 1, 2].map((k) => {
          const t = open[k], sx = Math.abs(Math.cos(t * Math.PI)), face = t > 0.5;
          const inT = pop(f, S(15) + k * 5, 10, 1.08);
          return <div key={k} style={{position: 'absolute', left: [170, 360, 550][k] - 78, top: 440, width: 156, height: 190, borderRadius: 18,
            transform: `scale(${inT}) scaleX(${Math.max(0.02, sx)})`, opacity: f >= S(15) + k * 5 ? 1 : 0,
            background: face ? 'rgba(2,21,16,0.92)' : '#0b3a2a', border: `1.5px solid ${face || k === active ? gold : '#2f6b55'}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, boxShadow: face ? '0 0 24px rgba(232,191,104,0.2)' : 'none'}}>
            <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: face ? 46 : 70, color: gold, lineHeight: 1}}>{k + 1}</div>
            {face ? <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 14, letterSpacing: '0.2em', color: st.text}}>{steps[k]}</div>
              : <div style={{width: 54, height: 2, background: '#2f6b55'}} />}
          </div>;
        })}
        {/* step 1 · name it */}
        {panel(0) > 0 && <AbsoluteFill style={{opacity: panel(0)}}>
          {feelings.slice(0, 3).map((x, i) => <Tag key={i} text={x} x={360} y={760 + i * 90} t={prog(f, W(17, [0, 1, 2][i]), 7)} st={st} fs={22} color={i === 2 ? gold : st.text} />)}
        </AbsoluteFill>}
        {/* step 2 · shrink it */}
        {panel(1) > 0 && <AbsoluteFill style={{opacity: panel(1)}}>
          <Svg>
            {f >= S(19) - 2 && <g opacity={prog(f, S(19) - 2, 8)}>
              <rect x={360 - (480 - 370 * shrink) / 2} y={770} width={480 - 370 * shrink} height={64} rx={32} fill={shrink > 0.6 ? gold : '#0b3a2a'} stroke={gold} strokeWidth={2} />
            </g>}
            <Box x={360} y={1040} w={130 - 70 * shrink} st={st} label={shrink < 0.4 ? p.task : undefined} glow={0.3} o={prog(f, S(18), 8)} />
          </Svg>
          <Lbl st={st} text="3 HOURS" x={360} y={802} size={22} color={st.text} o={prog(f, S(19) - 2, 8) * (1 - prog(f, W(20, 0) + 4, 6))} />
          <Lbl st={st} text="1 PAGE" x={360} y={802} size={20} color="#021510" o={prog(f, W(20, 0) + 10, 6)} />
        </AbsoluteFill>}
        {/* step 3 · reward it */}
        {panel(2) > 0 && <AbsoluteFill style={{opacity: panel(2)}}>
          <Svg>
            <line x1={150} y1={850} x2={530} y2={850} stroke="#2f6b55" strokeWidth={4} strokeLinecap="round" />
            <line x1={150} y1={850} x2={150 + 380 * rewardRun} y2={850} stroke={gold} strokeWidth={4} strokeLinecap="round" />
            <circle cx={150 + 380 * rewardRun} cy={850} r={10} fill={gold} />
            <g transform={`translate(572 850) scale(${rewardRun >= 1 ? pop(f, W(21, 8), 10, 1.35) : 0.75})`} opacity={rewardRun >= 1 ? 1 : 0.4}>
              <path d="M0 -30 L8.8 -12 L28.5 -9.3 L14.3 4.6 L17.6 24.3 L0 15 L-17.6 24.3 L-14.3 4.6 L-28.5 -9.3 L-8.8 -12 Z" fill={rewardRun >= 1 ? gold : 'none'} stroke={gold} strokeWidth={2} />
            </g>
          </Svg>
          <Lbl st={st} text="PROGRESS" x={340} y={900} size={13} />
          <Lbl st={st} text="REWARD" x={572} y={900} size={13} color={gold} o={rewardRun >= 1 ? 1 : 0.5} />
        </AbsoluteFill>}
      </AbsoluteFill>}

      {/* 13 · begin: pick up the small box */}
      {o13 > 0 && <AbsoluteFill style={{opacity: o13}}>
        <Svg zoom={ZOOM}>
          <line x1={0} y1={FLOOR} x2={720} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} />
          <Person x={200 + 190 * walk13} walk={walk13 > 0 && walk13 < 1 ? 1 : 0} phase={f / 2.6} arms={lift > 0 ? 'lift' : 'down'} />
          <Box x={440 - 18 * lift} y={FLOOR - 46 * lift} w={52} st={st} glow={0.4 + 0.6 * lift} />
        </Svg>
        <Tag text="MOTIVATION" x={360} y={520} t={prog(f, W(22, 4), 7)} st={st} fs={22} strike={prog(f, W(22, 6), 8)} />
        <Tag text="START" x={360} y={610} t={prog(f, W(22, 7), 7)} st={st} fs={26} color={gold} border={gold} />
      </AbsoluteFill>}

      {/* 14 · relief vs peace of mind */}
      {o14 > 0 && <AbsoluteFill style={{opacity: o14}}>
        <Bedroom st={st} time={f >= W(24, 0) + 4 ? '10:30 PM' : '11:47 PM'} timeFlip={flip} warm={fin}>
          <Box x={618} w={84 * (1 - 0.55 * fin)} st={st} label={fin < 0.3 ? p.task : undefined} glow={0.6 + 1.2 * fin} o={1 - prog(f, W(24, 0) + 14, 10)} squash={0.5 * fin} />
          {fin > 0 && Array.from({length: 14}, (_, i) => {
            const k = Math.min(1, Math.max(0, (f - W(24, 0) - 6 - i) / 30));
            return k > 0 && k < 1 ? <circle key={i} cx={618 + (rand(i + 3) - 0.5) * 80 + Math.sin(k * 6 + i) * 10} cy={FLOOR - 20 - k * 260} r={2 + rand(i) * 3} fill="#f6e2a8" opacity={1 - k} /> : null;
          })}
        </Bedroom>
      </AbsoluteFill>}

      {/* 15 · CTA: send it to one person */}
      {o15 > 0 && <AbsoluteFill style={{opacity: o15}}>
        <Fireflies n={10} color="#f2c66b" top={420} bottom={1120} />
        <div style={{position: 'absolute', left: 360, top: 640, transform: `translate(-50%,-50%) translateY(${(1 - sendT) * 16}px)`, opacity: sendT,
          display: 'flex', alignItems: 'center', gap: 14, padding: '16px 34px', borderRadius: 40, background: gold, color: '#021510',
          fontFamily: st.serif, fontWeight: 700, fontSize: 30, boxShadow: `0 0 ${18 + 10 * pulse(f / 6)}px rgba(232,191,104,0.45)`}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M2 11 L22 2 L13 22 L11 13 Z" fill="#021510" /></svg>
          Send
        </div>
        <Svg>
          <line x1={150} y1={FLOOR} x2={570} y2={FLOOR} stroke="#1d4a3a" strokeWidth={2} opacity={sendT} />
          <Box x={360} y={FLOOR - lastHop} w={60} st={st} glow={0.5} o={prog(f, S(25) + 8, 10)} squash={lastHop > 0 && lastHop < 3 ? 0.1 : 0} />
        </Svg>
      </AbsoluteFill>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={capAt(i)} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
