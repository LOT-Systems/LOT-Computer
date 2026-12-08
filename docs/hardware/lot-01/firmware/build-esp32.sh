#!/usr/bin/env bash
# LOT·01 — reproducible ESP32-S3 compile WITHOUT the PlatformIO registry (S04 recipe).
# Everything is fetched from github.com only: arduino-cli, arduino-esp32 2.0.17 (= PlatformIO
# espressif32@6.9.0) and its toolchains via the core's own tools/get.py, plus the pinned libraries.
#   WORK=/some/scratch/dir ./build-esp32.sh       → $WORK/out/lot01.ino.bin
#   EXTRA="-DLOT_FACTORY"  or  EXTRA="-DLOT_TAP_TWO_STAGE"   → variant builds (S05); OUT=dir overrides $WORK/out
# Needs: git, curl, python3 with pyserial (esptool imports it at the end of the build).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
WORK="${WORK:?set WORK to a scratch directory}"; A="$WORK/arduino"
mkdir -p "$A/bin" "$A/user/hardware/espressif" "$A/user/libraries" "$A/noctags"
if [ ! -x "$A/bin/arduino-cli" ]; then
  curl -sL https://github.com/arduino/arduino-cli/releases/download/v1.0.4/arduino-cli_1.0.4_Linux_64bit.tar.gz | tar xz -C "$A/bin" arduino-cli
fi
if [ ! -d "$A/user/hardware/espressif/esp32" ]; then
  git clone -q --depth 1 -b 2.0.17 https://github.com/espressif/arduino-esp32 "$A/user/hardware/espressif/esp32"
  (cd "$A/user/hardware/espressif/esp32/tools" && python3 get.py)
fi
lib() { [ -d "$A/user/libraries/$1" ] || git clone -q --depth 1 -b "$3" "https://github.com/$2" "$A/user/libraries/$1"; }
lib ArduinoJson                    bblanchon/ArduinoJson                         v7.2.1
lib Adafruit_SHARP_Memory_Display  adafruit/Adafruit_SHARP_Memory_Display        1.1.3
lib Adafruit-GFX-Library           adafruit/Adafruit-GFX-Library                 1.11.11
lib Adafruit_BusIO                 adafruit/Adafruit_BusIO                       1.17.4
lib Bosch-BME68x-Library           boschsensortec/Bosch-BME68x-Library           v1.3.40408
[ -d "$A/user/libraries/Bosch-BSEC2-Library" ] || { git clone -q https://github.com/boschsensortec/Bosch-BSEC2-Library "$A/user/libraries/Bosch-BSEC2-Library" && git -C "$A/user/libraries/Bosch-BSEC2-Library" checkout -q 4f559a6; }  # 1.10.2610 (no tag)
[ -d "$A/user/libraries/SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library" ] || { git clone -q https://github.com/sparkfun/SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library "$A/user/libraries/SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library" && git -C "$A/user/libraries/SparkFun_MAX1704x_Fuel_Gauge_Arduino_Library" checkout -q 6ea1765; }  # 1.0.4
# The sketch has no functions in the .ino, so Arduino's prototype generator (ctags) has nothing to do.
printf '#!/bin/sh\nexit 0\n' > "$A/noctags/ctags"; chmod +x "$A/noctags/ctags"
SK="$WORK/lot01"; rm -rf "$SK"; mkdir -p "$SK"
cp "$HERE"/src/*.cpp "$HERE"/src/*.h "$SK/"; cp "$HERE/partitions_ota.csv" "$SK/partitions.csv"
echo "// LOT·01: code lives in main.cpp" > "$SK/lot01.ino"
CLI=("$A/bin/arduino-cli" --config-file "$A/cli.yaml")
"${CLI[@]}" config init --dest-file "$A/cli.yaml" --overwrite >/dev/null
"${CLI[@]}" config set directories.user "$A/user"; "${CLI[@]}" config set directories.data "$A/data"
"${CLI[@]}" compile --warnings all -b "espressif:esp32:esp32s3:PSRAM=enabled,FlashSize=4M" \
  --build-property "compiler.cpp.extra_flags=-DLOT_HW_${HW:-P1}=1 ${EXTRA:-}" \
  --build-property "runtime.tools.ctags.path=$A/noctags" --output-dir "${OUT:-$WORK/out}" "$SK" 2>&1 \
  | grep -v "Error initializing instance\|Downloading index"   # index fetch noise: arduino.cc is not needed
ls -l "${OUT:-$WORK/out}/lot01.ino.bin"
