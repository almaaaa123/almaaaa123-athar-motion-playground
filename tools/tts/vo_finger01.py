"""Script for Finger01 ("Your fingertips are witnesses"). The reel uses Alma's ElevenLabs "Lauren" recording of these
sentences (2026-12-19); this Kokoro generation is the fallback take and the source of script.json.
Voice af_heart, lang en-us (Kokoro lang_code "a"), speed 0.95. Statements only.
Arabic words (dhikr, istighfar) go as IPA (arabic_ipa.IPA, IPA_OVER_SPELL). "Peace be upon him" is spoken;
the captions show the honorific as ﷺ.
Usage: python3 -I vo_finger01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import tts_phonemes

VOICE, LANG, SPEED = 'af_heart', 'en-us', 0.95
# (script line, sentence): one sentence per entry; the timing script finds one pause after each
SENTENCES = [
    (1, "Something your fingers can do in five seconds uses several parts of your brain at once."),
    (2, "There's a reason scientists use this exact movement inside brain scanners."),
    (3, "Try it now."), (3, "Thumb to index finger, then middle, ring and pinky."),
    (4, "Now go back, eyes closed."),
    (5, "Each touch uses the parts that feel, move and keep the order."),
    (6, "And the areas that move your fingers are linked to the ones that count."),
    (7, "Muslims have counted on their fingers like this for fourteen centuries."),
    (8, "The Prophet, peace be upon him, counted his dhikr on his fingers."),
    (9, "He told the believing women to count on their fingertips, because the fingers will be asked and made to speak."),
    (10, "So the next time you count istighfar, your fingertips are witnesses."),
    (11, "Send this to a sister who'll count with you today."),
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
