# Ramadan 01: "This Ramadan can feel different"

Our first Athar reel built from the reel D techniques. It is an app teaser in emerald Athar Night with a voice-over. There's no host, because there's no exercise.
**Source:** `components/Ramadan01/` · 1140 frames (38.0 s), with voice-over · render: `npx remotion render <bundle> Ramadan01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved, with the suggested ending + CTA)
1. Every Ramadan, you tell yourself this will be the one where you become more intentional.
2. More ibadah. More movement. Better routines. Less time wondering what to make for iftar.
3. But imagine going into Ramadan without having to figure it all out yourself.
4. And actually leaving it feeling like you made the most of it.
5. Maybe next year. *(spoken as the speech bubble appears)*
6. This Ramadan can feel different. *(It replaces the closing question: bridges are statements.)*
7. I'm building Athar for exactly this.
8. Comment RAMADAN and I'll send you early access before Ramadan starts.
9. One word. That's it.

## Scenes
Every frame number comes from the measured voice-over (`components/Ramadan01/vo.ts`).

| Frames | Line | Technique (from) | What happens |
|---|---|---|---|
| 0–151 | 1 | Repetition + counter (05) | Glowing footprints head for the white tree. Year counter 2023 → 2026: each walk gets a little further, fades and never arrives. 2027 turns gold on "the one", tag **IN 53 DAYS**. |
| 155–358 | 2 | Labels (07) | Goal pills drop in as they are said and stack up. Each one slows the new walk (the weight). **WHAT'S FOR IFTAR?** is struck through on "iftar". |
| 359–509 | 3 | Zoom into the picture (06) | "But imagine" dives into the tree's light and lands on a deep-emerald hedge maze. Faint footprints wander in and hit a dead end. On "*figure it all out*" one gold route draws through the maze in a single stroke, with stops SUHOOR · IBADAH · MOVE · IFTAR. Only the route and the footprints are bright. |
| 510–615 | 4 | New path wears in (08) | Footprints walk the route through the maze and it wears in. Each stop gets a ✓ and the NIGHT counter fills 1 → 30. The light swells. |
| 609–711 | 5 + 6 | Bubble flip (07) | Back at the tree, the trail now reaches it. "Maybe next year." pops up as it is said, folds flat as the line ends, stays folded through the pause, and opens as "This Ramadan." on the first frame of "This Ramadan can feel different." |
| 729–793 | 7 | Authority + story | "I'm building *Athar* for exactly this." |
| 811–938 | 8 | Reciprocity + real urgency | The comment box rises and R-A-M-A-D-A-N types slowly. Post turns gold and breathes. On "before Ramadan starts" the chip **RAMADAN IN 53 DAYS** appears (a real date, not fake scarcity). |
| 950–1140 | 9 | Low friction + see it done | "One word. *That's it.*" Post is pressed on "That's it", the comment appears as posted and gets a gold heart. Brand line, then the end frame holds to 38.0 s. |

**Text and silence:** each caption appears on the frame its spoken line starts and is gone by the frame it ends, so no caption sits in a pause. The bubble is folded flat (unreadable) in the pause between lines 5 and 6. On-object graphics stay up through pauses: goal pills, maze stop tags, the year counter and the comment box. The end card holds after the last line.

## Checklist (Athar video guide)
- Identity + pain in frame 1: "Every Ramadan, you tell yourself…"
- Number/date: the year counter + "IN 53 DAYS". **Update `daysLeft` on the day you post.** Ramadan 1448 is expected around 8 Feb 2027, depending on the moon sighting.
- Visible progress: footsteps, then nights 1 → 30.
- One CTA: Comment RAMADAN for early access. Persuasion stays honest: no fake numbers, no fake scarcity, no guilt.
- Captions show only the spoken line, with key words in gold. Nothing important sits in the bottom 200 px or under the right-hand buttons.
- Voice-over follows the **reel voice setup** and the reference timing table:
  - **Voice:** Kokoro **af_heart**, lang `en-us` (Kokoro lang_code "a"), speed 0.95. It is **one continuous generation of the whole script**, never a clip per line. "Homey Slipper" is not a Kokoro voice.
  - **Delivery:** statements only. The voice starts at 0.2 s.
  - **Arabic words:** sent to the engine as phonetic spellings (`SPELL` in `tools/tts/arabic_ipa.py`). The captions keep the normal spelling.
    - Ramadan → Ramadaan; iftar → iftaar.
    - ibadah → **ee-baa-duh**, lowercase, because "BAA" in capitals is spelled out as letters.
    - Athar → **Aa-thar**, because "A-thar" is read "AY-thar".
    - suhoor, qada and dua are set (su-hoor, qa-daa, du-aa). "Qur-aan" is read "kwer-aan", so check it before using it.
  - **Pauses:** set inside that one recording to the table's values: 0.6 / 0.43 / 0.44 / 0.5 / 0.7 / 0.7 / 0.7 / 0.5 / 0.6 / 0.6 / 0.4 s, plus 0.35 s inside "One word. That's it." Each pause is digital silence (the noise gate). Each cut keeps 30 ms of quiet around the words, so no word start is clipped.
  - **Level:** high-pass and light compression, then gain to −13 LUFS with a limiter at −2 dBFS. The file is stereo (the same voice in both channels), because Remotion plays a mono file 3 dB lower per channel. No music.
  - **Measured on the rendered MP4** (2026-12-18):

    | Check | Result |
    |---|---|
    | ffprobe | 38.016 s, 1080×1920, AAC stereo |
    | silencedetect (−38 dB, 0.3 s) | 12 pauses, 0.35–0.70 s, none over 0.8 s |
    | loudnorm | −13.06 LUFS integrated, −2.13 dBTP, LRA 2.6 |
    | Speech to text (pocketsphinx, bundled US-English model, not told the script) | all 13 lines found, in order; 78/83 words. Misses: ibadah, iftar and Athar (not in its English dictionary), and "less" heard as "last". |

  - **Timing against the reference:** at speed 0.95 this voice speaks the script in about 32 s, against 36 s in the table, so the lines start up to 3 s earlier than the table and the end frame holds about 4.8 s.
  - **Regenerate:** `python3 -I tools/tts/vo_ramadan01.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <outdir>`, then `python3 -I tools/tts/time_ramadan01.py <outdir> .`. The second step:
    - finds the 12 pauses with silencedetect and sets them;
    - re-measures and corrects any pause that misses by more than 12 ms;
    - levels the audio;
    - writes `components/Ramadan01/ramadan01-vo.mp3` and `components/Ramadan01/vo.ts` (every caption word and scene beat).
  - The model files come from the kokoro-onnx GitHub releases and are not in the repo.
