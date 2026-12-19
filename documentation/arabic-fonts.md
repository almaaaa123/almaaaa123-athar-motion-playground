# Arabic fonts for Athar

![Arabic font sheet](arabic-fonts.png)

All 20 fonts use the SIL Open Font License, so they are free for commercial use (our reels promote the app, so that matters). They are loaded through `@remotion/google-fonts`, the same way as every other font in the playground. The render machine has no Arabic system font, so always load one this way.

FontSpace's "Arabic" fonts were checked on 2026-12-18 and none was usable: most are personal-use only; the "100% Free" ones are either ornament fonts (21 characters, each key a calligraphy image) with doubtful provenance, a Latin-only "Ramadan-style" demo, or a pixel font.

## How each font handles full vowel marks (رَبِّ زِدْنِي عِلْمًا)
| Use | Fonts | Notes |
|---|---|---|
| Quran and duʿāʾ (full harakāt) | **Amiri** (`FONT_AR.amiri`, in use), Amiri Quran, Scheherazade New, Noto Naskh Arabic | Marks sit correctly and clearly. Scheherazade has the largest, clearest marks. |
| **Arabic titles (chosen)** | **Aref Ruqaa** (`FONT_AR.title`) | Our title font for أثر and short Arabic titles or accent words. Marks are fine. |
| Titles / kufi | Reem Kufi, Kufam, Noto Kufi Arabic | Good for أثر-style titles; marks are fine. |
| Labels / clean modern | El Messiri, Tajawal, Almarai, Noto Kufi Arabic | Best without full marks. |
| Bold hooks | Lalezar, Rakkas | Heavy display. Short words only. |
| Avoid for vowelled text | Changa, Lemonada, Cairo | Shadda and fatha float away from their letters. |
| Small at the same size | Lateef, Jomhuria, Katibeh | Need about 1.3× the size of the others. |

Rules: Arabic titles and accent words use Aref Ruqaa (`FONT_AR.title`). Quranic and duʿāʾ text always uses a naskh font with full marks, and it is checked with Harakah before rendering.
