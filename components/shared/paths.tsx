// Reel D building blocks: a worn path through grass, seen inside a head or as a full field.
// Everything is frame-pure (deterministic random) so renders match the Player exactly.
import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, mixColor, pop, prog, rand} from './anim';
import {FONT, FONT2, FONT3} from './fonts';
import {Headline} from './Headline';
import type {LookId} from './looks';

// ---------- geometry ----------
export type Pt = {x: number; y: number};
export type Sample = {x: number; y: number; a: number; s: number};
export type PathData = {samples: Sample[]; length: number};

/** Catmull-Rom spline through `pts`, sampled densely, with cumulative length + tangent angle. */
export const makePath = (pts: Pt[], steps = 26): PathData => {
  const P = [pts[0], ...pts, pts[pts.length - 1]];
  const out: Sample[] = [];
  const f = (a: number, b: number, c: number, d: number, t: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  for (let i = 1; i < P.length - 2; i++) {
    for (let j = 0; j < steps; j++) {
      const t = j / steps;
      out.push({x: f(P[i - 1].x, P[i].x, P[i + 1].x, P[i + 2].x, t), y: f(P[i - 1].y, P[i].y, P[i + 1].y, P[i + 2].y, t), a: 0, s: 0});
    }
  }
  const last = pts[pts.length - 1];
  out.push({x: last.x, y: last.y, a: 0, s: 0});
  let s = 0;
  for (let i = 0; i < out.length; i++) {
    if (i > 0) s += Math.hypot(out[i].x - out[i - 1].x, out[i].y - out[i - 1].y);
    out[i].s = s;
    const a = out[Math.max(0, i - 1)], b = out[Math.min(out.length - 1, i + 1)];
    out[i].a = Math.atan2(b.y - a.y, b.x - a.x);
  }
  return {samples: out, length: s};
};

/** Point at fraction `u` (0..1) of the path's length. */
export const pointAt = (p: PathData, u: number): Sample => {
  const target = Math.max(0, Math.min(1, u)) * p.length;
  const ss = p.samples;
  let i = 1;
  while (i < ss.length - 1 && ss[i].s < target) i++;
  const a = ss[i - 1], b = ss[i];
  const t = b.s === a.s ? 0 : (target - a.s) / (b.s - a.s);
  return {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, a: b.a, s: target};
};

const sliceD = (p: PathData, u0: number, u1: number) => {
  const a = u0 * p.length, b = u1 * p.length;
  const pts = p.samples.filter((q) => q.s >= a && q.s <= b);
  const start = pointAt(p, u0), end = pointAt(p, u1);
  return 'M' + [start, ...pts, end].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L');
};

// ---------- look ----------
export type Stage = {
  bgInner: string; bgOuter: string;
  head: [string, string, string]; headLine: string;
  grassBase: string; grass: string[]; fleck: string;
  text: string; dim: string; accent: string; counter: string;
  serif: string; serifItalic: string; serifWeight: number; size: number; accentScale: number; mono: string;
  trodden: string; glow: string; mint: string; red: string; tagBg: string; tagBorder: string;
};

const REF: Stage = {
  bgInner: '#1b2530', bgOuter: '#05070a',
  head: ['#3d4c69', '#29354d', '#0a0d13'], headLine: 'rgba(170,192,228,0.38)',
  grassBase: '#0a271d', grass: ['#0e3a2a', '#124a35', '#176042', '#1e7050', '#27845e'], fleck: '#d4e6cc',
  text: '#f4efe6', dim: '#5c5f66', accent: '#e2b566', counter: '#ece7dd',
  serif: FONT3.garamond, serifItalic: FONT3.garamondItalic, serifWeight: 600, size: 40, accentScale: 1, mono: FONT.mono,
  trodden: '#ddd09a', glow: '#f6c86c', mint: '#a6d9bd', red: '#e0583c', tagBg: 'rgba(10,15,17,0.88)', tagBorder: 'rgba(255,255,255,0.22)',
};

const ATHAR: Stage = {
  ...REF,
  bgInner: '#0a4232', bgOuter: '#021510',
  head: ['#11503e', '#0b382b', '#03140f'], headLine: 'rgba(201,164,92,0.5)',
  grassBase: '#06261b', grass: ['#0b3a2a', '#0f4a35', '#146043', '#1b7352', '#24875f'],
  text: '#f5f1e8', dim: '#3f6e5c', accent: '#e8bf68', counter: '#f5f1e8',
  serif: FONT2.outfit, serifItalic: FONT2.cormorant, serifWeight: 600, size: 37, accentScale: 1.2, mono: FONT2.dmMono,
  trodden: '#e6d398', glow: '#e8bf68', mint: '#9fd6bb', tagBg: 'rgba(2,21,16,0.85)', tagBorder: 'rgba(201,164,92,0.55)',
};

export const stageFor = (look: LookId, accent?: string): Stage => {
  const s = look === 'reference' ? REF : ATHAR;
  return accent ? {...s, accent, glow: accent} : s;
};

// ---------- captions ----------
/** One caption line in reel D's style: words arrive dim and warm to white, the key word is italic gold. */
export const Cap: React.FC<{st: Stage; text: string; at: number[]; out?: number; y?: number}> = ({st, text, at, out, y = 232}) => (
  <Headline text={text} start={at[0] ?? 0} stagger={6} at={at} y={y} size={st.size} lineHeight={1.38}
    color={st.text} dimColor={st.dim} accentColor={st.accent} family={st.serif} weight={st.serifWeight}
    accentFamily={st.serifItalic} accentItalic accentScale={st.accentScale} accentWeight={500} exitAt={out} exitDur={6} />
);

// ---------- grass ----------
type Blade = {d: string; c: string};
const buildGrass = (w: number, h: number, seed: number, scale: number, st: Stage) => {
  const blades: Blade[] = [];
  const n = Math.round((w * h) / (230 * scale * scale));
  for (let i = 0; i < n; i++) {
    const r = (k: number) => rand(seed * 1000 + i * 7 + k);
    const x = r(1) * (w + 40) - 20, y = r(2) * (h + 60) - 10;
    const len = (24 + r(3) * 44) * scale, tilt = (r(4) - 0.5) * 0.55, bw = (2.2 + r(5) * 2.6) * scale;
    const tx = x + Math.sin(tilt) * len, ty = y - Math.cos(tilt) * len;
    blades.push({d: `M${(x - bw / 2).toFixed(1)} ${y.toFixed(1)} L${tx.toFixed(1)} ${ty.toFixed(1)} L${(x + bw / 2).toFixed(1)} ${y.toFixed(1)}Z`,
      c: st.grass[Math.floor(r(6) * st.grass.length)]});
  }
  blades.sort((a, b) => parseFloat(a.d.split(' ')[1]) - parseFloat(b.d.split(' ')[1]));
  const flecks = Array.from({length: Math.round((w * h) / (3600 * scale * scale))}, (_, i) => ({
    x: rand(seed * 77 + i * 3) * w, y: rand(seed * 77 + i * 3 + 1) * h, o: 0.25 + rand(seed * 77 + i * 3 + 2) * 0.5,
  }));
  return {blades, flecks};
};

/** Top-down field of tall grass (tapered blades + pale seed flecks). */
export const Grass: React.FC<{w: number; h: number; seed?: number; scale?: number; st: Stage; fleckO?: number}> = ({w, h, seed = 3, scale = 1, st, fleckO = 1}) => {
  const g = useMemo(() => buildGrass(w, h, seed, scale, st), [w, h, seed, scale, st]);
  return (
    <g>
      <rect x={0} y={0} width={w} height={h} fill={st.grassBase} />
      {g.blades.map((b, i) => <path key={i} d={b.d} fill={b.c} />)}
      {g.flecks.map((f, i) => <ellipse key={i} cx={f.x} cy={f.y} rx={1.5 * scale} ry={2.8 * scale} fill={st.fleck} opacity={f.o * fleckO} />)}
    </g>
  );
};

/** Full-screen field (top view) with the dark sky-fade at the top and bottom. */
export const Field: React.FC<{st: Stage; children?: React.ReactNode; seed?: number}> = ({st, children, seed = 5}) => (
  <AbsoluteFill style={{background: st.grassBase}}>
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      <Grass w={720} h={1280} seed={seed} st={st} />
      {children}
    </svg>
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${st.bgOuter} 0%, ${st.bgOuter}e6 9%, transparent 26%, transparent 82%, ${st.bgOuter}b3 100%)`}} />
  </AbsoluteFill>
);

// ---------- the worn path ----------
/**
 * Trampled path: a soft band plus hundreds of flattened-blade ticks along it.
 * `strength` 0..1 = how worn it is; `glow` 0..1 = gold neural glow (head scenes).
 */
export const WornPath: React.FC<{p: PathData; st: Stage; from?: number; to?: number; strength: number; width?: number; glow?: number; seed?: number; tickScale?: number}> = ({
  p, st, from = 0, to = 1, strength, width = 34, glow = 0, seed = 11, tickScale = 1,
}) => {
  const ticks = useMemo(() => {
    const out: {s: number; x1: number; y1: number; x2: number; y2: number; o: number}[] = [];
    const step = 3.2 * tickScale;
    for (let s = 0, i = 0; s < p.length; s += step, i++) {
      const q = pointAt(p, s / p.length);
      for (let k = 0; k < 2; k++) {
        const r = (n: number) => rand(seed * 991 + i * 5 + k * 31 + n);
        const off = (r(1) - 0.5) * width * 0.9;
        const nx = q.x + Math.cos(q.a + Math.PI / 2) * off, ny = q.y + Math.sin(q.a + Math.PI / 2) * off;
        const ang = q.a + (r(2) - 0.5) * 0.5, len = (6 + r(3) * 9) * tickScale;
        out.push({s, x1: nx, y1: ny, x2: nx + Math.cos(ang) * len, y2: ny + Math.sin(ang) * len, o: 0.3 + r(4) * 0.7});
      }
    }
    return out;
  }, [p, width, seed, tickScale]);
  if (to <= from || strength <= 0) return null;
  const a = from * p.length, b = to * p.length;
  const d = sliceD(p, from, to);
  return (
    <g>
      <path d={d} fill="none" stroke={st.trodden} strokeOpacity={0.13 * strength} strokeWidth={width * 1.25} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={st.trodden} strokeOpacity={0.12 * strength} strokeWidth={width * 0.6} strokeLinecap="round" strokeLinejoin="round" />
      {ticks.map((t, i) => (t.s < a || t.s > b ? null : (
        <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke={st.trodden} strokeWidth={1.3 * tickScale} strokeLinecap="round" opacity={t.o * strength * 0.85} />
      )))}
      {glow > 0 && <>
        <path d={d} fill="none" stroke={st.glow} strokeOpacity={0.35 * glow} strokeWidth={width * 1.1} strokeLinecap="round" style={{filter: 'blur(8px)'}} />
        <path d={d} fill="none" stroke={st.glow} strokeOpacity={0.95 * glow} strokeWidth={width * 0.32} strokeLinecap="round" />
        <path d={d} fill="none" stroke="#fff6dc" strokeOpacity={0.8 * glow} strokeWidth={width * 0.1} strokeLinecap="round" />
      </>}
    </g>
  );
};

/** Glowing traveller dot (a thought / a nerve impulse). */
export const Spark: React.FC<{x: number; y: number; st: Stage; o?: number; r?: number}> = ({x, y, st, o = 1, r = 6}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 4} fill={st.glow} opacity={0.18} style={{filter: 'blur(6px)'}} />
    <circle cx={x} cy={y} r={r * 1.7} fill={st.glow} opacity={0.55} />
    <circle cx={x} cy={y} r={r} fill="#fff4d2" />
  </g>
);

/** Neuron burst at a path end: 8 spikes + core + halo. `t` 0..1 appear, `lit` 0..1 white→gold. */
export const Neuron: React.FC<{x: number; y: number; st: Stage; t: number; lit: number}> = ({x, y, st, t, lit}) => {
  if (t <= 0) return null;
  const c = mixColor('#ffffff', st.glow.length === 7 ? st.glow : '#f6c86c', lit);
  return (
    <g transform={`translate(${x} ${y}) scale(${t})`}>
      <circle r={40} fill={c} opacity={0.3 + 0.25 * lit} style={{filter: 'blur(10px)'}} />
      {Array.from({length: 8}).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.2, l = i % 2 ? 14 : 20;
        return <line key={i} x1={0} y1={0} x2={Math.cos(a) * l} y2={Math.sin(a) * l} stroke={c} strokeWidth={2.2} strokeLinecap="round" />;
      })}
      <circle r={5.5} fill={c} />
    </g>
  );
};

// ---------- figures ----------
/** The white peg walker (seen from above, slightly from behind). */
export const Walker: React.FC<{x: number; y: number; s?: number; o?: number}> = ({x, y, s = 1, o = 1}) => (
  o <= 0 ? null : (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
      <ellipse cx={3} cy={22} rx={20} ry={7} fill="#000" opacity={0.35} style={{filter: 'blur(3px)'}} />
      <path d="M-15 22 C-16 2 -12 -14 0 -14 C12 -14 16 2 15 22 Z" fill="#ece8de" />
      <path d="M4 -12 C11 -9 14 4 15 22 L8 22 C9 6 8 -4 4 -12Z" fill="#c9c3b6" opacity={0.6} />
      <circle cx={0} cy={-27} r={11} fill="#f3f0e8" />
    </g>
  )
);

// ---------- UI ----------
/** Small spaced mono label pill. `strike` 0..1 draws a red line through it. */
export const Tag: React.FC<{text: string; x: number; y: number; t: number; st: Stage; color?: string; strike?: number; border?: string; fs?: number}> = ({
  text, x, y, t, st, color, strike = 0, border, fs = 15,
}) => (
  t <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.86 + 0.14 * t})`, opacity: Math.min(1, t * 1.4)}}>
      <div style={{position: 'relative', background: st.tagBg, border: `1.5px solid ${border ?? st.tagBorder}`, borderRadius: 22 * fs / 15, padding: `${6 * fs / 15}px ${15 * fs / 15}px ${5 * fs / 15}px`,
        fontFamily: st.mono, fontWeight: 700, fontSize: fs, letterSpacing: '0.18em', color: strike > 0 ? mixColor(color ?? '#ffffff', st.red, Math.min(1, strike)) : color ?? st.text, whiteSpace: 'nowrap'}}>
        {text}
        {strike > 0 && <div style={{position: 'absolute', left: 12, top: '50%', height: 2.5, width: `calc((100% - 24px) * ${strike})`, background: st.red, borderRadius: 2}} />}
      </div>
    </div>
  )
);

/** "×N" counter in italic serif, right-aligned at `right`, baseline at `y`. */
export const Counter: React.FC<{n: number; right: number; y: number; st: Stage; color: string; o?: number; flash?: number}> = ({n, right, y, st, color, o = 1, flash = 1}) => (
  <div style={{position: 'absolute', right: 720 - right, top: y - 92, opacity: o, color, whiteSpace: 'nowrap', textAlign: 'right'}}>
    <span style={{fontFamily: st.serif, fontSize: 40, fontWeight: 400, marginRight: 4, verticalAlign: 'baseline', opacity: 0.9}}>×</span>
    <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: st === REF ? 96 : 104, lineHeight: '110px', opacity: 0.35 + 0.65 * flash}}>{n}</span>
  </div>
);

/** White speech bubble with a dark italic serif quote. `flip` 0..1..: squash to a line and back (text swaps at the middle). */
export const Bubble: React.FC<{text: string; x: number; y: number; s: number; st: Stage; o?: number; squash?: number; w?: number; fs?: number; dim?: number}> = ({text, x, y, s, st, o = 1, squash = 1, w = 250, fs = 27, dim = 0}) => (
  s <= 0 ? null : (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) scaleY(${squash})`, opacity: o}}>
      <div style={{background: mixColor('#f6f2ea', '#8d958f', dim), borderRadius: 18 * fs / 27, width: w, padding: '14px 16px', textAlign: 'center', boxShadow: '0 6px 22px rgba(0,0,0,.35)',
        fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: fs, lineHeight: `${fs * 1.12}px`, color: mixColor('#1d1b18', '#5d625e', dim)}}>
        “{text}”
      </div>
      <div style={{position: 'absolute', left: '50%', bottom: -9 * fs / 27, width: 18 * fs / 27, height: 18 * fs / 27, background: mixColor('#f6f2ea', '#8d958f', dim), transform: 'translateX(-50%) rotate(45deg)', borderRadius: 3}} />
    </div>
  )
);

// ---------- the head ----------
export const HEAD = {cx: 268, cy: 598, r: 247, eye: {x: 440, y: 580}};
const HEAD_D = 'M0 962 C70 940 150 912 160 868 L166 790 L300 760 L443 423 C476 456 506 500 518 548 C526 590 540 612 556 632 C566 646 570 656 560 662 C548 668 534 668 532 676 C536 688 542 696 536 704 C530 712 520 712 524 722 C530 734 528 748 516 756 C500 768 478 776 466 790 C446 808 410 818 400 846 C394 870 398 902 420 930 C460 970 560 978 588 1040 C602 1080 604 1200 604 1280 L0 1280 Z';

/** Dark stage + head silhouette (profile, facing right) + grass circle (`children` draw inside the circle). */
export const HeadScene: React.FC<{st: Stage; eyeOpen?: number; children?: React.ReactNode; seed?: number}> = ({st, eyeOpen = 1, children, seed = 9}) => {
  const {cx, cy, r, eye} = HEAD;
  return (
    <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 60% at 45% 40%, ${st.bgInner} 0%, ${st.bgOuter} 75%)`}}>
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="headfill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.35" stopColor={st.head[0]} />
            <stop offset="0.72" stopColor={st.head[1]} />
            <stop offset="1" stopColor={st.head[2]} />
          </linearGradient>
          <clipPath id="headcircle"><circle cx={cx} cy={cy} r={r} /></clipPath>
          <radialGradient id="circleshade" cx="0.45" cy="0.42" r="0.6">
            <stop offset="0.6" stopColor="#000" stopOpacity={0} />
            <stop offset="1" stopColor="#000" stopOpacity={0.45} />
          </radialGradient>
        </defs>
        <path d={HEAD_D} fill="url(#headfill)" stroke={st.headLine} strokeWidth={1.6} />
        <circle cx={cx} cy={cy} r={r + 6} fill={st.head[0]} />
        <g clipPath="url(#headcircle)">
          <g transform={`translate(${cx - r} ${cy - r})`}><Grass w={r * 2} h={r * 2} seed={seed} scale={0.5} st={st} fleckO={0.3} /></g>
          {children}
          <circle cx={cx} cy={cy} r={r} fill="url(#circleshade)" />
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.22)" strokeWidth={1.5} />
        {/* eye: almond, closes to a line */}
        <g transform={`translate(${eye.x} ${eye.y})`}>
          {eyeOpen > 0.05 && <g transform={`scale(1 ${eyeOpen})`}>
            <path d="M-26 2 C-12 -12 12 -12 26 0 C12 10 -12 12 -26 2Z" fill="#f4f2ee" />
            <circle cx={9} cy={-1} r={7.5} fill="#121212" />
            <circle cx={11} cy={-3} r={1.8} fill="#fff" />
          </g>}
          <line x1={-27} y1={1} x2={27} y2={1} stroke="#0a0a0a" strokeWidth={4.5} strokeLinecap="round" opacity={1 - eyeOpen} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// common path through the head circle (bottom → top), measured from reel D
export const HEAD_PATH = makePath([
  {x: 190, y: 815}, {x: 206, y: 752}, {x: 240, y: 700}, {x: 290, y: 648}, {x: 318, y: 590}, {x: 306, y: 535}, {x: 262, y: 480}, {x: 238, y: 432}, {x: 236, y: 392},
]);

export {clamp, EASE, interpolate, pop, prog, useCurrentFrame};
