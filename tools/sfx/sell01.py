"""Sell01 (Athar app sales reel, Ramadan early access): timeline + sounds, no voice, no music.
Built with the Cashvertising lessons (see documentation/Sell01.md). Reuses moon01.py's synthesised sounds; writes
components/Sell01/timeline.ts and sell01-sfx.mp3. Change timing here, then run it again.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import moon01 as s  # noqa: E402

OUT = os.path.join(s.ROOT, 'components', 'Sell01')
FPS, SR = s.FPS, s.SR
SCENES = [('hook', 75), ('movie', 120), ('mode', 180), ('specs', 90), ('eid', 75), ('cta', 105)]
START, t = {}, 0
for name, d in SCENES:
    START[name] = t; t += d
TOTAL = t
EV = {
    'hook.pop': 8, 'hook.ring': 20,
    'movie.clock': 6, 'movie.line2': 46, 'movie.notif': 62,
    'mode.in': 0, 'mode.t0': 30, 'mode.t1': 66, 'mode.t2': 102, 'mode.t3': 138,
    'specs.n0': 8, 'specs.n1': 22, 'specs.n2': 36, 'specs.n3': 54,
    'eid.in': 0, 'eid.moon': 26,
    'cta.in': 0, 'cta.type0': 24, 'cta.send': 66,
}
E = {k: START[k.split('.')[0]] + v for k, v in EV.items()}
cues = []
def at(frame, snd, gain=1.0): cues.append((frame, snd, gain))

at(E['hook.pop'] - 2, s.boom(), 0.75); at(E['hook.pop'], s.chime(659, 1.6, 0.12))
for i in range(28): at(E['hook.ring'] + i, s.click(3400), 0.45)
at(E['movie.clock'] - 4, s.whoosh(0.5, False, 0.24)); at(E['movie.clock'], s.swell(2.6, 0.16))
for i in range(4): at(E['movie.clock'] + 6 + i * 3, s.click(2600), 0.6)
at(E['movie.line2'], s.chime(440, 1.4, 0.08))
at(E['movie.notif'], s.ping(1318.5)); at(E['movie.notif'] + 6, s.ping(1760), 0.6)
at(E['mode.in'], s.whoosh(0.6, True, 0.3)); at(E['mode.in'] + 12, s.chime(784, 1.2, 0.1))
for i, k in enumerate(('mode.t0', 'mode.t1', 'mode.t2', 'mode.t3')): at(E[k], s.pop()); at(E[k] + 2, s.chime((784, 880, 988, 1175)[i], 1.0, 0.1))
for k in ('specs.n0', 'specs.n1', 'specs.n2'): at(E[k], s.tick(2200)); at(E[k] + 2, s.thud(), 0.6)
at(E['specs.n3'] - 2, s.boom(), 0.6); at(E['specs.n3'], s.chime(1318, 1.6, 0.14))
at(E['eid.in'], s.whoosh(0.5, True, 0.24))
for i in range(30): at(E['eid.in'] + 4 + i, s.key(), 0.6)
at(E['eid.moon'], s.chime(1046, 2.0, 0.16)); at(E['eid.moon'] + 8, s.chime(1568, 1.6, 0.08))
at(E['cta.in'], s.whoosh(0.45, True, 0.24))
for i in range(7): at(E['cta.type0'] + i * 5, s.key(), 1.3)
at(E['cta.send'], s.whoosh(0.3, True, 0.3, 800, 6000)); at(E['cta.send'] + 4, s.ping(1760))

def render():
    from scipy.io import wavfile
    n = int((TOTAL / FPS + 2.5) * SR); mix = np.zeros(n)
    for frame, snd, g in cues:
        a = int(frame / FPS * SR); b = min(n, a + len(snd)); mix[a:b] += g * snd[: b - a]
    mix = mix[: int(TOTAL / FPS * SR)]
    wavfile.write('/tmp/sell01_sfx.wav', SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/sell01_sfx.wav', '-af', 'loudnorm=I=-13.3:TP=-3:LRA=11', '-ar', '48000', '-b:a', '192k',
                    os.path.join(OUT, 'sell01-sfx.mp3')], check=True)

def write_ts():
    with open(os.path.join(OUT, 'timeline.ts'), 'w') as fh:
        fh.write('// Written by tools/sfx/sell01.py: edit the timing there, then run it again.\n')
        fh.write(f'export const TOTAL = {TOTAL};\nexport const START = {json.dumps(START)} as const;\nexport const EV = {json.dumps(E)} as const;\n')

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True); write_ts(); render(); print('total', TOTAL, 'cues', len(cues))
