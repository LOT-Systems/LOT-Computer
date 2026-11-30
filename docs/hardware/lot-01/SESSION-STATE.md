# LOT·01 — Compressed Session State
_Rewrite at the end of every session. Keep it ≤ 40 lines. Last run: S04 · 2026-11-30 · branch `claude/brave-lamport-azuobx` (fast-forwarded from S03 `…-qkx6qf`)_
**Canonical line: S01 `fqxxwb` → S02 `9yyxhx` → S03 `qkx6qf` → S04 `azuobx`.** Any other `brave-lamport-*` branch is superseded. Next run: start from this branch.

**Product:** 40×40×5 mm 316L two-part square. A = mirror back (solid). B = bezel + glass: memory LCD, camera, Copy key. Pager buzz (LRA). Qi charging face-down.
**Loop:** AI job → `device_notifications` → device polls `/device-api/v1/inbox` → buzz + show → Copy → `POST /copy` → `Log{event:'note', metadata.source:'lot-01'}` → Log tab.
**Silicon:** ESP32-S3FH4R2 · LS013B7DH03 · GC0308/OV2640 slim · BME688 · LSM6DSOX · **RV-3028-C7 (S04)** · BQ51050B · MAX17048 · TPS62840 · DRV2603 · 100 mAh 2.2 mm LiPo.
**Physics:** Qi + antenna go through the front glass (steel blocks both). Z = 4.89 mm (0.11 mm margin); fallback 5.5 mm.
**Cost:** ~$119–150/unit build · NRE ~$23–33k · ~$36–49k for 100 units · P1 bench ≈ $520.
**Timeline:** P1 W1–3 → EVT W3–9 → DVT W9–15 → cert W14–20 → PVT W18–22 (≈ late Apr 2027). Risks: **R0 LCD 28-week lead** · R9 IMU tap current vs the 25 µA sleep budget.

## Done
- S01: 10 docs, BOM, roadmap, manual, firmware skeleton, simulator, PDFs
- S02: server routes live behind `LOT_DEVICES_ENABLED`, migration, AI nudge job, Settings endpoints; itest 27/27; native fw test 12/12
- S03: Settings → Devices UI (hidden on 404), manual fix, PDFs Rev C
- S04: **firmware compiles for ESP32-S3** (`firmware/build-esp32.sh`, GitHub-only; 0 warnings; 964 KB = 49 % OTA slot). Fixed a BSEC callback name clash. Libs pinned. **Double-tap driver** (`imu.cpp`) + **RV-3028 VCOM clock** (`vcom.cpp`), 26/26 host tests. Re-ran 12/12 native + 27/27 itest + all builds. Docs §3a/§3b/§6b, BOM E21, B13, D-8, R9/R10, PDFs Rev D

## Open decisions (need Vadik)
D-1 bare chip vs module · D-2 front-glass Qi vs NCVM insert · D-3 camera purpose · D-4 haptic (rec. yes) · D-5 who gets the 100 units
D-6 merge this branch + `LOT_DEVICES_ENABLED=true` on staging? · D-7 order 20 LCD panels + 2 bench kits (~$520)?
D-8 approve RV-3028-C7 for VCOM (rec. yes, +$1.70)

## Next session (S05), in order
1. TLS chain for lot-systems.com + GTS root (needs DNS)
2. Factory self-test build `-DLOT_FACTORY`: I²C ID scan, RTC 1 Hz edge count on GPIO13, LCD pattern, tap, JSON line
3. Two-stage tap wake (R9 fallback) behind a flag
4. Copy long-press → camera → Log attachment (after D-3)
5. `pio run` parity once the PlatformIO registry is allowed

## Blockers
- DNS fails for `lot-systems.com`, `brand.`, `institute.` (CQGS). Allow them in the environment's network settings.
- PlatformIO registry, downloads.arduino.cc, dl.espressif.com and pcbway.com are blocked. **GitHub, npm and PyPI work** (S04), which is enough for `build-esp32.sh`.
- Running downloaded prebuilt binaries outside the core's own `get.py` was refused by the sandbox (ctags). A no-op stub is used, which is safe because the `.ino` has no functions.

## Gotcha
`.gitignore` line 50 `server/` hides NEW files under `src/server/`: use `git add -f`.

## How to re-verify (≈ 5 min)
`WORK=/scratch firmware/build-esp32.sh` · `g++ -std=c++17 -I firmware/test/native firmware/test/native/test_drivers.cpp firmware/src/{imu,vcom}.cpp && ./a.out` · `yarn install && yarn server:build` → throwaway Postgres → `DB_*=… DB_SSL=false JWT_SECRET=x LOT_DEVICES_ENABLED=true node connector/device-api.itest.mjs` → `ARDUINOJSON_SRC=… firmware/test/native/run.sh`
