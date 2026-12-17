// Ramadan 01: "This Ramadan can feel different": an Athar app teaser built from the reel D techniques.
// 05 repetition + counter → years that never reach the tree; 07 labels → goals stack up, iftar worry struck;
// 06 zoom into the picture → a hedge maze, solved by one gold route; 08 new path wears in → 30 nights;
// 07 bubble flip → "Maybe next year." → "This Ramadan."; then a slow, honest CTA: Comment RAMADAN for early access.
// Timing is paced for a calm voice-over (~2.6 words/s) until the real VO exists; every beat lives here.
import type {LookId} from '../shared/looks';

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

// word-start frames per caption line (spoken pace), and the frame each line fades out
const L = (at: number[], out: number) => ({at, out});

export const ramadan01Meta = {
  id: 'Ramadan01',
  title: 'Ramadan teaser: this Ramadan can feel different',
  durationInFrames: 1095,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    lines: [
      L([4, 13, 26, 32, 38], 78),
      L([84, 90, 95, 99, 104, 112, 120, 125, 132, 139], 186),
      L([194, 202], 220),
      L([224, 232], 250),
      L([254, 263], 280),
      L([286, 292, 298, 309, 314, 318, 323, 330], 364),
      L([374, 380, 388, 395, 400], 424),
      L([428, 435, 441, 446, 452, 455, 459, 465], 504),
      L([512, 518, 526, 532, 540, 547, 552, 558, 564, 568, 573, 577], 640),
      L([690, 697, 708, 713, 718], 784),
      L([800, 806, 814, 824, 829, 836], 878),
      L([890, 898, 906, 912, 917, 922, 928, 934, 946, 952, 960], 1006),
      L([1012, 1020, 1032, 1038], 9999),
    ],
    // scene 1: one walk per past year, each a little faster; it fades before the tree
    walks: [[2, 26], [30, 50], [54, 70], [74, 94]] as [number, number][],
    yearAt: [0, 30, 54, 74],
    thisYear: 104, // year turns gold, tags THIS YEAR + IN N DAYS
    counterOut: 186,
    // scene 2: goals drop in as they are said; each one slows the next walk
    walk5: 190, // starts with the first goal
    goals: [196, 226, 256, 330],
    strike: 340,
    goalsOut: 360,
    // scene 3: dive into the tree's glow → the planned route
    dive: [362, 374],
    fieldIn: [368, 378],
    lost: [380, 424], // faint footsteps wander in and hit a dead end
    lostFade: [430, 446],
    route: [446, 480], // "figure it all out": the gold route draws through the maze in one stroke
    stops: [482, 488, 494, 500],
    // scene 4: glowing footprints walk the route, 30 nights
    walk6: [512, 620],
    nightsIn: 514,
    glowOut: [624, 652], // light swells at the top, back to the tree
    // scene 5: bubble flip
    wide: 648,
    bubble: 662,
    flip: 691, // squash 3f, swap, open 4f
    bubbleOut: 786, // "This Ramadan." holds ~3 s: a pause before any ask
    // scene 6: CTA, slowed down (authority → reciprocity → low friction → real urgency → see it done)
    box: 892, // comment box rises with "Comment"
    typing: [900, 958], // R-A-M-A-D-A-N typed slowly, letter by letter
    ready: 960, // Post turns gold and breathes until it is pressed
    post: 1016, // pressed on "That's it"
    posted: 1022, // the comment appears as posted…
    heart: 1034, // …and gets a gold heart
    chip: 972, // RAMADAN IN N DAYS on "before Ramadan starts"
    brand: 1046,
  },
};

export const ramadan01Looks = {'athar-night': {}};
