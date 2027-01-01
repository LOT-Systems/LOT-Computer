#!/usr/bin/env bash
# Draws notes as the 128x128 screen will show them: tools/note_picture.sh out.png "Coffee time!" "Время кофе!" …
# Needs g++, curl and python3 with Pillow. Fetches the built-in font of the pinned Adafruit_GFX version.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; OUT="$1"; shift
T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
V="$(sed -n 's/.*Adafruit GFX Library@//p' "$ROOT/firmware/platformio.ini")"
curl -fsS "https://raw.githubusercontent.com/adafruit/Adafruit-GFX-Library/$V/glcdfont.c" -o "$T/glcdfont.c"
g++ -std=c++11 -I"$ROOT/firmware/src" -I"$T" "$ROOT/tests/note_picture.cpp" -o "$T/draw"
"$T/draw" "$@" > "$T/n.pgm"
python3 -c 'import sys; from PIL import Image; i = Image.open(sys.argv[1]); i.resize((i.width * 2, i.height * 2), 0).save(sys.argv[2])' "$T/n.pgm" "$OUT"
