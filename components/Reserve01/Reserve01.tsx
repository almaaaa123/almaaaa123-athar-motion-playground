import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Bed, Chair, Character, Floor, Glow, Joints, Lights, LOOKS3D, mixJ, POSE} from '../shared/athar3d/Character';
import {BoxCap} from '../shared/boxCap';
import {StarField} from '../shared/looks';
import {stageFor, Stage} from '../shared/paths';
import {Grain, NightSky} from '../shared/reelSkill';
import {Reserve01Props} from './config';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';
import thighImg from './img/thigh-section.jpg';
import fibreImg from './img/muscle-fibre.jpg';
import voiceOver from './reserve01-vo.mp3';

const S = (i: number) => VO_SENT[i].s;
const E = (i: number) => VO_SENT[i].e;
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)];

const RED = '#b3261e', RED_D = '#7a1712', RED_L = '#d9483c', CREAM = '#efe2c8', SOFT = '#9fc7b4';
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

/** a gold vault door, facing +z */
const Vault: React.FC<{p: V3; r: number; open: number; o?: number}> = ({p, r, open, o = 1}) => (
  <group position={p} scale={o}>
    <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r * 1.12, r * 1.12, 0.006, 40]} /><meshStandardMaterial color="#3a1210" /></mesh>
    <group position={[-r, 0, 0.004]} rotation={[0, -open * 1.9, 0]}>
      <group position={[r, 0, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[r, r, 0.014, 40]} /><meshStandardMaterial color="#e8bf68" metalness={0.75} roughness={0.28} emissive="#e8bf68" emissiveIntensity={0.18} /></mesh>
        <mesh position={[0, 0, 0.009]}><torusGeometry args={[r * 0.72, r * 0.06, 8, 32]} /><meshStandardMaterial color="#c9a45c" metalness={0.8} roughness={0.25} /></mesh>
        {[0, 1, 2].map((i) => <mesh key={i} position={[0, 0, 0.012]} rotation={[0, 0, (i * Math.PI) / 3 + open * 2]}><boxGeometry args={[r * 1.2, r * 0.09, r * 0.09]} />
          <meshStandardMaterial color="#c9a45c" metalness={0.8} roughness={0.25} /></mesh>)}
      </group>
    </group>
  </group>
);

/** lying on the back along +x on a bed whose mattress top is at y 0.62 */
const Lying: React.FC<{x?: number; z?: number; mass: number; glow: Glow}> = ({x = 0, z = 0, mass, glow}) => (
  <group position={[x - 0.86, 0.7, z]} rotation={[0, -Math.PI / 2, 0]}>
    <group rotation={[-Math.PI / 2, 0, 0]}>
      <Character j={POSE.lie} k={PEARL} mass={mass} glow={glow} />
    </group>
  </group>
);

const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; filled?: boolean; size?: number; color?: string}> = ({st, text, x, y, o, filled, size = 16, color}) => {
  const c = color ?? st.accent;
  return o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '9px 20px', borderRadius: 30, border: `2px solid ${c}`, background: filled ? c : 'rgba(2,21,16,0.72)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.18em', color: filled ? '#1a0806' : c}}>{text}</div>;
};
const Big: React.FC<{st: Stage; text: string; y: number; o: number; color?: string; size?: number}> = ({st, text, y, o, color, size = 74}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: Math.min(1, o), transform: `scale(${0.9 + 0.1 * Math.min(1, o)})`,
    fontFamily: st.serif, fontWeight: 800, fontSize: size, letterSpacing: '-0.02em', color: color ?? st.accent, textShadow: '0 4px 24px rgba(0,0,0,0.6)'}}>{text}</div>
);
const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: 40, right: 40, top: 1092, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: SOFT}}>
    {text}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span></div>
);

/** red muscle cross-section of the thigh (fascia, compartments, the femur) */
const CrossSection: React.FC<{cx: number; cy: number; s: number}> = ({cx, cy, s}) => (
  <g transform={`translate(${cx} ${cy}) scale(${s})`}>
    <ellipse rx={230} ry={200} fill={CREAM} />
    <ellipse rx={214} ry={184} fill="#e3cfa8" />
    {[
      'M-200 -20 C-200 -120 -120 -175 -20 -178 L-10 -40 C-60 -30 -110 -10 -200 -20 Z',
      'M-10 -178 C90 -176 180 -110 200 -30 L40 -20 C30 -60 10 -100 -10 -178 Z',
      'M200 -10 C200 90 140 160 40 176 L30 30 C80 30 130 20 200 -10 Z',
      'M20 180 C-80 182 -170 120 -200 0 L-40 20 C-30 70 0 120 20 180 Z',
      'M-30 -40 C0 -70 40 -60 50 -20 C40 20 0 30 -30 10 Z',
    ].map((d, i) => <path key={i} d={d} fill={[RED, '#a82219', RED_L, '#9e1f17', '#c23a2f'][i]} stroke={CREAM} strokeWidth={5} />)}
    {Array.from({length: 70}, (_, i) => {
      const a = i * 2.39996, r = 25 + (i * 37) % 160;
      return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r * 0.86} r={2.2} fill={RED_D} opacity={0.5} />;
    })}
    <ellipse cx={8} cy={-8} rx={34} ry={30} fill="#f6ecd6" stroke="#d8c39a" strokeWidth={4} />
    <ellipse cx={8} cy={-8} rx={15} ry={13} fill="#c99b5a" />
  </g>
);

export const Reserve01: React.FC<Reserve01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const lines = p.lines.split('\n');
  const N = VO_SENT.length, END = VO_DURATION - 1;
  const win = (a: number, b: number) => (f >= a - 1 && f < b ? prog(f, a, 6) * (1 - prog(f, b - 6, 6, EASE.in)) : 0);

  // ---- scene ranges ----
  const ZOOM = S(5) + 14;
  const scene = f < S(4) ? 'hook' : f < ZOOM ? 'bed' : f < S(6) ? 'zoom' : f < S(7) ? 'vessel' : f < S(9) ? 'bank' : f < S(11) ? 'beds'
    : f < S(12) ? 'late' : f < S(16) ? 'study' : f < S(19) ? 'side' : f < S(22) ? 'chair' : f < S(24) ? 'vary' : 'end';
  const in3D = ['hook', 'bed', 'beds', 'late', 'side', 'chair', 'vary', 'end'].includes(scene);

  // ---- the hook and the ageing ----
  const age = f < S(2) ? 0 : f < S(3) ? interpolate(f, [S(2), E(2)], [0, 0.55], clamp) : interpolate(f, [S(3), E(3)], [0.55, 1], {...clamp, easing: EASE.in});
  const loopBack = prog(f, END - 26, 22, EASE.inOut);
  const hookJ: Joints = mixJ(POSE.stand, {...POSE.stand, lean: 7, neck: 14}, age);
  const vaultOpen = f < S(2) ? prog(f, W(1, 2), 14) : 0;
  const ageNum = Math.round(30 + 30 * age);

  // ---- the chair squats ----
  const sitT = (u: number, push = false): Joints => {
    const a = push ? POSE.risePush : POSE.rise, b = push ? POSE.sitPush : POSE.sit;
    return u < 0.5 ? mixJ(POSE.stand, a, u * 2) : mixJ(a, b, (u - 0.5) * 2);
  };
  const wave = (from: number, period: number) => 0.5 - 0.5 * Math.cos((2 * Math.PI * Math.max(0, f - from)) / period);
  let chairU = 0;
  if (scene === 'chair') {
    if (f < S(20)) chairU = f < W(19, 5) ? prog(f, S(19), W(19, 5) - S(19), EASE.inOut) : 1 - prog(f, W(19, 7) - 4, 22, EASE.inOut);
    else if (f < S(21)) chairU = f < W(20, 1) + 6 ? prog(f, S(20), W(20, 1) + 6 - S(20), EASE.inOut) : 1 - prog(f, W(20, 1) + 6, E(20) - W(20, 1), EASE.inOut);
    else chairU = wave(S(21), 34);
  }
  const varyU = scene === 'vary' ? wave(f < S(23) ? S(22) : S(23), 40) : 0;
  const reps = scene === 'chair' && f >= S(21) ? Math.min(10, 1 + Math.floor(interpolate(f, [S(21), E(21) - 6], [0, 9.99], clamp))) : 0;

  // ---- side view and the one squat ----
  const sideSquat = f >= W(18, 1) - 4 ? wave(W(18, 1) - 4, 40) * (f < W(18, 1) + 36 ? 1 : 0) : 0;
  const sideGlow = prog(f, W(16, 4), 14);

  // ---- camera ----
  let cam: {p: V3; t: V3; fov?: number} = {p: [0.9, 1.2, 4.4], t: [0, 0.95, 0]};
  if (scene === 'hook') {
    const push = prog(f, 0, S(2), EASE.inOut);
    const orbit = Math.sin(f / 70) * 0.25 * prog(f, S(2), 30);
    const base = lerp3([1.0, 1.15, 5.2], [0.6, 1.05, 4.7], push);
    cam = {p: [base[0] + orbit, base[1], base[2]], t: lerp3([0, 1.1, 0], [0.03, 1.05, 0], push)};
  } else if (scene === 'bed') {
    const d = prog(f, S(5), 14, EASE.in);
    cam = {p: lerp3([-3.1, 2.3, 1.0], [-0.42, 1.0, 0.22], d), t: lerp3([0.15, 0.62, 0], [-0.16, 0.77, 0.09], d)};
  } else if (scene === 'beds') cam = {p: [-5.4, 3.6, 0], t: [0.25, 0.5, 0]};
  else if (scene === 'late') cam = {p: lerp3([1.2, 0.5, 5.4], [1.0, 0.55, 5.0], prog(f, S(11), 60)), t: [0, 1.12, 0]};
  else if (scene === 'side') {
    const o = prog(f, S(16), 40, EASE.inOut);
    cam = {p: lerp3([1.4, 1.15, 5.0], [4.9, 1.05, 0.9], o), t: [0, 1.08, 0]};
  } else if (scene === 'chair' || scene === 'vary') cam = {p: [4.5, 1.05, 1.2], t: [0, 0.98, -0.15]};
  else if (scene === 'end') {
    const back = prog(f, END - 26, 22, EASE.inOut);
    cam = {p: lerp3([0.8, 1.1, 4.9], [1.0, 1.15, 5.2], back), t: lerp3([0, 1.08, 0], [0, 1.1, 0], back)};
  }

  // ---- the two women ----
  const bedT = prog(f, S(9), 30, (t) => t);
  const drainL = interpolate(f, [S(9) + 10, E(10)], [0.42, 0.06], clamp), drainR = interpolate(f, [S(9) + 10, E(10)], [1, 0.74], clamp);

  // ---- study highlights ----
  const hl = (at: number) => prog(f, at, 12, EASE.inOut);
  const card = prog(f, S(12), 14);

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      <NightSky />
      <StarField n={44} color="#eafff4" maxY={700} />

      {/* ================= 3D ================= */}
      {in3D && <AbsoluteFill>
        <ThreeCanvas width={720} height={1280} camera={{fov: 30, near: 0.05, far: 60}} gl={{alpha: true, antialias: true}}>
          <Cam {...cam} />
          <Lights />
          {scene === 'hook' && <>
            <Floor />
            <Character j={hookJ} k={PEARL} mass={1 - 0.38 * age} glow={{quads: 0.85 - 0.5 * age}} />
            <Vault p={[0.088, 0.71, 0.082 * (1 - 0.38 * age) + 0.012]} r={0.05} open={vaultOpen} o={1 - prog(f, S(2) - 4, 10)} />
          </>}
          {scene === 'bed' && <>
            <Bed />
            <Lying mass={0.85} glow={{quads: 0.55 + 0.3 * prog(f, S(5), 12)}} />
          </>}
          {scene === 'beds' && <>
            <Bed z={-0.62} /><Bed z={0.62} />
            <Lying z={-0.62} mass={0.55} glow={{quads: 0.25 * (1 - bedT * 0.6)}} />
            <Lying z={0.62} mass={1.15} glow={{quads: 0.85 - 0.2 * bedT}} />
          </>}
          {scene === 'late' && <>
            <Floor />
            <Character j={POSE.stand} k={PEARL} mass={0.72 + 0.2 * prog(f, W(11, 5), 20)} glow={{quads: 0.25 + 0.6 * prog(f, W(11, 5), 20)}} />
          </>}
          {scene === 'side' && <>
            <Floor />
            <Character j={mixJ(POSE.stand, POSE.squat, sideSquat)} k={PEARL} glow={{quads: sideGlow * 0.95, glutes: sideGlow * 0.95}} />
          </>}
          {(scene === 'chair' || scene === 'vary') && <>
            <Floor r={0.6} />
            <Chair z={-0.45} />
            <Character j={scene === 'vary' ? sitT(varyU, f < S(23)) : sitT(chairU)} k={PEARL} bag={scene === 'vary' && f >= S(23) ? 1 : 0}
              glow={{quads: 0.3 + 0.65 * (scene === 'vary' ? varyU : chairU), glutes: 0.3 + 0.65 * (scene === 'vary' ? varyU : chairU)}} />
          </>}
          {scene === 'end' && <>
            <Floor />
            <Character j={mixJ(POSE.standTall, POSE.stand, loopBack)} k={PEARL} glow={{quads: 1 - 0.15 * loopBack, glutes: 0.8 - 0.3 * loopBack}} />
            <Vault p={[0.088, 0.71, 0.094]} r={0.05} open={0} o={loopBack} />
          </>}
        </ThreeCanvas>
      </AbsoluteFill>}

      {/* ================= hook overlays ================= */}
      {scene === 'hook' && <>
        <Pill st={st} text="EMERGENCY FUND" x={520} y={790} o={win(W(1, 2), S(2) - 2)} filled />
        {f >= S(2) && <div style={{position: 'absolute', right: 52, top: 420, textAlign: 'right', opacity: prog(f, S(2), 8)}}>
          <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.25em', color: SOFT}}>AGE</div>
          <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: 96, lineHeight: 1, color: st.text}}>{ageNum}</div>
        </div>}
        <Pill st={st} text="−3–8% MUSCLE / DECADE" x={360} y={1010} o={win(W(2, 5), S(3) + 2)} color={RED_L} />
        <Pill st={st} text="MENOPAUSE ▸▸ FASTER" x={360} y={1010} o={win(S(3), S(4))} color={RED_L} filled />
        <Source st={st} text={p.source1} o={win(S(2), S(4))} />
      </>}

      {/* ================= hospital ================= */}
      {scene === 'bed' && <>
        <svg width={720} height={1280} style={{position: 'absolute', opacity: 1 - prog(f, S(5), 8)}}>
          <rect x={470} y={380} width={200} height={130} rx={14} fill="#06140f" stroke="#5a7a6e" strokeWidth={3} />
          <polyline fill="none" stroke="#3ee08f" strokeWidth={3} points={Array.from({length: 40}, (_, i) => {
            const x = 482 + i * 4.4, ph = ((i + f * 0.9) % 20);
            const yv = ph === 7 ? -30 : ph === 8 ? 22 : ph === 9 ? -8 : 0;
            return `${x},${450 + yv}`;
          }).join(' ')} />
          <text x={650} y={404} textAnchor="end" fontSize={22} fontWeight={700} fill="#3ee08f" fontFamily="monospace">{88 + (Math.floor(f / 20) % 3)}</text>
        </svg>
        <Pill st={st} text="DAY 1" x={130} y={440} o={win(S(4) + 4, S(5) + 4)} />
        <Pill st={st} text="ZOOM IN" x={360} y={1000} o={win(S(5), ZOOM)} color={RED_L} />
      </>}

      {/* ================= the zoom: red muscle, amino acids ================= */}
      {scene === 'zoom' && (() => {
        const fibreT = prog(f, W(5, 5) - 6, 14, EASE.inOut);
        const csS = interpolate(f, [ZOOM, W(5, 5)], [1.12, 1.02], {...clamp, easing: EASE.out}) * (1 + 0.9 * fibreT);
        const fbS = interpolate(f, [W(5, 5) - 6, S(6)], [1.18, 1.0], {...clamp, easing: EASE.out});
        const amino = prog(f, W(5, 9), 10);
        return <AbsoluteFill>
          <Img src={thighImg} style={{position: 'absolute', width: 720, height: 1280, opacity: (1 - fibreT) * prog(f, ZOOM, 6),
            transform: `scale(${csS})`, transformOrigin: '50% 49%'}} />
          {fibreT > 0 && <Img src={fibreImg} style={{position: 'absolute', width: 720, height: 1280, opacity: fibreT,
            transform: `scale(${fbS})`, transformOrigin: '50% 56%'}} />}
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(4,22,16,0.92) 0px, rgba(4,22,16,0.55) 250px, rgba(4,22,16,0) 360px, rgba(4,22,16,0) 960px, rgba(4,22,16,0.85) 1110px, rgba(4,22,16,0.95) 1280px)'}} />
          {fibreT > 0 && <svg width={720} height={1280} style={{position: 'absolute'}}>
            {Array.from({length: 22}, (_, i) => {
              const t = Math.max(0, (f - W(5, 9) - (i % 8) * 3) / 50), x = 70 + ((i * 97) % 580);
              return <circle key={i} cx={x + 14 * Math.sin(i + f / 9)} cy={545 - t * (120 + (i % 5) * 30)} r={9} fill="#f2c45a" stroke="#fff3c4" strokeWidth={1.5}
                opacity={fibreT * amino * Math.max(0, 1 - t * 0.6)} style={{filter: 'drop-shadow(0 0 6px #f2c45a)'}} />;
            })}
          </svg>}
          <Pill st={st} text="THIGH MUSCLE" x={360} y={990} o={win(ZOOM + 2, W(5, 5) - 4)} color={RED_L} />
          <Pill st={st} text="ONE FIBRE" x={360} y={985} o={win(W(5, 5) + 4, S(6))} color={RED_L} />
          <Pill st={st} text="AMINO ACIDS" x={360} y={420} o={win(W(5, 9), S(6))} filled />
          <Source st={st} text={p.source2} o={win(ZOOM + 4, S(7))} />
        </AbsoluteFill>;
      })()}

      {/* ================= into the blood: three jobs ================= */}
      {scene === 'vessel' && <AbsoluteFill>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <rect x={-10} y={470} width={740} height={160} fill="#3a0c0a" />
          <rect x={-10} y={470} width={740} height={8} fill="#7a1712" /><rect x={-10} y={622} width={740} height={8} fill="#7a1712" />
          {Array.from({length: 14}, (_, i) => {
            const x = ((i * 61 + f * 4) % 780) - 30;
            return <ellipse key={`c${i}`} cx={x} cy={500 + (i * 37) % 100} rx={20} ry={11} fill={RED_L} stroke={RED_D} strokeWidth={3} />;
          })}
          {Array.from({length: 18}, (_, i) => {
            const x = ((i * 47 + f * 6) % 780) - 30;
            return <circle key={`a${i}`} cx={x} cy={490 + (i * 29) % 120} r={7} fill="#f2c45a" style={{filter: 'drop-shadow(0 0 5px #f2c45a)'}} />;
          })}
          {[[150, W(6, 3)], [360, W(6, 5)], [570, W(6, 11)]].map(([x, at], i) => {
            const on = prog(f, at, 10);
            return <g key={i}>
              <line x1={x} y1={630} x2={x} y2={760} stroke="#f2c45a" strokeWidth={3} strokeDasharray="6 8" strokeDashoffset={-f * 2} opacity={on} />
              <circle cx={x} cy={830} r={66} fill="rgba(2,21,16,0.85)" stroke={on > 0 ? st.accent : '#2f6b55'} strokeWidth={3}
                style={on > 0.5 ? {filter: 'drop-shadow(0 0 12px rgba(232,191,104,0.6))'} : undefined} />
              {i === 0 && <path d={`M${x} 795 L${x + 30} 806 L${x + 26} 842 C${x + 20} 860 ${x} 868 ${x} 868 C${x} 868 ${x - 20} 860 ${x - 26} 842 L${x - 30} 806 Z`} fill={on > 0 ? st.accent : '#2f6b55'} />}
              {i === 1 && <g transform={`rotate(-35 ${x} 830)`}><rect x={x - 38} y={815} width={76} height={30} rx={15} fill={on > 0 ? st.accent : '#2f6b55'} /><rect x={x - 12} y={815} width={24} height={30} fill={on > 0 ? '#f6e2b0' : '#3f7a63'} /></g>}
              {i === 2 && <path d={`M${x - 40} 815 C${x - 30} 795 ${x + 30} 790 ${x + 42} 805 C${x + 48} 820 ${x + 20} 860 ${x - 4} 862 C${x - 30} 860 ${x - 48} 835 ${x - 40} 815 Z`} fill={on > 0 ? '#a8553a' : '#2f6b55'} />}
            </g>;
          })}
        </svg>
        <Pill st={st} text="AMINO ACIDS IN THE BLOOD" x={360} y={430} o={win(S(6), E(6))} color="#f2c45a" />
        {['IMMUNE', 'HEALING', 'LIVER → SUGAR'].map((t, i) => <Pill key={t} st={st} text={t} x={[150, 360, 570][i]} y={935} o={prog(f, [W(6, 3), W(6, 5), W(6, 11)][i], 8)} size={13} />)}
        <Source st={st} text={p.source2} o={1} />
      </AbsoluteFill>}

      {/* ================= bank and withdrawal ================= */}
      {scene === 'bank' && (() => {
        const lvl = f < S(8) ? prog(f, S(7), 16) : 1 - 0.68 * prog(f, W(8, 2), 26, EASE.inOut);
        return <AbsoluteFill>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <rect x={270} y={420} width={180} height={520} rx={26} fill="rgba(2,21,16,0.8)" stroke={st.accent} strokeWidth={3} />
            <rect x={284} y={434 + 492 * (1 - lvl)} width={152} height={492 * lvl} rx={16} fill={RED} />
            {Array.from({length: 9}, (_, i) => <line key={i} x1={284} x2={436} y1={480 + i * 52} y2={480 + i * 52} stroke={RED_D} strokeWidth={3} opacity={0.6} />)}
            {f >= S(8) && Array.from({length: 7}, (_, i) => {
              const t = ((f - W(8, 2) - i * 4) / 30);
              return t > 0 && t < 1 ? <rect key={i} x={300 + (i * 23) % 120} y={434 + 492 * (1 - lvl) - t * 160} width={22} height={22} rx={5} fill={RED_L} opacity={1 - t} /> : null;
            })}
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 960, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.25em', color: SOFT}}>MUSCLE BALANCE</div>
          <Big st={st} text="BANK" y={330} o={win(W(7, 3), S(8))} />
          <Big st={st} text="WITHDRAWAL" y={330} o={win(W(8, 2), S(9))} color={RED_L} size={64} />
        </AbsoluteFill>;
      })()}

      {/* ================= two women ================= */}
      {scene === 'beds' && <>
        {[[200, drainL, 'LESS SAVED'], [520, drainR, 'MORE SAVED']].map(([x, v, t], i) => (
          <div key={i} style={{position: 'absolute', left: (x as number) - 70, top: 430, width: 140, opacity: prog(f, S(9) + 6 + i * 6, 10)}}>
            <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.2em', color: i ? st.accent : SOFT, textAlign: 'center', marginBottom: 8}}>{t}</div>
            <div style={{height: 22, borderRadius: 11, border: `2px solid ${i ? st.accent : SOFT}`, padding: 2}}>
              <div style={{height: '100%', width: `${(v as number) * 100}%`, borderRadius: 8, background: (v as number) < 0.12 && Math.floor(f / 8) % 2 ? RED_L : RED}} />
            </div>
          </div>
        ))}
        <Pill st={st} text="SAME ILLNESS" x={360} y={1000} o={win(S(9), S(10))} />
      </>}

      {/* ================= never too late ================= */}
      {scene === 'late' && <Big st={st} text="NEVER TOO LATE" y={980} o={prog(f, W(11, 2), 10)} size={62} />}

      {/* ================= the study's pages ================= */}
      {scene === 'study' && <AbsoluteFill>
        <div style={{position: 'absolute', left: 70, top: 330, width: 580, height: 720, background: '#fbf7ee', borderRadius: 6,
          boxShadow: '0 20px 60px rgba(0,0,0,0.55)', transform: `translateY(${(1 - card) * 80}px) rotate(${-2 + 2 * card}deg) scale(${0.94 + 0.06 * card})`,
          opacity: card, padding: '28px 34px', fontFamily: 'Georgia, serif', color: '#1d1d1d', overflow: 'hidden'}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', borderBottom: '3px solid #b3261e', paddingBottom: 8}}>
            <span style={{fontWeight: 900, fontSize: 40, letterSpacing: '0.04em', color: '#b3261e'}}>JAMA</span>
            <span style={{fontSize: 13, color: '#555'}}>June 13, 1990 · Vol 263, No. 22 · 3029</span>
          </div>
          <div style={{fontSize: 12, letterSpacing: '0.2em', color: '#777', margin: '16px 0 6px'}}>ORIGINAL CONTRIBUTIONS</div>
          <div style={{fontSize: 29, fontWeight: 700, lineHeight: 1.22, position: 'relative'}}>
            <span style={{background: `linear-gradient(90deg, rgba(232,191,104,0.75) ${hl(W(12, 4)) * 100}%, transparent ${hl(W(12, 4)) * 100}%)`}}>
              High-Intensity Strength Training in Nonagenarians</span>
            <div style={{fontSize: 20, fontWeight: 400, fontStyle: 'italic', marginTop: 6}}>Effects on Skeletal Muscle</div>
          </div>
          <div style={{fontSize: 14, color: '#444', margin: '14px 0 18px'}}>Maria A. Fiatarone, MD; Evelyn C. Marks, MS; Nancy D. Ryan, DT; Carol N. Meredith, PhD; Lewis A. Lipsitz, MD; William J. Evans, PhD</div>
          {[
            ['Ten frail, institutionalized volunteers', 'aged 90 ± 1 years', ' undertook 8 weeks of high-intensity resistance training.', W(12, 12)],
            ['Strength gains averaged', '174% ± 31%', ' in the nine subjects who completed training.', W(13, 4)],
            ['Midthigh muscle area increased', '9.0% ± 4.5%.', '', W(14, 1)],
            ['Mean tandem gait speed', 'improved 48%', ' after training.', W(15, 2)],
          ].map(([a, b, c, at], i) => (
            <div key={i} style={{fontSize: 17, lineHeight: 1.55, marginBottom: 10}}>
              {a as string}{' '}
              <span style={{fontWeight: 700, padding: '0 3px', background: `linear-gradient(90deg, rgba(232,191,104,0.85) ${hl(at as number) * 100}%, transparent ${hl(at as number) * 100}%)`}}>{b as string}</span>
              {c as string}
            </div>
          ))}
          {Array.from({length: 6}, (_, i) => <div key={i} style={{height: 9, borderRadius: 4, background: '#e4ddcf', margin: '11px 0', width: `${[96, 88, 92, 70, 94, 60][i]}%`}} />)}
          <div style={{position: 'absolute', bottom: 14, left: 34, right: 34, fontSize: 11, color: '#8a8070', fontFamily: 'monospace'}}>Recreated from the published abstract · JAMA 1990;263(22):3029–34</div>
        </div>
        {[['×2.7', 'STRENGTH', W(13, 4), S(14)], ['+9%', 'THIGH MUSCLE', W(14, 1), S(15)], ['+48%', 'WALKING SPEED', W(15, 2), S(16)]].map(([n, t, a, b], i) => {
          const o = win(a as number, b as number);
          return o > 0 ? <div key={i} style={{position: 'absolute', right: 30, top: 350, textAlign: 'center', opacity: o, transform: `scale(${pop(f, a as number, 10, 1.2)}) rotate(4deg)`,
            background: st.accent, color: '#1a0806', borderRadius: 18, padding: '10px 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>
            <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: 52, lineHeight: 1}}>{n as string}</div>
            <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.2em'}}>{t as string}</div>
          </div> : null;
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1092, textAlign: 'center', fontFamily: st.serif, fontSize: 17, color: SOFT, opacity: card}}>
          {p.source3}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span></div>
      </AbsoluteFill>}

      {/* ================= the squat ================= */}
      {scene === 'side' && <>
        <Pill st={st} text="BIGGEST SAVINGS ACCOUNT" x={360} y={1000} o={win(W(16, 4), S(18))} color={RED_L} />
        <Big st={st} text="THE SQUAT" y={970} o={win(W(18, 1), S(19))} />
      </>}
      {scene === 'chair' && <>
        <Pill st={st} text="SIT BACK" x={560} y={470} o={win(W(19, 0), W(19, 5))} />
        <Pill st={st} text="TAP" x={560} y={470} o={win(W(19, 5), W(19, 7))} filled />
        <Pill st={st} text="STAND UP" x={560} y={470} o={win(W(19, 7), S(20))} />
        <Pill st={st} text="✓ KNEES OVER TOES" x={360} y={1000} o={win(W(19, 2), S(20))} color="#7fe0a8" size={14} />
        <Pill st={st} text="SLOWLY · NO HANDS" x={360} y={1000} o={win(S(20), S(21))} filled />
        {f >= S(21) && <div style={{position: 'absolute', left: 430, width: 260, top: 560, textAlign: 'center', opacity: win(S(21), S(22))}}>
          <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: 84, lineHeight: 1, color: st.text}}>{reps}<span style={{fontSize: 36, color: SOFT}}> / 10</span></div>
          <div style={{marginTop: 10, display: 'flex', justifyContent: 'center', gap: 12}}>
            {[0, 1, 2].map((r) => <div key={r} style={{width: 18, height: 18, borderRadius: 9, border: `2px solid ${st.accent}`, background: f >= W(21, 2) + r * 8 ? st.accent : 'transparent'}} />)}
          </div>
        </div>}
        <Pill st={st} text="2–3× / WEEK" x={560} y={720} o={win(W(21, 6), S(22))} filled />
      </>}
      {scene === 'vary' && <>
        <Pill st={st} text="EASIER: PUSH WITH YOUR ARMS" x={360} y={1000} o={win(S(22), S(23))} size={14} />
        <Pill st={st} text="HARDER: HOLD A BAG" x={360} y={1000} o={win(S(23), S(24))} filled size={14} />
      </>}
      {scene === 'end' && <div style={{position: 'absolute', left: 0, right: 0, top: 960, display: 'flex', justifyContent: 'center', opacity: win(W(24, 0), E(24) + 20)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 34px', borderRadius: 40, background: st.accent, color: '#1a0806', fontFamily: st.serif,
          fontWeight: 800, fontSize: 30, transform: `scale(${pop(f, W(24, 0), 10, 1.15)})`, boxShadow: '0 0 24px rgba(232,191,104,0.45)'}}>
          <svg width={28} height={28} viewBox="0 0 24 24"><path d="M2 11 L22 2 L15 22 L11 13 Z" fill="#1a0806" /></svg> Send
        </div>
      </div>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <BoxCap key={i} st={st} text={t} at={VO_LINES[i].at} out={VO_LINES[i].out} />)}
    </AbsoluteFill>
  );
};
