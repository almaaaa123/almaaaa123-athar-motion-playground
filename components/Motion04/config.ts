// Motion 04 — Karaoke caption bar + calendar counter + label pills. Reference: reel C, 0:02.80 – 0:07.00
import type {LookId} from '../shared/looks';

export type Motion04Props = {
  look: LookId;
  phrases: string; // one phrase per line; each word lights on its beat; *key words* use the keyword colour
  labels: string; // label pills, one per line (same order as phrases 2..n)
  week: string;
  calendarTitle: string;
  bg: string;
  wall: string;
  figure: string;
  green: string;
  orange: string;
  blue: string;
  red: string;
  keyword: string;
  calHeader: string;
};

export const motion04Defaults: Motion04Props = {
  look: 'reference',
  phrases: 'Week 1:\nBack against the wall,\narms up,\nslide them up and down.',
  labels: 'BACK ON THE WALL\nARMS UP\nSLIDE UP AND DOWN',
  week: 'WEEK 1',
  calendarTitle: '30 DAY CHALLENGE',
  bg: '#d0edd9',
  wall: '#a6d4b8',
  figure: '#3b5fd8',
  green: '#3cb56b',
  orange: '#f06a2a',
  blue: '#2f62e0',
  red: '#e8452c',
  keyword: '#f3f6f5',
  calHeader: '#cd3937',
};

export const motion04Meta = {
  id: 'Motion04',
  title: 'Caption bar, calendar & pills',
  durationInFrames: 126,
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'C', file: 'C.mp4', start: 2.8, end: 7.0},
  beats: {
    phraseStarts: [6, 20, 58, 80], // each phrase fades into the bar (4f)…
    wordGap: 5.5, // …then words turn white one after another (≈ speech rate)
    calendar: 10, // drop-in: scale .55→1, rotate −10°→−3°, overshoot (8f)
    days: [10, 28, 44, 58, 80, 92], // day number ticks 1,2,3… (pop 6f)
    weekPill: 11,
    markers: [24, 30, 38], // contact points on the wall pop top→bottom
    labelAt: [28, 59, 88], // label pill swaps: fades in at full size (5f), old one cuts 2f before
    slide: 88,
  },
};

// Athar looks follow the caption rule from the Athar guide: spoken line only, word by word at the top, key words in gold.
const atharPhrases = 'Week *1*:\nBack against the *wall*,\n*arms* up,\nslide them *up and down*.';
export const motion04Looks: Partial<Record<LookId, Partial<Motion04Props>>> = {
  reference: {phrases: motion04Defaults.phrases, bg: '#d0edd9', wall: '#a6d4b8', figure: '#3b5fd8', green: '#3cb56b', orange: '#f06a2a', blue: '#2f62e0', red: '#e8452c', keyword: '#f3f6f5', calHeader: '#cd3937'},
  'athar-night': {phrases: atharPhrases, wall: '#073224', figure: '#efe4d0', green: '#7a9a6a', orange: '#c9a45c', blue: '#1d5a45', red: '#b8743a', keyword: '#e8bf68', calHeader: '#c9a45c'},
  'athar-dawn': {phrases: atharPhrases, wall: '#3a2d55', figure: '#fff1dc', green: '#6c8a6e', orange: '#e39a5c', blue: '#5b3a5e', red: '#c9623f', keyword: '#ffd28a', calHeader: '#e39a5c'},
  'athar-paper': {phrases: atharPhrases, wall: '#e9dfcc', figure: '#7d8f6a', green: '#7d8f6a', orange: '#c38f34', blue: '#3f5a7a', red: '#b5562f', keyword: '#c38f34', calHeader: '#c38f34'},
};
