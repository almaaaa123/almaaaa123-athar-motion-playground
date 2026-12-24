// Big top captions in short chunks: the word being spoken sits in a gold box, words already said are bright, words still
// to come are dim. *Accent* words are gold. A chunk breaks at punctuation or after 4 words, and a chunk is on screen only
// while its words are spoken (the last one leaves at `out`), so nothing sits in a pause.
import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {Stage} from './paths';

type Word = {t: string; acc: boolean; at: number};

const parse = (text: string, at: number[]): Word[] => {
  let inAcc = false;
  return text.replace(/\//g, ' ').split(/\s+/).filter(Boolean).map((raw, i) => {
    const open = raw.startsWith('*'), close = raw.replace(/[.,?!]+$/, '').endsWith('*');
    if (open) inAcc = true;
    const w = {t: raw.replace(/\*/g, ''), acc: inAcc, at: at[Math.min(i, at.length - 1)] ?? 0};
    if (close) inAcc = false;
    return w;
  });
};
const chunks = (ws: Word[], max = 4) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  ws.forEach((w) => {
    cur.push(w);
    if (cur.length >= max || /[.,?!]$/.test(w.t)) { out.push(cur); cur = []; }
  });
  if (cur.length) out.push(cur);
  // fold a lone short last word into the chunk before it
  if (out.length > 1 && out[out.length - 1].length === 1 && out[out.length - 2].length < 4) out[out.length - 2].push(...out.pop()!);
  return out;
};

export const BoxCap: React.FC<{st: Stage; text: string; at: number[]; out: number; y?: number; size?: number}> = ({st, text, at, out, y = 190, size = 50}) => {
  const f = useCurrentFrame();
  const cs = chunks(parse(text, at));
  const ci = cs.findIndex((c, i) => f >= c[0].at - 1 && (i === cs.length - 1 ? f < out + 6 : f < cs[i + 1][0].at - 1));
  if (ci < 0) return null;
  const c = cs[ci];
  const start = c[0].at;
  const inT = interpolate(f, [start - 1, start + 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const outT = ci === cs.length - 1 ? interpolate(f, [out, out + 5], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  // the boxed word: the last word whose time has come
  let cur = 0;
  c.forEach((w, k) => { if (f >= w.at) cur = k; });
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center',
      gap: '4px 14px', opacity: inT * outT, transform: `translateY(${(1 - inT) * 14}px)`, fontFamily: st.serif, fontWeight: 700, fontSize: size,
      lineHeight: 1.15, letterSpacing: '-0.01em', textShadow: '0 2px 18px rgba(0,0,0,0.55)'}}>
      {c.map((w, k) => {
        const said = f >= w.at, on = k === cur && said;
        const color = w.acc ? (said ? st.accent : '#7d6a3f') : said ? st.text : '#5f8c7a';
        const pop = on ? interpolate(f, [w.at, w.at + 3, w.at + 7], [0.92, 1.06, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
        return (
          <span key={k} style={{position: 'relative', color, transform: `scale(${pop})`, display: 'inline-block', padding: '0 6px'}}>
            {on && <span style={{position: 'absolute', inset: '-2px -2px -4px -2px', border: `2.5px solid ${st.accent}`, borderRadius: 10,
              background: 'rgba(232,191,104,0.12)', boxShadow: '0 0 16px rgba(232,191,104,0.35)'}} />}
            <span style={{position: 'relative'}}>{w.t}</span>
          </span>
        );
      })}
    </div>
  );
};
