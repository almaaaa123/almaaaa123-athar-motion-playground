import React from 'react';
import {AbsoluteFill, Audio, interpolate, useCurrentFrame} from 'remotion';
import {clamp, EASE, mixColor, pop, prog, rand} from '../shared/anim';
import {Fireflies, StarField, Tree} from '../shared/looks';
import {Cap, Field, makePath, PathData, pointAt, Stage, stageFor, Tag, WornPath} from '../shared/paths';
import {CURVES, ease, Grain, GuideGlow, MaskReveal, NightSky, pullback, Wipe} from '../shared/reelSkill';
import {Habit01Props} from './config';
import {VO_LINES, VO_SENT} from './vo';
import voiceOver from './habit01-vo.mp3';

const S = (i: number) => VO_SENT[i].s; // sentence i starts (frame)
const E = (i: number) => VO_SENT[i].e; // sentence i ends
const W = (i: number, k: number) => VO_LINES[i].at[Math.min(k, VO_LINES[i].at.length - 1)]; // word k of sentence i

// ---------- shared drawing ----------
const GOLD_LIGHT = '#f6e2a8';
/** A tracker circle: outline, then gold fill `t` (0..1). `half` fills only the left half. */
const Circle: React.FC<{x: number; y: number; r: number; t: number; st: Stage; half?: boolean; o?: number; ring?: string; dashed?: boolean; id: string}> = ({x, y, r, t, st, half, o = 1, ring = '#2f6b55', dashed, id}) => (
  <g opacity={o}>
    {t > 0 && <circle cx={x} cy={y} r={r * 1.7} fill={st.accent} opacity={0.18 * t} style={{filter: 'blur(8px)'}} />}
    <circle cx={x} cy={y} r={r} fill="rgba(2,21,16,0.6)" stroke={t > 0.5 ? st.accent : ring} strokeWidth={2.5} strokeDasharray={dashed ? '5 6' : undefined} />
    {t > 0 && (half ? (
      <>
        <defs><clipPath id={`hc${id}`}><rect x={x - r} y={y - r} width={r} height={2 * r} /></clipPath></defs>
        <circle cx={x} cy={y} r={(r - 4) * t} fill={st.accent} clipPath={`url(#hc${id})`} />
      </>
    ) : <circle cx={x} cy={y} r={(r - 4) * t} fill={st.accent} />)}
  </g>
);
const Lbl: React.FC<{st: Stage; text: string; x: number; y: number; o?: number; color?: string; size?: number}> = ({st, text, x, y, o = 1, color = '#9fc7b4', size = 15}) => (
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: o, fontFamily: st.mono, fontWeight: 700, fontSize: size,
    letterSpacing: '0.28em', color, whiteSpace: 'nowrap'}}>{text}</div>
);
/** One glowing footprint (sole + toes), pointing along `a`. */
const Foot: React.FC<{x: number; y: number; a: number; s: number; o: number; st: Stage; side: number}> = ({x, y, a, s, o, st, side}) => {
  if (o <= 0) return null;
  const px = x + Math.cos(a + Math.PI / 2) * 9 * s * side, py = y + Math.sin(a + Math.PI / 2) * 9 * s * side;
  return (
    <g transform={`translate(${px} ${py}) rotate(${(a * 180) / Math.PI}) scale(${s})`} opacity={o}>
      <ellipse rx={16} ry={11} fill={st.glow} opacity={0.3} style={{filter: 'blur(5px)'}} />
      <ellipse cx={-2} rx={8.5} ry={4.6} fill={GOLD_LIGHT} />
      <ellipse cx={8.5} cy={0} rx={3.2} ry={3.8} fill={GOLD_LIGHT} />
    </g>
  );
};
const Steps: React.FC<{p: PathData; from: number; to: number; u: number; st: Stage; o: number; n?: number}> = ({p, from, to, u, st, o, n = 18}) => (
  <g>{Array.from({length: n}, (_, i) => {
    const ui = (i + 0.5) / n;
    if (ui > u) return null;
    const q = pointAt(p, ui);
    return <Foot key={i} x={q.x} y={q.y} a={q.a} s={1.1} o={o * interpolate(ui, [u - 0.25, u], [0.55, 1], clamp)} st={st} side={i % 2 ? 1 : -1} />;
  })}</g>
);
// the grass path (top view): bottom → top, gently winding
const PATH = makePath([{x: 380, y: 1330}, {x: 320, y: 1120}, {x: 420, y: 900}, {x: 300, y: 660}, {x: 400, y: 420}, {x: 350, y: 180}, {x: 370, y: -60}]);

/** The Ramadan reel's night hill + tree with the gold crescent (drawn here so a camera move can scale it). */
const MOON = {x: 628, y: 148, r: 20};
const HillNight: React.FC<{st: Stage; glow: number}> = ({st, glow}) => (
  <AbsoluteFill>
    <NightSky />
    <StarField n={70} color="#eafff4" maxY={900} />
    <svg width={720} height={1280} style={{position: 'absolute', overflow: 'visible'}}>
      <defs>
        <mask id="h1moon"><rect x={-2000} y={-2000} width={5000} height={5000} fill="black" /><circle cx={MOON.x} cy={MOON.y} r={MOON.r} fill="white" />
          <circle cx={MOON.x + MOON.r * 0.42} cy={MOON.y - MOON.r * 0.3} r={MOON.r * 0.86} fill="black" /></mask>
        <radialGradient id="h1mg"><stop offset="0" stopColor={st.accent} stopOpacity={0.35} /><stop offset="1" stopColor={st.accent} stopOpacity={0} /></radialGradient>
      </defs>
      <circle cx={MOON.x} cy={MOON.y} r={MOON.r * 2.6} fill="url(#h1mg)" />
      <rect x={MOON.x - 40} y={MOON.y - 40} width={80} height={80} fill={st.accent} mask="url(#h1moon)" />
      <ellipse cx={360} cy={860} rx={190 * (0.8 + 0.3 * glow)} ry={170 * (0.8 + 0.3 * glow)} fill="#bfffe0" opacity={0.07 + 0.09 * glow} style={{filter: 'blur(30px)'}} />
      <path d="M0 1050 C140 1018 250 1000 360 1000 C470 1000 580 1018 720 1050 L720 1280 L0 1280Z" fill="#020f0b" />
      <ellipse cx={360} cy={1090} rx={260} ry={70} fill="#0d3a2b" opacity={0.55} style={{filter: 'blur(24px)'}} />
      <Tree x={360} y={1004} h={330} color="#f4fff9" glow={0.6 + 0.4 * glow} />
    </svg>
    <Fireflies n={12} color="#f2c66b" top={420} bottom={1120} />
  </AbsoluteFill>
);

export const Habit01: React.FC<Habit01Props> = (p) => {
  const f = useCurrentFrame();
  const st = stageFor('athar-night', p.accent);
  const gold = st.accent;
  const lines = p.lines.split('\n');
  const habits = p.habits.split(',').map((x) => x.trim());
  const doses = p.doses.split(',').map((x) => x.trim());
  const N = VO_SENT.length;

  // ---------- scene windows ----------
  const inS = (a: number, b: number) => f >= a && f < b;
  const WIPE = [E(13) + 1, S(14) + 12]; // light sweep from the grid into the grass

  // ---------- scene 1: ten habits, gone by Thursday; not lazy; the sealed rule ----------
  const s1 = f < S(6);
  const dayFlip = f >= W(1, 1);
  const habitIn = (k: number) => S(0) + Math.round((k * (E(0) - S(0) - 6)) / 10);
  const habitOut = (k: number) => W(1, 2) + Math.round((((k * 7) % 10) * (E(1) - W(1, 2) - 4)) / 10);
  const sealT = prog(f, W(4, 7), 10) * (1 - prog(f, S(6) - 6, 6));

  // ---------- scene 2: one ----------
  const oneT = inS(S(6), S(8) + 8) ? pop(f, S(6), 10, 1.15) * (1 - prog(f, S(8), 8)) : 0;
  const onePulse = f >= S(7) ? pop(f, S(7), 10, 1.12) : 1;
  const dosesOn = inS(S(8), S(11));
  const doseY = [540, 660, 780];
  const activeDose = f >= S(10) ? 2 : f >= S(9) ? 1 : 0;
  const glowY = doseY[0] + (doseY[1] - doseY[0]) * ease(f, S(9) - 6, 10, CURVES.inOut) + (doseY[2] - doseY[1]) * ease(f, S(10) - 6, 10, CURVES.inOut);

  // ---------- scene 3: 30 circles ----------
  const gridOn = inS(S(11), WIPE[1]);
  const filled = interpolate(f, [S(11) + 6, S(12), E(13)], [0, 6, 30], {...clamp, easing: EASE.inOut});

  // ---------- scene 4: the path through grass ----------
  const fieldOn = f >= WIPE[0] && f < S(17);
  const once = interpolate(f, [S(15), W(15, 3)], [0, 1], clamp);
  const onceO = 1 - prog(f, W(15, 3) + 4, E(15) - W(15, 3) - 2, EASE.inOut);
  const worn = interpolate(f, [S(16), W(16, 6)], [0, 1], {...clamp, easing: EASE.inOut});
  const pass = (k: number) => interpolate(f, [S(16) + k * 12, S(16) + k * 12 + 26], [0, 1], clamp);
  const fieldZoom = 1.06 - 0.06 * ease(f, WIPE[0], S(17) - WIPE[0], CURVES.inOut);

  // ---------- scene 5: the study ----------
  const studyOn = inS(S(17), S(20));
  const ROW = Array.from({length: 9}, (_, i) => ({x: 100 + i * 65, y: 660}));
  const MISS = 4;
  const rowFill = (i: number) => {
    if (i === MISS) return 0;
    if (i < MISS) return prog(f, S(17) + 10 + i * 12, 8);
    if (i === MISS + 1) return prog(f, S(19), 8);
    return prog(f, S(19) + 10 + (i - MISS - 2) * 8, 8);
  };

  // ---------- scene 6: the rule ----------
  const ruleOn = inS(S(20), S(23));
  const sealBack = prog(f, S(20), 10) * (1 - prog(f, S(21), 8));

  // ---------- scene 7: half a circle ----------
  const halfOn = inS(S(23), S(25));
  const halfT = prog(f, W(23, 10), 14, EASE.inOut);

  // ---------- scene 8–9: match cut to the moon, pullback to the tree, CTA ----------
  const hillOn = f >= S(25);
  // the half circle (360, 640, r 150) cuts to the crescent at the same place and size, then the camera pulls back
  const k = 1 - (pullback(f, S(25) + 2, 46, 7.5) - 1) / 6.5; // 0 at the cut → 1 when the whole hill is seen
  const sc = 7.5 + (1 - 7.5) * Math.min(1, Math.max(0, k));
  const qx = 360 + (MOON.x - 360) * k, qy = 640 + (MOON.y - 640) * k;
  const camT = `translate(${qx - sc * MOON.x}px, ${qy - sc * MOON.y}px) scale(${sc})`;
  const weekOn = inS(S(26), S(27) + 6);
  const WEEK = ['full', 'full', 'half', 'full', 'half', 'full', 'full'];
  const brandO = prog(f, W(25, 2), 10) * (1 - prog(f, S(27) - 4, 8));
  // CTA
  const typing = [W(27, 0) + 10, W(27, 4)];
  const typed = p.keyword.slice(0, Math.round(interpolate(f, typing, [0, p.keyword.length], clamp)));
  const boxT = prog(f, W(27, 0) + 2, 8);
  const readyAt = W(27, 4);
  const ready = prog(f, readyAt, 8);
  const post = W(28, 4); // "one word"
  const breathe = f >= readyAt && f < post ? 0.5 + 0.5 * Math.sin((f - readyAt) / 4.5) : 0;
  const posted = prog(f, post + 6, 8);
  const day1 = prog(f, post + 14, 12, EASE.inOut);

  return (
    <AbsoluteFill style={{background: '#021510'}}>
      <Audio src={voiceOver} />
      {!hillOn && !fieldOn && <NightSky />}

      {/* scene 1 */}
      {s1 && <>
        <Lbl st={st} text={dayFlip ? 'THURSDAY' : 'MONDAY'} x={360} y={410} size={20} color={dayFlip ? gold : '#9fc7b4'}
          o={prog(f, S(0), 6) * (1 - prog(f, S(2) - 4, 6)) * (dayFlip ? pop(f, W(1, 1), 8, 1.1) : 1)} />
        {f < S(2) && habits.slice(0, 10).map((h, i) => {
          const t = prog(f, habitIn(i), 7);
          const out = prog(f, habitOut(i), 8, EASE.in);
          if (t <= 0 || out >= 1) return null;
          const col = i % 2, row = Math.floor(i / 2);
          return <div key={i} style={{position: 'absolute', left: 0, top: (1 - prog(f, habitIn(i), 8, EASE.out)) * -30 + out * 18, width: 720, height: 1280, opacity: 1 - out}}>
            <Tag text={h} x={col ? 500 : 220} y={480 + row * 66} t={t} st={st} fs={19} color={i % 3 === 0 ? gold : st.text} />
          </div>;
        })}
        {inS(W(2, 4), S(3)) && <Tag text="LAZY" x={360} y={640} t={prog(f, W(2, 4), 7)} st={st} fs={30} strike={prog(f, W(2, 4) + 8, 8)} />}
        {inS(S(3), S(4)) && <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', opacity: prog(f, S(3), 8) * (1 - prog(f, S(4) - 6, 6)),
          fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 220, lineHeight: '240px', color: '#6f9c88'}}>10</div>}
        {sealT > 0 && <div style={{position: 'absolute', left: 140, width: 440, top: 560, height: 150, opacity: sealT, transform: `scale(${0.94 + 0.06 * sealT})`,
          borderRadius: 24, border: `1.5px solid ${gold}`, background: 'rgba(2,21,16,0.85)', boxShadow: `0 0 30px rgba(232,191,104,0.18)`}}>
          <Lbl st={st} text="THE RULE" x={220} y={34} color={gold} size={15} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 48, color: gold, filter: 'blur(9px)'}}>{p.rule}</div>
        </div>}
        {inS(W(5, 2), S(6)) && <Tag text="DISCIPLINE" x={360} y={790} t={prog(f, W(5, 2), 7)} st={st} fs={24} strike={prog(f, W(5, 2) + 10, 8)} />}
      </>}

      {/* scene 2: one, then three small doses */}
      {oneT > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', transform: `scale(${oneT * onePulse})`,
        fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 260, lineHeight: '280px', color: gold, textShadow: '0 0 40px rgba(232,191,104,0.45)'}}>1</div>}
      {dosesOn && <>
        {doses.slice(0, 3).map((d, i) => f >= S(8 + i) && (
          <Tag key={i} text={d} x={360} y={doseY[i]} t={prog(f, S(8 + i), 7)} st={st} fs={22} color={i === activeDose ? gold : st.text} border={i === activeDose ? gold : undefined} />
        ))}
        <GuideGlow x={360} y={glowY} r={150} o={prog(f, S(8), 10) * (1 - prog(f, S(11) - 6, 6))} />
      </>}

      {/* scene 3: 30 circles fill, one a day */}
      {gridOn && <AbsoluteFill style={{opacity: prog(f, S(11), 8)}}>
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          {Array.from({length: 30}, (_, i) => {
            const x = 160 + (i % 6) * 80, y = 470 + Math.floor(i / 6) * 80;
            const t = Math.min(1, Math.max(0, filled - i));
            return <g key={i} transform={`translate(${x} ${y}) scale(${t > 0 && t < 1 ? 1 + 0.25 * Math.sin(Math.PI * t) : 1}) translate(${-x} ${-y})`}>
              <Circle id={`g${i}`} x={x} y={y} r={27} t={t} st={st} />
            </g>;
          })}
        </svg>
        <Lbl st={st} text={`DAY ${Math.max(1, Math.ceil(filled))}`} x={360} y={890} color={gold} size={18} />
      </AbsoluteFill>}

      {/* scene 4: the path through grass (a sweep of light carries us in) */}
      <Wipe t={ease(f, WIPE[0], WIPE[1] - WIPE[0], CURVES.inOut) * (f < S(17) ? 1 : 0)} dir="up">
        <AbsoluteFill style={{transform: `scale(${fieldZoom})`}}>
          <Field st={st} seed={12}>
            {worn > 0 && <WornPath p={PATH} st={st} to={1} strength={0.85 * worn} width={40} glow={0.35 * worn} seed={21} />}
            {once > 0 && onceO > 0 && <Steps p={PATH} from={S(15)} to={W(15, 3)} u={once} st={st} o={onceO * 0.9} />}
            {[0, 1, 2].map((k2) => pass(k2) > 0 && pass(k2) < 1 && <Steps key={k2} p={PATH} from={0} to={0} u={pass(k2)} st={st} o={0.55 * (1 - pass(k2) * 0.6)} />)}
          </Field>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, #021510 0%, rgba(2,21,16,0.85) 14%, rgba(2,21,16,0.2) 30%, transparent 40%, transparent 85%, rgba(2,21,16,0.7) 100%)'}} />
        </AbsoluteFill>
      </Wipe>

      {/* scene 5: the study */}
      {studyOn && <AbsoluteFill style={{opacity: prog(f, S(17), 8)}}>
        <Tag text="96 PEOPLE" x={230} y={480} t={prog(f, W(17, 3), 7)} st={st} fs={20} color={gold} />
        <Tag text="12 WEEKS" x={490} y={480} t={prog(f, W(17, 10), 7)} st={st} fs={20} color={gold} />
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          {ROW.map((c, i) => <Circle key={i} id={`r${i}`} x={c.x} y={c.y} r={24} t={rowFill(i)} st={st} dashed={i === MISS}
            ring={i === MISS && f >= S(18) ? '#9fc7b4' : '#2f6b55'} />)}
        </svg>
        {f >= S(18) && <GuideGlow x={ROW[MISS].x} y={ROW[MISS].y} r={90} o={prog(f, S(18), 8) * (1 - prog(f, S(19), 8))} color="rgba(160,215,190,0.22)" dim={0.25} />}
        {f >= S(19) && <GuideGlow x={ROW[MISS + 1].x} y={ROW[MISS + 1].y} r={110} o={prog(f, S(19), 8)} dim={0.3} />}
        <Lbl st={st} text="MISSED" x={ROW[MISS].x} y={725} o={prog(f, S(18), 8)} size={13} />
        <Lbl st={st} text="BACK" x={ROW[MISS + 1].x} y={725} o={prog(f, S(19), 8)} color={gold} size={13} />
        <div style={{position: 'absolute', left: 60, right: 60, top: 1000, textAlign: 'center', opacity: prog(f, S(17) + 6, 10), fontFamily: st.serif, fontSize: 17, lineHeight: '24px', color: '#9fc7b4'}}>
          {p.source}<br /><span style={{opacity: 0.75}}>Educational, not medical advice.</span>
        </div>
      </AbsoluteFill>}

      {/* scene 6: the rule, revealed */}
      {ruleOn && <>
        {sealBack > 0 && <div style={{position: 'absolute', left: 140, width: 440, top: 560, height: 150, opacity: sealBack, borderRadius: 24, border: `1.5px solid ${gold}`,
          background: 'rgba(2,21,16,0.85)'}}>
          <Lbl st={st} text="THE RULE" x={220} y={34} color={gold} size={15} />
          <div style={{position: 'absolute', left: 0, right: 0, top: 58, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 48, color: gold, filter: 'blur(9px)'}}>{p.rule}</div>
        </div>}
        <MaskReveal f={f} start={S(21)} y={620} height={90}>
          <span style={{fontFamily: st.serif, fontWeight: 600, fontSize: 56, color: st.text}}>Show up small.</span>
        </MaskReveal>
        <MaskReveal f={f} start={W(22, 1)} y={740} height={100} line={gold} lineW={420}>
          <span style={{fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 500, fontSize: 76, color: gold, textShadow: '0 0 30px rgba(232,191,104,0.35)'}}>{p.rule}</span>
        </MaskReveal>
      </>}

      {/* scene 7: half a circle is still a circle */}
      {halfOn && <AbsoluteFill style={{opacity: prog(f, S(23), 8)}}>
        <Tag text="HARD DAY" x={220} y={880} t={prog(f, W(23, 2), 7)} st={st} fs={19} />
        <Tag text="PERIOD DAY" x={500} y={880} t={prog(f, W(23, 6), 7)} st={st} fs={19} />
        <svg width={720} height={1280} style={{position: 'absolute'}}>
          <g transform={`translate(360 640) scale(${f >= S(24) ? pop(f, S(24), 10, 1.08) : 1}) translate(-360 -640)`}>
            <Circle id="big" x={360} y={640} r={150} t={halfT} st={st} half />
          </g>
        </svg>
        <Lbl st={st} text="STILL COUNTS" x={360} y={830} o={prog(f, W(24, 4), 8)} color={gold} size={16} />
      </AbsoluteFill>}

      {/* scene 8–9: the half circle becomes the crescent; pull back to the tree; the CTA */}
      {hillOn && <>
        <AbsoluteFill style={{transform: camT, transformOrigin: '0 0'}}><HillNight st={st} glow={0.6 + 0.4 * prog(f, W(25, 2), 20)} /></AbsoluteFill>
        <Lbl st={st} text={p.brand} x={360} y={430} o={brandO} size={16} color="#cfe6da" />
        {weekOn && <svg width={720} height={1280} style={{position: 'absolute', opacity: 1 - prog(f, S(27), 6)}}>
          {WEEK.map((w, i) => <Circle key={i} id={`w${i}`} x={180 + i * 60} y={540} r={18} t={prog(f, S(26) + i * 7, 8)} st={st} half={w === 'half'} />)}
        </svg>}
        {boxT > 0 && (
          <div style={{position: 'absolute', left: 120, top: 440, width: 480, height: 66, opacity: boxT, transform: `translateY(${(1 - boxT) * 14}px)`,
            borderRadius: 33, background: 'rgba(2,21,16,0.82)', border: '1.5px solid rgba(201,164,92,0.55)', display: 'flex', alignItems: 'center', padding: '0 10px 0 26px', boxSizing: 'border-box'}}>
            <span style={{flex: 1, fontFamily: st.serif, fontWeight: 600, fontSize: 26, color: typed && f < post ? st.text : '#5f8f7c', letterSpacing: '0.06em'}}>
              {f < post && typed ? typed : 'Add a comment…'}{f >= typing[0] && f < post && Math.floor(f / 8) % 2 === 0 ? <span style={{color: gold}}>|</span> : null}
            </span>
            <span style={{fontFamily: st.serif, fontWeight: 700, fontSize: 20, padding: '10px 18px', borderRadius: 22,
              background: mixColor('#0b3a2a', gold, ready * (1 - 0.5 * posted)), color: mixColor('#5f8f7c', '#021510', ready * (1 - 0.5 * posted)),
              boxShadow: f >= readyAt && f < post ? `0 0 ${10 + 8 * breathe}px rgba(232,191,104,${0.25 + 0.3 * breathe})` : 'none',
              transform: `scale(${f >= post ? pop(f, post, 6, 0.86) : 1 + 0.05 * breathe})`}}>Post</span>
          </div>
        )}
        {posted > 0 && (
          <div style={{position: 'absolute', left: 132, top: 526, width: 456, display: 'flex', alignItems: 'center', gap: 14, opacity: posted, transform: `translateY(${(1 - posted) * -12}px)`}}>
            <div style={{width: 40, height: 40, borderRadius: 20, border: `2px solid ${gold}`, background: 'radial-gradient(circle at 50% 38%, #f6e2a8 0 22%, #0b3a2a 24%)'}} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: st.mono, fontSize: 13, letterSpacing: '0.12em', color: '#9fc7b4'}}>you · now</div>
              <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 25, letterSpacing: '0.06em', color: st.text}}>{p.keyword}</div>
            </div>
          </div>
        )}
        {f >= post + 10 && <svg width={720} height={1280} style={{position: 'absolute'}}>
          <Circle id="day1" x={360} y={618} r={30} t={day1} st={st} o={prog(f, post + 10, 8)} />
        </svg>}
        <Lbl st={st} text="DAY 1" x={361} y={618} o={prog(f, post + 20, 8)} color="#021510" size={12} />
      </>}

      <Grain f={f} opacity={0.05} />
      {lines.map((t, i) => i < N && <Cap key={i} st={st} text={t} at={VO_LINES[i].at} out={VO_LINES[i].out} y={232} />)}
    </AbsoluteFill>
  );
};
