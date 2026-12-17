# Recreation vs reference

Each sheet: **top row = reference frame, bottom row = our render at the same frame**, with timing measured at 30 fps.
To rebuild a sheet after a change: `npm run render -- Motion01 out/Motion01.mp4`, then `tools/compare.sh Motion01 A 0.0 "10 20 30 40 47 98 102 106"`.
In the playground: choose **Side by side**, **Wipe** or **Onion skin** and load the reel. It seeks to the matching moment and plays in sync at any speed.

## Motion 01: Count-up ring
![m01](comparison/Motion01.png)

| | Reference | Ours | Status |
|---|---|---|---|
| Count @ f20 / 30 / 40 / 47 | 4 / 12 / 19 / 23 | 3 / 11 / 19 / 23 | ✔ within 1 number |
| Ring leads the count | yes (closes before 24) | yes (f48 vs f50) | ✔ |
| Headline beats | f11 / f19 / f26 | same | ✔ |
| Exit: dim + line, line survives | f96–104 | f96–104 | ✔ |
| Star shape, glow | softer, slightly larger glow | close | ~ |
| Faint vertical light streaks in the sky | present | not reproduced | ✗ minor |

## Motion 02: Layered icon build
![m02](comparison/Motion02.png)

| | Reference | Ours | Status |
|---|---|---|---|
| Sunrise (sliver / half / 75 %) | f10 / f15 / f20 | f10 / f15 / f20 | ✔ |
| Card, rays, source order and beats | 18 / 26 / 30 | 18 / 26 / 30 | ✔ |
| Crossfade overlap into tip 2 | old tip still about 30 % at f75 | about 15 % at f75 | ~ |
| Moon dawns dim → gold | yes | yes | ✔ |
| Lamp shape | taller shade, rounded base | simplified | ~ |
| Two-line headline spacing | slightly tighter | 73 px | ~ |

## Motion 03: Light-point convergence
![m03](comparison/Motion03.png)

| | Reference | Ours | Status |
|---|---|---|---|
| Typing speed | about 26 characters/s, then about 34 for scene 2 | same | ✔ |
| Hexagon build + gold fill | ✔ | ✔ | ✔ |
| Light ignites → grows → solo → envelope | f104 → 150 → 165 → 172 | same | ✔ |
| Light quality | starts as a soft glow, bigger bloom, more and finer rays | crisper point, fewer rays | ~ main fidelity gap |
| Envelope pops out of the light, seal turns gold | ✔ | ✔ | ✔ |

## Motion 04: Caption bar, calendar, pills
![m04](comparison/Motion04.png)

| | Reference | Ours | Status |
|---|---|---|---|
| Word highlight timing | ✔ | within 1–2 frames | ✔ |
| Day ticks 1→6 | f10 / 28 / 44 / 58 / ~80 / 92 | same | ✔ |
| Calendar drop-in, WEEK pill, markers | ✔ | ✔ | ✔ |
| Label pill swaps (fade in at full size) | f28 / 59 / 88 | same | ✔ |
| Character | detailed blue figure | neutral stand-in | intentional |
| Pill drop shadow, caption text shadow | subtle | subtle | ✔ |

**Legend:** ✔ matches · ~ close, visible on careful inspection · ✗ not reproduced
