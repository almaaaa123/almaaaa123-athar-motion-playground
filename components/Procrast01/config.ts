// Procrast 01: "The box follows you": why we put things off, and three steps out (for everyone, no host).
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
  lines: string; // 26 captions, one per spoken sentence (*accent*, / = new line)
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
    "Here's *why* that happens.",
    'When something feels/overwhelming, boring or/uncomfortable, your brain/looks for an *exit.*',
    'So you check your *phone.*',
    'One more *video.*',
    '*Later.*',
    'And for a moment,/it feels like *relief.*',
    "But the relief/*doesn't last.*",
    'The task is still there,/and part of your mind/keeps *reminding* you.',
    "You're not getting rid/of the *discomfort.*",
    "You're just *postponing it.*",
    'Psychologists *Sirois* and *Pychyl*/describe procrastination as/*short-term mood repair.*',
    'You feel better now,/and your *future self*/inherits the stress.',
    'A *2025 study* of *1,035 people*/tested a short exercise.',
    "Afterwards, people felt/*more likely* to get to/the task they'd been avoiding.",
    'It came down to/*three steps.*',
    '*One,* name the feeling.',
    'Overwhelmed, bored,/afraid of getting it *wrong.*',
    '*Two,* shrink the task.',
    'Not *three hours*/of studying.',
    'Open the book,/and read *one page.*',
    '*Three,* pick a reward/for after you make *progress.*',
    'Stop waiting to feel/*motivated* before you begin.',
    'Avoiding the task gives you/a moment of *relief.*',
    'Finishing it gives you/something better:/*peace of mind.*',
    "Send this to someone who's/been carrying a *box* all week.",
  ].join('\n'),
  task: 'THE TASK',
  feelings: 'OVERWHELMED,BORED,AFRAID OF GETTING IT WRONG',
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
