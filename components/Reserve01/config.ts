// Reserve 01: "Your emergency fund": muscle as the body's savings for illness, for women (Formula A, "Her Body, Explained").
// The first reel with Pearl, Athar's 3D character (components/shared/athar3d), and the new caption style (boxCap).
// Structure: hook (muscle isn't for looks, it's your emergency fund) · muscle loss after thirty, faster at menopause ·
// the day you need it is the day you get sick (hospital bed) · zoom into the red thigh: muscle broken into amino acids ·
// they feed the immune system, healing, the liver's sugar · bank and withdrawal · two women, same illness · never too
// late · ONE study, its pages shown: Fiatarone et al. 1990 (JAMA), frail people around 90, 8 weeks: strength ×2.7,
// thigh muscle +9%, walking speed +48% · ONE move: the chair squat, slowly, no hands · the dose · easier/harder ·
// one CTA (send to a woman who thinks she's too old to start); it loops.
// Sources: Volpi et al. 2004, Wolfe 2006, Fiatarone et al. 1990.
// Voice-over: Alma's ElevenLabs "Lauren" recording, sped up 12%, cut by tools/tts/vo_reserve01.py and timed by
// tools/tts/time_reserve01.py; every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Reserve01Props = {
  look: LookId;
  lines: string; // 25 captions, one per spoken sentence (*accent*)
  source1: string;
  source2: string;
  source3: string;
  accent: string;
};

export const reserve01Defaults: Reserve01Props = {
  look: 'athar-night',
  lines: [
    "Your muscle isn't for *looks.*",
    "It's your *emergency fund.*",
    'After thirty, women lose *three to eight percent* of it every decade.',
    '*Menopause* speeds it up.',
    'And the day you need it most is the day you get *sick.*',
    "When you're ill, your body breaks muscle down into *amino acids.*",
    'They feed your *immune system,* heal your *wounds,* and help your *liver* make sugar.',
    'Muscle is the *bank.*',
    'Illness is the *withdrawal.*',
    'Same illness, *two women.*',
    'The one with *more saved* has more to spend.',
    "And it's *never too late* to save.",
    'In 1990, scientists gave *strength training* to ten frail people aged around *ninety.*',
    'In eight weeks, their strength *nearly tripled.*',
    'Their *thigh muscle* grew.',
    'And they *walked faster.*',
    'Your thighs are your *biggest savings account.*',
    'And *one move* fills them.',
    'The *squat.*',
    'Sit back to a chair, *tap it,* stand up.',
    '*Slowly.* No hands.',
    '*Ten reps,* three rounds, two or three times a week.',
    'Too hard? Use your *arms.*',
    'Too easy? Hold your *shopping bag.*',
    'Send this to a woman who thinks she\'s *too old to start.*',
  ].join('\n'),
  source1: 'Volpi et al., 2004 · Curr Opin Clin Nutr Metab Care',
  source2: 'Wolfe, 2006 · American Journal of Clinical Nutrition',
  source3: 'Fiatarone et al., 1990 · JAMA 263(22):3029–34',
  accent: '#e8bf68',
};

export const reserve01Meta = {
  id: 'Reserve01',
  title: 'Your emergency fund: muscle as your savings for illness (first Pearl reel)',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {lines: VO_LINES, sentences: VO_SENT.map((x) => x.s)},
};

export const reserve01Looks = {'athar-night': {}};
