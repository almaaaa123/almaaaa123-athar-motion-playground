# Motion 04: Karaoke caption bar + calendar counter + label pills

**Reference:** reel C, 0:02.80 – 0:07.00 ("Week 1: Back against the wall, arms up, slide them up and down.")
**Source:** `components/Motion04/` · 126 frames

![preview](../previews/Motion04.png)

## What appears
* Mint set (`#d0edd9`) with a darker wall band (x 0–262) and a floor line.
* A full-width semi-transparent caption bar (y 178–288, feathered top and bottom edges). Text is Montserrat 800, 40 px.
* A "30 DAY CHALLENGE" calendar card (170×170 at 448,318, tilted −3°) with a red header and a day number in Montserrat 900, 76 px.
* An orange "WEEK 1" pill with a white border.
* Green contact markers on the wall: a white ring with a soft green halo, plus a dashed contact line.
* A bottom-right label pill (y = 1068) that changes colour with each instruction.
* The figure is a **neutral stand-in**, deliberately not the reference character.

## How it enters
| Frame | Event |
|---|---|
| 6 | Phrase fades into the bar (4 f) with all words at 30 % white. Each word then turns white on its beat, 5.5 f apart (about speaking rate). |
| 10 | Calendar drops in: scale 0.55 → 1.08 → 1, rotate −10° → −3°, 8 f. |
| 11 | WEEK pill pops (0 → 1.15 → 1). |
| 24 / 30 / 38 | Contact markers pop top → bottom (overshoot 1.3), with the dashed line drawing down. |
| 28 | "BACK ON THE WALL" fades in at full size (5 f, scale 0.94 → 1). |

## How it moves
* **Day counter** ticks 1, 2, 3, 4, 5, 6 at f 10 / 28 / 44 / 58 / 80 / 92. Each tick pops 1.25 → 1 (6 f), so time passing is shown as rhythm.
* **Phrases** change at f 20 / 58 / 80. Each new phrase fades in grey and is then "read" left to right.
* **Label pill** swaps at f 59 ("ARMS UP", blue) and f 88 ("SLIDE UP AND DOWN", red). The old one cuts out 2 f before the new one appears.
* From f 88 the arm slides (cosine, 22 f period) with a red double-headed arrow following it.

## How it emphasises the message
Every element confirms what is being said *at that moment*: the caption shows the words, the pill names the action, the markers show where, and the calendar shows how long. The eye moves in a Z pattern: caption → calendar → figure → pill. The karaoke highlight keeps the viewer reading at exactly the narrator's pace, which helps with sound-off viewing (most Reels are watched muted).

## How it exits
Nothing exits with animation. Each element is replaced in place (phrase, label, day), so the layout stays stable and only the information changes.
