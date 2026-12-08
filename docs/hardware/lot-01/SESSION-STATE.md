# LOT·01 — Compressed Session State
_Rewrite at the end of every session. Keep it ≤ 40 lines. Last run: S05 · 2026-12-08 · branch `claude/brave-lamport-ipynq3` (fast-forwarded from S04 `…-azuobx`)_
**Canonical line: S01 `fqxxwb` → S02 `9yyxhx` → S03 `qkx6qf` → S04 `azuobx` → S05 `ipynq3`.** All other `brave-lamport-*` branches are superseded, including the 7 restarts of Dec 1–7. **Next run: start from this branch. Do NOT start a new Phase 0.**

**Product:** 40×40×5 mm 316L two-part square. A = mirror back (solid). B = bezel + glass: memory LCD, camera, Copy key. Pager buzz (LRA). Qi charging face-down.
**Loop:** AI job → `device_notifications` → device polls `/device-api/v1/inbox` → buzz + show → Copy → `POST /copy` → `Log{event:'note', metadata.source:'lot-01'}` → Log tab.
**Silicon:** ESP32-S3FH4R2 · LS013B7DH03 · GC0308/OV2640 slim · BME688 · LSM6DSOX · RV-3028-C7 · BQ51050B · MAX17048 · TPS62840 · DRV2603 · 100 mAh 2.2 mm LiPo.
**Physics:** Qi + antenna go through the front glass (steel blocks both). Z = 4.89 mm (0.11 mm margin); fallback 5.5 mm.
**Cost:** ~$119–150/unit build · NRE ~$23–33k · ~$36–49k for 100 units · P1 bench ≈ $520.
**Timeline:** P1 W1–3 → EVT W3–9 → DVT W9–15 → cert W14–20 → PVT W18–22 (≈ late Apr 2027, slips 1 wk per wk D-7 is open). Risks: **R0 LCD 28-week lead** · R9 IMU current.

## Done
- S01: 10 docs, BOM, roadmap, manual, firmware skeleton, simulator, PDFs
- S02: server routes behind `LOT_DEVICES_ENABLED`, migration, AI nudge job; itest 27/27; native fw 12/12
- S03: Settings → Devices UI, PDFs Rev C
- S04: firmware compiles for ESP32-S3; double-tap driver; RV-3028 VCOM; 26/26 host tests; PDFs Rev D
- S05: **factory EOL image `-DLOT_FACTORY`** (9 checks → 1 JSON line) · **two-stage tap wake `-DLOT_TAP_TWO_STAGE`** + pocket guard · 3 variants compile, 0 warnings · host tests 49/49 at **gnu++11** (the target's language level; it caught a real bug) · PDFs Rev E · found the routine-drift problem

## Open decisions (need Vadik)
**D-6 merge this branch (ends the restarts)** · **D-7 order 20 LCD panels + 2 bench kits (~$520, critical path)** · D-8 RV-3028 (rec. yes) · D-3 camera purpose · D-1 bare chip vs module · D-2 front-glass Qi vs NCVM · D-4 haptic · D-5 who gets the 100 units

## Next session (S06), in order
1. If D-6 is open: say so first; don't restart
2. P1 bring-up checklist + PPK2 plan (3 fw variants × sleep/poll/Copy)
3. TLS chain for lot-systems.com (needs DNS)
4. EOL at EVT: camera ID (after D-3), haptic current, Wi-Fi RSSI
5. `pio run` parity (needs PlatformIO registry)
**Firmware is ahead of hardware. Don't add features without a board.**

## Blockers
- DNS fails: `lot-systems.com`, `brand.`, `institute.` · Blocked: PlatformIO registry, arduino.cc, dl.espressif.com, pcbway.com. GitHub/npm/PyPI work.

## Gotchas
`.gitignore` `server/` hides NEW files under `src/server/`: use `git add -f`. · Host-compile firmware with `-std=gnu++11`. · `build-esp32.sh` needs `pip install pyserial`.

## How to re-verify (≈ 8 min)
`WORK=/scratch firmware/build-esp32.sh` (+ `EXTRA=-DLOT_FACTORY OUT=…`, `EXTRA=-DLOT_TAP_TWO_STAGE OUT=…`) · `g++ -std=gnu++11 -I firmware/test/native firmware/test/native/test_drivers.cpp firmware/src/{imu,vcom,selftest}.cpp && ./a.out` · `yarn install && yarn server:build` → throwaway Postgres 16 → `DB_*=… DB_SSL=false JWT_SECRET=x LOT_DEVICES_ENABLED=true node connector/device-api.itest.mjs` → `ARDUINOJSON_SRC=… firmware/test/native/run.sh`
