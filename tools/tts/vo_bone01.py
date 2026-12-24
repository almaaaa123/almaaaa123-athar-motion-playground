"""Script and source take for Bone01 ("This is your bone. It's alive."). The reel uses Alma's ElevenLabs "Siren" recording
(2026-12-24), sped up 12% (Alma's standing request since Squat01): ffmpeg atempo, which keeps her pitch.
Each sentence span below (in the original recording) was found with silencedetect (-38 dB, d=0.3): exactly the 18 pauses
between the 19 spoken sentences (no speech-to-text here: its model host is blocked). Two script lines keep their short
inner pause ("Rise onto your toes. | Drop your heels.", "Follow for Part 3: | your pelvic floor."). The spans are cut out, joined with 0.8 s of silence, then sped up, so the timing script finds exactly one break
after each sentence (the pauses inside a sentence stay as recorded).
Usage: python3 -I vo_bone01.py <siren.mp3> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import numpy as np
import soundfile as sf
import subprocess

VOICE = "ElevenLabs Siren voice, Alma's recording"
# (script line, sentence, start s, end s in the recording)
TEMPO = 1.12
SENTENCES = [
    (1, "This is your bone.", 0.00, 1.20),
    (1, "It's alive.", 1.59, 2.37),
    (2, "Every ten years, it rebuilds itself.", 2.85, 5.09),
    (3, "And one thing decides how strong.", 5.56, 7.38),
    (4, "Tiny cells dissolve old bone.", 7.95, 9.86),
    (4, "Others build new.", 10.24, 11.25),
    (5, "Impact tells the builders where to work.", 11.89, 13.95),
    (6, "After thirty, you build less than you lose.", 14.51, 17.17),
    (7, "After menopause, up to twenty percent can go in five to seven years.", 17.68, 21.88),
    (8, "In 2018, women with low bone mass did impact and strength training.", 22.42, 26.72),
    (9, "Thirty minutes, twice a week.", 27.17, 28.63),
    (9, "Their spine got denser.", 29.14, 30.60),
    (10, "Start with heel drops.", 31.20, 32.39),
    (11, "Rise onto your toes. Drop your heels.", 32.73, 34.95),
    (12, "Fifty a day, in sets of ten.", 35.49, 37.16),
    (13, "Too much?", 37.63, 38.14),
    (13, "March on the spot.", 38.51, 39.19),
    (14, "Follow for Part 3: your pelvic floor.", 39.90, 42.45),
]
PAD, GAP = 0.05, 0.8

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
joined = os.path.join(outdir, 'joined.wav')
sf.write(joined, audio, sr)
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', joined, '-af', f'atempo={TEMPO}', os.path.join(outdir, 'raw.wav')], check=True)
audio = audio[:int(len(audio) / TEMPO)]  # for the printed length
json.dump({'voice': VOICE, 'lang': 'en', 'tempo': TEMPO, 'lines': [s for _, s, _, _ in SENTENCES],
           'script_line': [l for l, _, _, _ in SENTENCES]}, open(os.path.join(outdir, 'script.json'), 'w'), indent=1, ensure_ascii=False)
print(f'{len(audio) / sr:.2f}s, {len(SENTENCES)} sentences')
