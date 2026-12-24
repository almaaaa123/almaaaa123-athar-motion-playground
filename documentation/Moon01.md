# Moon01: "Why Ramadan moves"

An Athar app reel for Ramadan 1448: **no voice, no music**. On-screen text tells the story, one card per beat, and every
beat has a sound. 42.5 s, 1080×1920, 30 fps, Athar Night look.

## Cards
1. Ramadan comes 11 days earlier. Every year.
2. 2026: 18 Feb → 2027: 8 Feb
3. Your calendar follows the sun
4. The Islamic calendar follows the moon
5. 11 days short. So Ramadan steps back.
6. 33 years to pass through every season
7. In 2030, Ramadan comes twice. January and December.
8. And no one tells women this:
9. Period days missed in Ramadan are made up before the next one
10. …which comes 11 days sooner
11. Athar tracks your cycle and counts the days you owe
12. Comment RAMADAN for early access

## Scenes
Giant gold 11, a crescent stepping back · two February pages, the circle hopping back day by day (10 days this year) ·
the sun's orbit counting to 365 · twelve moons lighting to 354 · the gap (drawn three times wider so it reads) · a
seasons wheel the crescent walks backwards through while the years count to 33 · 2030's twelve month tiles: January and
December light up, ×2 · a quiet dark beat for women · a 30-day Ramadan grid: six period days turn hollow and fly into a
"to make up" tray · a day ruler where the next Ramadan slides 11 days earlier than one year later · Athar's Ramadan mode on a
phone (cycle ring, fasts to make up, next Ramadan) · RAMADAN typed into a comment box and sent; it fades back to the first
frame for the loop.

## Sound (tools/sfx/moon01.py)
Everything is synthesised with numpy (no samples): booms on the big numbers, ticks for days, clicks for counters, glass
taps for the moons, chimes for seasons, pops for the 2030 tiles and ×2, a low swell for the women beat, key taps for the
grid and the typed comment, whooshes on scene changes, a ping when sent. The script is the one source of timing: it
writes `components/Moon01/timeline.ts` (scene starts and event frames) and `moon01-sfx.mp3`. Change timing there, then
run `python3 tools/sfx/moon01.py`.

## Facts on screen
- Umm al-Qura calendar: 1 Ramadan 1447 = 18 Feb 2026, 1448 = 8 Feb 2027, 1449 = 28 Jan 2028, 1451 = 5 Jan 2030,
  1452 = 26 Dec 2030; Ramadan also began twice in 1997 (10 Jan, 30 Dec). Dates depend on the moon sighting.
- Making up missed fasts before the next Ramadan: Sahih al-Bukhari 1950 (ʿĀʾishah made them up in Shaʿbān).
- The phone screen is a mock of Athar's Ramadan mode (the app is in early access).

## Checks (2026-12-24)
1080×1920, 1275 frames, 42.5 s · loudness −16.7 LUFS, peak −3.1 dBFS · stills reviewed for overlaps (fixed: hook
number, 2030 heading, qada card, sources kept clear of the tree).
