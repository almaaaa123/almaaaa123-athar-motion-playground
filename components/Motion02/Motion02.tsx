import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {DesertNight} from '../shared/Backgrounds';
import {getLook, Look, LookBackground} from '../shared/looks';
import {Headline} from '../shared/Headline';
import {TopProgress} from '../shared/TopProgress';
import {clamp, EASE, mixColor, pop, prog} from '../shared/anim';
import {Motion02Props, motion02Meta} from './config';

const B = motion02Meta.beats;
const SUN = {x: 360, y: 580, r: 100};
const HORIZON = 693;

const Pill: React.FC<{text: string; o: number; y?: number; L: Look}> = ({text, o, y = 979, L}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', opacity: o}}>
    <div style={{height: 42, padding: '0 28px', borderRadius: 21, border: `2px solid ${L.pillBorder}`, background: L.pillBg,
      display: 'flex', alignItems: 'center', fontFamily: L.mono, fontSize: 17, letterSpacing: '0.16em', color: L.pillText}}>{text}</div>
  </div>
);

const Sparkle: React.FC<{x: number; y: number; s: number; color: string}> = ({x, y, s, color}) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} fill={color}
    d="M0 -9 C1 -1 1 -1 9 0 C1 1 1 1 0 9 C-1 1 -1 1 -9 0 C-1 -1 -1 -1 0 -9Z" />
);

export const Motion02: React.FC<Motion02Props> = (p) => {
  const f = useCurrentFrame();
  const L = getLook(p.look);
  const hl = {family: L.sans, weight: L.sansWeight, dimColor: L.dim, accentFamily: L.accent, accentItalic: L.accentItalic, accentScale: L.accentScale, accentWeight: L.id === 'reference' ? 400 : 600};
  const out = 1 - prog(f, B.out, 12, EASE.inOut);

  // Sun: rises from fully below the horizon; the horizon acts as a mask
  const rise = interpolate(f, [B.sunRise[0], B.sunRise[1]], [SUN.r * 2 + 13, 0], {...clamp, easing: Easing.out(Easing.quad)});
  const cardIn = prog(f, B.card, 7);
  const rays = Array.from({length: 9}, (_, i) => {
    const a = ((-70 + i * 17.5) * Math.PI) / 180; // fan from 20° above left horizontal to right
    const g = prog(f, B.rays + i * 1.6, 7);
    const r0 = 124, r1 = 124 + 52 * g;
    return {x1: SUN.x + Math.sin(a) * r0, y1: SUN.y - Math.cos(a) * r0, x2: SUN.x + Math.sin(a) * r1, y2: SUN.y - Math.cos(a) * r1, o: g};
  });

  // Next tip
  const moon = prog(f, B.moon, 16, EASE.inOut);
  const moonColor = mixColor('#5a3f28', p.sun, prog(f, B.moon + 4, 14));
  const lamp = prog(f, B.lamp, 10);

  return (
    <AbsoluteFill>
      {L.id === 'reference' ? <DesertNight top={p.bg} /> : <LookBackground look={L} />}
      <TopProgress label={p.label} index={f < B.next ? 1 : 2} from={f < B.next ? 0 : 1 / 22} to={f < B.next ? 1 / 22 : 2 / 22} start={f < B.next ? B.bar : B.next} grow={12} gold={p.accent} font={L.mono} track={L.track} labelColor={L.label} />

      {/* ---- Tip 1 ---- */}
      <AbsoluteFill style={{opacity: out}}>
        <Headline text={p.headline} start={B.words[0]} at={B.words} y={266} color={p.text} accentColor={p.accent} {...hl} />
        <div style={{position: 'absolute', left: 260, top: 560, width: 200, height: 260, borderRadius: '50%',
          background: `radial-gradient(ellipse, rgba(226,170,90,${0.22 * prog(f, 8, 20)}), transparent 70%)`}} />
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <defs><clipPath id="m02sky"><rect x={0} y={0} width={720} height={HORIZON} /></clipPath></defs>
          <g clipPath="url(#m02sky)">
            <circle cx={SUN.x} cy={SUN.y + rise} r={SUN.r} fill={p.sun} />
          </g>
          {rays.map((r, i) => (
            <line key={i} x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke={p.sun} strokeOpacity={0.85 * r.o} strokeWidth={4.5} strokeLinecap="round" />
          ))}
          <line x1={99} x2={621} y1={HORIZON} y2={HORIZON} stroke={p.line} strokeWidth={2.5} />

          {/* prayer-mat card */}
          <g opacity={cardIn} transform={`translate(0 ${10 * (1 - cardIn)})`}>
            <rect x={252} y={752} width={216} height={168} rx={10} fill={p.card} stroke={L.id === 'reference' ? '#e3b46a' : p.accent} strokeWidth={3} />
            <rect x={264} y={764} width={192} height={144} rx={4} fill="none" stroke="#c08a52" strokeOpacity={0.55} strokeWidth={1.5} />
            <path d="M332 842 V806 a28 28 0 0 1 56 0 V842" fill="none" stroke="#e7ae73" strokeWidth={4} strokeLinecap="round" />
            {Array.from({length: 7}).map((_, i) => (
              <rect key={i} x={287 + i * 22.6 - 6} y={880} width={12} height={12} transform={`rotate(45 ${287 + i * 22.6} 886)`} fill="#e0a86c" />
            ))}
          </g>
        </svg>
        <Pill text={p.source} o={prog(f, B.source, 5)} L={L} />
      </AbsoluteFill>

      {/* ---- Tip 2 (hand-off) ---- */}
      {f >= B.next - 1 && (
        <AbsoluteFill>
          <Headline text={p.nextHeadline} start={B.next} at={B.nextWords} y={236} color={p.text} accentColor={p.accent} {...hl} />
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <defs>
              <mask id="m02moon"><rect width={720} height={1280} fill="black" /><circle cx={360} cy={540} r={72} fill="white" /><circle cx={392} cy={515} r={62} fill="black" /></mask>
              <radialGradient id="m02lamp"><stop offset="0" stopColor="#e9b46a" stopOpacity={0.35} /><stop offset="1" stopColor="#e9b46a" stopOpacity={0} /></radialGradient>
            </defs>
            <g opacity={moon} transform={`translate(360 540) scale(${0.88 + 0.12 * moon}) translate(-360 -540)`}>
              <circle cx={360} cy={540} r={110} fill="url(#m02lamp)" opacity={0.6} />
              <rect width={720} height={1280} fill={moonColor} mask="url(#m02moon)" />
            </g>
            {[[270, 470], [455, 455], [462, 590], [300, 640]].map(([x, y], i) => (
              <Sparkle key={i} x={x} y={y} s={pop(f, B.sparkles + i * 3, 8, 1.4) * (i % 2 ? 0.8 : 1.1)} color={p.sun} />
            ))}
            <g opacity={lamp}>
              <ellipse cx={360} cy={760} rx={150} ry={120} fill="url(#m02lamp)" />
              <path d="M322 696 H398 L420 784 H300 Z" fill="#c9a57e" />
              <rect x={355} y={784} width={10} height={86} fill="#d8b99a" />
              <ellipse cx={360} cy={878} rx={44} ry={10} fill="#d8b99a" />
            </g>
          </svg>
          <Pill text={p.nextSource} o={prog(f, B.nextSource, 5)} L={L} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
