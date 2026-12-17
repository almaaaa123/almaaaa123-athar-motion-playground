// Motion 07 — Labels that correct themselves.
// Shot A: reel D 0:27.90 – 0:31.90 (tag ON ITS OWN → TRUE, struck through → EASY)
// Shot B: reel D 0:49.80 – 0:52.00 (speech bubble flips "you…" → "I…")
import type {LookId} from '../shared/looks';

export type Motion07Props = {
  look: LookId;
  linesA: string; // 3 captions for shot A
  tags: string; // first tag, the tag that gets struck, the correction
  linesB: string; // 2 captions for shot B
  bubbleFrom: string;
  bubbleTo: string;
  accent: string;
};

const sa = (sec: number) => Math.round((sec - 27.9) * 30);
const wa = (sec: number) => sa(sec) - 3;
const sb = (sec: number) => Math.round((sec - 49.8) * 30);
const wb = (sec: number) => sb(sec) - 3;

export const motion07Defaults: Motion07Props = {
  look: 'reference',
  linesA: ['Until your mind goes there/*on its own.*', 'Not because/it\'s *true.*', 'Because/it\'s *easy.*'].join('\n'),
  tags: 'ON ITS OWN,TRUE,EASY',
  linesB: ['it doesn\'t look/like a *path.*', 'It looks like/*who you are.*'].join('\n'),
  bubbleFrom: 'you overthink everything.',
  bubbleTo: 'I overthink everything.',
  accent: '#e2b566',
};

const SHOT_A = sa(31.9);

export const motion07Meta = {
  id: 'Motion07',
  title: 'Labels that correct themselves',
  durationInFrames: SHOT_A + sb(52.0),
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'D', file: 'D.mp4', start: 27.9, end: 31.9, then: {start: 49.8, end: 52.0}},
  beats: {
    shotA: SHOT_A,
    linesA: [
      {at: [-14, -11, -8, -1, wa(28.15), wa(28.2), wa(28.35), wa(28.55)], out: sa(29.0)},
      {at: [wa(29.25), wa(29.4), wa(29.6), wa(29.8)], out: sa(30.3)},
      {at: [wa(30.55), wa(30.8), wa(31.15)], out: 999},
    ],
    eyeClose: sa(28.35),
    tagIn: [sa(28.4), sa(29.2), sa(31.15)],
    strike: sa(30.0),
    pulseEvery: 7, // a spark runs up the lit path every 7 frames…
    pulseDur: 16, // …and takes 16 frames
    linesB: [
      {at: [-12, -9, -6, -3, -1], out: sb(50.1)},
      {at: [wb(50.2), wb(50.4), wb(50.6), wb(50.95), wb(51.15), wb(51.4)], out: 999},
    ],
    smallBubbleOut: sb(50.15),
    bubbleIn: sb(50.35),
    flip: sb(50.95), // squash to a line (3f), swap text, open again (4f)
  },
};

export const motion07Looks: Partial<Record<LookId, Partial<Motion07Props>>> = {
  'athar-night': {accent: '#e8bf68'},
};
