// Motion 06 — Zoom into the same picture, then one walk. Reference: reel D, 0:10.40 – 0:15.00
import type {LookId} from '../shared/looks';

export type Motion06Props = {
  look: LookId;
  lines: string; // 3 captions, one per line
  tag: string;
  accent: string;
};

// frames are relative to 0:10.40 in the reel; word beats ~0.1s before the measured mid-reveal
const s = (sec: number) => Math.round((sec - 10.4) * 30);
const w = (sec: number) => Math.max(0, s(sec) - 3);

export const motion06Defaults: Motion06Props = {
  look: 'reference',
  lines: ['Picture a field/of *tall grass.*', 'Walk across it/*once...*', 'and you can/*barely* tell.'].join('\n'),
  tag: 'ONCE',
  accent: '#e2b566',
};

export const motion06Meta = {
  id: 'Motion06',
  title: 'Zoom into the picture + one walk',
  durationInFrames: s(15.0),
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'D', file: 'D.mp4', start: 10.4, end: 15.0},
  beats: {
    lines: [
      {at: [0, w(10.62), w(10.85), w(11.1), w(11.3), w(11.5)], out: s(12.2)},
      {at: [w(12.4), w(12.75), w(12.95), w(13.2)], out: s(13.75)},
      {at: [w(14.0), w(14.05), w(14.2), w(14.4), w(14.62)], out: 999},
    ],
    zoom: [0, s(10.52)], // head scene pushes into the circle fast and blurs (reel: 10.35–10.5)
    fieldIn: [s(10.45), s(10.6)], // blurred field takes over…
    settle: s(10.85), // …and sharpens / settles from 1.12× to 1×
    walk: [s(12.55), s(13.75)], // walker crosses bottom-left → top
    walkOut: s(13.6),
    tag: s(13.2),
    trailFade: [s(13.7), s(14.6)], // the trail almost disappears: "you can barely tell"
  },
};

export const motion06Looks: Partial<Record<LookId, Partial<Motion06Props>>> = {
  'athar-night': {accent: '#e8bf68'},
};
