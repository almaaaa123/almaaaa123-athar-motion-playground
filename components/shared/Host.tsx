import React from 'react';
import {Img, useCurrentFrame} from 'remotion';
import {EASE, prog} from './anim';
import armsUp from './host/arms-up.webp';
import lungePresent from './host/lunge-present.webp';
import squatPresent from './host/squat-present.webp';
import clipboardCheer from './host/clipboard-cheer.webp';

/** Alma's host character: cut-outs of the poses she supplied (width / height of each cut-out). */
export const HOST_POSES = {
  'arms-up': {src: armsUp, aspect: 539 / 1078},
  'lunge-present': {src: lungePresent, aspect: 620 / 1005},
  'squat-present': {src: squatPresent, aspect: 550 / 1030},
  'clipboard-cheer': {src: clipboardCheer, aspect: 372 / 1046},
} as const;
export type HostPose = keyof typeof HOST_POSES;

/**
 * Spotlit host cut-out. Rises in (12f), breathes with a slow 3px bob, fades out at `exit`.
 * `x` = horizontal centre, `bottom` = where her feet stand, `h` = figure height (720×1280 space).
 */
export const Host: React.FC<{
  pose: HostPose; x: number; bottom: number; h: number;
  enter?: number; exit?: number; flip?: boolean; glow?: string;
}> = ({pose, x, bottom, h, enter, exit, flip, glow = 'rgba(255,232,170,.20)'}) => {
  const f = useCurrentFrame();
  const tin = enter === undefined ? 1 : prog(f, enter, 12, EASE.out);
  const tout = exit === undefined ? 0 : prog(f, exit, 8, EASE.inOut);
  const o = tin * (1 - tout);
  if (o <= 0) return null;
  const {src, aspect} = HOST_POSES[pose];
  const w = h * aspect;
  const bob = Math.sin((f / 30) * Math.PI * 0.9) * 3;
  return (
    <div style={{position: 'absolute', left: x - w / 2, top: bottom - h, width: w, height: h, opacity: o,
      transform: `translateY(${(1 - tin) * 40 + tout * 10}px) scale(${0.96 + 0.04 * tin})`, transformOrigin: '50% 100%'}}>
      {/* spotlight behind her */}
      <div style={{position: 'absolute', left: -w * 0.45, right: -w * 0.45, top: -h * 0.04, bottom: -h * 0.04,
        background: `radial-gradient(ellipse 50% 50% at 50% 52%, ${glow}, transparent 72%)`}} />
      {/* contact shadow */}
      <div style={{position: 'absolute', left: w * 0.08, right: w * 0.08, bottom: -h * 0.025, height: h * 0.05, borderRadius: '50%',
        background: 'radial-gradient(ellipse at center, rgba(0,0,0,.5), transparent 70%)'}} />
      <Img src={src} style={{position: 'absolute', left: 0, top: bob, width: '100%', height: '100%',
        transform: flip ? 'scaleX(-1)' : undefined, filter: 'drop-shadow(0 0 10px rgba(255,240,205,.30))'}} />
    </div>
  );
};
