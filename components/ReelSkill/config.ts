// Reel skill: twelve finishing techniques and nine storytelling moves, each shown as a labelled 3-second chapter in Athar Night.
// The techniques themselves live in components/shared/reelSkill.tsx so any reel can import them.
import type {LookId} from '../shared/looks';

export type ReelSkillProps = {
  look: LookId;
  matteWord: string; // 06 track matte: the word the next scene comes through
  revealA: string; // 09 mask reveal: first word
  revealB: string; // 09 mask reveal: gold word that rises from behind the line
  splitLine: string; // 10 split text (*accent*)
  exerciseA: string; // 08 glitch: exercise before
  exerciseB: string; // 08 glitch: exercise after
  stops: string; // 12 glow: three pills
  grain: number; // 11 grain strength (0.05–0.09 reads as texture)
  objectionLabel: string; // 13 objection hook: small label
  objection: string; // 13 objection hook: what she has been told (a statement, / = new line)
  reframe: string; // 14 validate → reframe: the gold reframe line
  objectWord: string; // 15 the word that becomes the circle
  chain: string; // 17 logic chain: four links (comma separated, the last is where she stands)
  series: string; // 19 series header bar
  title: string; // 21 the title that arrives last
  accent: string;
};

/** 18 · the duʿāʾ shown word by word: reading order (right to left on screen), whole words only. */
export const AYAH = {
  ref: 'TA-HA 20:114',
  words: [
    {ar: 'رَبِّ', en: 'My Lord,'},
    {ar: 'زِدْنِي', en: 'increase me'},
    {ar: 'عِلْمًا', en: 'in knowledge.'},
  ],
};

export const reelSkillDefaults: ReelSkillProps = {
  look: 'athar-night',
  matteWord: 'RAMADAN',
  revealA: 'This',
  revealB: 'Ramadan.',
  splitLine: 'Each word lands/*on the voice.*',
  exerciseA: 'SQUAT',
  exerciseB: 'LUNGE',
  stops: 'SUHOOR,MOVE,IFTAR',
  grain: 0.06,
  objectionLabel: "WHAT SHE'S BEEN TOLD",
  objection: "Period days don't/count for ibadah.",
  reframe: 'Ibadah is more than salah.',
  objectWord: 'circle',
  chain: 'You showed up once.,Once became a day.,A day became a week.,You are here.',
  series: 'ONE CIRCLE',
  title: 'One circle a day.',
  accent: '#e8bf68',
};

export const CHAPTER = 90; // frames per technique (3 s)
export const CHAPTERS = [
  ['Easing', 'Accelerates and brakes on a real curve, never robotic linear.'],
  ['Motion blur', 'A trail as long as the speed: fast moves carry weight.'],
  ['Pullback', 'Out of a macro detail into the whole picture, with a breath.'],
  ['Parallax', 'Layers at different depths: 0.35×, 0.70×, 1.25×.'],
  ['Match cut', 'The same shape and motion carry the eye through the cut.'],
  ['Track matte', 'The word becomes a window the next scene comes through.'],
  ['Wipe', 'One scene sweeps the other: clear direction, no dead frames.'],
  ['Glitch', 'A controlled break that marks the turn. Exercise demo reels only.'],
  ['Mask reveal', 'The word rises from behind the line, cleanly cut.'],
  ['Split text', 'Each word lands on the voice and the beat.'],
  ['Grain', 'Thin grain takes away the flat digital look.'],
  ['Glow', 'Light shows where to look. Sound effects stay off until a reel asks.'],
  // storytelling moves
  ['Objection hook', 'Open on what she has been told, said as a statement, never a spoken question.'],
  ['Validate, then reframe', 'Agree first, then mark the one word that is wrong.'],
  ['Word becomes object', 'The key word breaks into light and gathers into its symbol.'],
  ['Morph, not cut', 'One shape turns into the next, so the idea carries: box, phone, circle.'],
  ['Logic chain', 'Each statement is a link. The last link is where she stands.'],
  ['Word-by-word gloss', 'Whole Arabic words, right to left, each with its meaning and the reference.'],
  ['Series bar', 'The same small bar every episode; only the number changes.'],
  ['Cosmos, you, app', 'One push-in from the sky, to her life, to the screen.'],
  ['Title last, then loop', 'The name arrives at the end, and the last frame matches the first.'],
] as const;

export const reelSkillMeta = {
  id: 'ReelSkill',
  title: 'Reel skill: twelve finishing techniques + nine storytelling moves',
  durationInFrames: CHAPTER * CHAPTERS.length,
  fps: 30,
  width: 720,
  height: 1280,
  beats: Object.fromEntries(CHAPTERS.map(([name], i) => [`${String(i + 1).padStart(2, '0')} ${name.toLowerCase()}`, i * CHAPTER])),
};

export const reelSkillLooks = {'athar-night': {}};
