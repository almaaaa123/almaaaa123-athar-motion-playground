// Athar's moving character: a faceless female mannequin built from smooth primitives, posed by joint angles so she can
// perform any exercise rep by rep, with the working muscles glowing. Optional modest outfit (khimar, tunic, trousers).
// Original design for Athar.
import React, {useMemo} from 'react';
import * as THREE from 'three';

export type Side = {hip: number; knee: number; ankle: number; sh: number; shOut: number; elbow: number; hipOut?: number};
/** degrees. hip: thigh forward from vertical (world); knee/elbow: bend; lean: torso forward from vertical; sh: arm forward; shOut: arm out */
export type Joints = {lean: number; spine: number; neck: number; turn: number; L: Side; R: Side; drop?: number};

export const STAND_J: Joints = {lean: 0, spine: 0, neck: 0, turn: 0,
  L: {hip: 0, knee: 0, ankle: 0, sh: 3, shOut: 9, elbow: 10}, R: {hip: 0, knee: 0, ankle: 0, sh: 3, shOut: 9, elbow: 10}};

export type Look = {body: string; joint: string; glow: string; muscle?: string; glass?: boolean; rough?: number;
  outfit?: {tunic: string; khimar: string; trousers: string; trim: string}};
export const LOOKS3D: Record<string, Look> = {
  pearl: {body: '#efe7da', joint: '#d9c9ae', glow: '#ff3b2a', muscle: '#a8201a', rough: 0.5},
  modest: {body: '#efe2cf', joint: '#d9c9ae', glow: '#ffb84d', rough: 0.6, outfit: {tunic: '#0f5a43', khimar: '#efe2cf', trousers: '#0b4232', trim: '#e8bf68'}},
  glass: {body: '#6fdcb5', joint: '#e8bf68', glow: '#ffc65c', glass: true},
};

export const L_THIGH = 0.43, L_SHIN = 0.42, L_UARM = 0.27, L_FARM = 0.24, ANKLE_H = 0.075, HIP_W = 0.088, SH_W = 0.165;
const rad = THREE.MathUtils.degToRad;

/** pelvis height and forward shift that keep the feet planted, from the left leg's angles */
export const plant = (j: Joints) => {
  const s = j.L, t1 = rad(s.hip), t2 = rad(s.hip - s.knee);
  return {y: L_THIGH * Math.cos(t1) + L_SHIN * Math.cos(t2) + ANKLE_H - (j.drop ?? 0), z: -(L_THIGH * Math.sin(t1) + L_SHIN * Math.sin(t2))};
};

export type Glow = {quads?: number; hams?: number; glutes?: number; core?: number; back?: number; chest?: number; shoulders?: number; arms?: number; calves?: number};

const M: React.FC<{c: string; k: Look; glow?: number; side?: THREE.Side}> = ({c, k, glow = 0, side}) =>
  k.glass
    ? <meshStandardMaterial color={c} transparent opacity={0.34 + 0.3 * glow} roughness={0.2} metalness={0.1} emissive={glow > 0.02 ? k.glow : c}
      emissiveIntensity={glow > 0.02 ? 1.5 * glow : 0.22} depthWrite={false} side={side} />
    : <meshStandardMaterial color={glow > 0.01 ? new THREE.Color(c).lerp(new THREE.Color(k.muscle ?? k.glow), Math.min(1, glow * 1.1)) : c}
      roughness={k.rough ?? 0.6} metalness={0.03} emissive={k.glow} emissiveIntensity={0.28 * glow} side={side} />;

const lathe = (prof: [number, number][], seg = 40) => new THREE.LatheGeometry(prof.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y)), seg);

/** a tapered limb from its joint downward, with a soft muscle belly */
const Seg: React.FC<{len: number; r0: number; r1: number; belly?: number; c: string; k: Look; glow?: number; zs?: number}> = ({len, r0, r1, belly = 0.012, c, k, glow, zs = 1}) => {
  const geo = useMemo(() => lathe(Array.from({length: 17}, (_, i) => {
    const t = i / 16; return [r0 + (r1 - r0) * t + belly * Math.sin(Math.PI * Math.pow(t, 0.8)), -0.02 - t * (len - 0.04)] as [number, number];
  }), 32), [len, r0, r1, belly]);
  return <mesh geometry={geo} scale={[1, 1, zs]}><M c={c} k={k} glow={glow} /></mesh>;
};
const Ball: React.FC<{r: number; c: string; k: Look; p?: [number, number, number]; glow?: number}> = ({r, c, k, p = [0, 0, 0], glow}) => (
  <mesh position={p}><sphereGeometry args={[r, 24, 16]} /><M c={c} k={k} glow={glow} /></mesh>
);

const Arm: React.FC<{s: Side; side: 1 | -1; k: Look; g: Glow}> = ({s, side, k, g}) => {
  const o = k.outfit, sleeve = o ? o.tunic : k.body;
  return (
    <group position={[side * SH_W, 0.47, -0.005]} rotation={[-rad(s.sh), 0, side * rad(s.shOut)]}>
      <Ball r={o ? 0.04 : 0.047} c={o ? sleeve : k.joint} k={k} glow={g.shoulders} />
      <Seg len={L_UARM} r0={0.043} r1={0.032} belly={0.008} c={sleeve} k={k} glow={g.arms} />
      <group position={[0, -L_UARM, 0]} rotation={[-rad(s.elbow), 0, 0]}>
        <Ball r={0.032} c={o ? sleeve : k.joint} k={k} />
        <Seg len={L_FARM} r0={0.033} r1={0.024} belly={0.006} c={sleeve} k={k} glow={g.arms} />
        {o && <mesh position={[0, -L_FARM + 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.03, 0.005, 8, 24]} /><meshStandardMaterial color={o.trim} metalness={0.6} roughness={0.3} /></mesh>}
        <group position={[0, -L_FARM, 0]}>
          <Ball r={0.022} c={k.joint} k={k} />
          <mesh position={[0, -0.06, 0.004]} scale={[0.55, 1.35, 0.28]}><sphereGeometry args={[0.05, 20, 14]} /><M c={k.body} k={k} /></mesh>
        </group>
      </group>
    </group>
  );
};

const Leg: React.FC<{s: Side; side: 1 | -1; k: Look; g: Glow}> = ({s, side, k, g}) => {
  const o = k.outfit, cl = o ? o.trousers : k.body;
  return (
    <group position={[side * HIP_W, 0, 0]} rotation={[-rad(s.hip), 0, side * rad(s.hipOut ?? 0)]}>
      <Seg len={L_THIGH} r0={o ? 0.09 : 0.082} r1={o ? 0.064 : 0.05} belly={0.014} c={cl} k={k} glow={g.quads} />
      {g.hams ? <mesh position={[0, -L_THIGH * 0.45, -0.035]} scale={[0.7, 2.2, 0.5]}><sphereGeometry args={[0.07, 18, 14]} /><M c={cl} k={k} glow={g.hams} /></mesh> : null}
      <group position={[0, -L_THIGH, 0]} rotation={[rad(s.knee), 0, 0]}>
        <Ball r={o ? 0.064 : 0.05} c={o ? cl : k.joint} k={k} />
        <Seg len={L_SHIN} r0={o ? 0.062 : 0.048} r1={o ? 0.055 : 0.032} belly={o ? 0.006 : 0.016} c={cl} k={k} glow={g.calves} />
        <group position={[0, -L_SHIN, 0]} rotation={[-rad(s.ankle), 0, 0]}>
          <Ball r={0.033} c={k.joint} k={k} />
          <mesh position={[0, -ANKLE_H + 0.03, 0.055]} rotation={[0.08, 0, 0]} scale={[0.75, 0.55, 2.1]}><sphereGeometry args={[0.05, 22, 16]} /><M c={k.body} k={k} /></mesh>
        </group>
      </group>
    </group>
  );
};

export const Character: React.FC<{j: Joints; k: Look; glow?: Glow; x?: number; z?: number; rotY?: number}> = ({j, k, glow = {}, x = 0, z = 0, rotY = 0}) => {
  const {y, z: dz} = plant(j);
  const o = k.outfit;
  // female torso, split at the waist: pelvis (hips) and chest
  const pelvis = useMemo(() => lathe([[0, -0.11], [0.1, -0.1], [0.155, -0.04], [0.165, 0.03], [0.15, 0.1], [0.125, 0.16]]), []);
  const chest = useMemo(() => lathe([[0.125, 0.0], [0.122, 0.05], [0.14, 0.13], [0.155, 0.2], [0.152, 0.25], [0.13, 0.29], [0.08, 0.315], [0.045, 0.325]]), []);
  const bust = useMemo(() => new THREE.SphereGeometry(0.052, 24, 16), []);
  const tunicTop = useMemo(() => lathe([[0.135, 0.0], [0.135, 0.06], [0.152, 0.14], [0.165, 0.21], [0.16, 0.26], [0.135, 0.3], [0.085, 0.325], [0.05, 0.335]]), []);
  const tunicHip = useMemo(() => lathe([[0.135, 0.17], [0.162, 0.08], [0.18, 0.0], [0.19, -0.06]], 48), []);
  const flap = useMemo(() => lathe([[0.19, 0.0], [0.2, -0.09], [0.205, -0.16]], 48), []);
  const drape = useMemo(() => lathe([[0.065, 0.11], [0.09, 0.05], [0.16, -0.01], [0.215, -0.08], [0.235, -0.17]], 48), []);
  const hipBend = Math.max(j.L.hip, j.R.hip);
  return (
    <group position={[x, 0, z]} rotation={[0, rad(rotY), 0]}>
      <group position={[0, y, dz]}>
        <Leg s={j.L} side={1} k={k} g={glow} />
        <Leg s={j.R} side={-1} k={k} g={glow} />
        {[1, -1].map((sd) => <Ball key={sd} r={o ? 0.088 : 0.075} c={o ? o.trousers : k.joint} k={k} p={[sd * HIP_W, 0, 0]} glow={glow.quads} />)}
        {/* pelvis tilts with a third of the lean */}
        <group rotation={[rad(j.lean * 0.35), rad(j.turn * 0.3), 0]}>
          <mesh geometry={pelvis} scale={[1, 1, 0.74]}><M c={o ? o.trousers : k.body} k={k} glow={glow.glutes} /></mesh>
          {glow.glutes ? <mesh position={[0, -0.02, -0.075]} scale={[1.1, 0.8, 0.6]}><sphereGeometry args={[0.12, 20, 14]} /><M c={o ? o.tunic : k.body} k={k} glow={glow.glutes} /></mesh> : null}
          {o && <>
            <mesh geometry={tunicHip} scale={[1, 1, 0.8]}><M c={o.tunic} k={k} glow={glow.glutes} side={THREE.DoubleSide} /></mesh>
            {/* front and back panels of the tunic: the front follows the thighs, the back hangs */}
            <group position={[0, -0.06, 0.03]} rotation={[-rad(hipBend * 0.85 - j.lean * 0.35), 0, 0]} scale={[1, 1, 0.5]}>
              <mesh geometry={flap}><M c={o.tunic} k={k} side={THREE.DoubleSide} /></mesh>
            </group>
            <group position={[0, -0.06, -0.03]} rotation={[rad(hipBend * 0.3 + j.lean * 0.3), 0, 0]} scale={[1, 1, 0.55]}>
              <mesh geometry={flap}><M c={o.tunic} k={k} side={THREE.DoubleSide} /></mesh>
            </group>
          </>}
          {/* chest bends at the waist */}
          <group position={[0, 0.15, 0]} rotation={[rad(j.lean * 0.65 + j.spine), rad(j.turn * 0.7), 0]}>
            <group position={[0, -0.15, 0]}>
              {!o && <>
                <mesh geometry={chest} position={[0, 0.15, 0]} scale={[1, 1, 0.7]}><M c={k.body} k={k} glow={glow.core} /></mesh>
                {[1, -1].map((sd) => <mesh key={sd} geometry={bust} position={[sd * 0.056, 0.345, 0.058]} scale={[1.05, 0.85, 0.6]}><M c={k.body} k={k} glow={glow.chest} /></mesh>)}
              </>}
              {o && <mesh geometry={tunicTop} position={[0, 0.15, 0]} scale={[1, 1, 0.78]}><M c={o.tunic} k={k} glow={glow.core} /></mesh>}
              {glow.core && !o ? <mesh position={[0, 0.24, 0.07]} scale={[0.7, 1.2, 0.3]}><sphereGeometry args={[0.1, 18, 14]} /><M c={k.body} k={k} glow={glow.core} /></mesh> : null}
              {glow.back ? <mesh position={[0, 0.32, -0.075]} scale={[1.2, 1.4, 0.35]}><sphereGeometry args={[0.1, 18, 14]} /><M c={o ? o.tunic : k.body} k={k} glow={glow.back} /></mesh> : null}
              <Arm s={j.L} side={1} k={k} g={glow} />
              <Arm s={j.R} side={-1} k={k} g={glow} />
              {/* neck + head */}
              <group position={[0, 0.48, 0]}>
                {o ? <>
                  <mesh geometry={drape} scale={[1, 1, 0.8]}><M c={o.khimar} k={k} side={THREE.DoubleSide} /></mesh>
                  <mesh position={[0, -0.169, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.8, 1]}><torusGeometry args={[0.235, 0.005, 8, 48]} />
                    <meshStandardMaterial color={o.trim} metalness={0.6} roughness={0.3} emissive={o.trim} emissiveIntensity={0.25} /></mesh>
                </> : <mesh position={[0, 0.03, 0]}><cylinderGeometry args={[0.038, 0.045, 0.1, 20]} /><M c={k.body} k={k} /></mesh>}
                <group position={[0, 0.16, 0.005]} rotation={[rad(j.neck), 0, 0]}>
                  <mesh scale={[0.84, 1.08, 0.94]}><sphereGeometry args={[0.1, 32, 24]} /><M c={o ? o.khimar : k.body} k={k} /></mesh>
                  {o && <mesh position={[0, -0.012, 0.05]} scale={[0.6, 0.8, 0.62]}><sphereGeometry args={[0.1, 28, 20]} /><M c={k.body} k={k} /></mesh>}
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

/** soft contact shadow + thin gold ring */
export const Floor: React.FC<{r?: number; ring?: string; o?: number}> = ({r = 0.5, ring = '#e8bf68', o = 1}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d')!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  return <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}><planeGeometry args={[r * 2, r * 2]} /><meshBasicMaterial map={tex} transparent depthWrite={false} opacity={o} /></mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}><ringGeometry args={[r, r + 0.01, 96]} /><meshBasicMaterial color={ring} transparent opacity={0.7 * o} /></mesh>
  </group>;
};

export const Lights: React.FC = () => (
  <>
    <ambientLight intensity={0.5} color="#d8f0e4" />
    <hemisphereLight args={['#fff3dd', '#0a4232', 0.6]} />
    <directionalLight position={[2.5, 4, 3]} intensity={1.6} color="#fff6e8" />
    <directionalLight position={[-3, 2.2, -2.5]} intensity={1.5} color="#e8bf68" />
  </>
);
