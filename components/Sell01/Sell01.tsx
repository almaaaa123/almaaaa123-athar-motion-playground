import React from 'react';
import {AbsoluteFill, Audio, useCurrentFrame} from 'remotion';
import {EASE, pop, prog} from '../shared/anim';

/** pop that rests at 1 before it starts */
const bump = (f: number, start: number, dur = 8, peak = 1.18) => (f < start ? 1 : pop(f, start, dur, peak));
import {getLook, LookBackground} from '../shared/looks';
import {stageFor, Stage} from '../shared/paths';
import {Grain} from '../shared/reelSkill';
import {Sell01Props} from './config';
import {EV, START, TOTAL} from './timeline';
import sfx from './sell01-sfx.mp3';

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

/** a period-mode tile inside the phone */
const Tile: React.FC<{st: Stage; y: number; o: number; icon: React.ReactNode; title: string; line: string}> = ({st, y, o, icon, title, line}) =>
  o <= 0 ? null : <div style={{position: 'absolute', left: 18, right: 18, top: y, opacity: Math.min(1, o), transform: `translateX(${(1 - Math.min(1, o)) * 60}px)`,
    borderRadius: 18, background: 'rgba(232,191,104,0.1)', border: '1px solid rgba(232,191,104,0.4)', padding: '12px 14px', display: 'flex', gap: 12, alignItems: 'center'}}>
    <div style={{width: 46, height: 46, borderRadius: 23, background: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{icon}</div>
    <div><div style={{fontFamily: st.mono, fontWeight: 700, fontSize: 13, letterSpacing: '0.18em', color: GOLD}}>{title}</div>
      <div style={{fontFamily: st.serif, fontWeight: 600, fontSize: 17, lineHeight: '21px', color: CREAM, marginTop: 3}}>{line}</div></div>
  </div>;

const CycleRing: React.FC<{cx: number; cy: number; r: number; t: number; w?: number}> = ({cx, cy, r, t, w = 16}) => <>
  {Array.from({length: 28}, (_, i) => {
    const a0 = -90 + i * (360 / 28) + 1.5, a1 = a0 + 360 / 28 - 3, per = i < 5;
    return <path key={i} d={arc(cx, cy, r, a0, a1)} stroke={per ? GOLD : '#2f6e56'} strokeWidth={w} fill="none" opacity={Math.max(0, Math.min(1, (t - i / 28) / 0.05))} />;
  })}
</>;

/* ================================================================ */
export const Sell01: React.FC<Sell01Props> = (p) => {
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

      {/* ============ 1 · hook: the biggest benefit, on screen from frame 0 ============ */}
      {(inScene('hook') || loop > 0) && (() => {
        const o = inScene('hook') ? 1 - prog(f, END('hook') - 7, 7) : loop;
        const ring = inScene('hook') ? prog(f, EV['hook.ring'], 30, EASE.inOut) : 0;
        const orbit = polar(360, 640, 230, -90 + 360 * (inScene('hook') ? prog(f, 0, 75, EASE.inOut) : 0) * 0.85);
        return <AbsoluteFill style={{opacity: o}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            <circle cx={360} cy={640} r={230} fill="none" stroke={LINE} strokeWidth={2} strokeDasharray="3 8" />
            {Array.from({length: 30}, (_, i) => { const pt = polar(360, 640, 230, -90 + i * 12); return <circle key={i} cx={pt.x} cy={pt.y} r={5} fill={GOLD} opacity={0.55} />; })}
            <CycleRing cx={360} cy={640} r={150} t={1} w={22} />
            <circle cx={360} cy={640} r={150} fill="none" stroke={GOLD} strokeWidth={26} strokeDasharray={`${40} ${2 * Math.PI * 150}`} strokeDashoffset={-2 * Math.PI * 150 * ring} opacity={0.35 * Math.sin(Math.PI * ring)} />
            <Cres id="hk" x={orbit.x} y={orbit.y} r={20} />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, top: 612, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 15, letterSpacing: '0.2em', color: SOFT}}>
            <div style={{color: GOLD}}>YOUR CYCLE</div><div style={{marginTop: 8}}>30 DAYS OF RAMADAN</div></div>
          <Card st={st} text={cards[0]} at={[-40, -30]} out={inScene('hook') ? END('hook') : TOTAL + 20} size={41} />
        </AbsoluteFill>;
      })()}

      {/* ============ 2 · mental movie: 3:40 am, period tomorrow ============ */}
      {inScene('movie') && (() => {
        const notif = prog(f, EV['movie.notif'], 12, EASE.out);
        return <AbsoluteFill style={{opacity: so('movie')}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 60% 40% at 50% 55%, transparent 20%, rgba(1,8,6,0.65) 100%)'}} />
          <Phone y={380 + (1 - prog(f, START.movie, 14, EASE.out)) * 80} o={prog(f, START.movie, 12)}>
            <div style={{position: 'absolute', left: 0, right: 0, top: 70, textAlign: 'center', fontFamily: st.mono, fontWeight: 700, fontSize: 14, letterSpacing: '0.2em', color: SOFT}}>RAMADAN · DAY 12</div>
            <div style={{position: 'absolute', left: 0, right: 0, top: 92, textAlign: 'center', fontFamily: st.serif, fontWeight: 300, fontSize: 96, letterSpacing: '-0.03em', color: CREAM}}>3:40</div>
            <svg width={320} height={220} style={{position: 'absolute', top: 230}}><Cres id="mv" x={160} y={90} r={36} /></svg>
            {notif > 0 && <div style={{position: 'absolute', left: 14, right: 14, top: 420 + (1 - notif) * -60, opacity: notif, borderRadius: 18, background: 'rgba(244,236,220,0.14)',
              border: '1px solid rgba(244,236,220,0.25)', padding: '12px 14px'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: st.mono, fontWeight: 700, fontSize: 12, letterSpacing: '0.14em', color: GOLD}}><span>ATHAR</span><span style={{color: SOFT}}>NOW</span></div>
              <div style={{fontFamily: st.serif, fontWeight: 600, fontSize: 17, lineHeight: '22px', color: CREAM, marginTop: 5}}>Your period may start tomorrow. Period mode is ready.</div>
            </div>}
          </Phone>
          <Card st={st} text={cards[1]} at={[START.movie + 4, EV['movie.line2']]} out={END('movie')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 3 · period days in the real Athar UI: workout, meals, period-days corner, qada ============ */}
      {inScene('mode') && (() => {
        const up = prog(f, START.mode, 14, EASE.out);
        const APP = {paper: '#ece6da', ink: '#0f2a1f', card: '#eef3ee', line: '#d8d2c6', sub: '#5b6660'};
        const PH: [string, string][] = [['#d9475f', 'Menstrual'], ['#22a04b', 'Follicular'], ['#e08a1e', 'Ovulation'], ['#7c5cc4', 'Luteal']];
        const rows: [string, string, number][] = [['Workout', 'For this phase', EV['mode.t0']], ['Meal ideas', '3 ideas for this phase', EV['mode.t1']],
          ['Period-days corner', 'Dhikr, dua, the Quran', EV['mode.t2']], ['Qada', 'Missed fasts, counted', EV['mode.t3']]];
        return <AbsoluteFill style={{opacity: so('mode')}}>
          <Phone y={360 + (1 - up) * 80} o={up}>
            <div style={{position: 'absolute', inset: 0, background: APP.paper}} />
            <div style={{position: 'absolute', left: 12, right: 12, top: 48, borderRadius: 18, background: APP.ink, padding: '12px 14px'}}>
              <div style={{fontFamily: st.serif, fontWeight: 600, fontSize: 11, letterSpacing: '0.12em', color: GOLD}}>DAY 1 OF 28</div>
              <div style={{fontFamily: st.serif, fontWeight: 700, fontSize: 22, color: CREAM, marginTop: 2}}>Menstrual phase</div>
              <div style={{fontFamily: st.serif, fontWeight: 500, fontSize: 12, color: '#b9c7bf', marginTop: 3}}>Rest days count too.</div>
            </div>
            <div style={{position: 'absolute', left: 14, right: 14, top: 152, display: 'flex', justifyContent: 'space-between'}}>
              {PH.map(([c, n], i) => <div key={n} style={{textAlign: 'center', width: 70}}>
                <div style={{width: 40, height: 40, borderRadius: 20, background: c, margin: '0 auto', boxShadow: i === 0 ? `0 0 0 3px ${APP.paper}, 0 0 0 5px ${APP.ink}` : undefined}} />
                <div style={{fontFamily: st.serif, fontSize: 10, color: i === 0 ? APP.ink : APP.sub, fontWeight: i === 0 ? 700 : 500, marginTop: 6}}>{n}</div>
              </div>)}
            </div>
            <div style={{position: 'absolute', left: 12, right: 12, top: 232, borderRadius: 18, background: APP.card, padding: '2px 14px'}}>
              {rows.map(([t, sub, a], i) => {
                const on = prog(f, a, 10);
                return <div key={t} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '13px 0', borderTop: i ? `1px solid ${APP.line}` : 'none',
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
              {['Today', 'Ibadah', 'Move', 'Meals', 'Cycle'].map((n) => <span key={n} style={{color: n === 'Cycle' ? GOLD : undefined}}>{n}</span>)}
            </div>
          </Phone>
          <Card st={st} text={cards[2]} at={[START.mode + 4, START.mode + 14]} out={END('mode')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 4 · specifics ============ */}
      {inScene('specs') && (() => {
        const items: [string, string, number][] = [['5', 'PRAYERS', EV['specs.n0']], ['30', 'DAYS', EV['specs.n1']], ['1', 'CYCLE', EV['specs.n2']], ['0', 'GUILT', EV['specs.n3']]];
        return <AbsoluteFill style={{opacity: so('specs')}}>
          {items.map(([v, lab, a], i) => {
            const last = i === 3, o = prog(f, a, 8);
            return <Num key={lab} st={st} v={v} y={last ? 860 : 520} x={last ? 360 : 140 + i * 220} size={last ? 210 : 120} o={o} s={bump(f, a, 10, 1.18)} label={lab} color={last ? GOLD : CREAM} />;
          })}
          <Card st={st} text={cards[3]} at={[START.specs + 4]} out={END('specs')} />
        </AbsoluteFill>;
      })()}

      {/* ============ 5 · the end result: Eid ============ */}
      {inScene('eid') && (() => {
        const MISS = [11, 12, 13, 14, 15];
        const moon = prog(f, EV['eid.moon'], 20, EASE.out);
        return <AbsoluteFill style={{opacity: so('eid')}}>
          <svg width={720} height={1280} style={{position: 'absolute'}}>
            {Array.from({length: 30}, (_, i) => {
              const fill = prog(f, START.eid + 4 + i, 5), x = 120 + (i % 6) * 96, y = 560 + Math.floor(i / 6) * 70, rest = MISS.includes(i);
              return rest ? <circle key={i} cx={x} cy={y} r={20} fill="none" stroke={CREAM} strokeWidth={3} opacity={fill} />
                : <circle key={i} cx={x} cy={y} r={20 * (0.5 + 0.5 * fill)} fill={GOLD} opacity={0.25 + 0.75 * fill} />;
            })}
            <Cres id="eid" x={360} y={430 - 30 * moon} r={34} o={moon} />
          </svg>
          <Pill st={st} text="PERIOD DAYS · QADA PLANNED" x={360} y={940} o={prog(f, START.eid + 30, 8)} color={CREAM} />
          <Card st={st} text={cards[4]} at={[START.eid + 4, EV['eid.moon']]} out={END('eid')} />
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
