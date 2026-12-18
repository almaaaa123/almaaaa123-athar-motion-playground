# Habit 01: "One circle a day"

An Athar reel about showing up daily, even for one small habit. It is Formula D (the tracker series) with an open loop, and it leads into the Athar app. It is set in emerald Athar Night with a voice-over. There's no host, because there's no exercise.
**Source:** `components/Habit01/` · 1966 frames (65.5 s), with voice-over · render: `npx remotion render <bundle> Habit01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved)
1. You start Monday with ten new habits. By Thursday, all ten are gone.
2. It's not because you're lazy. Ten was never the plan that works.
3. The women who keep going follow one quiet rule. It isn't discipline. *(the loop opens)*
4. Pick one habit. Just one.
5. Two minutes of Quran. Ten squats after Dhuhr. A glass of water before bed.
6. Then show up for it. Every day. Even when it feels too small to matter.
7. A habit is like a path through grass. Walk it once, and nothing changes. Walk it every day, and the path stays.
8. One study followed 96 people building a new habit for 12 weeks. Missing a single day didn't undo it. What mattered was coming back.
9. So here's the rule. Show up small. And never miss twice. *(the loop closes)*
10. On a hard day, or a period day, do the smallest version. Half a circle is still a circle.
11. I'm building Athar around this. One habit a day, that bends with your life instead of breaking.
12. Comment ONE, and I'll send you early access.
13. Day one starts with one word.

## Scenes
Every frame number comes from the measured voice-over (`components/Habit01/vo.ts`).

| Frames | Line | Technique | What happens |
|---|---|---|---|
| 0–422 | 1–3 | Labels + tag strike (07), open loop | **MONDAY**, then ten habit pills drop in as the first sentence is spoken. On "Thursday" the tag flips to **THURSDAY** and the pills fall away one by one. **LAZY** is struck through, a dim **10** shows "ten was never the plan", and a sealed **THE RULE** card appears with its text blurred (the open loop). **DISCIPLINE** is struck through. |
| 423–663 | 4–5 | Pop + guide glow | A big gold **1** pops on "Pick one habit" and pulses on "Just one". Three dose cards (2 MIN · QURAN, 10 SQUATS · AFTER DHUHR, 1 GLASS · BEFORE BED) arrive as each is said, and a glow moves to each active card. |
| 664–804 | 6 | Visible progress | A grid of 30 circles fills gold one by one, with a DAY counter up to 30. |
| 788–1024 | 7 | Wipe + worn path (08) | A light wipe opens onto the grass field (top view). "Walk it once": one set of footprints that fades. "Walk it every day": repeated passes and the path wears in gold. |
| 1025–1293 | 8 | Study, with the source on screen | **96 PEOPLE** and **12 WEEKS** pills appear on their words. A row of nine circles fills, but one stays empty and dashed (**MISSED**). On "What mattered was coming back", the next circle pops gold (**BACK**). Source: *Lally et al., 2010 · European Journal of Social Psychology*, plus "Educational, not medical advice." |
| 1294–1422 | 9 | Mask reveal (09), the loop closes | The sealed card returns, then "Show up small." rises out of a mask and the gold "*never miss twice.*" rises over a drawn line. |
| 1423–1588 | 10 | Half circle | A big circle with **HARD DAY** and **PERIOD DAY** tags. The left half fills gold, then **STILL COUNTS**. |
| 1589–1763 | 11 | Match cut (05) + pullback (03) | The half circle cuts to the gold crescent at the same place and size, then the camera pulls back to the night hill and the white tree. Brand line *Athar · grow with intention*. A week row shows full and half circles. |
| 1764–1966 | 12–13 | CTA | The comment box rises and O-N-E types in. Post turns gold and breathes. Post is pressed on "one word", the comment appears as posted, and a gold **DAY 1** circle fills. The end frame holds 2 s. |

**Text and silence:** each caption appears on the frame its sentence starts and is gone by the frame it ends, including the last one. So no caption sits in any pause or in the end hold. On-object graphics stay up through pauses: pills, circles, the source line and the comment box.

## Checklist (Athar video guide, Formula D)
- **Identity + pain in frame 1:** "You start Monday with ten new habits."
- **Numbers:** 10 → 1, 30 circles, 96 people / 12 weeks.
- **Visible progress:** the 30-circle grid, the worn path and the study row.
- **Open loop:** "one quiet rule" opens in line 3 and closes in line 9. Bridges are statements.
- **One mechanism + analogy:** the path through grass.
- **Exact small dose:** 2 min Quran / 10 squats after Dhuhr / 1 glass of water, plus "half a circle still counts".
- **One CTA:** Comment ONE for early access.
- **Tone and sources:** anti-guilt (a period day counts), the source is on screen, plus an "educational, not medical advice" line.
- **Voice-over:** follows the reel voice setup:
  - **Voice:** Kokoro af_heart, lang `en-us`, speed 0.95. **One continuous generation of the whole script.**
  - **Quran and Dhuhr:** sent as IPA from Alma's own recording. She chose Quran version B `kʊrˈɑːɑn` and Dhuhr version A `ðˈʊhʊɹ` (English r) (`IPA_OVER_SPELL` in `tools/tts/arabic_ipa.py`).
  - **Athar:** stays the spelling "Aa-thar".
  - **Numbers:** spelled out for the voice; the captions show digits.
  - **Pauses:** 0.4 s between sentences of one script line, 0.6 s between lines, 0.7 s before the rule, "I'm building Athar" and the CTA. Digital silence, with 30 ms of quiet kept around every cut.
  - **Level:** −13 LUFS, limiter, stereo mp3. No music.
- **Measured on the rendered MP4** (2026-12-18):

  | Check | Result |
  |---|---|
  | ffprobe | 65.536 s, 1080×1920, H.264 + AAC stereo |
  | silencedetect (−38 dB, 0.3 s) | 28 pauses, 0.39–0.70 s, none over 0.8 s, plus the 2.0 s end hold |
  | loudnorm | −13.1 LUFS integrated, −2.0 dBTP |
  | Speech to text (pocketsphinx, not told the script) | all 29 sentences found, in order; 154/179 words. Misses: Quran, Dhuhr and Athar (not in its English dictionary), plus English near-misses ("habit" → "have it"/"hobbit", "rule" → "role", "bends" → "ends"). |
  | Frames | caption zone empty in all 28 pauses and in the end hold |

- **Regenerate:**
  1. `python3 -I tools/tts/vo_habit01.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <outdir>`
  2. `python3 -I tools/tts/time_habit01.py <outdir> .`
- **Shared pipeline:** `tools/tts/vo_timing.py` holds the pause-setting and levelling steps, for future reels.
