// Sell 01: Athar app sales reel for Ramadan early access. Text and synthesised sounds, no voice or music.
// Built on Cashvertising lessons (documentation/Sell01.md): biggest benefit in the headline at frame 0 · a mental movie
// (3:40 am, suhoor done, period tomorrow) · the product in use (the real Athar UI: workout, meal ideas, period-days corner, qada) · benefits, not
// features · extreme specificity (5 prayers · 30 days · 1 cycle · 0 guilt) · the positive end result (Eid, never behind) ·
// one easy action (Comment RAMADAN). No deadline is claimed: none is confirmed.
import type {LookId} from '../shared/looks';
import {TOTAL, START} from './timeline';

export type Sell01Props = {look: LookId; cards: string; accent: string};

export const sell01Defaults: Sell01Props = {
  look: 'athar-night',
  cards: [
    'Plan Ramadan around your cycle./*Not against it.*',
    '*3:40 am.* Suhoor\'s done./Your period starts *tomorrow.*',
    'Athar plans your/*period days*',
    '5 prayers · 30 days · 1 cycle./*0 guilt.*',
    'Eid arrives./You never *fell behind.*',
    '',
    'Comment *RAMADAN*/for early access',
  ].join('\n'),
  accent: '#e8bf68',
};

export const sell01Meta = {
  id: 'Sell01',
  title: 'Athar app sales reel: plan Ramadan around your cycle',
  durationInFrames: TOTAL,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: [], sentences: Object.values(START)},
};

export const sell01Looks = {'athar-night': {}};
