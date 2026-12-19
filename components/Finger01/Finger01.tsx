import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {addArabicGlyphs, FONT_AR} from '../shared/fonts';
import {StarField} from '../shared/looks';
import {Cap, Stage, stageFor} from '../shared/paths';
import {CURVES, ease, Grain, GuideGlow, MaskReveal, NightSky, WordGloss} from '../shared/reelSkill';
import {Finger01Props, GLOSS} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import voiceOver from './finger01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // spoken word k of sentence i
// Captions whose words differ from the spoken ones: caption word → spoken word index.
// 8: "The Prophet ﷺ counted…" is spoken "The Prophet, peace be upon him, counted…"
const CAP_WORDS: Record<number, number[]> = {8: [0, 1, 2, 6, 7, 8, 9, 10, 11]};
const capAt = (i: number) => (CAP_WORDS[i] ? CAP_WORDS[i].map((k) => VO_LINES[i].at[k]) : VO_LINES[i].at);

type P = {x: number; y: number};
const lerp = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const INK = '#f4fff9';

// ---------- the hand (front view, palm to the viewer; local units, palm centre at 0,0) ----------
const BASES: P[] = [{x: -62, y: -62}, {x: -20, y: -70}, {x: 22, y: -66}, {x: 62, y: -52}]; // index, middle, ring, pinky
const TIPS: P[] = [{x: -74, y: -200}, {x: -24, y: -228}, {x: 28, y: -205}, {x: 80, y: -160}];
const MEET: P[] = [{x: -58, y: -115}, {x: -28, y: -100}, {x: 0, y: -88}, {x: 25, y: -75}]; // where thumb and finger meet
const T_BASE: P = {x: -85, y: 80}, T_REST: P = {x: -200, y: -130}, L1 = 130, L2 = 125;
const COUNT_CURL = 0.45; // fingers soften while counting, so the thumb reaches every joint
const tipOf = (k: number, curl: number) => lerp(TIPS[k], MEET[k], curl);
/** the three joints of finger k (tip first), as the thumb counts them */
const segOf = (k: number, j: number) => lerp(BASES[k], tipOf(k, COUNT_CURL), [0.86, 0.58, 0.3][j]);

/** two-bone reach for the thumb: the joint bends toward the palm, like a real thumb */
const ik = (b: P, t: P) => {
  const dx = t.x - b.x, dy = t.y - b.y;
  const d = Math.max(Math.abs(L1 - L2) + 1, Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5));
  const a = Math.atan2(dy, dx), al = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  return {j: {x: b.x + L1 * Math.cos(a + al), y: b.y + L1 * Math.sin(a + al)}, tip: {x: b.x + d * Math.cos(a), y: b.y + d * Math.sin(a)}};
};

const Finger: React.FC<{b: P; t: P; w: number}> = ({b, t, w}) => {
  const n = {x: -(t.y - b.y), y: t.x - b.x}, len = Math.hypot(n.x, n.y) || 1;
  const crease = (u: number) => {
    const c = lerp(b, t, u), h = w * 0.32;
    return <line x1={c.x - (n.x / len) * h} y1={c.y - (n.y / len) * h} x2={c.x + (n.x / len) * h} y2={c.y + (n.y / len) * h} stroke={INK} strokeOpacity={0.35} strokeWidth={1.6} />;
  };
  return (
    <g>
      <line x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke={INK} strokeWidth={w + 6} strokeLinecap="round" />
      <line x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke="#04231a" strokeWidth={w} strokeLinecap="round" />
      {crease(0.38)}{crease(0.68)}
    </g>
  );
};

type HandState = {curl: number[]; thumb: P; spark: number; tipGlow: number[]; beads?: {lit: number; cur: number}; nums?: number[]};
const Hand: React.FC<{x: number; y: number; s: number; h: HandState; gold: string}> = ({x, y, s, h, gold}) => {
  const tips = [0, 1, 2, 3].map((k) => tipOf(k, h.curl[k]));
  const th = ik(T_BASE, h.thumb);
  const tipAll = [th.tip, ...tips]; // thumb, index, middle, ring, pinky
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g style={{filter: 'drop-shadow(0 0 6px rgba(220,255,240,0.55))'}}>
        {[3, 2, 1, 0].map((k) => <Finger key={k} b={BASES[k]} t={tips[k]} w={k === 3 ? 25 : 29} />)}
        <path d="M-92 -58 C-98 20 -104 120 -80 205 L72 205 C92 130 100 40 92 -50 C60 -78 -60 -78 -92 -58 Z" fill="#04231a" stroke={INK} strokeWidth={3.5} />
        <path d="M-80 205 L-76 262 M72 205 L68 262" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
        <path d="M-58 120 C-30 140 20 140 48 112" fill="none" stroke={INK} strokeOpacity={0.3} strokeWidth={1.8} />
        <path d={`M${T_BASE.x} ${T_BASE.y} L${th.j.x} ${th.j.y} L${th.tip.x} ${th.tip.y}`} fill="none" stroke={INK} strokeWidth={39} strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M${T_BASE.x} ${T_BASE.y} L${th.j.x} ${th.j.y} L${th.tip.x} ${th.tip.y}`} fill="none" stroke="#04231a" strokeWidth={33} strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {h.beads && [0, 1, 2, 3].flatMap((k) => [0, 1, 2].map((j) => {
        const i = k * 3 + j, q = segOf(k, j), on = i < h.beads!.lit, cur = i === h.beads!.cur;
        return <circle key={i} cx={q.x} cy={q.y} r={cur ? 9 : 6} fill={on || cur ? gold : 'none'} stroke={gold} strokeOpacity={0.6} strokeWidth={1.5} opacity={cur ? 1 : on ? 0.85 : 0.5} />;
      }))}
      {tipAll.map((q, i) => {
        const g = h.tipGlow[i] ?? 0;
        return g > 0 ? <g key={i}><circle cx={q.x} cy={q.y} r={26} fill={gold} opacity={0.3 * g} style={{filter: 'blur(8px)'}} /><circle cx={q.x} cy={q.y} r={8} fill={gold} opacity={g} /></g> : null;
      })}
      {h.spark > 0 && <g opacity={h.spark}>
        <circle cx={th.tip.x} cy={th.tip.y} r={30} fill={gold} opacity={0.35} style={{filter: 'blur(9px)'}} />
        <circle cx={th.tip.x} cy={th.tip.y} r={7} fill="#fff3cf" />
      </g>}
      {h.nums && tipAll.map((q, i) => h.nums![i] > 0 ? (
        <text key={i} x={q.x} y={q.y - 40} textAnchor="middle" fontSize={64} fontWeight={600} fill={gold} opacity={Math.min(1, h.nums![i])}
          transform={`translate(${q.x} ${q.y - 60}) scale(${h.nums![i]}) translate(${-q.x} ${-(q.y - 60)})`} style={{fontFamily: 'serif'}}>{i + 1}</text>
      ) : null)}
    </g>
  );
};

// ---------- the brain (side view, facing left; local units) ----------
const BRAIN = 'M-210 40 C-220 -80 -130 -160 -20 -165 C90 -170 200 -130 230 -40 C250 20 230 80 185 105 C160 130 110 140 70 130 C74 160 80 190 84 222 L52 222 C48 190 42 160 35 132 C-30 140 -110 135 -155 110 C-195 90 -208 70 -210 40 Z';
const REGIONS = {
  order: 'M-62 -160 C-80 -110 -92 -50 -100 20',
  move: 'M-8 -165 C-22 -100 -40 -20 -58 62',
  feel: 'M34 -164 C20 -100 6 -10 -14 74',
  count: 'M98 -150 C120 -100 140 -50 150 12',
};
type Region = keyof typeof REGIONS;
const Brain: React.FC<{x: number; y: number; s: number; on: Partial<Record<Region, number>>; link?: number; o?: number; gold: string}> = ({x, y, s, on, link = 0, o = 1, gold}) => (
  o <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse cx={150} cy={122} rx={64} ry={38} fill="#04231a" stroke={INK} strokeOpacity={0.6} strokeWidth={3} />
    {[0, 1, 2].map((i) => <path key={i} d={`M${100 + i * 4} ${108 + i * 12} C130 ${100 + i * 12} 170 ${102 + i * 12} ${205 - i * 6} ${112 + i * 12}`} fill="none" stroke={INK} strokeOpacity={0.25} strokeWidth={1.6} />)}
    <path d={BRAIN} fill="#04231a" stroke={INK} strokeWidth={3.5} style={{filter: 'drop-shadow(0 0 6px rgba(220,255,240,0.45))'}} />
    {['M-170 10 C-120 -20 -90 30 -40 0', 'M60 -120 C90 -90 70 -60 110 -40', 'M-120 80 C-60 60 -10 100 60 80', 'M150 -60 C170 -20 200 -10 210 20'].map((d, i) =>
      <path key={i} d={d} fill="none" stroke={INK} strokeOpacity={0.22} strokeWidth={2} />)}
    {(Object.keys(REGIONS) as Region[]).map((r) => (
      <g key={r}>
        <path d={REGIONS[r]} fill="none" stroke="#1f4a3a" strokeWidth={16} strokeLinecap="round" />
        {(on[r] ?? 0) > 0 && <path d={REGIONS[r]} fill="none" stroke={gold} strokeWidth={16} strokeLinecap="round" opacity={on[r]} style={{filter: `drop-shadow(0 0 10px ${gold})`}} />}
      </g>
    ))}
    {link > 0 && <path d="M-40 -20 C10 -120 90 -110 140 -40" fill="none" stroke={gold} strokeWidth={4} strokeDasharray="10 9" pathLength={1}
      strokeDashoffset={0} opacity={link} style={{filter: `drop-shadow(0 0 6px ${gold})`}} />}
  </g>
);

const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.26em', color}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 50, right: 50, top: 1066, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: '#9fc7b4'}}>
    {text}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span>
  </div>
);

// ﷺ inside an English caption: give the caption font the Arabic glyphs it lacks (the render waits for them)
addArabicGlyphs(stageFor('athar-night', '#e8bf68').serif);

export const Finger01: React.FC<Finger01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const N = VO_SENT.length;
  const END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  // ---- where the one continuous hand sits: [frame, x, y, scale] ----
  const K: [number, number, number, number][] = [
    [0, 360, 830, 1], [S(1), 360, 830, 1], [S(1) + 14, 360, 820, 0.85],
    [S(2) - 6, 360, 820, 0.85], [S(2) + 8, 360, 770, 1.25],
    [S(5) - 4, 360, 770, 1.25], [S(5) + 12, 360, 930, 0.5],
    [S(7) - 4, 360, 930, 0.5], [S(7) + 14, 360, 870, 1.05],
    [S(11) - 4, 360, 870, 1.05], [S(11) + 12, 360, 940, 0.6],
    [E(11) + 4, 360, 940, 0.6], [E(11) + 22, 360, 830, 1],
  ];
  const at = (col: 1 | 2 | 3) => interpolate(f, K.map((k) => k[0]), K.map((k) => k[col]), {...clamp, easing: EASE.inOut});
  const hx = at(1), hy = at(2), hs = at(3);

  // ---- touches: [frame of contact, finger] ----
  const touches: [number, number][] = [[-999, 0], [W(0, 8), 1], [W(0, 10), 2], [W(0, 12), 3]];
  for (let t = S(1) + 16, k = 0; t < S(2) - 8; t += 16, k++) touches.push([t, k % 4]);
  touches.push([W(3, 2) + 3, 0], [W(3, 5) + 2, 1], [W(3, 6) + 2, 2], [W(3, 8) + 2, 3]);
  touches.push([S(4) + 4, 2], [S(4) + 16, 1], [S(4) + 28, 0]);
  for (let t = S(4) + 42, k = 1; t < S(7) - 8; t += 13, k = (k + 1) % 4) touches.push([t, k]);
  for (let t = S(11) + 14, k = 0; t < E(11) - 4; t += 16, k = (k + 1) % 4) touches.push([t, k]);
  const LAST = E(11) + 24; // the loop: back to the thumb–index touch of the first frame
  touches.push([LAST, 0]);
  const contact = (tt: number) => (tt === -999 ? 1 - prog(f, 34, 10) : tt === LAST ? prog(f, LAST - 9, 9, EASE.inOut)
    : interpolate(f, [tt - 9, tt, tt + 3, tt + 10], [0, 1, 1, 0], {...clamp, easing: EASE.inOut}));
  const cs = touches.map(([tt]) => contact(tt));
  const sum = cs.reduce((a, b) => a + b, 0);
  const curl = [0, 0, 0, 0];
  touches.forEach(([, k], i) => { curl[k] = Math.max(curl[k], cs[i]); });
  let thumb: P;
  {
    const wsum = Math.max(1, sum), rest = 1 - Math.min(1, sum);
    thumb = {x: T_REST.x * rest, y: T_REST.y * rest};
    touches.forEach(([, k], i) => { thumb.x += (MEET[k].x * cs[i]) / wsum; thumb.y += (MEET[k].y * cs[i]) / wsum; });
  }
  let spark = Math.max(0, ...cs.map((c) => (c > 0.85 ? (c - 0.85) / 0.15 : 0)));

  // ---- counting istighfar on the finger joints (the turn → payoff) ----
  const C0 = S(7) + 16, C1 = S(11) - 6, TICK = 8;
  const counting = f >= C0 - 10 && f < C1;
  const n = Math.max(0, Math.floor((f - C0) / TICK));
  let beads: HandState['beads'];
  if (counting) {
    const blend = prog(f, C0 - 10, 10) * (1 - prog(f, C1 - 8, 8));
    for (let k = 0; k < 4; k++) curl[k] = curl[k] * (1 - blend) + COUNT_CURL * blend;
    const i = n % 12, ph = f >= C0 ? ((f - C0) % TICK) / TICK : 0;
    const q = segOf(Math.floor(i / 3), i % 3);
    const tap = Math.sin(Math.min(1, ph * 1.6) * Math.PI); // presses in, then lifts a little
    const target = {x: q.x - 14 * (1 - tap), y: q.y + 10 * (1 - tap)};
    thumb = lerp(thumb, target, blend);
    spark = f >= C0 ? 0.6 * tap : 0;
    beads = {lit: f >= C0 ? i : 0, cur: f >= C0 ? i : -1};
  }
  const countNo = f >= C0 ? Math.min(n + 1, 100) : 0;

  // fingertip glow: "made to speak", then one by one on "your fingertips are witnesses"
  const tipGlow = [0, 1, 2, 3, 4].map((i) => Math.max(
    f >= W(9, 9) && f < S(10) ? 0.7 * prog(f, W(9, 9) + i * 3, 6) : 0,
    f >= W(10, 8) && f < E(11) + 10 ? prog(f, W(10, 8) + i * 5, 6) * (1 - prog(f, E(11) + 4, 6)) : 0,
  ));
  const nums = [0, 1, 2, 3, 4].map((i) => (f >= W(6, 13) && f < S(7) + 4 ? pop(f, W(6, 13) + i * 4, 9, 1.25) * (1 - prog(f, S(7) - 4, 6)) : 0));

  // ---- the brain ----
  const brainHook = f < S(2) ? prog(f, W(0, 9), 10) * (1 - prog(f, S(2) - 8, 8)) : 0;
  const hookOn = prog(f, W(0, 14), 8);
  const scan = ease(f, W(1, 7), 18, CURVES.inOut); // "inside brain scanners"
  const brainSci = win(S(5), S(7) + 4);
  const sciOn = {feel: prog(f, W(5, 6), 8), move: prog(f, W(5, 7), 8), order: prog(f, W(5, 11), 8), count: prog(f, W(6, 13), 8)};
  const link = prog(f, W(6, 8), 14);

  // ---- camera: opens close on the touch, pulls back; closes on the same touch (loop) ----
  const camS = 1 + 3 * (1 - ease(f, 6, 48, CURVES.out)) + 3 * ease(f, END - 16, 16, CURVES.inOut);
  const camO = '302px 715px';
  const eyes = f >= W(4, 3) && f < S(5) + 6 ? prog(f, W(4, 3), 8) * (1 - prog(f, S(5), 6)) : 0;

  const oCTA = win(S(11), E(11) + 6);
  const sendT = prog(f, S(11) + 2, 10);
  const titleO = f >= E(11) ? prog(f, E(11) + 4, 8) * (1 - prog(f, END - 22, 8)) : 0;

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <AbsoluteFill style={{transform: `scale(${camS})`, transformOrigin: camO}}>
        <NightSky />
        <StarField n={50} color="#eafff4" maxY={760} />
        <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
          {/* open loop: the scanner ring around the head */}
          {brainHook > 0 && scan > 0 && <g opacity={brainHook}>
            <circle cx={360} cy={515} r={150} fill="none" stroke="#2f6b55" strokeWidth={18} strokeDasharray={`${2 * Math.PI * 150 * scan} 2000`} transform="rotate(-90 360 515)" />
            <circle cx={360} cy={515} r={150} fill="none" stroke={gold} strokeOpacity={0.6} strokeWidth={2} strokeDasharray={`${2 * Math.PI * 150 * scan} 2000`} transform="rotate(-90 360 515)" />
          </g>}
          <Brain x={360} y={505} s={0.48} on={{order: hookOn, move: hookOn, feel: hookOn}} o={brainHook} gold={gold} />
          <Brain x={360} y={560} s={0.95} on={sciOn} link={link} o={brainSci} gold={gold} />
          <Hand x={hx} y={hy} s={hs} gold={gold} h={{curl, thumb, spark, tipGlow, beads, nums}} />
        </svg>
        {eyes > 0 && <GuideGlow x={hx - 20} y={hy - 120} r={260} o={eyes} dim={0.82} color="rgba(246,214,140,0.10)" />}
      </AbsoluteFill>

      {/* open loop */}
      <Lbl st={st} text="fMRI" x={562} y={515} o={brainHook * scan} color={gold} size={16} />
      <Source st={st} text={p.source1} o={win(S(1) + 6, S(2))} />

      {/* demo: forward, back, eyes closed */}
      {f >= S(2) - 2 && f < S(5) + 6 && <AbsoluteFill style={{opacity: win(S(2), S(5) + 6)}}>
        {['FORWARD', 'BACK', 'EYES CLOSED'].map((t, i) => {
          const on = [f >= W(3, 0), f >= S(4), f >= W(4, 3)][i];
          return <div key={t} style={{position: 'absolute', left: [140, 330, 535][i], top: 1110, transform: 'translate(-50%,-50%)', padding: '7px 16px', borderRadius: 30,
            border: `1.5px solid ${on ? gold : '#2f6b55'}`, background: on ? 'rgba(232,191,104,0.14)' : 'transparent', fontFamily: st.mono, fontWeight: 700, fontSize: 13,
            letterSpacing: '0.2em', color: on ? gold : '#6f9c88'}}>{t}</div>;
        })}
      </AbsoluteFill>}

      {/* science */}
      {brainSci > 0 && <AbsoluteFill style={{opacity: brainSci}}>
        <Lbl st={st} text="ORDER" x={262} y={395} o={sciOn.order} color={gold} size={14} />
        <Lbl st={st} text="MOVE" x={344} y={372} o={sciOn.move} color={gold} size={14} />
        <Lbl st={st} text="FEEL" x={414} y={384} o={sciOn.feel} color={gold} size={14} />
        <Lbl st={st} text="COUNT" x={500} y={404} o={sciOn.count} color={gold} size={14} />
        <Source st={st} text={f >= S(6) ? p.source2 : p.source1} o={1} />
      </AbsoluteFill>}

      {/* the turn: istighfar counted on the joints */}
      {f >= S(7) && f < S(11) && <AbsoluteFill style={{opacity: win(S(7), S(11))}}>
        <div dir="rtl" lang="ar" style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: FONT_AR.title, fontWeight: 700, fontSize: 64,
          lineHeight: 1.6, color: gold, textShadow: '0 0 20px rgba(232,191,104,0.35)', opacity: prog(f, S(7) + 6, 10) * (1 - win(S(9), S(10)))}}>{p.istighfar}</div>
        <Lbl st={st} text={p.hadith1} x={360} y={492} o={win(S(8), S(9))} size={13} />
        <div style={{position: 'absolute', right: 70, top: 1130, fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 46, color: gold, opacity: prog(f, C0, 8)}}>
          <span style={{fontSize: 30, marginRight: 4}}>×</span>{countNo}</div>
        {win(S(9), S(10)) > 0 && <AbsoluteFill style={{opacity: win(S(9), S(10))}}>
          <WordGloss f={f} start={S(9) + 4} step={22} words={GLOSS} y={452} arabic={FONT_AR.amiri} latin={st.serifItalic} color={st.text} accent={gold} size={54} />
          <Lbl st={st} text={p.hadith2} x={360} y={606} size={12} />
        </AbsoluteFill>}
      </AbsoluteFill>}

      {/* CTA */}
      {oCTA > 0 && <AbsoluteFill style={{opacity: oCTA}}>
        <div style={{position: 'absolute', left: 360, top: 640, transform: `translate(-50%,-50%) translateY(${(1 - sendT) * 16}px)`, opacity: sendT,
          display: 'flex', alignItems: 'center', gap: 14, padding: '16px 34px', borderRadius: 40, background: gold, color: '#021510',
          fontFamily: st.serif, fontWeight: 700, fontSize: 30, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M2 11 L22 2 L13 22 L11 13 Z" fill="#021510" /></svg>
          Send
        </div>
      </AbsoluteFill>}

      {/* title last, then the loop closes on the first frame's touch */}
      {titleO > 0 && <AbsoluteFill style={{opacity: titleO}}>
        <MaskReveal f={f} start={E(11) + 6} y={470} height={70} line={gold} lineW={460}>
          <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 46, color: gold}}>{p.title}</span>
        </MaskReveal>
      </AbsoluteFill>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={capAt(i)} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
