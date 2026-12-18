# Procrast 01: "The box follows you"

A psychology explainer for everyone: why we put things off, and three steps out. It is set in emerald Athar Night with a voice-over. The person is a simple neutral figure, not the host, because there's no exercise.
**Source:** `components/Procrast01/` · 1703 frames (56.8 s), with voice-over · render: `npx remotion render <bundle> Procrast01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Structure (Alma's retention timeline)
| Part | Target | Measured |
|---|---|---|
| **Hook:** make them stop scrolling | 0–2 s | 0.2–2.6 s |
| **Open loop:** an unexpected idea | 3–8 s | 3.2–6.3 s |
| **Discovery:** research, explanation, insight | 8–25 s | 7.0–26.0 s |
| **Value:** something practical to apply | 25–45 s | 26.7–46.1 s |
| **Payoff:** a memorable thought | final seconds | 46.7–54.8 s, then a 2 s hold |

## Script (as approved: the tightened version)
**HOOK**
1. The task you avoided all day comes to bed with you.

**OPEN LOOP**

2. It's not laziness. Your brain is protecting your mood.

**DISCOVERY**

3. When a task feels heavy, your brain looks for an exit.
4. Your phone. One more video. Later.
5. The relief is real, but it doesn't last.
6. You're not getting rid of the discomfort. You're just postponing it. *(the box scene)*
7. Psychologists Sirois and Pychyl call this short-term mood repair. Your future self inherits the stress. *(the loop closes)*

**VALUE**

8. A 2025 study of 1,035 people tested three small steps.
9. One, name the feeling. Bored, overwhelmed, afraid of getting it wrong.
10. Two, shrink the task. Not three hours. One page.
11. Three, pick a reward for after.
12. Afterwards, people felt more likely to get to it.

**PAYOFF**

13. Avoiding the task buys you a moment of relief. Finishing it buys you peace of mind.
14. Send this to someone who's been carrying a box all week.

**Numbers in line 8:** they are spoken spelled out ("twenty twenty-five", "one thousand and thirty-five"), and the caption shows the digits. `CAP_WORDS` in the component maps each spoken word onto its caption word.

## Scenes
Every frame number comes from the measured voice-over (`components/Procrast01/vo.ts`).

| Line | What happens |
|---|---|
| 1 | Night bedroom, with a window and **11:47 PM**. The person is in bed. A box labelled **THE TASK** glows at the foot of the bed and slides one step closer on "comes to bed with you". |
| 2 | **LAZINESS** is struck through. A glow rises on "protecting", and a gold **MOOD** pill appears on "mood". |
| 3 | The box sits in the middle of the frame. **HEAVY** appears and the box sinks a little, then a lit doorway labelled **EXIT** opens. |
| 4 | A phone feed swipes past with vertical motion blur, and a **LATER** stamp lands. |
| 5 | A **RELIEF** meter fills on "real", then drains on "doesn't last". The box comes back, pulsing. On-screen only: *The relief is the trap.* |
| 6 | **The box scene.** The person sets the box down (it lands with a bounce and dust), dusts off their hands and walks away. The box hops after them, three hops, and stops when they stop; the person glances back. On-screen only: *It follows you.* |
| 7 | **NOW / LATER** split, with a **MOOD REPAIR** pill. On "inherits", the box arcs to the faded **FUTURE YOU**, who sags under it. Source: Sirois & Pychyl, 2013. |
| 8 | A **2025 STUDY** pill. 1,035 dots fill as the counter runs. On "three small steps", three sealed cards **1 · 2 · 3** arrive. Source: Garg, Shelat & Schooler, 2025. |
| 9–11 | The cards flip open one by one, with a glow on the active card. **NAME IT:** three feeling pills. **SHRINK IT:** a **3 HOURS** bar shrinks to a gold **1 PAGE** chip, and the box shrinks with it. **REWARD IT:** a progress line runs to a star that pops. |
| 12 | "I'll get to it soon": a dial moves a modest step from LATER toward SOON, because the result is self-reported and the effect was modest. 1,035 people, with the source. |
| 13 | Back to the bedroom, at 11:47 PM. On "Finishing it", the box folds and dissolves into rising light, the clock flips to **10:30 PM**, and the room warms. |
| 14 | A gold **Send** button and a tiny box, which hops once on "box". The end frame holds 2 s. |

The floor scenes (5, 6, 7) are drawn 1.4× around the floor line, so the person and the box read on a phone.
**Text and silence:** each caption appears on the frame its sentence starts and is gone by the frame it ends, including the last one. The two on-screen-only lines show only while their sentence is spoken. Object labels and the Send button stay up through pauses.

## Checklist (Athar video guide)
- **Identity + pain in frame 1:** the task that comes to bed with you.
- **Numbers:** 11:47 PM, 1,035 people, 3 hours → 1 page.
- **Visible progress:** the relief meter, the dot grid and the three cards.
- **One mechanism + analogy:** short-term mood repair; the box that follows you.
- **Small dose:** name it, shrink it, reward it (one page).
- **One CTA:** send this to one person.
- **Sources on screen,** plus "Educational, not medical advice."
- **Voice-over:** the reel voice setup, Kokoro af_heart, speed 0.95, **one continuous take**.
  - **Names:** Sirois and Pychyl go as IPA (`sɪɹwˈɑː` see-RWAH, `pˈɪtʃəl` PITCH-ul; version A of the check clip, pending Alma's pick).
  - **Pauses:** 0.4 s within a script line, 0.6 s between lines, 0.7 s before the discovery, the value and the payoff.
  - **Level:** −13 LUFS, stereo. No music.
- **Measured on the rendered MP4** (2026-12-18):

  | Check | Result |
  |---|---|
  | ffprobe | 56.768 s, 1080×1920, H.264 + AAC stereo |
  | silencedetect (−38 dB, 0.3 s) | 22 pauses, 0.40–0.70 s, plus the 2.0 s end hold |
  | loudnorm | −13.1 LUFS integrated, −2.0 dBTP |
  | Speech to text (pocketsphinx, not told the script) | all 23 sentences found, in order; 138/150 words. "Sirois and Pychyl" was heard as "your wine and pitch i'll": the names are not in its dictionary, but the "pitch" sound is there. |
  | Frames | caption zone empty in every pause and in the end hold |

- **Regenerate:**
  1. `python3 -I tools/tts/vo_procrast01.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <outdir>`
  2. `python3 -I tools/tts/time_procrast01.py <outdir> .`
  - This take's very short sentences ("Your phone.", "Later.", "One page.") need `detect_d=0.2` to find every break.
