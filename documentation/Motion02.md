# Motion 02: Layered icon build + tip hand-off

**Reference:** reel A, 0:03.33 – 0:07.67 ("Wake for *Fajr*" → "Sleep early after *ʿIshāʾ*")
**Source:** `components/Motion02/` · 130 frames

![preview](../previews/Motion02.png)

## What appears
Progress bar (y = 115, 4 px, gold fill on a brown track) with "BODY & SLEEP" and "01 / 22" in monospace. Headline at y = 266. A sun (r = 100 at 360,580) above a 2 px horizon (y = 693, x 99–621), 9 rays, a maroon prayer-mat card (216×168 at 252,752, gold border, arch, 7 diamonds) and a citation pill (y = 979).

## How it enters: five layers, always in this order
| Frame | Layer | Motion |
|---|---|---|
| 0 | Progress bar + label | fade 6 f; fill grows 0 → 1/22 (12 f, ease-in-out) |
| 4 / 9 | Headline | "Wake for", then "*Fajr*" (grey → white / gold) |
| 7–34 | Sun | rises from fully below the horizon; **the horizon masks it**; quad ease-out (sliver @ f10, half @ f15, 75 % @ f20) |
| 18 | Card | fades and lifts 10 px (7 f) |
| 26 | Rays | 9 rays fan from 20° above left-horizontal to right, drawn left → right, 1.6 f apart, 7 f each |
| 30 | Citation pill | fade 5 f |

## How it moves
Every element gets one move and then holds. Nothing loops except the twinkling stars. The sunrise is the only large movement, and it happens *behind* a line, so it reads as a real sunrise rather than an object sliding.

## How it emphasises the message
The icon literally performs the words ("wake for dawn"). The layering controls reading order: **headline → hero icon → supporting object → proof (source)**. The citation arrives last on purpose: credibility lands after the idea.

## How it exits / hand-off
| Frame | Event |
|---|---|
| 67 | Whole tip crossfades out over 12 f (ease-in-out), *overlapping* the next headline. |
| 72 | Counter jumps to "02 / 22" and the bar grows to 2/22. "Sleep early" / "after" / "*ʿIshāʾ*" arrive at 72 / 77 / 83. |
| 76 | Moon fades in from dim bronze to gold while scaling 0.88 → 1 (16 f): it "dawns". |
| 84 | 4 sparkles pop, 3 f apart. |
| 88 | Lamp fades in (10 f). |
| 104 | Citation pill. |

## Characteristics
About 2.3 s per tip, crossfade transitions, ease-out for arrivals, no exit animation per element (the whole tip fades as one).
