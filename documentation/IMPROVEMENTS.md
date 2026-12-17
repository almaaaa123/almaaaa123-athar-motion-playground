# What to improve next

## Fidelity: closing the remaining gaps
1. **Light quality (Motion 03).** Replace the blurred SVG rays with 3–4 stacked layers: a wide soft bloom, mid rays, fine rays and a short horizontal lens streak. Let it start as a soft glow and *then* resolve to a point, as the reference does. This is the biggest visible difference.
2. **Crossfade overlap (Motion 02).** Hold the outgoing tip at about 30 % while the new headline arrives (two-stage fade) instead of one smooth fade.
3. **Motion blur** on the fast moves (sunrise, star pops, calendar drop) with `@remotion/motion-blur`. The references are compressed video, so some of their softness is blur.
4. **Background texture.** Add the faint vertical light streaks in reel A's sky.

## Workflow
5. **Drive beats from the voiceover.** Get word-level timestamps (for example Whisper) and feed them straight into the `at` / `phraseStarts` arrays. All four components already take explicit beat frames, so this needs no code changes.
6. **Instagram safe zones.** Add a toggle that overlays the Reels UI zones (bottom caption area, right-side buttons). The references keep everything important out of the bottom ~250 px and away from the right edge.
7. **Text auto-fit.** Long headlines currently overflow; measure text and step the size down.
8. **Chain scenes** with `@remotion/transitions` (`TransitionSeries`) so Motion 01 → 02 can run as one continuous sequence, with the horizon hand-off automatic.

## Why these work (principles to keep when we make our own style)
* **One idea per beat.** Every element arrives on a spoken beat and confirms it. Nothing moves "for decoration".
* **Fixed reading order.** Headline → hero visual → support → proof. The order is enforced by timing, not by size.
* **Emphasis by contrast of kind, not size.** Italic serif or a colour swap on one word keeps the line's rhythm.
* **Persistent anchors.** The horizon line (A) and the light point (B) carry the eye across cuts, so the video feels like one continuous shot.
* **Arrive fast, settle slow.** Ease-out or overshoot on entry, long holds, almost no per-element exits.
* **Restraint.** 2–3 colours, one accent, dark grounds, slow ambient motion.

## Suggested next step (Phase 2)
Keep the timing engine and the components, and only swap the *tokens*: palette, fonts, icon set, the anchor device (horizon / light / something of ours) and the label style. Explore 2–3 directions side by side in the playground before committing.
