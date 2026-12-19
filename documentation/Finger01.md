# Finger 01: "Your fingertips are witnesses"

A finger exercise the viewer does along, the brain science behind it, then the turn to counting istighfar on the fingertips, as the Prophet ﷺ counted his dhikr. Formula A ("Her Body, Explained") with a self-test, for Muslim women. Emerald Athar Night. One glowing line-art hand stays on screen the whole time (no cuts, no host: her poses are full-body exercises).
**Source:** `components/Finger01/` · 1618 frames (53.9 s), with voice-over · render: `npx remotion render <bundle> Finger01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved, 2026-12-19)
| # | Part | Line | Voice (s) |
|---|---|---|---|
| 1 | Hook | Something your fingers can do in five seconds uses several parts of your brain at once. | 0.2–5.4 |
| 2 | Open loop | There's a reason scientists use this exact movement inside brain scanners. | 6.0–10.7 |
| 3 | Demo | Try it now. Thumb to index finger, then middle, ring and pinky. | 11.4–15.9 |
| 4 | Demo | Now go back, eyes closed. | 16.5–18.5 |
| 5 | Science | Each touch uses the parts that feel, move and keep the order. | 19.2–23.5 |
| 6 | Science | And the areas that move your fingers are linked to the ones that count. | 24.1–27.7 |
| 7 | Turn | Muslims have counted on their fingers like this for fourteen centuries. | 28.4–32.5 |
| 8 | Turn | The Prophet, peace be upon him, counted his dhikr on his fingers. (caption: ﷺ) | 33.1–37.2 |
| 9 | Turn | He told the believing women to count on their fingertips, because the fingers will be asked and made to speak. | 37.8–44.0 |
| 10 | Payoff | So the next time you count istighfar, your fingertips are witnesses. | 44.7–49.0 |
| 11 | CTA | Send this to a sister who'll count with you today. | 49.6–51.9, then a 2 s hold |

## Sources (on screen)
- Karni et al. 1995, *Nature* 377:155–158: brain scans (fMRI) of a thumb-to-finger sequence. Lines 2 and 5.
- Andres, Seron & Olivier 2007, *Journal of Cognitive Neuroscience* 19(4):563–576: hand motor circuits and counting. Line 6.
- Abu Dawud 1502, Tirmidhi 3486: Abdullah ibn ʿAmr saw the Prophet ﷺ counting tasbih on his hand. Line 8.
- Abu Dawud 1501, Tirmidhi 3583 (hasan): Yusayrah's hadith to the women, وَاعْقِدْنَ بِالْأَنَامِلِ, "and count on the fingertips, for they will be asked and made to speak". Line 9.
- "Educational, not medical advice." The hadiths are about dhikr (tasbih, tahlil); counting istighfar on the fingers follows that practice, so the voice says "dhikr". The science and the Sunnah are shown side by side; nothing claims one proves the other.

## Scenes
| Beat | Picture |
|---|---|
| Hook | Opens close on the thumb–index touch (a gold spark) and pulls back to the hand; a small brain lights three areas on "at once". |
| Open loop | A scanner ring draws around the brain ("fMRI"); Karni 1995 on screen. |
| Demo | The hand grows: touches land on index, middle, ring, pinky with the words; back the other way; "eyes closed" dims the frame to the hand. Pills: FORWARD, BACK, EYES CLOSED. |
| Science | Brain side view: FEEL, MOVE, ORDER light on the words; a link runs from the finger area to COUNT and the numbers 1–5 pop over the fingertips. |
| Turn | The hand grows again and counts across the three joints of each finger (gold beads, a counter), with أَسْتَغْفِرُ اللّٰهَ in Aref Ruqaa; the hadith references; وَاعْقِدْنَ بِالْأَنَامِلِ word by word (Amiri). |
| Payoff | The fingertips light one by one on "your fingertips are witnesses". |
| CTA + end | The Send pill; the title *Your fingertips are witnesses.* arrives last; the camera closes on the same thumb–index touch as the first frame, so the reel loops. |

Reel-skill moves used: pullback, match cut (the demo hand becomes the counting hand), word-by-word gloss, title last with loop, glow (eyes closed).

## Voice-over
Alma's ElevenLabs "Lauren" recording (Friendly, Comforting and Soft; 2026-12-19), not Kokoro. The recording also read the section labels ("two, open loop", "three, demo"…) and her direction note at the end, so only the twelve script sentences are kept, in order. The spans kept from the original file (seconds) are 1.00–6.16, 8.79–13.44, 15.93–16.55, 16.95–20.41, 21.99–23.94, 26.66–30.91, 32.56–36.16, 38.55–42.58, 43.99–48.09, 49.60–55.79, 58.10–62.36 and 65.10–67.38. They are then leveled and timed by `tools/tts/time_finger01.py` (pauses 0.4 / 0.6 / 0.7 s before the four turns). `tools/tts/vo_finger01.py` holds the script and a Kokoro fallback take (with `dhikr` and `istighfar` as IPA).

`tools/tts/vo_timing.py` now measures each corrected pause where it is meant to be, so a long comma pause inside a sentence ("The Prophet, peace be upon him") is never taken for a sentence break.

## Checks (final render)
- ffprobe: 1080×1920, 1618 frames, 53.95 s, with audio.
- Pauses (silencedetect −38 dB, 0.3 s): 11 sentence pauses of 0.40–0.70 s, 2 natural comma pauses of 0.33 s, end hold 2.0 s.
- Loudness: −13.1 LUFS, −2.6 dBTP.
- Speech-to-text: all 12 sentences in order, no label words left; 105/134 words matched (misses are the transcriber's: "profit", "they cut" for dhikr).
- Caption zone in every pause and the end hold: at most 13 bright pixels (stars only).
- Arabic checked with Harakah: no errors.
