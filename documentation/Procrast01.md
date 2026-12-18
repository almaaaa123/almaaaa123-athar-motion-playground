# Procrast 01: "The box follows you"

A psychology explainer for everyone: why we put things off, and three steps out. It is set in emerald Athar Night with a voice-over. The person is a simple neutral figure, not the host, because there's no exercise.
**Source:** `components/Procrast01/` · 2297 frames (76.6 s), with voice-over · render: `npx remotion render <bundle> Procrast01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved)
1. The task you avoided all day comes to bed with you. Here's why that happens.
2. When something feels overwhelming, boring or uncomfortable, your brain looks for an exit.
3. So you check your phone. One more video. Later.
4. And for a moment, it feels like relief.
5. But the relief doesn't last. The task is still there, and part of your mind keeps reminding you.
6. You're not getting rid of the discomfort. You're just postponing it. *(the box scene)*
7. Psychologists Sirois and Pychyl describe procrastination as short-term mood repair. You feel better now, and your future self inherits the stress.
8. A 2025 study of 1,035 people tested a short exercise. Afterwards, people felt more likely to get to the task they'd been avoiding.
9. It came down to three steps. *(the loop opens)*
10. One, name the feeling. Overwhelmed, bored, afraid of getting it wrong.
11. Two, shrink the task. Not three hours of studying. Open the book, and read one page.
12. Three, pick a reward for after you make progress.
13. Stop waiting to feel motivated before you begin.
14. Avoiding the task gives you a moment of relief. Finishing it gives you something better: peace of mind.
15. Send this to someone who's been carrying a box all week.

**Wording differences from the approved draft:**
- In lines 10 and 11, the lists are joined with commas ("One, name the feeling", "Open the book, and read one page"). Very short sentences can run together in one continuous take, so this keeps every break clean.
- Line 8 is spoken with the numbers spelled out ("twenty twenty-five", "one thousand and thirty-five"). The caption shows the digits, and `CAP_WORDS` in the component maps each spoken word onto its caption word.

## Scenes
Every frame number comes from the measured voice-over (`components/Procrast01/vo.ts`).

| Line | What happens |
|---|---|
| 1 | Night bedroom, with a window and **11:47 PM**. The person is in bed. A box labelled **THE TASK** glows at the foot of the bed and slides one step closer on "comes to bed with you". |
| 2 | The box sits in the middle of the frame. **OVERWHELMING · BORING · UNCOMFORTABLE** pills arrive on their words, and a lit doorway labelled **EXIT** opens. |
| 3 | A phone feed swipes past with vertical motion blur, and a **LATER** stamp lands. |
| 4–5 | A **RELIEF** meter fills while warm light rises, then drains on "doesn't last". The box comes back and pulses on "keeps reminding you". On-screen only: *The relief is the trap.* |
| 6 | **The box scene.** The person sets the box down (it lands with a bounce and dust), dusts off their hands and walks away. The box hops after them, three hops, and stops when they stop; the person glances back. On-screen only: *It follows you.* |
| 7 | **NOW / LATER** split. The box arcs from the calm person on the NOW side to the faded **FUTURE YOU** on "inherits", who sags under it. Source: Sirois & Pychyl, 2013. |
| 8 | A **2025 STUDY** pill. 1,035 dots fill as the counter runs to 1,035. A dial moves a modest step from LATER toward SOON ("I'll get to it soon"), because the result is self-reported and the effect was modest. Source: Garg, Shelat & Schooler, 2025. |
| 9–12 | Three sealed cards, **1 · 2 · 3**, flip open one by one, with a glow on the active card. **NAME IT:** three feeling pills. **SHRINK IT:** a **3 HOURS** bar shrinks to a gold **1 PAGE** chip, and the box shrinks with it. **REWARD IT:** a progress line runs to a star that pops. |
| 13 | **MOTIVATION** is struck through, **START** appears, and the person walks over and lifts the now-small box. |
| 14 | Back to the bedroom, at 11:47 PM. On "Finishing it", the box folds and dissolves into rising light, the clock flips to **10:30 PM**, and the room warms. |
| 15 | A gold **Send** button and a tiny box, which hops once on "box". The end frame holds 2 s. |

The floor scenes (4–6, 7, 13) are drawn 1.4× around the floor line, so the person and the box read on a phone.
**Text and silence:** each caption appears on the frame its sentence starts and is gone by the frame it ends, including the last one. The two on-screen-only lines show only while their sentence is spoken. Object labels and the Send button stay up through pauses.

## Checklist (Athar video guide)
- **Identity + pain in frame 1:** the task that comes to bed with you.
- **Numbers:** 11:47 PM, 1,035 people, 3 hours → 1 page.
- **Visible progress:** the relief meter, the dot grid and the three cards.
- **One mechanism + analogy:** short-term mood repair; the box that follows you.
- **Self-test / small dose:** name it, shrink it, reward it (one page).
- **One CTA:** send this to one person.
- **Sources on screen,** plus "Educational, not medical advice."
- **Voice-over:** the reel voice setup, Kokoro af_heart, speed 0.95, **one continuous take**.
  - **Names:** Sirois and Pychyl go as IPA (`sɪɹwˈɑː` see-RWAH, `pˈɪtʃəl` PITCH-ul; version A of the check clip, pending Alma's pick).
  - **Pauses:** 0.4 s within a script line, 0.6 s between lines, 0.7 s before the research, the three steps and the ending.
  - **Level:** −13 LUFS, stereo. No music.
- **Measured on the rendered MP4** (2026-12-18):

  | Check | Result |
  |---|---|
  | ffprobe | 76.587 s, 1080×1920, H.264 + AAC stereo |
  | silencedetect (−38 dB, 0.3 s) | 25 pauses, 0.40–0.70 s, plus the 2.0 s end hold |
  | loudnorm | −13.1 LUFS integrated, −1.6 dBTP |
  | Speech to text (pocketsphinx, not told the script) | all 26 sentences found, in order; 189/204 words. "Sirois and Pychyl" was heard as "your wind chill", because the names are not in its dictionary. |
  | Frames | caption zone empty in every pause and in the end hold |

- **Regenerate:**
  1. `python3 -I tools/tts/vo_procrast01.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <outdir>`
  2. `python3 -I tools/tts/time_procrast01.py <outdir> .`
