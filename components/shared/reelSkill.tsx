// Reel skill: twelve finishing techniques (01–12) and nine storytelling moves (13–21) as reusable pieces, for any reel in the playground.
// Each export is frame-pure (Remotion): pass the current frame, get the same picture every render.
// House rules (Athar): calm and clean. Glitch is for exercise demo reels only; sound effects stay off
// until a reel asks for them (some reels have no sound at all, just a strong hook with a story behind it).
import React from 'react';
import {AbsoluteFill, Easing, interpolate} from 'remotion';
import {clamp, EASE, prog, rand} from './anim';

/* 01 · Easing: real acceleration and braking, never robotic linear ------------------------------ */
export const CURVES = {
  standard: Easing.bezier(0.4, 0, 0.2, 1), // general moves: quick start, long soft brake
  out: EASE.out, // arrivals: fast in, settles
  in: EASE.in, // exits: gathers speed and leaves
  inOut: EASE.inOut, // travel from A to B
  overshoot: Easing.bezier(0.34, 1.56, 0.64, 1), // a small pop past the mark, then back
};
/** Eased 0→1 progress (default: CURVES.standard). */
export const ease = (f: number, start: number, dur: number, curve = CURVES.standard) =>
  interpolate(f, [start, start + dur], [0, 1], {...clamp, easing: curve});

/* 02 · Motion blur: a trail proportional to speed -------------------------------------------- */
/**
 * Draws `children(x, y, o)` at the current position plus ghost samples back along the path.
 * The trail length follows speed: fast moves smear, slow ones stay sharp. `at(frame)` gives the position.
 */
export const MotionBlur: React.FC<{
  f: number; at: (frame: number) => {x: number; y: number}; shutter?: number; samples?: number;
  children: (x: number, y: number, o: number, i: number) => React.ReactNode;
}> = ({f, at, shutter = 0.7, samples = 8, children}) => {
  const out: React.ReactNode[] = [];
  for (let i = samples; i >= 0; i--) {
    const p = at(f - (shutter * i) / samples);
    out.push(<React.Fragment key={i}>{children(p.x, p.y, i === 0 ? 1 : 0.5 * (1 - i / (samples + 1)), i)}</React.Fragment>);
  }
  return <>{out}</>;
};
/** Speed in px per frame at `frame`, for scaling streaks or blur. */
export const speedOf = (at: (frame: number) => {x: number; y: number}, frame: number) => {
  const a = at(frame - 0.5), b = at(frame + 0.5);
  return Math.hypot(b.x - a.x, b.y - a.y);
};

/* 03 · Pullback: out of a macro detail into the whole picture, with a breath ------------------- */
/** Camera scale: `from` (macro) → 1 on an ease-out, then a small breath (1 → 0.985 → 1). */
export const pullback = (f: number, start: number, dur: number, from = 4.5) => {
  const t = ease(f, start, dur, CURVES.out);
  const breath = interpolate(f, [start + dur, start + dur + 14, start + dur + 34], [0, 1, 0], clamp);
  return from + (1 - from) * t - 0.015 * breath;
};

/* 04 · Parallax: layers at different depths move at different speeds -------------------------- */
export const DEPTH = {far: 0.35, mid: 0.7, near: 1.25};
/** Shifts its layer by the camera offset times its depth (far layers move least). */
export const Parallax: React.FC<{camX?: number; camY?: number; depth: number; children: React.ReactNode}> = ({camX = 0, camY = 0, depth, children}) => (
  <AbsoluteFill style={{transform: `translate(${-camX * depth}px, ${-camY * depth}px)`}}>{children}</AbsoluteFill>
);

/* 05 · Match cut: the same shape and motion carry across the cut ----------------------------- */
/**
 * One motion drives both shots, so the eye stays on the same point through the cut.
 * Returns which side of the cut the frame is on and the shared position.
 */
export const matchCut = (f: number, cutAt: number, at: (frame: number) => {x: number; y: number}) =>
  ({after: f >= cutAt, ...at(f)});

/* 06 · Track matte: type becomes a window the next scene comes through ------------------------ */
/**
 * SVG scene (children) seen only through the letters of `text`. `grow` (1 = set size) scales the
 * letters around (cx, cy); push it up (~16) and the window opens onto the whole next scene.
 */
export const TextMatte: React.FC<{
  id: string; text: string; cx?: number; cy?: number; size?: number; grow?: number; family: string; weight?: number;
  italic?: boolean; spacing?: number; children: React.ReactNode;
}> = ({id, text, cx = 360, cy = 640, size = 170, grow = 1, family, weight = 700, italic, spacing = 0, children}) => (
  <svg width={720} height={1280} style={{position: 'absolute'}}>
    <defs>
      <mask id={`tm-${id}`} maskUnits="userSpaceOnUse" x={0} y={0} width={720} height={1280}>
        <rect width={720} height={1280} fill="black" />
        <g transform={`translate(${cx} ${cy}) scale(${grow}) translate(${-cx} ${-cy})`}>
          <text x={cx} y={cy} textAnchor="middle" dominantBaseline="central" fontFamily={family} fontWeight={weight}
            fontStyle={italic ? 'italic' : 'normal'} fontSize={size} letterSpacing={spacing} fill="white">{text}</text>
        </g>
      </mask>
    </defs>
    <g mask={`url(#tm-${id})`}>{children}</g>
  </svg>
);

/* 07 · Wipe: one scene sweeps the other, clear direction, no dead frames ---------------------- */
/**
 * Reveals `children` over what is under it as `t` goes 0→1, along `dir`, with a soft feathered edge
 * and a thin line of light riding the edge (the Athar version: a sweep of light, not a hard promo wipe).
 */
export const Wipe: React.FC<{t: number; dir?: 'up' | 'down' | 'left' | 'right'; feather?: number; light?: string; children: React.ReactNode}> = ({
  t, dir = 'up', feather = 14, light = 'rgba(246,226,168,0.9)', children,
}) => {
  if (t <= 0) return null;
  const to = {up: 'top', down: 'bottom', left: 'left', right: 'right'}[dir];
  const edge = -feather + t * (100 + 2 * feather); // % along the direction
  const mask = `linear-gradient(to ${to}, black ${edge - feather}%, transparent ${edge}%)`;
  const vertical = dir === 'up' || dir === 'down';
  const pos = dir === 'up' ? {bottom: `${edge - feather / 2}%`} : dir === 'down' ? {top: `${edge - feather / 2}%`} : dir === 'left' ? {right: `${edge - feather / 2}%`} : {left: `${edge - feather / 2}%`};
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>{children}</AbsoluteFill>
      {t < 1 && <div style={{position: 'absolute', ...(vertical ? {left: 0, right: 0, height: 3} : {top: 0, bottom: 0, width: 3}), ...pos,
        background: light, boxShadow: `0 0 18px 6px ${light}`, opacity: Math.min(1, 4 * t, 4 * (1 - t))}} />}
    </>
  );
};

/* 08 · Glitch: a controlled break that marks the turn (exercise demo reels only) --------------- */
/**
 * During [start, start+dur] the content splits into offset colour channels and a few shifted slices,
 * strongest in the middle, then snaps back clean. Deterministic per frame.
 */
export const Glitch: React.FC<{f: number; start: number; dur?: number; strength?: number; children: React.ReactNode}> = ({f, start, dur = 8, strength = 1, children}) => {
  const t = f - start;
  if (t < 0 || t > dur) return <AbsoluteFill>{children}</AbsoluteFill>;
  const k = Math.sin((Math.PI * t) / dur) * strength; // 0 → 1 → 0
  const r = (n: number) => rand(f * 17 + n);
  const dx = (r(1) - 0.5) * 26 * k;
  const slices = Array.from({length: 4}, (_, i) => ({top: r(10 + i) * 90, h: 3 + r(20 + i) * 8, x: (r(30 + i) - 0.5) * 60 * k}));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${-dx}px)`, opacity: 0.7, mixBlendMode: 'screen'}}>
        <AbsoluteFill style={{filter: 'sepia(1) saturate(8) hue-rotate(-50deg)'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{transform: `translateX(${dx}px)`, opacity: 0.7, mixBlendMode: 'screen'}}>
        <AbsoluteFill style={{filter: 'sepia(1) saturate(8) hue-rotate(140deg)'}}>{children}</AbsoluteFill>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: 1 - 0.4 * k}}>{children}</AbsoluteFill>
      {slices.map((s, i) => (
        <AbsoluteFill key={i} style={{clipPath: `inset(${s.top}% 0 ${Math.max(0, 100 - s.top - s.h)}% 0)`, transform: `translateX(${s.x}px)`}}>{children}</AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};

/* 09 · Mask reveal: the word rises from behind a line, cleanly cut ---------------------------- */
/** The line draws first (if `line`), then the word slides up out from behind it inside a hard mask. */
export const MaskReveal: React.FC<{
  f: number; start: number; dur?: number; x?: number; y: number; line?: string; lineW?: number; children: React.ReactNode; height: number;
}> = ({f, start, dur = 14, x = 360, y, line, lineW = 260, children, height}) => {
  const lt = line ? ease(f, start - 8, 10, CURVES.inOut) : 1;
  const t = ease(f, start, dur, CURVES.out);
  return (
    <>
      <div style={{position: 'absolute', left: 0, width: 720, top: y - height, height, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, width: 720, top: 0, height, display: 'flex', justifyContent: 'center', alignItems: 'flex-end',
          transform: `translateX(${x - 360}px) translateY(${(1 - t) * 105}%)`}}>{children}</div>
      </div>
      {line && <div style={{position: 'absolute', left: x - (lineW * lt) / 2, top: y + 4, width: lineW * lt, height: 2, background: line, boxShadow: `0 0 10px ${line}`}} />}
    </>
  );
};

/* 10 · Split text: each word on the voice and the beat ----------------------------------------- */
/** Word start frames spread over [start, end] by word length (use measured voice times when you have them). */
export const splitTimes = (text: string, start: number, end: number) => {
  const words = text.replace(/[*/]/g, ' ').split(/\s+/).filter(Boolean);
  const w = words.map((x) => x.replace(/[^A-Za-z']/g, '').length + 3 + (/[,.]$/.test(x) ? 4 : 0));
  const tot = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  return w.map((x) => { const at = Math.round(start + ((end - start) * acc) / tot); acc += x; return at; });
};

/* 11 · Grain: thin grain that takes away the flat digital look --------------------------------- */
/** Film grain overlay: a new noise seed every 2 frames, soft-light blend. 0.05–0.09 reads as texture, not noise. */
export const Grain: React.FC<{f: number; opacity?: number; clip?: string}> = ({f, opacity = 0.07, clip}) => {
  const seed = Math.floor(f / 2) % 24;
  return (
    <svg width={720} height={1280} style={{position: 'absolute', pointerEvents: 'none', mixBlendMode: 'soft-light', opacity: opacity * 4, clipPath: clip}}>
      <filter id={`grain${seed}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width={720} height={1280} filter={`url(#grain${seed})`} />
    </svg>
  );
};

/* 12 · Glow (and sound): light shows where to look ------------------------------------------- */
/**
 * A warm pool of light at (x, y) and a gentle darkening everywhere else. Move (x, y) to lead the eye.
 * Sound effects: off by default in our reels; add one only when a reel asks for it.
 */
export const GuideGlow: React.FC<{x: number; y: number; r?: number; o?: number; color?: string; dim?: number}> = ({x, y, r = 170, o = 1, color = 'rgba(246,214,140,0.30)', dim = 0.45}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity: o,
    background: `radial-gradient(circle ${r}px at ${x}px ${y}px, ${color}, transparent 100%), radial-gradient(circle ${r * 2.4}px at ${x}px ${y}px, transparent 40%, rgba(1,10,7,${dim}) 100%)`}} />
);

/** Shared night backdrop for demos (the Ramadan reel's sky): gradient + centre green light. */
export const NightSky: React.FC = () => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#021510 0%,#05291f 52%,#0a4232 100%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 26% at 50% 68%, rgba(90,215,160,.17), transparent 70%)'}} />
  </>
);

/* ============================ STORYTELLING MOVES (13–21) ============================
 * Taken as moves from a reference reel we liked, then fitted to Athar: statements only (no spoken questions),
 * no music or sound effects, calm night look. Nothing of that reel's look, topic or branding is used. */

/* 13 · Objection hook: open on what she has been told, said as a statement ---------------------- */
/** A quote card: a small spaced label, then the statement rises line by line in serif italic. */
export const ObjectionCard: React.FC<{
  f: number; start: number; label: string; text: string; y?: number; mono: string; serif: string; color: string; accent: string;
}> = ({f, start, label, text, y = 520, mono, serif, color, accent}) => {
  const lines = text.split('/');
  const qo = ease(f, start, 10);
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center'}}>
      <div style={{fontFamily: mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.3em', color: accent, opacity: qo}}>{label}</div>
      <div style={{fontFamily: serif, fontStyle: 'italic', fontSize: 120, lineHeight: '90px', color: accent, opacity: 0.35 * qo, marginTop: 10}}>“</div>
      {lines.map((l, i) => {
        const t = ease(f, start + 8 + i * 9, 14, CURVES.out);
        return <div key={i} style={{fontFamily: serif, fontStyle: 'italic', fontWeight: 500, fontSize: 46, lineHeight: '58px', color,
          opacity: t, transform: `translateY(${(1 - t) * 24}px)`}}>{l}</div>;
      })}
    </div>
  );
};

/* 14 · Validate, then reframe: agree first, then mark the one mistaken word --------------------- */
/** A line of words; `mark` (word index) gets a gold underline that draws at `at`, and its colour turns gold. */
export const MarkedLine: React.FC<{
  f: number; text: string; mark: number; at: number; family: string; size?: number; color: string; accent: string; strike?: boolean;
}> = ({f, text, mark, at, family, size = 50, color, accent, strike}) => {
  const t = ease(f, at, 14, CURVES.inOut);
  return (
    <span style={{fontFamily: family, fontSize: size, color}}>
      {text.split(' ').map((w, i) => (
        <span key={i} style={{position: 'relative', display: 'inline-block', marginRight: '0.28em', color: i === mark && t > 0.5 ? accent : undefined}}>
          {w}
          {i === mark && <span style={{position: 'absolute', left: 0, height: 4, borderRadius: 2, width: `${100 * t}%`, background: accent,
            boxShadow: `0 0 12px ${accent}`, ...(strike ? {top: '52%'} : {bottom: -6})}} />}
        </span>
      ))}
    </span>
  );
};

/* 15 · The word becomes the object: the word breaks into light that gathers into its symbol ---------- */
/** Points on a circle / crescent outline (and inside it, for a filled look), for particles to gather into. */
export const circlePts = (cx: number, cy: number, r: number, n: number) =>
  Array.from({length: n}, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; const k = i % 3 === 0 ? 1 : 0.62 + 0.3 * rand(i + 400);
    return {x: cx + Math.cos(a) * r * k, y: cy + Math.sin(a) * r * k}; });
export const crescentPts = (cx: number, cy: number, r: number, n: number) =>
  Array.from({length: n}, (_, i) => {
    // fill the crescent: outer disc minus a disc offset to the right
    for (let k = 0; k < 40; k++) {
      const a = rand(i * 41 + k) * Math.PI * 2, d = Math.sqrt(rand(i * 43 + k + 7)) * r;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      if (Math.hypot(x - r * 0.45, y + r * 0.12) > r * 0.82) return {x: cx + x, y: cy + y};
    }
    return {x: cx - r * 0.8, y: cy};
  });
/**
 * Particles start spread over the word's box (x, y, w, h) while the word fades out, then fly to `to` points.
 * Draw inside an <svg>. Pair with the word itself as text that fades over [start, start+10].
 */
export const WordToShape: React.FC<{f: number; start: number; dur?: number; box: {x: number; y: number; w: number; h: number}; to: {x: number; y: number}[]; color: string}> = ({
  f, start, dur = 40, box, to, color,
}) => {
  if (f < start) return null;
  return (
    <g>
      {to.map((q, i) => {
        const d = (i % 9) * 1.6; // a soft stagger
        const t = ease(f, start + d, dur, CURVES.inOut);
        const sx = box.x + rand(i * 5 + 1) * box.w, sy = box.y + rand(i * 5 + 2) * box.h;
        const swirl = Math.sin(t * Math.PI) * (rand(i * 5 + 3) - 0.5) * 120; // a curved path, not a straight line
        const x = sx + (q.x - sx) * t + swirl, y = sy + (q.y - sy) * t;
        const o = interpolate(f, [start, start + 4], [0, 1], clamp);
        return <circle key={i} cx={x} cy={y} r={1.6 + rand(i + 77) * 1.6} fill={color} opacity={o * (0.65 + 0.35 * rand(i + 9))} />;
      })}
    </g>
  );
};

/* 16 · Morph instead of cut: one shape turns into the next, so the idea carries ---------------------- */
/** A rounded rectangle sampled by angle from its centre (a circle when r = w/2 = h/2). Convex shapes morph cleanly. */
export const rrectPts = (cx: number, cy: number, w: number, h: number, r: number, n = 96) =>
  Array.from({length: n}, (_, i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2, dx = Math.cos(a), dy = Math.sin(a);
    const hw = w / 2, hh = h / 2, rr = Math.min(r, hw, hh);
    // march out along the ray until we leave the rounded rect
    let lo = 0, hi = Math.hypot(hw, hh) + 1;
    for (let k = 0; k < 24; k++) {
      const m = (lo + hi) / 2, x = Math.abs(dx * m), y = Math.abs(dy * m);
      const qx = Math.max(x - (hw - rr), 0), qy = Math.max(y - (hh - rr), 0);
      const inside = x <= hw && y <= hh && Math.hypot(qx, qy) <= rr;
      if (inside) lo = m; else hi = m;
    }
    return {x: cx + dx * lo, y: cy + dy * lo};
  });
/** Mixes a list of shapes: `t` runs 0 → shapes.length-1 (0 = first shape, 1 = second, ...). */
export const morphPts = (shapes: {x: number; y: number}[][], t: number) => {
  const i = Math.max(0, Math.min(shapes.length - 2, Math.floor(t))), k = Math.max(0, Math.min(1, t - i));
  return shapes[i].map((p, j) => ({x: p.x + (shapes[i + 1][j].x - p.x) * k, y: p.y + (shapes[i + 1][j].y - p.y) * k}));
};
export const ptsPath = (pts: {x: number; y: number}[]) => 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') + 'Z';

/* 17 · Logic chain: each statement is a link, and the last link is where she stands ------------------- */
/** Vertical chain of links that light one after another; the last one glows gold. Draw inside an <svg>. */
export const ChainLinks: React.FC<{f: number; start: number; n: number; gap?: number; x?: number; y: number; step?: number; dim: string; accent: string}> = ({
  f, start, n, gap = 16, x = 360, y, step = 110, dim, accent,
}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const t = ease(f, start + i * gap, 12, CURVES.overshoot);
      const last = i === n - 1, cy = y + i * step;
      const c = last ? accent : dim;
      return (
        <g key={i} opacity={Math.min(1, t * 1.4)} transform={`translate(${x} ${cy}) scale(${0.6 + 0.4 * t}) translate(${-x} ${-cy})`}>
          {last && <rect x={x - 70} y={cy - 46} width={140} height={92} rx={46} fill={accent} opacity={0.18} style={{filter: 'blur(14px)'}} />}
          <rect x={x - 46} y={cy - 64} width={92} height={128} rx={46} fill="none" stroke={c} strokeWidth={last ? 9 : 7} />
        </g>
      );
    })}
  </g>
);

/* 18 · Āyah / duʿāʾ, word by word: whole Arabic words, right to left, each with its meaning ------------- */
/**
 * Lays out `words` right-to-left (first word on the right). Each word lights gold in turn and its English
 * gloss fades in under it. Whole words only, never split letters, so the Arabic stays joined.
 */
export const WordGloss: React.FC<{
  f: number; start: number; step?: number; words: {ar: string; en: string}[]; y: number; arabic: string; latin: string; color: string; accent: string; size?: number;
}> = ({f, start, step = 16, words, y, arabic, latin, color, accent, size = 76}) => (
  <div dir="rtl" style={{position: 'absolute', left: 30, right: 30, top: y, display: 'flex', justifyContent: 'center', gap: 34}}>
    {words.map((w, i) => {
      const t = ease(f, start + i * step, 12);
      const on = f >= start + i * step && f < start + (i + 1) * step + 6;
      return (
        <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div lang="ar" style={{fontFamily: arabic, fontWeight: 700, fontSize: size, lineHeight: 1.5, color: on || i === words.length - 1 && t >= 1 ? accent : color,
            opacity: 0.35 + 0.65 * t, textShadow: on ? `0 0 18px ${accent}` : 'none'}}>{w.ar}</div>
          <div dir="ltr" style={{fontFamily: latin, fontStyle: 'italic', fontSize: 26, color, opacity: t, transform: `translateY(${(1 - t) * 10}px)`}}>{w.en}</div>
        </div>
      );
    })}
  </div>
);

/* 19 · Series header bar: the same small bar every episode, so she knows where she is ------------------ */
/** A top bar "BRAND · SERIES" plus a number slot that rolls from `from` to `to` at `at` (or shows `to`). */
export const SeriesBar: React.FC<{f: number; at?: number; brand: string; series: string; from?: string; to: string; mono: string; color: string; accent: string; top?: number}> = ({
  f, at = 0, brand, series, from, to, mono, color, accent, top = 64,
}) => {
  const t = from == null ? 1 : ease(f, at, 12, CURVES.inOut);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top, height: 46, display: 'flex', alignItems: 'center', gap: 16, fontFamily: mono, fontWeight: 700,
      fontSize: 16, letterSpacing: '0.26em', color, borderBottom: `1px solid ${accent}55`}}>
      <span style={{color: accent}}>{brand}</span><span style={{opacity: 0.5}}>·</span><span>{series}</span>
      <span style={{marginLeft: 'auto', position: 'relative', height: 24, width: 56, overflow: 'hidden', color: accent}}>
        {from != null && <span style={{position: 'absolute', right: 0, transform: `translateY(${-t * 26}px)`, opacity: 1 - t}}>{from}</span>}
        <span style={{position: 'absolute', right: 0, transform: `translateY(${(1 - t) * 26}px)`, opacity: t}}>{to}</span>
      </span>
    </div>
  );
};

/* 20 · Cosmos → you → app: one push-in from the sky to her life to the screen ----------------------- */
/**
 * A chain of push-ins. Each stage zooms on past the camera (×`zoom`) as it leaves; the next stage always covers
 * the frame (it settles from 1.25× to 1×) and opens through a round window that grows from the focus point,
 * so no frame edge ever shows. Returns per stage {s, o, r}: scale, opacity, and window radius in px (undefined = no window).
 */
export const pushChain = (f: number, starts: number[], dur = 26, zoom = 3.2) =>
  starts.map((st, i) => {
    const inT = i === 0 ? 1 : ease(f, st - dur, dur, CURVES.inOut); // arriving
    const outT = i === starts.length - 1 ? 0 : ease(f, starts[i + 1] - dur, dur, CURVES.inOut); // leaving
    const s = (1 + 0.25 * (1 - inT)) * Math.pow(zoom, outT);
    return {s, o: i === 0 ? 1 : Math.min(1, inT * 3), r: inT < 1 ? 40 + 1500 * inT * inT : undefined};
  });
/** CSS mask for a pushChain window around (x, y). */
export const pushWindow = (r: number | undefined, x = 360, y = 640) =>
  r == null ? undefined : `radial-gradient(circle at ${x}px ${y}px, black ${r}px, transparent ${r + 260}px)`;

/* 21 · Title last, and loop: the name arrives at the end, and the last frame matches the first --------- */
/** 0 → 1 over the last `len` frames: cross back to the reel's opening composition so the replay is seamless. */
export const loopMix = (f: number, total: number, len = 14) => ease(f, total - len, len - 1, CURVES.inOut);

export {prog};
