"""Moon01 timeline + sound design (no voice, no music).

One source of truth: the scene lengths and the moments that make a sound live here. Running this script
writes components/Moon01/timeline.ts (scene starts and named event frames the scenes animate on) and
components/Moon01/moon01-sfx.mp3 (every sound synthesised here with numpy: no samples, nothing borrowed).
"""
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'components', 'Moon01')
FPS, SR = 30, 48000
rng = np.random.default_rng(7)

SCENES = [('hook', 90), ('cal', 105), ('sun', 90), ('moon', 105), ('gap', 90), ('seasons', 120), ('y2030', 135),
          ('women', 75), ('qada', 135), ('closer', 90), ('app', 135), ('cta', 105)]
START, t = {}, 0
for name, d in SCENES:
    START[name] = t; t += d
TOTAL = t

# named events: frame offsets inside their scene
EV = {
    'hook.land': 6, 'hook.every': 42, 'hook.step': 58,
    'cal.in': 2, 'cal.hop0': 38, 'cal.pill': 74,
    'sun.in': 0, 'sun.count0': 14, 'sun.count1': 58,
    'moon.in': 0, 'moon.lit0': 14, 'moon.count1': 64,
    'gap.glow': 10, 'gap.step': 52,
    'seasons.in': 0, 'seasons.go': 22, 'seasons.end': 104,
    'y2030.land': 4, 'y2030.tiles': 22, 'y2030.jan': 58, 'y2030.dec': 80, 'y2030.x2': 100,
    'women.in': 0,
    'qada.fill0': 12, 'qada.miss': 76, 'qada.move': 96,
    'closer.in': 0, 'closer.slide0': 30, 'closer.slide1': 72,
    'app.in': 0, 'app.ring': 22, 'app.count': 58, 'app.next': 84,
    'cta.in': 0, 'cta.type0': 24, 'cta.send': 66,
}
E = {k: START[k.split('.')[0]] + v for k, v in EV.items()}

# ---------------- synthesis ----------------
def env(n, a, d):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)
    return e

def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)

def lp(x, hz):
    return sosfilt(butter(2, hz, 'lowpass', fs=SR, output='sos'), x)

def sine(f0, f1, dur):
    n = int(dur * SR); f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR)

def boom():
    d = 1.2; n = int(d * SR)
    return 0.9 * sine(95, 42, d) * env(n, 0.004, 0.32) + 0.25 * lp(rng.standard_normal(n), 180) * env(n, 0.002, 0.12)

def tick(pitch=2200):
    d = 0.06; n = int(d * SR)
    return 0.32 * sine(pitch, pitch * 0.9, d) * env(n, 0.0005, 0.012) + 0.12 * bp(rng.standard_normal(n), 3000, 9000) * env(n, 0.0002, 0.004)

def click(pitch=3600):
    d = 0.03; n = int(d * SR)
    return 0.2 * sine(pitch, pitch, d) * env(n, 0.0003, 0.006)

def thunk():
    d = 0.25; n = int(d * SR)
    return 0.55 * sine(240, 160, d) * env(n, 0.001, 0.05)

def whoosh(dur=0.5, rise=True, gain=0.35, lo=300, hi=3500):
    n = int(dur * SR); x = rng.standard_normal(n)
    out = np.zeros(n); steps = 16
    for i in range(steps):
        a, b = i * n // steps, (i + 1) * n // steps
        k = i / (steps - 1) if rise else 1 - i / (steps - 1)
        c = lo + (hi - lo) * k
        out[a:b] = bp(x, c * 0.7, min(c * 1.4, SR / 2 - 100))[a:b]
    t = np.linspace(0, 1, n)
    shape = np.sin(np.pi * t ** (0.7 if rise else 1.3)) ** 2
    return gain * out * shape

def chime(f=880, dur=1.6, gain=0.22):
    n = int(dur * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m, g, dd in ((1, 1, 0.9), (2.76, 0.45, 0.45), (5.4, 0.22, 0.2)):
        x += g * np.sin(2 * np.pi * f * m * t) * np.exp(-t / dd)
    return gain * x * np.minimum(1, t / 0.002)

def glass(f=1600):
    return chime(f, 0.5, 0.12)

def pop():
    d = 0.12; n = int(d * SR)
    return 0.45 * sine(700, 230, d) * env(n, 0.001, 0.035)

def swell(dur=2.2, gain=0.22):
    n = int(dur * SR); t = np.linspace(0, 1, n)
    pad = np.sin(2 * np.pi * 110 * np.arange(n) / SR) + 0.5 * np.sin(2 * np.pi * 164.8 * np.arange(n) / SR)
    noise = lp(rng.standard_normal(n), 400)
    return gain * (0.6 * pad + 0.6 * noise) * np.sin(np.pi * t) ** 2

def key():
    d = 0.05; n = int(d * SR)
    return (0.22 + 0.08 * rng.random()) * bp(rng.standard_normal(n), 1800, 5000) * env(n, 0.0005, 0.008)

def ping(f=1318.5):
    return chime(f, 1.0, 0.2)

def thud():
    d = 0.3; n = int(d * SR)
    return 0.6 * sine(160, 90, d) * env(n, 0.001, 0.06)

# ---------------- cue list ----------------
cues = []
def at(frame, snd, gain=1.0):
    cues.append((frame, snd, gain))

at(E['hook.land'] - 2, boom()); at(E['hook.land'], chime(659, 1.8, 0.14))
at(E['hook.every'], click(3000), 0.8)
at(E['hook.step'] - 4, whoosh(0.45, False, 0.25))
at(E['cal.in'], whoosh(0.5, True, 0.3))
for i in range(10): at(E['cal.hop0'] + i * 3, tick(2400 - i * 60))
at(E['cal.pill'], pop())
at(E['sun.in'], whoosh(0.55, True, 0.28))
for i in range(22): at(E['sun.count0'] + int(44 * (i / 21) ** 1.6), click(3400), 0.9)
at(E['sun.count1'], thud()); at(E['sun.count1'], chime(988, 1.2, 0.08))
at(E['moon.in'], whoosh(0.55, False, 0.28))
for i in range(12): at(E['moon.lit0'] + i * 4, glass(1320 + i * 40))
at(E['moon.count1'], thud())
at(E['gap.glow'], swell(1.6, 0.18)); at(E['gap.glow'] + 4, chime(523, 1.6, 0.12))
at(E['gap.step'] - 4, whoosh(0.45, False, 0.28))
at(E['seasons.in'], whoosh(0.6, True, 0.28))
for i, fq in enumerate((784, 659, 587, 523)): at(E['seasons.go'] + 20 * i, chime(fq, 1.2, 0.12))
for i in range(33): at(E['seasons.go'] + int(i * 82 / 33), click(3200), 0.55)
at(E['seasons.end'], chime(1046, 1.6, 0.15))
at(E['y2030.land'] - 2, boom(), 0.8)
for i in range(12): at(E['y2030.tiles'] + i * 2, tick(2000 + i * 30), 0.7)
at(E['y2030.jan'], pop()); at(E['y2030.jan'], chime(880, 1.0, 0.1))
at(E['y2030.dec'], pop()); at(E['y2030.dec'], chime(1046, 1.0, 0.1))
at(E['y2030.x2'], pop()); at(E['y2030.x2'] + 2, chime(1318, 1.4, 0.12))
at(E['women.in'], swell(2.6, 0.24)); at(E['women.in'] + 10, chime(392, 2.2, 0.1))
for i in range(30): at(E['qada.fill0'] + i * 2, key(), 0.8)
for i in range(6): at(E['qada.miss'] + i * 2, glass(880 - i * 30))
at(E['qada.move'], whoosh(0.5, False, 0.26))
at(E['closer.in'], whoosh(0.5, True, 0.26))
for i in range(11): at(E['closer.slide0'] + int(i * 40 / 11), tick(2300 - i * 40))
at(E['closer.slide1'], thud())
at(E['app.in'], whoosh(0.6, True, 0.3)); at(E['app.ring'], chime(784, 1.4, 0.12))
at(E['app.count'], ping()); at(E['app.next'], click(3000))
at(E['cta.in'], whoosh(0.45, True, 0.24))
for i in range(7): at(E['cta.type0'] + i * 5, key(), 1.3)
at(E['cta.send'], whoosh(0.3, True, 0.3, 800, 6000)); at(E['cta.send'] + 4, ping(1760))

def render():
    n = int((TOTAL / FPS + 2.5) * SR); mix = np.zeros(n)
    for frame, snd, g in cues:
        a = int(frame / FPS * SR); b = min(n, a + len(snd)); mix[a:b] += g * snd[: b - a]
    mix = mix[: int(TOTAL / FPS * SR)]
    wav = os.path.join('/tmp', 'moon01_sfx.wav')
    from scipy.io import wavfile
    wavfile.write(wav, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    mp3 = os.path.join(OUT, 'moon01-sfx.mp3')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-14.2:TP=-3:LRA=11', '-ar', '48000', '-b:a', '192k', mp3], check=True)

def write_ts():
    with open(os.path.join(OUT, 'timeline.ts'), 'w') as fh:
        fh.write('// Written by tools/sfx/moon01.py: edit the timing there, then run it again.\n')
        fh.write(f'export const TOTAL = {TOTAL};\n')
        fh.write(f'export const START = {json.dumps(START)} as const;\n')
        fh.write(f'export const EV = {json.dumps(E)} as const;\n')

if __name__ == '__main__':
    write_ts(); render(); print('total frames', TOTAL, 'cues', len(cues))
