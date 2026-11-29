# LOT·01 — Compressed Session State
_Rewrite at the end of every session. Keep it ≤ 40 lines. Last run: S03 · 2026-11-29 · branch `claude/brave-lamport-qkx6qf` (fast-forwarded from S02 `…-9yyxhx`)_
**Canonical line: S01 `fqxxwb` → S02 `9yyxhx` → S03 `qkx6qf`.** Runs from 11-24 to 11-28 (`ngiz3s`, `gmuksa`, `t0csyi`, `km2dwu`, …) restarted from master and are superseded. Next run: start from this branch.

**Product:** 40×40×5 mm 316L two-part square. A = mirror back (solid). B = bezel + glass: memory LCD, camera, Copy key. Pager buzz (LRA). Qi charging face-down.
**Loop:** AI job → `device_notifications` → device polls `/device-api/v1/inbox` → buzz + show → Copy → `POST /copy` → `Log{event:'note', metadata.source:'lot-01'}` → Log tab.
**Silicon:** ESP32-S3FH4R2 · LS013B7DH03 · GC0308/OV2640 slim · BME688 · LSM6DSOX · BQ51050B · MAX17048 · TPS62840 · DRV2603 · 100 mAh 2.2 mm LiPo.
**Physics:** Qi + antenna go through the front glass (steel blocks both). Z = 4.89 mm (0.11 mm margin); fallback 5.5 mm.
**Cost:** ~$117–148/unit build · NRE ~$23–33k · ~$36–49k for 100 units · P1 bench ≈ $500.
**Timeline:** P1 W1–3 → EVT W3–9 → DVT W9–15 → cert W14–20 → PVT W18–22 (≈ late Apr 2027). **New risk R0: LCD panel 28-week lead.**

## Done
- S01: 10 docs, BOM, roadmap, manual, firmware skeleton, simulator, 5 PDFs
- S02: server routes **live behind `LOT_DEVICES_ENABLED`** (`src/server/routes/device-api.ts`), migration, hourly AI nudge job (`utils/device-nudges.ts`), Settings endpoints (claim/list/revoke/test)
- S02: tests green: tsc + `server:build`; itest 27/27 on Postgres 16; native firmware test 12/12 (real `lot_api.cpp` + ArduinoJson ↔ real routes)
- S02: real ISRG X1/X2 roots in firmware; doc 11 P1 bench order + PCBWay quote text; PDFs Rev B; S01 drafts deleted (superseded)
- S03: **Settings → Devices UI** (`src/client/components/DevicesSettings.tsx`). Hidden on 404, so it is safe to merge before the flag is on. Playwright stub test passes. User manual Wi-Fi/pair steps now match the real flow. PDFs Rev C

## Open decisions (need Vadik)
D-1 bare chip vs module · D-2 front-glass Qi vs NCVM insert · D-3 camera purpose · D-4 haptic (rec. yes) · D-5 who gets the 100 units
D-6 merge this branch + set `LOT_DEVICES_ENABLED=true` on staging? (migration is additive and runs on deploy)
D-7 order 20 LS013B7DH03 panels now (long lead) + 2 bench kits (~$500)?

## Next session (S04), in order
1. ~~Settings → Devices UI~~ ✅ S03
2. Full `pio run -e lot01-p1` (needs `dl.platformio.org` / `registry.platformio.org` allowed) and pin library versions
3. LSM6DSOX double-tap config + EXTCOMIN timer for the LCD in `hw.cpp`
4. Copy long-press → camera photo → Log attachment (after D-3)
5. Verify the lot-systems.com TLS chain and add a GTS root if needed
6. EXTCOMIN during deep sleep: pick ULP-RISC-V 1 Hz toggle vs a TPL5010 nano-timer (BOM +$0.60) → D-8

## Blockers
- `lot-systems.com`, `brand.`, `institute.` (CQGS) still fail DNS here. Allow them in the environment's network settings.
- PlatformIO/Espressif download hosts are blocked, so `main.cpp`/`hw.cpp` are not compiled. In S03 GitHub tarballs and jsDelivr were blocked too, so the native firmware test (12/12 in S02) **was not re-run**. `lot_api.cpp` is unchanged since S02.

## Gotcha
`.gitignore` line 50 `server/` hides NEW files under `src/server/`: use `git add -f`.

## How to re-verify (≈ 2 min)
`yarn install && yarn server:build` → start a throwaway Postgres → `DB_*=… DB_SSL=false JWT_SECRET=x LOT_DEVICES_ENABLED=true node docs/hardware/lot-01/connector/device-api.itest.mjs` → `ARDUINOJSON_SRC=… docs/hardware/lot-01/firmware/test/native/run.sh`
