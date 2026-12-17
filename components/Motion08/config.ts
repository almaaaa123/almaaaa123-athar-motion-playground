// Motion 08 — Reverse: walk somewhere else, the old path closes. Reference: reel D, 0:37.00 – 0:44.00
import type {LookId} from '../shared/looks';

export type Motion08Props = {
  look: LookId;
  lines: string; // 6 captions
  bubble: string;
  tagNew: string;
  tagOld: string;
  accent: string;
};

const s = (sec: number) => Math.round((sec - 37.0) * 30);
const w = (sec: number) => Math.max(0, s(sec) - 3);

export const motion08Defaults: Motion08Props = {
  look: 'reference',
  lines: ['So when that thought/*shows up,*', '*don\'t* follow it.', 'Go *somewhere else.*', '*On purpose.*', 'Every time/you *skip* it,', 'it *closes*/a little.'].join('\n'),
  bubble: 'you overthink everything.',
  tagNew: 'SOMEWHERE ELSE',
  tagOld: 'CLOSING',
  accent: '#e2b566',
};

export const motion08Meta = {
  id: 'Motion08',
  title: 'New path, old path closes',
  durationInFrames: s(44.0),
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'D', file: 'D.mp4', start: 37.0, end: 44.0},
  beats: {
    lines: [
      {at: [-9, -6, -3, w(37.2), w(37.4), w(37.8)], out: s(38.0)},
      {at: [w(38.2), w(38.55), w(38.8)], out: s(39.05)},
      {at: [w(39.4), w(39.6), w(39.8)], out: s(40.3)},
      {at: [w(40.5), w(40.8)], out: s(41.2)},
      {at: [w(41.6), w(41.8), w(42.0), w(42.2), w(42.5)], out: s(42.8)},
      {at: [w(42.9), w(43.0), w(43.5), w(43.7)], out: 999},
    ],
    walk1: [0, s(38.2)], // up the old path to the fork, then stop
    bubble: s(37.4),
    bubbleDim: s(38.4),
    cross: s(38.2), // ✗ on the old path
    tagNew: s(39.6),
    preview: [s(40.5), s(41.2)], // dashed route ahead of the walker
    walk2: [s(39.6), s(41.1)], // off the path, up the new branch
    walk3: [s(41.75), s(42.75)], // second time down the new branch
    tagOld: s(43.0),
    close: [s(43.0), s(44.0)], // old branch above the fork dims and narrows
  },
};

export const motion08Looks: Partial<Record<LookId, Partial<Motion08Props>>> = {
  'athar-night': {accent: '#e8bf68'},
};
