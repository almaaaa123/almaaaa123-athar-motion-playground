import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, prog} from '../shared/anim';
import {Cap, Field, HEAD_PATH, HeadScene, makePath, pointAt, stageFor, Tag, Walker, WornPath} from '../shared/paths';
import {Motion06Props, motion06Meta} from './config';

const B = motion06Meta.beats;
// the walk across the field (measured from reel D, 720×1280)
export const FIELD_WALK = makePath([
  {x: 90, y: 1330}, {x: 200, y: 925}, {x: 345, y: 765}, {x: 490, y: 620}, {x: 515, y: 450}, {x: 470, y: 330}, {x: 380, y: 240}, {x: 300, y: -40},
]);

export const Motion06: React.FC<Motion06Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor(p.look, p.accent);
  const lines = p.lines.split('\n');

  // camera: push into the head circle, then land in the field
  const z = prog(f, B.zoom[0], B.zoom[1] - B.zoom[0]);
  const headScale = 1 + 3.6 * z;
  const headO = 1 - prog(f, B.zoom[1] - 1, 4);
  const fieldO = prog(f, B.fieldIn[0], B.fieldIn[1] - B.fieldIn[0], EASE.inOut);
  const settle = prog(f, B.fieldIn[0], B.settle - B.fieldIn[0]);

  // walker + trail
  const wu = interpolate(f, [B.walk[0], B.walk[1]], [0, 0.82], clamp);
  const walking = f >= B.walk[0];
  const q = pointAt(FIELD_WALK, wu);
  const walkerO = walking ? prog(f, B.walk[0], 3) * (1 - prog(f, B.walkOut, B.walk[1] - B.walkOut)) : 0;
  const trail = 0.34 * (1 - 0.8 * prog(f, B.trailFade[0], B.trailFade[1] - B.trailFade[0], EASE.inOut));

  return (
    <AbsoluteFill style={{background: st.bgOuter}}>
      {fieldO > 0 && (
        <AbsoluteFill style={{opacity: fieldO, transform: `scale(${1.12 - 0.12 * settle})`, filter: `blur(${14 * (1 - settle)}px)`}}>
          <Field st={st}>
            {walking && <WornPath p={FIELD_WALK} st={st} to={wu} strength={trail} width={26} seed={21} />}
            <Walker x={q.x} y={q.y + Math.sin(f * 0.9) * 1.5} s={2.0} o={walkerO} />
          </Field>
        </AbsoluteFill>
      )}
      {headO > 0 && (
        <AbsoluteFill style={{opacity: headO, transform: `scale(${headScale})`, transformOrigin: '268px 598px', filter: `blur(${14 * z}px)`}}>
          <HeadScene st={st}>
            <WornPath p={HEAD_PATH} st={st} strength={1} width={26} glow={0.3} tickScale={0.8} />
          </HeadScene>
        </AbsoluteFill>
      )}
      {lines.map((t, i) => B.lines[i] && <Cap key={i} st={st} text={t} at={B.lines[i].at} out={B.lines[i].out} />)}
      <Tag text={p.tag} x={620} y={376} t={prog(f, B.tag, 5)} st={st} color={st.text} />
    </AbsoluteFill>
  );
};
