#!/usr/bin/env bash
# Usage: tools/cmpd.sh <CompositionId> <refStartSec> <out.png> <frame...>
# Top row: reel D at refStart + frame/30. Bottom row: our render at that frame.
set -e
ID=$1; R0=$2; OUT=$3; shift 3
T=$(mktemp -d)
for fr in "$@"; do
  tools/still.sh "$ID" "$fr" "$T/o$fr.png"
  ffmpeg -v error -y -ss "$(python3 -c "print($R0+$fr/30)")" -i reference/D.mp4 -frames:v 1 "$T/r$fr.png"
done
python3 - "$T" "$OUT" "$@" <<'PY'
import sys
from PIL import Image, ImageDraw
T, OUT, frames = sys.argv[1], sys.argv[2], sys.argv[3:]
W, H = 240, 427
b = Image.new('RGB', (len(frames) * (W + 6), 2 * (H + 6) + 18), '#000')
d = ImageDraw.Draw(b)
for i, fr in enumerate(frames):
    b.paste(Image.open(f'{T}/r{fr}.png').resize((W, H)), (i * (W + 6), 18))
    b.paste(Image.open(f'{T}/o{fr}.png').resize((W, H)), (i * (W + 6), H + 24))
    d.text((i * (W + 6) + 4, 2), f'f{fr}', fill='yellow')
b.save(OUT)
PY
