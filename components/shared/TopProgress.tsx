import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from './fonts';
import {clamp, EASE, prog} from './anim';

/** Series progress bar + section label + "01 / 22" counter (reels A and B). */
export const TopProgress: React.FC<{
  label: string; index?: number; total?: number; from: number; to: number; start: number; grow?: number;
  y?: number; gold?: string; track?: string; labelColor?: string; showCount?: boolean; font?: string;
}> = ({label, index = 1, total = 22, from, to, start, grow = 18, y = 115, gold = '#d7b06e', track = 'rgba(120,98,80,0.45)', labelColor = '#968b89', showCount = true, font = FONT.mono}) => {
  const frame = useCurrentFrame();
  const o = prog(frame, start, 6);
  const w = interpolate(frame, [start, start + grow], [from, to], {...clamp, easing: EASE.inOut});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, opacity: o}}>
      <div style={{height: 4, borderRadius: 2, background: track}}>
        <div style={{height: 4, borderRadius: 2, width: `${w * 100}%`, background: gold}} />
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 16, fontFamily: font, fontSize: 17, letterSpacing: '0.18em', color: labelColor}}>
        <span>{label}</span>
        {showCount && <span><b style={{color: gold}}>{String(index).padStart(2, '0')}</b> / {total}</span>}
      </div>
    </div>
  );
};
