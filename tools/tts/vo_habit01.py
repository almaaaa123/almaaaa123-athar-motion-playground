"""Voice-over for Habit01 ("One circle a day"): ONE continuous Kokoro generation of the whole script.
Voice af_heart, lang en-us (Kokoro lang_code "a"), speed 0.95. Statements only.
Arabic words: phonetic spellings (arabic_ipa.SPELL), except Quran and Dhuhr, which go as IPA from Alma's own recording
(arabic_ipa.IPA_OVER_SPELL). Numbers are spelled out for the voice; the captions show digits.
Usage: python3 -I vo_habit01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import tts_phonemes

VOICE, LANG, SPEED = 'af_heart', 'en-us', 0.95
# (script line, sentence): one sentence per entry; the timing script finds one pause after each
SENTENCES = [
    (1, "You start Monday with ten new habits."), (1, "By Thursday, all ten are gone."),
    (2, "It's not because you're lazy."), (2, "Ten was never the plan that works."),
    (3, "The women who keep going follow one quiet rule."), (3, "It isn't discipline."),
    (4, "Pick one habit."), (4, "Just one."),
    (5, "Two minutes of Quran."), (5, "Ten squats after Dhuhr."), (5, "A glass of water before bed."),
    (6, "Then show up for it."), (6, "Every day."), (6, "Even when it feels too small to matter."),
    (7, "A habit is like a path through grass."), (7, "Walk it once, and nothing changes."), (7, "Walk it every day, and the path stays."),
    (8, "One study followed ninety-six people building a new habit for twelve weeks."), (8, "Missing a single day didn't undo it."), (8, "What mattered was coming back."),
    (9, "So here's the rule."), (9, "Show up small."), (9, "And never miss twice."),
    (10, "On a hard day, or a period day, do the smallest version."), (10, "Half a circle is still a circle."),
    (11, "I'm building Athar around this."), (11, "One habit a day, that bends with your life instead of breaking."),
    (12, "Comment ONE, and I'll send you early access."),
    (13, "Day one starts with one word."),
]

model, voices, outdir = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
k = Kokoro(model, voices)
ph = lambda t: k.tokenizer.phonemize(t, LANG)
text = ' '.join(s for _, s in SENTENCES)
phon = tts_phonemes(text, ph)
audio, sr = k.create(phon, voice=VOICE, speed=SPEED, lang=LANG, is_phonemes=True, sentence_pause=0.6, clause_pause=0.12)
sf.write(os.path.join(outdir, 'raw.wav'), audio, sr)
json.dump({'voice': VOICE, 'lang': LANG, 'speed': SPEED, 'phonemes': phon, 'lines': [s for _, s in SENTENCES],
           'script_line': [l for l, _ in SENTENCES]}, open(os.path.join(outdir, 'script.json'), 'w'), indent=1, ensure_ascii=False)
print(f'{len(audio)/sr:.2f}s\n{phon}')
