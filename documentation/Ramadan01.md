# Ramadan 01: "This Ramadan can feel different"

Our first Athar reel built from the reel D techniques. It is an app teaser in emerald Athar Night with a voice-over. There's no host, because there's no exercise.
**Source:** `components/Ramadan01/` · 870 frames (29 s) · render: `npx remotion render <bundle> Ramadan01-athar-night out/x.mp4 --scale=1.5` (1080×1920)

## Script (as approved, with the suggested ending + CTA)
1. Every Ramadan, you tell yourself this will be the one where you become more intentional.
2. More ibadah. More movement. Better routines. Less time wondering what to make for iftar.
3. But imagine going into Ramadan without having to figure it all out yourself.
4. And actually leaving it feeling like you made the most of it.
5. This Ramadan can feel different. *(It replaces the closing question: bridges are statements.)*
6. Comment RAMADAN.

## Scenes
| Frames | Line | Technique (from) | What happens |
|---|---|---|---|
| 0–186 | 1 | Repetition + counter (05) | Glowing footprints head for the white tree. Year counter 2023 → 2026: each walk gets a little further, fades and never arrives. 2027 turns gold, tag **IN 53 DAYS**. |
| 190–360 | 2 | Labels (07) | Goal pills drop in as they are said and stack up. Each one slows the new walk (the weight). **WHAT'S FOR IFTAR?** is struck through. |
| 362–505 | 3 | Zoom into the picture (06) | A dive into the tree's light lands on a deep-emerald hedge maze. Faint footprints wander in and hit a dead end (f380–446). On "*figure it all out*" one gold route draws through the maze in a single stroke (f446–480), with stops SUHOOR · IBADAH · MOVE · IFTAR. Only the route and the footprints are bright. |
| 512–640 | 4 | New path wears in (08) | Footprints walk the route through the maze and it wears in. Each stop gets a ✓ and the NIGHT counter fills 1 → 30. The light swells. |
| 648–756 | 5 | Bubble flip (07) | Back at the tree, the trail now reaches it. "Maybe next year." squashes and flips to "This Ramadan." |
| 770–869 | 6 | CTA | "Comment RAMADAN", a comment box types RAMADAN, Post lights up, chip **RAMADAN IN 53 DAYS**, brand line. |

## Checklist (Athar video guide)
- Identity + pain in frame 1: "Every Ramadan, you tell yourself…"
- Number/date: the year counter + "IN 53 DAYS". **Update `daysLeft` on the day you post.** Ramadan 1448 is expected around 8 Feb 2027, depending on the moon sighting.
- Visible progress: footsteps, then nights 1 → 30.
- One CTA: Comment RAMADAN (the keyword appears 4×).
- Captions show only the spoken line, with key words in gold. Nothing important sits in the bottom 200 px or under the right-hand buttons.
- Voice-over: the captions are paced for about 2.6 words/s. **There's no VO yet:** Kokoro isn't installed here. Use the agreed pronunciations for Ramadan (ɹˈɑmˌɑðˈɑːn), iftar (ɪftˈɑːr) and ibadah (ɪˈbɑːdə). When the VO exists, re-time `beats.lines` in `config.ts` to it.
