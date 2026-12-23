import React from 'react';

// One faceless line-art figure for our reels (side view, facing left; ground at y = 0, local units). First built for
// Sujood01. A pose is a set of joints; mix() blends two poses, so the figure can move between any of them.
type P = {x: number; y: number};
const lerp = (a: P, b: P, t: number): P => ({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
const INK = '#f4fff9';
const FILL = '#04231a';

// ---------- the figure (side view, facing left toward the qibla; ground at y = 0, local units) ----------
export type Pose = {head: P; neck: P; hip: P; knee: P; ankle: P; toe: P; elbow: P; wrist: P; round: number; chair: number};
export const pt = (x: number, y: number): P => ({x, y});
export const CHAIR: Pose = {head: pt(22, -318), neck: pt(26, -270), hip: pt(30, -128), knee: pt(-70, -126), ankle: pt(-72, -14), toe: pt(-104, -4),
  elbow: pt(16, -196), wrist: pt(-40, -152), round: 0.15, chair: 1};
export const SLUMP: Pose = {...CHAIR, head: pt(-52, -282), neck: pt(-22, -250), hip: pt(36, -124), elbow: pt(-14, -178), wrist: pt(-60, -140), round: 1.25};
export const SUJOOD: Pose = {head: pt(-158, -32), neck: pt(-112, -68), hip: pt(12, -112), knee: pt(-50, -20), ankle: pt(66, -34), toe: pt(60, -4),
  elbow: pt(-82, -38), wrist: pt(-128, -8), round: 0.9, chair: 0};
export const mix = (a: Pose, b: Pose, t: number): Pose => {
  const o = {} as Pose;
  (Object.keys(a) as (keyof Pose)[]).forEach((k) => {
    const va = a[k], vb = b[k];
    (o as any)[k] = typeof va === 'number' ? va + ((vb as number) - va) * t : lerp(va as P, vb as P, t);
  });
  return o;
};
/** the back, neck to hip, bowed out by `round` */
export const backCurve = (p: Pose) => {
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

export type Marks = {glow: number; glowColor: string; pulse?: number; joints?: number[]; thigh?: number; thighColor?: string; tableX?: number; table?: number; bare?: boolean};
export const Figure: React.FC<{x: number; y: number; s: number; p: Pose; m: Marks; gold: string; o?: number}> = ({x, y, s, p, m, gold, o = 1}) => {
  if (o <= 0) return null;
  const back = backCurve(p);
  const limbs: [P, P, number][] = [[p.hip, p.knee, 46], [p.knee, p.ankle, 32], [p.ankle, p.toe, 20], [p.head, p.neck, 50]];
  const sh = lerp(p.neck, p.hip, 0.1);
  const seg = (a: P, b: P, w: number, c: string, k: string) => <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={c} strokeWidth={w} strokeLinecap="round" />;
  const lum = back.at(LUMBAR);
  const jointPts = [back.at(0.04), back.at(0.5), p.hip, p.knee, p.ankle]; // neck, back, hips, knees, ankles
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      {!m.bare && p.chair > 0.01 && <g opacity={p.chair} stroke="#6f9c88" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d="M-24 -104 L84 -104 M-14 -104 L-14 0 M74 -104 L74 0 M84 -104 L96 -300" />
      </g>}
      {(m.table ?? 0) > 0 && <g opacity={m.table} stroke="#6f9c88" strokeWidth={5} strokeLinecap="round" fill="none">
        <path d={`M${(m.tableX ?? -200) - 70} -236 L${(m.tableX ?? -200) + 70} -236 M${(m.tableX ?? -200) - 58} -236 L${(m.tableX ?? -200) - 58} 0 M${(m.tableX ?? -200) + 58} -236 L${(m.tableX ?? -200) + 58} 0`} />
      </g>}
      {!m.bare && p.chair < 0.99 && <rect x={-215} y={-2} width={330} height={8} rx={4} fill={gold} opacity={0.35 * (1 - p.chair)} />}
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
      {(m.thigh ?? 0) > 0 && <g opacity={m.thigh}>
        {seg(lerp(p.hip, p.knee, 0.08), lerp(p.hip, p.knee, 0.9), 30, m.thighColor ?? gold, 'th')}
        <circle cx={p.hip.x} cy={p.hip.y} r={30} fill={m.thighColor ?? gold} opacity={0.35} style={{filter: 'blur(10px)'}} />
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
export const toWorld = (q: P, x: number, y: number, s: number): P => ({x: x + q.x * s, y: y + q.y * s});

