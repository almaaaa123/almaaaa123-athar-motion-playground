import React from 'react';
import {AbsoluteFill, Audio, interpolate, interpolateColors, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {addArabicGlyphs, FONT_AR} from '../shared/fonts';
import {StarField} from '../shared/looks';
import {Cap, Stage, stageFor} from '../shared/paths';
import {CURVES, ease, Grain, MaskReveal, NightSky, WordGloss} from '../shared/reelSkill';
import {GLOSS, PRAYERS, Sujood01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import voiceOver from './sujood01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // spoken word k of sentence i
// Captions whose words differ from the spoken ones: caption word → spoken word index.
// 17: "The Prophet ﷺ taught…" is spoken "The Prophet, peace be upon him, taught…"
const CAP_WORDS: Record<number, number[]> = {17: [0, 1, 2, ...Array.from({length: 14}, (_, i) => 6 + i)]};
const capAt = (i: number) => (CAP_WORDS[i] ? CAP_WORDS[i].map((k) => VO_LINES[i].at[k]) : VO_LINES[i].at);

type P = {x: number; y: number};
const lerp = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const INK = '#f4fff9';
const FILL = '#04231a';
const AMBER = '#e5895c'; // the stiff spot

// ---------- the figure (side view, facing left toward the qibla; ground at y = 0, local units) ----------
type Pose = {head: P; neck: P; hip: P; knee: P; ankle: P; toe: P; elbow: P; wrist: P; round: number; chair: number};
const pt = (x: number, y: number): P => ({x, y});
const CHAIR: Pose = {head: pt(22, -318), neck: pt(26, -270), hip: pt(30, -128), knee: pt(-70, -126), ankle: pt(-72, -14), toe: pt(-104, -4),
  elbow: pt(16, -196), wrist: pt(-40, -152), round: 0.15, chair: 1};
const SLUMP: Pose = {...CHAIR, head: pt(-52, -282), neck: pt(-22, -250), hip: pt(36, -124), elbow: pt(-14, -178), wrist: pt(-60, -140), round: 1.25};
const SUJOOD: Pose = {head: pt(-158, -32), neck: pt(-112, -68), hip: pt(12, -112), knee: pt(-50, -20), ankle: pt(66, -34), toe: pt(60, -4),
  elbow: pt(-82, -38), wrist: pt(-128, -8), round: 0.9, chair: 0};
const mix = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    const va = a[k], vb = b[k];
    (o as any)[k] = typeof va === 'number' ? va + ((vb as number) - va) * t : lerp(va as P, vb as P, t);
  });
  return o;
};
/** the back, neck to hip, bowed out by `round` */
const backCurve = (p: Pose) => {
  const d = {x: p.neck.x - p.hip.x, y: p.neck.y - p.hip.y}, len = Math.hypot(d.x, d.y) || 1;
  const nrm = {x: -d.y / len, y: d.x / len}; // points to the back side (the figure faces its front)
  const m = lerp(p.neck, p.hip, 0.5), c = {x: m.x + nrm.x * p.round * 30, y: m.y + nrm.y * p.round * 30};
  const at = (t: number): P => ({
    x: (1 - t) * (1 - t) * p.neck.x + 2 * (1 - t) * t * c.x + t * t * p.hip.x,
    y: (1 - t) * (1 - t) * p.neck.y + 2 * (1 - t) * t * c.y + t * t * p.hip.y,
  });
  return {d: `M${p.neck.x} ${p.neck.y} Q${c.x} ${c.y} ${p.hip.x} ${p.hip.y}`, at};
};
export const LUMBAR = 0.84; // where on the back (neck 0 → hip 1) the stiff spot sits

type Marks = {glow: number; glowColor: string; pulse?: number; joints?: number[]};
const Figure: React.FC<{x: number; y: number; s: number; p: Pose; m: Marks; gold: string; o?: number}> = ({x, y, s, p, m, gold, o = 1}) => {
  if (o <= 0) return null;
  const back = backCurve(p);
  const limbs: [P, P, number][] = [[p.hip, p.knee, 46], [p.knee, p.ankle, 32], [p.ankle, p.toe, 20], [p.head, p.neck, 50]];
  const sh = lerp(p.neck, p.hip, 0.1);
  const seg = (a: P, b: P, w: number, c: string, k: string) => <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const lum = back.at(LUMBAR);
  const jointPts = [back.at(0.04), back.at(0.5), p.hip, p.knee, p.ankle]; // neck, back, hips, knees, ankles
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {p.chair > 0.01 && <g opacity={p.chair} stroke="#6f9c88" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M-24 -104 L84 -104 M-14 -104 L-14 0 M74 -104 L74 0 M84 -104 L96 -300" />
      </g>}
      {p.chair < 0.99 && <rect x={-215} y={-2} width={330} height={8} rx={4} fill={gold} opacity={0.35 * (1 - p.chair)} />}
      <g style={{filter: 'drop-shadow(0 0 6px rgba(220,255,240,0.5))'}}>
        {/* one silhouette: every outline first, then every fill, so the joins melt together */}
        {limbs.map(([a, b, w], i) => seg(a, b, w + 7, INK, `o${i}`))}
        <path d={back.d} stroke={INK} strokeWidth={67} strokeLinecap="round" fill="none" />
        <circle cx={p.head.x} cy={p.head.y} r={36.5} fill={INK} />
        {limbs.map(([a, b, w], i) => seg(a, b, w, FILL, `f${i}`))}
        <path d={back.d} stroke={FILL} strokeWidth={60} strokeLinecap="round" fill="none" />
        <circle cx={p.head.x} cy={p.head.y} r={33} fill={FILL} />
      </g>
      {/* the spine inside the back */}
      {Array.from({length: 11}, (_, i) => {
        const t = 0.06 + i * 0.088, q = back.at(t), lumbar = Math.abs(t - LUMBAR) < 0.1;
        return <circle key={i} cx={q.x} cy={q.y} r={lumbar ? 6 : 4.5} fill={lumbar && m.glow > 0 ? m.glowColor : INK} opacity={lumbar && m.glow > 0 ? 0.5 + 0.5 * m.glow : 0.4} />;
      })}
      {m.glow > 0 && <g>
        <circle cx={lum.x} cy={lum.y} r={44} fill={m.glowColor} opacity={0.32 * m.glow} style={{filter: 'blur(12px)'}} />
        {(m.pulse ?? 0) > 0 && <circle cx={lum.x} cy={lum.y} r={30 + 50 * (m.pulse ?? 0)} fill="none" stroke={m.glowColor} strokeWidth={3} opacity={(1 - (m.pulse ?? 0)) * m.glow} />}
      </g>}
      {/* the near arm, over the body */}
      <g>
        {seg(sh, p.elbow, 31, INK, 'ao1')}{seg(p.elbow, p.wrist, 27, INK, 'ao2')}
        {seg(sh, p.elbow, 24, FILL, 'af1')}{seg(p.elbow, p.wrist, 20, FILL, 'af2')}
      </g>
      {m.joints && jointPts.map((q, i) => (m.joints![i] ?? 0) > 0 ? <g key={i} opacity={m.joints![i]}>
        <circle cx={q.x} cy={q.y} r={22} fill={gold} opacity={0.3} style={{filter: 'blur(7px)'}} />
        <circle cx={q.x} cy={q.y} r={8} fill={gold} />
      </g> : null)}
    </g>
  );
};
/** where a point of the posed figure lands on screen */
const toWorld = (q: P, x: number, y: number, s: number): P => ({x: x + q.x * s, y: y + q.y * s});

// ---------- one disc between two vertebrae (close-up) ----------
const Disc: React.FC<{f: number; squeeze: number; vessels: number; pores: number; fresh: number; gold: string; noBlood: number; st: Stage}> = ({f, squeeze, vessels, pores, fresh, gold, noBlood, st}) => {
  const cx = 360, cy = 650, gap = 120 - 44 * squeeze, discW = 270 + 40 * squeeze;
  const topY = cy - gap / 2, botY = cy + gap / 2;
  const drops = Array.from({length: 14}, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + 0.3, r0 = 0.55 + 0.25 * ((i * 37) % 5) / 5;
    const out = squeeze; // pressure pushes the fluid out past the rim
    const rx = (discW / 2) * (r0 + out * 0.75), ry = (gap / 2) * r0 * (1 - out * 0.3);
    return {x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry};
  });
  const vertebra = (y0: number, h: number, up: boolean) => (
    <g>
      <rect x={cx - 140} y={y0} width={280} height={h} rx={30} fill={FILL} stroke={INK} strokeWidth={3.5} style={{filter: 'drop-shadow(0 0 6px rgba(220,255,240,0.45))'}} />
      {/* vessels feed the bone and stop at the end plate */}
      {vessels > 0 && [-1, 1].map((side) => (
        <g key={side} opacity={vessels}>
          <path d={`M${cx + side * 200} ${y0 + h / 2} L${cx + side * 128} ${y0 + h / 2} C${cx + side * 80} ${y0 + h / 2} ${cx + side * 60} ${up ? y0 + h - 22 : y0 + 22} ${cx + side * 20} ${up ? y0 + h - 18 : y0 + 18}`}
            fill="none" stroke="#c96a5a" strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={`${vessels} 1`} />
          <path d={`M${cx + side * 90} ${y0 + h / 2} L${cx + side * 70} ${up ? y0 + 20 : y0 + h - 20}`} fill="none" stroke="#c96a5a" strokeWidth={3} strokeLinecap="round" opacity={vessels} />
        </g>
      ))}
    </g>
  );
  return (
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      {vertebra(topY - 130, 130, true)}
      {vertebra(botY, 130, false)}
      <rect x={cx - discW / 2} y={topY + 3} width={discW} height={Math.max(8, gap - 6)} rx={Math.min(40, gap / 2)} fill="#0b3a2b" stroke={gold} strokeOpacity={0.8} strokeWidth={2.5} />
      <ellipse cx={cx} cy={cy} rx={discW * 0.26} ry={Math.max(4, gap * 0.3)} fill={gold} opacity={0.14 + 0.12 * fresh} />
      {pores > 0 && Array.from({length: 9}, (_, i) => (
        <circle key={i} cx={cx - discW * 0.38 + (i % 5) * discW * 0.19 + (i > 4 ? discW * 0.09 : 0)} cy={cy + (i > 4 ? gap * 0.18 : -gap * 0.14)} r={Math.max(2, 7 * (1 - squeeze * 0.6))}
          fill="none" stroke={gold} strokeOpacity={0.7} strokeWidth={2} opacity={pores} />
      ))}
      {drops.map((d, i) => <circle key={i} cx={d.x} cy={d.y} r={5} fill={interpolateColors(fresh, [0, 1], ['#7fb3c9', '#bfe9ff'])} opacity={0.9} />)}
      {noBlood > 0 && <g opacity={noBlood}>
        <line x1={cx + discW / 2 + 12} y1={cy} x2={cx + discW / 2 + 52} y2={cy} stroke={gold} strokeWidth={2} />
      </g>}
    </svg>
  );
};

const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.26em', color}}>{text}</div>
);
const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; gold: string; filled?: boolean}> = ({st, text, x, y, o, gold, filled}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.9 + 0.1 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '8px 18px', borderRadius: 30, border: `1.5px solid ${gold}`, background: filled ? gold : 'rgba(232,191,104,0.14)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: 14, letterSpacing: '0.2em', color: filled ? '#021510' : gold}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number; note?: string}> = ({st, text, o, note = 'Educational, not medical advice.'}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 50, right: 50, top: 1066, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: '#9fc7b4'}}>
    {text}<br /><span style={{opacity: 0.75}}>{note}</span>
  </div>
);

// ﷺ inside an English caption: give the caption font the Arabic glyphs it lacks (the render waits for them)
addArabicGlyphs(stageFor('athar-night', '#e8bf68').serif);

export const Sujood01: React.FC<Sujood01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const N = VO_SENT.length;
  const END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  // ---- the pose over time: [frame, pose]; between two keys the figure moves, easing in and out ----
  const PK: [number, Pose][] = [
    [0, CHAIR], [S(12) - 10, CHAIR], [S(12) - 2, SUJOOD], // off screen during the map and the disc: the move happens unseen
    [E(12), SUJOOD], [S(13) + 16, CHAIR], [W(14, 3), CHAIR], [E(14), SLUMP], [E(16) - 2, SLUMP],
    [S(17) + 22, SUJOOD], [E(18), SUJOOD], [S(19) + 20, CHAIR], [END, CHAIR],
  ];
  let pose = CHAIR;
  for (let i = 0; i < PK.length - 1; i++) {
    if (f >= PK[i][0] && f < PK[i + 1][0]) { pose = mix(PK[i][1], PK[i + 1][1], EASE.inOut(prog(f, PK[i][0], PK[i + 1][0] - PK[i][0], (t) => t))); break; }
    if (f >= PK[PK.length - 1][0]) pose = PK[PK.length - 1][1];
  }

  // ---- where the figure sits: [frame, x, ground y, scale] ----
  const K: [number, number, number, number][] = [
    [0, 380, 1000, 1.25], [S(2) - 8, 380, 1000, 1.25],
    [S(12) - 8, 420, 900, 1.65], [E(12), 420, 900, 1.65], [S(13) + 16, 380, 1000, 1.25],
    [E(16), 380, 1000, 1.25], [S(17) + 22, 430, 960, 1.4], [E(18), 430, 960, 1.4], [S(19) + 20, 380, 1000, 1.25],
    [S(23) - 4, 380, 1000, 1.25], [S(23) + 12, 380, 1010, 0.9], [E(23) + 4, 380, 1010, 0.9], [E(23) + 26, 380, 1000, 1.25],
  ];
  const at = (col: 1 | 2 | 3) => interpolate(f, K.map((k) => k[0]), K.map((k) => k[col]), {...clamp, easing: EASE.inOut});
  const fx = at(1), fy = at(2), fs = at(3);
  // the figure is away for the 17 × 2 map and the disc close-up
  const figO = f < S(2) + 2 ? 1 - prog(f, S(2) - 6, 8) : f < S(5) ? prog(f, S(5) - 8, 8) : f < S(8) ? 1 - prog(f, S(8) - 6, 6) : prog(f, S(12) - 8, 8);

  // ---- the stiff spot: gold at rest on the first frame, amber on "stiff", gold again on "broken" (the loop matches) ----
  const stiff = f < W(21, 3) ? prog(f, W(0, 4), 10) : 1 - prog(f, W(21, 3), 14);
  const glowColor = interpolateColors(stiff, [0, 1], [gold, AMBER]);
  const glowBase = 0.55 + 0.45 * stiff;
  const pulse = f >= W(15, 3) && f < S(17) ? ((f - W(15, 3)) % 30) / 30 : f < S(1) && f >= W(0, 4) ? ((f - W(0, 4)) % 30) / 30 : 0;
  const glowSelf = f >= S(13) && f < S(17) ? 0.25 + 0.75 * prog(f, W(15, 3), 8) : 1;
  const joints = [3, 4, 5, 6, 8].map((k) => (f >= S(12) && f < S(13) ? prog(f, W(12, k), 8) * (1 - prog(f, E(12) - 4, 6)) : 0));

  // ---- the bridge: the camera dives into the stiff spot ----
  const lum = toWorld(backCurve(pose).at(LUMBAR), fx, fy, fs);
  const dive = f >= S(7) && f < S(8) ? ease(f, E(7) - 8, S(8) - E(7) + 8, CURVES.in) : 0;
  const camS = 1 + 5 * dive;

  // ---- the 17 × 2 map ----
  const oMap = win(S(2), S(5));
  const nDots = Math.floor(interpolate(f, [S(2), E(2) - 4], [0, 17], clamp));
  const split = prog(f, W(3, 1), 14);
  const total = pop(f, S(4), 10, 1.2);

  // ---- the disc ----
  const oDisc = win(S(8) - 4, S(12) - 6);
  const vessels = prog(f, W(8, 6), 18);
  const noBlood = prog(f, W(8, 8), 8);
  const sq = f < S(10) ? 0.15 * Math.sin(Math.max(0, f - S(9)) / 9) * prog(f, S(9), 8) * (f < S(10) ? 1 : 0)
    : f < S(11) ? ease(f, W(10, 0), 18, CURVES.inOut) * (1 - ease(f, W(10, 5), 22, CURVES.inOut))
      : 0.5 - 0.5 * Math.cos(((f - S(11)) / (E(11) - S(11))) * Math.PI * 4);
  const fresh = f >= W(10, 5) ? prog(f, W(10, 7), 16) : 0;
  const pores = prog(f, S(11), 10);

  // ---- the breath (one slow breath in a sujood) and the 34 that wait ----
  const breath = f >= S(18) && f < S(19) ? Math.sin(Math.PI * prog(f, W(18, 3), E(18) - W(18, 3), (t) => t)) : 0;
  const oBreath = win(S(18), S(19));
  const ring = f >= S(22) ? interpolate(f, [W(22, 3), E(22)], [0, 34], clamp) : 0;
  const oRing = f >= S(22) ? prog(f, S(22), 8) * (1 - prog(f, S(23) + 2, 10)) : 0;

  const oCTA = win(S(23), E(23) + 6);
  const sendT = prog(f, S(23) + 2, 10);
  const titleO = f >= E(23) ? prog(f, E(23) + 4, 8) * (1 - prog(f, END - 22, 8)) : 0;
  const cx = fx - 20 * fs, cy = fy - 150 * fs; // middle of the seated figure

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <AbsoluteFill style={{transform: `scale(${camS})`, transformOrigin: `${lum.x}px ${lum.y}px`, opacity: f >= S(7) && f < S(8) ? 1 - prog(f, S(8) - 7, 7) : 1}}>
        <NightSky />
        <StarField n={50} color="#eafff4" maxY={760} />
        <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
          {oBreath > 0 && <g opacity={oBreath}>
            <circle cx={fx - 60} cy={fy - 90} r={190 + 40 * breath} fill="none" stroke={gold} strokeOpacity={0.25 + 0.35 * breath} strokeWidth={2.5} />
            <circle cx={fx - 60} cy={fy - 90} r={190 + 40 * breath} fill={gold} opacity={0.05 * breath} />
          </g>}
          {oRing > 0 && Array.from({length: 34}, (_, i) => {
            const a = -Math.PI / 2 + (i / 34) * Math.PI * 2, on = i < ring;
            return <circle key={i} cx={cx + Math.cos(a) * 245} cy={cy + Math.sin(a) * 245} r={on ? 7 : 5} fill={on ? gold : 'none'} stroke={gold} strokeOpacity={0.5} strokeWidth={1.5} opacity={oRing} />;
          })}
          <Figure x={fx} y={fy} s={fs} p={pose} gold={gold} o={figO} m={{glow: glowBase * glowSelf, glowColor, pulse, joints}} />
        </svg>
      </AbsoluteFill>

      {/* hook: Asr, and the 34 she already makes */}
      <Pill st={st} text="ASR" x={615} y={560} o={f < S(2) ? prog(f, W(0, 6), 8) * (1 - prog(f, S(2) - 8, 6)) : 0} gold={gold} />
      {f >= W(1, 8) && f < S(2) && <div style={{position: 'absolute', left: 615, top: 700, transform: `translate(-50%,-50%) scale(${pop(f, W(1, 8), 10, 1.25)})`,
        opacity: 1 - prog(f, S(2) - 8, 6), textAlign: 'center', color: gold}}>
        <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 120, lineHeight: 1}}>34</div>
        <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 14, letterSpacing: '0.24em', color: '#9fc7b4', whiteSpace: 'nowrap'}}>TIMES A DAY</div>
      </div>}

      {/* the map: 17 rak'ahs, two sujood in each */}
      {oMap > 0 && <AbsoluteFill style={{opacity: oMap}}>
        <Lbl st={st} text={f >= W(3, 1) ? "17 RAK'AHS × 2 SUJOOD" : "17 RAK'AHS"} x={360} y={470} color={gold} size={16} />
        {(() => {
          let k = 0;
          return PRAYERS.map(([name, n], r) => {
            const y = 560 + r * 74, asr = name === 'ASR', hi = asr && f >= S(4);
            return (
              <React.Fragment key={name}>
                <div style={{position: 'absolute', right: 720 - 230, top: y, transform: 'translateY(-50%)', fontFamily: st.mono, fontWeight: 700, fontSize: 15,
                  letterSpacing: '0.22em', color: hi ? gold : '#9fc7b4', opacity: prog(f, S(2) + r * 3, 8)}}>{name}</div>
                <svg width={720} height={1280} style={{position: 'absolute', left: 0, top: 0}}>
                  {Array.from({length: n}, (_, j) => {
                    const idx = k++, on = idx < nDots, x0 = 290 + j * 82;
                    return [-1, 1].map((sd) => (
                      <circle key={`${j}${sd}`} cx={x0 + sd * 13 * split} cy={y} r={on ? 10 - 2 * split : 0} fill={gold} opacity={hi ? 1 : 0.85} />
                    ));
                  })}
                </svg>
              </React.Fragment>
            );
          });
        })()}
        {total > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', transform: `scale(${total})`, color: gold,
          fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 92, lineHeight: 1}}>= 34</div>}
      </AbsoluteFill>}

      {/* reframe: design, not defect; still too long */}
      <Pill st={st} text="DESIGN, NOT DEFECT" x={360} y={480} o={win(W(5, 3), S(7))} gold={gold} />
      {f >= W(6, 4) && f < S(7) + 2 && <svg width={720} height={1280} style={{position: 'absolute', opacity: win(W(6, 4), S(7) + 2)}}>
        <circle cx={590} cy={640} r={42} fill="none" stroke="#9fc7b4" strokeWidth={3} />
        <line x1={590} y1={640} x2={590} y2={612} stroke="#9fc7b4" strokeWidth={3} strokeLinecap="round" />
        <line x1={590} y1={640} x2={590 + 30 * Math.sin((f - W(6, 4)) / 4)} y2={640 - 30 * Math.cos((f - W(6, 4)) / 4)} stroke={gold} strokeWidth={3} strokeLinecap="round" />
      </svg>}

      {/* the disc: no blood supply; pressure out, release in; a sponge */}
      {oDisc > 0 && <AbsoluteFill style={{opacity: oDisc}}>
        <NightSky />
        <StarField n={30} color="#eafff4" maxY={420} />
        <Disc f={f} squeeze={Math.max(0, sq)} vessels={vessels} pores={pores} fresh={fresh} gold={gold} noBlood={noBlood} st={st} />
        <Lbl st={st} text="VERTEBRA" x={360} y={492} o={prog(f, S(8) + 4, 8)} size={13} />
        <Lbl st={st} text="DISC" x={360} y={650} o={prog(f, W(8, 1), 8) * (1 - pores)} color={gold} size={13} />
        <Lbl st={st} text="VERTEBRA" x={360} y={808} o={prog(f, S(8) + 4, 8)} size={13} />
        <Pill st={st} text="NO BLOOD SUPPLY" x={360} y={900} o={noBlood * (1 - prog(f, S(10) - 6, 6))} gold={gold} />
        <Pill st={st} text="PRESSURE · FLUID OUT" x={360} y={900} o={f >= S(10) && f < W(10, 5) ? prog(f, W(10, 0), 8) * (1 - prog(f, W(10, 5) - 6, 6)) : 0} gold={gold} />
        <Pill st={st} text="RELEASE · FLUID IN" x={360} y={900} o={f >= W(10, 5) - 2 && f < S(11) ? prog(f, W(10, 5), 8) * (1 - prog(f, S(11) - 6, 6)) : 0} gold={gold} filled />
        <Lbl st={st} text="LIKE A SPONGE" x={360} y={900} o={pores * (1 - prog(f, S(12) - 12, 6))} color={gold} size={16} />
        <Source st={st} text={f >= S(10) ? p.source2 : p.source1} o={1} />
      </AbsoluteFill>}

      {/* body map in sujood */}
      {f >= S(12) && f < S(13) && <AbsoluteFill style={{opacity: win(S(12), S(13))}}>
        {(['NECK', 'BACK', 'HIPS', 'KNEES', 'ANKLES'] as const).map((t, i) => {
          const q = toWorld([backCurve(pose).at(0.04), backCurve(pose).at(0.5), pose.hip, pose.knee, pose.ankle][i], fx, fy, fs);
          const off = [[-30, -70], [0, -90], [40, -80], [-20, 70], [-10, 75]][i];
          return <Lbl key={t} st={st} text={t} x={q.x + off[0]} y={q.y + off[1]} o={joints[i]} color={gold} size={13} />;
        })}
      </AbsoluteFill>}

      {/* self-test */}
      <Pill st={st} text="TRY IT NOW" x={360} y={500} o={win(S(13), S(16))} gold={gold} filled />
      <Lbl st={st} text={f >= W(14, 4) ? 'ROUND' : 'SIT TALL'} x={600} y={720} o={win(S(14), S(15) + 6)} color={gold} size={14} />

      {/* the Sunnah: stay in sujood until at rest */}
      {f >= S(17) && f < S(18) + 4 && <AbsoluteFill style={{opacity: win(S(17), S(18) + 4)}}>
        <WordGloss f={f} start={W(17, 10)} step={14} words={GLOSS} y={440} arabic={FONT_AR.amiri} latin={st.serifItalic} color={st.text} accent={gold} size={44} />
        <Lbl st={st} text={p.hadith1} x={360} y={600} size={12} />
      </AbsoluteFill>}
      {oBreath > 0 && <Lbl st={st} text={breath > 0 && f < (W(18, 3) + E(18)) / 2 ? 'BREATHE IN' : 'BREATHE OUT'} x={360} y={1090} o={oBreath * prog(f, W(18, 3), 8)} color={gold} size={14} />}

      {/* the gentler version: seated still counts */}
      {f >= S(19) && f < S(21) && <AbsoluteFill style={{opacity: win(S(19), S(21))}}>
        <Lbl st={st} text={p.hadith2} x={360} y={1090} size={12} />
        <Pill st={st} text="✓ STILL COUNTS" x={360} y={500} o={pop(f, W(20, 2), 10, 1.15)} gold={gold} filled />
      </AbsoluteFill>}

      {/* CTA */}
      {oCTA > 0 && <AbsoluteFill style={{opacity: oCTA}}>
        <div style={{position: 'absolute', left: 360, top: 560, transform: `translate(-50%,-50%) translateY(${(1 - sendT) * 16}px)`, opacity: sendT,
          display: 'flex', alignItems: 'center', gap: 14, padding: '16px 34px', borderRadius: 40, background: gold, color: '#021510',
          fontFamily: st.serif, fontWeight: 700, fontSize: 30, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>
          <svg width={30} height={30} viewBox="0 0 24 24"><path d="M2 11 L22 2 L13 22 L11 13 Z" fill="#021510" /></svg>
          Send
        </div>
      </AbsoluteFill>}

      {/* title last, then the loop closes on the first frame */}
      {titleO > 0 && <AbsoluteFill style={{opacity: titleO}}>
        <MaskReveal f={f} start={E(23) + 6} y={470} height={80} line={gold} lineW={300}>
          <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 60, color: gold}}>{p.title}</span>
        </MaskReveal>
      </AbsoluteFill>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={capAt(i)} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
