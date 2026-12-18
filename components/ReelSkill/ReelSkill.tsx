import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {clamp, pop, rand} from '../shared/anim';
import {Host} from '../shared/Host';
import {Crescent, Fireflies, StarField, Tree} from '../shared/looks';
import {Cap, Stage, stageFor, Tag} from '../shared/paths';
import {
  CURVES, DEPTH, ease, Glitch, Grain, GuideGlow, MaskReveal, matchCut, MotionBlur, NightSky, Parallax, pullback, speedOf, splitTimes, TextMatte, Wipe,
} from '../shared/reelSkill';
import {CHAPTER, CHAPTERS, ReelSkillProps} from './config';

const HILL_D = 'M-200 1050 C140 1018 250 1000 360 1000 C470 1000 580 1018 920 1050 L920 1280 L-200 1280Z';

/** The Ramadan reel's hill + tree, drawn inside an <svg>. */
const HillTree: React.FC<{glow?: number}> = ({glow = 0.8}) => (
  <g>
    <ellipse cx={360} cy={860} rx={200} ry={180} fill="#bfffe0" opacity={0.07 + 0.09 * glow} style={{filter: 'blur(30px)'}} />
    <path d={HILL_D} fill="#020f0b" />
    <ellipse cx={360} cy={1090} rx={260} ry={70} fill="#0d3a2b" opacity={0.55} style={{filter: 'blur(24px)'}} />
    <Tree x={360} y={1004} h={330} color="#f4fff9" glow={0.6 + 0.4 * glow} />
  </g>
);
const Night: React.FC<{glow?: number; children?: React.ReactNode}> = ({glow, children}) => (
  <AbsoluteFill>
    <NightSky />
    <StarField n={70} color="#eafff4" maxY={900} />
    <svg width={720} height={1280} style={{position: 'absolute'}}><HillTree glow={glow} />{children}</svg>
    <Fireflies n={12} color="#f2c66b" top={420} bottom={1120} />
  </AbsoluteFill>
);
/** Deep-emerald hedge texture (the maze scene's surface). */
const Hedge: React.FC = () => {
  const leaves = React.useMemo(() => Array.from({length: 1400}, (_, i) => ({
    x: rand(i * 3 + 1) * 720, y: rand(i * 3 + 2) * 1280, r: 3 + rand(i * 3 + 3) * 6,
    c: ['#0b3626', '#0e4130', '#114a37', '#0a3021', '#135240'][Math.floor(rand(i * 7 + 5) * 5)],
  })), []);
  return (
    <AbsoluteFill style={{background: '#082a1e'}}>
      <svg width={720} height={1280} style={{position: 'absolute'}}>{leaves.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={l.c} />)}</svg>
    </AbsoluteFill>
  );
};
const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, fontFamily: st.mono, fontWeight: 700, fontSize: size,
    letterSpacing: '0.28em', color, whiteSpace: 'nowrap'}}>{text}</div>
);
const Dot: React.FC<{x: number; y: number; r: number; color: string; o?: number}> = ({x, y, r, color, o = 1}) => (
  <g opacity={o}><circle cx={x} cy={y} r={r * 2.2} fill={color} opacity={0.22} style={{filter: 'blur(8px)'}} /><circle cx={x} cy={y} r={r} fill={color} /></g>
);

export const ReelSkill: React.FC<ReelSkillProps> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const ch = Math.min(CHAPTERS.length - 1, Math.floor(f / CHAPTER));
  const base = ch * CHAPTER;
  const t = f - base; // frame inside the chapter
  const fadeIn = interpolate(t, [0, 6], [0, 1], clamp);
  const [name, note] = CHAPTERS[ch];

  const scene = (() => {
    switch (ch) {
      case 0: { // easing: linear vs cubic-bezier, same distance, same time
        const lin = interpolate(t, [12, 62], [120, 600], clamp);
        const cur = 120 + 480 * ease(t, 12, 50, CURVES.standard);
        const pop2 = 120 + 480 * ease(t, 12, 50, CURVES.overshoot);
        return (
          <AbsoluteFill>
            <NightSky />
            <svg width={720} height={1280} style={{position: 'absolute'}}>
              {[520, 660, 800].map((y) => <line key={y} x1={120} x2={600} y1={y} y2={y} stroke="#1f4a3a" strokeWidth={2} strokeDasharray="4 8" />)}
              <Dot x={lin} y={520} r={14} color="#6f9c88" />
              <Dot x={cur} y={660} r={14} color={gold} />
              <Dot x={pop2} y={800} r={14} color={gold} />
            </svg>
            <Lbl st={st} text="LINEAR · ROBOTIC" x={360} y={480} />
            <Lbl st={st} text="CUBIC-BEZIER · STANDARD" x={360} y={620} color={gold} />
            <Lbl st={st} text="CUBIC-BEZIER · OVERSHOOT" x={360} y={760} color={gold} />
          </AbsoluteFill>
        );
      }
      case 1: { // motion blur: trail proportional to speed
        const at = (fr: number) => {
          const a = ease(fr, 10, 30, CURVES.inOut), b = ease(fr, 50, 30, CURVES.inOut);
          const u = a - b;
          return {x: 130 + 460 * u, y: 520 + Math.sin(u * Math.PI) * -140 + 300 * u};
        };
        const sp = speedOf(at, t);
        return (
          <AbsoluteFill>
            <NightSky />
            <svg width={720} height={1280} style={{position: 'absolute'}}>
              <MotionBlur f={t} at={at} shutter={1.4} samples={10}>
                {(x, y, o, i) => i === 0 ? <Dot x={x} y={y} r={18} color={gold} /> : <circle cx={x} cy={y} r={18} fill={gold} opacity={o * 0.6} />}
              </MotionBlur>
            </svg>
            <Lbl st={st} text={`SPEED ${sp.toFixed(0)} PX/F`} x={360} y={980} color={sp > 6 ? gold : '#9fc7b4'} />
          </AbsoluteFill>
        );
      }
      case 2: { // pullback: from a branch tip to the whole hill
        const s = pullback(t, 8, 54, 5);
        return (
          <AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: '402px 705px'}}>
            <Night glow={0.8} />
          </AbsoluteFill>
        );
      }
      case 3: { // parallax: camera pans, layers move at 0.35×, 0.70×, 1.25×
        const cam = -110 + 220 * ease(t, 4, 82, CURVES.inOut);
        return (
          <AbsoluteFill>
            <NightSky />
            <Parallax camX={cam} depth={DEPTH.far}>
              <StarField n={90} color="#eafff4" maxY={900} />
              <Crescent x={560} y={300} r={22} color={gold} />
              <Lbl st={st} text="FAR 0.35×" x={360} y={420} />
            </Parallax>
            <Parallax camX={cam} depth={DEPTH.mid}>
              <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}><HillTree glow={0.8} /></svg>
              <Lbl st={st} text="MID 0.70×" x={360} y={1036} />
            </Parallax>
            <Parallax camX={cam} depth={DEPTH.near}>
              <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
                {Array.from({length: 7}, (_, i) => <Dot key={i} x={-140 + i * 170 + rand(i) * 60} y={620 + rand(i + 9) * 380} r={7 + rand(i + 3) * 5} color="#f2c66b" o={0.85} />)}
              </svg>
              <Lbl st={st} text="NEAR 1.25×" x={360} y={560} color={gold} />
            </Parallax>
          </AbsoluteFill>
        );
      }
      case 4: { // match cut: the moon's motion becomes the route's first step
        const at = (fr: number) => {
          const u = ease(fr, 6, 74, CURVES.inOut);
          return {x: 160 + 400 * u, y: 330 + 560 * u};
        };
        const m = matchCut(t, 42, at);
        const trail = Array.from({length: 24}, (_, i) => at(42 + ((t - 42) * i) / 23));
        return m.after ? (
          <AbsoluteFill>
            <Hedge />
            <svg width={720} height={1280} style={{position: 'absolute'}}>
              <path d={'M' + trail.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L')} fill="none" stroke={gold} strokeWidth={5} strokeDasharray="12 11" strokeLinecap="round" />
              <Dot x={m.x} y={m.y} r={11} color="#f6e2a8" />
            </svg>
            <Lbl st={st} text="AFTER THE CUT" x={360} y={1040} color={gold} />
          </AbsoluteFill>
        ) : (
          <AbsoluteFill>
            <NightSky />
            <StarField n={70} color="#eafff4" maxY={1100} />
            <svg width={720} height={1280} style={{position: 'absolute'}}><Dot x={m.x} y={m.y} r={22} color={gold} /></svg>
            <Lbl st={st} text="BEFORE THE CUT" x={360} y={1040} />
          </AbsoluteFill>
        );
      }
      case 5: { // track matte: the next scene through the word, then the window opens
        const grow = t < 40 ? 1 + 0.06 * ease(t, 0, 40) : 1.06 + 22 * ease(t, 40, 36, CURVES.in);
        return (
          <AbsoluteFill style={{background: '#010a07'}}>
            <TextMatte id="rs" text={p.matteWord} cx={360} cy={640} size={116} grow={grow} family={st.serifItalic} weight={600} italic>
              <rect width={720} height={1280} fill="url(#rsSky)" />
              <defs><linearGradient id="rsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#021510" /><stop offset="0.52" stopColor="#05291f" /><stop offset="1" stopColor="#0a4232" /></linearGradient></defs>
              <ellipse cx={360} cy={680} rx={380} ry={260} fill={gold} opacity={0.42} style={{filter: 'blur(40px)'}} />
              <ellipse cx={360} cy={700} rx={240} ry={200} fill="#bfffe0" opacity={0.25} style={{filter: 'blur(30px)'}} />
              {Array.from({length: 60}, (_, i) => <circle key={i} cx={rand(i) * 720} cy={rand(i + 99) * 900} r={rand(i + 7) * 1.3 + 0.4} fill="#eafff4" opacity={0.6} />)}
              <HillTree glow={1} />
            </TextMatte>
            {/* the window has opened: the next scene takes the whole frame */}
            <AbsoluteFill style={{opacity: ease(t, 64, 12)}}><Night glow={1} /></AbsoluteFill>
          </AbsoluteFill>
        );
      }
      case 6: { // wipe: a sweep of light carries us from the maze to the hill
        const w = ease(t, 18, 40, CURVES.inOut);
        return (
          <AbsoluteFill>
            <Hedge />
            <Wipe t={w} dir="up" feather={12}><Night glow={0.8} /></Wipe>
          </AbsoluteFill>
        );
      }
      case 7: { // glitch: exercise demo only, marks the switch to the next move
        const after = t >= 46;
        return (
          <AbsoluteFill>
            <NightSky />
            <Glitch f={t} start={42} dur={9}>
              <Host pose={after ? 'lunge-present' : 'squat-present'} x={360} bottom={1050} h={500} />
              <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', fontFamily: st.serif, fontWeight: 700, fontSize: 64,
                letterSpacing: '0.12em', color: after ? gold : st.text}}>{after ? p.exerciseB : p.exerciseA}</div>
            </Glitch>
            <Lbl st={st} text="EXERCISE DEMO REELS ONLY" x={360} y={360} color={gold} size={14} />
          </AbsoluteFill>
        );
      }
      case 8: { // mask reveal: words rise from behind a gold line
        return (
          <AbsoluteFill>
            <NightSky />
            <MaskReveal f={t} start={14} y={600} height={100}>
              <span style={{fontFamily: st.serif, fontWeight: 600, fontSize: 68, color: st.text}}>{p.revealA}</span>
            </MaskReveal>
            <MaskReveal f={t} start={28} y={720} height={110} line={gold} lineW={340}>
              <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 92, color: gold}}>{p.revealB}</span>
            </MaskReveal>
          </AbsoluteFill>
        );
      }
      case 9: { // split text: word by word on the voice, with the beats shown
        const at = splitTimes(p.splitLine, base + 10, base + 58);
        return (
          <AbsoluteFill>
            <NightSky />
            <Cap st={st} text={p.splitLine} at={at} y={600} />
            <svg width={720} height={1280} style={{position: 'absolute'}}>
              <line x1={140} x2={580} y1={780} y2={780} stroke="#1f4a3a" strokeWidth={2} />
              {at.map((a, i) => {
                const x = 140 + (440 * (a - base - 10)) / 48;
                const s = f >= a ? pop(f, a, 8, 1.6) : 0;
                return <g key={i}><line x1={x} x2={x} y1={770} y2={790} stroke="#2e6150" strokeWidth={2} />{s > 0 && <circle cx={x} cy={780} r={7 * s} fill={gold} />}</g>;
              })}
            </svg>
            <Lbl st={st} text="VOICE BEATS" x={360} y={820} />
          </AbsoluteFill>
        );
      }
      case 10: { // grain: off on the left, on on the right
        return (
          <AbsoluteFill>
            <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 55% at 50% 52%, #0f5a42 0%, #05291f 55%, #021510 100%)'}} />
            <Grain f={t} opacity={Math.max(p.grain, 0.08)} clip="inset(0 0 0 50%)" />
            <div style={{position: 'absolute', left: 359, top: 300, width: 2, height: 720, background: 'rgba(232,191,104,0.5)'}} />
            <Lbl st={st} text="OFF" x={180} y={1050} />
            <Lbl st={st} text="ON" x={540} y={1050} color={gold} />
          </AbsoluteFill>
        );
      }
      default: { // glow: the light leads the eye from pill to pill
        const stops = p.stops.split(',').map((s) => s.trim());
        const ys = [520, 650, 780];
        const k1 = ease(t, 28, 12, CURVES.inOut), k2 = ease(t, 56, 12, CURVES.inOut);
        const y = ys[0] + (ys[1] - ys[0]) * k1 + (ys[2] - ys[1]) * k2;
        const on = (i: number) => Math.max(0, 1 - Math.abs(y - ys[i]) / 130);
        return (
          <AbsoluteFill>
            <NightSky />
            {stops.slice(0, 3).map((s, i) => <Tag key={i} text={s} x={360} y={ys[i]} t={1} st={st} fs={22} color={on(i) > 0.5 ? gold : st.text} />)}
            <GuideGlow x={360} y={y} r={150} o={ease(t, 4, 14)} />
            <Lbl st={st} text="SOUND EFFECTS · OFF" x={360} y={1000} />
          </AbsoluteFill>
        );
      }
    }
  })();

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <AbsoluteFill style={{opacity: fadeIn}}>{scene}</AbsoluteFill>
      {ch !== 10 && <Grain f={f} opacity={p.grain} />}
      <div style={{position: 'absolute', left: 0, right: 0, top: 128, textAlign: 'center', opacity: fadeIn}}>
        <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 18, letterSpacing: '0.32em', color: gold}}>REEL SKILL · {String(ch + 1).padStart(2, '0')}</div>
        <div style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 58, color: st.text, marginTop: 6}}>{name}</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1090, textAlign: 'center', opacity: fadeIn, fontFamily: st.serif, fontWeight: 500,
        fontSize: 22, lineHeight: '30px', color: '#cfe6da'}}>{note}</div>
    </AbsoluteFill>
  );
};
