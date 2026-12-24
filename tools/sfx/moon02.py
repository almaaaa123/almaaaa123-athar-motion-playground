"""Moon02 (v2 of "Why Ramadan moves"): timeline + sound design, no voice, no music.

Same method as moon01.py, whose synthesised sounds it reuses: this script writes components/Moon02/timeline.ts and
components/Moon02/moon02-sfx.mp3. Change timing here, then run it again.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moon01 as s  # noqa: E402  (synth functions only)

OUT = os.path.join(s.ROOT, 'components', 'Moon02')
FPS, SR = s.FPS, s.SR

SCENES = [('hook', 90), ('tease', 60), ('race', 150), ('seasons', 90), ('y2030', 135), ('shift', 120),
          ('qada', 120), ('closer', 75), ('app', 120), ('cta', 105)]
START, t = {}, 0
for name, d in SCENES:
    START[name] = t; t += d
TOTAL = t

EV = {
    'hook.pop': 8, 'hook.slide0': 24, 'hook.slide1': 62,
    'tease.in': 0, 'tease.year': 10,
    'race.go': 16, 'race.moon': 86, 'race.sun': 98, 'race.gap': 106,
    'seasons.in': 0, 'seasons.go': 10, 'seasons.end': 76,
    'y2030.land': 4, 'y2030.tiles': 22, 'y2030.jan': 58, 'y2030.dec': 80, 'y2030.x2': 100,
    'shift.in': 0, 'shift.bar0': 16, 'shift.bar1': 40, 'shift.bar2': 66,
    'qada.fill0': 10, 'qada.miss': 62, 'qada.move': 80,
    'closer.in': 0, 'closer.slide0': 14, 'closer.slide1': 50,
    'app.in': 0, 'app.ring': 18, 'app.count': 50, 'app.next': 74,
    'cta.in': 0, 'cta.type0': 24, 'cta.send': 66,
}
E = {k: START[k.split('.')[0]] + v for k, v in EV.items()}

cues = []
def at(frame, snd, gain=1.0):
    cues.append((frame, snd, gain))

at(E['hook.pop'] - 2, s.boom(), 0.85); at(E['hook.pop'], s.chime(659, 1.6, 0.12))
for i in range(11): at(E['hook.slide0'] + int(i * 36 / 11), s.tick(2400 - i * 50))
at(E['hook.slide1'], s.thud())
at(E['tease.in'], s.whoosh(0.4, True, 0.24)); at(E['tease.year'], s.swell(1.4, 0.16)); at(E['tease.year'] + 2, s.chime(1046, 1.4, 0.1))
at(E['race.go'] - 12, s.whoosh(0.5, True, 0.26))
for i in range(30): at(E['race.go'] + int(i * 70 / 30), s.click(3400), 0.8)
at(E['race.moon'], s.thud()); at(E['race.moon'], s.glass(1320))
for i in range(4): at(E['race.moon'] + 3 + i * 3, s.click(3400), 0.8)
at(E['race.sun'], s.thud()); at(E['race.gap'], s.pop()); at(E['race.gap'] + 2, s.chime(523, 1.4, 0.12))
at(E['seasons.in'], s.whoosh(0.5, True, 0.26))
for i, fq in enumerate((784, 659, 587, 523)): at(E['seasons.go'] + 16 * i, s.chime(fq, 1.0, 0.11))
for i in range(33): at(E['seasons.go'] + int(i * 64 / 33), s.click(3200), 0.5)
at(E['seasons.end'], s.chime(1046, 1.4, 0.13))
at(E['y2030.land'] - 2, s.boom(), 0.8)
for i in range(12): at(E['y2030.tiles'] + i * 2, s.tick(2000 + i * 30), 0.7)
for k, fq in (('y2030.jan', 880), ('y2030.dec', 1046)): at(E[k], s.pop()); at(E[k], s.chime(fq, 1.0, 0.1))
at(E['y2030.x2'], s.pop()); at(E['y2030.x2'] + 2, s.chime(1318, 1.4, 0.12))
at(E['shift.in'], s.whoosh(0.5, False, 0.24))
for k in ('shift.bar0', 'shift.bar1', 'shift.bar2'): at(E[k], s.whoosh(0.35, True, 0.16, 600, 4000))
at(E['shift.bar1'] + 10, s.thud()); at(E['shift.bar1'] + 12, s.chime(392, 1.6, 0.1))
for i in range(30): at(E['qada.fill0'] + i * 2, s.key(), 0.8)
for i in range(6): at(E['qada.miss'] + i * 2, s.glass(880 - i * 30))
at(E['qada.move'], s.whoosh(0.5, False, 0.26))
at(E['closer.in'], s.whoosh(0.4, True, 0.22))
for i in range(11): at(E['closer.slide0'] + int(i * 36 / 11), s.tick(2300 - i * 40))
at(E['closer.slide1'], s.thud())
at(E['app.in'], s.whoosh(0.6, True, 0.3)); at(E['app.ring'], s.chime(784, 1.4, 0.12))
at(E['app.count'], s.ping()); at(E['app.next'], s.click(3000))
at(E['cta.in'], s.whoosh(0.45, True, 0.24))
for i in range(7): at(E['cta.type0'] + i * 5, s.key(), 1.3)
at(E['cta.send'], s.whoosh(0.3, True, 0.3, 800, 6000)); at(E['cta.send'] + 4, s.ping(1760))

def render():
    from scipy.io import wavfile
    n = int((TOTAL / FPS + 2.5) * SR); mix = np.zeros(n)
    for frame, snd, g in cues:
        a = int(frame / FPS * SR); b = min(n, a + len(snd)); mix[a:b] += g * snd[: b - a]
    mix = mix[: int(TOTAL / FPS * SR)]
    wav = '/tmp/moon02_sfx.wav'
    wavfile.write(wav, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-13.3:TP=-3:LRA=11', '-ar', '48000', '-b:a', '192k',
                    os.path.join(OUT, 'moon02-sfx.mp3')], check=True)

def write_ts():
    with open(os.path.join(OUT, 'timeline.ts'), 'w') as fh:
        fh.write('// Written by tools/sfx/moon02.py: edit the timing there, then run it again.\n')
        fh.write(f'export const TOTAL = {TOTAL};\n')
        fh.write(f'export const START = {json.dumps(START)} as const;\n')
        fh.write(f'export const EV = {json.dumps(E)} as const;\n')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); write_ts(); render(); print('total frames', TOTAL, 'cues', len(cues))
