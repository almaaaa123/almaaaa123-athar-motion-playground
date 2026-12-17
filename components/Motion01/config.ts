// Motion 01 — Count-up ring intro. Reference: reel A, 0:00.00 – 0:03.50
import type {LookId} from '../shared/looks';

export type Motion01Props = {
  look: LookId;
  headline: string;
  count: number;
  unit: string;
  bg: string;
  text: string;
  accent: string;
  star: string;
  line: string;
};

export const motion01Defaults: Motion01Props = {
  look: 'reference',
  headline: 'Islamic ways / to get *smarter*',
  count: 24,
  unit: 'WAYS',
  bg: '#151013',
  text: '#f0e4d9',
  accent: '#d6ae6c',
  star: '#f6dcb6',
  line: '#a9834f',
};

export const motion01Meta = {
  id: 'Motion01',
  title: 'Count-up ring intro',
  durationInFrames: 110,
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'A', file: 'A.mp4', start: 0.0, end: 3.73},
  // frame numbers, measured from the reference at 30 fps
  beats: {
    words: [11, 11, 19, 19, 26], // "Islamic ways" | "to get" | "smarter"
    countStart: 8, // dim "0" appears
    countFrom: 12,
    countEnd: 50, // lands on the final number (gentle S-curve, almost linear)
    ringStart: 5, // the ring is its own track: it starts BEFORE the count…
    ringEnd: 48, // …and closes just before the count lands
    unitIn: 40,
    exitDim: 96, // everything drops to ~45% opacity
    exitLine: 96, // horizon line wipes out from the centre (8f)
    exitOut: 100, // remaining layers fade to 0 (4f), line stays
  },
};

// Phase 2 colour presets per look (structure comes from the look itself)
export const motion01Looks: Partial<Record<LookId, Partial<Motion01Props>>> = {
  reference: {bg: '#151013', text: '#f0e4d9', accent: '#d6ae6c', star: '#f6dcb6', line: '#a9834f'},
  'athar-night': {bg: '#021510', text: '#f5f1e8', accent: '#e8bf68', star: '#fff4d6', line: '#c9a45c'},
  'athar-dawn': {bg: '#1b1934', text: '#fff8ef', accent: '#ffd28a', star: '#fff1cf', line: '#ffd28a'},
  'athar-paper': {bg: '#f4eee2', text: '#262019', accent: '#c38f34', star: '#c38f34', line: '#c9a96e'},
};
