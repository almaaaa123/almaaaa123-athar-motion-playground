import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from './anim';

/** Reel A: warm night sky, faint twinkling stars, four layered dunes. */
export const DesertNight: React.FC<{top?: string; glow?: string; dunes?: string[]}> = ({
  top = '#151013', glow = 'rgba(122,72,34,0.32)',
  dunes = ['#24150f', '#3e2820', '#5c3924', '#7f4d29'],
}) => {
  const frame = useCurrentFrame();
  const stars = Array.from({length: 46}, (_, i) => ({
    x: rand(i) * 720, y: rand(i + 99) * 980, r: rand(i + 7) * 1.4 + 0.6, ph: rand(i + 3) * 6.28,
    spark: i % 9 === 0,
  }));
  const wave = (base: number, amp: number, ph: number) => {
    let d = `M0 ${base}`;
    for (let x = 0; x <= 720; x += 24) d += ` L${x} ${base + Math.sin(x / 150 + ph) * amp + Math.sin(x / 63 + ph * 2) * amp * 0.25}`;
    return d + ' L720 1280 L0 1280 Z';
  };
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${top} 0%, #1d1512 55%, #24170f 100%)`}}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse 60% 42% at 50% 60%, ${glow}, transparent 70%)`}} />
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        {stars.map((s, i) => {
          const tw = 0.35 + 0.35 * Math.sin(frame / 14 + s.ph);
          return s.spark ? (
            <path key={i} d={`M${s.x} ${s.y - 5}L${s.x + 1.2} ${s.y - 1.2}L${s.x + 5} ${s.y}L${s.x + 1.2} ${s.y + 1.2}L${s.x} ${s.y + 5}L${s.x - 1.2} ${s.y + 1.2}L${s.x - 5} ${s.y}L${s.x - 1.2} ${s.y - 1.2}Z`} fill="#8f7a66" opacity={tw} />
          ) : <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#a8927c" opacity={tw * 0.6} />;
        })}
        {dunes.map((c, i) => (
          <g key={i}>
            <path d={wave(1040 + i * 62, 20 - i * 3, i * 1.7)} fill={c} />
            <path d={wave(1040 + i * 62, 20 - i * 3, i * 1.7).split(' L720 1280')[0]} fill="none" stroke="#c08a5a" strokeOpacity={0.18} strokeWidth={1.5} />
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Reel B: near-black stage, soft diagonal light shaft, drifting dust particles. */
export const DarkStage: React.FC<{tint?: string}> = ({tint = 'rgba(150,118,70,0.22)'}) => {
  const frame = useCurrentFrame();
  const dust = Array.from({length: 60}, (_, i) => ({x: rand(i + 5) * 720, y: rand(i + 50) * 1280, r: rand(i + 11) * 2 + 1, v: rand(i + 2) * 0.5 + 0.15, ph: rand(i) * 6}));
  return (
    <AbsoluteFill style={{background: '#050304'}}>
      <AbsoluteFill style={{background: `linear-gradient(100deg, transparent 52%, ${tint} 66%, transparent 80%)`, filter: 'blur(18px)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,.55), transparent 22%, transparent 78%, rgba(0,0,0,.55))'}} />
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        {dust.map((d, i) => {
          const y = (d.y - frame * d.v + 1280) % 1280;
          return <circle key={i} cx={d.x + Math.sin(frame / 40 + d.ph) * 6} cy={y} r={d.r} fill="#f3e6cf" opacity={0.25 + 0.45 * Math.abs(Math.sin(frame / 30 + d.ph))} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};
