# Glut01: "The doors in your thigh"

Formula A ("Her Body, Explained") with a self-test, for everyone, made to be saved. 53.0 s, 1080×1920, 30 fps.
Voice: Alma's ElevenLabs "Lauren" recording (2026-12-23), sped up 12% (ffmpeg atempo, pitch kept).
The take skipped "Zoom in." before line 2; the reel shows ZOOM IN as on-screen text instead.
The host character appears only in the exercise scenes (self-test, the three moves).

## Script (as recorded)
1. There are doors inside your thigh that only open when you move.
2. Your thigh is four muscles, side by side.
3. Each one is made of bundles of fibres, thinner than a hair.
4. And on every fibre, there are tiny doors for sugar.
5. Scientists call them GLUT4.
6. Most of the time, they wait inside the cell.
7. When the muscle squeezes, the doors move to the surface and open.
8. Moving muscle can let sugar in without waiting for insulin.
9. And it stays more open to sugar for hours afterwards.
10. Muscle is about a third of your body weight. That's a lot of doors.
11. Try it now. Squeeze your thigh for five seconds. That's the signal.
12. Three ways to open them today. Ten chair squats. The stairs. A ten-minute walk after you eat.
13. Small moves. Lots of doors.
14. Save this for after your next meal.

## Sources on screen
- Richter & Hargreaves, 2013 · Physiological Reviews (contraction moves GLUT4 to the surface by a pathway that does not
  need insulin; insulin sensitivity stays raised afterwards)
- Janssen et al., 2000 · Journal of Applied Physiology (skeletal muscle ≈ 31% of body mass in women, 38% in men)
- Buffey et al., 2022 · Sports Medicine (short walks after meals lower post-meal glucose)
- "Educational, not medical advice."

## Scenes: one continuous zoom
- Hook: the shared line-art figure; one gold door on the thigh with a pulsing halo; the camera leans in; on "move" she
  bends and the door opens, glucose hexagons slip in. ZOOM IN.
- Zoom 1: the thigh from the front, the four quadriceps numbered and named (vastus lateralis, rectus femoris, vastus
  medialis, vastus intermedius dashed as deep), QUADRICEPS.
- Zoom 2: a bundle of fibres, its end packed with fibres; the fibres draw out; ONE FIBRE beside ONE HAIR.
- Zoom 3: one fibre, BLOOD · SUGAR above. Seven doors pop onto the surface; GLUT4 / GLUCOSE TRANSPORTER 4; the doors sink
  inside (WAITING INSIDE) while the sugar bumps off the wall; the fibre squeezes, the doors rise and open; sugar flows in
  (WITHOUT WAITING FOR INSULIN); a clock, FOR HOURS AFTER.
- Zoom out: doors light along the legs, back and arm; ⅓ OF YOUR BODY WEIGHT IS MUSCLE; they all open on "doors".
- Self-test (host, lunge): TRY IT NOW, the quadriceps squeeze with a 5 SEC ring and doors opening, signal rings.
- Save card (host, clipboard): OPEN THE DOORS with a bookmark, three ticks on their words.
- Payoff: the thigh glows, every door open. CTA: Save. Title last: "The doors in your thigh."
- Loop: the doors go out and the single door returns, as on the first frame.

## Voice
- `tools/tts/vo_glut01.py`: 20 sentence spans, joined with 0.8 s, atempo 1.12 → raw.wav.
- `tools/tts/time_glut01.py`: pauses 0.4 inside a line, 0.55 between lines, 0.65 before the squeeze, zoom out,
  self-test, three moves, payoff and save; −13 LUFS; vo.ts + mp3.

## Checks (2026-12-23)
- ffprobe: 1080×1920, 1590 frames, 53.01 s, audio.
- Loudness −13.1 LUFS, peak −2.2 dBFS.
- Pauses 0.39–0.65 s, end hold 2.0 s.
- Speech-to-text per sentence: all 20 in order, 112/143 words.
- Caption zone in every pause and the hold: ≤12 bright pixels, except two frames where the figure's head is in that zone
  (checked: no caption).
