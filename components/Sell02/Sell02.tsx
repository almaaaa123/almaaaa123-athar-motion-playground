import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {EASE, pop, prog} from '../shared/anim';

/** pop that rests at 1 before it starts */
const bump = (f: number, start: number, dur = 8, peak = 1.18) => (f < start ? 1 : pop(f, start, dur, peak));
import {getLook, LookBackground} from '../shared/looks';
import {stageFor, Stage} from '../shared/paths';
import {Grain} from '../shared/reelSkill';
import {Sell02Props} from './config';
import {EV, START, TOTAL} from './timeline';
import sfx from './sell02-sfx.mp3';

type SceneId = keyof typeof START;
const ORDER = Object.keys(START) as SceneId[];
const END = (s: SceneId) => {
  const i = ORDER.indexOf(s);
  return i + 1 < ORDER.length ? START[ORDER[i + 1]] : TOTAL;
};
const GOLD = '#e8bf68', CREAM = '#f5f1e8', SOFT = '#9fc7b4', DEEP = '#021510', LINE = 'rgba(159,199,180,0.28)';

/* ---------------- text ---------------- */
/** One card of on-screen text: lines split by '/', *gold* words; words rise in one by one, the card leaves at `out`. */
const Card: React.FC<{st: Stage; text: string; at: number[]; out: number; y?: number; size?: number}> = ({st, text, at, out, y = 168, size = 50}) => {
  const f = useCurrentFrame();
  if (f < at[0] - 1 || f > out + 1) return null;
  const leave = 1 - prog(f, out - 7, 7);
  let k = 0;
  return (
    <div style={{position: 'absolute', left: 36, right: 36, top: y, textAlign: 'center', opacity: leave, fontFamily: st.serif, fontWeight: 600,
      fontSize: size, lineHeight: 1.22, letterSpacing: '-0.01em', color: CREAM, textShadow: '0 3px 18px rgba(0,0,0,0.55)'}}>
      {text.split('/').map((line, li) => {
        const base = at[Math.min(li, at.length - 1)] + (li >= at.length ? li * 6 : 0);
        return <div key={li}>{line.trim().split(' ').map((w, wi) => {
          const gold = w.includes('*');
          const s = base + wi * 2; k++;
          const t = prog(f, s, 7, EASE.out);
          return <span key={wi} style={{display: 'inline-block', marginRight: '0.26em', opacity: t, transform: `translateY(${(1 - t) * 18}px)`,
            color: gold ? GOLD : CREAM, fontWeight: gold ? 700 : 600}}>{w.replace(/\*/g, '')}</span>;
        })}</div>;
      })}
    </div>
  );
};

const Pill: React.FC<{st: Stage; text: string; x: number; y: number; o: number; filled?: boolean; size?: number; color?: string}> = ({st, text, x, y, o, filled, size = 17, color = GOLD}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.85 + 0.15 * Math.min(1, o)})`, opacity: Math.min(1, o),
    padding: '9px 20px', borderRadius: 30, border: `2px solid ${color}`, background: filled ? color : 'rgba(2,21,16,0.78)', whiteSpace: 'nowrap',
    fontFamily: st.mono, fontWeight: 700, fontSize: size, letterSpacing: '0.16em', color: filled ? '#1a1306' : color}}>{text}</div>;

const Source: React.FC<{st: Stage; text: string; o: number}> = ({st, text, o}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: 215, right: 30, top: 1030, textAlign: 'center', opacity: o, fontFamily: st.serif, fontSize: 16, lineHeight: '23px', color: SOFT}}>{text}</div>;

const Num: React.FC<{st: Stage; v: string; x?: number; y: number; size: number; color?: string; o?: number; s?: number; label?: string}> = ({st, v, x = 360, y, size, color = GOLD, o = 1, s = 1, label}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s})`, opacity: o, textAlign: 'center'}}>
    <div style={{fontFamily: st.serif, fontWeight: 800, fontSize: size, lineHeight: 1, letterSpacing: '-0.03em', color, textShadow: '0 6px 30px rgba(0,0,0,0.5)'}}>{v}</div>
    {label && <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: size * 0.17, letterSpacing: '0.3em', color: SOFT, marginTop: size * 0.08}}>{label}</div>}
  </div>;

/* ---------------- shapes ---------------- */
const Cres: React.FC<{id: string; x: number; y: number; r: number; o?: number; color?: string; glow?: number}> = ({id, x, y, r, o = 1, color = GOLD, glow = 1}) => (
  <g opacity={o}>
    <defs>
      <mask id={`m${id}`}><rect x={x - r * 2} y={y - r * 2} width={r * 4} height={r * 4} fill="black" /><circle cx={x} cy={y} r={r} fill="white" /><circle cx={x + r * 0.45} cy={y - r * 0.28} r={r * 0.86} fill="black" /></mask>
      <radialGradient id={`g${id}`}><stop offset="0" stopColor={color} stopOpacity={0.4 * glow} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r * 2.8} fill={`url(#g${id})`} />
    <rect x={x - r * 2} y={y - r * 2} width={r * 4} height={r * 4} fill={color} mask={`url(#m${id})`} />
  </g>
);

const polar = (cx: number, cy: number, r: number, deg: number) => ({x: cx + r * Math.cos((deg * Math.PI) / 180), y: cy + r * Math.sin((deg * Math.PI) / 180)});
const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
  const p0 = polar(cx, cy, r, a0), p1 = polar(cx, cy, r, a1);
  return `M${p0.x} ${p0.y} A${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} ${a1 > a0 ? 1 : 0} ${p1.x} ${p1.y}`;
};
const wedge = (cx: number, cy: number, r: number, a0: number, a1: number) => `M${cx} ${cy} L${polar(cx, cy, r, a0).x} ${polar(cx, cy, r, a0).y} ${arc(cx, cy, r, a0, a1).replace(/^M[^A]+/, '')} Z`;


/** phone body; children are the screen */
const Phone: React.FC<{x?: number; y: number; o: number; children: React.ReactNode}> = ({x = 200, y, o, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 320, height: 620, borderRadius: 46, background: '#020d0a', border: '3px solid rgba(232,191,104,0.55)',
    boxShadow: '0 30px 70px rgba(0,0,0,0.6), 0 0 60px rgba(232,191,104,0.12)', opacity: o, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 120, top: 14, width: 80, height: 22, borderRadius: 11, background: '#000'}} />
    {children}
  </div>
);

const CycleRing: React.FC<{cx: number; cy: number; r: number; t: number; w?: number}> = ({cx, cy, r, t, w = 16}) => <>
  {Array.from({length: 28}, (_, i) => {
    const a0 = -90 + i * (360 / 28) + 1.5, a1 = a0 + 360 / 28 - 3, per = i < 5;
    return <path key={i} d={arc(cx, cy, r, a0, a1)} stroke={per ? GOLD : '#2f6e56'} strokeWidth={w} fill="none" opacity={Math.max(0, Math.min(1, (t - i / 28) / 0.05))} />;
  })}
</>;


/* ---------------- the year ring ---------------- */
const RC = {x: 360, y: 660, r: 200};
const ang = (doy: number) => -90 + (doy / 365) * 360;
const SEASONS: [string, number, number][] = [['WINTER', 335, 425], ['SPRING', 60, 152], ['SUMMER', 152, 244], ['AUTUMN', 244, 335]];
const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const DAY = 86400000, R0 = Date.UTC(2027, 1, 8);
/** Ramadan 1448 + h: Gregorian year and day of year (mean Hijri year 354.367 days; whole years match Umm al-Qura within a day) */
const ramadanAt = (h: number) => {
  // the year shown is the latest whole Ramadan; the position slides back smoothly (10.875 days a Hijri year)
  const d = new Date(R0 + Math.floor(h + 1e-6) * 354.367 * DAY);
  return {year: d.getUTCFullYear(), doy: ((((39 - h * (365.2425 - 354.367)) % 365) + 365) % 365)};
};
const seasonOf = (doy: number) => (doy >= 335 || doy < 60 ? 'WINTER' : doy < 152 ? 'SPRING' : doy < 244 ? 'SUMMER' : 'AUTUMN');
const piece = (f: number, xs: number[], ys: number[]) => {
  if (f <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (f <= xs[i]) { const t = (f - xs[i - 1]) / (xs[i] - xs[i - 1]); const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; return ys[i - 1] + (ys[i] - ys[i - 1]) * e; }
  return ys[ys.length - 1];
};

const YearRing: React.FC<{st: Stage; h: number; trailFrom?: number; lit?: Record<string, number>; showYear?: boolean; checks?: Record<string, number>}> = ({st, h, trailFrom, lit = {}, showYear = true, checks = {}}) => {
  const {year, doy} = ramadanAt(h), c = polar(RC.x, RC.y, RC.r, ang(doy)), cur = seasonOf(doy);
  const trail = trailFrom === undefined ? 0 : (h - trailFrom) * (365.2425 - 354.367);
  return <>
    <svg width={720} height={1280} style={{position: 'absolute'}}>
      {SEASONS.map(([n, a, b]) => <path key={n} d={arc(RC.x, RC.y, RC.r + 46, ang(a) + 1.5, ang(b) - 1.5)} stroke={GOLD} strokeWidth={6} fill="none" strokeLinecap="round"
        opacity={0.18 + 0.82 * Math.max(lit[n] ?? 0, checks[n] ?? 0, n === cur ? 0.35 : 0)} />)}
      <circle cx={RC.x} cy={RC.y} r={RC.r} fill="none" stroke={LINE} strokeWidth={2} />
      {Array.from({length: 12}, (_, i) => { const a = ang(i * 30.4 + 1), p0 = polar(RC.x, RC.y, RC.r - 10, a), p1 = polar(RC.x, RC.y, RC.r + 10, a);
        return <line key={i} x1={p0.x} y1={p0.y} x2={p1.x} y2={p1.y} stroke={SOFT} strokeWidth={2} opacity={0.6} />; })}
      {trail > 1 && <path d={arc(RC.x, RC.y, RC.r, ang(doy), ang(doy) + Math.min(359.5, (trail / 365) * 360))} stroke={GOLD} strokeWidth={5} fill="none" opacity={0.55} strokeLinecap="round" />}
      <Cres id={`yr${Math.round(h * 10)}`} x={c.x} y={c.y} r={24} />
    </svg>
    {MONTHS.map((m, i) => { const p = polar(RC.x, RC.y, RC.r - 34, ang(i * 30.4 + 15)); return <div key={i} style={{position: 'absolute', left: p.x - 20, top: p.y - 11, width: 40, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 15, color: SOFT, opacity: 0.7}}>{m}</div>; })}
    {SEASONS.map(([n, a, b]) => { const p = polar(RC.x, RC.y, RC.r + 82, ang((a + b) / 2)), o = Math.max(lit[n] ?? 0, checks[n] ?? 0);
      return <div key={n} style={{position: 'absolute', left: p.x - 80, top: p.y - 12, width: 160, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.2em', color: o > 0.5 ? GOLD : SOFT, opacity: 0.45 + 0.55 * o}}>
        {n}{(checks[n] ?? 0) > 0.5 ? ' ✓' : ''}</div>; })}
    {showYear && <div style={{position: 'absolute', left: 0, right: 0, top: RC.y - 70, textAlign: 'center'}}>
      <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.22em', color: SOFT}}>RAMADAN STARTS</div>
      <div style={{fontFamily: st.serif, fontWeight: 300, fontSize: 92, lineHeight: '100px', color: CREAM, letterSpacing: '-0.02em'}}>{year}</div>
      <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.22em', color: GOLD}}>{cur}</div>
    </div>}
  </>;
};

/* ================================================================ */
export const Sell02: React.FC<Sell02Props> = (p) => {
  const f = useCurrentFrame();
  const look = getLook('athar-night');
  const st = stageFor('athar-night', p.accent);
  const cards = p.cards.split('\n');
  const inScene = (s: SceneId) => f >= START[s] && f < END(s);
  const so = (s: SceneId) => prog(f, START[s], 9, EASE.out) * (1 - prog(f, END(s) - 7, 7));
  const loop = prog(f, TOTAL - 14, 13);

  return (
    <AbsoluteFill style={{background: DEEP}}>
      <Audio src={sfx} />
      <LookBackground look={look} ambient={0.6} moon={{x: -200, y: -200}} />

      {/* ============ 1 · hook: 11 days earlier, on screen from frame 0 ============ */}
      {(inScene('hook') || loop > 0) && (() => {
        const o = inScene('hook') ? 1 - prog(f, END('hook') - 7, 7) : loop;
        const h = inScene('hook') ? prog(f, EV['hook.slide'], 24, EASE.inOut) : 0;
        return <AbsoluteFill style={{opacity: o}}>
          <YearRing st={st} h={h} trailFrom={0} />
          <Pill st={st} text="−11 DAYS" x={360} y={985} o={inScene('hook') ? prog(f, EV['hook.slide'] + 24, 8) : 0} filled />
          <Card st={st} text={cards[0]} at={[-40, -30]} out={inScene('hook') ? EV['hook.slide'] - 14 : TOTAL + 20} size={46} />
          {inScene('hook') && <Card st={st} text={cards[1]} at={[EV['hook.slide'] - 10, EV['hook.slide'] + 6]} out={END('hook')} size={44} />}
        </AbsoluteFill>;
      })()}

      {/* ============ 2 · it walks through every season ============ */}
      {inScene('walk') && (() => {
        const xs = [EV['walk.go'], EV['walk.s1'], EV['walk.s2'], EV['walk.s3'], EV['walk.s4']];
        const h = piece(f, xs, [1, 7, 15, 24, 34]);
        const lit = {AUTUMN: prog(f, EV['walk.s1'], 8), SUMMER: prog(f, EV['walk.s2'], 8), SPRING: prog(f, EV['walk.s3'], 8), WINTER: Math.max(1 - prog(f, EV['walk.go'], 10), prog(f, EV['walk.s4'], 8))};
        return <AbsoluteFill style={{opacity: so('walk')}}>
          <YearRing st={st} h={h} trailFrom={0} lit={lit} />
          <Pill st={st} text="33 YEARS LATER · BACK TO FEBRUARY" x={360} y={985} o={prog(f, EV['walk.s4'] + 4, 8)} filled />
          <Card st={st} text={cards[2]} at={[START.walk + 4, START.walk + 16]} out={END('walk')} />
          <Source st={st} text="Ramadan dates: Umm al-Qura calendar · seasons for the northern hemisphere" o={prog(f, START.walk + 20, 10)} />
        </AbsoluteFill>;
      })()}

      {/* ============ 3 · short winter fasts, long summer fasts ============ */}
      {inScene('feel') && (() => {
        const sun = (cx: number, r: number, t: number, lab: string, o: number) => {
          const y = 760, a = 180 + 180 * t, s = polar(cx, y, r, a);
          return <g opacity={o}>
            <line x1={cx - 150} y1={y} x2={cx + 150} y2={y} stroke={SOFT} strokeWidth={2} opacity={0.5} />
            <path d={arc(cx, y, r, 180, 360)} stroke={LINE} strokeWidth={3} fill="none" strokeDasharray="4 8" />
            {t > 0 && <path d={arc(cx, y, r, 180, a)} stroke={GOLD} strokeWidth={6} fill="none" strokeLinecap="round" />}
            <circle cx={s.x} cy={s.y} r={16} fill={GOLD} style={{filter: 'drop-shadow(0 0 12px rgba(232,191,104,0.8))'}} />
            <text x={cx} y={y + 44} textAnchor="middle" fill={o > 0 ? SOFT : 'none'} style={{fontFamily: st.mono, fontWeight: 700, fontSize: 16, letterSpacing: '0.2em'}}>{lab}</text>
          </g>;
        };
        return <AbsoluteFill style={{opacity: so('feel')}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            {sun(195, 70, prog(f, EV['feel.short'], 26, EASE.inOut), 'WINTER FAST', prog(f, EV['feel.short'] - 4, 8))}
            {sun(525, 150, prog(f, EV['feel.long'], 40, EASE.inOut), 'SUMMER FAST', prog(f, EV['feel.long'] - 4, 8))}
          </svg>
          <Pill st={st} text="YOUR BODY FEELS THE DIFFERENCE" x={360} y={900} o={prog(f, EV['feel.line2'], 8)} color={CREAM} />
          <Card st={st} text={cards[3]} at={[START.feel + 4, EV['feel.long']]} out={END('feel')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 4 · Athar plans this Ramadan around your cycle (the real app's look) ============ */}
      {inScene('app') && (() => {
        const up = prog(f, START.app, 14, EASE.out);
        const APP = {paper: '#ece6da', ink: '#0f2a1f', tile: '#1d3a2e', card: '#eef3ee', line: '#d8d2c6', sub: '#5b6660'};
        const rows: [string, string, number][] = [['Workout', 'For this phase', EV['app.t0']], ['Meal ideas', '3 ideas for this phase', EV['app.t1']],
          ['Period-days corner', 'Dhikr, dua, the Quran', EV['app.t2']], ['Qada', 'Missed fasts, counted', EV['app.t3']]];
        const tile = (l: number, k: string, v: string) => <div style={{position: 'absolute', left: l, top: 150, width: 138, borderRadius: 14, background: APP.tile, padding: '9px 11px'}}>
          <div style={{fontFamily: st.serif, fontWeight: 500, fontSize: 11, color: '#b9c7bf'}}>{k}</div>
          <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 17, color: CREAM, marginTop: 2}}>{v}</div></div>;
        return <AbsoluteFill style={{opacity: so('app')}}>
          <Phone y={360 + (1 - up) * 80} o={up}>
            <div style={{position: 'absolute', inset: 0, background: APP.paper}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 222, background: APP.ink, borderRadius: '0 0 24px 24px'}}>
              <svg width={40} height={40} style={{position: 'absolute', left: 16, top: 46}}><circle cx={20} cy={20} r={18} fill="none" stroke={CREAM} strokeWidth={1.5} /><Cres id="appc" x={20} y={20} r={12} /></svg>
              <div style={{position: 'absolute', left: 64, top: 46, fontFamily: st.serifItalic, fontWeight: 600, fontSize: 30, color: CREAM}}>Athar</div>
              <div style={{position: 'absolute', left: 16, top: 100, fontFamily: st.serif, fontWeight: 700, fontSize: 19, color: CREAM}}>Ramadan Mubarak</div>
              <div style={{position: 'absolute', left: 16, top: 126, fontFamily: st.serif, fontWeight: 600, fontSize: 11, letterSpacing: '0.12em', color: GOLD}}>RAMADAN · DAY 12</div>
              {tile(16, 'Next prayer', 'Maghrib')}{tile(164, 'Cycle', 'Day 1 of 28')}
            </div>
            <div style={{position: 'absolute', left: 12, right: 12, top: 238, borderRadius: 18, background: APP.card, padding: '2px 14px'}}>
              {rows.map(([t, sub, a], i) => {
                const on = prog(f, a, 10);
                return <div key={t} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderTop: i ? `1px solid ${APP.line}` : 'none',
                  opacity: 0.35 + 0.65 * on, transform: `scale(${bump(f, a, 10, 1.05)})`}}>
                  <div><div style={{fontFamily: st.serif, fontWeight: 500, fontSize: 12, color: APP.sub}}>{t}</div>
                    <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 17, color: APP.ink, marginTop: 2}}>{sub}</div></div>
                  <div style={{width: 26, height: 26, borderRadius: 13, background: on > 0.5 ? GOLD : 'transparent', border: `2px solid ${on > 0.5 ? GOLD : APP.line}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: st.serif, fontWeight: 800, fontSize: 14, color: APP.ink}}>{on > 0.5 ? '✓' : ''}</div>
                </div>;
              })}
            </div>
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 56, background: APP.ink, display: 'flex', justifyContent: 'space-around', alignItems: 'center',
              fontFamily: st.serif, fontWeight: 500, fontSize: 11, color: '#c9d3cd'}}>
              {['Today', 'Ibadah', 'Move', 'Meals', 'Cycle'].map((n) => <span key={n} style={{color: n === 'Today' ? GOLD : undefined}}>{n}</span>)}
            </div>
          </Phone>
          <Card st={st} text={cards[4]} at={[START.app + 4, START.app + 14]} out={END('app')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 5 · whatever season, you're ready ============ */}
      {inScene('ready') && (() => {
        const h = prog(f, START.ready, 80) * 6;
        const checks = {WINTER: prog(f, EV['ready.c0'], 6), AUTUMN: prog(f, EV['ready.c1'], 6), SUMMER: prog(f, EV['ready.c2'], 6), SPRING: prog(f, EV['ready.c3'], 6)};
        return <AbsoluteFill style={{opacity: so('ready')}}>
          <YearRing st={st} h={h} checks={checks} showYear={false} />
          <div style={{position: 'absolute', left: 0, right: 0, top: RC.y - 34, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 600, fontSize: 56, color: GOLD, opacity: prog(f, START.ready + 6, 10)}}>Athar</div>
          <Card st={st} text={cards[5]} at={[START.ready + 4, START.ready + 18]} out={END('ready')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 12 · comment RAMADAN ============ */}
      {inScene('cta') && (() => {
        const typed = Math.max(0, Math.min(7, Math.floor((f - EV['cta.type0']) / 5) + 1));
        const sent = prog(f, EV['cta.send'], 12, EASE.out);
        const boxO = prog(f, START.cta, 10) * (1 - prog(f, TOTAL - 16, 10));
        return <AbsoluteFill>
          <div style={{position: 'absolute', left: 60, right: 60, top: 680, height: 84, borderRadius: 42, background: 'rgba(244,236,220,0.1)', border: '2px solid rgba(244,236,220,0.3)', opacity: boxO,
            display: 'flex', alignItems: 'center', padding: '0 14px 0 30px', fontFamily: st.serif, fontSize: 30, color: typed ? CREAM : 'rgba(244,236,220,0.45)'}}>
            <span style={{flex: 1, fontWeight: typed ? 700 : 400, letterSpacing: typed ? '0.06em' : 0, opacity: 1 - sent}}>{typed ? 'RAMADAN'.slice(0, typed) : 'Add a comment…'}{typed > 0 && typed < 7 && f % 16 < 8 ? '|' : ''}</span>
            <div style={{width: 58, height: 58, borderRadius: 29, background: typed === 7 ? GOLD : 'rgba(244,236,220,0.15)', transform: `scale(${bump(f, EV['cta.send'], 8, 1.2)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width={28} height={28} viewBox="0 0 24 24"><path d="M3 11.5 21 3l-8.5 18-2.2-7.3L3 11.5Z" fill={typed === 7 ? DEEP : CREAM} /></svg>
            </div>
          </div>
          {sent > 0 && <div style={{position: 'absolute', left: 60, top: 560 - 24 * sent, opacity: sent * boxO, display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 54, height: 54, borderRadius: 27, background: '#0b3a2a', border: `2px solid ${GOLD}`, textAlign: 'center', lineHeight: '50px', fontFamily: st.serifItalic, fontStyle: 'italic', fontSize: 30, color: GOLD}}>A</div>
            <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 30, letterSpacing: '0.06em', color: CREAM, background: 'rgba(232,191,104,0.16)', borderRadius: 22, padding: '10px 22px'}}>RAMADAN <span style={{color: GOLD}}>✓</span></div>
          </div>}
          <Card st={st} text={cards[6]} at={[START.cta + 4, START.cta + 14]} out={TOTAL - 14} />
        </AbsoluteFill>;
      })()}

      <Grain f={f} opacity={0.05} />
    </AbsoluteFill>
  );
};
