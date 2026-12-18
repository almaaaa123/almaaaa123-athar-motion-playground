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
    // ONE continuous Kokoro recording (tools/tts/time_ramadan01.py → vo.ts). Every caption appears on the frame its
    // spoken line starts and is gone by the frame it ends; every scene beat is measured from the voice:
    // scene 1: one walk per past year, the year turns gold on "the one" (yearAt, walks, thisYear, counterOut)
    // scene 2: goal pills land as they are said, the last struck on "iftar" (walk5, goals, strike)
    // scene 3: "But imagine": dive into the tree's glow → the maze and its planned route (dive … stops)
    // scene 4: glowing footprints walk the route, 30 nights (walk6, nightsIn)
    // scene 5: back on the hill; "Maybe next year." bubble flips on "This Ramadan" (glowOut, wide, bubble, flip)
    // scene 6: CTA (box, typing, ready, chip, post, posted, heart, brand); the end frame holds to 38.0 s
    lines: VO_LINES,
    ...VO_BEATS,
  },
};

export const ramadan01Looks = {'athar-night': {}};
