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
    (1, "The task you avoided all day comes to bed with you."),
    (2, "It's not laziness."), (2, "Your brain is protecting your mood."),
    (3, "When a task feels heavy, your brain looks for an exit."),
    (4, "Your phone."), (4, "One more video."), (4, "Later."),
    (5, "The relief is real, but it doesn't last."),
    (6, "You're not getting rid of the discomfort."), (6, "You're just postponing it."),
    (7, "Psychologists Sirois and Pychyl call this short-term mood repair."), (7, "Your future self inherits the stress."),
    (8, "A twenty twenty-five study of one thousand and thirty-five people tested three small steps."),
    (9, "One, name the feeling."), (9, "Bored, overwhelmed, afraid of getting it wrong."),
    (10, "Two, shrink the task."), (10, "Not three hours."), (10, "One page."),
    (11, "Three, pick a reward for after."),
    (12, "Afterwards, people felt more likely to get to it."),
    (13, "Avoiding the task buys you a moment of relief."), (13, "Finishing it buys you peace of mind."),
    (14, "Send this to someone who's been carrying a box all week."),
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
