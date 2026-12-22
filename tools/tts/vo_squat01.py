"""Script and source take for Squat01 ("The sugar sink"). The reel uses Alma's ElevenLabs "Lauren" recording
(2026-12-22), sped up 12% on Alma's request ("u can speed her up before u use"): ffmpeg atempo, which keeps her pitch.
Each sentence span below (in the original recording) was found with silencedetect (-38 dB, d=0.3) and a speech-to-text
pass. The spans are cut out, joined with 0.8 s of silence, then sped up, so the timing script finds exactly one break
after each sentence (the one pause inside a sentence, 0.31 s before speeding up, stays as recorded).
Usage: python3 -I vo_squat01.py <lauren.mp3> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import numpy as np
import soundfile as sf
import subprocess

VOICE = "ElevenLabs Lauren voice, Alma's recording"
# (script line, sentence, start s, end s in the recording)
TEMPO = 1.12
SENTENCES = [
    (1, "How easily you get up at seventy is built by one move you already do every day.", 0.00, 5.58),
    (2, "Standing up from a chair.", 6.19, 7.54),
    (3, "Your thighs and hips are the biggest muscles you own.", 8.26, 11.17),
    (4, "After you eat, muscle takes in most of the sugar from your blood.", 11.80, 15.43),
    (5, "Your legs are your body's biggest sugar sink.", 15.93, 18.72),
    (6, "When you sit for hours, that sink sits idle.", 19.21, 22.27),
    (7, "In one study, people with type 2 diabetes did half squats for three minutes, every half hour.", 22.91, 28.80),
    (8, "Their blood sugar after meals came down.", 29.39, 31.50),
    (9, "Try it now.", 32.09, 32.78),
    (9, "Stand up from your chair five times, without your hands.", 33.19, 36.30),
    (10, "If you needed your hands, that's not failure.", 36.75, 39.16),
    (10, "It's your starting line.", 39.47, 40.57),
    (11, "Ten slow chair squats after each meal.", 41.13, 43.75),
    (11, "Down for three, up for one.", 44.26, 46.05),
    (12, "If ten is too many, three still counts.", 46.54, 49.01),
    (12, "Hold a table if you need to.", 49.37, 50.77),
    (13, "Seventy starts with the chair you're sitting on.", 51.20, 53.76),
    (14, "Send this to someone who sits all day.", 54.36, 56.61),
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
