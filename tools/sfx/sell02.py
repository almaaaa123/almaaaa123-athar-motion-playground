"""Sell02 (Athar app sales reel: Ramadan moving through the year): timeline + sounds, no voice, no music.
Built with the Cashvertising lessons (see documentation/Sell02.md). Reuses moon01.py's synthesised sounds; writes
components/Sell01/timeline.ts and sell02-sfx.mp3. Change timing here, then run it again.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moon01 as s  # noqa: E402

OUT = os.path.join(s.ROOT, 'components', 'Sell02')
FPS, SR = s.FPS, s.SR
SCENES = [('hook', 120), ('walk', 165), ('feel', 105), ('app', 165), ('ready', 80), ('cta', 105)]
START, t = {}, 0
for name, d in SCENES:
    START[name] = t; t += d
TOTAL = t
EV = {
    'hook.slide': 62,
    'walk.go': 10, 'walk.s1': 40, 'walk.s2': 75, 'walk.s3': 110, 'walk.s4': 145,
    'feel.short': 10, 'feel.long': 44, 'feel.line2': 62,
    'app.in': 0, 'app.t0': 34, 'app.t1': 64, 'app.t2': 94, 'app.t3': 124,
    'ready.c0': 12, 'ready.c1': 24, 'ready.c2': 36, 'ready.c3': 48,
    'cta.in': 0, 'cta.type0': 24, 'cta.send': 66,
}
E = {k: START[k.split('.')[0]] + v for k, v in EV.items()}
cues = []
def at(frame, snd, gain=1.0): cues.append((frame, snd, gain))

at(0, s.swell(3.0, 0.14))
at(E['hook.slide'] - 3, s.whoosh(0.4, False, 0.22))
for i in range(11): at(E['hook.slide'] + i * 2, s.click(3000), 0.55)
at(E['hook.slide'] + 24, s.thud(), 0.7)
at(E['walk.go'], s.whoosh(0.8, True, 0.26))
for i in range(130): 
    if i % 4 == 0: at(E['walk.go'] + i, s.tick(2400), 0.35)
for i, k in enumerate(('walk.s1', 'walk.s2', 'walk.s3', 'walk.s4')): at(E[k], s.pop()); at(E[k] + 2, s.chime((659, 784, 880, 1046)[i], 1.3, 0.1))
at(E['feel.short'], s.chime(523, 1.0, 0.08)); at(E['feel.short'], s.whoosh(0.3, True, 0.16))
at(E['feel.long'], s.swell(1.6, 0.12)); at(E['feel.long'] + 4, s.whoosh(0.7, True, 0.2))
at(E['feel.line2'], s.thud(), 0.6)
at(E['app.in'], s.whoosh(0.6, True, 0.3)); at(E['app.in'] + 12, s.chime(784, 1.2, 0.1))
for i, k in enumerate(('app.t0', 'app.t1', 'app.t2', 'app.t3')): at(E[k], s.pop()); at(E[k] + 2, s.chime((784, 880, 988, 1175)[i], 1.0, 0.1))
for i, k in enumerate(('ready.c0', 'ready.c1', 'ready.c2', 'ready.c3')): at(E[k], s.ping((1046, 1175, 1318, 1568)[i]), 0.8)
at(E['cta.in'], s.whoosh(0.45, True, 0.24))
for i in range(7): at(E['cta.type0'] + i * 5, s.key(), 1.3)
at(E['cta.send'], s.whoosh(0.3, True, 0.3, 800, 6000)); at(E['cta.send'] + 4, s.ping(1760))

def render():
    from scipy.io import wavfile
    n = int((TOTAL / FPS + 2.5) * SR); mix = np.zeros(n)
    for frame, snd, g in cues:
        a = int(frame / FPS * SR); b = min(n, a + len(snd)); mix[a:b] += g * snd[: b - a]
    mix = mix[: int(TOTAL / FPS * SR)]
    wavfile.write('/tmp/sell02_sfx.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/sell02_sfx.wav', '-af', 'loudnorm=I=-15.1:TP=-3:LRA=11', '-ar', '48000', '-b:a', '192k',
                    os.path.join(OUT, 'sell02-sfx.mp3')], check=True)

def write_ts():
    with open(os.path.join(OUT, 'timeline.ts'), 'w') as fh:
        fh.write('// Written by tools/sfx/sell02.py: edit the timing there, then run it again.\n')
        fh.write(f'export const TOTAL = {TOTAL};\nexport const START = {json.dumps(START)} as const;\nexport const EV = {json.dumps(E)} as const;\n')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); write_ts(); render(); print('total', TOTAL, 'cues', len(cues))
