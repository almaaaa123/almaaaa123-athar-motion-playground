// Motion 05 — Repetition path + counter. Reference: reel D, 0:00.00 – 0:10.60
import type {LookId} from '../shared/looks';

export type Motion05Props = {
  look: LookId;
  lines: string; // one caption per line; *accent*, / = line break inside a caption
  tags: string; // comma list, in order: easier, truest(struck), most practiced, undo, the catch
  peak: number; // highest count reached
  accent: string;
};

const s = (sec: number) => Math.round(sec * 30);
const w = (sec: number) => Math.max(0, Math.round(sec * 30) - 3); // word beats land ~0.1s before the measured mid-reveal

export const motion05Defaults: Motion05Props = {
  look: 'reference',
  lines: [
    'That *thought*/you keep having?',
    'Every time/you *think* it...',
    'it gets *easier*/to think.',
    "It's not your/*truest* thought.",
    'Just your/most *practiced.*',
    'And you can/*undo* that...',
    "but there's/a *catch.*",
  ].join('\n'),
  tags: 'EASIER,TRUEST,MOST PRACTICED,UNDO,THE CATCH',
  peak: 323,
  accent: '#e2b566',
};

export const motion05Meta = {
  id: 'Motion05',
  title: 'Repetition path + counter',
  durationInFrames: s(10.6),
  fps: 30,
  width: 720,
  height: 1280,
  reference: {reel: 'D', file: 'D.mp4', start: 0.0, end: 10.6},
  beats: {
    // per caption: word start frames, and the frame it fades out
    lines: [
      {at: [0, 0, 0, 0, 0], out: s(1.3) - 5},
      {at: [w(1.45), w(1.65), w(1.85), w(2.05), w(2.25)], out: s(2.75) - 5},
      {at: [w(2.95), w(3.1), w(3.35), w(3.75), w(3.95)], out: s(4.35) - 5},
      {at: [w(4.55), w(4.75), w(4.85), w(5.15), w(5.55)], out: s(6.0) - 5},
      {at: [w(6.15), w(6.35), w(6.55), w(6.75)], out: s(7.45) - 5},
      {at: [w(7.55), w(7.75), w(7.85), w(8.15), w(8.55)], out: s(9.0) - 5},
      {at: [w(9.1), w(9.25), w(9.45), w(9.55)], out: s(10.4) - 5},
    ],
    // counter keyframes [frame, value]; steps while counting singles, rolls through big jumps
    counter: [[0, 1], [s(1.5), 2], [s(3.0), 3], [s(4.4), 4], [s(4.8), 5], [s(5.2), 6], [s(5.4), 7], [s(5.8), 8], [s(6.0), 9], [s(6.2), 10], [s(6.4), 11],
      [s(6.6), 16], [s(6.8), 133], [s(7.0), 276], [s(7.2), 319], [s(7.4), 320], [s(7.6), 321], [s(7.8), 322], [s(8.0), 323],
      [s(8.2), 312], [s(8.4), 192], [s(8.6), 71], [s(8.8), 47], [s(9.0), 40], [s(9.2), 38], [s(9.7), 323]] as [number, number][],
    // traversals of the dot: [start frame, duration], plus pre-roll frames where it waits at the start
    passes: [[s(0.1), s(1.25), 0], [s(1.45), s(1.0), 0], [s(2.9), s(0.75), s(0.3)], [s(4.35), s(0.4), s(0.6)], [s(4.75), s(0.4), 0], [s(5.15), s(0.35), 0],
      [s(5.45), s(0.35), 0], [s(5.75), s(0.3), 0], [s(6.0), s(0.3), 0], [s(6.2), s(0.3), 0], [s(6.4), s(0.3), 0]] as [number, number, number][],
    burst: [s(6.6), s(8.1), 4.5, s(0.45)], // from, to, every n frames, duration
    gold: s(6.8), // counter turns gold
    tags: [s(3.4), s(5.2), s(6.8), s(8.2), s(9.7)],
    strike: s(5.8),
    catch: s(9.7), // red asterisk
    fadeOut: s(10.35), // counter/tag fade as the camera starts to move
  },
};

export const motion05Looks: Partial<Record<LookId, Partial<Motion05Props>>> = {
  'athar-night': {accent: '#e8bf68'},
};
