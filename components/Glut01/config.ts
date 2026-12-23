// Glut 01: "The doors in your thigh": a zoom into the thigh muscle down to the GLUT4 "doors" that let sugar in when the
// muscle moves, for everyone (Formula A, "Her Body, Explained", with a self-test; made to be saved).
// Structure: hook (doors inside your thigh that only open when you move) · zoom 1: the four quadriceps · zoom 2:
// bundles of fibres, thinner than a hair · zoom 3: one fibre with its doors; GLUT4; they wait inside; the squeeze moves
// them to the surface and they open; sugar in without waiting for insulin; open for hours afterwards · zoom out: muscle
// is about a third of body weight · self-test (squeeze your thigh five seconds) · save card: three ways to open them
// (ten chair squats, the stairs, a ten-minute walk after eating) · payoff · one CTA (save), the title last; it loops.
// Sources: Richter & Hargreaves 2013 (Physiological Reviews), Janssen et al. 2000 (J Appl Physiol), Buffey et al. 2022
// (Sports Medicine). The host appears only in the exercise scenes (self-test, three moves).
// Voice-over: Alma's ElevenLabs "Lauren" recording, sped up 12%, cut by tools/tts/vo_glut01.py and timed by
// tools/tts/time_glut01.py; every beat follows vo.ts.
import type {LookId} from '../shared/looks';
import {VO_DURATION, VO_LINES, VO_SENT} from './vo';

export type Glut01Props = {
  look: LookId;
  lines: string; // 20 captions, one per spoken sentence (*accent*, / = new line)
  title: string; // the title that arrives last
  moves: string; // the save card: three moves, comma separated
  source1: string;
  source2: string;
  source3: string;
  accent: string;
};

export const glut01Defaults: Glut01Props = {
  look: 'athar-night',
  lines: [
    'There are *doors* inside your thigh/that only open when you *move.*',
    'Your thigh is *four muscles,*/side by side.',
    'Each one is made of bundles of *fibres,*/thinner than a *hair.*',
    'And on every fibre, there are/tiny *doors for sugar.*',
    'Scientists call them *GLUT4.*',
    'Most of the time,/they *wait* inside the cell.',
    'When the muscle *squeezes,*/the doors move to the surface/and *open.*',
    'Moving muscle can let sugar in/without *waiting for insulin.*',
    'And it stays more open to sugar/for *hours* afterwards.',
    'Muscle is about *a third*/of your body weight.',
    "That's a lot of *doors.*",
    '*Try it now.*',
    'Squeeze your thigh for *five seconds.*',
    "That's the *signal.*",
    'Three ways to *open them* today.',
    '*Ten* chair squats.',
    'The *stairs.*',
    'A *ten-minute walk* after you eat.',
    '*Small moves.* Lots of doors.',
    '*Save this* for after your next meal.',
  ].join('\n'),
  title: 'The doors in your thigh.',
  moves: '10 chair squats, The stairs, 10-min walk after eating',
  source1: 'Richter & Hargreaves, 2013 · Physiological Reviews',
  source2: 'Janssen et al., 2000 · Journal of Applied Physiology',
  source3: 'Buffey et al., 2022 · Sports Medicine',
  accent: '#e8bf68',
};

export const glut01Meta = {
  id: 'Glut01',
  title: 'The doors in your thigh: a zoom into the muscle, GLUT4 and sugar',
  durationInFrames: VO_DURATION,
  fps: 30,
  width: 720,
  height: 1280,
  beats: {
    // every caption and scene beat comes from the measured voice (tools/tts/time_glut01.py → vo.ts)
    lines: VO_LINES,
    sentences: VO_SENT.map((x) => x.s),
  },
};

export const glut01Looks = {'athar-night': {}};
