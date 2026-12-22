// Sujood 01: "34 a day": why the lower back stiffens by Asr, how the spinal discs feed on movement, and the sujood
// a Muslim woman already makes every day (Formula A, "Her Body, Explained", with a self-test).
// Structure: hook (stiff by Asr; you already go down to the floor 34 times a day) · the map (17 rak'ahs × 2 sujood,
// prayer by prayer) · reframe (not age: a spine that sat still too long) · bridge · mechanism (the discs have almost no
// blood supply; pressure pushes fluid out, release draws it back; a sponge) · body map (neck, back, hips, knees, ankles
// in sujood) · self-test (sit tall, round your back, notice where it pulls) · the Sunnah (stay in sujood until at rest:
// Bukhari 757 / Muslim 397) · the dose (one slow breath in each sujood) · gentler version (praying seated: Bukhari 1117)
// · payoff (your back is waiting for those 34) · one CTA, the title last.
// Sources: Urban & Roberts 2003 (Arthritis Research & Therapy), Adams & Hutton 1983 (Spine). Nothing claims sujood
// treats back pain: the science (discs feed on movement) and the Sunnah are shown side by side.
// One figure, line art, faceless, morphing between poses (chair, sujood, a seated self-test); the reel opens and
// closes on the same seated pose, so it loops.
// Voice-over: Alma's ElevenLabs "Lauren" recording, cut by tools/tts/vo_sujood01.py and timed by time_sujood01.py.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Sujood01Props = {
  look: LookId;
  lines: string; // 24 captions, one per spoken sentence (*accent*, / = new line)
  title: string; // the title that arrives last
  source1: string;
  source2: string;
  hadith1: string;
  hadith2: string;
  accent: string;
};

/** "then prostrate until you are at rest in sujood": whole words, read right to left (Bukhari 757, Muslim 397). */
export const GLOSS = [
  {ar: 'ثُمَّ اسْجُدْ', en: 'then prostrate'},
  {ar: 'حَتَّى تَطْمَئِنَّ', en: 'until at rest'},
  {ar: 'سَاجِدًا', en: 'in sujood'},
];

/** the five fard prayers and their rak'ahs: 17 in all, two sujood in each = 34 */
export const PRAYERS: [string, number][] = [['FAJR', 2], ['DHUHR', 4], ['ASR', 4], ['MAGHRIB', 3], ['ISHA', 4]];

export const sujood01Defaults: Sujood01Props = {
  look: 'athar-night',
  lines: [
    'Your lower back feels/*stiff* by *Asr.*',
    'And you already go down to the floor/*thirty-four* times a day.',
    "Seventeen *rak'ahs.*",
    'Two *sujood* in each.',
    "That's *thirty-four.*",
    "That stiffness/isn't *age.*",
    "It's a spine that/sat *still* too long.",
    "Here's the part/nobody *explains.*",
    'The discs between your vertebrae/have almost *no blood supply.*',
    'They feed through *movement.*',
    'Pressure pushes fluid *out,*/and release draws/fresh fluid back *in.*',
    'Like a *sponge,*/squeezed and released.',
    'In sujood, your *neck, back,*/*hips, knees* and *ankles*/all bend at once.',
    '*Try it now.*',
    'Sit tall, then slowly/*round* your back.',
    'Notice where it *pulls.*',
    'That spot is the one/asking to *move.*',
    'The Prophet ﷺ taught a man/to stay in *sujood*/until he was at *rest* in it.',
    'So stay for *one slow breath*/in each sujood.',
    'If kneeling hurts,/praying *seated* when you need to/is allowed.',
    'And it *still counts.*',
    "Your back isn't *broken.*",
    "It's waiting for/those *thirty-four.*",
    'Send this to a *sister*/whose back aches by Asr.',
  ].join('\n'),
  title: '34 a day.',
  source1: 'Urban & Roberts, 2003 · Arthritis Research & Therapy',
  source2: 'Adams & Hutton, 1983 · Spine',
  hadith1: 'BUKHARI 757 · MUSLIM 397',
  hadith2: 'BUKHARI 1117',
  accent: '#e8bf68',
};

export const sujood01Meta = {
  id: 'Sujood01',
  title: '34 a day: the stiff lower back, the discs that feed on movement, and sujood',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_sujood01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const sujood01Looks = {'athar-night': {}};
