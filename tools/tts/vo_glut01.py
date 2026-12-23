"""Script and source take for Glut01 ("The doors in your thigh"). The reel uses Alma's ElevenLabs "Lauren" recording
(2026-12-23), sped up 12% (Alma's standing request since Squat01: "u can speed her up before u use"): ffmpeg atempo, which keeps her pitch.
Each sentence span below (in the original recording) was found with silencedetect (-38 dB, d=0.3) and a speech-to-text
pass. The spans are cut out, joined with 0.8 s of silence, then sped up, so the timing script finds exactly one break
after each sentence (the pauses inside a sentence stay as recorded). The take skipped "Zoom in." before "Your thigh is four muscles";
the reel shows ZOOM IN as on-screen text instead.
Usage: python3 -I vo_glut01.py <lauren.mp3> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import numpy as np
import soundfile as sf
import subprocess

VOICE = "ElevenLabs Lauren voice, Alma's recording"
# (script line, sentence, start s, end s in the recording)
TEMPO = 1.12
SENTENCES = [
    (1, "There are doors inside your thigh that only open when you move.", 0.00, 3.88),
    (2, "Your thigh is four muscles, side by side.", 4.42, 7.23),
    (3, "Each one is made of bundles of fibres, thinner than a hair.", 7.75, 11.37),
    (4, "And on every fibre, there are tiny doors for sugar.", 11.95, 15.12),
    (5, "Scientists call them GLUT4.", 15.62, 17.52),
    (6, "Most of the time, they wait inside the cell.", 18.08, 20.40),
    (7, "When the muscle squeezes, the doors move to the surface and open.", 20.98, 24.78),
    (8, "Moving muscle can let sugar in without waiting for insulin.", 25.24, 28.62),
    (9, "And it stays more open to sugar for hours afterwards.", 29.02, 32.31),
    (10, "Muscle is about a third of your body weight.", 32.85, 35.01),
    (10, "That's a lot of doors.", 35.41, 36.82),
    (11, "Try it now.", 37.29, 37.90),
    (11, "Squeeze your thigh for five seconds.", 38.30, 40.37),
    (11, "That's the signal.", 40.77, 41.55),
    (12, "Three ways to open them today.", 42.03, 43.64),
    (12, "Ten chair squats.", 44.14, 45.29),
    (12, "The stairs.", 45.69, 46.37),
    (12, "A ten-minute walk after you eat.", 46.87, 48.70),
    (13, "Small moves. Lots of doors.", 49.20, 51.41),
    (14, "Save this for after your next meal.", 51.87, 53.89),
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
