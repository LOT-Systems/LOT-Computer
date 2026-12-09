#!/usr/bin/env bash
# Cross-check: C firmware capsule encoder ⇄ Node lot-bridge decoder.
set -euo pipefail
HW="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$(mktemp -d)"
cc -std=c11 -Wall -Wextra -Werror -o "$OUT/capsule_test" \
  "$HW/firmware/test/host_capsule_test.c" "$HW/firmware/main/lot_capsule.c" -lz
HEX="$("$OUT/capsule_test")"
echo "C capsule: $(( ${#HEX} / 2 )) B"
node -e '
const { unpackCapsule } = require(process.argv[1]);
const c = unpackCapsule(Buffer.from(process.argv[2], "hex"));
const ok = c.deviceId === "a1b2c3d4e5f60718" && c.session === 42 && c.battery === 87
  && c.events.length === 3 && c.events[0].k === "copy" && c.events[2].ref === "u_77"
  && c.env.tempC === -1.25 && c.env.rh === 41.3 && c.env.hPa === 1013.2 && c.env.cls === 3;
console.log(JSON.stringify(c));
if (!ok) { console.error("MISMATCH"); process.exit(1) }
console.log("C ⇄ Node capsule: OK");
' "$HW/software/lot-bridge/src/capsule.js" "$HEX"
(cd "$HW/software/lot-bridge" && node --test 2>&1 | grep -E "^# (pass|fail)")
rm -rf "$OUT"
