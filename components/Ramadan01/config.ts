// Ramadan 01: "This Ramadan can feel different": an Athar app teaser built from the reel D techniques.
// 05 repetition + counter → years that never reach the tree; 07 labels → goals stack up, iftar worry struck;
// 06 zoom into the picture → a hedge maze, solved by one gold route; 08 new path wears in → 30 nights;
// 07 bubble flip → "Maybe next year." → "This Ramadan."; then a slow, honest CTA: Comment RAMADAN for early access.
// Voice-over: Kokoro af_heart (tools/tts). Captions and the key beats follow it via vo.ts; the other beats live here.
import type {LookId} from '../shared/looks';
import {VO_BEATS, VO_DURATION, VO_LINES} from './vo';

export type Ramadan01Props = {
  look: LookId;
  lines: string; // 13 captions, one per line (*accent*, / = new line)
  years: string; // past Ramadans, comma separated (each walk fades before the tree)
  thisYear: string;
  daysLeft: number;
  goals: string; // 4 pills; the last is struck through
  stops: string; // 4 waypoints on the planned route
  bubbleFrom: string;
  bubbleTo: string;
  keyword: string;
  brand: string;
  accent: string;
};

export const ramadan01Defaults: Ramadan01Props = {
  look: 'athar-night',
  lines: [
    'Every *Ramadan,*/you tell yourself',
    'this will be the one where/you become more *intentional.*',
    'More *ibadah.*',
    'More *movement.*',
    'Better *routines.*',
    'Less time wondering/what to make for *iftar.*',
    'But imagine going/into *Ramadan*',
    'without having to/*figure it all out* yourself.',
    'And actually leaving it/feeling like you/*made the most of it.*',
    '*This Ramadan*/can feel different.',
    "I'm building *Athar*/for exactly this.",
    "Comment *RAMADAN* and/I'll send you *early access*/before Ramadan starts.",
    'One word. *That\'s it.*',
  ].join('\n'),
  years: '2023,2024,2025,2026',
  thisYear: '2027',
  daysLeft: 53,
  goals: 'MORE IBADAH,MORE MOVEMENT,BETTER ROUTINES,WHAT\'S FOR IFTAR?',
  stops: 'SUHOOR,IBADAH,MOVE,IFTAR',
  bubbleFrom: 'Maybe next year.',
  bubbleTo: 'This Ramadan.',
  keyword: 'RAMADAN',
  brand: 'Athar · grow with intention',
  accent: '#e8bf68',
};


export const ramadan01Meta = {
  id: 'Ramadan01',
  title: 'Ramadan teaser: this Ramadan can feel different',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // captions are timed to the Kokoro voice-over (tools/tts/time_ramadan01.py → vo.ts)
    lines: VO_LINES,
    // scene 1: one walk per past year, each a little faster; it fades before the tree
    walks: [[2, 26], [30, 50], [54, 70], [74, 94]] as [number, number][],
    yearAt: [0, 30, 54, 74],
    thisYear: 104, // year turns gold, tags THIS YEAR + IN N DAYS
    counterOut: 186,
    // scene 2: goals drop in as they are said; each one slows the next walk
    walk5: 190, // starts with the first goal
    // scene 3: dive into the tree's glow → the planned route
    // scene 4: glowing footprints walk the route, 30 nights
    // scene 5: bubble flip
    // scene 6: CTA, slowed down (authority → reciprocity → low friction → real urgency → see it done)
    // everything from the goals on follows the voice (goals, strike, dive, maze, walk, glow, bubble flip, CTA): see vo.ts
    ...VO_BEATS,
  },
};

export const ramadan01Looks = {'athar-night': {}};
