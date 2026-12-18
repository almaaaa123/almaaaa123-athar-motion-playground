// Procrast 01: "The box follows you": why we put things off, and three steps out (for everyone, no host).
// Structure: hook 0–2.6 s · open loop 3–6 s ("not laziness: your brain is protecting your mood") · discovery 7–26 s
// (exit, phone, relief, the box, Sirois & Pychyl close the loop) · value 27–46 s (the 2025 study's three steps) · payoff.
// Hook: the task you avoided comes to bed with you (a box at the foot of the bed). The relief of avoiding is temporary:
// the box scene (set it down, walk away, it follows). Research: Sirois & Pychyl 2013 (short-term mood repair, the
// future self inherits the stress) and Garg, Shelat & Schooler 2025 (1,035 people; a short exercise). Open loop:
// "three steps" → three sealed cards open: name it, shrink it, reward it. Ending: the box dissolves, peace of mind.
// One CTA: send this to someone who's been carrying a box all week.
// Voice-over: ONE continuous Kokoro af_heart recording (tools/tts/vo_procrast01.py); every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Procrast01Props = {
  look: LookId;
  lines: string; // 23 captions, one per spoken sentence (*accent*, / = new line)
  task: string; // label on the box
  feelings: string; // the three named feelings, comma separated
  steps: string; // the three step cards, comma separated
  source1: string;
  source2: string;
  accent: string;
};

export const procrast01Defaults: Procrast01Props = {
  look: 'athar-night',
  lines: [
    'The task you avoided all day/comes to *bed* with you.',
    "It's not *laziness.*",
    'Your brain is/*protecting your mood.*',
    'When a task feels *heavy,*/your brain looks for an *exit.*',
    'Your *phone.*',
    'One more *video.*',
    '*Later.*',
    'The relief is real,/but it *doesn\'t last.*',
    "You're not getting rid/of the *discomfort.*",
    "You're just *postponing it.*",
    'Psychologists *Sirois* and *Pychyl*/call this/*short-term mood repair.*',
    'Your *future self*/inherits the stress.',
    'A *2025 study* of *1,035 people*/tested *three small steps.*',
    '*One,* name the feeling.',
    'Bored, overwhelmed,/afraid of getting it *wrong.*',
    '*Two,* shrink the task.',
    'Not *three hours.*',
    '*One page.*',
    '*Three,* pick a reward/for after.',
    'Afterwards, people felt/*more likely* to get to it.',
    'Avoiding the task buys you/a moment of *relief.*',
    'Finishing it buys you/*peace of mind.*',
    "Send this to someone who's/been carrying a *box* all week.",
  ].join('\n'),
  task: 'THE TASK',
  feelings: 'BORED,OVERWHELMED,AFRAID OF GETTING IT WRONG',
  steps: 'NAME IT,SHRINK IT,REWARD IT',
  source1: 'Sirois & Pychyl, 2013 · Social and Personality Psychology Compass',
  source2: 'Garg, Shelat & Schooler, 2025 · BMC Psychology',
  accent: '#e8bf68',
};

export const procrast01Meta = {
  id: 'Procrast01',
  title: 'The box follows you: why we procrastinate, and three steps out',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_procrast01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const procrast01Looks = {'athar-night': {}};
