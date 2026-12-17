// Motion 03 — Light-point convergence transition. Reference: reel B, 0:00.00 – 0:07.00
import type {LookId} from '../shared/looks';

export type Motion03Props = {
  look: LookId;
  headline: string;
  sub: string;
  label: string;
  nextHeadline: string;
  nextLabel: string;
  text: string;
  accent: string;
  light: string;
  rays: number;
};

export const motion03Defaults: Motion03Props = {
  look: 'reference',
  headline: 'Your skills are / *NOT* random.',
  sub: 'The Qur’an tells you what to do with them.',
  label: 'SKILLS & AMANAH',
  nextHeadline: 'That skill you overlook / might be an / *amanah* from Allah.',
  nextLabel: 'AMANAH',
  text: '#efe9e2',
  accent: '#ffe2a0',
  light: '#ffd98f',
  rays: 18,
};

export const motion03Meta = {
  id: 'Motion03',
  title: 'Light-point convergence',
  durationInFrames: 200,
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'B', file: 'B.mp4', start: 0.0, end: 6.67},
  beats: {
    type: 8, // headline types at ~26 chars/s
    hexes: 10, // 7 hexagons pop in, 4f apart
    goldHex: 40, // one hexagon fills gold (the "chosen" skill)
    sub: 36, // sub-line types at ~45 chars/s
    point: 104, // light point ignites at the centre
    raysGrow: [104, 150], // rays lengthen + brighten
    clear: 160, // text + hexagons fade (5f) — only the light remains
    solo: [165, 171], // ≈6 frames of the light alone
    next: 172, // envelope pops OUT of the light (6f); new headline types at ~34 chars/s
  },
};

export const motion03Looks: Partial<Record<LookId, Partial<Motion03Props>>> = {
  reference: {text: '#efe9e2', accent: '#ffe2a0', light: '#ffd98f'},
  'athar-night': {text: '#f5f1e8', accent: '#e8bf68', light: '#fff1c4'},
  'athar-dawn': {text: '#fff8ef', accent: '#ffd28a', light: '#fff0cc'},
  'athar-paper': {text: '#262019', accent: '#c38f34', light: '#e0a63e'},
};
