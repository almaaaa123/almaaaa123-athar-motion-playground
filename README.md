# Motion playground: Phase 1 (reverse-engineering)

Four motion-graphics techniques studied frame by frame from three reference reels and rebuilt in **Remotion + React + TypeScript**. No new creative direction yet: this phase is about faithful recreation and understanding *why* each technique works.

| # | Technique | Reference |
|---|---|---|
| 01 | Count-up ring intro | reel A 0:00–0:03.7 |
| 02 | Layered icon build + tip hand-off | reel A 0:03.3–0:07.7 |
| 03 | Light-point convergence transition | reel B 0:00–0:06.7 |
| 04 | Karaoke caption bar + calendar counter + label pills | reel C 0:02.8–0:07.0 |

## Run it
```bash
npm install
```
```bash
npm run dev
```
Then open the printed URL. That is the playground: play, replay, speed, editable text and colours, timing table, and the reference comparison (side by side, wipe, onion skin).
```bash
npm run studio
```
That opens all four in Remotion Studio.
```bash
npm run render -- Motion01 out/Motion01.mp4
```
That renders one animation to MP4.

## Structure
```
components/
  shared/        fonts, easing helpers, Headline (word reveal + typewriter), backgrounds, progress bar
  Motion01..04/  one folder per animation: Motion0X.tsx (component), config.ts (props, defaults, measured beats), index.ts
previews/        registry.ts (controls for the playground) + preview strips (PNG)
reference/       the three source reels (local only, see reference/README.md)
documentation/   per-animation specs, comparison sheets, improvement notes
remotion/        Remotion entry for studio/render
src/             playground UI
tools/compare.sh builds reference-vs-recreation contact sheets
```
Every timing lives in each motion's `config.ts` as named beats (frame numbers at 30 fps), so retiming never needs component changes.

## Licence note
Remotion is free for individuals and companies of up to 3 people; larger companies need a Remotion company licence (see remotion.dev/license).
