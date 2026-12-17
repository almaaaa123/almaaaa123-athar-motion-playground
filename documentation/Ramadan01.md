# Ramadan 01: "This Ramadan can feel different"

Our first Athar reel built from the reel D techniques. It is an app teaser in emerald Athar Night with a voice-over. There's no host, because there's no exercise.
**Source:** `components/Ramadan01/` · 1195 frames (≈40 s), with voice-over · render: `npx remotion render <bundle> Ramadan01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved, with the suggested ending + CTA)
1. Every Ramadan, you tell yourself this will be the one where you become more intentional.
2. More ibadah. More movement. Better routines. Less time wondering what to make for iftar.
3. But imagine going into Ramadan without having to figure it all out yourself.
4. And actually leaving it feeling like you made the most of it.
5. This Ramadan can feel different. *(It replaces the closing question: bridges are statements.)*
6. I'm building Athar for exactly this.
7. Comment RAMADAN and I'll send you early access before Ramadan starts.
8. One word. That's it.

## Scenes
| Frames | Line | Technique (from) | What happens |
|---|---|---|---|
| 0–186 | 1 | Repetition + counter (05) | Glowing footprints head for the white tree. Year counter 2023 → 2026: each walk gets a little further, fades and never arrives. 2027 turns gold, tag **IN 53 DAYS**. |
| 190–360 | 2 | Labels (07) | Goal pills drop in as they are said and stack up. Each one slows the new walk (the weight). **WHAT'S FOR IFTAR?** is struck through. |
| 362–505 | 3 | Zoom into the picture (06) | A dive into the tree's light lands on a deep-emerald hedge maze. Faint footprints wander in and hit a dead end (f380–446). On "*figure it all out*" one gold route draws through the maze in a single stroke (f446–480), with stops SUHOOR · IBADAH · MOVE · IFTAR. Only the route and the footprints are bright. |
| 512–640 | 4 | New path wears in (08) | Footprints walk the route through the maze and it wears in. Each stop gets a ✓ and the NIGHT counter fills 1 → 30. The light swells. |
| 648–786 | 5 | Bubble flip (07) | Back at the tree, the trail now reaches it. "Maybe next year." squashes and flips to "This Ramadan.", then **holds about 3 s**: a pause before any ask. |
| 800–878 | 6 | Authority + story | "I'm building *Athar* for exactly this." |
| 890–1006 | 7 | Reciprocity + real urgency | The comment box rises and R-A-M-A-D-A-N types slowly. Post turns gold and breathes. On "before Ramadan starts" the chip **RAMADAN IN 53 DAYS** appears (a real date, not fake scarcity). |
| 1012–1094 | 8 | Low friction + see it done | "One word. *That's it.*" Post is pressed, the comment appears as posted and gets a gold heart. Brand line, then hold on the tree. |

## Checklist (Athar video guide)
- Identity + pain in frame 1: "Every Ramadan, you tell yourself…"
- Number/date: the year counter + "IN 53 DAYS". **Update `daysLeft` on the day you post.** Ramadan 1448 is expected around 8 Feb 2027, depending on the moon sighting.
- Visible progress: footsteps, then nights 1 → 30.
- One CTA: Comment RAMADAN for early access. Persuasion stays honest: no fake numbers, no fake scarcity, no guilt.
- Captions show only the spoken line, with key words in gold. Nothing important sits in the bottom 200 px or under the right-hand buttons.
- Voice-over follows the **reel voice setup**: "Homey Slipper" (a warm, mid-range American female voice, calm, not salesy). It's slightly slow and clear, statements only, timed to the on-screen words, with short pauses (≥0.25 s) between lines and louder for phones (about −13 LUFS). Homey Slipper isn't a Kokoro voice, so this cut uses **af_heart**, the closest match. Arabic words: ibadah ee-BAA-duh (iːbˈɑːdə), Ramadan Ramadaan (ɹˌɑmɑdˈɑːn), iftar iftaar (ɪftˈɑːr), Athar A-thar (ˈɑθɑr), all kept in `tools/tts/arabic_ipa.py`.
  - Regenerate: `python3 -I tools/tts/vo_ramadan01.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <outdir>`, then `python3 -I tools/tts/time_ramadan01.py <outdir> .`. The second step places the clips, re-times every caption word and every scene beat from the goals on (goals, strike, dive, maze, walk, glow, bubble flip, CTA) plus the reel length into `components/Ramadan01/vo.ts`, and writes `components/Ramadan01/ramadan01-vo.mp3`.
  - The model files come from the kokoro-onnx GitHub releases and are not in the repo.
