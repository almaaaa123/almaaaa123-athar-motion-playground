// Character lab: the Athar 3D character in three looks, doing slow squats while the camera orbits.
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {Character, Floor, Joints, Lights, LOOKS3D, STAND_J} from '../shared/athar3d/Character';
import {NightSky} from '../shared/reelSkill';

const mixJ = (a: Joints, b: Joints, t: number): Joints => {
  const m = (x: number, y: number) => x + (y - x) * t;
  const ms = (s: Joints['L'], u: Joints['L']) => ({hip: m(s.hip, u.hip), knee: m(s.knee, u.knee), ankle: m(s.ankle, u.ankle), sh: m(s.sh, u.sh), shOut: m(s.shOut, u.shOut), elbow: m(s.elbow, u.elbow)});
  return {lean: m(a.lean, b.lean), spine: m(a.spine, b.spine), neck: m(a.neck, b.neck), turn: m(a.turn, b.turn), L: ms(a.L, b.L), R: ms(a.R, b.R)};
};
export const SQUAT_J: Joints = {lean: 38, spine: 4, neck: -30, turn: 0,
  L: {hip: 98, knee: 112, ankle: 22, sh: 85, shOut: 6, elbow: 6}, R: {hip: 98, knee: 112, ankle: 22, sh: 85, shOut: 6, elbow: 6}};

const Cam: React.FC<{a: number; h: number; d: number; ty: number}> = ({a, h, d, ty}) => {
  const {camera} = useThree();
  camera.position.set(Math.sin(a) * d, h, Math.cos(a) * d);
  camera.lookAt(0, ty, 0);
  return null;
};

export const CharLab: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const cyc = (f % 72) / 72; // one rep every 2.4 s
  const depth = 0.5 - 0.5 * Math.cos(2 * Math.PI * cyc);
  const j = mixJ(STAND_J, SQUAT_J, depth);
  const a = 0.75 + Math.sin(f / 90) * 0.55;
  const looks = ['pearl', 'modest', 'glass'] as const;
  const w = width / 3;
  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <NightSky />
      {looks.map((k, i) => (
        <div key={k} style={{position: 'absolute', left: i * w, top: 0, width: w, height}}>
          <ThreeCanvas width={w} height={height} camera={{fov: 30, near: 0.1, far: 50}} gl={{alpha: true, antialias: true}}>
            <Cam a={a} h={1.2} d={7.2} ty={0.8} />
            <Lights />
            <Floor />
            <Character j={j} k={LOOKS3D[k]} glow={{quads: depth * 0.9, glutes: depth * 0.9}} />
          </ThreeCanvas>
          <div style={{position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', fontFamily: 'monospace', fontWeight: 700, letterSpacing: '0.25em', color: '#e8bf68', fontSize: 22}}>
            {['A · PEARL', 'B · MODEST', 'C · GLASS'][i]}</div>
        </div>
      ))}
    </AbsoluteFill>
  );
};
