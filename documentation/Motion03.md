# Motion 03: Light-point convergence transition

**Reference:** reel B, 0:00.00 – 0:06.67 ("Your skills are *NOT* random." → "That skill you overlook might be an *amanah*…")
**Source:** `components/Motion03/` · 200 frames

![preview](../previews/Motion03.png)

## What appears
A near-black stage (`#050304`) with a soft diagonal light shaft and drifting dust. A headline (Inter 700, 44 px) that **types character by character**, with the key word in pale gold (`#ffe2a0`). A grey sub-line. 7 outline hexagons, one filled gold. Then a single light point at 360,694 with 18 long, tapering rays.

## How it enters
| Frame | Event |
|---|---|
| 8 | Headline types at about 26 characters per second. |
| 10 | Hexagons pop in, 4 f apart (0 → 1.2 → 1). |
| 36 | Sub-line types at about 45 characters per second. |
| 40 | One hexagon fills gold (8 f): the "chosen" skill. |

## How it moves: the transition
| Frame | Event |
|---|---|
| 104 | The light point ignites in the middle of the hexagons (10 f). |
| 104–150 | Rays lengthen 25 % → 100 % and brighten (ease-in-out). The core breathes ±4 % and the rays drift about 0.04°/frame, so the light never looks frozen. |
| 160 | Text and hexagons fade out (5 f). The section label changes. |
| 165–171 | **Only the light** is on screen for about 6 frames. |
| 172 | The envelope **pops out of the light point** (scale 0.2 → 1 in 6 f, outline drawn in 8 f). The new headline types at about 34 characters per second, and the wax seal pops gold at f186. |

## How it emphasises the message
The light is the *idea* in the reel (a blessing, "light from Allah"), and it is also the transition device. One fixed point holds the eye while everything around it changes, so cuts between topics feel continuous rather than like hard cuts. Typing text forces word-by-word reading at speaking pace.

## How it exits
Scenes never cut: they dissolve into the light and are re-born from it. The light point itself persists for the whole reel.

## Characteristics
Additive (`screen`) blending for the rays, a Gaussian blur of 3 px on the rays, uneven ray lengths and widths so it reads as real light, and very slow motion everywhere (dust drift 0.15–0.65 px/frame).
