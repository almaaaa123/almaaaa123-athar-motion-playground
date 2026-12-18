// Habit 01: "One circle a day": Formula D (tracker series) with an Athar app bridge.
// Open loop: "one quiet rule" (sealed card) → closed at "never miss twice" (mask reveal).
// Ten habits drop and vanish → one gold 1 → three small doses → 30 circles fill → a path wears into grass →
// the study (one missed day doesn't undo it) → the rule → half a circle still counts → match cut: the half circle
// becomes the crescent over the hill, pullback to the tree (Athar) → one CTA: Comment ONE for early access.
// Voice-over: ONE continuous Kokoro af_heart recording (tools/tts/vo_habit01.py); every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Habit01Props = {
  look: LookId;
  lines: string; // 29 captions, one per spoken sentence (*accent*, / = new line)
  habits: string; // the ten Monday habits, comma separated
  doses: string; // three small doses, comma separated
  rule: string; // the rule, revealed in gold
  keyword: string;
  brand: string;
  source: string; // shown with the study
  accent: string;
};

export const habit01Defaults: Habit01Props = {
  look: 'athar-night',
  lines: [
    'You start *Monday*/with ten new habits.',
    'By *Thursday,*/all ten are gone.',
    "It's not because/you're *lazy.*",
    'Ten was never/the plan that *works.*',
    'The women who keep going/follow one *quiet rule.*',
    "It isn't *discipline.*",
    'Pick *one* habit.',
    'Just *one.*',
    'Two minutes of *Quran.*',
    'Ten squats after *Dhuhr.*',
    'A glass of water/before *bed.*',
    'Then *show up* for it.',
    '*Every day.*',
    'Even when it feels/too small to *matter.*',
    'A habit is like/a *path* through grass.',
    'Walk it once,/and *nothing* changes.',
    'Walk it every day,/and the *path stays.*',
    'One study followed *96 people*/building a new habit/for *12 weeks.*',
    "Missing a single day/*didn't undo it.*",
    'What mattered/was *coming back.*',
    "So here's the *rule.*",
    'Show up *small.*',
    'And *never miss twice.*',
    'On a hard day,/or a *period day,*/do the smallest version.',
    'Half a circle/is still *a circle.*',
    "I'm building *Athar*/around this.",
    'One habit a day,/that *bends* with your life/instead of breaking.',
    "Comment *ONE,* and/I'll send you *early access.*",
    'Day one starts/with *one word.*',
  ].join('\n'),
  habits: 'FAJR ON TIME,5AM WAKE-UP,GYM DAILY,READ 30 PAGES,JOURNAL,1 JUZ A DAY,10K STEPS,NO PHONE AM,MEAL PREP,COLD SHOWER',
  doses: '2 MIN · QURAN,10 SQUATS · AFTER DHUHR,1 GLASS · BEFORE BED',
  rule: 'never miss twice.',
  keyword: 'ONE',
  brand: 'Athar · grow with intention',
  source: 'Lally et al., 2010 · European Journal of Social Psychology',
  accent: '#e8bf68',
};

export const habit01Meta = {
  id: 'Habit01',
  title: 'One circle a day: show up small, never miss twice',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_habit01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const habit01Looks = {'athar-night': {}};
