import {Easing, interpolate} from 'remotion';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Curves observed in the references
export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // fast settle (sun rise, pill pops)
  inOut: Easing.bezier(0.45, 0, 0.55, 1), // count-up, line wipes
  in: Easing.bezier(0.55, 0, 1, 0.45), // exits
};

/** 0→1 progress between two frames */
export const prog = (frame: number, start: number, dur: number, ease = EASE.out) =>
  interpolate(frame, [start, start + dur], [0, 1], {...clamp, easing: ease});

/** Overshoot pop: 0 → peak → 1 (used for stars, pills, counters) */
export const pop = (frame: number, start: number, dur = 8, peak = 1.18) =>
  interpolate(frame, [start, start + dur * 0.6, start + dur], [0, peak, 1], {
    ...clamp,
    easing: Easing.bezier(0.33, 1, 0.68, 1),
  });

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Hex colour lerp, used for the grey→white word reveal */
export const mixColor = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`;
};

/** Deterministic pseudo-random (Remotion renders must be frame-pure) */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
