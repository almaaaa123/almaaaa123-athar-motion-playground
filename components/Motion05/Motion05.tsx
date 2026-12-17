import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, mixColor, prog} from '../shared/anim';
import {Cap, Counter, HEAD_PATH, HeadScene, pointAt, Spark, stageFor, Tag, WornPath} from '../shared/paths';
import {Motion05Props, motion05Meta} from './config';

const B = motion05Meta.beats;

/** Counter value at frame f: steps for single counts, linear roll through big jumps. */
export const countAt = (f: number, keys: [number, number][], peak: number) => {
  const k = keys.map(([t, v]) => [t, v === 323 ? peak : v === 320 ? peak - 3 : v === 321 ? peak - 2 : v === 322 ? peak - 1 : v === 319 ? peak - 4 : v] as [number, number]);
  let i = 0;
  while (i < k.length - 1 && k[i + 1][0] <= f) i++;
  const [t0, v0] = k[i];
  const nxt = k[i + 1];
  if (!nxt || Math.abs(nxt[1] - v0) <= 3 || nxt[0] - t0 > 12) return {n: v0, since: f - t0};
  const n = Math.round(interpolate(f, [t0, nxt[0]], [v0, nxt[1]], clamp));
  return {n, since: 99};
};

export const Motion05: React.FC<Motion05Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor(p.look, p.accent);
  const lines = p.lines.split('\n');
  const tags = p.tags.split(',').map((t) => t.trim());
  const {n, since} = countAt(f, B.counter, p.peak);

  // how worn / how lit the path is follows the count
  const worn = 0.34 + 0.66 * Math.sqrt(n / p.peak);
  const lit = Math.pow(n / p.peak, 1.6);
  const firstPass = prog(f, B.passes[0][0], B.passes[0][1], EASE.inOut);

  // dots
  const dots: {u: number; o: number}[] = [];
  B.passes.forEach(([t0, dur, pre]) => {
    if (f >= t0 - pre && f < t0) dots.push({u: 0, o: prog(f, t0 - pre, 3)});
    else if (f >= t0 && f <= t0 + dur) dots.push({u: interpolate(f, [t0, t0 + dur], [0, 1], {...clamp, easing: EASE.inOut}), o: 1 - prog(f, t0 + dur - 2, 2)});
  });
  const [b0, b1, every, bd] = B.burst;
  for (let t = b0; t < b1; t += every) if (f >= t && f <= t + bd) dots.push({u: interpolate(f, [t, t + bd], [0, 1], {...clamp, easing: EASE.inOut}), o: 1});

  const out = 1 - prog(f, B.fadeOut, 6);
  const tagIdx = B.tags.reduce((acc, t, i) => (f >= t ? i : acc), -1);
  const counterColor = mixColor('#ece7dd', st.accent.length === 7 ? st.accent : '#e2b566', prog(f, B.gold, 4));

  return (
    <AbsoluteFill>
      <HeadScene st={st}>
        <WornPath p={HEAD_PATH} st={st} to={f < B.passes[0][0] + B.passes[0][1] ? firstPass : 1} strength={worn} width={26} glow={lit * 0.3} tickScale={0.8} />
        {dots.map((d, i) => {
          const q = pointAt(HEAD_PATH, d.u);
          return <Spark key={i} x={q.x} y={q.y} st={st} o={d.o} r={5} />;
        })}
      </HeadScene>

      {lines.map((t, i) => B.lines[i] && <Cap key={i} st={st} text={t} at={B.lines[i].at} out={B.lines[i].out} />)}

      <div style={{opacity: out}}>
        <Counter n={n} right={652} y={440} st={st} color={counterColor} flash={Math.min(1, since / 4)} />
        {f >= B.catch && (
          <div style={{position: 'absolute', left: 640, top: 286, color: st.red, fontFamily: st.serif, fontSize: 140, fontWeight: 600,
            transform: `scale(${prog(f, B.catch, 5)}) rotate(${interpolate(f, [B.catch, B.catch + 8], [-30, 0], clamp)}deg)`}}>*</div>
        )}
        {tagIdx >= 0 && tags[tagIdx] && (
          <Tag key={tagIdx} text={tags[tagIdx]} x={586} y={494} t={prog(f, B.tags[tagIdx], 5)} st={st}
            color={[st.accent, st.text, st.accent, st.mint, st.red][tagIdx]}
            strike={tagIdx === 1 ? prog(f, B.strike, 5, EASE.inOut) : 0}
            border={tagIdx === 4 ? 'rgba(224,88,60,.6)' : undefined} />
        )}
      </div>
    </AbsoluteFill>
  );
};
