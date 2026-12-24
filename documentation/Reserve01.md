# Reserve01: "Your emergency fund"

Formula A ("Her Body, Explained") for women, the first reel with **Pearl**, Athar's 3D character, and the first with the
new caption style. 68.3 s, 1080×1920, 30 fps.
Voice: Alma's ElevenLabs "Lauren" recording (2026-12-24), sped up 12% (ffmpeg atempo, pitch kept).

## Pearl (components/shared/athar3d/Character.tsx)
- A faceless female artist's mannequin built from smooth primitives with three.js inside Remotion (@remotion/three).
- Matte cream body, tan joints; the working muscles fill deep red (Alma: zoomed muscle is red, and Pearl's glow too).
- Posed by joint angles (hip, knee, ankle, shoulder, elbow, lean, spine, neck); `plant()` keeps the feet on the floor.
- Props: `mass` (limb thickness, for muscle loss), `bag` (a shopping bag), plus `Bed`, `Chair`, `Floor`, `Lights`.
- Pose library `POSE`: stand, standTall, squat, sit, rise, sitPush, risePush, carry, lie.
- Renders need WebGL in headless Chromium: pass `--gl=swangle` to `remotion still` / `remotion render`.

## Captions (components/shared/boxCap.tsx)
Big top words in chunks of up to 4 (break at punctuation); the spoken word sits in a gold box, said words bright, words
to come dim, *accent* words gold. A chunk is on screen only while its words are spoken.

## Script (as recorded)
1. Your muscle isn't for looks. It's your emergency fund.
2. After thirty, women lose three to eight percent of it every decade. Menopause speeds it up.
3. And the day you need it most is the day you get sick.
4. When you're ill, your body breaks muscle down into amino acids.
5. They feed your immune system, heal your wounds, and help your liver make sugar.
6. Muscle is the bank. Illness is the withdrawal.
7. Same illness, two women. The one with more saved has more to spend.
8. And it's never too late to save.
9. In 1990, scientists gave strength training to ten frail people aged around ninety.
10. In eight weeks, their strength nearly tripled. Their thigh muscle grew. And they walked faster.
11. Your thighs are your biggest savings account. And one move fills them. The squat.
12. Sit back to a chair, tap it, stand up. Slowly. No hands.
13. Ten reps, three rounds, two or three times a week.
14. Too hard? Use your arms. Too easy? Hold your shopping bag.
15. Send this to a woman who thinks she's too old to start.

## Sources on screen
- Volpi et al., 2004 · Curr Opin Clin Nutr Metab Care (muscle loss 3–8% per decade after 30)
- Wolfe, 2006 · Am J Clin Nutr (muscle as the body's protein reserve in illness)
- Fiatarone et al., 1990 · JAMA 263(22):3029–34 (10 frail adults aged 90 ± 1, 8 weeks of high-intensity resistance
  training; in the 9 who finished, strength +174% ± 31%, midthigh muscle area +9.0% ± 4.5%, tandem gait speed +48%).
  The study page is redrawn from the published abstract (real title, authors, date, pages, quoted results; other text
  shown as grey lines) and labelled "Recreated from the published abstract". The study trained the thighs on a machine;
  the reel offers the chair squat as the home move for the same muscles.
- "Educational, not medical advice."

## Scenes
- Hook: Pearl stands, her thighs red, a gold vault door on the thigh swings open: EMERGENCY FUND.
- Ageing: AGE 30 → 60 while her limbs thin and the red fades; −3–8% MUSCLE / DECADE; MENOPAUSE ▸▸ FASTER.
- Hospital: Pearl in a bed from the foot end, a monitor, DAY 1; the camera dives into her thigh (ZOOM IN).
- Zoom: photoreal images (AI-generated with vidIQ, our own prompts: emerald background, gold rim light) of a thigh
  cross-section, then one muscle fibre; slow push-ins, a crossfade, and animated gold amino acids breaking off the fibre.
  Top and bottom are darkened so the caption and source stay readable. Files: components/Reserve01/img/.
- Blood: a vessel with red cells and gold amino acids; three targets light on their words: immune, healing, liver → sugar.
- BANK → WITHDRAWAL: a red muscle-balance bar fills, then drains.
- Two women: two Pearls in beds (thin and strong) with balance bars; the thin one runs out.
- NEVER TOO LATE.
- The study's page slides in; highlights sweep across the title and each result as it is said; ×2.7 / +9% / +48% tags.
- The squat: side view, thighs and glutes fill red, BIGGEST SAVINGS ACCOUNT, one squat, THE SQUAT.
- Chair squats with cues (SIT BACK, TAP, STAND UP, ✓ KNEES OVER TOES, SLOWLY · NO HANDS), a 1–10 rep counter, three
  round dots, 2–3× / WEEK; then the easier version (pushing with the arms) and the harder one (holding a bag).
- CTA: Send. The last frames return to the first (standing, the vault door closed) for the loop.

## Voice
- `tools/tts/vo_reserve01.py`: 25 sentence spans, joined with 0.8 s, atempo 1.12 → raw.wav.
- `tools/tts/time_reserve01.py`: pauses 0.4 inside a line, 0.5 between lines, 0.6 before the six turns; −13 LUFS.

## Checks (2026-12-24)
- ffprobe: 1080×1920, 2050 frames, 68.35 s, audio.
- Loudness −13.1 LUFS, peak −2.5 dBFS.
- Pauses 0.30–0.60 s (two in-sentence pauses as recorded: 0.30, 0.32), end hold 2.0 s.
- Speech-to-text per sentence: all 25 in order, 147/177 words.
- Caption zone in every pause and the hold: no caption. Bright pixels there come from Pearl's head (chair scene),
  below the caption line; the study tags were moved below the captions.
