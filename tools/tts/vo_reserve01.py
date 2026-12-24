"""Script and source take for Reserve01 ("Your emergency fund"). The reel uses Alma's ElevenLabs "Lauren" recording
(2026-12-24), sped up 12% (Alma's standing request since Squat01): ffmpeg atempo, which keeps her pitch.
Each sentence span below (in the original recording) was found with silencedetect (-38 dB, d=0.3) and a speech-to-text
pass. The spans are cut out, joined with 0.8 s of silence, then sped up, so the timing script finds exactly one break
after each sentence (the pauses inside a sentence stay as recorded).
Usage: python3 -I vo_reserve01.py <lauren.mp3> <outdir>
Writes <outdir>/raw.wav and <outdir>/script.json."""
import json, os, sys
import numpy as np
import soundfile as sf
import subprocess

VOICE = "ElevenLabs Lauren voice, Alma's recording"
# (script line, sentence, start s, end s in the recording)
TEMPO = 1.12
SENTENCES = [
    (1, "Your muscle isn't for looks.", 0.00, 2.01),
    (1, "It's your emergency fund.", 2.36, 3.75),
    (2, "After thirty, women lose three to eight percent of it every decade.", 4.35, 8.59),
    (2, "Menopause speeds it up.", 9.09, 10.61),
    (3, "And the day you need it most is the day you get sick.", 11.18, 14.36),
    (4, "When you're ill, your body breaks muscle down into amino acids.", 14.96, 18.83),
    (5, "They feed your immune system, heal your wounds, and help your liver make sugar.", 19.29, 23.50),
    (6, "Muscle is the bank.", 24.10, 25.47),
    (6, "Illness is the withdrawal.", 25.96, 27.49),
    (7, "Same illness, two women.", 28.14, 29.90),
    (7, "The one with more saved has more to spend.", 30.34, 32.64),
    (8, "And it's never too late to save.", 33.21, 35.03),
    (9, "In 1990, scientists gave strength training to ten frail people aged around ninety.", 35.63, 41.09),
    (10, "In eight weeks, their strength nearly tripled.", 41.63, 44.59),
    (10, "Their thigh muscle grew.", 45.01, 46.23),
    (10, "And they walked faster.", 46.58, 48.16),
    (11, "Your thighs are your biggest savings account.", 48.77, 51.42),
    (11, "And one move fills them.", 51.79, 53.36),
    (11, "The squat.", 53.80, 54.55),
    (12, "Sit back to a chair, tap it, stand up.", 55.10, 57.86),
    (12, "Slowly. No hands.", 58.41, 60.18),
    (13, "Ten reps, three rounds, two or three times a week.", 60.66, 63.74),
    (14, "Too hard? Use your arms.", 64.25, 65.91),
    (14, "Too easy? Hold your shopping bag.", 66.31, 68.22),
    (15, "Send this to a woman who thinks she's too old to start.", 68.77, 72.28),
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
