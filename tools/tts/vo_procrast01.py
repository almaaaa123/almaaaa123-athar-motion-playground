"""Voice-over for Procrast01 ("The box follows you"): ONE continuous Kokoro generation of the whole script.
Voice af_heart, lang en-us (Kokoro lang_code "a"), speed 0.95. Statements only.
Names: Sirois and Pychyl go as IPA (arabic_ipa.IPA, IPA_OVER_SPELL). Numbers are spelled out for the voice;
the captions show digits.
Usage: python3 -I vo_procrast01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import tts_phonemes

VOICE, LANG, SPEED = 'af_heart', 'en-us', 0.95
# (script line, sentence): one sentence per entry; the timing script finds one pause after each
SENTENCES = [
    (1, "The task you avoided all day comes to bed with you."), (1, "Here's why that happens."),
    (2, "When something feels overwhelming, boring or uncomfortable, your brain looks for an exit."),
    (3, "So you check your phone."), (3, "One more video."), (3, "Later."),
    (4, "And for a moment, it feels like relief."),
    (5, "But the relief doesn't last."), (5, "The task is still there, and part of your mind keeps reminding you."),
    (6, "You're not getting rid of the discomfort."), (6, "You're just postponing it."),
    (7, "Psychologists Sirois and Pychyl describe procrastination as short-term mood repair."), (7, "You feel better now, and your future self inherits the stress."),
    (8, "A twenty twenty-five study of one thousand and thirty-five people tested a short exercise."), (8, "Afterwards, people felt more likely to get to the task they'd been avoiding."),
    (9, "It came down to three steps."),
    (10, "One, name the feeling."), (10, "Overwhelmed, bored, afraid of getting it wrong."),
    (11, "Two, shrink the task."), (11, "Not three hours of studying."), (11, "Open the book, and read one page."),
    (12, "Three, pick a reward for after you make progress."),
    (13, "Stop waiting to feel motivated before you begin."),
    (14, "Avoiding the task gives you a moment of relief."), (14, "Finishing it gives you something better: peace of mind."),
    (15, "Send this to someone who's been carrying a box all week."),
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
