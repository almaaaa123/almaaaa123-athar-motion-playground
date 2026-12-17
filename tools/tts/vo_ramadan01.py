"""Voice-over for Ramadan01 with Kokoro af_heart: one clip per caption line, then a cleaned, timed mix.
Usage: python3 -I vo_ramadan01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/lines.json (durations) and <outdir>/line_XX.wav."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import to_phonemes

LINES = [
    ("Every Ramadan, you tell yourself", 1.0),
    ("this will be the one where you become more intentional.", 1.0),
    ("More ibadah.", 0.95),
    ("More movement.", 0.95),
    ("Better routines.", 0.95),
    ("Less time wondering what to make for iftar.", 1.0),
    ("But imagine going into Ramadan", 0.95),
    ("without having to figure it all out yourself.", 0.95),
    ("And actually leaving it feeling like you made the most of it.", 0.95),
    ("This Ramadan can feel different.", 0.88),  # the twist: slower, softer
    ("I'm building Athar for exactly this.", 0.95),
    ("Comment Ramadan, and I'll send you early access before Ramadan starts.", 0.97),
    ("One word. That's it.", 0.92),
]

model, voices, outdir = sys.argv[1:4]
os.makedirs(outdir, exist_ok=True)
k = Kokoro(model, voices)
ph = lambda t: k.tokenizer.phonemize(t, 'en-us')
info = []
for i, (text, speed) in enumerate(LINES):
    phon = to_phonemes(text, ph)
    audio, sr = k.create(phon, voice='af_heart', speed=speed, is_phonemes=True)
    path = os.path.join(outdir, f'line_{i:02d}.wav')
    sf.write(path, audio, sr)
    info.append({'i': i, 'text': text, 'phonemes': phon, 'sec': round(len(audio) / sr, 3)})
    print(f'{i:2d} {len(audio)/sr:5.2f}s  {phon}')
json.dump(info, open(os.path.join(outdir, 'lines.json'), 'w'), indent=1, ensure_ascii=False)
