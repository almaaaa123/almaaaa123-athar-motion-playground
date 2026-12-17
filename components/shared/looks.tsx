// Phase 2 — "looks": the same four techniques, re-skinned in Athar directions.
// A look controls STRUCTURE (background, fonts, caption treatment, card style).
// Colours stay ordinary props, so each look also ships colour presets (see each motion's config.ts).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT, FONT2} from './fonts';
import {rand} from './anim';

export type LookId = 'reference' | 'athar-night' | 'athar-dawn' | 'athar-paper';

export type Look = {
  id: LookId;
  name: string;
  note: string;
  sans: string;
  sansWeight: number;
  accent: string; // font for emphasis words
  accentItalic: boolean;
  accentScale: number;
  mono: string;
  dark: boolean;
  pillBg: string;
  pillBorder: string;
  pillText: string;
  captions: 'bar' | 'scrim' | 'plain';
  dim: string; // colour a word passes through while arriving
  label: string; // small labels, sub-lines
  track: string; // progress-bar track
  ink: string; // outlines on cards / figure
};

export const LOOKS: Record<LookId, Look> = {
  reference: {
    id: 'reference', name: 'Reference', note: 'Phase 1 recreation, as in the source reels.',
    sans: FONT.sans, sansWeight: 600, accent: FONT.serif, accentItalic: true, accentScale: 1.18, mono: FONT.mono, dark: true,
    pillBg: 'rgba(38,20,15,0.75)', pillBorder: '#b48a56', pillText: '#e8d6c8', captions: 'bar',
    dim: '#6d635b', label: '#968b89', track: 'rgba(120,98,80,0.45)', ink: '#1d2c7a',
  },
  'athar-night': {
    id: 'athar-night', name: 'Athar Night', note: 'Chosen direction: emerald night sky, glowing white tree, fireflies, gold crescent.',
    sans: FONT2.outfit, sansWeight: 600, accent: FONT2.cormorant, accentItalic: true, accentScale: 1.22, mono: FONT2.dmMono, dark: true,
    pillBg: 'rgba(3,26,19,0.8)', pillBorder: '#c9a45c', pillText: '#f2ead9', captions: 'scrim',
    dim: '#3f6e5c', label: '#9fc7b4', track: 'rgba(140,205,170,0.25)', ink: '#05261c',
  },
  'athar-dawn': {
    id: 'athar-dawn', name: 'Athar Dawn', note: 'Fajr light: indigo to apricot sky, tree in silhouette. Softer, hopeful.',
    sans: FONT2.manrope, sansWeight: 700, accent: FONT2.frauncesItalic, accentItalic: true, accentScale: 1.12, mono: FONT2.dmMono, dark: true,
    pillBg: 'rgba(43,31,58,0.62)', pillBorder: '#ffd28a', pillText: '#fff6e8', captions: 'scrim',
    dim: '#8f7d95', label: '#e8d3c8', track: 'rgba(255,240,220,0.28)', ink: '#2a1d33',
  },
  'athar-paper': {
    id: 'athar-paper', name: 'Athar Planner', note: 'Planner page: warm paper, ink, gold — ties videos to your Etsy trackers.',
    sans: FONT2.fraunces, sansWeight: 600, accent: FONT2.caveat, accentItalic: false, accentScale: 1.32, mono: FONT2.dmMono, dark: false,
    pillBg: '#fbf7ee', pillBorder: '#c38f34', pillText: '#2a241c', captions: 'plain',
    dim: '#cbc1b0', label: '#7a6f60', track: 'rgba(38,32,25,0.14)', ink: '#2a241c',
  },
};

export const getLook = (id?: string): Look => LOOKS[(id as LookId) in LOOKS ? (id as LookId) : 'reference'];

/* ------------------------------------------------------------------ */
/* Backgrounds                                                          */
/* ------------------------------------------------------------------ */

/** Stylised glowing tree (the Athar motif). Deterministic branching, drawn as strokes. */
export const Tree: React.FC<{x: number; y: number; h: number; color: string; glow: number; leaves?: boolean}> = ({x, y, h, color, glow, leaves = true}) => {
  const paths: string[] = [];
  const tips: [number, number][] = [];
  const grow = (x0: number, y0: number, len: number, ang: number, depth: number, seed: number) => {
    const x1 = x0 + Math.sin(ang) * len, y1 = y0 - Math.cos(ang) * len;
    const cx = (x0 + x1) / 2 + Math.cos(ang) * len * 0.12 * (rand(seed) - 0.5);
    paths.push(`M${x0.toFixed(1)} ${y0.toFixed(1)} Q${cx.toFixed(1)} ${((y0 + y1) / 2).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    if (depth === 0) { tips.push([x1, y1]); return; }
    const spread = 0.42 + rand(seed + 1) * 0.2;
    grow(x1, y1, len * 0.72, ang - spread, depth - 1, seed * 3 + 1);
    grow(x1, y1, len * 0.72, ang + spread, depth - 1, seed * 3 + 2);
    if (depth > 2 && rand(seed + 5) > 0.5) grow(x1, y1, len * 0.6, ang + (rand(seed + 9) - 0.5) * 0.3, depth - 2, seed * 3 + 3);
  };
  grow(x, y, h * 0.3, 0, 5, 7);
  return (
    <g>
      <defs><filter id={`tg${Math.round(x)}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter></defs>
      <g filter={`url(#tg${Math.round(x)})`} opacity={glow}>
        {paths.map((d, i) => <path key={i} d={d} stroke={color} strokeWidth={Math.max(1.5, 9 - i * 0.12)} fill="none" strokeLinecap="round" />)}
      </g>
      {paths.map((d, i) => <path key={i} d={d} stroke={color} strokeWidth={Math.max(1.2, 6 - i * 0.09)} fill="none" strokeLinecap="round" />)}
      {leaves && tips.map(([tx, ty], i) => <circle key={i} cx={tx} cy={ty} r={2.6 + rand(i) * 2.4} fill={color} opacity={0.9} />)}
    </g>
  );
};

export const Fireflies: React.FC<{n: number; color: string; top?: number; bottom?: number}> = ({n, color, top = 300, bottom = 1180}) => {
  const f = useCurrentFrame();
  return (
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      <defs><radialGradient id={`ff${color.slice(1)}`}><stop offset="0" stopColor={color} /><stop offset="0.25" stopColor={color} stopOpacity={0.55} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient></defs>
      {Array.from({length: n}, (_, i) => {
        const x = rand(i + 31) * 720 + Math.sin(f / (40 + rand(i) * 30) + i) * 22;
        const y = top + rand(i + 77) * (bottom - top) + Math.cos(f / (50 + rand(i + 3) * 30) + i) * 16;
        const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(f / (18 + rand(i + 4) * 14) + i * 1.7));
        return <circle key={i} cx={x} cy={y} r={10 + rand(i + 2) * 6} fill={`url(#ff${color.slice(1)})`} opacity={pulse} />;
      })}
    </svg>
  );
};

export const StarField: React.FC<{n: number; color: string; maxY: number; fade?: boolean}> = ({n, color, maxY, fade}) => {
  const f = useCurrentFrame();
  return (
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      {Array.from({length: n}, (_, i) => {
        const y = rand(i + 99) * maxY;
        return <circle key={i} cx={rand(i) * 720} cy={y} r={rand(i + 7) * 1.3 + 0.4} fill={color}
          opacity={(0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))) * (fade ? 1 - y / maxY : 1)} />;
      })}
    </svg>
  );
};

export const Crescent: React.FC<{x: number; y: number; r: number; color: string}> = ({x, y, r, color}) => (
  <svg width={720} height={1280} style={{position: 'absolute'}}>
    <defs>
      <mask id="lkcres"><rect width={720} height={1280} fill="black" /><circle cx={x} cy={y} r={r} fill="white" /><circle cx={x + r * 0.42} cy={y - r * 0.3} r={r * 0.86} fill="black" /></mask>
      <radialGradient id="lkcg"><stop offset="0" stopColor={color} stopOpacity={0.35} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 2.6} fill="url(#lkcg)" />
    <rect width={720} height={1280} fill={color} mask="url(#lkcres)" />
  </svg>
);

/** Ground silhouette with the glowing tree. `y` = top of the hill. */
const Hill: React.FC<{fill: string; tree: string; glow: number; y?: number}> = ({fill, tree, glow, y = 1110}) => (
  <svg width={720} height={1280} style={{position: 'absolute'}}>
    <path d={`M0 ${y + 40} C180 ${y - 10} 300 ${y - 18} 380 ${y - 12} C520 ${y - 2} 620 ${y + 20} 720 ${y + 30} L720 1280 L0 1280 Z`} fill={fill} />
    <Tree x={112} y={y + 22} h={175} color={tree} glow={glow} />
  </svg>
);

/** `moon`: where the gold crescent sits (night look); default is upper right, clear of headlines, rays and the host. */
export const LookBackground: React.FC<{look: Look; ambient?: number; moon?: {x: number; y: number}}> = ({look, ambient = 1, moon = {x: 634, y: 262}}) => {
  if (look.id === 'athar-night') return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#021510 0%,#05291f 52%,#0a4232 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 30% at 50% 90%, rgba(90,215,160,.16), transparent 70%)'}} />
      <StarField n={70} color="#eafff4" maxY={980} />
      <Crescent x={moon.x} y={moon.y} r={22} color="#e8bf68" />
      <Hill fill="#020f0b" tree="#f4fff9" glow={0.85} />
      <Fireflies n={Math.round(14 * ambient)} color="#f2c66b" />
    </AbsoluteFill>
  );
  if (look.id === 'athar-dawn') return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#1b1934 0%,#3a2d55 34%,#8a5a6e 64%,#d98d63 84%,#f2c07d 100%)'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 22% at 50% 92%, rgba(255,226,160,.55), transparent 70%)'}} />
      <StarField n={40} color="#fff3df" maxY={520} fade />
      <Hill fill="#2a1d33" tree="#2a1d33" glow={0} />
      <Fireflies n={Math.round(8 * ambient)} color="#ffe3a6" top={500} />
    </AbsoluteFill>
  );
  if (look.id === 'athar-paper') return (
    <AbsoluteFill style={{background: '#f4eee2'}}>
      <AbsoluteFill style={{backgroundImage: 'radial-gradient(circle, rgba(60,48,30,.16) 1.3px, transparent 1.6px)', backgroundSize: '28px 28px', backgroundPosition: '14px 14px'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, transparent 60%, rgba(120,90,40,.10))'}} />
      <svg width={720} height={1280} style={{position: 'absolute', opacity: 0.55}}>
        <line x1={40} x2={680} y1={1172} y2={1172} stroke="#c38f34" strokeWidth={2} />
        <Tree x={112} y={1172} h={160} color="#c38f34" glow={0} leaves />
      </svg>
    </AbsoluteFill>
  );
  return null;
};
