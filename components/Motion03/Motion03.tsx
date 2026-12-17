import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {DarkStage} from '../shared/Backgrounds';
import {getLook, LookBackground} from '../shared/looks';
import {TypeHeadline} from '../shared/Headline';
import {TopProgress} from '../shared/TopProgress';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Motion03Props, motion03Meta} from './config';

const B = motion03Meta.beats;
const P = {x: 360, y: 694}; // the light point: the one fixed anchor across scenes
const HEX = [[126, 633], [246, 606], [373, 653], [506, 620], [173, 760], [426, 760], [566, 740]];
const hexPath = (r: number) => Array.from({length: 6}, (_, i) => {
  const a = (Math.PI / 3) * i - Math.PI / 2;
  return `${i ? 'L' : 'M'}${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join(' ') + 'Z';

export const Motion03: React.FC<Motion03Props> = (p) => {
  const f = useCurrentFrame();
  const L = getLook(p.look);
  const clear = 1 - prog(f, B.clear, 5, EASE.in);

  // Light: ignite → grow → (scenes change around it) → keeps breathing
  const ignite = prog(f, B.point, 10);
  const grow = interpolate(f, [B.raysGrow[0], B.raysGrow[1]], [0.25, 1], {...clamp, easing: EASE.inOut});
  const breathe = 1 + 0.04 * Math.sin(f / 9);
  const n = Math.max(6, Math.round(p.rays));
  const rays = Array.from({length: n}, (_, i) => {
    const a = (i / n) * 360 + 7 + f * 0.04; // very slow drift keeps the light alive
    const len = (380 + ((i * 137) % 5) * 70) * grow * ignite; // uneven lengths read as real light
    const w = 5 + ((i * 53) % 3) * 2;
    return {a, len, w, o: (0.35 + ((i * 29) % 4) * 0.1) * ignite};
  });

  // Next scene: envelope expands from the light point
  const env = prog(f, B.next, 6);
  const envDraw = prog(f, B.next, 8, EASE.out);

  return (
    <AbsoluteFill>
      {L.id === 'reference' ? <DarkStage /> : <LookBackground look={L} ambient={0.7} />}
      <TopProgress label={f < B.clear + 5 ? p.label : p.nextLabel} from={0} to={f < B.next ? 0.05 : 0.075} start={0} grow={f < B.next ? 12 : B.next + 10}
        showCount={false} y={140} gold={L.id === 'reference' ? '#cdac65' : p.accent} track={L.id === 'reference' ? 'rgba(80,70,62,0.5)' : L.track}
        labelColor={L.id === 'reference' ? '#a8a6a7' : L.label} font={L.mono} />

      {/* ---- light (drawn under the content so text stays legible) ---- */}
      <svg width={720} height={1280} style={{position: 'absolute', mixBlendMode: L.dark ? 'screen' : 'multiply'}}>
        <defs>
          <linearGradient id="m03ray" x1="0" x2="1">
            <stop offset="0" stopColor={p.light} stopOpacity={0.9} />
            <stop offset="0.35" stopColor={p.light} stopOpacity={0.35} />
            <stop offset="1" stopColor={p.light} stopOpacity={0} />
          </linearGradient>
          <radialGradient id="m03core">
            <stop offset="0" stopColor={L.dark ? '#fffbea' : p.light} />
            <stop offset="0.18" stopColor={L.dark ? '#ffeab0' : p.light} stopOpacity={0.95} />
            <stop offset="0.45" stopColor={p.light} stopOpacity={0.28} />
            <stop offset="1" stopColor={p.light} stopOpacity={0} />
          </radialGradient>
          <filter id="m03blur"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <g filter="url(#m03blur)">
          {rays.map((r, i) => (
            <polygon key={i} transform={`translate(${P.x} ${P.y}) rotate(${r.a})`} opacity={r.o}
              points={`0,${-r.w / 2} ${r.len},${-0.5} ${r.len},0.5 0,${r.w / 2}`} fill="url(#m03ray)" />
          ))}
        </g>
        <circle cx={P.x} cy={P.y} r={70 * ignite * breathe} fill="url(#m03core)" />
        <circle cx={P.x} cy={P.y} r={7 * ignite} fill={L.dark ? '#fffdf2' : p.light} />
      </svg>

      {/* ---- scene 1 ---- */}
      <AbsoluteFill style={{opacity: clear}}>
        <TypeHeadline text={p.headline} start={B.type} cps={26} y={240} size={44} color={p.text} accentColor={p.accent}
          family={L.id === 'reference' ? undefined : L.sans} accentFamily={L.accent} />
        <TypeHeadline text={p.sub} start={B.sub} cps={45} y={350} size={24} weight={400} color={L.id === 'reference' ? '#8b8580' : L.label} accentColor={L.id === 'reference' ? '#8b8580' : L.label}
          family={L.id === 'reference' ? undefined : L.sans} />
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          {HEX.map(([x, y], i) => {
            const s = pop(f, B.hexes + i * 4, 9, 1.2);
            const gold = i === 3 ? prog(f, B.goldHex, 8) : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <path d={hexPath(30)} fill={L.id === 'reference' ? '#9a7a3c' : p.accent} fillOpacity={gold * 0.9}
                  stroke={gold ? (L.id === 'reference' ? '#c9a45c' : p.accent) : (L.id === 'reference' ? '#f1ece4' : p.text)} strokeWidth={2} />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>

      {/* ---- scene 2: born from the light ---- */}
      {f >= B.next && (
        <AbsoluteFill>
          <TypeHeadline text={p.nextHeadline} start={B.next + 4} cps={34} y={240} size={40} color={p.text} accentColor={p.accent} accentItalic
            family={L.id === 'reference' ? undefined : L.sans} accentFamily={L.accent} />
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <g transform={`translate(${P.x} ${P.y + 16}) scale(${0.2 + 0.8 * env}) translate(${-P.x} ${-P.y - 16})`} opacity={env}>
              <rect x={228} y={640} width={264} height={140} fill={L.dark ? 'rgba(30,22,16,0.25)' : 'rgba(255,255,255,0.5)'} stroke={L.id === 'reference' ? '#d9cbb8' : p.text} strokeWidth={2.5}
                pathLength={1} strokeDasharray={`${envDraw} 1`} />
              <path d="M228 640 L360 714 L492 640" fill="none" stroke={L.id === 'reference' ? '#d9cbb8' : p.text} strokeWidth={2.5} pathLength={1} strokeDasharray={`${envDraw} 1`} />
              <circle cx={360} cy={730} r={20 * pop(f, B.next + 14, 8, 1.2)} fill="#d9aa52" opacity={0.9} />
            </g>
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
