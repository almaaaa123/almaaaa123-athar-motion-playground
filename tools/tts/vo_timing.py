"""Shared voice-over pipeline for our reels (one continuous Kokoro recording → levelled, paused, measured mp3).
Same steps as time_ramadan01.py, as functions:
1. Clean + level: high-pass, light compression, gain toward -13 LUFS (as stereo), limiter at -2 dBFS.
2. Measure: silencedetect on the raw take finds one pause after each sentence (exactly N-1).
3. Pauses: each set to its target (0.4-0.7 s) as digital silence (the gate); each cut sits where the levelled voice
   drops below -38 dB, with 30 ms of quiet kept around the words so no soft start is shaved. Built, re-measured the
   way the check does, corrected to within 12 ms. The voice starts at 0.2 s.
4. Final gain to -13 LUFS ± 0.2 on the mp3 (stereo, so Remotion keeps the peak)."""
import os, re, subprocess
import numpy as np
import soundfile as sf

SR, FPS, LEAD, MARGIN = 44100, 30, 0.2, 0.03
run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a], check=True)


def loudness(path):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', err)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', err)[-1])


def silences(path, d=0.3):
    err = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', f'silencedetect=noise=-38dB:d={d}', '-f', 'null', '-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', err)]
    en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', err)]
    return list(zip(st, en))


def process(vo_dir, mp3, n, pause_for, detect_d=0.3, hold=2.0, end_sec=None):
    """n spoken sentences in vo_dir/raw.wav → mp3. pause_for(i, recorded_s) gives the pause after sentence i.
    The audio runs to end_sec if given, else voice end + hold. Returns (starts, ends, pauses, total_sec, sil_raw)."""
    raw, pre, lev, fin = (os.path.join(vo_dir, x) for x in ('raw.wav', 'pre.wav', 'lev.wav', 'final.wav'))
    run('-i', raw, '-af', 'highpass=f=80,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120', '-ar', str(SR), '-c:a', 'pcm_f32le', pre)
    I0, _ = loudness(pre)
    run('-i', pre, '-af', f'volume={-13.0 - (I0 + 3.01):.2f}dB,alimiter=limit=0.79:level=false', '-ar', str(SR), '-c:a', 'pcm_f32le', lev)

    y, sr = sf.read(lev, dtype='float32')
    if y.ndim > 1: y = y.mean(axis=1)
    dur = len(y) / sr
    sil = [(s, e) for s, e in silences(raw, detect_d) if s > 0.05 and e < dur - 0.05]
    assert len(sil) == n - 1, f'expected {n - 1} pauses between sentences, silencedetect found {len(sil)}: {sil}'
    loud = np.abs(y) > 10 ** (-38 / 20)
    idx = lambda sec: int(round(sec * sr))
    def last_loud(a, b):
        k = np.nonzero(loud[idx(a):idx(b)])[0]; return a + (k[-1] + 1) / sr if len(k) else None
    def first_loud(a, b):
        k = np.nonzero(loud[idx(a):idx(b)])[0]; return a + k[0] / sr if len(k) else None
    nz = np.nonzero(loud)[0]
    edges = [nz[0] / sr]
    for s, e in sil:
        a = last_loud(s - 0.3, (s + e) / 2); a = min(a if a is not None else s, s + 0.12)
        b = first_loud((s + e) / 2, e + 0.3); b = max(b if b is not None else e, e - 0.10)
        if a >= b: a, b = s + 0.03, e - 0.05
        edges += [a, b]
    edges.append((nz[-1] + 1) / sr)
    segs = [(edges[2 * i], edges[2 * i + 1]) for i in range(n)]
    pauses = [pause_for(i, sil[i][1] - sil[i][0]) for i in range(n - 1)]
    assert all(0.3 <= p <= 0.8 for p in pauses), pauses

    def piece(s, e):
        a = y[max(0, idx(s - MARGIN)):idx(e + MARGIN)].copy()  # a take can start speaking within MARGIN of 0 s
        n_in, n_out = int(0.005 * sr), int(0.015 * sr)
        a[:n_in] *= np.linspace(0, 1, n_in); a[-n_out:] *= np.linspace(1, 0, n_out)
        return a
    total = [end_sec]
    def build(gaps):
        out, starts, ends, t = [np.zeros(idx(LEAD - MARGIN), np.float32)], [], [], LEAD - MARGIN
        for i, (s, e) in enumerate(segs):
            pc = piece(s, e)
            starts.append(t + MARGIN); t += len(pc) / sr; ends.append(t - MARGIN); out.append(pc)
            if i < n - 1:
                out.append(np.zeros(idx(gaps[i]), np.float32)); t += idx(gaps[i]) / sr
        audio = np.concatenate(out)
        tot = end_sec if end_sec else round((ends[-1] + hold) * FPS) / FPS
        assert len(audio) / sr <= tot, f'voice runs past {tot}s'
        total[0] = tot
        audio = np.concatenate([audio, np.zeros(idx(tot) - len(audio), np.float32)])
        sf.write(fin, np.stack([audio, audio], axis=1), sr, subtype='FLOAT')
        return starts, ends
    gaps = list(pauses)
    for _ in range(4):
        starts, ends = build(gaps)
        # measure each pause where it is meant to be (after sentence i), so a long comma pause inside a sentence
        # ("The Prophet, peace be upon him") is never taken for a sentence break
        fs = silences(fin)
        def gap_at(i):
            hit = [(s, e) for s, e in fs if abs(s - ends[i]) <= 0.15 and abs(e - starts[i + 1]) <= 0.15]
            return hit[0][1] - hit[0][0] if hit else None
        got = [gap_at(i) for i in range(n - 1)]
        if any(g is None for g in got): got = []
        miss = [g - want for g, want in zip(got, pauses)]
        if len(got) == n - 1 and all(abs(m) <= 0.012 for m in miss): break
        gaps = [max(0.05, g - m) if abs(m) > 0.012 else g for g, m in zip(gaps, miss)]

    I1, _ = loudness(fin)
    gain = -13.0 - I1
    for _ in range(4):
        run('-i', fin, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.75:level=false', '-ar', str(SR), '-b:a', '192k', mp3)
        I2, _ = loudness(mp3)
        if abs(I2 + 13.0) <= 0.2: break
        gain += -13.0 - I2
    return starts, ends, pauses, total[0], sil


def word_frames(text, start, end):
    """Word start frames inside one sentence, spread by letters (Kokoro's ONNX model reports no word timings).
    The first word is on the sentence's first frame."""
    words = text.split()
    w = [len(re.sub(r'[^A-Za-z]', '', x)) + 3 + (4 if re.search(r'[,.]$', x) else 0) for x in words]
    tot, acc, res = sum(w), 0, []
    for x in w:
        res.append(int(round((start + (end - start) * acc / tot) * FPS))); acc += x
    res[0] = int(round(start * FPS))
    return res
