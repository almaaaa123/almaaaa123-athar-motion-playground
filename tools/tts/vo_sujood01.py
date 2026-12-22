"""Script and source take for Sujood01 ("34 a day"). The reel uses Alma's ElevenLabs "Lauren" recording (2026-12-22).
The take adds one line of its own after "Two sujood in each": "That's thirty-four." It is kept: it matches the 17 x 2 = 34
on screen. Each sentence span below was found with silencedetect (-38 dB, d=0.3) and a speech-to-text pass.
The spans are cut out and joined with 0.7 s of silence, so the timing script finds exactly one break after each sentence
(the two pauses inside sentences, 0.44 s and 0.31 s, stay as recorded).
Usage: python3 -I vo_sujood01.py <lauren.mp3> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import numpy as np
import soundfile as sf
import subprocess

VOICE = "ElevenLabs Lauren voice, Alma's recording"
# (script line, sentence, start s, end s in the recording)
SENTENCES = [
    (1, "Your lower back feels stiff by Asr.", 0.00, 3.04),
    (1, "And you already go down to the floor thirty-four times a day.", 3.59, 6.97),
    (2, "Seventeen rak'ahs.", 7.42, 8.52),
    (2, "Two sujood in each.", 8.83, 10.05),
    (2, "That's thirty-four.", 10.36, 11.22),
    (3, "That stiffness isn't age.", 11.80, 13.73),
    (3, "It's a spine that sat still too long.", 14.07, 16.30),
    (4, "Here's the part nobody explains.", 16.84, 18.84),
    (5, "The discs between your vertebrae have almost no blood supply.", 19.22, 22.81),
    (6, "They feed through movement.", 23.30, 24.83),
    (6, "Pressure pushes fluid out, and release draws fresh fluid back in.", 25.29, 29.52),
    (7, "Like a sponge, squeezed and released.", 29.94, 32.43),
    (8, "In sujood, your neck, back, hips, knees and ankles all bend at once.", 32.96, 38.43),
    (9, "Try it now.", 38.81, 39.42),
    (9, "Sit tall, then slowly round your back.", 39.88, 42.99),
    (9, "Notice where it pulls.", 43.52, 44.67),
    (10, "That spot is the one asking to move.", 45.12, 47.56),
    (11, "The Prophet, peace be upon him, taught a man to stay in sujood until he was at rest in it.", 48.11, 53.05),
    (12, "So stay for one slow breath in each sujood.", 53.59, 56.74),
    (13, "If kneeling hurts, praying seated when you need to is allowed.", 57.28, 60.55),
    (13, "And it still counts.", 60.92, 62.22),
    (14, "Your back isn't broken.", 62.63, 64.10),
    (14, "It's waiting for those thirty-four.", 64.53, 66.32),
    (15, "Send this to a sister whose back aches by Asr.", 66.97, 70.43),
]
PAD, GAP = 0.05, 0.7

src, outdir = sys.argv[1:3]
os.makedirs(outdir, exist_ok=True)
wav = os.path.join(outdir, 'src.wav')
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', wav], check=True)
y, sr = sf.read(wav, dtype='float32')
out = []
for i, (_, _, a, b) in enumerate(SENTENCES):
    out.append(y[int(max(0, a - PAD) * sr):int(min(len(y) / sr, b + PAD) * sr)])
    if i < len(SENTENCES) - 1: out.append(np.zeros(int(GAP * sr), np.float32))
audio = np.concatenate(out)
sf.write(os.path.join(outdir, 'raw.wav'), audio, sr)
json.dump({'voice': VOICE, 'lang': 'en', 'lines': [s for _, s, _, _ in SENTENCES],
           'script_line': [l for l, _, _, _ in SENTENCES]}, open(os.path.join(outdir, 'script.json'), 'w'), indent=1, ensure_ascii=False)
print(f'{len(audio) / sr:.2f}s, {len(SENTENCES)} sentences')
