// Squat 01: "The sugar sink": the chair squat, for everyone (Formula A, "Her Body, Explained", with a self-test and an
// exercise demo, so the host appears in the exercise scenes).
// Structure: hook (at 70 she can't get up: rewind; one move you already do) · the move (standing up from a chair) ·
// mechanism (thighs and hips are the biggest muscles; after a meal muscle takes in most of the sugar: THE SUGAR SINK;
// sitting leaves it idle) · study (Dempsey 2016: 3 min of half squats every 30 min, adults with type 2 diabetes; blood
// sugar after meals came down) · self-test (five sit-to-stands without hands; needing hands is the starting line) ·
// dose (ten slow chair squats after each meal, down 3 up 1) · gentler (three still counts; hold a table) · payoff
// (seventy starts with the chair you're sitting on) · one CTA, the title last; the loop closes on the first frame.
// Sources: DeFronzo et al. 1981 (Diabetes), Dempsey et al. 2016 (Diabetes Care).
// Voice-over: Alma's ElevenLabs "Lauren" recording, sped up 12% (her request), cut by tools/tts/vo_squat01.py and
// timed by tools/tts/time_squat01.py; every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Squat01Props = {
  look: LookId;
  lines: string; // 18 captions, one per spoken sentence (*accent*, / = new line)
  title: string; // the title that arrives last
  source1: string;
  source2: string;
  accent: string;
};

export const squat01Defaults: Squat01Props = {
  look: 'athar-night',
  lines: [
    'How easily you get up at *seventy*/is built by *one move*/you already do every day.',
    'Standing up from a *chair.*',
    'Your *thighs* and *hips* are/the biggest muscles you own.',
    'After you eat, muscle takes in/*most of the sugar*/from your blood.',
    "Your legs are your body's/biggest *sugar sink.*",
    'When you sit for hours,/that sink sits *idle.*',
    'In one study, people with type 2 diabetes/did *half squats* for three minutes,/every *half hour.*',
    'Their blood sugar after meals/*came down.*',
    '*Try it now.*',
    'Stand up from your chair *five times,*/without your hands.',
    "If you needed your hands,/that's *not failure.*",
    "It's your *starting line.*",
    '*Ten slow* chair squats/after each meal.',
    'Down for *three,*/up for *one.*',
    'If ten is too many,/*three* still counts.',
    'Hold a *table* if you need to.',
    "*Seventy* starts with the chair/you're sitting on.",
    'Send this to someone/who *sits all day.*',
  ].join('\n'),
  title: 'Seventy starts today.',
  source1: 'DeFronzo et al., 1981 · Diabetes',
  source2: 'Dempsey et al., 2016 · Diabetes Care',
  accent: '#e8bf68',
};

export const squat01Meta = {
  id: 'Squat01',
  title: 'The sugar sink: the chair squat, for everyone',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_squat01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const squat01Looks = {'athar-night': {}};
