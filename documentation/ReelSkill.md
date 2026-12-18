# Reel skill: twelve finishing techniques + nine storytelling moves

**What it is:** a technique kit for our reels. Each technique is a reusable piece in `components/shared/reelSkill.tsx`, and the playground item **Reel skill** (`components/ReelSkill/`) shows each one as a labelled 3-second chapter in Athar Night.
**Length:** 1890 frames (63 s): 21 chapters of 90 frames.
**Render:** `npx remotion render <bundle> ReelSkill-athar-night out/x.mp4 --scale=1.5` (1080×1920).

Ramadan01 is unchanged: the kit is ready for it and for later reels when we choose.

## The twelve
| # | Technique | Kit export | Demo (frames) | Our rule |
|---|---|---|---|---|
| 01 | Easing | `CURVES`, `ease()` | 0–89: three dots over the same distance (linear, standard, overshoot) | Every move eases. `standard` = cubic-bezier(0.4, 0, 0.2, 1); `overshoot` = (0.34, 1.56, 0.64, 1). |
| 02 | Motion blur | `MotionBlur`, `speedOf()` | 90–179: a gold orb whose trail grows with its speed | Fast moves only; slow moves stay sharp. |
| 03 | Pullback | `pullback()` | 180–269: from a branch tip out to the whole hill | Ease-out from about 5× to 1×, then a small breath (1 → 0.985 → 1). |
| 04 | Parallax | `Parallax`, `DEPTH` | 270–359: camera pan; stars 0.35×, hill + tree 0.70×, gold dots 1.25× | Suits the night scenes. |
| 05 | Match cut | `matchCut()` | 360–449: the moon's motion becomes the first dot of the route | One motion drives both shots, so the eye never jumps. |
| 06 | Track matte | `TextMatte` | 450–539: the night scene seen through the letters of "RAMADAN", then the window opens | Once per reel, on the key word. |
| 07 | Wipe | `Wipe` | 540–629: a soft sweep of light carries the maze up into the hill | Feathered edge plus a line of light: a sweep, never a hard promo wipe. |
| 08 | Glitch | `Glitch` | 630–719: the host switches from SQUAT to LUNGE through a 9-frame break | **Exercise demo reels only.** Never in the calm reels. |
| 09 | Mask reveal | `MaskReveal` | 720–809: "This" then *Ramadan.* rise from behind a gold line | For the key gold words. |
| 10 | Split text | `splitTimes()` + `Cap` | 810–899: word-by-word caption with its voice beats shown | Use measured voice times when we have them. |
| 11 | Grain | `Grain` | 900–989: split screen, off and on | 0.05–0.09; the demo runs 0.06 over every other chapter. |
| 12 | Glow (and sound) | `GuideGlow` | 990–1079: light leads the eye from pill to pill | **Sound effects stay off** until a reel asks. Some reels will have no sound at all, just a strong hook with a story behind it. Alma will say when. |

## The nine storytelling moves (13–21)
These came from a reference reel Alma liked for its storytelling (a third-party reel, kept out of the repo). Only the moves are taken; its look, topic and branding are not. Each move is fitted to our rules: statements only (no spoken questions), no music, no sound effects, calm Athar Night.

| # | Move | Kit export | Demo (frames) | Our rule |
|---|---|---|---|---|
| 13 | Objection hook | `ObjectionCard` | 1080–1169: "WHAT SHE'S BEEN TOLD" then *Period days don't count for ibadah.*; bridge "Here's what that misses." | Open on what she has been told, **as a statement**. The bridge is a statement too. |
| 14 | Validate, then reframe | `MarkedLine` | 1170–1259: "That sounds fair." → the wrong word underlined in gold → "It hides one mistake." → *Ibadah is more than salah.* | Agree first; mark one word only. No shaming. |
| 15 | Word becomes object | `WordToShape`, `circlePts`, `crescentPts` | 1260–1349: the word *circle* breaks into light that gathers into a gold circle | For the one key word of the reel. Particles curve, never fly straight. |
| 16 | Morph, not cut | `rrectPts`, `morphPts`, `ptsPath` | 1350–1439: box → phone → circle | Use when the idea itself carries over (the problem becomes the tool). Convex shapes morph cleanly. |
| 17 | Logic chain | `ChainLinks` | 1440–1529: four links; the last, gold, reads *You are here.* | Each link is one short statement. Last link = the viewer. |
| 18 | Word-by-word gloss | `WordGloss` + `FONT_AR.amiri` | 1530–1619: رَبِّ زِدْنِي عِلْمًا (Ta-Ha 20:114), each word with its meaning | Whole words only, never split letters; `dir="rtl"`, `lang="ar"`; Amiri font (loaded through Google Fonts, the render machine has no Arabic font); the reference always on screen; check with Harakah before rendering. |
| 19 | Series bar | `SeriesBar` | 1620–1709: ATHAR · ONE CIRCLE, number rolls 02 → 03 | Same bar every episode; only the number changes. Top safe zone. |
| 20 | Cosmos → you → app | `pushChain`, `pushWindow` | 1710–1799: crescent → tree → phone with the habit ring | Each stage zooms past; the next opens through a round window from the focus, so no frame edge ever shows. For app reels: ends on the app. |
| 21 | Title last, then loop | `loopMix` + `MaskReveal` | 1800–1889: *One circle a day.* rises last, then the scene returns to its first frame | Put the title at the end; make the last frame match the first so the replay is seamless. |

## Using a technique in a reel
```tsx
import {CURVES, ease, Grain, MaskReveal, Parallax, DEPTH} from '../shared/reelSkill';
const x = 120 + 480 * ease(f, 12, 50, CURVES.standard);
<Parallax camX={cam} depth={DEPTH.far}><StarField .../></Parallax>
<Grain f={f} opacity={0.06} />
```
Every piece is frame-pure: it takes the frame number and draws the same picture on every render.
