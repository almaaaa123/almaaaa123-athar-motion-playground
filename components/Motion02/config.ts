// Motion 02 — Layered icon build + tip-to-tip hand-off. Reference: reel A, 0:03.33 – 0:07.67
import type {LookId} from '../shared/looks';

export type Motion02Props = {
  look: LookId;
  headline: string;
  source: string;
  label: string;
  nextHeadline: string;
  nextSource: string;
  text: string;
  accent: string;
  sun: string;
  card: string;
  line: string;
  bg: string;
};

export const motion02Defaults: Motion02Props = {
  look: 'reference',
  headline: 'Wake for *Fajr*',
  source: 'JĀMIʿ AT-TIRMIDHĪ 1212',
  label: 'BODY & SLEEP',
  nextHeadline: 'Sleep early / after *ʿIshāʾ*',
  nextSource: 'ṢAḤĪḤ AL-BUKHĀRĪ 568',
  text: '#f0e4d9',
  accent: '#d6ae6c',
  sun: '#e2b15f',
  card: '#6b2424',
  line: '#9a7449',
  bg: '#151013',
};

export const motion02Meta = {
  id: 'Motion02',
  title: 'Layered icon build',
  durationInFrames: 130,
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'A', file: 'A.mp4', start: 3.33, end: 7.67},
  beats: {
    bar: 0, // progress bar + label fade in, fill grows to 1/22 (12f)
    words: [4, 4, 9], // "Wake" "for" | "Fajr"
    sunRise: [7, 34], // sun rises from behind the horizon (masked), quad ease-out
    card: 18, // prayer-mat card fades + lifts 10px (7f)
    rays: 26, // 9 rays draw left→right, 1.6f apart, 7f each
    source: 30, // citation pill (5f)
    out: 67, // whole tip fades (12f), overlapping the next headline — a soft crossfade
    next: 72, // next tip: counter 02/22, headline, moon
    nextWords: [72, 72, 77, 83],
    moon: 76, // moon fades in from dim bronze to gold + scales 0.88→1 (16f — it 'dawns')
    lamp: 88, // lamp fades in (10f)
    sparkles: 84, // 4 sparkles pop, 3f apart
    nextSource: 104,
  },
};

export const motion02Looks: Partial<Record<LookId, Partial<Motion02Props>>> = {
  reference: {text: '#f0e4d9', accent: '#d6ae6c', sun: '#e2b15f', card: '#6b2424', line: '#9a7449', bg: '#151013'},
  'athar-night': {text: '#f5f1e8', accent: '#e8bf68', sun: '#f3d08a', card: '#0e4a39', line: '#c9a45c', bg: '#021510'},
  'athar-dawn': {text: '#fff8ef', accent: '#ffd28a', sun: '#fff1c9', card: '#5b3a5e', line: '#ffd28a', bg: '#1b1934'},
  'athar-paper': {text: '#262019', accent: '#c38f34', sun: '#e0a63e', card: '#7d8f6a', line: '#262019', bg: '#f4eee2'},
};
