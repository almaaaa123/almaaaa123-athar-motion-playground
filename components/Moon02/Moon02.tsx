import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {EASE, pop, prog} from '../shared/anim';

/** pop that rests at 1 before it starts */
const bump = (f: number, start: number, dur = 8, peak = 1.18) => (f < start ? 1 : pop(f, start, dur, peak));
import {getLook, LookBackground} from '../shared/looks';
import {stageFor, Stage} from '../shared/paths';
import {Grain} from '../shared/reelSkill';
import {Moon02Props} from './config';
import {EV, START, TOTAL} from './timeline';
import sfx from './moon02-sfx.mp3';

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

/** a month page: `start` = weekday of the 1st (0 = Sunday), `mark` = the circled day */
const MonthCard: React.FC<{st: Stage; x: number; y: number; month: string; year: string; start: number; days: number; mark: number; o: number; markO?: number}> = ({st, x, y, month, year, start, days, mark, o, markO = 1}) => {
  const W = 300, cw = 38;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: W, opacity: o, transform: `translateY(${(1 - o) * 30}px)`,
      background: '#f4ecdc', borderRadius: 16, padding: '16px 18px 18px', boxShadow: '0 18px 40px rgba(0,0,0,0.45)'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: st.mono, fontWeight: 700, fontSize: 17, letterSpacing: '0.12em', color: '#05291f'}}>
        <span>{month}</span><span style={{color: '#b8862f'}}>{year}</span>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(7, ${cw}px)`, marginTop: 10, fontFamily: st.serif, fontSize: 17, color: '#2b3b34', textAlign: 'center', rowGap: 4}}>
        {'SMTWTFS'.split('').map((d, i) => <div key={`h${i}`} style={{fontFamily: st.mono, fontSize: 12, color: '#8a6a2a', fontWeight: 700}}>{d}</div>)}
        {Array.from({length: start}, (_, i) => <div key={`b${i}`} />)}
        {Array.from({length: days}, (_, i) => {
          const d = i + 1, on = d === mark;
          return <div key={d} style={{position: 'relative', height: 30, lineHeight: '30px', fontWeight: on ? 800 : 500, color: on ? '#05291f' : '#2b3b34'}}>
            {on && <div style={{position: 'absolute', left: 3, top: -1, width: 32, height: 32, borderRadius: 16, border: '3px solid #c9952f', opacity: markO}} />}{d}</div>;
        })}
      </div>
    </div>
  );
};

/* ================================================================ */
export const Moon02: React.FC<Moon02Props> = (p) => {
  const f = useCurrentFrame();
  const look = getLook('athar-night');
  const st = stageFor('athar-night', p.accent);
  const cards = p.cards.split('\n');
  const inScene = (s: SceneId) => f >= START[s] && f < END(s);
  /** scene envelope: in over 9 frames, out over the last 7 */
  const so = (s: SceneId) => prog(f, START[s], 9, EASE.out) * (1 - prog(f, END(s) - 7, 7));
  const loop = prog(f, TOTAL - 14, 13);

  return (
    <AbsoluteFill style={{background: DEEP}}>
      <Audio src={sfx} />
      <LookBackground look={look} ambient={0.6} moon={{x: -200, y: -200}} />

      {/* ============ 1 · hook: the qada deadline, on screen from frame 0 ============ */}
      {(inScene('hook') || loop > 0) && (() => {
        const o = inScene('hook') ? 1 - prog(f, END('hook') - 7, 7) : loop;
        const sl = inScene('hook') ? prog(f, EV['hook.slide0'], EV['hook.slide1'] - EV['hook.slide0'], EASE.inOut) : 0;
        const X0 = 620, D = 34, mx = X0 - 11 * D * sl;
        return <AbsoluteFill style={{opacity: o}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <rect x={120} y={500} width={480} height={96} rx={48} fill="rgba(2,21,16,0.6)" stroke={GOLD} strokeWidth={2} strokeDasharray="6 7" />
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={165 + i * 78} cy={548} r={24} fill="none" stroke={CREAM} strokeWidth={3} />)}
            <line x1={60} x2={680} y1={820} y2={820} stroke={LINE} strokeWidth={3} />
            {Array.from({length: 16}, (_, i) => <line key={i} x1={X0 - i * D} x2={X0 - i * D} y1={i === 0 ? 792 : 808} y2={i === 0 ? 848 : 832} stroke={i === 0 ? CREAM : LINE} strokeWidth={i === 0 ? 3 : 2} />)}
            <line x1={mx} x2={X0} y1={820} y2={820} stroke={GOLD} strokeWidth={6} opacity={sl} />
            <Cres id="hook" x={mx} y={760} r={28} />
          </svg>
          <Pill st={st} text="TO MAKE UP" x={360} y={640} o={1} />
          <Pill st={st} text="NEXT RAMADAN" x={mx} y={700} o={1} />
          <div style={{position: 'absolute', left: X0 - 90, width: 180, top: 862, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', color: CREAM, opacity: 0.75}}>ONE YEAR LATER</div>
          {inScene('hook') && <Pill st={st} text="−11 DAYS" x={(mx + X0) / 2} y={905} o={prog(f, EV['hook.slide1'], 8)} filled />}
          <Card st={st} text={cards[0]} at={[-40, -30]} out={inScene('hook') ? END('hook') : TOTAL + 20} />
        </AbsoluteFill>;
      })()}

      {/* ============ 2 · tease: in 2030 it gets strange ============ */}
      {inScene('tease') && <AbsoluteFill style={{opacity: so('tease')}}>
        <Num st={st} v="2030" y={760} size={170} o={0.35 * prog(f, EV['tease.year'], 14)} color={GOLD} s={1 + 0.04 * prog(f, EV['tease.year'], 50)} />
        <Card st={st} text={cards[1]} at={[START.tease + 2, START.tease + 10]} out={END('tease')} y={470} size={56} />
      </AbsoluteFill>}

      {/* ============ 3 · race: the sun's 365 against the moon's 354 ============ */}
      {inScene('race') && (() => {
        const go = EV['race.go'];
        const day = Math.max(0, Math.min(365, (f - go) * (365 / (EV['race.sun'] - go))));
        const moonDay = Math.min(354, day), gap = prog(f, EV['race.gap'], 10);
        const X = 80, Wd = 560, px = (d: number) => X + (Wd * d) / 365;
        const row = (y: number, label: string, d: number, col: string, done: number) => <>
          <rect x={X} y={y} width={Wd} height={26} rx={13} fill="rgba(244,236,220,0.08)" />
          <rect x={X} y={y} width={px(d) - X} height={26} rx={13} fill={col} />
          <text x={X} y={y - 18} fontFamily={st.mono} fontWeight={700} fontSize={18} letterSpacing="3" fill={SOFT}>{label}</text>
          <text x={X + Wd} y={y - 14} textAnchor="end" fontFamily={st.serif} fontWeight={800} fontSize={44} fill={col} style={{transform: `scale(${1 + 0.1 * Math.sin(Math.PI * done)})`, transformOrigin: `${X + Wd}px ${y - 30}px`}}>{Math.round(d)}</text>
        </>;
        return <AbsoluteFill style={{opacity: so('race')}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            {row(520, 'SUN · YOUR CALENDAR', day, CREAM, prog(f, EV['race.sun'], 8))}
            {row(700, 'MOON · RAMADAN', moonDay, GOLD, prog(f, EV['race.moon'], 8))}
            <rect x={px(354)} y={690} width={px(365) - px(354) + 4} height={46} rx={6} fill={GOLD} opacity={gap * (0.35 + 0.25 * Math.sin(f / 4))} />
            <Cres id="race" x={px(moonDay) + 22} y={713} r={13} />
            <circle cx={px(day) + 22} cy={533} r={12} fill={GOLD} />
          </svg>
          <Pill st={st} text="11 DAYS SHORT" x={520} y={800} o={gap} filled />
          <Card st={st} text={cards[2]} at={[START.race + 4, START.race + 14]} out={END('race')} />
          <Source st={st} text={p.sourceDates} o={so('race')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 6 · every season in 33 years ============ */}
      {inScene('seasons') && (() => {
        const t = prog(f, EV['seasons.go'], EV['seasons.end'] - EV['seasons.go'], EASE.inOut);
        const deg = 90 - 360 * t; // starts in summer (bottom) and walks backwards: spring, winter, autumn, summer
        const cp = polar(360, 640, 262, deg);
        const Q: [string, number, string][] = [['WINTER', -90, '#9cc7bf'], ['SPRING', 0, '#5fae7d'], ['SUMMER', 90, GOLD], ['AUTUMN', 180, '#c97a3d']];
        const norm = (a: number) => ((a % 360) + 360) % 360;
        return <AbsoluteFill style={{opacity: so('seasons')}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            {Q.map(([name, c, col]) => {
              const on = Math.abs(((norm(deg) - norm(c) + 540) % 360) - 180) < 45;
              const lp = polar(360, 640, 160, c);
              return <g key={name}>
                <path d={wedge(360, 640, 232, c - 44, c + 44)} fill={col} opacity={on ? 0.9 : 0.28} />
                <text x={lp.x} y={lp.y + 7} textAnchor="middle" fontFamily={st.mono} fontWeight={700} fontSize={19} letterSpacing="3" fill={on ? DEEP : CREAM} opacity={on ? 1 : 0.7}>{name}</text>
              </g>;
            })}
            <circle cx={360} cy={640} r={92} fill={DEEP} stroke={GOLD} strokeWidth={3} />
            <circle cx={360} cy={640} r={262} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="3 8" />
            <Cres id="sea" x={cp.x} y={cp.y} r={22} />
          </svg>
          <Num st={st} v={String(Math.round(33 * t))} y={632} size={84} label="YEARS" s={bump(f, EV['seasons.end'], 8, 1.12)} />
          <Card st={st} text={cards[3]} at={[START.seasons + 4]} out={END('seasons')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 7 · 2030 ============ */}
      {inScene('y2030') && (() => {
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        return <AbsoluteFill style={{opacity: so('y2030')}}>
          <Num st={st} v="2030" y={478} size={150} o={prog(f, EV['y2030.land'], 8)} s={bump(f, EV['y2030.land'], 10, 1.12)} />
          {months.map((m, i) => {
            const o = prog(f, EV['y2030.tiles'] + i * 2, 8, EASE.out);
            const hit = i === 0 ? EV['y2030.jan'] : i === 11 ? EV['y2030.dec'] : -1;
            const on = hit > 0 ? prog(f, hit, 8) : 0;
            const x = 52 + (i % 6) * 104, y = 600 + Math.floor(i / 6) * 150;
            return <div key={m} style={{position: 'absolute', left: x, top: y, width: 92, height: 128, borderRadius: 14, opacity: o, transform: `translateY(${(1 - o) * 20}px) scale(${hit > 0 ? bump(f, hit, 10, 1.12) : 1})`,
              background: on > 0 ? `rgba(232,191,104,${0.2 + 0.75 * on})` : 'rgba(244,236,220,0.1)', border: `2px solid ${on > 0 ? GOLD : 'rgba(244,236,220,0.22)'}`, textAlign: 'center'}}>
              <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 17, letterSpacing: '0.1em', marginTop: 12, color: on > 0.5 ? DEEP : CREAM}}>{m}</div>
              {hit > 0 && <div style={{opacity: on}}>
                <svg width={92} height={50}><Cres id={`t${i}`} x={46} y={28} r={14} color={DEEP} glow={0} /></svg>
                <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 14, color: DEEP}}>{i === 0 ? '5 JAN' : '26 DEC'}</div>
              </div>}
            </div>;
          })}
          {(() => { const o = prog(f, EV['y2030.x2'], 8); return o > 0 && <div style={{position: 'absolute', left: 570, top: 392, width: 96, height: 96, borderRadius: 48, background: GOLD, opacity: o,
            transform: `scale(${bump(f, EV['y2030.x2'], 10, 1.25)}) rotate(8deg)`, textAlign: 'center', lineHeight: '96px', fontFamily: st.serif, fontWeight: 800, fontSize: 44, color: DEEP, boxShadow: '0 8px 26px rgba(0,0,0,0.45)'}}>×2</div>; })()}
          <Card st={st} text={cards[4]} at={[START.y2030 + 4, EV['y2030.jan']]} out={END('y2030')} />
          <Source st={st} text={p.source2030} o={so('y2030')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 6 · fasting can shift your period ============ */}
      {inScene('shift') && (() => {
        const bars: [string, number, number][] = [['BEFORE', 11.3, EV['shift.bar0']], ['DURING', 30, EV['shift.bar1']], ['AFTER', 16.3, EV['shift.bar2']]];
        const base = 860, H = 12; // px per percent
        return <AbsoluteFill style={{opacity: so('shift')}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 17, letterSpacing: '0.2em', color: SOFT}}>IRREGULAR CYCLES · % OF WOMEN</div>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <line x1={90} x2={630} y1={base} y2={base} stroke={LINE} strokeWidth={3} />
            {bars.map(([lab, v, s0], i) => {
              const g = prog(f, s0, 18, EASE.out), h = v * H * g, x = 130 + i * 170, during = i === 1;
              return <g key={lab}>
                <rect x={x} y={base - h} width={120} height={h} rx={12} fill={during ? GOLD : 'rgba(244,236,220,0.35)'} />
                <text x={x + 60} y={base - h - 16} textAnchor="middle" fontFamily={st.serif} fontWeight={800} fontSize={during ? 52 : 38} fill={during ? GOLD : CREAM} opacity={g}>{Math.round(v * g)}%</text>
                <text x={x + 60} y={base + 34} textAnchor="middle" fontFamily={st.mono} fontWeight={700} fontSize={16} letterSpacing="2" fill={during ? GOLD : SOFT}>{lab}</text>
              </g>;
            })}
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 912, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.16em', color: SOFT}}>RAMADAN</div>
          <Card st={st} text={cards[5]} at={[START.shift + 4, START.shift + 12]} out={END('shift')} />
          <Source st={st} text={p.sourceShift} o={so('shift')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 9 · qada ============ */}
      {inScene('qada') && (() => {
        const MISS = [11, 12, 13, 14, 15, 16]; // the days her period took
        const move = prog(f, EV['qada.move'], 18, EASE.inOut);
        return <AbsoluteFill style={{opacity: so('qada')}}>
          <Pill st={st} text="RAMADAN · 30 DAYS" x={360} y={385} o={prog(f, START.qada + 4, 8)} />
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            {Array.from({length: 30}, (_, i) => {
              const fill = prog(f, EV['qada.fill0'] + i * 2, 5);
              const mi = MISS.indexOf(i), missed = mi >= 0;
              const x = 120 + (i % 6) * 96, y = 450 + Math.floor(i / 6) * 76;
              if (!missed) return <circle key={i} cx={x} cy={y} r={22 * (0.5 + 0.5 * fill)} fill={GOLD} opacity={0.25 + 0.75 * fill} />;
              const hollow = prog(f, EV['qada.miss'] + mi * 2, 6);
              const tx = 165 + mi * 78, ty = 905;
              const cx = x + (tx - x) * move, cy = y + (ty - y) * move;
              return <g key={i}>
                <circle cx={x} cy={y} r={22} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="4 5" opacity={move} />
                <circle cx={cx} cy={cy} r={22 * (0.5 + 0.5 * fill)} fill={GOLD} fillOpacity={(0.25 + 0.75 * fill) * (1 - hollow)} stroke={CREAM} strokeWidth={3} strokeOpacity={hollow} />
              </g>;
            })}
            <rect x={120} y={866} width={480} height={78} rx={39} fill="none" stroke={GOLD} strokeWidth={2} strokeDasharray="6 7" opacity={prog(f, EV['qada.move'] - 6, 10)} />
          </svg>
          <Pill st={st} text="PERIOD DAYS" x={360} y={840 - 0 * move} o={prog(f, EV['qada.miss'] + 6, 8) * (1 - prog(f, EV['qada.move'], 8))} color={CREAM} />
          <Pill st={st} text="TO MAKE UP" x={360} y={985} o={prog(f, EV['qada.move'] + 12, 8)} filled />
          <Card st={st} text={cards[6]} at={[START.qada + 4, START.qada + 14]} out={END('qada')} />
          <Source st={st} text={p.sourceQada} o={prog(f, EV['qada.move'] + 12, 10) * so('qada')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 10 · …which comes 11 days sooner ============ */}
      {inScene('closer') && (() => {
        const sl = prog(f, EV['closer.slide0'], EV['closer.slide1'] - EV['closer.slide0'], EASE.inOut);
        const X0 = 640, D = 38; // the last 15 days before one full year, one notch per day
        const mx = X0 - 11 * D * sl;
        return <AbsoluteFill style={{opacity: so('closer')}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <line x1={40} x2={690} y1={640} y2={640} stroke={LINE} strokeWidth={3} />
            {Array.from({length: 17}, (_, i) => <line key={i} x1={X0 - i * D} x2={X0 - i * D} y1={i === 0 ? 610 : 628} y2={i === 0 ? 670 : 652} stroke={i === 0 ? CREAM : LINE} strokeWidth={i === 0 ? 3 : 2} />)}
            <line x1={mx} x2={X0} y1={640} y2={640} stroke={GOLD} strokeWidth={6} opacity={sl} />
            <Cres id="clo" x={mx} y={580} r={24} />
            {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={150 + i * 38} cy={420} r={13} fill={GOLD} />)}
          </svg>
          <div style={{position: 'absolute', left: 120, top: 445, fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.16em', color: SOFT}}>6 TO MAKE UP</div>
          <div style={{position: 'absolute', left: X0 - 90, width: 180, top: 690, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.12em', color: CREAM, opacity: 0.75}}>ONE YEAR LATER</div>
          <Pill st={st} text="NEXT RAMADAN" x={mx} y={520} o={prog(f, START.closer + 8, 8)} />
          <Pill st={st} text="−11 DAYS" x={(mx + X0) / 2} y={720 + 40} o={prog(f, EV['closer.slide1'], 8)} filled />
          <Card st={st} text={cards[7]} at={[START.closer + 4]} out={END('closer')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 11 · Athar ============ */}
      {inScene('app') && (() => {
        const up = prog(f, EV['app.in'], 16, EASE.out), ring = prog(f, EV['app.ring'], 24, EASE.out);
        const owed = Math.round(6 * prog(f, EV['app.count'] - 14, 14));
        return <AbsoluteFill style={{opacity: so('app')}}>
          <div style={{position: 'absolute', left: 200, top: 360 + (1 - up) * 120, width: 320, height: 620, borderRadius: 46, background: '#020d0a', border: '3px solid rgba(232,191,104,0.55)',
            boxShadow: '0 30px 70px rgba(0,0,0,0.6), 0 0 60px rgba(232,191,104,0.12)', opacity: up, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 120, top: 14, width: 80, height: 22, borderRadius: 11, background: '#000'}} />
            <div style={{position: 'absolute', left: 0, right: 0, top: 54, textAlign: 'center', fontFamily: st.serifItalic, fontStyle: 'italic', fontWeight: 600, fontSize: 38, color: GOLD}}>Athar</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 104, textAlign: 'center'}}><span style={{fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.2em', color: DEEP, background: GOLD, borderRadius: 12, padding: '4px 10px'}}>RAMADAN MODE</span></div>
            <svg width={320} height={240} style={{position: 'absolute', top: 132}}>
              {Array.from({length: 28}, (_, i) => {
                const a0 = -90 + i * (360 / 28) + 1.5, a1 = a0 + 360 / 28 - 3, per = i < 5;
                return <path key={i} d={arc(160, 118, 82, a0, a1)} stroke={per ? GOLD : '#2f6e56'} strokeWidth={16} fill="none" opacity={prog(ring, i / 28, 0.06)} />;
              })}
              <text x={160} y={112} textAnchor="middle" fontFamily={st.serif} fontWeight={800} fontSize={34} fill={CREAM}>Day 3</text>
              <text x={160} y={138} textAnchor="middle" fontFamily={st.mono} fontWeight={700} fontSize={12} letterSpacing="2" fill={SOFT}>OF YOUR CYCLE</text>
            </svg>
            <div style={{position: 'absolute', left: 22, right: 22, top: 392, borderRadius: 18, background: 'rgba(232,191,104,0.1)', border: '1px solid rgba(232,191,104,0.35)', padding: '14px 16px'}}>
              <div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.16em', color: SOFT}}>FASTS TO MAKE UP</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 6}}>
                <span style={{fontFamily: st.serif, fontWeight: 800, fontSize: 46, color: GOLD, transform: `scale(${bump(f, EV['app.count'], 8, 1.2)})`}}>{owed}</span>
                <span style={{display: 'flex', gap: 5}}>{Array.from({length: 6}, (_, i) => <span key={i} style={{width: 13, height: 13, borderRadius: 7, background: i < owed ? GOLD : 'rgba(244,236,220,0.15)'}} />)}</span>
              </div>
            </div>
            <div style={{position: 'absolute', left: 22, right: 22, top: 522, opacity: prog(f, EV['app.next'], 8), fontFamily: st.serif, fontSize: 17, color: CREAM, textAlign: 'center'}}>
              Next Ramadan · <b style={{color: GOLD}}>~28 Jan 2028</b></div>
          </div>
          <Card st={st} text={cards[8]} at={[START.app + 4, START.app + 20]} out={END('app')} size={41} />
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
          <Card st={st} text={cards[9]} at={[START.cta + 4, START.cta + 14]} out={TOTAL - 14} />
        </AbsoluteFill>;
      })()}

      <Grain f={f} opacity={0.05} />
    </AbsoluteFill>
  );
};
