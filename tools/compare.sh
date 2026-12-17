#!/usr/bin/env bash
# Build a reference-vs-recreation contact sheet for one motion.
# usage: tools/compare.sh Motion01 A 0.0 "5 10 20 30 45 60 98 104"
# (top row = reference frames, bottom row = recreation frames at the same timing)
set -euo pipefail
id=$1; reel=$2; start=$3; frames=($4)
mkdir -p documentation/comparison out/cmp
i=0
for f in "${frames[@]}"; do
  t=$(python3 -c "print($start + $f/30)")
  ffmpeg -v error -y -ss "$t" -i "reference/$reel.mp4" -frames:v 1 -vf "scale=240:-1,drawtext=text='ref f$f':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6" "out/cmp/r$i.png"
  ffmpeg -v error -y -i "out/$id.mp4" -vf "select=eq(n\,$f),scale=240:-1,drawtext=text='ours f$f':x=6:y=6:fontsize=18:fontcolor=cyan:box=1:boxcolor=black@0.6" -frames:v 1 "out/cmp/o$i.png"
  i=$((i+1))
done
n=${#frames[@]}
inputs=(); for k in $(seq 0 $((n-1))); do inputs+=(-i "out/cmp/r$k.png"); done
for k in $(seq 0 $((n-1))); do inputs+=(-i "out/cmp/o$k.png"); done
ffmpeg -v error -y "${inputs[@]}" -filter_complex "$(for k in $(seq 0 $((2*n-1))); do printf '[%d]' $k; done)xstack=inputs=$((2*n)):grid=${n}x2" "documentation/comparison/$id.png"
echo "documentation/comparison/$id.png"
