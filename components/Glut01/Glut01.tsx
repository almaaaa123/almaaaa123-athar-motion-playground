import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Figure, mix, Pose, pt, toWorld} from '../shared/figure';
import {Host} from '../shared/Host';
import {StarField} from '../shared/looks';
import {Cap, Stage, stageFor} from '../shared/paths';
import {CURVES, ease, Grain, MaskReveal, NightSky} from '../shared/reelSkill';
import {Glut01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import voiceOver from './glut01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // spoken word k of sentence i

type P = {x: number; y: number};
const lerp = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const INK = '#f4fff9';
const FILL = '#04231a';
const DIM = '#2f6b55';
const SOFT = '#9fc7b4';

// ---------- the standing figure (shared line art) ----------
const STAND: Pose = {head: pt(-2, -403), neck: pt(2, -357), hip: pt(0, -212), knee: pt(-6, -113), ankle: pt(-10, -14), toe: pt(-42, -4),
  elbow: pt(-2, -288), wrist: pt(-18, -222), round: 0.15, chair: 0};
const BEND: Pose = {head: pt(-34, -374), neck: pt(-20, -330), hip: pt(30, -185), knee: pt(-30, -110), ankle: pt(-10, -14), toe: pt(-42, -4),
  elbow: pt(-40, -268), wrist: pt(-70, -232), round: 0.25, chair: 0};
/** where the doors sit on the body (local units, along the muscles) */
const bodyDoors = (p: Pose) => {
  const sh = lerp(p.neck, p.hip, 0.1);
  const segs: [P, P, number][] = [[p.hip, p.knee, 12], [p.knee, p.ankle, 7], [lerp(p.neck, p.hip, 0.15), p.hip, 9], [sh, p.elbow, 5], [p.elbow, p.wrist, 4]];
  const out: P[] = [];
  segs.forEach(([a, b, n], si) => {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n, q = lerp(a, b, t);
      const d = {x: b.x - a.x, y: b.y - a.y}, len = Math.hypot(d.x, d.y) || 1, j = (((i * 7 + si * 3) % 5) - 2) * 4;
      out.push({x: q.x + (-d.y / len) * j, y: q.y + (d.x / len) * j});
    }
  });
  return out; // the first 12 are the thigh
};

/** a door: closed is a gold outline; open swings the leaf aside and lets the light through */
const Door: React.FC<{x: number; y: number; s?: number; open: number; gold: string; o?: number}> = ({x, y, s = 1, open, gold, o = 1}) => (
  o <= 0 ? null : <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    {open > 0 && <rect x={-14} y={-18} width={28} height={36} rx={4} fill={gold} opacity={0.35 * open} style={{filter: 'blur(6px)'}} />}
    <rect x={-8} y={-12} width={16} height={24} rx={2} fill={open > 0 ? gold : FILL} fillOpacity={open > 0 ? 0.5 * open : 1} stroke={gold} strokeWidth={2} />
    <rect x={-8} y={-12} width={16 * (1 - 0.8 * open)} height={24} rx={2} fill={FILL} stroke={gold} strokeWidth={2} />
    <circle cx={-8 + 16 * (1 - 0.8 * open) - 4} cy={1} r={1.6} fill={gold} />
  </g>
);
/** glucose: a small hexagon ring */
const Hex: React.FC<{x: number; y: number; r?: number; gold: string; o?: number}> = ({x, y, r = 9, gold, o = 1}) => (
  <polygon points={Array.from({length: 6}, (_, i) => `${x + r * Math.cos(Math.PI / 6 + (i * Math.PI) / 3)},${y + r * Math.sin(Math.PI / 6 + (i * Math.PI) / 3)}`).join(' ')}
    fill={gold} fillOpacity={0.25} stroke={gold} strokeWidth={2} opacity={o} />
);

// ---------- zoom 1: the four quadriceps (front view of the thigh) ----------
const QUADS = [
  {id: 'VASTUS LATERALIS', d: 'M268 475 C238 600 246 800 306 928 C326 860 326 650 318 482 Z', lx: 150, ly: 640, ax: 262, ay: 640},
  {id: 'RECTUS FEMORIS', d: 'M338 458 C318 600 328 800 360 938 C392 800 402 600 382 458 Z', lx: 360, ly: 400, ax: 360, ay: 470},
  {id: 'VASTUS MEDIALIS', d: 'M422 648 C462 718 462 858 412 940 C382 878 392 738 422 648 Z', lx: 575, ly: 820, ax: 448, ay: 800},
  {id: 'VASTUS INTERMEDIUS · DEEP', d: 'M326 520 C310 650 322 820 352 900 C384 820 398 650 390 520 Z', lx: 560, ly: 560, ax: 392, ay: 580, deep: true},
];
const Quads: React.FC<{st: Stage; f: number; on: number[]; labels: number; glow?: number; gold: string; squeeze?: number}> = ({st, on, labels, glow = 0, gold, squeeze = 0}) => (
  <>
    <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
      <g transform={`translate(360 700) scale(${1 + 0.04 * squeeze} ${1 - 0.03 * squeeze}) translate(-360 -700)`}>
        <path d="M252 452 C232 600 250 820 298 962 L422 962 C470 820 486 600 470 452 C420 432 300 432 252 452 Z" fill={FILL} stroke={INK} strokeWidth={3.5}
          style={{filter: 'drop-shadow(0 0 8px rgba(220,255,240,0.45))'}} />
        {[3, 0, 1, 2].map((i) => {
          const q = QUADS[i], v = on[i] ?? 0;
          return <g key={i}>
            <path d={q.d} fill={v > 0 ? gold : '#0b3a2b'} fillOpacity={q.deep ? 0.12 + 0.18 * v : 0.16 + 0.36 * v + 0.25 * glow} stroke={v > 0 ? gold : DIM}
              strokeWidth={q.deep ? 2 : 2.5} strokeDasharray={q.deep ? '7 6' : undefined} style={v > 0.5 ? {filter: `drop-shadow(0 0 8px ${gold})`} : undefined} />
            {!q.deep && [0.3, 0.5, 0.7].map((t) => <path key={t} d={q.d} fill="none" stroke={INK} strokeOpacity={0.08} strokeWidth={1}
              transform={`translate(${q.ax} ${700}) scale(${t} 1) translate(${-q.ax} ${-700})`} />)}
          </g>;
        })}
        <circle cx={360} cy={984} r={26} fill={FILL} stroke={INK} strokeWidth={3} />
      </g>
      {QUADS.map((q, i) => labels > 0 && (on[i] ?? 0) > 0 ? <line key={i} x1={q.ax} y1={q.ay} x2={q.lx + (q.lx < 360 ? 60 : q.lx > 360 ? -70 : 0)} y2={q.ly + (q.lx === 360 ? 12 : 0)}
        stroke={gold} strokeOpacity={0.6 * labels * on[i]} strokeWidth={1.5} /> : null)}
      {QUADS.map((q, i) => (on[i] ?? 0) > 0 ? <text key={`n${i}`} x={q.ax} y={q.ay + 46} textAnchor="middle" fontSize={30} fontWeight={700} fill={gold}
        opacity={Math.min(1, on[i]) * (1 - labels * 0)} style={{fontFamily: st.serif}}>{i + 1}</text> : null)}
    </svg>
    {QUADS.map((q, i) => labels > 0 && (on[i] ?? 0) > 0 ? <div key={i} style={{position: 'absolute', left: q.lx, top: q.ly, transform: 'translate(-50%,-50%)', whiteSpace: 'nowrap',
      opacity: labels * on[i], fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.18em', color: gold, textAlign: 'center', lineHeight: '17px'}}>
      {q.id.split(' · ')[0].split(' ').map((w, k) => <div key={k}>{w}</div>)}{q.deep && <div style={{color: SOFT}}>DEEP</div>}</div> : null)}
  </>
);

const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = SOFT, size = 15}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.26em', color}}>{text}</div>
);
const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; gold: string; filled?: boolean; size?: number}> = ({st, text, x, y, o, gold, filled, size = 14}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '8px 18px', borderRadius: 30, border: `1.5px solid ${gold}`, background: filled ? gold : 'rgba(232,191,104,0.14)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.2em', color: filled ? '#021510' : gold}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 50, right: 50, top: 1066, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: SOFT}}>
    {text}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span>
  </div>
);
const Bookmark: React.FC<{size: number; color: string}> = ({size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path d="M6 3 H18 V21 L12 16.5 L6 21 Z" fill={color} /></svg>
);

export const Glut01: React.FC<Glut01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const moves = p.moves.split(',').map((x) => x.trim());
  const N = VO_SENT.length;
  const END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  /** a zoom level: enters growing from small ('in'), shrinking from big ('out') or fading; leaves the same ways */
  const level = (enter: number, exit: number, inMode: 'in' | 'out' | 'fade', outMode: 'in' | 'out' | 'fade') => {
    if (f < enter - 1 || f >= exit + 13) return {o: 0, s: 1};
    const tIn = prog(f, enter, 14, EASE.out), tOut = prog(f, exit, 12, EASE.in);
    const sIn = inMode === 'in' ? 0.3 + 0.7 * tIn : inMode === 'out' ? 3 - 2 * tIn : 1;
    const sOut = outMode === 'in' ? 1 + 3.5 * tOut : outMode === 'out' ? 1 - 0.7 * tOut : 1;
    return {o: tIn * (1 - tOut), s: sIn * sOut};
  };
  const bodyA = level(-30, S(1) - 8, 'fade', 'in');
  const quads = level(S(1) - 6, S(2) - 8, 'in', 'in');
  const bundle = level(S(2) - 6, S(3) - 8, 'in', 'in');
  const fibre = level(S(3) - 6, S(9) - 8, 'in', 'out');
  const bodyB = level(S(9) - 6, S(11) - 6, 'out', 'fade');
  const test = level(S(11) - 4, S(14) - 6, 'fade', 'fade');
  const card = level(S(14) - 4, S(18) - 6, 'fade', 'fade');
  const bodyC = level(S(18) - 4, END + 60, 'out', 'fade');

  // ---- the body: placement and pose ----
  const K: [number, number, number, number][] = [
    [0, 400, 1060, 1.7], [S(9) - 8, 400, 1060, 1.7], [S(9) - 6, 290, 1050, 1.4], [S(11), 290, 1050, 1.4],
    [S(18) - 6, 300, 1050, 1.45], [END - 26, 300, 1050, 1.45], [END - 4, 400, 1060, 1.7],
  ];
  const at = (col: 1 | 2 | 3) => interpolate(f, K.map((k) => k[0]), K.map((k) => k[col]), {...clamp, easing: EASE.inOut});
  const bx = at(1), by = at(2), bs = at(3);
  const bend = f < S(1) ? wave01(prog(f, W(0, 10) - 4, 26, (t) => t)) : f >= S(18) && f < S(19) ? wave01(prog(f, W(18, 0), 24, (t) => t)) : 0;
  const pose = mix(STAND, BEND, EASE.inOut(bend));
  const doorsB = bodyDoors(pose);
  const thighDoor = lerp(pose.hip, pose.knee, 0.45);
  const tdW = toWorld(thighDoor, bx, by, bs);
  const hookOpen = f < S(1) ? prog(f, W(0, 8), 10) : 0;
  const nDots = f >= S(9) && f < S(11) ? interpolate(f, [W(9, 0), E(9)], [0, doorsB.length], clamp) : f >= S(18) ? (f < END - 26 ? doorsB.length : doorsB.length * (1 - prog(f, END - 26, 16))) : 0;
  const dotsOpen = f >= S(9) && f < S(11) ? prog(f, W(10, 2), 10) : f >= S(18) ? prog(f, W(18, 2), 10) * (1 - prog(f, END - 26, 12)) : 0;
  const bodyThigh = f >= S(18) ? prog(f, S(18), 12) * (1 - prog(f, END - 26, 14)) : 0;
  const push = f < S(1) ? 1 + 0.18 * ease(f, 0, S(1) - 8, CURVES.inOut) : 1; // the hook leans in toward the door
  const bodyO = Math.max(bodyA.o, bodyB.o, bodyC.o), bodyS = (bodyA.o > 0 ? bodyA.s : bodyB.o > 0 ? bodyB.s : bodyC.s) * push;

  // ---- zoom 1 ----
  const quadOn = [0, 1, 2, 3].map((i) => prog(f, W(1, 3) + i * 7, 8));
  const quadLabels = prog(f, W(1, 5), 10);

  // ---- zoom 2: bundle, fibres, a hair ----
  const fasc = prog(f, W(2, 5), 12), fibres = ease(f, W(2, 7), 16, CURVES.inOut), hair = prog(f, W(2, 11), 10);

  // ---- zoom 3: the fibre and its doors ----
  const doorIn = (i: number) => pop(f, W(3, 7) + i * 3, 8, 1.3);
  const sink = f >= S(5) ? ease(f, W(5, 5), 16, CURVES.inOut) * (1 - ease(f, W(6, 6), 16, CURVES.inOut)) : 0; // down into the cell, then back up
  const opened = f >= S(6) ? prog(f, W(6, 11), 10) : 0;
  const squeeze = f >= S(6) && f < S(9) ? ease(f, W(6, 3), 12, CURVES.inOut) * (1 - 0.6 * prog(f, S(8), 20)) : 0;
  const flow = f >= W(7, 3) ? 1 : 0;
  const DOORS = 7, dx = (i: number) => 132 + i * 76;

  // ---- self-test, save card ----
  const hold = f >= S(12) ? prog(f, W(12, 0), S(14) - 8 - W(12, 0), (t) => t) : 0;
  const testSqueeze = f >= S(12) && f < S(14) ? ease(f, W(12, 0), 10, CURVES.inOut) * (1 - prog(f, S(14) - 10, 8)) : 0;
  const ticks = [S(15), S(16), S(17)].map((t) => pop(f, t + 2, 10, 1.3));

  const oCTA = win(S(19), E(19) + 6);
  const sendT = prog(f, S(19) + 2, 10);
  const titleO = f >= E(19) ? prog(f, E(19) + 4, 8) * (1 - prog(f, END - 30, 8)) : 0;

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <NightSky />
      <StarField n={50} color="#eafff4" maxY={760} />

      {/* ---- the body (hook, zoom out, payoff) ---- */}
      {bodyO > 0 && <AbsoluteFill style={{opacity: bodyO, transform: `scale(${bodyS})`, transformOrigin: `${tdW.x}px ${tdW.y}px`}}>
        <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
          <Figure x={bx} y={by} s={bs} p={pose} gold={gold} m={{glow: 0, glowColor: gold, bare: true, thigh: 0.25 * hookOpen * (f < S(1) ? 1 : 0) + 0.8 * bodyThigh}} />
          {doorsB.slice(0, Math.floor(nDots)).map((q, i) => {
            const w = toWorld(q, bx, by, bs);
            return <Door key={i} x={w.x} y={w.y} s={0.55} open={dotsOpen} gold={gold} o={pop(f, (f < S(18) ? W(9, 0) : S(18)) + i * 0.6, 6, 1.3)} />;
          })}
          {f < S(1) && [0, 1].map((i) => {
            const t = ((f + i * 22) % 44) / 44;
            return <circle key={`h${i}`} cx={tdW.x} cy={tdW.y} r={22 + 46 * t} fill="none" stroke={gold} strokeWidth={2.5} opacity={(1 - t) * 0.8} />;
          })}
          {(f < S(9) || f >= END - 30) && <Door x={tdW.x} y={tdW.y} s={f < S(9) ? 1.6 : 1.6} open={f < S(1) ? hookOpen : 0} gold={gold} o={f < S(9) ? 1 : prog(f, END - 30, 10)} />}
          {f < S(1) && hookOpen > 0 && [0, 1, 2].map((i) => {
            const t = ((f - W(0, 8)) / 24 + i / 3) % 1;
            return <Hex key={i} x={tdW.x + 90 * (1 - t)} y={tdW.y - 50 * (1 - t)} gold={gold} o={hookOpen * (1 - t)} />;
          })}
        </svg>
        {bodyB.o > 0 && <>
          <div style={{position: 'absolute', left: 545, top: 640, transform: 'translate(-50%,-50%)', textAlign: 'center', opacity: prog(f, W(9, 3), 10)}}>
            <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 120, lineHeight: 1, color: gold}}>⅓</div>
            <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.22em', color: SOFT, lineHeight: '20px'}}>OF YOUR BODY<br />WEIGHT IS MUSCLE</div>
          </div>
          <Source st={st} text={p.source2} o={1} />
        </>}
      </AbsoluteFill>}
      {f < S(1) && <Lbl st={st} text="ZOOM IN" x={tdW.x + 110} y={tdW.y - 20} o={win(E(0) - 2, S(1) + 4)} color={gold} size={14} />}

      {/* ---- zoom 1: four muscles ---- */}
      {quads.o > 0 && <AbsoluteFill style={{opacity: quads.o, transform: `scale(${quads.s})`, transformOrigin: '360px 700px'}}>
        <Quads st={st} f={f} on={quadOn} labels={quadLabels} gold={gold} />
        <Lbl st={st} text="QUADRICEPS" x={360} y={1030} o={quadLabels} color={gold} size={14} />
      </AbsoluteFill>}

      {/* ---- zoom 2: bundles of fibres, thinner than a hair ---- */}
      {bundle.o > 0 && <AbsoluteFill style={{opacity: bundle.o, transform: `scale(${bundle.s})`, transformOrigin: '400px 610px'}}>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <path d="M150 500 L610 500 A40 110 0 0 1 610 720 L150 720" fill={FILL} stroke={INK} strokeWidth={3} style={{filter: 'drop-shadow(0 0 8px rgba(220,255,240,0.4))'}} />
          {Array.from({length: 10}, (_, i) => (
            <rect key={i} x={150} y={512 + i * 20.5} width={460 * fibres} height={15} rx={7.5} fill="#0b3a2b" stroke={gold} strokeOpacity={0.55 * fibres} strokeWidth={1.5} />
          ))}
          <ellipse cx={150} cy={610} rx={40} ry={110} fill="#0b3a2b" stroke={INK} strokeWidth={3} />
          {Array.from({length: 19}, (_, i) => {
            const col = i % 3, row = Math.floor(i / 3);
            return <circle key={i} cx={128 + col * 22 + (row % 2) * 11} cy={530 + row * 26} r={9} fill={gold} fillOpacity={0.25} stroke={gold} strokeWidth={1.5} opacity={fasc * (i < 19 ? 1 : 0)} />;
          })}
          {hair > 0 && <g opacity={hair}>
            <rect x={150} y={820} width={460} height={15} rx={7.5} fill="#0b3a2b" stroke={gold} strokeWidth={2} />
            <rect x={150} y={880} width={460} height={22} rx={11} fill="#5a4a36" stroke={SOFT} strokeWidth={2} />
          </g>}
        </svg>
        <Lbl st={st} text="BUNDLE OF FIBRES" x={380} y={470} o={fasc} color={gold} size={13} />
        <Lbl st={st} text="ONE FIBRE" x={380} y={800} o={hair} color={gold} size={12} />
        <Lbl st={st} text="ONE HAIR" x={380} y={930} o={hair} size={12} />
      </AbsoluteFill>}

      {/* ---- zoom 3: one fibre and its doors ---- */}
      {fibre.o > 0 && <AbsoluteFill style={{opacity: fibre.o, transform: `scale(${fibre.s})`, transformOrigin: '360px 700px'}}>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          {/* the blood outside, with sugar */}
          {Array.from({length: 9}, (_, i) => {
            const phase = (f / 70 + i / 9) % 1, door = i % DOORS;
            const x0 = 90 + ((i * 83) % 540), y0 = 470 + ((i * 37) % 90);
            const inFlow = flow && opened > 0.5;
            const tx = dx(door), t = inFlow ? phase : 0;
            const x = inFlow ? x0 + (tx - x0) * Math.min(1, t * 1.6) : x0 + 12 * Math.sin(f / 14 + i);
            const yBounce = !inFlow && f >= S(5) ? 592 - 26 * Math.abs(Math.sin(f / 10 + i)) : y0 + 8 * Math.cos(f / 17 + i);
            const y = inFlow ? (t < 0.62 ? y0 + (600 - y0) * (t / 0.62) : 600 + (t - 0.62) * 600) : Math.min(yBounce, 590);
            return <Hex key={i} x={x} y={y} gold={gold} o={f >= S(3) ? prog(f, S(3) + 4 + i * 2, 8) * (inFlow && t > 0.85 ? (1 - t) / 0.15 : 1) : 0} />;
          })}
          {/* the fibre */}
          <g transform={`translate(360 750) scale(${1 - 0.12 * squeeze} ${1 + 0.06 * squeeze}) translate(-360 -750)`}>
            <rect x={60} y={600} width={600} height={300} rx={40} fill={FILL} stroke={INK} strokeWidth={3.5} style={{filter: 'drop-shadow(0 0 8px rgba(220,255,240,0.45))'}} />
            {Array.from({length: 22}, (_, i) => <rect key={i} x={86 + i * 26} y={618} width={12} height={264} rx={4} fill={i % 2 ? '#0b3a2b' : '#123f30'} />)}
          </g>
          {Array.from({length: DOORS}, (_, i) => {
            const x = dx(i), y = 600 + 110 * sink;
            return <g key={i}>
              {sink > 0.05 && <circle cx={x} cy={y} r={22} fill="none" stroke={gold} strokeOpacity={0.5 * sink} strokeWidth={1.5} />}
              <Door x={x} y={y} s={1.25} open={opened} gold={gold} o={doorIn(i)} />
            </g>;
          })}
        </svg>
        <Lbl st={st} text="BLOOD · SUGAR" x={360} y={448} o={prog(f, S(3) + 4, 8)} size={13} />
        <Lbl st={st} text="INSIDE THE FIBRE" x={360} y={930} o={prog(f, S(3) + 4, 8)} size={13} />
        {f >= S(4) && f < S(5) + 4 && <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', opacity: win(W(4, 3), S(5) + 4)}}>
          <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 64, lineHeight: 1, color: gold, transform: `scale(${pop(f, W(4, 3), 10, 1.15)})`}}>GLUT4</div>
          <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.22em', color: SOFT, marginTop: 8}}>GLUCOSE TRANSPORTER 4</div>
        </div>}
        <Pill st={st} text="WAITING INSIDE" x={360} y={985} o={win(W(5, 5), S(6))} gold={SOFT} />
        <Pill st={st} text="SQUEEZE" x={360} y={985} o={win(W(6, 3), W(6, 10))} gold={gold} />
        <Pill st={st} text="DOORS OPEN" x={360} y={985} o={win(W(6, 10), S(7))} gold={gold} filled />
        <Pill st={st} text="WITHOUT WAITING FOR INSULIN" x={360} y={985} o={win(W(7, 6), S(8))} gold={gold} filled />
        {f >= S(8) && f < S(9) && <AbsoluteFill style={{opacity: win(S(8), S(9))}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <circle cx={360} cy={985} r={30} fill="none" stroke={SOFT} strokeWidth={3} />
            <line x1={360} y1={985} x2={360 + 22 * Math.sin((f - S(8)) / 5)} y2={985 - 22 * Math.cos((f - S(8)) / 5)} stroke={gold} strokeWidth={3} strokeLinecap="round" />
          </svg>
          <Lbl st={st} text="FOR HOURS AFTER" x={360} y={1036} color={gold} size={13} />
        </AbsoluteFill>}
        <Source st={st} text={p.source1} o={f >= S(6) && f < S(8) ? 1 : 0} />
      </AbsoluteFill>}

      {/* ---- self-test: squeeze your thigh ---- */}
      {test.o > 0 && <AbsoluteFill style={{opacity: test.o}}>
        <AbsoluteFill style={{transform: 'translate(-110px, 40px) scale(0.72)', transformOrigin: '360px 700px'}}>
          <Quads st={st} f={f} on={[1, 1, 1, 0.5].map((v) => v * testSqueeze)} labels={0} glow={testSqueeze} gold={gold} squeeze={testSqueeze} />
          {testSqueeze > 0 && <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
            {Array.from({length: 8}, (_, i) => <Door key={i} x={300 + (i % 2) * 70 + (i > 3 ? 20 : 0)} y={560 + Math.floor(i / 2) * 90} s={0.9} open={prog(f, W(12, 0) + 10 + i * 3, 8)} gold={gold} />)}
          </svg>}
        </AbsoluteFill>
        <Pill st={st} text="TRY IT NOW" x={360} y={460} o={win(S(11), S(12) + 4)} gold={gold} filled size={16} />
        {f >= S(12) && <svg width={720} height={1280} style={{position: 'absolute'}}>
          <circle cx={250} cy={480} r={40} fill="none" stroke={DIM} strokeWidth={6} />
          <circle cx={250} cy={480} r={40} fill="none" stroke={gold} strokeWidth={6} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 40 * hold} 400`} transform="rotate(-90 250 480)" />
          {f >= S(13) && [0, 1, 2].map((i) => {
            const t = ((f - S(13)) / 24 + i / 3) % 1;
            return <circle key={i} cx={250} cy={720} r={60 + 120 * t} fill="none" stroke={gold} strokeWidth={2.5} opacity={(1 - t) * win(S(13), S(14))} />;
          })}
        </svg>}
        <Lbl st={st} text="5 SEC" x={250} y={480} o={f >= S(12) ? 1 : 0} color={gold} size={14} />
        <Host pose="lunge-present" x={560} bottom={1050} h={470} enter={S(11) - 4} exit={S(14) - 8} />
      </AbsoluteFill>}

      {/* ---- the save card: three ways to open them ---- */}
      {card.o > 0 && <AbsoluteFill style={{opacity: card.o}}>
        <div style={{position: 'absolute', left: 50, top: 470, width: 400, padding: '28px 28px 22px', borderRadius: 24, border: `1.5px solid ${gold}`,
          background: 'rgba(4,35,26,0.88)', boxShadow: `0 0 30px rgba(232,191,104,0.18)`, transform: `translateY(${(1 - prog(f, S(14), 12)) * 20}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.22em', color: gold}}>
            OPEN THE DOORS <Bookmark size={26} color={gold} />
          </div>
          <div style={{height: 1, background: `${gold}55`, margin: '16px 0 10px'}} />
          {moves.map((m, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0', fontFamily: st.serif, fontSize: 27, color: ticks[i] > 0 ? st.text : SOFT}}>
              <div style={{width: 30, height: 30, borderRadius: 8, border: `2px solid ${gold}`, background: ticks[i] > 0 ? gold : 'transparent', flex: 'none',
                display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${ticks[i] > 0 ? ticks[i] : 1})`}}>
                {ticks[i] > 0 && <svg width={20} height={20} viewBox="0 0 24 24"><path d="M4 12 L10 18 L20 6" fill="none" stroke="#021510" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg>}
              </div>
              {m}
            </div>
          ))}
        </div>
        <Host pose="clipboard-cheer" x={590} bottom={1050} h={480} enter={S(14) - 4} exit={S(18) - 8} />
        <Source st={st} text={p.source3} o={win(S(17), S(18))} />
      </AbsoluteFill>}

      {/* CTA: save */}
      {oCTA > 0 && <AbsoluteFill style={{opacity: oCTA}}>
        <div style={{position: 'absolute', left: 545, top: 700, transform: `translate(-50%,-50%) translateY(${(1 - sendT) * 16}px) scale(${1 + 0.05 * Math.sin((f - S(19)) / 4) * sendT})`, opacity: sendT,
          display: 'flex', alignItems: 'center', gap: 12, padding: '16px 34px', borderRadius: 40, background: gold, color: '#021510',
          fontFamily: st.serif, fontWeight: 700, fontSize: 30, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>
          <Bookmark size={28} color="#021510" /> Save
        </div>
      </AbsoluteFill>}

      {/* title last, then the loop closes on the first frame's single door */}
      {titleO > 0 && <AbsoluteFill style={{opacity: titleO}}>
        <MaskReveal f={f} start={E(19) + 6} y={400} height={76} line={gold} lineW={520}>
          <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 50, color: gold}}>{p.title}</span>
        </MaskReveal>
      </AbsoluteFill>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={VO_LINES[i].at} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};

/** 0 → 1 → 0 */
function wave01(t: number) { return Math.sin(Math.PI * Math.max(0, Math.min(1, t))); }
