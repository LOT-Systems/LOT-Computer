<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — Session Report · 2026-12-13 (Session 2)

**Run type:** scheduled task (unattended) · **Branch:** `claude/brave-lamport-9nkffo` · **Base:** S1 merged forward from `brave-lamport-a6wbkf` · **Phase:** P0 done, P2 software half done

## 1. Brief

The brief is unchanged: a hardware computer connected to lot-systems.com, covering 19 requirements. This session **continued S1 rather than restarting it**. The routine had produced eight separate hardware programs under seven names in 13 days (see LOT-PAGER-09 §3), so this session froze the program as LOT·PAGER and added a compressed ledger.

## 2. Delivered this session

| Item | Path | Status |
|---|---|---|
| **Pager Pulse**: autonomous notifications ("Coffee time!" 07–10, water, walk, screens-down; air alerts from the BME688), once per slot per day, silent at night | `src/server/utils/pager-pulse.ts`, run inside `/api/device/inbox` | Built; 13/13 tests GREEN |
| Pulse on/off | `PUT /api/device/pulse` | Built |
| Per-device rate limit (20 requests per 5 minutes, `429` + `Retry-After`) | `device-api.ts` `takeDeviceToken()` | Built |
| Copy de-dup (same device, same text, within 60 s, returns `deduped: true`) | `device-api.ts` `/copy` | Built |
| Firmware word-wrap layout (6 × 10, UTF-8 to ASCII, overflow mark) | `firmware/include/lot_text.h` | Built; 11/11 host tests GREEN |
| **Compile fix:** S1 used the core-3.x LEDC API on a core-2.x platform | `firmware/src/main.cpp` `chime()` | Fixed |
| Opt-in camera driver and DVP pin map | `firmware/src/camera.cpp`, `include/camera.h`, `include/pins.h` | Written (`LOT_CAMERA=0` by default) |
| **07 Wireless charger**: a separate document, with the magnet error corrected | `docs/hardware/LOT-PAGER-07-CHARGER.md` | New |
| **08 Sensors, weather and camera**: sensor trust table, camera trust model | `docs/hardware/LOT-PAGER-08-SENSORS-CAMERA.md` | New |
| **09 Program ledger**: compressed program state and continuity rule | `docs/hardware/LOT-PAGER-09-PROGRAM-LEDGER.md` | New |
| Plan Rev 0.2 with roadmap analysis (§7); BOM Rev 0.2 (puck $21.70, set $144); API §6 Pulse; firmware §8 | 01, 02, 03, 04, 05 | Updated |
| PDF manuals, one per document (00–09) | `docs/hardware/pdf/` | Rebuilt |

## 3. Findings (engineering)

1. **Charger alignment would not work.** 316L is austenitic and essentially non-magnetic, so the four puck magnets from S1 would not centre the device. The fix is a felt-lined 40.4 mm square pocket in the puck: no added parts, and it saves $1.30 per unit.
2. **The S1 firmware would not compile.** `ledcAttach()` and `ledcDetach()` exist only in Arduino-ESP32 core 3.x, but `espressif32@6.9.0` ships core 2.0.17. The calls were ported to `ledcSetup()` and `ledcAttachPin()`.
3. **The S1 display layout was wrong.** At GFX size 2, cells are 12 px wide, so the screen holds 10 columns, not 16. GFX also broke words mid-word, and the server's "…" is not in the ASCII font. `lot_text.h` fixes all three problems.
4. **Pulse needs no scheduler.** Generating the line during the device's own poll means no wasted work for users without a device, no extra wakes on the device, and no edits to the 5,600-line `scheduled-jobs.ts`.

## 4. Checks run

| Check | Result |
|---|---|
| `tsc -p tsconfig.server.json --noEmit` | **0 errors** |
| `yarn client:js:build` | **Passes**; the client is unchanged this session |
| Pager Pulse unit tests (`hardware/lot-pager/tools/test_pager_pulse.cjs`) | **13/13 PASS** |
| Firmware host test (`firmware/test/test_lot_text.cpp`, `g++ -Wall -Wextra`) | **11/11 PASS**, no warnings |
| PDF rebuild | 10 PDFs (00–09) |

**Not verified (environment limits):**

- `pio run`: the PlatformIO registry is blocked by the network allow-list.
- The endpoints have not run against a live Postgres.
- BOM prices have not been checked live; PCBWay and the distributor sites are blocked.
- `brand.lot-systems.com`, `/about` and the CQGS page are still unreachable (403 from the proxy).

## 5. Decisions needed from Vadik

- **D1:** camera placement. Choose the corner column, a 0.8 mm boss, or no camera.
- **D2:** certification route. Choose full FCC/CE, or an evaluation kit first.
- **D3:** default notification cadence. Choose Calm (15 min) or Pager (5 min).
- **D4:** back-plate marking. Choose a blank mirror or an inside-only etch.
- **D5 (new):** merge LOT·PAGER to master, or pin this routine to a single branch. Without one of these, each day's run starts again from master.
- **Purchase:** the P1 dev-kit list (BOM §A, about $120 per kit) is now the critical path. No software item blocks the program.

## 6. Next session (S3)

The queue is in LOT-PAGER-09 §5: the Settings → Devices UI, pressure-trend plus Open-Meteo fusion in Pulse, `device_photo`, and firmware battery, charger-wake and double-tap support.
