import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT} from './fonts';
import {clamp, mixColor, prog} from './anim';
import {parseHeadline} from './text';
import {interpolate} from 'remotion';

export type HeadlineProps = {
  text: string; // markup: *accent*, / = line break
  start: number; // frame the first word starts
  stagger?: number; // frames between words (ignored for words listed in `at`)
  at?: number[]; // optional explicit start frame per word (spoken timing)
  y: number; // centre of first line (px, 720×1280 canvas)
  size?: number;
  lineHeight?: number;
  color?: string;
  dimColor?: string; // colour a word passes through while arriving
  accentColor?: string;
  accentFont?: 'serif' | 'same';
  family?: string;
  weight?: number;
  exitAt?: number; // frame to start fading out
  exitDur?: number;
  accentFamily?: string; // Phase 2 looks: font for the emphasis word
  accentItalic?: boolean;
  accentScale?: number;
  accentWeight?: number;
};

/**
 * Reel A / B headline technique: each word arrives on its spoken beat.
 * A word fades in (3f) already visible as a dim grey, then warms to full white (≈6f).
 * The accent word swaps typeface (italic serif) and colour (gold), so emphasis is
 * carried by *type*, not by size — the line keeps its rhythm.
 */
export const Headline: React.FC<HeadlineProps> = ({
  text, start, stagger = 3, at, y, size = 58, lineHeight = 1.26,
  color = '#f2e7dc', dimColor = '#6d635b', accentColor = '#d6ae6c',
  accentFont = 'serif', family = FONT.sans, weight = 600, exitAt, exitDur = 6,
  accentFamily = FONT.serif, accentItalic = true, accentScale = 1.18, accentWeight = 400,
}) => {
  const frame = useCurrentFrame();
  const tokens = parseHeadline(text);
  const lines = Math.max(...tokens.map((t) => t.line), 0) + 1;
  const exit = exitAt === undefined ? 1 : 1 - prog(frame, exitAt, exitDur);

  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y - (size * lineHeight) / 2, opacity: exit}}>
      {Array.from({length: lines}).map((_, li) => (
        <div key={li} style={{textAlign: 'center', height: size * lineHeight, lineHeight: `${size * lineHeight}px`, whiteSpace: 'nowrap'}}>
          {tokens.map((t, i) => {
            if (t.line !== li) return null;
            const s = at?.[i] ?? start + i * stagger;
            const o = interpolate(frame, [s, s + 3], [0, 1], clamp);
            const warm = prog(frame, s, 7);
            const serif = t.accent && accentFont === 'serif';
            return (
              <span key={i} style={{
                opacity: o,
                color: mixColor(dimColor, t.accent ? accentColor : color, warm),
                fontFamily: serif ? accentFamily : family,
                fontStyle: serif && accentItalic ? 'italic' : 'normal',
                fontWeight: serif ? accentWeight : weight,
                fontSize: serif ? size * accentScale : size,
                letterSpacing: serif ? 0 : '-0.01em',
                marginRight: size * 0.26,
                display: 'inline-block',
              }}>{t.text}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Reel B technique: character-by-character typewriter, accent words highlighted in colour. */
export const TypeHeadline: React.FC<{
  text: string; start: number; cps?: number; y: number; size?: number; color?: string;
  accentColor?: string; accentItalic?: boolean; family?: string; weight?: number; exitAt?: number; exitDur?: number; accentFamily?: string;
}> = ({text, start, cps = 30, y, size = 44, color = '#efe9e2', accentColor = '#ffe2a0', accentItalic = false,
  family = FONT.grotesk, weight = 700, exitAt, exitDur = 5, accentFamily = FONT.serif}) => {
  const frame = useCurrentFrame();
  const tokens = parseHeadline(text);
  const lines = Math.max(...tokens.map((t) => t.line), 0) + 1;
  // frames per character: cps characters per second at 30fps
  const shown = Math.max(0, Math.floor(((frame - start) * cps) / 30));
  const exit = exitAt === undefined ? 1 : 1 - prog(frame, exitAt, exitDur);
  let used = 0;
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: y - size * 0.62, opacity: exit}}>
      {Array.from({length: lines}).map((_, li) => (
        <div key={li} style={{textAlign: 'center', fontFamily: family, fontWeight: weight, fontSize: size, lineHeight: 1.24, color, whiteSpace: 'pre'}}>
          {tokens.filter((t) => t.line === li).map((t, i) => {
            const word = t.text + ' ';
            const vis = Math.max(0, Math.min(word.length, shown - used));
            used += word.length;
            return (
              <span key={i} style={{color: t.accent ? accentColor : color, fontStyle: t.accent && accentItalic ? 'italic' : 'normal',
                fontFamily: t.accent && accentItalic ? accentFamily : family, fontWeight: t.accent && accentItalic ? 500 : weight}}>
                {word.slice(0, vis)}
                {/* invisible remainder keeps the centred line from shifting while it types */}
                <span style={{opacity: 0}}>{word.slice(vis)}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
