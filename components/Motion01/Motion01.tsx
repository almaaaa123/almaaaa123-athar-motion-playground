import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {DesertNight} from '../shared/Backgrounds';
import {getLook, LookBackground} from '../shared/looks';
import {Headline} from '../shared/Headline';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Motion01Props, motion01Meta} from './config';

const C = {x: 360, y: 672, r: 220};
// measured: the reference count is a gentle S-curve — slow first numbers, steady middle, soft landing
const COUNT_EASE = Easing.bezier(0.25, 0, 0.75, 1);
const B = motion01Meta.beats;

/** 4-point sparkle used for the ring stars */
const sparkle = (s: number) =>
  `M0 ${-s} C${s * 0.12} ${-s * 0.12} ${s * 0.12} ${-s * 0.12} ${s} 0 C${s * 0.12} ${s * 0.12} ${s * 0.12} ${s * 0.12} 0 ${s} C${-s * 0.12} ${s * 0.12} ${-s * 0.12} ${s * 0.12} ${-s} 0 C${-s * 0.12} ${-s * 0.12} ${-s * 0.12} ${-s * 0.12} 0 ${-s}Z`;

export const Motion01: React.FC<Motion01Props> = (p) => {
  const frame = useCurrentFrame();
  const L = getLook(p.look);
  const n = Math.max(1, Math.round(p.count));

  // Count-up: slow start, fast middle, soft landing (ease-in-out over 42 frames)
  const value = interpolate(frame, [B.countFrom, B.countEnd], [0, n], {...clamp, easing: COUNT_EASE});
  const shown = Math.floor(value + 0.0001);
  const numOpacity = interpolate(frame, [B.countStart, B.countStart + 3, B.countFrom + 3], [0, 0.4, 1], clamp);

  // Exit: dim → horizon line wipes → fade out (line is handed to the next scene)
  const dim = interpolate(frame, [B.exitDim, B.exitDim + 6], [1, 0.45], clamp);
  const gone = 1 - prog(frame, B.exitOut, 4, EASE.in);
  const sceneOpacity = dim * gone;
  const lineW = interpolate(frame, [B.exitLine, B.exitLine + 8], [0, 522], {...clamp, easing: EASE.inOut});

  // Ring: one star per counted item, starting at 12 o'clock, clockwise
  const angle = (i: number) => -Math.PI / 2 + (i / n) * Math.PI * 2;
  // Ring runs ahead of the number (it starts first), so the eye reads 'progress' before the digits settle
  const ring = interpolate(frame, [B.ringStart, B.ringEnd], [0, 1], clamp);
  const arcFrac = Math.min(1, ring + 0.5 / n); // connector line leads the stars slightly
  const circ = 2 * Math.PI * C.r;

  return (
    <AbsoluteFill style={{background: p.bg}}>
      {L.id === 'reference' ? <DesertNight top={p.bg} /> : <LookBackground look={L} />}
      <AbsoluteFill style={{opacity: sceneOpacity}}>
        <Headline text={p.headline} start={B.words[0]} at={B.words} y={272} size={58} color={p.text} accentColor={p.accent}
          family={L.sans} weight={L.sansWeight} dimColor={L.dim} accentFamily={L.accent} accentItalic={L.accentItalic} accentScale={L.accentScale} accentWeight={L.id === 'reference' ? 400 : 600} />

        {/* warm glow behind the number */}
        <div style={{position: 'absolute', left: C.x - 200, top: C.y - 200, width: 400, height: 400, borderRadius: '50%',
          background: `radial-gradient(circle, ${L.dark ? 'rgba(150,96,46,' : 'rgba(214,170,90,'}${(L.dark ? 0.35 : 0.22) * prog(frame, 5, 30)}) 0%, transparent 65%)`}} />

        <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
          <circle cx={C.x} cy={C.y} r={C.r} fill="none" stroke={p.line} strokeWidth={2} strokeOpacity={0.75}
            strokeDasharray={`${circ * arcFrac} ${circ}`} transform={`rotate(-90 ${C.x} ${C.y})`} />
          {Array.from({length: n}).map((_, i) => {
            // stars pop as the ring sweeps past them
            const s = pop(frame, B.ringStart + (i / n) * (B.ringEnd - B.ringStart), 7, 1.35);
            const x = C.x + Math.cos(angle(i)) * C.r;
            const y = C.y + Math.sin(angle(i)) * C.r;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${s})`}>
                <circle r={9} fill={p.star} opacity={0.18} />
                <path d={sparkle(11)} fill={p.star} />
              </g>
            );
          })}
        </svg>

        <div style={{position: 'absolute', left: 0, right: 0, top: C.y - 92, textAlign: 'center', fontFamily: L.sans, fontWeight: 700,
          fontSize: 154, lineHeight: '170px', color: p.text, opacity: numOpacity, fontVariantNumeric: 'tabular-nums', letterSpacing: '-0.02em'}}>
          {shown}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 766, textAlign: 'center', fontFamily: L.mono, fontWeight: 500,
          fontSize: 20, letterSpacing: '0.42em', paddingLeft: '0.42em', color: p.accent, opacity: prog(frame, B.unitIn, 8)}}>
          {p.unit}
        </div>
      </AbsoluteFill>

      {/* hand-off line: becomes the horizon of Motion 02 */}
      <div style={{position: 'absolute', left: 360 - lineW / 2, width: lineW, top: 692, height: 2, background: p.line, opacity: 0.95}} />
    </AbsoluteFill>
  );
};
