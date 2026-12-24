// Sell 02: Athar app sales reel, Ramadan moving through the year. Text and synthesised sounds, no voice or music.
// Open loop: the hook says this Ramadan's date won't come back for 33 years; the reel teaches why (the lunar year is
// 11 days shorter) and closes the loop when the crescent walks every season and lands back in February 2060.
// Then the Cashvertising sales beats: a felt difference (short winter fasts, long summer fasts), the product in use
// (Athar's real home screen look), the end result (ready in any season) and one action (Comment RAMADAN).
import type {LookId} from '../shared/looks';
import {TOTAL, START} from './timeline';

export type Sell02Props = {look: LookId; cards: string; accent: string};

export const sell02Defaults: Sell02Props = {
  look: 'athar-night',
  cards: [
    "This Ramadan's date/won't come back for *33 years.*",
    "Because the moon's year is/*11 days shorter* than ours.",
    'So Ramadan walks back/through *every season.*',
    'Short *winter* fasts./Long *summer* fasts.',
    'Athar plans *this* Ramadan/around *your* cycle',
    "Whatever season it lands in,/*you're ready.*",
    'Comment *RAMADAN*/for early access',
  ].join('\n'),
  accent: '#e8bf68',
};

export const sell02Meta = {
  id: 'Sell02',
  title: 'Athar app sales reel: Ramadan moving through the year',
  durationInFrames: TOTAL,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: [], sentences: Object.values(START)},
};

export const sell02Looks = {'athar-night': {}};
