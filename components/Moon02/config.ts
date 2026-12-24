// Moon 02: v2 of "Why Ramadan moves", tightened for retention after reviewing Moon01. Text and sounds only, no voice or music.
// Changes from v1: the hook is personal and on screen from frame 0 (your qada deadline gets 11 days shorter, every year);
// an open loop ("in 2030 it gets strange") is paid off later; sun vs moon is one race (365 vs 354); new research beat:
// Ramadan fasting can shift your period (Yavangi et al. 2013: irregular cycles 11.3% before, 30% during, 16.3% after
// Ramadan, 80 students); 35.5 s instead of 42.5. Timing and sounds: tools/sfx/moon02.py.
import type {LookId} from '../shared/looks';
import {TOTAL, START} from './timeline';

export type Moon02Props = {
  look: LookId;
  cards: string; // 10 text cards: '/' = new line, *gold*
  sourceDates: string;
  source2030: string;
  sourceShift: string;
  sourceQada: string;
  accent: string;
};

export const moon02Defaults: Moon02Props = {
  look: 'athar-night',
  cards: [
    'Your qada deadline gets/*11 days* shorter. *Every year.*',
    'And in *2030,*/it gets strange.',
    'Your calendar has *365* days./Ramadan\'s has *354.*',
    'So Ramadan walks through/*every season* in 33 years',
    'In *2030,* Ramadan comes *twice.*/January *and* December.',
    'And fasting can/*shift your period*',
    'Every period day/is a day to *make up*',
    'before a Ramadan/*11 days closer*',
    '*Athar* tracks your cycle/and counts the days you owe',
    'Comment *RAMADAN*/for early access',
  ].join('\n'),
  sourceDates: 'Umm al-Qura calendar · dates depend on the moon sighting',
  source2030: '1 Ramadan 1451 ≈ 5 Jan 2030 · 1 Ramadan 1452 ≈ 26 Dec 2030 · last time: 1997 · Umm al-Qura estimates',
  sourceShift: 'Yavangi et al., 2013 · 80 university students · a small study · Educational, not medical advice.',
  sourceQada: 'Sahih al-Bukhari 1950 · ʿĀʾishah made up her missed fasts in Shaʿbān, before the next Ramadan',
  accent: '#e8bf68',
};

export const moon02Meta = {
  id: 'Moon02',
  title: 'Why Ramadan moves v2: qada hook first, period-shift study',
  durationInFrames: TOTAL,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: [], sentences: Object.values(START)},
};

export const moon02Looks = {'athar-night': {}};
