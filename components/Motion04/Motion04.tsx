import React from 'react';
import {Host} from '../shared/Host';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../shared/fonts';
import {getLook, LookBackground} from '../shared/looks';
import {clamp, EASE, pop, prog} from '../shared/anim';
import {Motion04Props, motion04Meta} from './config';

const B = motion04Meta.beats;
const WALL_X = 262;

/** Neutral stand-in figure (side view, back on the wall). Deliberately NOT the reference character. */
const Figure: React.FC<{color: string; arm: number; slide: number; ink: string; shorts: string}> = ({color, arm, slide, ink, shorts}) => {
  const s = {fill: color, stroke: ink, strokeWidth: 4} as const;
  // arm angle: 0 = hanging down, 1 = raised along the wall
  const rot = interpolate(arm, [0, 1], [10, 178]);
  return (
    <g>
      <rect x={268} y={1180} width={120} height={46} rx={22} {...s} />
      <rect x={272} y={900} width={92} height={300} rx={40} {...s} />
      <rect x={266} y={790} width={112} height={150} rx={30} fill={shorts} stroke={ink} strokeWidth={4} />
      <rect x={266} y={560} width={128} height={260} rx={56} {...s} />
      <circle cx={322} cy={500} r={52} {...s} />
      <circle cx={344} cy={496} r={6} fill="#fff" /><circle cx={346} cy={497} r={3} fill={ink} />
      <g transform={`translate(296 600) rotate(${rot}) translate(0 ${-slide})`}>
        <rect x={-18} y={0} width={36} height={190} rx={18} {...s} />
      </g>
    </g>
  );
};

const LabelPill: React.FC<{text: string; color: string; t: number; font: string}> = ({text, color, t, font}) => (
  <div style={{position: 'absolute', right: 34, top: 1068, transform: `scale(${0.94 + 0.06 * t})`, transformOrigin: '70% 50%', opacity: t}}>
    <div style={{background: color, color: '#fff', fontFamily: font, fontWeight: 800, fontSize: 26, padding: '9px 18px', borderRadius: 8,
      boxShadow: '0 3px 0 rgba(0,0,0,.12)', whiteSpace: 'nowrap', letterSpacing: '0.01em'}}>{text}</div>
  </div>
);

export const Motion04: React.FC<Motion04Props> = (p) => {
  const f = useCurrentFrame();
  const L = getLook(p.look);
  const ref = L.id === 'reference';
  const phrases = p.phrases.split('\n').filter(Boolean);
  const labels = p.labels.split('\n').filter(Boolean);
  const labelColors = [p.green, p.blue, p.red];

  // Which phrase is in the bar
  let pi = 0;
  B.phraseStarts.forEach((s, i) => { if (f >= s && i < phrases.length) pi = i; });
  const pStart = B.phraseStarts[pi] ?? 0;
  // split into words, tracking *key word* spans (which may cover several words)
  let inKey = false;
  const words = (phrases[pi] ?? '').split(/\s+/).map((raw) => {
    const open = raw.startsWith('*'), close = raw.replace(/[,.:;!?]+$/, '').endsWith('*');
    const key = inKey || open;
    if (open) inKey = true;
    if (close) inKey = false;
    return {w: raw.replace(/\*/g, ''), key};
  });
  const phraseIn = prog(f, pStart, 4);

  // Calendar
  const calIn = interpolate(f, [B.calendar, B.calendar + 5, B.calendar + 8], [0, 1.08, 1], {...clamp, easing: EASE.out});
  let day = 0;
  B.days.forEach((d, i) => { if (f >= d) day = i + 1; });
  const tick = day ? 1 + 0.25 * (1 - prog(f, B.days[day - 1], 6)) : 1;

  // Label pill: newest one whose beat has passed; previous cuts out 2f before the next
  let li = -1;
  B.labelAt.forEach((a, i) => { if (f >= a - 2 && i < labels.length) li = i; });
  const labelT = li >= 0 ? prog(f, B.labelAt[li], 5) : 0;

  const slide = f >= B.slide ? (1 - Math.cos(((f - B.slide) / 22) * Math.PI * 2)) * 34 : 0;
  const arrow = prog(f, B.slide, 6);

  return (
    <AbsoluteFill style={{background: p.bg}}>
      {!ref && <LookBackground look={L} ambient={0.6} moon={{x: 652, y: 862}} />}
      {/* set: wall + floor (reference only; Athar looks show the host facing camera instead) */}
      {ref && <>
      <div style={{position: 'absolute', left: 0, top: 0, width: WALL_X, bottom: 0, background: p.wall, opacity: ref ? 1 : 0.92}} />
      <div style={{position: 'absolute', left: WALL_X - 22, top: 0, width: 22, bottom: 0, background: ref ? 'rgba(255,255,255,.18)' : 'rgba(255,255,255,.06)'}} />
      <div style={{position: 'absolute', left: WALL_X, top: 0, width: 3, bottom: 0, background: ref ? '#82b99a' : p.keyword, opacity: ref ? 1 : 0.5}} />
      </>}
      {ref && <div style={{position: 'absolute', left: 0, right: 0, top: 1236, bottom: 0, background: '#9ccbb0', borderTop: '6px solid #689f83'}} />}

      <svg width={720} height={1280} style={{position: 'absolute'}}>
        {ref && <>
        <Figure color={p.figure} arm={1} slide={slide} ink={L.ink} shorts={ref ? '#2a46b8' : p.green} />
        {/* dashed contact line along the back */}
        <line x1={WALL_X} x2={WALL_X} y1={470} y2={470 + 400 * prog(f, B.markers[0], 16, EASE.inOut)} stroke={p.green} strokeWidth={4} strokeDasharray="10 9" />
        {[513, 653, 828].map((y, i) => {
          const s = pop(f, B.markers[i], 8, 1.3);
          return (
            <g key={i} transform={`translate(${WALL_X} ${y}) scale(${s})`}>
              <circle r={32} fill={p.green} opacity={0.22} />
              <circle r={11} fill="#fff" stroke={ref ? '#2eca67' : p.green} strokeWidth={4} />
            </g>
          );
        })}
        </>}
        {/* up/down arrow during the slide */}
        <g opacity={arrow} transform={`translate(${ref ? 286 : 412} ${(ref ? 470 : 640) - slide})`}>
          <line x1={0} y1={-60} x2={0} y2={60} stroke={p.red} strokeWidth={8} strokeLinecap="round" />
          <path d="M-16 -46 L0 -70 L16 -46 Z M-16 46 L0 70 L16 46 Z" fill={p.red} />
        </g>
      </svg>

      {!ref && <Host pose="arms-up" x={222} bottom={1230} h={820} />}

      {/* calendar card */}
      <div style={{position: 'absolute', left: 448, top: 318, width: 170, height: 170, opacity: Math.min(1, calIn * 1.5),
        transform: `scale(${0.55 + 0.45 * calIn}) rotate(${interpolate(calIn, [0, 1], [-10, -3])}deg)`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', inset: 0, background: '#fdfbfc', border: `3px solid ${ref ? '#2a2a2a' : L.ink}`, borderRadius: 14, overflow: 'hidden', boxShadow: '4px 6px 0 rgba(0,0,0,.12)'}}>
          <div style={{height: 46, background: p.calHeader, color: '#fff', fontFamily: ref ? FONT.heavy : L.mono, fontWeight: 800, fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{p.calendarTitle}</div>
          <div style={{textAlign: 'center', fontFamily: ref ? FONT.heavy : L.sans, fontWeight: 900, fontSize: 76, lineHeight: '84px', color: ref ? '#1d1d1d' : L.ink, transform: `scale(${tick})`}}>{day || ''}</div>
          <div style={{textAlign: 'center', fontFamily: FONT.heavy, fontWeight: 800, fontSize: 17, color: '#4a4a4a', marginTop: -6}}>DAY</div>
        </div>
        {[42, 118].map((x) => <div key={x} style={{position: 'absolute', left: x, top: -10, width: 12, height: 26, borderRadius: 6, background: ref ? '#2a2a2a' : L.ink}} />)}
      </div>

      {/* week pill */}
      <div style={{position: 'absolute', left: 460, top: 508, transform: `scale(${pop(f, B.weekPill, 8, 1.15)})`}}>
        <div style={{background: p.orange, color: '#fff', border: '4px solid #fff', borderRadius: 30, padding: '6px 36px', fontFamily: ref ? FONT.heavy : L.sans,
          fontWeight: 800, fontSize: 28, boxShadow: '0 4px 10px rgba(0,0,0,.12)'}}>{p.week}</div>
      </div>

      {li >= 0 && <LabelPill key={li} text={labels[li]} color={labelColors[li % 3]} t={labelT} font={ref ? FONT.heavy : L.sans} />}

      {/* karaoke caption (drawn last: always on top) */}
      {L.captions !== 'plain' && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 178, height: 110,
          background: L.captions === 'bar'
            ? 'linear-gradient(180deg, rgba(70,100,88,0) 0%, rgba(70,100,88,.62) 18%, rgba(70,100,88,.62) 82%, rgba(70,100,88,0) 100%)'
            : `radial-gradient(ellipse 70% 60% at 50% 50%, ${L.id === 'athar-night' ? 'rgba(2,18,13,.6)' : 'rgba(5,8,26,.55)'}, transparent 75%)`}} />
      )}
      <div style={{position: 'absolute', left: 20, right: 20, top: 207, textAlign: 'center', fontFamily: ref ? FONT.heavy : L.sans, fontWeight: 800, fontSize: 40,
        lineHeight: '52px', opacity: phraseIn, whiteSpace: 'nowrap'}}>
        {words.map(({w, key}, i) => {
          const lit = prog(f, pStart + 4 + i * B.wordGap, 2);
          const base = L.dark ? '243,246,245' : '38,32,25';
          const keyRgb = key ? p.keyword : null;
          return (
            <span key={i} style={{
              color: keyRgb && lit > 0.5 ? keyRgb : `rgba(${base},${0.3 + 0.7 * lit})`,
              fontFamily: key && !ref ? L.accent : undefined,
              fontStyle: key && !ref && L.accentItalic ? 'italic' : 'normal',
              fontSize: key && !ref ? 40 * L.accentScale * 0.95 : undefined,
              textShadow: L.dark && lit > 0.5 ? '0 2px 6px rgba(0,0,0,.18)' : 'none', marginRight: 11}}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};
