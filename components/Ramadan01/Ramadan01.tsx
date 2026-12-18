import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, mixColor, pop, prog, rand} from '../shared/anim';
import {Crescent, Fireflies, StarField, Tree} from '../shared/looks';
import {Bubble, Cap, makePath, PathData, pointAt, Stage, stageFor, Tag, WornPath} from '../shared/paths';
import {Ramadan01Props, ramadan01Meta} from './config';
import voiceOver from './ramadan01-vo.mp3';

const B = ramadan01Meta.beats;
const TREE = {x: 360, y: 1000, h: 330};
// the ground path to the tree (front view, so footsteps shrink with distance)
const GROUND = makePath([{x: 40, y: 1185}, {x: 250, y: 1150}, {x: 520, y: 1118}, {x: 560, y: 1080}, {x: 430, y: 1045}, {x: 362, y: 1014}]);
// the planned route (top view, scene 3–4)
/** Straight-segment path (maze corridors are angular), sampled like makePath. */
const polyPath = (pts: {x: number; y: number}[]): PathData => {
  const samples: PathData['samples'] = [];
  let s = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], len = Math.hypot(b.x - a.x, b.y - a.y), ang = Math.atan2(b.y - a.y, b.x - a.x);
    const n = Math.max(2, Math.ceil(len / 8));
    for (let j = 0; j < n; j++) samples.push({x: a.x + ((b.x - a.x) * j) / n, y: a.y + ((b.y - a.y) * j) / n, a: ang, s: s + (len * j) / n});
    s += len;
  }
  const z = pts[pts.length - 1], y = pts[pts.length - 2];
  samples.push({x: z.x, y: z.y, a: Math.atan2(z.y - y.y, z.x - y.x), s});
  return {samples, length: s};
};
// the maze (top view, scene 3–4): the solution corridor is the planned route; the rest are dead ends
const SOLUTION = [{x: 360, y: 1330}, {x: 360, y: 1185}, {x: 200, y: 1085}, {x: 305, y: 965}, {x: 525, y: 895}, {x: 430, y: 775}, {x: 225, y: 700}, {x: 320, y: 585},
  {x: 525, y: 515}, {x: 430, y: 405}, {x: 360, y: 330}, {x: 360, y: -40}];
const ROUTE = polyPath(SOLUTION);
const DEAD_ENDS = [
  [{x: 200, y: 1085}, {x: 70, y: 1160}],
  [{x: 305, y: 965}, {x: 125, y: 900}, {x: 90, y: 790}],
  [{x: 525, y: 895}, {x: 650, y: 985}, {x: 610, y: 1110}],
  [{x: 430, y: 775}, {x: 640, y: 700}, {x: 665, y: 585}],
  [{x: 225, y: 700}, {x: 85, y: 625}],
  [{x: 320, y: 585}, {x: 190, y: 505}, {x: 110, y: 420}],
  [{x: 525, y: 515}, {x: 655, y: 440}],
  [{x: 430, y: 405}, {x: 230, y: 360}, {x: 140, y: 290}],
  [{x: 360, y: 1185}, {x: 545, y: 1225}, {x: 690, y: 1170}],
  [{x: 525, y: 895}, {x: 600, y: 810}],
];
// the faint first try: in, and straight into a dead end ("figure it all out yourself")
const LOST = polyPath([{x: 360, y: 1330}, {x: 360, y: 1185}, {x: 200, y: 1085}, {x: 305, y: 965}, {x: 125, y: 900}, {x: 92, y: 800}]);
const STOP_U = [0.14, 0.3, 0.47, 0.64];

/** Deep-emerald hedge maze: leafy hedge mass, dark earth corridors with shadowed edges. Nothing bright. */
const Maze: React.FC<{st: Stage; children?: React.ReactNode}> = ({st, children}) => {
  const leaves = React.useMemo(() => Array.from({length: 2600}, (_, i) => ({
    x: rand(i * 3 + 1) * 720, y: rand(i * 3 + 2) * 1280, r: 3 + rand(i * 3 + 3) * 6,
    c: ['#0b3626', '#0e4130', '#114a37', '#0a3021', '#135240'][Math.floor(rand(i * 7 + 5) * 5)],
  })), []);
  const corridors = [SOLUTION, ...DEAD_ENDS].map((pts) => 'M' + pts.map((q) => `${q.x} ${q.y}`).join(' L'));
  return (
    <AbsoluteFill style={{background: '#082a1e'}}>
      <svg width={720} height={1280} style={{position: 'absolute'}}>
        {leaves.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={l.r} fill={l.c} />)}
        {/* hedge shadow falling into the corridors, then the earth floor */}
        {corridors.map((d, i) => <path key={'s' + i} d={d} fill="none" stroke="#010805" strokeOpacity={0.75} strokeWidth={80} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'blur(7px)'}} />)}
        {corridors.map((d, i) => <path key={'e' + i} d={d} fill="none" stroke="#0a1710" strokeWidth={58} strokeLinecap="round" strokeLinejoin="round" />)}
        {corridors.map((d, i) => <path key={'c' + i} d={d} fill="none" stroke="#10231a" strokeOpacity={0.7} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" style={{filter: 'blur(4px)'}} />)}
        {children}
      </svg>
      <AbsoluteFill style={{background: `linear-gradient(180deg, ${st.bgOuter} 0%, ${st.bgOuter}e6 13%, ${st.bgOuter}55 30%, transparent 40%, transparent 86%, ${st.bgOuter}aa 100%)`}} />
    </AbsoluteFill>
  );
};
const STEPS = 22;

/** One glowing footprint (sole + toes), pointing along `a`. */
const Foot: React.FC<{x: number; y: number; a: number; s: number; o: number; st: Stage; side: number}> = ({x, y, a, s, o, st, side}) => {
  if (o <= 0) return null;
  const px = x + Math.cos(a + Math.PI / 2) * 9 * s * side, py = y + Math.sin(a + Math.PI / 2) * 9 * s * side;
  return (
    <g transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI}) scale(${s})`} opacity={o}>
      <ellipse rx={16} ry={11} fill={st.glow} opacity={0.3} style={{filter: 'blur(5px)'}} />
      <ellipse cx={-2} rx={8.5} ry={4.6} fill="#f6e2a8" />
      <ellipse cx={8.5} cy={0} rx={3.2} ry={3.8} fill="#f6e2a8" />
    </g>
  );
};

/** Footsteps along `p` up to `u` (0..1). `born(i)` = frame step i appeared, for a short fade-in. */
const Steps: React.FC<{p: PathData; u: number; st: Stage; o?: number; persp?: boolean; f: number; born?: (i: number) => number; size?: number}> = ({p, u, st, o = 1, persp, f, born, size = 1}) => (
  <g>
    {Array.from({length: STEPS}, (_, i) => {
      const ui = (i + 0.5) / STEPS;
      if (ui > u) return null;
      const q = pointAt(p, ui);
      const s = (persp ? interpolate(q.y, [1014, 1185], [0.55, 1.3], clamp) : 1) * size;
      const fade = born ? prog(f, born(i), 4) : 1;
      return <Foot key={i} x={q.x} y={q.y} a={q.a} s={s} o={o * fade} st={st} side={i % 2 ? 1 : -1} />;
    })}
  </g>
);

/** Emerald night, hill and the glowing white tree. */
const Hill: React.FC<{st: Stage; glow: number; children?: React.ReactNode}> = ({st, glow, children}) => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg,#021510 0%,#05291f 52%,#0a4232 100%)'}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 26% at 50% 68%, rgba(90,215,160,.17), transparent 70%)'}} />
    <StarField n={70} color="#eafff4" maxY={900} />
    <Crescent x={628} y={148} r={20} color={st.accent} />
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      <ellipse cx={TREE.x} cy={TREE.y - 140} rx={190 * (0.8 + 0.3 * glow)} ry={170 * (0.8 + 0.3 * glow)} fill="#bfffe0" opacity={0.07 + 0.09 * glow} style={{filter: 'blur(30px)'}} />
      <path d="M0 1050 C140 1018 250 1000 360 1000 C470 1000 580 1018 720 1050 L720 1280 L0 1280Z" fill="#020f0b" />
      <ellipse cx={360} cy={1090} rx={260} ry={70} fill="#0d3a2b" opacity={0.55} style={{filter: 'blur(24px)'}} />
      <Tree x={TREE.x} y={TREE.y + 4} h={TREE.h} color="#f4fff9" glow={0.6 + 0.4 * glow} />
      {children}
    </svg>
    <Fireflies n={12} color="#f2c66b" top={420} bottom={1120} />
  </AbsoluteFill>
);

const Label: React.FC<{st: Stage; text: string; x: number; y: number; o: number; size?: number; color?: string; spacing?: string}> = ({st, text, x, y, o, size = 15, color, spacing = '0.32em'}) => (
  <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, fontFamily: st.mono, fontWeight: 700, fontSize: size,
    letterSpacing: spacing, color: color ?? '#9fc7b4', whiteSpace: 'nowrap'}}>{text}</div>
);

export const Ramadan01: React.FC<Ramadan01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const lines = p.lines.split('\n');
  const years = p.years.split(',').map((y) => y.trim());
  const goals = p.goals.split(',').map((g) => g.trim());
  const stops = p.stops.split(',').map((g) => g.trim());

  // ---------- scene 1: the years that never reach the tree ----------
  const yi = B.yearAt.reduce((k, at, i) => (f >= at ? i : k), 0);
  const isThis = f >= B.thisYear;
  const yearText = isThis ? p.thisYear : years[Math.min(yi, years.length - 1)] ?? '';
  const yearFlash = isThis ? prog(f, B.thisYear, 6) : prog(f, B.yearAt[yi], 5);
  const counterO = prog(f, 0, 6) * (1 - prog(f, B.counterOut - 8, 8));
  const pastWalks = B.walks.map(([a, b], i) => {
    const stop = 0.5 + 0.05 * i; // each year gets a little further, never to the tree
    const u = interpolate(f, [a, b], [0, stop], clamp);
    const o = f < a ? 0 : 1 - prog(f, b - 2, 9, EASE.inOut);
    return {u, o, a, b, stop};
  });

  // ---------- scene 2: goals pile up, each one slows the walk ----------
  let u5 = 0;
  for (let t = B.walk5; t < Math.min(f, B.dive[0]); t++) {
    const k = B.goals.filter((g) => t >= g).length;
    u5 += 0.0056 / (1 + 0.85 * k);
  }
  const goalsO = 1 - prog(f, B.goalsOut, 8);

  // ---------- scene 3–4 camera ----------
  const dive = prog(f, B.dive[0], B.dive[1] - B.dive[0], EASE.in);
  const hill1O = f < B.dive[1] ? 1 : 0;
  const fieldO = prog(f, B.fieldIn[0], B.fieldIn[1] - B.fieldIn[0], EASE.inOut) * (f < B.wide + 6 ? 1 : 0);
  const settle = prog(f, B.fieldIn[0], 24);
  const flash = interpolate(f, [B.dive[0] + 6, B.dive[1], B.fieldIn[1] + 4], [0, 0.4, 0], clamp);
  const routeU = interpolate(f, B.route, [0, 1], {...clamp, easing: EASE.inOut});
  const walkU = interpolate(f, B.walk6, [0, 1], clamp);
  const lostU = interpolate(f, B.lost, [0, 0.96], clamp);
  const lostO = f < B.lost[0] ? 0 : 1 - prog(f, B.lostFade[0], B.lostFade[1] - B.lostFade[0], EASE.inOut);
  const nights = Math.max(1, Math.min(30, 1 + Math.floor(29 * walkU + 0.0001)));
  const nightsO = prog(f, B.nightsIn, 6) * (1 - prog(f, B.glowOut[0], 10));
  const glow = interpolate(f, [B.glowOut[0], B.wide, B.wide + 16], [0, 0.95, 0], clamp);

  // ---------- scene 5–6 ----------
  const wide = f >= B.wide;
  // the bubble folds flat as "Maybe next year." ends, stays folded (unreadable) through the pause,
  // and opens with the new words on the first frame of "This Ramadan…"
  const flipT = f - B.flip, openT = f - B.unflip;
  const squash = flipT < 0 ? 1 : flipT < 3 ? 1 - 0.95 * (flipT / 3) : openT < 0 ? 0.05 : openT < 4 ? 0.05 + 0.95 * (openT / 4) : 1;
  const bubbleText = flipT >= 3 ? p.bubbleTo : p.bubbleFrom;
  const bubbleS = pop(f, B.bubble, 8, 1.1) * (1 - prog(f, B.bubbleOut, 8));
  const typed = p.keyword.slice(0, Math.round(interpolate(f, B.typing, [0, p.keyword.length], clamp)));
  const boxT = prog(f, B.box, 8);
  const ready = prog(f, B.ready, 8);
  const breathe = f >= B.ready && f < B.post ? 0.5 + 0.5 * Math.sin((f - B.ready) / 4.5) : 0;
  const posted = prog(f, B.posted, 8);

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      {/* scene 1–2: the hill, footsteps that fade, goals that pile up */}
      {hill1O > 0 && (
        <AbsoluteFill style={{transform: `scale(${1 + 5 * dive})`, transformOrigin: `${TREE.x}px ${TREE.y - 140}px`, filter: `blur(${16 * dive}px)`}}>
          <Hill st={st} glow={0.35}>
            {pastWalks.map((w, i) => w.o > 0 && (
              <Steps key={i} p={GROUND} u={w.u} st={st} o={w.o * 0.9} persp f={f} born={(k) => w.a + (k + 0.5) / STEPS / w.stop * (w.b - w.a)} />
            ))}
            {f >= B.walk5 && <Steps p={GROUND} u={u5} st={st} persp f={f} />}
          </Hill>
        </AbsoluteFill>
      )}
      {counterO > 0 && (
        <>
          <Label st={st} text={p.keyword} x={360} y={392} o={counterO} size={18} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 404, textAlign: 'center', opacity: counterO * (0.35 + 0.65 * yearFlash),
            transform: `scale(${isThis ? pop(f, B.thisYear, 8, 1.14) : 1})`, fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 104,
            lineHeight: '110px', color: isThis ? mixColor(st.text, st.accent, prog(f, B.thisYear, 8)) : st.text}}>{yearText}</div>
          <Tag text={`IN ${p.daysLeft} DAYS`} x={360} y={552} fs={19} t={prog(f, B.thisYear + 6, 7) * counterO} st={st} color={st.accent} />
        </>
      )}
      {f >= B.goals[0] && goalsO > 0 && f < B.dive[0] + 4 && goals.map((g, i) => {
        const t = prog(f, B.goals[i] ?? 9999, 7);
        if (t <= 0) return null;
        const drop = (1 - prog(f, B.goals[i], 8, EASE.out)) * -34;
        const last = i === goals.length - 1;
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: drop, width: 720, height: 1280, opacity: goalsO}}>
            <Tag text={g} x={360} y={420 + i * 64} t={t} st={st} fs={20} color={i % 2 ? st.text : st.accent} strike={last ? prog(f, B.strike, 8) : 0} />
          </div>
        );
      })}

      {/* scene 3–4: inside the light, the route is already planned */}
      {fieldO > 0 && (
        <AbsoluteFill style={{opacity: fieldO, transform: `scale(${1.1 - 0.1 * settle})`, filter: `blur(${10 * (1 - settle)}px)`}}>
          <Maze st={st}>
            {lostO > 0 && <Steps p={LOST} u={lostU} st={st} f={f} o={lostO * 0.45} size={1.05} born={(k) => B.lost[0] + ((k + 0.5) / STEPS) / 0.96 * (B.lost[1] - B.lost[0])} />}
            {walkU > 0 && <WornPath p={ROUTE} st={st} to={walkU} strength={0.35} width={34} glow={0.3} seed={41} />}
            {routeU > 0 && (() => {
              const pts = ROUTE.samples.filter((q) => q.s <= routeU * ROUTE.length);
              const e = pointAt(ROUTE, routeU);
              const d = 'M' + [...pts, e].map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L');
              return <path d={d} fill="none" stroke={st.accent} strokeWidth={5} strokeDasharray="12 11" strokeLinecap="round" opacity={0.9 - 0.45 * walkU} />;
            })()}
            {walkU > 0 && <Steps p={ROUTE} u={walkU} st={st} f={f} size={1.15} born={(k) => B.walk6[0] + ((k + 0.5) / STEPS) * (B.walk6[1] - B.walk6[0])} />}
            {STOP_U.map((u, i) => {
              const t = prog(f, B.stops[i], 6);
              if (t <= 0) return null;
              const q = pointAt(ROUTE, u);
              return <g key={i} transform={`translate(${q.x} ${q.y}) scale(${pop(f, B.stops[i], 7, 1.3)})`}>
                <circle r={20} fill={st.accent} opacity={0.25} style={{filter: 'blur(6px)'}} />
                <circle r={7.5} fill={walkU >= u ? st.accent : '#f6e2a8'} />
              </g>;
            })}
          </Maze>
          {STOP_U.map((u, i) => {
            const q = pointAt(ROUTE, u);
            const done = walkU >= u;
            const right = q.x <= 360;
            return <Tag key={i} text={(done ? '✓ ' : '') + (stops[i] ?? '')} x={q.x + (right ? 130 : -130)} y={q.y} t={prog(f, B.stops[i], 6)} st={st} fs={19}
              color={done ? st.accent : st.text} border={done ? st.accent : undefined} />;
          })}
          {nightsO > 0 && <>
            <Label st={st} text="NIGHT" x={585} y={402} o={nightsO} size={16} />
            <div style={{position: 'absolute', left: 485, width: 200, top: 412, textAlign: 'center', opacity: nightsO, fontFamily: st.serifItalic, fontStyle: 'italic',
              fontWeight: 500, fontSize: 92, lineHeight: '96px', color: nights === 30 ? st.accent : st.text,
              transform: `scale(${nights === 30 ? pop(f, B.walk6[1], 8, 1.16) : 1})`}}>{nights}<span style={{fontSize: 40, opacity: 0.6}}>/30</span></div>
          </>}
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, #fffdf4, rgba(246,226,168,.8) 40%, transparent 80%)', opacity: flash}} />}

      {/* scene 5–6: back at the tree, the whole trail glowing */}
      {wide && (
        <AbsoluteFill style={{opacity: prog(f, B.wide, 6)}}>
          <Hill st={st} glow={1}>
            <Steps p={GROUND} u={1} st={st} persp f={f} />
          </Hill>
        </AbsoluteFill>
      )}
      {glow > 0 && <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 10%, #fff8e2 0%, #f2d58a 40%, rgba(232,191,104,0) 85%)', opacity: glow}} />}
      {wide && <Bubble text={bubbleText} x={360} y={560} s={bubbleS} st={st} squash={squash} w={330} fs={34} />}
      {wide && boxT > 0 && (
        <div style={{position: 'absolute', left: 120, top: 440, width: 480, height: 66, opacity: boxT, transform: `translateY(${(1 - boxT) * 14}px)`,
          borderRadius: 33, background: 'rgba(2,21,16,0.82)', border: '1.5px solid rgba(201,164,92,0.55)', display: 'flex', alignItems: 'center', padding: '0 10px 0 26px', boxSizing: 'border-box'}}>
          <span style={{flex: 1, fontFamily: st.serif, fontWeight: 600, fontSize: 26, color: typed && f < B.post ? st.text : '#5f8f7c', letterSpacing: '0.06em'}}>
            {f < B.post && typed ? typed : 'Add a comment…'}{f >= B.typing[0] && f < B.post && Math.floor(f / 8) % 2 === 0 ? <span style={{color: st.accent}}>|</span> : null}
          </span>
          <span style={{fontFamily: st.serif, fontWeight: 700, fontSize: 20, padding: '10px 18px', borderRadius: 22,
            background: mixColor('#0b3a2a', st.accent, ready * (1 - 0.5 * posted)), color: mixColor('#5f8f7c', '#021510', ready * (1 - 0.5 * posted)),
            boxShadow: f >= B.ready && f < B.post ? `0 0 ${10 + 8 * breathe}px rgba(232,191,104,${0.25 + 0.3 * breathe})` : 'none',
            transform: `scale(${f >= B.post ? pop(f, B.post, 6, 0.86) : 1 + 0.05 * breathe})`}}>Post</span>
        </div>
      )}
      {wide && posted > 0 && (
        <div style={{position: 'absolute', left: 132, top: 526, width: 456, display: 'flex', alignItems: 'center', gap: 14, opacity: posted, transform: `translateY(${(1 - posted) * -12}px)`}}>
          <div style={{width: 40, height: 40, borderRadius: 20, border: `2px solid ${st.accent}`, background: 'radial-gradient(circle at 50% 38%, #f6e2a8 0 22%, #0b3a2a 24%)'}} />
          <div style={{flex: 1}}>
            <div style={{fontFamily: st.mono, fontSize: 13, letterSpacing: '0.12em', color: '#9fc7b4'}}>you · now</div>
            <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 25, letterSpacing: '0.06em', color: st.text}}>{p.keyword}</div>
          </div>
          <svg width={30} height={28} viewBox="0 0 24 22" style={{transform: `scale(${f >= B.heart ? pop(f, B.heart, 8, 1.35) : 1})`}}>
            <path d="M12 21 C5 15 1 11.5 1 7 C1 3.6 3.6 1 7 1 C9.2 1 11 2.2 12 4 C13 2.2 14.8 1 17 1 C20.4 1 23 3.6 23 7 C23 11.5 19 15 12 21Z"
              fill={f >= B.heart ? st.accent : 'none'} stroke={f >= B.heart ? st.accent : '#5f8f7c'} strokeWidth={1.8} />
          </svg>
        </div>
      )}
      {wide && <Tag text={`${p.keyword} IN ${p.daysLeft} DAYS`} x={360} y={622} t={prog(f, B.chip, 7)} st={st} color={st.accent} fs={19} />}
      {wide && <Label st={st} text={p.brand} x={360} y={664} o={prog(f, B.brand, 10)} size={16} spacing="0.14em" />}

      {lines.map((t, i) => B.lines[i] && <Cap key={i} st={st} text={t} at={B.lines[i].at} out={B.lines[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
