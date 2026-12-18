# Ramadan reel: night background spec

These are the exact values of the emerald night scene behind the hill and tree in the Ramadan01 reel. It's the background of scenes 1–2 and 5–6; the maze scene has its own background.
**Source:** the `Hill` component in `components/Ramadan01/Ramadan01.tsx`, plus `StarField`, `Crescent` and `Fireflies` in `components/shared/looks.tsx`.

**Units:**
- All coordinates are in the composition's **720 × 1280** space at 30 fps.
- The MP4 is rendered at scale 1.5 (**1080 × 1920**), so multiply every x, y, radius and blur by 1.5 for full-size pixels. Opacities and colours don't change.
- `f` is the frame number.

**Layer order (back to front):**
1. Sky gradient
2. Centre green light
3. Star field
4. Moon
5. Tree halo
6. Hill
7. Ground glow
8. Tree
9. Gold dots (fireflies)

## 1. Sky gradient
Linear gradient, **180°** (top to bottom), across the full frame:

| Stop | Colour |
|---|---|
| 0% | `#021510` |
| 52% | `#05291f` |
| 100% | `#0a4232` |

`#021510` is also the solid base colour behind the scene.

## 2. Centre green light
A CSS radial gradient laid over the sky:
`radial-gradient(ellipse 60% 26% at 50% 68%, rgba(90,215,160,0.17), transparent 70%)`

| Value | 720 × 1280 | 1080 × 1920 |
|---|---|---|
| Centre | x 360, y 870.4 | x 540, y 1305.6 |
| Radii (60% of width, 26% of height) | 432 × 332.8 | 648 × 499.2 |
| Colour at centre | rgb(90, 215, 160), alpha **0.17** (≈ `#5ad7a0` at 17%) | same |
| Fade | linear to transparent at **70%** of the radius | same |

**Tree halo** (a soft mint light behind the crown, part of the same centre light):
- **Shape:** an ellipse centred at x **360**, y **860**, filled **`#bfffe0`**, with Gaussian blur **30 px**.
- **Formulas:** radius x = 190 × (0.8 + 0.3·glow), radius y = 170 × (0.8 + 0.3·glow), opacity = 0.07 + 0.09·glow.

| | glow | radius x | radius y | opacity |
|---|---|---|---|---|
| Scenes 1–2 | 0.35 | 171.95 | 153.85 | 0.1015 |
| Scenes 5–6 (end card) | 1.0 | 209 | 187 | 0.16 |

## 3. Star field
- **Count:** **70** stars, colour **`#eafff4`**.
- **Area:** x 0–720 (full width), y **0–900** (nothing below y 900, so no stars over the hill).
- **Size:** radius = rand·1.3 + 0.4, so **0.4–1.7** (0.6–2.55 px at 1080 × 1920). No blur.
- **Opacity / twinkle:** opacity = 0.3 + 0.5 · |sin(f / 20 + i)|, where i is the star's index.
  - Each star swings between **0.3 and 0.8**.
  - The twinkle cycle is 20π ≈ **62.8 frames (≈ 2.09 s)**, the same for every star.
  - Each star is offset by its index, so they never pulse together.
  - There is no depth fade.
- **Random numbers:** positions use the deterministic `rand(seed) = frac(sin(seed·9301 + 49297)·233280)`, with x = rand(i)·720, y = rand(i + 99)·900 and radius from rand(i + 7). The full list is in the appendix.

## 4. Moon (gold crescent + glow)
- **Colour:** the reel accent **`#e8bf68`**.
- **Crescent:**
  - Disc: centre **(628, 148)**, radius **20**.
  - Cut-out circle: centre (628 + 0.42·20, 148 − 0.3·20) = **(636.4, 142)**, radius 0.86·20 = **17.2**.
  - The crescent is the disc minus the cut-out, filled at full opacity.
- **Glow:** a circle at **(628, 148)**, radius 2.6·20 = **52**, with a radial gradient from `#e8bf68` at opacity **0.35** in the centre to opacity **0** at the edge (linear). Static: no pulse.
- **At 1080 × 1920:** centre (942, 222), disc radius 30, glow radius 78.

## 5. Hill
- **Shape:** an SVG path, filled **`#020f0b`** (solid, no stroke):
  ```
  M0 1050 C140 1018 250 1000 360 1000 C470 1000 580 1018 720 1050 L720 1280 L0 1280 Z
  ```
  - A symmetrical low dome: the edges sit at y 1050, the crest is at **(360, 1000)**, and it is filled down to the bottom of the frame.
  - At 1080 × 1920: `M0 1575 C210 1527 375 1500 540 1500 C705 1500 870 1527 1080 1575 L1080 1920 L0 1920 Z`.
- **Ground glow:** an ellipse on the hill, centre **(360, 1090)**, radii **260 × 70**, filled **`#0d3a2b`** at opacity **0.55**, blur **24 px**.
- **Tree, for reference:** the glowing white tree stands on the crest. Base at (360, 1004), height 330, colour `#f4fff9`, glow opacity 0.6 + 0.4·glow.

## 6. Gold dots (fireflies)
- **Count and colour:** **12** dots, colour **`#f2c66b`**.
- **Area:** x 0–720, y **420–1120** (base position), plus drift.
- **Size:** radius = 10 + rand·6, so **10–16** (15–24 px at 1080 × 1920).
- **Fill:** a soft radial gradient, so each dot is a bright core with a halo:

  | Stop | Colour | Opacity |
  |---|---|---|
  | 0% | `#f2c66b` | 1 |
  | 25% | `#f2c66b` | 0.55 |
  | 100% | `#f2c66b` | 0 |

- **Opacity (pulse):** 0.25 + 0.75 · max(0, sin(f / (18 + rand·14) + i·1.7)).
  - Each dot pulses between **0.25 and 1.0**, with a cycle of 113–201 frames (3.8–6.7 s) that differs per dot.
  - It rests at 0.25 for the half of the cycle where the sine is negative.
- **Drift (slow float):**
  - x = base x + 22 · sin(f / (40 + rand·30) + i)
  - y = base y + 16 · cos(f / (50 + rand·30) + i)
  - So each dot drifts **±22** horizontally and **±16** vertically.

## Appendix: exact star and dot positions (720 × 1280 units)
Generated from the same `rand` the reel uses.

### Stars (opacity = 0.3 + 0.5·|sin(f/20 + phase)|)
| # | x | y | radius | twinkle phase (rad) |
|---|---|---|---|---|
| 0 | 603.7 | 822.7 | 0.99 | 0 |
| 1 | 67.4 | 416.5 | 0.41 | 1 |
| 2 | 241.7 | 876.2 | 0.44 | 2 |
| 3 | 41.3 | 516.0 | 1.34 | 3 |
| 4 | 638.1 | 287.2 | 1.48 | 4 |
| 5 | 78.0 | 472.5 | 1.57 | 5 |
| 6 | 351.5 | 708.7 | 1.12 | 6 |
| 7 | 325.1 | 802.4 | 1.25 | 7 |
| 8 | 5.6 | 633.8 | 1.29 | 8 |
| 9 | 24.5 | 436.9 | 1.63 | 9 |
| 10 | 518.8 | 605.8 | 1.16 | 10 |
| 11 | 600.8 | 489.4 | 0.74 | 11 |
| 12 | 650.4 | 5.9 | 0.47 | 12 |
| 13 | 398.9 | 397.8 | 1.27 | 13 |
| 14 | 472.7 | 273.2 | 0.61 | 14 |
| 15 | 492.6 | 430.8 | 0.52 | 15 |
| 16 | 681.1 | 498.2 | 1.12 | 16 |
| 17 | 421.8 | 304.5 | 1.46 | 17 |
| 18 | 186.0 | 876.5 | 0.70 | 18 |
| 19 | 39.9 | 284.4 | 1.50 | 19 |
| 20 | 481.0 | 29.2 | 0.45 | 20 |
| 21 | 117.5 | 819.2 | 0.41 | 21 |
| 22 | 68.5 | 60.4 | 1.36 | 22 |
| 23 | 398.9 | 56.0 | 1.19 | 23 |
| 24 | 588.2 | 588.1 | 0.43 | 24 |
| 25 | 167.0 | 702.8 | 0.43 | 25 |
| 26 | 608.8 | 67.6 | 0.46 | 26 |
| 27 | 28.7 | 705.1 | 0.74 | 27 |
| 28 | 7.3 | 391.8 | 1.48 | 28 |
| 29 | 532.5 | 711.3 | 0.72 | 29 |
| 30 | 436.4 | 84.8 | 1.31 | 30 |
| 31 | 14.6 | 432.3 | 0.76 | 31 |
| 32 | 16.7 | 93.2 | 0.65 | 32 |
| 33 | 34.4 | 492.9 | 1.00 | 33 |
| 34 | 188.6 | 315.1 | 0.85 | 34 |
| 35 | 595.6 | 296.6 | 1.44 | 35 |
| 36 | 177.4 | 390.4 | 0.43 | 36 |
| 37 | 505.2 | 250.4 | 1.55 | 37 |
| 38 | 197.0 | 877.2 | 1.11 | 38 |
| 39 | 138.2 | 834.9 | 0.67 | 39 |
| 40 | 330.3 | 864.4 | 1.00 | 40 |
| 41 | 249.9 | 154.9 | 0.48 | 41 |
| 42 | 575.7 | 58.4 | 1.07 | 42 |
| 43 | 17.6 | 10.7 | 0.59 | 43 |
| 44 | 637.7 | 336.5 | 0.51 | 44 |
| 45 | 392.9 | 20.8 | 1.10 | 45 |
| 46 | 148.8 | 641.1 | 1.01 | 46 |
| 47 | 330.5 | 785.8 | 1.16 | 47 |
| 48 | 42.9 | 430.4 | 1.00 | 48 |
| 49 | 373.0 | 673.2 | 1.42 | 49 |
| 50 | 107.9 | 659.1 | 0.66 | 50 |
| 51 | 61.4 | 812.2 | 0.89 | 51 |
| 52 | 386.3 | 811.2 | 1.47 | 52 |
| 53 | 340.3 | 512.1 | 1.18 | 53 |
| 54 | 420.1 | 633.8 | 0.63 | 54 |
| 55 | 334.2 | 684.5 | 0.85 | 55 |
| 56 | 564.6 | 894.5 | 0.89 | 56 |
| 57 | 143.7 | 556.0 | 0.73 | 57 |
| 58 | 273.8 | 748.9 | 1.26 | 58 |
| 59 | 592.4 | 245.0 | 0.45 | 59 |
| 60 | 433.7 | 459.7 | 1.45 | 60 |
| 61 | 128.0 | 529.2 | 0.72 | 61 |
| 62 | 249.6 | 507.2 | 0.67 | 62 |
| 63 | 273.5 | 299.4 | 1.36 | 63 |
| 64 | 180.1 | 287.9 | 1.14 | 64 |
| 65 | 475.3 | 397.0 | 0.85 | 65 |
| 66 | 25.7 | 326.1 | 1.35 | 66 |
| 67 | 583.8 | 504.8 | 1.42 | 67 |
| 68 | 178.9 | 830.0 | 0.67 | 68 |
| 69 | 151.8 | 470.1 | 0.42 | 69 |

### Gold dots (base position; drift and pulse as in section 6)
| # | base x | base y | radius | drift-x period (frames) | drift-y period (frames) | pulse period (frames) | pulse phase (rad) |
|---|---|---|---|---|---|---|---|
| 0 | 14.6 | 545.9 | 12.0 | 409 | 325 | 191 | 0.0 |
| 1 | 16.7 | 894.5 | 10.3 | 269 | 481 | 123 | 1.7 |
| 2 | 34.4 | 970.3 | 15.3 | 315 | 335 | 156 | 3.4 |
| 3 | 188.6 | 756.1 | 10.6 | 262 | 406 | 153 | 5.1 |
| 4 | 595.6 | 560.5 | 12.9 | 418 | 399 | 114 | 6.8 |
| 5 | 177.4 | 865.7 | 12.7 | 272 | 316 | 116 | 8.5 |
| 6 | 505.2 | 782.1 | 10.0 | 343 | 321 | 176 | 10.2 |
| 7 | 197.0 | 471.4 | 10.2 | 336 | 450 | 186 | 11.9 |
| 8 | 138.2 | 557.7 | 14.3 | 253 | 471 | 193 | 13.6 |
| 9 | 330.3 | 969.1 | 15.0 | 258 | 484 | 162 | 15.3 |
| 10 | 249.9 | 555.7 | 15.4 | 387 | 419 | 171 | 17.0 |
| 11 | 575.7 | 898.3 | 13.3 | 409 | 438 | 173 | 18.7 |
