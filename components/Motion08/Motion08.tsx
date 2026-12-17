import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Bubble, Cap, Field, makePath, pointAt, stageFor, Tag, Walker, WornPath} from '../shared/paths';
import {Motion08Props, motion08Meta} from './config';

const B = motion08Meta.beats;
// measured from reel D (720×1280): the old, deep path and the new branch leaving it at the fork
export const OLD = makePath([
  {x: 100, y: 1330}, {x: 200, y: 1080}, {x: 290, y: 880}, {x: 400, y: 790}, {x: 462, y: 700}, {x: 488, y: 560}, {x: 440, y: 380}, {x: 360, y: 200}, {x: 330, y: 40}, {x: 325, y: -40},
]);
export const NEW = makePath([
  {x: 290, y: 880}, {x: 225, y: 760}, {x: 170, y: 640}, {x: 130, y: 470}, {x: 140, y: 320}, {x: 210, y: 170}, {x: 300, y: 50}, {x: 325, y: -40},
]);
const FORK = (() => { const ss = OLD.samples; let best = 0; ss.forEach((q, i) => { if (Math.hypot(q.x - 290, q.y - 880) < Math.hypot(ss[best].x - 290, ss[best].y - 880)) best = i; }); return ss[best].s / OLD.length; })();
const CROSS_U = FORK + 0.11;

export const Motion08: React.FC<Motion08Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor(p.look, p.accent);
  const lines = p.lines.split('\n');

  // walker: up the old path → pause at the fork → new branch, twice
  let pos = pointAt(OLD, interpolate(f, B.walk1, [0.1, FORK], {...clamp, easing: EASE.out}));
  let o = 1;
  let newTo = 0;
  if (f >= B.walk2[0] && f < B.walk3[0]) {
    const u = interpolate(f, B.walk2, [0, 0.66], clamp);
    pos = pointAt(NEW, u); newTo = u;
    o = 1 - prog(f, B.walk2[1] - 6, 6);
  } else if (f >= B.walk3[0]) {
    const u = interpolate(f, B.walk3, [0, 0.66], clamp);
    pos = pointAt(NEW, u); newTo = 0.66;
    o = prog(f, B.walk3[0], 4) * (1 - prog(f, B.walk3[1] - 5, 5));
  }
  const newStrength = f < B.walk3[0] ? 0.45 : 0.45 + 0.3 * prog(f, B.walk3[0], B.walk3[1] - B.walk3[0]);
  const close = prog(f, B.close[0], B.close[1] - B.close[0], EASE.inOut);
  const cross = pointAt(OLD, CROSS_U);
  const prev = f >= B.preview[0] && f < B.preview[1] + 4;
  const prevU = Math.min(0.66, newTo + 0.3);

  return (
    <AbsoluteFill>
      <Field st={st} seed={7}>
        <WornPath p={OLD} st={st} to={FORK} strength={1} width={50} seed={31} />
        <WornPath p={OLD} st={st} from={FORK} strength={1 - 0.55 * close} width={50 - 18 * close} seed={32} />
        {newTo > 0 && <WornPath p={NEW} st={st} to={newTo} strength={newStrength} width={30} seed={33} />}
        {prev && (() => {
          const a = pointAt(NEW, newTo), pts = NEW.samples.filter((q) => q.s > newTo * NEW.length && q.s < prevU * NEW.length);
          const d = 'M' + [a, ...pts].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L');
          return <path d={d} fill="none" stroke={st.accent} strokeWidth={3} strokeDasharray="8 9" strokeLinecap="round" opacity={0.85 * (1 - prog(f, B.preview[1], 4))} />;
        })()}
        <Walker x={pos.x} y={pos.y + Math.sin(f * 0.9) * 1.5} s={2.0} o={o} />
        {f >= B.cross && (
          <g transform={`translate(${cross.x} ${cross.y}) scale(${pop(f, B.cross, 7, 1.15)})`}>
            <circle r={36} fill="#f4f1ea" stroke={st.red} strokeWidth={3} />
            <path d="M-13 -13 L13 13 M13 -13 L-13 13" stroke={st.red} strokeWidth={7} strokeLinecap="round" />
          </g>
        )}
      </Field>
      <Bubble text={p.bubble} x={540} y={566} s={pop(f, B.bubble, 7, 1.08)} st={st} w={190} fs={20} dim={prog(f, B.bubbleDim, 8)} o={1 - 0.2 * prog(f, B.bubbleDim, 8)} />
      {lines.map((t, i) => B.lines[i] && <Cap key={i} st={st} text={t} at={B.lines[i].at} out={B.lines[i].out} />)}
      <Tag text={p.tagNew} x={600} y={377} t={f >= B.tagOld ? 0 : prog(f, B.tagNew, 5)} st={st} color={st.accent} />
      <Tag text={p.tagOld} x={600} y={377} t={prog(f, B.tagOld, 5)} st={st} color={st.mint} />
    </AbsoluteFill>
  );
};
