"""Voice-over for Ramadan01: ONE continuous Kokoro generation of the whole script (never a clip per line).
Voice af_heart, lang en-us (Kokoro lang_code "a"), speed 0.95. Statements only. Arabic words go to the engine as
phonetic spellings (arabic_ipa.SPELL); the captions keep the normal spelling.
Usage: python3 -I vo_ramadan01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json (the spoken lines, in order)."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import respell

VOICE, LANG, SPEED = 'af_heart', 'en-us', 0.95
# one entry per spoken sentence; the timing script finds one pause between each pair
LINES = [
    "Every Ramadan, you tell yourself this will be the one where you become more intentional.",
    "More ibadah.",
    "More movement.",
    "Better routines.",
    "Less time wondering what to make for iftar.",
    "But imagine going into Ramadan without having to figure it all out yourself.",
    "And actually leaving it feeling like you made the most of it.",
    "Maybe next year.",
    "This Ramadan can feel different.",
    "I'm building Athar for exactly this.",
    "Comment Ramadan, and I'll send you early access before Ramadan starts.",
    "One word.",
    "That's it.",
]

model, voices, outdir = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
k = Kokoro(model, voices)
text = ' '.join(respell(t) for t in LINES)
audio, sr = k.create(text, voice=VOICE, speed=SPEED, lang=LANG, sentence_pause=0.6, clause_pause=0.12)
sf.write(os.path.join(outdir, 'raw.wav'), audio, sr)
json.dump({'voice': VOICE, 'lang': LANG, 'speed': SPEED, 'tts_text': text, 'lines': LINES},
          open(os.path.join(outdir, 'script.json'), 'w'), indent=1, ensure_ascii=False)
print(f'{len(audio)/sr:.2f}s  {text}')
