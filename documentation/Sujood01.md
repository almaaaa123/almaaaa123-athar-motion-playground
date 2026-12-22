# Sujood01: "34 a day"

Formula A ("Her Body, Explained") with a self-test, for Muslim women. 74.9 s, 1080×1920, 30 fps.
Voice: Alma's ElevenLabs "Lauren – Friendly, Comforting and Soft" recording (2026-12-22).

## Script (as recorded)
1. Your lower back feels stiff by Asr. And you already go down to the floor thirty-four times a day.
2. Seventeen rak'ahs. Two sujood in each. That's thirty-four. *(the last sentence was added by the take; kept, it matches 17 × 2 = 34 on screen)*
3. That stiffness isn't age. It's a spine that sat still too long.
4. Here's the part nobody explains.
5. The discs between your vertebrae have almost no blood supply.
6. They feed through movement. Pressure pushes fluid out, and release draws fresh fluid back in.
7. Like a sponge, squeezed and released.
8. In sujood, your neck, back, hips, knees and ankles all bend at once.
9. Try it now. Sit tall, then slowly round your back. Notice where it pulls.
10. That spot is the one asking to move.
11. The Prophet, peace be upon him, taught a man to stay in sujood until he was at rest in it. *(caption shows ﷺ)*
12. So stay for one slow breath in each sujood.
13. If kneeling hurts, praying seated when you need to is allowed. And it still counts.
14. Your back isn't broken. It's waiting for those thirty-four.
15. Send this to a sister whose back aches by Asr.

## Sources on screen
- Urban & Roberts, 2003 · Arthritis Research & Therapy (the disc is fed by diffusion, almost no blood supply)
- Adams & Hutton, 1983 · Spine (posture and the fluid content of lumbar discs)
- Bukhari 757 · Muslim 397: ثُمَّ اسْجُدْ حَتَّى تَطْمَئِنَّ سَاجِدًا (the man who prayed hastily)
- Bukhari 1117: praying seated when unable to stand
- "Educational, not medical advice." Nothing claims sujood treats back pain; the 34 counts the fard prayers only.

## Scenes
- Hook: one faceless line-art figure on a chair, the spine drawn inside the back; the stiff spot starts gold and turns
  amber on "stiff"; ASR pill; 34 TIMES A DAY.
- The map: FAJR 2 · DHUHR 4 · ASR 4 · MAGHRIB 3 · ISHA 4, one dot per rak'ah, each splitting into two sujood, = 34.
- Reframe: DESIGN, NOT DEFECT; a clock sweeps on "still too long".
- Bridge: the camera dives into the stiff spot (after the caption leaves).
- Mechanism: one disc between two vertebrae; vessels stop at the end plate (NO BLOOD SUPPLY); pressure squeezes the
  fluid out, release draws fresh fluid in; the disc turns into a sponge.
- Body map: the figure in sujood on a gold mat; neck, back, hips, knees, ankles light on their words.
- Self-test: TRY IT NOW; the figure sits tall, then rounds; the stiff spot pulses on "pulls".
- Sunnah: the hadith word by word (Amiri, right to left, English gloss), BUKHARI 757 · MUSLIM 397.
- Dose: one slow breath ring around the sujood (BREATHE IN / OUT).
- Gentler version: seated on the chair, ✓ STILL COUNTS, BUKHARI 1117.
- Payoff: the spot turns gold on "broken"; 34 dots ring the figure. CTA: Send pill. Title last: "34 a day."
- Loop: the last frame is the first frame's pose and gold spot.

## Voice
- `tools/tts/vo_sujood01.py` cuts the 24 sentence spans out of the take (found with silencedetect −38 dB, d=0.3, and
  speech-to-text) and joins them with 0.7 s; `tools/tts/time_sujood01.py` sets pauses (0.4 inside a line, 0.6 between
  lines, 0.7 before the bridge, self-test, Sunnah, payoff and send), levels and writes `vo.ts` + the mp3.

## Checks (2026-12-22)
- ffprobe: 1080×1920, 2246 frames, 74.88 s, audio.
- Loudness −13.0 LUFS, peak −2.5 dBFS.
- Pauses 0.40–0.70 s, two in-sentence pauses kept (0.32 s, 0.41 s), end hold 2.0 s.
- Speech-to-text per sentence: all 24 in order, 115/176 words (misses on Arabic words).
- Caption zone in every pause and the hold: ≤12 bright pixels (stars); the one exception is the zoom frame, no caption.
- Harakah: 0 errors.
