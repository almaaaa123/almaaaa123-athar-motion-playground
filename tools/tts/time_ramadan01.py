"""Measure the one continuous Ramadan01 voice-over, set its pauses, level it, and time the reel to it.
Usage: python3 -I time_ramadan01.py <vo dir with raw.wav + script.json> <project root>

1. Clean + level: high-pass, light compression, then two-pass gain to -13 LUFS with a limiter at -2 dBFS.
2. Measure: ffmpeg silencedetect (noise=-38dB, d=0.3) must find exactly one pause between each pair of spoken lines.
3. Pauses: each pause is set to the reference timing table's value (0.4-0.7 s, never over 0.8 s). The pause
   is digital silence (a gate); each cut sits where the levelled voice drops below -38 dB, so no word start is clipped.
   The voice starts at 0.2 s; the end frame holds to 38.0 s.
4. Timing: every caption appears on the frame its spoken line starts and is gone by the frame it ends.
   Every scene beat is derived from those measured times.
Writes components/Ramadan01/vo.ts and components/Ramadan01/ramadan01-vo.mp3."""
import json, os, re, subprocess, sys
import numpy as np
import soundfile as sf

vo_dir, root = sys.argv[1:3]
FPS, END_SEC, LEAD = 30, 38.0, 0.2
SR = 44100
script = json.load(open(os.path.join(vo_dir, 'script.json')))
spoken = script['lines']
N = len(spoken)
# pause AFTER each spoken line (s), from the reference timing table. None = keep the recorded pause (clamped).
PAUSE = [0.6, None, None, 0.5, 0.7, 0.7, 0.7, 0.5, 0.6, 0.6, 0.4, None]
KEEP_RANGE = [(0.4, 0.7)] * 11 + [(0.3, 0.45)]  # "One word. That's it." is one beat: its inner pause stays short
assert len(PAUSE) == N - 1

run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], check=True)
def loudness(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', err)[-1])
def silences(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'silencedetect=noise=-38dB:d=0.3', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    return list(zip(st, en))

# 1. clean + level the whole recording
raw, pre, lev = (os.path.join(vo_dir, n) for n in ('raw.wav', 'pre.wav', 'lev.wav'))
run('-i', raw, '-af', 'highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120', '-ar', str(SR), '-c:a', 'pcm_f32le', pre)
I0, _ = loudness(pre)
# the mp3 is written as stereo (the same voice in both channels): Remotion plays a mono file at -3 dB a channel,
# which leaves the loudness but drops the peak 3 dB. A dual-mono file measures 3 dB louder than the mono one.
run('-i', pre, '-af', f'volume={-13.0 - (I0 + 3.01):.2f}dB,alimiter=limit=0.79:level=false', '-ar', str(SR), '-c:a', 'pcm_f32le', lev)

# 2. measure: the sentence breaks are found on the raw recording; the cuts are then set on the levelled one
y, sr = sf.read(lev, dtype='float32')
if y.ndim > 1: y = y.mean(axis=1)
dur = len(y) / sr
sil = [(s, e) for s, e in silences(raw) if s > 0.05 and e < dur - 0.05]
assert len(sil) == N - 1, f'expected {N - 1} pauses between lines, silencedetect found {len(sil)}: {sil}'
thr = 10 ** (-38 / 20)
loud = np.abs(y) > thr
idx = lambda sec: int(round(sec * sr))
def last_loud(a, b):
    k = np.nonzero(loud[idx(a):idx(b)])[0]
    return a + (k[-1] + 1) / sr if len(k) else None
def first_loud(a, b):
    k = np.nonzero(loud[idx(a):idx(b)])[0]
    return a + k[0] / sr if len(k) else None
def tail_end(s, e):   # where the levelled voice last drops below -38 dB before the middle of the break (≤120 ms of tail)
    t_ = last_loud(s - 0.3, (s + e) / 2)
    return min(t_ if t_ is not None else s, s + 0.12)
def onset(s, e):      # where the levelled voice first rises above -38 dB after the middle of the break (≤100 ms early)
    t_ = first_loud((s + e) / 2, e + 0.3)
    return max(t_ if t_ is not None else e, e - 0.10)
nz = np.nonzero(loud)[0]
edges = [nz[0] / sr]
for s, e in sil:
    a, b = tail_end(s, e), onset(s, e)
    if a >= b: a, b = s + 0.03, e - 0.05
    edges += [a, b]
edges.append((nz[-1] + 1) / sr)
segs = [(edges[2 * i], edges[2 * i + 1]) for i in range(N)]  # speech of each spoken line (s, in the recording)

# 3. rebuild: the same recording, cut only in the pauses, each pause set to the table (digital silence = the gate)
MARGIN = 0.03  # quiet kept around every cut (below -38 dB, so it still counts as pause): no soft word start is shaved
def piece(s, e):
    a = y[idx(s - MARGIN):idx(e + MARGIN)].copy()
    n_in, n_out = int(0.005 * sr), int(0.015 * sr)
    a[:n_in] *= np.linspace(0, 1, n_in); a[-n_out:] *= np.linspace(1, 0, n_out)
    return a
pauses = []
for i in range(N - 1):
    lo, hi = KEEP_RANGE[i]
    pauses.append(PAUSE[i] if PAUSE[i] is not None else min(hi, max(lo, sil[i][1] - sil[i][0])))
fin = os.path.join(vo_dir, 'final.wav')
def build(gaps):
    out, starts, ends, t = [np.zeros(idx(LEAD - MARGIN), np.float32)], [], [], LEAD - MARGIN
    for i, (s, e) in enumerate(segs):
        pc = piece(s, e)
        starts.append(t + MARGIN); t += len(pc) / sr; ends.append(t - MARGIN); out.append(pc)
        if i < N - 1:
            out.append(np.zeros(idx(gaps[i]), np.float32)); t += idx(gaps[i]) / sr
    audio = np.concatenate(out)
    assert len(audio) / sr <= END_SEC, f'voice runs past {END_SEC}s'
    audio = np.concatenate([audio, np.zeros(idx(END_SEC) - len(audio), np.float32)])
    sf.write(fin, np.stack([audio, audio], axis=1), sr, subtype='FLOAT')
    return starts, ends
# build, measure the pauses the way the check does, correct any that miss by more than 12 ms, build again
gaps = list(pauses)
for _ in range(3):
    starts, ends = build(gaps)
    got = [e - s for s, e in silences(fin)][:N - 1]
    miss = [g - want for g, want in zip(got, pauses)]
    if len(got) == N - 1 and all(abs(m) <= 0.012 for m in miss): break
    gaps = [max(0.05, g - m) if abs(m) > 0.012 else g for g, m in zip(gaps, miss)]
mp3 = os.path.join(root, 'components/Ramadan01/ramadan01-vo.mp3')
# final level: one gain to -13 LUFS + the limiter at -2 dBFS (pauses are digital silence, so nothing is lifted there)
# (the limiter and the mp3 encode shave a little, so the gain is nudged until the mp3 measures -13 ± 0.2)
I1, _ = loudness(fin)
gain = -13.0 - I1
for _ in range(4):
    run('-i', fin, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.75:level=false', '-ar', str(SR), '-b:a', '192k', mp3)
    I2, _ = loudness(mp3)
    if abs(I2 + 13.0) <= 0.2: break
    gain += -13.0 - I2

# 4. time captions + beats to the measured lines
F = lambda sec: int(round(sec * FPS))
def word_frames(text, i):
    """Word starts inside spoken line i, spread by letters (Kokoro's ONNX model reports no word timings)."""
    words = text.split()
    w = [len(re.sub(r'[^A-Za-z]', '', x)) + 3 + (4 if re.search(r'[,.]$', x) else 0) for x in words]
    tot, acc, res = sum(w), 0, []
    for x in w:
        res.append(F(starts[i] + (ends[i] - starts[i]) * acc / tot)); acc += x
    res[0] = F(starts[i])  # the caption appears on the frame its line starts
    return res

def split(i, at_word):
    fr = word_frames(spoken[i], i)
    return fr[:at_word], fr[at_word:]
EXIT = 6  # caption exit animation (frames): it starts EXIT-1 frames before the line ends, so no text sits in a pause
end_out = lambda i: F(ends[i]) - (EXIT - 1)
h0, h1 = split(0, 5)        # "Every Ramadan, you tell yourself" | "this will be the one ..."
m0, m1 = split(5, 5)        # "But imagine going into Ramadan" | "without having to figure it all out yourself."
caps = [
    (h0, h1[0] - 2), (h1, end_out(0)),
    (word_frames(spoken[1], 1), end_out(1)), (word_frames(spoken[2], 2), end_out(2)), (word_frames(spoken[3], 3), end_out(3)),
    (word_frames(spoken[4], 4), end_out(4)),
    (m0, m1[0] - 2), (m1, end_out(5)),
    (word_frames(spoken[6], 6), end_out(6)),
    # spoken line 7, "Maybe next year.", is the speech bubble (no caption)
    (word_frames(spoken[8], 8), end_out(8)),
    (word_frames(spoken[9], 9), end_out(9)),
    (word_frames(spoken[10], 10), end_out(10)),
    (word_frames(spoken[11], 11) + word_frames(spoken[12], 12), 9999),  # the end card holds
]
lines = [{'at': at, 'out': o} for at, o in caps]
L = [c['at'] for c in lines]
S = [F(x) for x in starts]; E = [F(x) for x in ends]

thisYear = h1[4]                       # "one": the year turns gold
yearAt = [0] + [round(thisYear * k / 4) for k in (1, 2, 3)]
walks = [[yearAt[k] + 2, (yearAt[k + 1] if k < 3 else thisYear - 6) - 4] for k in range(4)]
goals = [L[2][0] + 2, L[3][0] + 2, L[4][0] + 2, L[5][2]]  # each pill lands as it is said; the iftar worry on "wondering"
walk5 = goals[0] - 3
dive = S[5] - 12                       # "But imagine": dive into the tree's light
wide = S[7] - 3                        # back on the hill just before "Maybe next year."
walk6 = [S[6], wide - 26]              # "And actually leaving it…" walks the route
beats = {
    'yearAt': yearAt, 'walks': walks, 'thisYear': thisYear, 'counterOut': walk5 - 4, 'walk5': walk5,
    'goals': goals, 'strike': L[5][-1] - 2,   # struck on "iftar"
    'dive': [dive, dive + 12], 'fieldIn': [dive + 6, dive + 16], 'goalsOut': dive,
    'lost': [dive + 18, L[7][0] + 6], 'lostFade': [L[7][0] + 8, L[7][3]],  # the faint wrong turn
    'route': [L[7][3], L[7][3] + 34],          # "figure it all out": the route draws in one stroke
    'stops': [L[7][3] + 36 + 6 * k for k in range(4)],
    'walk6': walk6, 'nightsIn': walk6[0] + 2,
    'glowOut': [walk6[1] + 2, wide + 6], 'wide': wide,
    'bubble': S[7],                            # "Maybe next year." pops as it is said
    'flip': E[7] - 3,                          # folds flat as "Maybe next year." ends (no words in the pause)
    'unflip': S[8] - 4,                        # opens with "This Ramadan." on the first frame of the line
    'bubbleOut': E[8] - 7,                     # gone by the end of the line
    'box': L[11][0] + 2,                       # "Comment"
    'typing': [L[11][0] + 10, L[11][8] - 2],   # typed slowly until "before"
    'ready': L[11][8], 'chip': L[11][8] + 10,  # "before Ramadan starts" → RAMADAN IN N DAYS
    'post': S[12], 'posted': S[12] + 6, 'heart': S[12] + 18, 'brand': S[12] + 30,  # pressed on "That's it"
}
assert beats['stops'][-1] < walk6[0] and walk6[0] < walk6[1] and beats['brand'] < F(END_SEC)
DUR = F(END_SEC)
clips = [{'start': round(a, 3), 'end': round(b, 3), 'text': txt} for a, b, txt in zip(starts, ends, spoken)]
ts = ('// Generated by tools/tts/time_ramadan01.py from ONE continuous Kokoro recording '
      f"({script['voice']}, lang {script['lang']}, speed {script['speed']}). Do not edit by hand:\n"
      '// change the script in tools/tts/vo_ramadan01.py, regenerate, then re-run the timing.\n'
      f'export const VO_DURATION = {DUR};\n'
      f'export const VO_CLIPS = {json.dumps(clips)};\n'
      f'export const VO_LINES = {json.dumps(lines)};\n'
      f'export const VO_BEATS = {json.dumps(beats)};\n')
open(os.path.join(root, 'components/Ramadan01/vo.ts'), 'w').write(ts)

I, P = loudness(mp3)
print(f'recording {dur:.2f}s, levelled; final {END_SEC}s  loudness {I:.1f} LUFS  peak {P:.1f} dBFS')
for i in range(N):
    p = f'  pause {pauses[i]:.2f}s' if i < N - 1 else ''
    print(f'{i:2d} {starts[i]:6.2f}-{ends[i]:6.2f}s  {spoken[i]}{p}')
print(beats)
