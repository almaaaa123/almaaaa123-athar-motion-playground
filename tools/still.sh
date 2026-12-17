#!/usr/bin/env bash
# Usage: tools/still.sh <CompositionId> <frame> <out.png>   (uses a cached bundle; run `tools/still.sh --bundle` after code changes)
set -e
BU=${BUNDLE:-/tmp/motion-bundle}
CH=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
if [ "$1" = "--bundle" ]; then rm -rf "$BU"; npx remotion bundle remotion/index.ts --out-dir="$BU" --log=error; exit; fi
npx remotion still "$BU" "$1" "$3" --frame="$2" --browser-executable="$CH" --log=error
