# Squat01: "The sugar sink"

Formula A ("Her Body, Explained") with a self-test and an exercise demo, for everyone. 54.5 s, 1080×1920, 30 fps.
Voice: Alma's ElevenLabs "Lauren" recording (2026-12-22), sped up 12% with ffmpeg atempo (pitch kept) on her request.
The host character appears only in the exercise scenes (self-test, dose, gentler version).

## Script (as recorded)
1. How easily you get up at seventy is built by one move you already do every day.
2. Standing up from a chair.
3. Your thighs and hips are the biggest muscles you own.
4. After you eat, muscle takes in most of the sugar from your blood.
5. Your legs are your body's biggest sugar sink.
6. When you sit for hours, that sink sits idle.
7. In one study, people with type 2 diabetes did half squats for three minutes, every half hour.
8. Their blood sugar after meals came down.
9. Try it now. Stand up from your chair five times, without your hands.
10. If you needed your hands, that's not failure. It's your starting line.
11. Ten slow chair squats after each meal. Down for three, up for one.
12. If ten is too many, three still counts. Hold a table if you need to.
13. Seventy starts with the chair you're sitting on.
14. Send this to someone who sits all day.

## Sources on screen
- DeFronzo et al., 1981 · Diabetes (muscle takes up most glucose after a meal / under insulin)
- Dempsey et al., 2016 · Diabetes Care (3 min of simple resistance activities, half squats among them, every 30 min
  lowered post-meal glucose in adults with type 2 diabetes); the population is spoken and shown on screen.
- "Educational, not medical advice."

## Scenes
- Hook (0–5 s): AGE 70 in amber; the figure pushes on her knees, trembles, and falls back (strain marks), from the first
  frame. On "built" a glitch REWIND rolls the age down and on "one move" she stands up easily; a TODAY → 70 line.
- The move: THE MOVE · CHAIR SQUAT, one sit and stand.
- Mechanism: THIGHS and HIPS light; sugar flows from a MEAL into the legs; THE SUGAR SINK fills (source 1).
- Idle: she sits, the thighs dim to IDLE, a BLOOD SUGAR gauge rises.
- Study: an 8-hour day with 16 half-squat breaks lighting up, ADULTS WITH TYPE 2 DIABETES; then the after-meal curve:
  SITTING (dashed) and SQUAT BREAKS (gold, lower) drawn on "came down" (source 2).
- Self-test (host, half squat): TRY IT NOW, five sit-to-stands with a 1–5 counter; from "hands" her hands go to her knees
  and the label reads HANDS? THAT'S OK; START line under the chair (host, arms up).
- Dose (host): × 10 AFTER EACH MEAL, DOWN 1 · 2 · 3 · UP beat in time with her squats.
- Gentler (host, clipboard): three dots, THREE STILL COUNTS, a table she holds.
- Payoff: the age line fills TODAY → 70 as she stands. CTA: Send. Title last: "Seventy starts today."
- Loop: she sits and AGE 70 returns, as on the first frame.

## Voice
- `tools/tts/vo_squat01.py`: 18 sentence spans, joined with 0.8 s, atempo 1.12 → raw.wav.
- `tools/tts/time_squat01.py`: pauses 0.4 inside a line, 0.55 between lines, 0.65 before the study, self-test, dose,
  payoff and send; −13 LUFS; vo.ts + mp3.

## Checks (2026-12-22)
- ffprobe: 1080×1920, 1635 frames, 54.51 s, audio.
- Loudness −13.1 LUFS, peak −2.5 dBFS.
- Pauses 0.40–0.65 s, end hold 2.0 s.
- Speech-to-text per sentence: all 18 in order, 128/154 words.
- Caption zone in every pause and the hold: ≤14 bright pixels (stars).
