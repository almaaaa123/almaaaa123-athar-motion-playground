// Finger 01: "Your fingertips are witnesses": a finger exercise, the brain science behind it, and counting istighfar
// on the fingertips (for Muslim women; Formula A with a self-test).
// Structure: hook (five seconds, several brain areas) · open loop (scientists use this movement in brain scanners) ·
// demo (thumb to each finger, back, eyes closed) · science (feel, move, order; finger areas linked to counting) ·
// turn (Muslims have counted on their fingers for fourteen centuries; the Prophet ﷺ counted his dhikr on his fingers;
// "count on your fingertips, for they will be asked and made to speak") · payoff (your fingertips are witnesses) · CTA.
// Sources: Karni et al. 1995 (Nature), Andres, Seron & Olivier 2007 (J Cogn Neurosci); Abu Dawud 1502 / Tirmidhi 3486,
// Abu Dawud 1501 / Tirmidhi 3583. The science and the Sunnah are shown side by side; nothing claims one proves the other.
// One continuous hand, no cuts: the reel opens and closes on the same thumb–index touch, so it loops.
// Voice-over: Alma's ElevenLabs "Lauren" recording, leveled and timed by tools/tts/time_finger01.py; every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Finger01Props = {
  look: LookId;
  lines: string; // 12 captions, one per spoken sentence (*accent*, / = new line)
  istighfar: string; // Arabic title (Aref Ruqaa)
  title: string; // the title that arrives last
  source1: string;
  source2: string;
  hadith1: string;
  hadith2: string;
  accent: string;
};

/** "and count on the fingertips": whole words, read right to left (Abu Dawud 1501, Tirmidhi 3583). */
export const GLOSS = [
  {ar: 'وَاعْقِدْنَ', en: 'and count'},
  {ar: 'بِالْأَنَامِلِ', en: 'on the fingertips'},
];

export const finger01Defaults: Finger01Props = {
  look: 'athar-night',
  lines: [
    'Something your fingers can do/in *five seconds* uses several/parts of your *brain* at once.',
    "There's a reason scientists use/this exact movement inside/*brain scanners.*",
    '*Try it now.*',
    'Thumb to *index* finger,/then *middle, ring* and *pinky.*',
    'Now go back,/*eyes closed.*',
    'Each touch uses the parts that/*feel, move* and keep the *order.*',
    'And the areas that move your fingers/are linked to the ones that *count.*',
    'Muslims have counted on their fingers/like this for *fourteen centuries.*',
    'The Prophet ﷺ counted/his *dhikr* on his fingers.',
    'He told the believing women/to count on their *fingertips,*/because the fingers will be/*asked* and made to *speak.*',
    'So the next time you count *istighfar,*/your fingertips are *witnesses.*',
    "Send this to a *sister*/who'll count with you today.",
  ].join('\n'),
  istighfar: 'أَسْتَغْفِرُ اللّٰهَ',
  title: 'Your fingertips are witnesses.',
  source1: 'Karni et al., 1995 · Nature',
  source2: 'Andres, Seron & Olivier, 2007 · Journal of Cognitive Neuroscience',
  hadith1: 'ABU DAWUD 1502 · TIRMIDHI 3486',
  hadith2: 'ABU DAWUD 1501 · TIRMIDHI 3583 · HASAN',
  accent: '#e8bf68',
};

export const finger01Meta = {
  id: 'Finger01',
  title: 'Your fingertips are witnesses: a finger exercise, the brain, and counting istighfar',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_finger01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const finger01Looks = {'athar-night': {}};
