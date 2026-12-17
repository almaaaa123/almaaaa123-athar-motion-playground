import React, {useMemo} from 'react';
import {AbsoluteFill, interpolate, Sequence, useCurrentFrame} from 'remotion';
import {clamp, EASE, pop, prog, rand} from '../shared/anim';
import {Bubble, Cap, HEAD_PATH, HeadScene, Neuron, pointAt, Spark, Stage, stageFor, Tag, WornPath} from '../shared/paths';
import {Motion07Props, motion07Meta} from './config';

const B = motion07Meta.beats;

/** Shot A: the lit path runs on its own; the tag is corrected by a strike-through. */
const ShotA: React.FC<{p: Motion07Props; st: Stage}> = ({p, st}) => {
  const f = useCurrentFrame();
  const lines = p.linesA.split('\n');
  const tags = p.tags.split(',').map((t) => t.trim());
  const top = pointAt(HEAD_PATH, 1), bottom = pointAt(HEAD_PATH, 0);
  const sparks: number[] = [];
  for (let t = -B.pulseDur; t < B.shotA; t += B.pulseEvery) if (f >= t && f <= t + B.pulseDur) sparks.push(interpolate(f, [t, t + B.pulseDur], [0, 1], {...clamp, easing: EASE.inOut}));
  const t0 = f >= B.tagIn[1] ? -1 : prog(f, B.tagIn[0], 5);
  return (
    <AbsoluteFill>
      <HeadScene st={st} eyeOpen={1 - prog(f, B.eyeClose, 4, EASE.inOut)}>
        <WornPath p={HEAD_PATH} st={st} strength={1} width={26} glow={1} tickScale={0.8} />
        {sparks.map((u, i) => { const q = pointAt(HEAD_PATH, u); return <Spark key={i} x={q.x} y={q.y} st={st} r={4.5} />; })}
        <Neuron x={top.x} y={top.y} st={st} t={1} lit={1} />
        <Neuron x={bottom.x} y={bottom.y} st={st} t={1} lit={1} />
      </HeadScene>
      {lines.map((t, i) => B.linesA[i] && <Cap key={i} st={st} text={t} at={B.linesA[i].at} out={B.linesA[i].out} />)}
      {t0 > 0 && <Tag text={tags[0]} x={578} y={402} t={t0} st={st} color={st.accent} />}
      <Tag text={tags[1]} x={578} y={402} t={prog(f, B.tagIn[1], 5)} st={st} color={st.text} strike={prog(f, B.strike, 5, EASE.inOut)} />
      <Tag text={tags[2]} x={578} y={462} t={prog(f, B.tagIn[2], 5)} st={st} color={st.accent} />
    </AbsoluteFill>
  );
};

/** Inside view: tall blades on both sides, a dark trodden floor, the walker from behind. */
const Pov: React.FC<{st: Stage}> = ({st}) => {
  const blades = useMemo(() => {
    const out: {d: string; c: string; front: boolean}[] = [];
    for (let i = 0; i < 90; i++) {
      const r = (k: number) => rand(4000 + i * 13 + k);
      const left = i % 2 === 0;
      const front = i >= 70;
      const baseX = left ? r(1) * 260 - 30 : 460 + r(1) * 290;
      const baseY = front ? 1080 + r(2) * 220 : 760 + r(2) * 560;
      const h = front ? 160 + r(3) * 160 : 380 + r(3) * 700;
      const lean = (left ? -1 : 1) * (10 + r(4) * 90);
      const wdt = front ? 26 + r(5) * 26 : 16 + r(5) * 34;
      const tx = baseX + lean, ty = baseY - h;
      out.push({
        d: `M${baseX - wdt / 2} ${baseY} Q${baseX + lean * 0.3 - wdt * 0.2} ${baseY - h * 0.55} ${tx} ${ty} Q${baseX + lean * 0.3 + wdt * 0.2} ${baseY - h * 0.5} ${baseX + wdt / 2} ${baseY}Z`,
        c: ['#0d3a2a', '#13533c', '#1a6a4c', '#22805b', '#2a956a'][Math.floor(r(6) * 5)], front,
      });
    }
    return out;
  }, []);
  const streaks = useMemo(() => Array.from({length: 46}, (_, i) => {
    const y = 820 + rand(i * 3 + 1) * 460, spread = (y - 700) / 580;
    const x = 360 + (rand(i * 3 + 2) - 0.5) * 520 * spread;
    const len = 10 + 26 * spread;
    return {x1: x, y1: y, x2: x + (x - 360) * 0.06, y2: y + len, o: 0.25 + rand(i * 3 + 3) * 0.45};
  }), []);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${st.bgOuter} 0%, #071510 45%, #0b1f17 100%)`}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 30% 22% at 50% 44%, rgba(160,230,190,.18), transparent 70%)'}} />
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        <path d="M318 720 L402 720 L640 1280 L80 1280Z" fill="#0b1a14" />
        {streaks.map((s, i) => <line key={i} {...s} stroke={st.trodden} strokeWidth={2} opacity={s.o} />)}
        <g style={{filter: 'brightness(0.62) blur(1.5px)'}}>{blades.filter((b) => !b.front).map((b, i) => <path key={i} d={b.d} fill={b.c} />)}</g>
      </svg>
    </AbsoluteFill>
  );
};

const PovFront: React.FC = () => {
  const blades = useMemo(() => Array.from({length: 26}, (_, i) => {
    const r = (k: number) => rand(9000 + i * 11 + k);
    const x = 200 + r(1) * 320, y = 790 + r(2) * 120, h = 60 + r(3) * 90, lean = (r(4) - 0.5) * 50, wdt = 14 + r(5) * 16;
    return {d: `M${x - wdt / 2} ${y} Q${x + lean * 0.4} ${y - h * 0.6} ${x + lean} ${y - h} Q${x + lean * 0.4 + 4} ${y - h * 0.5} ${x + wdt / 2} ${y}Z`, c: ['#13533c', '#1a6a4c', '#22805b'][Math.floor(r(6) * 3)]};
  }), []);
  return <svg width={720} height={1280} style={{position: 'absolute', filter: 'brightness(0.72)'}}>{blades.map((b, i) => <path key={i} d={b.d} fill={b.c} />)}</svg>;
};

/** Shot B: the bubble above the walker flips from "you…" to "I…". */
const ShotB: React.FC<{p: Motion07Props; st: Stage}> = ({p, st}) => {
  const f = useCurrentFrame();
  const lines = p.linesB.split('\n');
  const squash = interpolate(f, [B.flip, B.flip + 3, B.flip + 7], [1, 0.05, 1], {...clamp, easing: EASE.inOut});
  const text = f < B.flip + 3 ? p.bubbleFrom : p.bubbleTo;
  return (
    <AbsoluteFill>
      <Pov st={st} />
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        <ellipse cx={360} cy={762} rx={78} ry={16} fill="#000" opacity={0.45} style={{filter: 'blur(6px)'}} />
        <path d="M302 760 C298 650 318 580 360 580 C402 580 422 650 418 760 Z" fill="#efebe2" />
        <path d="M370 582 C404 590 420 660 418 760 L392 760 C396 680 390 610 370 582Z" fill="#c9c3b6" opacity={0.55} />
        <circle cx={360} cy={520} r={46} fill="#f3f0e8" />
      </svg>
      <PovFront />
      <Bubble text={p.bubbleFrom} x={230} y={452} s={0.5} st={st} o={0.75 * (1 - prog(f, B.smallBubbleOut - 6, 6))} w={250} fs={24} />
      <Bubble text={text} x={360} y={414} s={pop(f, B.bubbleIn, 7, 1.06)} st={st} squash={squash} w={258} fs={28} />
      {lines.map((t, i) => B.linesB[i] && <Cap key={i} st={st} text={t} at={B.linesB[i].at} out={B.linesB[i].out} />)}
    </AbsoluteFill>
  );
};

export const Motion07: React.FC<Motion07Props> = (p) => {
  const st = stageFor(p.look, p.accent);
  return (
    <AbsoluteFill style={{background: st.bgOuter}}>
      <Sequence durationInFrames={B.shotA}><ShotA p={p} st={st} /></Sequence>
      <Sequence from={B.shotA}><ShotB p={p} st={st} /></Sequence>
    </AbsoluteFill>
  );
};
