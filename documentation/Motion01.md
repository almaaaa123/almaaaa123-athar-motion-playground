# Motion 01: Count-up ring intro

**Reference:** reel A, 0:00.00 – 0:03.67 ("Islamic ways to get *smarter*", 24 ways)
**Source:** `components/Motion01/` · 110 frames @ 30 fps · 720×1280

![preview](../previews/Motion01.png)

## What appears
A large bold number (Poppins 700, 154 px, `#f0e4d9`) at the centre of a ring of **24 four-point stars** (one star per counted item, r = 220 px around 360,672) joined by a thin gold line. "WAYS" sits under the number in spaced monospace (20 px, +0.42 em, gold). A two-line headline sits above at y = 272 / 345.

## How it enters
| Frame | Event |
|---|---|
| 5 | Ring starts sweeping clockwise from 12 o'clock. Stars pop as it reaches them (0 → 1.35 → 1 scale, 7 f). |
| 8 | A dim "0" fades to 40 % opacity. |
| 11 | "Islamic ways" fades in already visible as warm grey (`#6d635b`), then warms to white over about 7 f. |
| 12 | The number brightens to 100 % and starts counting. |
| 19 | "to get" (same grey → white treatment). |
| 26 | "*smarter*" in Playfair Display italic, dim → gold. |
| 40 | "WAYS" fades in (8 f). |
| 48 | Ring closes. |
| 50 | Count lands on 24. |

## How it moves
* **Count:** a gentle S-curve, `bezier(0.25, 0, 0.75, 1)` over frames 12–50. Measured reference values were 4 @ f20, 12 @ f30, 19 @ f40, 23 @ f47, 24 @ f50. Ours: 3, 11, 19, 23, 24.
* **Ring:** a *separate, linear* track that starts 7 frames before the count and finishes 2 frames before it. This lead matters: the eye sees "progress" first, and the digits arrive to confirm it.
* The stars pop (scale overshoot), the line draws continuously, and the background stars twinkle very slowly (period ≈ 3 s).

## How it emphasises the message
"24 ways" is the promise of the whole video. The count makes the number feel *earned and large*, and the ring closing gives a physical sense of "complete set". The emphasis word is carried by a **change of typeface and colour**, not size, so the headline keeps its rhythm.

## How it exits
| Frame | Event |
|---|---|
| 96 | Everything dims to 45 % (6 f). At the same time a 2 px horizontal line wipes outwards from the centre (8 f, ease-in-out) through the middle of the number. |
| 100 | Everything except the line fades out (4 f). |

The line **is not removed**: it becomes the horizon of the next scene (Motion 02). This is the transition.

## Characteristics
Hold ≈ 1.5 s. Easing: S-curve for the count, overshoot for stars, ease-in-out for the line. No camera movement and no blur: all motion is in the elements themselves.

## Measured vs estimated
Measured from frames: positions, sizes, colours, every beat above. Estimated: fonts (closest Google Fonts) and the exact star shape.
