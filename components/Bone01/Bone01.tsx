import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Character, Floor, Joints, Lights, LOOKS3D, mixJ, POSE, Side} from '../shared/athar3d/Character';
import {BoxCap} from '../shared/boxCap';
import {StarField} from '../shared/looks';
import {stageFor, Stage} from '../shared/paths';
import {Grain, NightSky} from '../shared/reelSkill';
import {Bone01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import boneImg from './img/spongy-bone.jpg';
import cellsImg from './img/bone-cells.jpg';
import voiceOver from './bone01-vo.mp3';

const S = (i: number) => VO_SENT[i].s;
const E = (i: number) => VO_SENT[i].e;
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)];

const RED_L = '#d9483c', IVORY = '#f3e6c8', SOFT = '#9fc7b4', GREEN = '#7fe0a8';
const PEARL = LOOKS3D.pearl;
type V3 = [number, number, number];

const Cam: React.FC<{p: V3; t: V3; fov?: number}> = ({p, t, fov = 30}) => {
  const {camera} = useThree();
  camera.position.set(...p);
  camera.lookAt(...t);
  if ('fov' in camera && (camera as {fov: number}).fov !== fov) { (camera as unknown as {fov: number; updateProjectionMatrix: () => void}).fov = fov; (camera as unknown as {updateProjectionMatrix: () => void}).updateProjectionMatrix(); }
  return null;
};
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* ---- poses: heel rise and the march ---- */
const onToes = (s: Side): Side => ({...s, ankle: -30});
const TOES: Joints = {...POSE.stand, L: onToes(POSE.stand.L), R: onToes(POSE.stand.R), drop: -0.075, lean: -1};
const KNEE_UP = (s: Side, arm: number): Side => ({...s, hip: 58, knee: 72, ankle: -12, sh: arm, elbow: 70});
const march = (u: number): Joints => {
  // u: 0..1 one stride: left knee up (0..0.5), right knee up (0.5..1)
  const l = Math.max(0, Math.sin(u * Math.PI * 2)), r = Math.max(0, -Math.sin(u * Math.PI * 2));
  const st = POSE.stand;
  const mix = (a: Side, b: Side, t: number): Side => mixJ({...st, L: a, R: a}, {...st, L: b, R: b}, t).L;
  return {...st, L: mix(st.L, KNEE_UP(st.L, -25), l), R: mix(st.R, KNEE_UP(st.R, -25), r)};
};
/** heel drop cycle: 0 flat → rise (slow) → hold → drop (fast) */
const dropCycle = (t: number) => (t < 0.55 ? EASE.inOut(t / 0.55) : t < 0.8 ? 1 : 1 - EASE.in((t - 0.8) / 0.2));

/** a gold ring on the floor, expanding from the feet: impact */
const Ring: React.FC<{age: number}> = ({age}) => age < 0 || age > 1 ? null : (
  <mesh position={[0, 0.006, 0.03]} rotation={[-Math.PI / 2, 0, 0]}>
    <ringGeometry args={[0.12 + age * 0.62, 0.14 + age * 0.62, 64]} />
    <meshBasicMaterial color="#ffd27a" transparent opacity={(1 - age) * 0.95} />
  </mesh>
);

const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; filled?: boolean; size?: number; color?: string}> = ({st, text, x, y, o, filled, size = 16, color}) => {
  const c = color ?? st.accent;
  return o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '9px 20px', borderRadius: 30, border: `2px solid ${c}`, background: filled ? c : 'rgba(2,21,16,0.72)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.18em', color: filled ? '#1a0806' : c}}>{text}</div>;
};
const Big: React.FC<{st: Stage; text: string; y: number; o: number; color?: string; size?: number; s?: number}> = ({st, text, y, o, color, size = 74, s = 1}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: Math.min(1, o), transform: `scale(${(0.9 + 0.1 * Math.min(1, o)) * s})`,
    fontFamily: st.serif, fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', color: color ?? st.accent, textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number; extra?: string}> = ({st, text, o, extra}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 40, right: 40, top: 1092, textAlign: 'center', opacity: o, fontFamily: st.serif, fontWeight: 500, fontSize: 17, lineHeight: '24px', color: SOFT}}>
    {text}<br /><span style={{opacity: 0.8}}>{extra ? `${extra} ` : ''}Educational, not medical advice.</span></div>
);
const SHADE = 'linear-gradient(to bottom, rgba(4,22,16,0.92) 0px, rgba(4,22,16,0.55) 250px, rgba(4,22,16,0) 360px, rgba(4,22,16,0) 960px, rgba(4,22,16,0.85) 1110px, rgba(4,22,16,0.95) 1280px)';

export const Bone01: React.FC<Bone01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const lines = p.lines.split('\n');
  const N = VO_SENT.length, END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  const scene = f < S(4) ? 'zoom' : f < S(6) ? 'cells' : f < S(7) ? 'impact' : f < S(8) ? 'balance' : f < S(9) ? 'meno'
    : f < S(12) ? 'study' : f < S(15) ? 'drops' : f < S(17) ? 'march' : 'end';
  const in3D = ['impact', 'drops', 'march', 'end'].includes(scene);
  const loopBack = prog(f, END - 24, 22, EASE.inOut);

  // ---- Pearl ----
  let j: Joints = POSE.stand, ringAges: number[] = [];
  const cyc = (from: number, period: number) => {
    const t = Math.max(0, f - from), k = Math.floor(t / period), ph = (t % period) / period;
    return {u: dropCycle(ph), k, landed: (n: number) => (f - from - (n * period + 0.98 * period)) / 22};
  };
  if (scene === 'impact') {
    const c = cyc(S(6) + 2, 26);
    j = mixJ(POSE.stand, TOES, c.u);
    ringAges = [0, 1, 2].map((n) => c.landed(n));
  } else if (scene === 'drops') {
    if (f < S(13)) j = POSE.stand;
    else if (f < S(14)) {
      // "Rise onto your toes." slow rise, hold, "Drop your heels." fast drop on "Drop"
      const up = prog(f, W(13, 0), W(13, 3) - W(13, 0) + 6, EASE.inOut), down = prog(f, W(13, 4), 5, EASE.in);
      j = mixJ(POSE.stand, TOES, up * (1 - down));
      ringAges = [(f - W(13, 4) - 5) / 22];
    } else {
      const c = cyc(S(14), 22);
      j = mixJ(POSE.stand, TOES, c.u);
      ringAges = [0, 1, 2, 3].map((n) => c.landed(n));
    }
  } else if (scene === 'march') {
    j = f < S(16) ? POSE.stand : march(Math.max(0, f - S(16)) / 20);
  } else if (scene === 'end') j = mixJ(POSE.standTall, POSE.stand, loopBack);

  // ---- camera ----
  let cam: {p: V3; t: V3; fov?: number} = {p: [3.3, 1.0, 3.3], t: [0, 0.85, 0]};
  if (scene === 'impact') cam = {p: lerp3([2.2, 0.55, 2.3], [1.9, 0.45, 2.0], prog(f, S(6), E(6) - S(6))), t: [0, 0.38, 0]};
  else if (scene === 'drops') cam = {p: lerp3([4.4, 1.15, 4.2], [4.0, 1.1, 3.8], prog(f, S(12), S(15) - S(12), EASE.inOut)), t: [0.12, 1.0, 0]};
  else if (scene === 'march') cam = {p: [4.0, 1.1, 3.8], t: [0.05, 1.0, 0]};
  else if (scene === 'end') cam = {p: [0.8, 1.1, 4.9], t: [0, 1.06, 0]};

  // ---- the zoom ----
  const zoomS = interpolate(f, [0, S(4)], [1.0, 1.22], {...clamp, easing: EASE.inOut});
  const study = prog(f, S(9), 14);
  const hl = (at: number) => prog(f, at, 12, EASE.inOut);

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <NightSky />
      <StarField n={44} color="#eafff4" maxY={700} />

      {/* ================= 1 · the zoom, from frame 0 ================= */}
      {scene === 'zoom' && <AbsoluteFill>
        <Img src={boneImg} style={{position: 'absolute', width: 720, height: 1280, transform: `scale(${zoomS}) translateY(${-14 * prog(f, 0, S(4))}px)`, transformOrigin: '52% 46%'}} />
        <AbsoluteFill style={{background: SHADE}} />
        {/* a slow pulse in the marrow: it's alive */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 40% 30% at 55% 48%, rgba(255,80,60,0.22), transparent 70%)', opacity: 0.4 + 0.6 * Math.max(0, Math.sin((f - S(1)) / 7)) * prog(f, S(1), 8)}} />
        <Pill st={st} text="SPONGY BONE · THIGH" x={360} y={995} o={win(4, S(1))} color={IVORY} />
        <Pill st={st} text="LIVING TISSUE" x={360} y={995} o={win(S(1), S(2))} filled color={RED_L} />
        {f >= S(2) && f < S(3) && (() => {
          const t = prog(f, W(2, 3), 26, EASE.inOut);
          return <svg width={720} height={1280} style={{position: 'absolute', opacity: win(S(2), S(3))}}>
            <circle cx={360} cy={660} r={118} fill="rgba(2,21,16,0.62)" stroke="rgba(243,230,200,0.3)" strokeWidth={3} />
            <circle cx={360} cy={660} r={118} fill="none" stroke={st.accent} strokeWidth={7} strokeLinecap="round"
              strokeDasharray={`${2 * Math.PI * 118 * t} ${2 * Math.PI * 118}`} transform="rotate(-90 360 660)" />
            <text x={360} y={672} textAnchor="middle" fill={IVORY} style={{fontFamily: st.serif, fontWeight: 800, fontSize: 64}}>~10</text>
            <text x={360} y={712} textAnchor="middle" fill={SOFT} style={{fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.2em'}}>YEARS</text>
          </svg>;
        })()}
        <Pill st={st} text="ONE THING DECIDES" x={360} y={995} o={win(S(3), S(4))} filled />
        <Source st={st} text={p.source1} o={win(S(2), S(3))} />
      </AbsoluteFill>}

      {/* ================= 2 · breakers and builders ================= */}
      {scene === 'cells' && (() => {
        const s = interpolate(f, [S(4), S(6)], [1.14, 1.0], {...clamp, easing: EASE.out});
        return <AbsoluteFill>
          <Img src={cellsImg} style={{position: 'absolute', width: 720, height: 1280, transform: `scale(${s})`, transformOrigin: '45% 50%', opacity: prog(f, S(4), 8)}} />
          <AbsoluteFill style={{background: SHADE}} />
          {/* breaker: the big cell in its pit (right); builders: the row of small cells (upper left) */}
          {f >= W(4, 2) && <svg width={720} height={1280} style={{position: 'absolute'}}>
            <circle cx={530} cy={690} r={92 + 4 * Math.sin(f / 5)} fill="none" stroke={RED_L} strokeWidth={4} strokeDasharray="10 8" opacity={prog(f, W(4, 2), 8)} />
            {f >= S(5) && <path d="M70 140 C120 210 170 300 260 380 C300 420 310 470 310 520" fill="none" stroke={GREEN} strokeWidth={5} strokeDasharray="10 8" opacity={prog(f, S(5), 8)} />}
          </svg>}
          <Pill st={st} text="BREAKERS" x={560} y={830} o={win(W(4, 2), S(6))} color={RED_L} filled />
          <Pill st={st} text="BUILDERS" x={190} y={560} o={win(S(5), S(6))} color={GREEN} filled />
        </AbsoluteFill>;
      })()}

      {/* ================= 3D: Pearl ================= */}
      {in3D && <AbsoluteFill>
        <ThreeCanvas width={720} height={1280} camera={{fov: 30, near: 0.05, far: 60}} gl={{alpha: true, antialias: true}}>
          <Cam {...cam} />
          <Lights />
          <Floor r={0.55} />
          <Character j={j} k={PEARL} glow={{calves: scene === 'drops' || scene === 'impact' ? 0.35 : 0}} />
          {ringAges.map((a, i) => <Ring key={i} age={a} />)}
        </ThreeCanvas>
      </AbsoluteFill>}

      {/* ================= 3 · impact ================= */}
      {scene === 'impact' && <>
        <Pill st={st} text="IMPACT" x={360} y={1000} o={win(S(6), W(6, 3))} filled />
        <Pill st={st} text="IMPACT → BUILD HERE" x={360} y={1000} o={win(W(6, 3), S(7))} filled />
      </>}

      {/* ================= 4 · after thirty: the balance tips ================= */}
      {scene === 'balance' && (() => {
        const tilt = 14 * prog(f, W(7, 4), 18, EASE.inOut);
        const arm = (side: number) => ({x: 360 + side * 190 * Math.cos((tilt * Math.PI) / 180), y: 620 + side * 190 * Math.sin((tilt * Math.PI) / 180)});
        const L = arm(-1), R = arm(1);
        const pan = (c: {x: number; y: number}, label: string, col: string, k: number) => <g>
          <line x1={c.x} y1={c.y} x2={c.x - 60} y2={c.y + 120} stroke={SOFT} strokeWidth={2} /><line x1={c.x} y1={c.y} x2={c.x + 60} y2={c.y + 120} stroke={SOFT} strokeWidth={2} />
          <path d={`M${c.x - 80} ${c.y + 120} Q${c.x} ${c.y + 175} ${c.x + 80} ${c.y + 120} Z`} fill="rgba(2,21,16,0.85)" stroke={col} strokeWidth={3} />
          {Array.from({length: k}, (_, i) => <rect key={i} x={c.x - 44 + (i % 4) * 22} y={c.y + 104 - Math.floor(i / 4) * 20} width={18} height={18} rx={4} fill={col} />)}
          <text x={c.x} y={c.y + 210} textAnchor="middle" fill={col} style={{fontFamily: st.mono, fontWeight: 700, fontSize: 18, letterSpacing: '0.2em'}}>{label}</text>
        </g>;
        return <AbsoluteFill style={{opacity: prog(f, S(7), 8)}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <path d="M360 620 L330 900 L390 900 Z" fill="#0b3a2a" stroke={st.accent} strokeWidth={3} />
            <line x1={L.x} y1={L.y} x2={R.x} y2={R.y} stroke={st.accent} strokeWidth={8} strokeLinecap="round" />
            <circle cx={360} cy={620} r={12} fill={st.accent} />
            {pan(L, 'BUILD', GREEN, 4)}
            {pan(R, 'LOSE', RED_L, 4 + Math.round(4 * prog(f, W(7, 4), 18)))}
          </svg>
          <Pill st={st} text="AFTER 30" x={360} y={470} o={prog(f, S(7) + 2, 8)} filled />
        </AbsoluteFill>;
      })()}

      {/* ================= 5 · after menopause: up to 20% ================= */}
      {scene === 'meno' && (() => {
        const t = prog(f, W(8, 4), W(8, 7) - W(8, 4) + 8, EASE.inOut);
        return <AbsoluteFill>
          <Img src={boneImg} style={{position: 'absolute', width: 720, height: 1280, transform: `scale(${1.22 - 0.06 * prog(f, S(8), E(8) - S(8))})`, transformOrigin: '52% 46%',
            filter: `grayscale(${0.75 * t}) brightness(${1 - 0.5 * t}) contrast(${1 + 0.2 * t})`}} />
          <AbsoluteFill style={{background: SHADE}} />
          <Big st={st} text={`−${Math.round(20 * t)}%`} y={540} o={prog(f, W(8, 4), 8)} size={150} color={RED_L} />
          <Pill st={st} text="5–7 YEARS AFTER MENOPAUSE" x={360} y={1000} o={win(W(8, 8), S(9))} />
          <Source st={st} text={p.source2} o={win(S(8) + 4, S(9))} />
        </AbsoluteFill>;
      })()}

      {/* ================= 6 · the study's page ================= */}
      {scene === 'study' && <AbsoluteFill>
        <div style={{position: 'absolute', left: 70, top: 330, width: 580, height: 720, background: '#fbf7ee', borderRadius: 6,
          boxShadow: '0 20px 60px rgba(0,0,0,0.55)', transform: `translateY(${(1 - study) * 80}px) rotate(${-2 + 2 * study}deg) scale(${0.94 + 0.06 * study})`,
          opacity: study, padding: '28px 34px', fontFamily: 'Georgia, serif', color: '#1d1d1d', overflow: 'hidden'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '3px solid #1f4e79', paddingBottom: 8}}>
            <span style={{fontWeight: 900, fontSize: 40, letterSpacing: '0.04em', color: '#1f4e79'}}>JBMR</span>
            <span style={{fontSize: 13, color: '#555'}}>February 2018 · Vol 33, No. 2 · 211</span>
          </div>
          <div style={{fontSize: 12, letterSpacing: '0.2em', color: '#777', margin: '16px 0 6px'}}>ORIGINAL ARTICLE</div>
          <div style={{fontSize: 23, fontWeight: 700, lineHeight: 1.25}}>
            <span style={{background: `linear-gradient(90deg, rgba(232,191,104,0.75) ${hl(W(9, 8)) * 100}%, transparent ${hl(W(9, 8)) * 100}%)`}}>
              High-Intensity Resistance and Impact Training</span> Improves Bone Mineral Density and Physical Function in Postmenopausal Women With Osteopenia and Osteoporosis
            <div style={{fontSize: 17, fontWeight: 400, fontStyle: 'italic', marginTop: 6}}>The LIFTMOR Randomized Controlled Trial</div>
          </div>
          <div style={{fontSize: 14, color: '#444', margin: '12px 0 16px'}}>Steven L Watson, Benjamin K Weeks, Lisa J Weis, Amy T Harding, Sean A Horan, Belinda R Beck</div>
          {[
            ['', '101 postmenopausal women with low bone mass', ' were randomized.', W(9, 4)],
            ['8 months of', '30-minute, twice-weekly', ' supervised training.', W(10, 0)],
            ['Lumbar spine BMD:', '+2.9%', ' vs −1.2% in controls.', W(11, 3)],
          ].map(([a, b, c, at], i) => (
            <div key={i} style={{fontSize: 17, lineHeight: 1.55, marginBottom: 10}}>
              {a as string}{a ? ' ' : ''}
              <span style={{fontWeight: 700, padding: '0 3px', background: `linear-gradient(90deg, rgba(232,191,104,0.85) ${hl(at as number) * 100}%, transparent ${hl(at as number) * 100}%)`}}>{b as string}</span>
              {c as string}
            </div>
          ))}
          {Array.from({length: 5}, (_, i) => <div key={i} style={{height: 9, borderRadius: 4, background: '#e4ddcf', margin: '11px 0', width: `${[96, 88, 92, 70, 60][i]}%`}} />)}
          <div style={{position: 'absolute', bottom: 14, left: 34, right: 34, fontSize: 11, color: '#8a8070', fontFamily: 'monospace'}}>Recreated from the published abstract · JBMR 2018;33(2):211–20</div>
        </div>
        {[['30 MIN', '2× A WEEK', W(10, 0), S(11)], ['+2.9%', 'SPINE DENSITY', W(11, 3), S(12)]].map(([n, t, a, b], i) => {
          const o = win(a as number, b as number);
          return o > 0 ? <div key={i} style={{position: 'absolute', right: 30, top: 350, textAlign: 'center', opacity: o, transform: `scale(${pop(f, a as number, 10, 1.2)}) rotate(4deg)`,
            background: st.accent, color: '#1a0806', borderRadius: 18, padding: '10px 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>
            <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: 50, lineHeight: 1}}>{n as string}</div>
            <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.2em'}}>{t as string}</div>
          </div> : null;
        })}
        <Source st={st} text={p.source3} o={study} />
      </AbsoluteFill>}

      {/* ================= 7 · heel drops ================= */}
      {scene === 'drops' && <>
        <Big st={st} text="HEEL DROPS" y={1000} o={win(W(12, 2), S(13))} size={62} />
        <Pill st={st} text="RISE" x={560} y={470} o={win(W(13, 0), W(13, 4))} />
        <Pill st={st} text="DROP" x={560} y={470} o={win(W(13, 4), S(14))} filled />
        {f >= S(14) && <div style={{position: 'absolute', left: 420, width: 280, top: 560, textAlign: 'center', opacity: prog(f, S(14), 8)}}>
          <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: 70, lineHeight: 1, color: st.text}}>50 <span style={{fontSize: 30, color: SOFT}}>A DAY</span></div>
          <div style={{marginTop: 14, display: 'flex', justifyContent: 'center', gap: 6}}>
            {[0, 1, 2, 3, 4].map((r) => <div key={r} style={{padding: '3px 8px', borderRadius: 12, border: `2px solid ${st.accent}`, fontFamily: st.mono, fontWeight: 700, fontSize: 14,
              color: f >= W(14, 4) + r * 5 ? '#1a0806' : st.accent, background: f >= W(14, 4) + r * 5 ? st.accent : 'transparent'}}>10</div>)}
          </div>
        </div>}
        <Source st={st} text="" extra={p.safety} o={win(S(13), S(15))} />
      </>}

      {/* ================= 8 · easier: march ================= */}
      {scene === 'march' && <Pill st={st} text="EASIER: MARCH ON THE SPOT" x={360} y={1062} o={win(S(15) + 4, S(17))} size={15} />}

      {/* ================= 9 · follow ================= */}
      {scene === 'end' && <>
        <div style={{position: 'absolute', left: 0, right: 0, top: 940, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: win(W(17, 0), END - 20)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 38px', borderRadius: 40, background: st.accent, color: '#1a0806', fontFamily: st.serif,
            fontWeight: 800, fontSize: 30, transform: `scale(${pop(f, W(17, 0), 10, 1.15)})`, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>+ Follow</div>
          <div style={{opacity: prog(f, W(17, 3), 8), padding: '9px 20px', borderRadius: 30, border: `2px solid ${st.accent}`, background: 'rgba(2,21,16,0.72)',
            fontFamily: st.mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.18em', color: st.accent}}>NEXT · PART 3: PELVIC FLOOR</div>
        </div>
        {/* back to frame 0 for the loop */}
        <Img src={boneImg} style={{position: 'absolute', width: 720, height: 1280, opacity: loopBack}} />
        <AbsoluteFill style={{background: SHADE, opacity: loopBack}} />
      </>}

      {/* the series label, on screen the whole reel */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 136, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 14, letterSpacing: '0.24em', color: st.accent, opacity: 0.85}}>{p.series}</div>

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <BoxCap key={i} st={st} text={t} at={VO_LINES[i].at} out={VO_LINES[i].out} />)}
    </AbsoluteFill>
  );
};
