// Moon 01: "Why Ramadan moves": an app reel for Athar ahead of Ramadan 1448, with no voice and no music: the story
// is told by on-screen text, and every beat has a sound made in code (tools/sfx/moon01.py, which also writes the timing).
// Beats: hook (Ramadan comes 11 days earlier, every year) · 2026 vs 2027 · the sun's 365 · the moon's 354 · 11 days
// short, so Ramadan steps back · 33 years through every season · 2030: twice · and no one tells women this · period
// days are made up before the next Ramadan · which comes 11 days sooner · Athar tracks the cycle and counts the days owed ·
// Comment RAMADAN for early access; it loops.
// Dates: Umm al-Qura calendar (1 Ramadan 1447 = 18 Feb 2026, 1448 = 8 Feb 2027, 1451 = 5 Jan 2030, 1452 = 26 Dec 2030,
// 1449 = 28 Jan 2028; twice in 1997: 10 Jan and 30 Dec). Making up fasts before the next Ramadan: Sahih al-Bukhari 1950.
import type {LookId} from '../shared/looks';
import {TOTAL, START} from './timeline';

export type Moon01Props = {
  look: LookId;
  cards: string; // 12 text cards, one per beat: '/' = new line, *gold*
  sourceDates: string;
  source2030: string;
  sourceQada: string;
  accent: string;
};

export const moon01Defaults: Moon01Props = {
  look: 'athar-night',
  cards: [
    'Ramadan comes *11 days* earlier./*Every year.*',
    '2026: *18 Feb* → 2027: *8 Feb*',
    'Your calendar follows/the *sun*',
    'The Islamic calendar/follows the *moon*',
    '*11 days* short./So Ramadan steps back.',
    '*33 years* to pass/through every season',
    'In *2030,* Ramadan comes *twice.*/January *and* December.',
    'And no one tells/*women* this:',
    'Period days missed in Ramadan/are made up *before the next one*',
    '…which comes/*11 days sooner*',
    '*Athar* tracks your cycle/and counts the days you owe',
    'Comment *RAMADAN*/for early access',
  ].join('\n'),
  sourceDates: 'Umm al-Qura calendar · dates depend on the moon sighting',
  source2030: '1 Ramadan 1451 ≈ 5 Jan 2030 · 1 Ramadan 1452 ≈ 26 Dec 2030 · last time: 1997 · Umm al-Qura estimates',
  sourceQada: 'Sahih al-Bukhari 1950 · ʿĀʾishah made up her missed fasts in Shaʿbān, before the next Ramadan',
  accent: '#e8bf68',
};

export const moon01Meta = {
  id: 'Moon01',
  title: 'Why Ramadan moves: an Athar app reel, text and sounds only',
  durationInFrames: TOTAL,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: [], sentences: Object.values(START)},
};

export const moon01Looks = {'athar-night': {}};
