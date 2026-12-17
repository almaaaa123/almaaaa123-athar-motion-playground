"""Voice-over for Ramadan01. Reel voice setup: "Homey Slipper" (warm, mid-range American female, calm, not salesy),
slightly slow and clear, statements only. Homey Slipper is not a Kokoro voice, so this uses af_heart, the closest match: one clip per caption line, then a cleaned, timed mix.
Usage: python3 -I vo_ramadan01.py <model.onnx> <voices.bin> <outdir>
Writes <outdir>/lines.json (durations) and <outdir>/line_XX.wav."""
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from arabic_ipa import to_phonemes

LINES = [
    ("Every Ramadan, you tell yourself", 0.94),
    ("this will be the one where you become more intentional.", 0.94),
    ("More ibadah.", 0.89),
    ("More movement.", 0.89),
    ("Better routines.", 0.89),
    ("Less time wondering what to make for iftar.", 0.94),
    ("But imagine going into Ramadan", 0.89),
    ("without having to figure it all out yourself.", 0.89),
    ("And actually leaving it feeling like you made the most of it.", 0.89),
    ("This Ramadan can feel different.", 0.83),  # the twist: slower, softer
    ("I'm building Athar for exactly this.", 0.89),
    ("Comment Ramadan, and I'll send you early access before Ramadan starts.", 0.91),
    ("One word. That's it.", 0.86),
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
