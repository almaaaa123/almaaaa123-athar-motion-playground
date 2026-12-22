import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {CHAIR, Figure, mix, Pose, pt, toWorld} from '../shared/figure';
import {Host} from '../shared/Host';
import {StarField} from '../shared/looks';
import {Cap, Stage, stageFor} from '../shared/paths';
import {CURVES, ease, Glitch, Grain, MaskReveal, NightSky} from '../shared/reelSkill';
import {Squat01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import voiceOver from './squat01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // spoken word k of sentence i

type P = {x: number; y: number};
const lerp = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const AMBER = '#e5895c';
const IDLE = '#6f9c88';

// ---------- the chair squat: poses between sitting (u = 0) and standing (u = 1) ----------
const HALF: Pose = {head: pt(-96, -340), neck: pt(-74, -300), hip: pt(10, -178), knee: pt(-64, -108), ankle: pt(-72, -14), toe: pt(-104, -4),
  elbow: pt(-110, -250), wrist: pt(-160, -238), round: 0.3, chair: 1};
const STAND: Pose = {head: pt(-64, -403), neck: pt(-60, -357), hip: pt(-62, -212), knee: pt(-68, -113), ankle: pt(-72, -14), toe: pt(-104, -4),
  elbow: pt(-64, -288), wrist: pt(-80, -222), round: 0.15, chair: 1};
// the hook: at seventy, hands on the knees, a push that doesn't get her up
const PUSH: Pose = {...CHAIR, head: pt(-74, -316), neck: pt(-46, -280), hip: pt(28, -134), elbow: pt(-26, -204), wrist: pt(-64, -140), round: 0.5};
const LIFT: Pose = {...CHAIR, head: pt(-98, -326), neck: pt(-70, -292), hip: pt(14, -160), knee: pt(-66, -118), elbow: pt(-40, -206), wrist: pt(-66, -130), round: 0.5};
const TABLE_X = -175, TABLE_HAND: P = {x: -132, y: -240};

const squatPose = (u: number, hands = 0, table = 0): Pose => {
  const b = u < 0.5 ? mix(CHAIR, HALF, u * 2) : mix(HALF, STAND, (u - 0.5) * 2);
  const sh = lerp(b.neck, b.hip, 0.1);
  let wrist = b.wrist, elbow = b.elbow;
  if (hands > 0) { // hands on the knees
    const w2 = {x: b.knee.x + 4, y: b.knee.y - 14};
    wrist = lerp(wrist, w2, hands); elbow = lerp(elbow, {x: (sh.x + w2.x) / 2 + 24, y: (sh.y + w2.y) / 2 - 6}, hands);
  }
  if (table > 0) { // a hand on the table
    wrist = lerp(wrist, TABLE_HAND, table); elbow = lerp(elbow, {x: (sh.x + TABLE_HAND.x) / 2 + 12, y: (sh.y + TABLE_HAND.y) / 2 + 16}, table);
  }
  return {...b, wrist, elbow};
};
const wave = (t: number) => 0.5 - 0.5 * Math.cos(2 * Math.PI * t); // 0 → 1 → 0 over one rep

const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.26em', color}}>{text}</div>
);
const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; gold: string; filled?: boolean; size?: number}> = ({st, text, x, y, o, gold, filled, size = 14}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '8px 18px', borderRadius: 30, border: `1.5px solid ${gold}`, background: filled ? gold : 'rgba(232,191,104,0.14)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.2em', color: filled ? '#021510' : gold}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 50, right: 50, top: 1066, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: '#9fc7b4'}}>
    {text}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span>
  </div>
);

/** a point along a polyline, by length */
const along = (pts: P[], t: number): P => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
  let d = Math.max(0, Math.min(1, t)) * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) return lerp(pts[i], pts[i + 1], d / seg[i]); d -= seg[i]; }
  return pts[pts.length - 1];
};

export const Squat01: React.FC<Squat01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const N = VO_SENT.length;
  const END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  const REWIND = W(0, 8), RISE = W(0, 10); // "built" rewinds the years; "one move" stands her up
  const LOOP = END - 2; // after the title she sits again, as on the first frame

  // ---- the pose ----
  let pose: Pose = CHAIR, strain = 0;
  if (f < REWIND) { // the hook: pushes that don't get her up
    const ph = (f % 34) / 34;
    if (ph < 0.3) pose = mix(CHAIR, PUSH, EASE.inOut(ph / 0.3));
    else if (ph < 0.6) pose = mix(PUSH, LIFT, EASE.inOut((ph - 0.3) / 0.3));
    else pose = mix(LIFT, CHAIR, EASE.in((ph - 0.6) / 0.4));
    strain = ph > 0.25 && ph < 0.7 ? 1 : 0;
    const tr = strain * Math.sin(f * 2.4) * 2.5; // the tremble
    pose = {...pose, hip: {x: pose.hip.x + tr, y: pose.hip.y}, wrist: {x: pose.wrist.x, y: pose.wrist.y + tr}};
  } else {
    let u = 0, hands = 0, table = 0;
    if (f < S(1)) u = ease(f, RISE, 26, CURVES.inOut);
    else if (f < S(2)) u = 1 - wave(prog(f, S(1) + 2, E(1) - S(1) + 4, (t) => t));
    else if (f < S(5)) u = 1;
    else if (f < S(8)) u = 1 - ease(f, W(5, 2), 18, CURVES.inOut);
    else if (f < S(11)) { // the self-test: five sit-to-stands
      const t = (f - S(9) - 2) / ((E(10) - S(9)) / 5);
      u = f < S(9) + 2 ? 0 : t >= 5 ? 0 : wave(t % 1);
      hands = f >= S(10) - 6 ? prog(f, S(10) - 6, 8) : 0;
    } else if (f < S(12)) u = 0;
    else if (f < S(14)) { // the dose: stand, then down for three, up for one
      const t0 = S(12) + 16, per = 48;
      if (f < t0) u = ease(f, S(12), 16, CURVES.inOut);
      else { const ph = ((f - t0) % per) / per; u = ph < 0.75 ? 1 - EASE.inOut(ph / 0.75) : EASE.out((ph - 0.75) / 0.25); }
      if (f >= E(13) - 6) u = Math.max(u, prog(f, E(13) - 6, 10));
    } else if (f < S(16)) { // the gentler version: shallow, a hand on the table
      table = prog(f, W(15, 1), 12);
      const t = (f - S(14) - 4) / ((E(15) - S(14)) / 3);
      u = t < 0 || t >= 3 ? 1 : 1 - 0.55 * wave(t % 1);
    } else if (f < S(17)) u = f < W(16, 1) ? 1 - ease(f, S(16) - 10, 14, CURVES.inOut) : ease(f, W(16, 1), 20, CURVES.inOut);
    else u = 1 - ease(f, LOOP - 14, 14, CURVES.inOut);
    pose = squatPose(u, hands, table);
  }

  // ---- where she sits: [frame, x, ground y, scale] ----
  const K: [number, number, number, number][] = [
    [0, 290, 1000, 1.2], [S(2) - 8, 290, 1000, 1.2], [S(2) + 8, 330, 1010, 1.25], [S(5), 330, 1010, 1.25],
    [S(8) - 8, 250, 1010, 1.1], [S(14) - 6, 250, 1010, 1.1], [S(14) + 8, 310, 1010, 1.1], [S(16) - 10, 310, 1010, 1.1], [S(16) + 6, 290, 1000, 1.2], [END, 290, 1000, 1.2],
  ];
  const at = (col: 1 | 2 | 3) => interpolate(f, K.map((k) => k[0]), K.map((k) => k[col]), {...clamp, easing: EASE.inOut});
  const fx = at(1), fy = at(2), fs = at(3);
  const figO = f < S(6) ? (f < REWIND ? 0.78 : 1) : f < S(8) ? 1 - prog(f, S(6) - 2, 8) + prog(f, S(8) - 8, 8) : 1;
  const figOn = f < S(6) || f >= S(8) - 8;

  // ---- the muscles and the sink ----
  const thighOn = f >= W(2, 1) && f < S(6) ? prog(f, W(2, 1), 10) : 0;
  const sinkFill = prog(f, W(4, 6), 22);
  const idle = f >= S(5) ? prog(f, W(5, 7), 14) : 0;
  const thighColor = idle > 0.5 ? IDLE : gold;
  const thigh = thighOn * (f < S(4) ? 0.55 : 0.55 + 0.45 * sinkFill) * (1 - 0.5 * idle);

  // sugar from the meal into the legs (world coordinates)
  const belly = toWorld({x: lerp(pose.neck, pose.hip, 0.7).x - 26, y: lerp(pose.neck, pose.hip, 0.7).y}, fx, fy, fs);
  const hipF = toWorld({x: pose.hip.x - 24, y: pose.hip.y + 6}, fx, fy, fs);
  const kneeP = toWorld(lerp(pose.hip, pose.knee, 0.85), fx, fy, fs);
  const plate: P = {x: 120, y: 560};
  const oSugar = f >= S(3) && f < S(5) ? prog(f, W(3, 2), 8) * (1 - prog(f, S(5) - 6, 6)) : 0;

  // ---- the age line (the map she finds herself on) ----
  const ageRoll = interpolate(f, [REWIND, REWIND + 16], [70, 40], {...clamp, easing: EASE.inOut});
  const ageO = f < REWIND + 22 ? 1 - prog(f, REWIND + 16, 6) : f >= LOOP - 16 ? prog(f, LOOP - 16, 12) : 0;
  const oBar = f < S(2) ? prog(f, RISE, 10) * (1 - prog(f, S(2) - 6, 6)) : win(S(16), S(17) + 4);
  const barFill = f < S(2) ? 0.12 : ease(f, W(16, 1), 26, CURVES.inOut) * 0.88 + 0.12;

  // ---- the study and the curve ----
  const oStudy = win(S(6), S(7));
  const ticks = interpolate(f, [W(6, 14), E(6) + 4], [0, 16], clamp);
  const oCurve = win(S(7) - 2, S(8));
  const drawLow = ease(f, W(7, 4), 20, CURVES.inOut);

  // ---- self-test, dose, gentler ----
  const reps = f >= S(9) ? Math.min(5, Math.floor((f - S(9) - 2) / ((E(10) - S(9)) / 5) + 0.5)) : 0;
  const oCount = win(S(9), S(11));
  const startLine = f >= S(11) && f < S(12) + 4 ? prog(f, S(11) + 2, 14) * (1 - prog(f, S(12) - 4, 8)) : 0;
  const oDose = win(S(12), S(14));
  const beat = f >= S(12) + 16 ? Math.floor(((f - S(12) - 16) % 48) / 12) : -1; // 0,1,2 down · 3 up
  const oThree = win(S(14), S(16));
  const threeN = f >= S(14) ? Math.min(3, Math.floor((f - S(14) - 4) / ((E(15) - S(14)) / 3) + 0.5)) : 0;

  const oCTA = win(S(17), E(17) + 6);
  const sendT = prog(f, S(17) + 2, 10);
  const titleO = f >= E(17) ? prog(f, E(17) + 4, 8) * (1 - prog(f, LOOP - 22, 8)) : 0;

  const stage = (
    <AbsoluteFill>
      <NightSky />
      <StarField n={50} color="#eafff4" maxY={760} />
      <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
        {/* the start line under the chair */}
        {startLine > 0 && <line x1={fx - 170 * fs} y1={fy + 8} x2={fx - 170 * fs + 300 * fs * startLine} y2={fy + 8} stroke={gold} strokeWidth={5} strokeLinecap="round" style={{filter: `drop-shadow(0 0 8px ${gold})`}} />}
        {figOn && <Figure x={fx} y={fy} s={fs} p={pose} gold={gold} o={figO}
          m={{glow: 0, glowColor: gold, thigh, thighColor, table: f >= S(14) ? win(W(15, 1) - 6, S(16)) : 0, tableX: TABLE_X}} />}
        {strain > 0 && f < REWIND && [0, 1, 2].map((i) => {
          const k = toWorld(pose.knee, fx, fy, fs);
          return <line key={i} x1={k.x - 30 + i * 22} y1={k.y - 70 - (i % 2) * 10} x2={k.x - 24 + i * 22} y2={k.y - 92 - (i % 2) * 10} stroke={AMBER} strokeWidth={3} strokeLinecap="round" opacity={0.85} />;
        })}
        {/* sugar: from the meal into the legs */}
        {oSugar > 0 && <g opacity={oSugar}>
          <circle cx={plate.x} cy={plate.y} r={34} fill="none" stroke="#9fc7b4" strokeWidth={3} />
          <circle cx={plate.x} cy={plate.y} r={20} fill="none" stroke="#9fc7b4" strokeOpacity={0.5} strokeWidth={2} />
          {Array.from({length: 12}, (_, i) => {
            const t = ((f - W(3, 2)) / 46 + i / 12) % 1;
            const q = along([plate, belly, hipF, kneeP], t);
            return <circle key={i} cx={q.x} cy={q.y} r={6} fill={gold} opacity={0.9 * Math.min(1, t * 6)} style={{filter: `drop-shadow(0 0 4px ${gold})`}} />;
          })}
        </g>}
        {/* idle: sugar stays in the blood */}
        {idle > 0 && f < S(6) + 4 && <g opacity={win(S(5), S(6) + 4)}>
          <rect x={590} y={620} width={44} height={300} rx={22} fill="none" stroke="#9fc7b4" strokeWidth={2.5} />
          <rect x={596} y={914 - 288 * (0.25 + 0.6 * idle)} width={32} height={288 * (0.25 + 0.6 * idle)} rx={16} fill={AMBER} opacity={0.85} />
          {Array.from({length: 7}, (_, i) => <circle key={i} cx={606 + (i % 2) * 12} cy={900 - i * 34 * idle} r={5} fill="#fff3cf" opacity={0.7 * idle} />)}
        </g>}
      </svg>
      {/* the age: seventy, then the years rewind */}
      {ageO > 0 && <div style={{position: 'absolute', left: 560, top: 640, transform: 'translate(-50%,-50%)', opacity: ageO, textAlign: 'center'}}>
        <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.3em', color: '#9fc7b4'}}>AGE</div>
        <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 130, lineHeight: 1, color: f < REWIND || f >= LOOP - 16 ? AMBER : gold}}>{f >= LOOP - 16 ? 70 : Math.round(ageRoll)}</div>
      </div>}
    </AbsoluteFill>
  );

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <Glitch f={f} start={REWIND - 2} dur={12} strength={1.2}>{stage}</Glitch>

      {/* rewind marks */}
      {f >= REWIND - 2 && f < REWIND + 14 && <Lbl st={st} text="◀◀  REWIND" x={560} y={520} o={1 - prog(f, REWIND + 8, 6)} color={gold} size={16} />}

      {/* the age line: today → seventy */}
      {oBar > 0 && <AbsoluteFill style={{opacity: oBar}}>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <line x1={120} y1={1120} x2={600} y2={1120} stroke="#2f6b55" strokeWidth={6} strokeLinecap="round" />
          <line x1={120} y1={1120} x2={120 + 480 * barFill} y2={1120} stroke={gold} strokeWidth={6} strokeLinecap="round" />
          <circle cx={120 + 480 * barFill} cy={1120} r={11} fill={gold} style={{filter: `drop-shadow(0 0 8px ${gold})`}} />
        </svg>
        <Lbl st={st} text="TODAY" x={120} y={1090} color={gold} size={13} />
        <Lbl st={st} text="70" x={600} y={1090} size={13} />
      </AbsoluteFill>}

      {/* the move, the muscles, the sink */}
      <Pill st={st} text="THE MOVE · CHAIR SQUAT" x={360} y={470} o={win(S(1), S(2))} gold={gold} />
      {f >= S(2) && f < S(3) + 4 && <>
        <Lbl st={st} text="HIPS" x={toWorld(pose.hip, fx, fy, fs).x + 80} y={toWorld(pose.hip, fx, fy, fs).y - 10} o={win(W(2, 3), S(3) + 4)} color={gold} size={14} />
        <Lbl st={st} text="THIGHS" x={toWorld(pose.knee, fx, fy, fs).x - 80} y={toWorld(lerp(pose.hip, pose.knee, 0.5), fx, fy, fs).y} o={win(W(2, 1), S(3) + 4)} color={gold} size={14} />
      </>}
      <Lbl st={st} text="MEAL" x={plate.x} y={plate.y + 56} o={oSugar} size={13} />
      <Pill st={st} text="THE SUGAR SINK" x={560} y={760} o={f >= S(4) && f < S(5) + 2 ? pop(f, W(4, 6), 10, 1.15) * (1 - prog(f, S(5) - 4, 6)) : 0} gold={gold} filled size={16} />
      <Source st={st} text={p.source1} o={win(S(3), S(5))} />
      {idle > 0 && f < S(6) + 4 && <>
        <Lbl st={st} text="BLOOD SUGAR" x={612} y={950} o={win(S(5), S(6) + 4)} size={12} />
        <Pill st={st} text="IDLE" x={toWorld(pose.knee, fx, fy, fs).x + 40} y={toWorld(pose.knee, fx, fy, fs).y - 60} o={win(W(5, 7), S(6) + 4)} gold={IDLE} />
      </>}

      {/* the study */}
      {oStudy > 0 && <AbsoluteFill style={{opacity: oStudy}}>
        <Pill st={st} text="ADULTS WITH TYPE 2 DIABETES" x={360} y={500} o={prog(f, W(6, 3), 8)} gold={'#9fc7b4'} />
        <Lbl st={st} text="AN 8-HOUR DAY OF SITTING" x={360} y={590} size={13} />
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <line x1={110} y1={700} x2={610} y2={700} stroke="#2f6b55" strokeWidth={4} strokeLinecap="round" />
          {Array.from({length: 16}, (_, i) => {
            const x = 110 + (i + 0.5) * (500 / 16), on = i < ticks;
            return <g key={i}>
              <line x1={x} y1={686} x2={x} y2={714} stroke={on ? gold : '#2f6b55'} strokeWidth={on ? 5 : 3} strokeLinecap="round" />
              {on && <path d={`M${x - 8} ${670 - 8 * pop(f, W(6, 14) + i * ((E(6) + 4 - W(6, 14)) / 16), 6, 1.3)} L${x} ${662} L${x + 8} ${670}`} fill="none" stroke={gold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />}
            </g>;
          })}
        </svg>
        <Lbl st={st} text="0 H" x={110} y={744} size={12} />
        <Lbl st={st} text="8 H" x={610} y={744} size={12} />
        <Pill st={st} text="3 MIN OF HALF SQUATS · EVERY 30 MIN" x={360} y={820} o={prog(f, W(6, 9), 8)} gold={gold} />
        <Source st={st} text={p.source2} o={1} />
      </AbsoluteFill>}

      {/* the curve: blood sugar after meals */}
      {oCurve > 0 && <AbsoluteFill style={{opacity: oCurve}}>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <line x1={110} y1={900} x2={620} y2={900} stroke="#2f6b55" strokeWidth={3} />
          <line x1={110} y1={560} x2={110} y2={900} stroke="#2f6b55" strokeWidth={3} />
          <path d="M110 860 C220 860 240 580 330 580 C430 580 470 840 620 850" fill="none" stroke="#9fc7b4" strokeOpacity={0.6} strokeWidth={4} strokeDasharray="10 8" />
          <path d="M110 860 C220 860 250 730 330 730 C420 730 470 850 620 855" fill="none" stroke={gold} strokeWidth={6} strokeLinecap="round" pathLength={1}
            strokeDasharray={`${drawLow} 1`} style={{filter: `drop-shadow(0 0 8px ${gold})`}} />
          {drawLow > 0.5 && <path d="M330 600 L330 712" stroke={gold} strokeWidth={3} markerEnd="" opacity={prog(f, W(7, 5) + 10, 8)} strokeDasharray="6 6" />}
        </svg>
        <Lbl st={st} text="SITTING" x={420} y={600} size={13} />
        <Lbl st={st} text="SQUAT BREAKS" x={470} y={760} color={gold} o={prog(f, W(7, 5), 8)} size={13} />
        <Lbl st={st} text="BLOOD SUGAR AFTER A MEAL" x={360} y={520} size={13} />
        <Source st={st} text={p.source2} o={1} />
      </AbsoluteFill>}

      {/* the self-test */}
      <Pill st={st} text="TRY IT NOW" x={360} y={470} o={win(S(8), S(9) + 2)} gold={gold} filled size={16} />
      {oCount > 0 && <AbsoluteFill style={{opacity: oCount}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 18}}>
          {[1, 2, 3, 4, 5].map((i) => {
            const on = i <= reps;
            return <div key={i} style={{width: 46, height: 46, borderRadius: 23, border: `2px solid ${gold}`, background: on ? gold : 'transparent', color: on ? '#021510' : gold,
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: st.serif, fontWeight: 700, fontSize: 22,
              transform: `scale(${on ? pop(f, S(9) + 2 + (i - 0.5) * ((E(10) - S(9)) / 5), 8, 1.3) : 1})`}}>{i}</div>;
          })}
        </div>
        <Lbl st={st} text={f >= S(10) - 6 ? 'HANDS? THAT’S OK' : 'NO HANDS'} x={360} y={560} color={gold} size={13} />
      </AbsoluteFill>}
      <Lbl st={st} text="START" x={fx - 170 * fs + 40} y={fy + 34} o={startLine} color={gold} size={14} />

      {/* the dose */}
      {oDose > 0 && <AbsoluteFill style={{opacity: oDose}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 455, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 64, lineHeight: 1, color: gold}}>× 10</div>
        <Lbl st={st} text="AFTER EACH MEAL" x={360} y={540} size={13} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 580, display: 'flex', justifyContent: 'center', gap: 12, opacity: prog(f, S(13), 8)}}>
          {['DOWN 1', '2', '3', 'UP ↑'].map((t, i) => (
            <div key={t} style={{padding: '6px 12px', borderRadius: 20, border: `1.5px solid ${gold}`, background: beat === i ? gold : 'transparent', color: beat === i ? '#021510' : gold,
              fontFamily: st.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.16em'}}>{t}</div>
          ))}
        </div>
      </AbsoluteFill>}

      {/* the gentler version */}
      {oThree > 0 && <AbsoluteFill style={{opacity: oThree}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 470, display: 'flex', justifyContent: 'center', gap: 18}}>
          {[1, 2, 3].map((i) => <div key={i} style={{width: 40, height: 40, borderRadius: 20, border: `2px solid ${gold}`, background: i <= threeN ? gold : 'transparent'}} />)}
        </div>
        <Lbl st={st} text="THREE STILL COUNTS" x={360} y={540} color={gold} size={13} />
      </AbsoluteFill>}

      {/* the host, only in the exercise scenes */}
      {f >= S(8) - 4 && f < S(16) && <>
        <Host pose="squat-present" x={575} bottom={1045} h={460} enter={S(8) - 4} exit={S(11) - 4} />
        <Host pose="arms-up" x={575} bottom={1045} h={470} enter={S(11) - 4} exit={S(12) - 4} />
        <Host pose="squat-present" x={575} bottom={1045} h={460} enter={S(12) - 4} exit={S(14) - 4} />
        <Host pose="clipboard-cheer" x={610} bottom={1045} h={470} enter={S(14) - 4} exit={S(16) - 6} />
      </>}

      {/* CTA */}
      {oCTA > 0 && <AbsoluteFill style={{opacity: oCTA}}>
        <div style={{position: 'absolute', left: 540, top: 720, transform: `translate(-50%,-50%) translateY(${(1 - sendT) * 16}px)`, opacity: sendT,
          display: 'flex', alignItems: 'center', gap: 14, padding: '16px 34px', borderRadius: 40, background: gold, color: '#021510',
          fontFamily: st.serif, fontWeight: 700, fontSize: 30, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M2 11 L22 2 L13 22 L11 13 Z" fill="#021510" /></svg>
          Send
        </div>
      </AbsoluteFill>}

      {/* title last, then she sits and the age returns: the loop closes on the first frame */}
      {titleO > 0 && <AbsoluteFill style={{opacity: titleO}}>
        <MaskReveal f={f} start={E(17) + 6} y={420} height={76} line={gold} lineW={480}>
          <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 54, color: gold}}>{p.title}</span>
        </MaskReveal>
      </AbsoluteFill>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={VO_LINES[i].at} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
