<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — Session Report · 2026-12-12 (Session 1)

**Run type:** scheduled task (unattended) · **Branch:** `claude/brave-lamport-a6wbkf` · **Phase reached:** P0 software spine, complete

## 1. Brief

Build a hardware computer connected to lot-systems.com. Go from plan to buying list, links and roadmap analysis. The brief lists 19 requirements: PCBWay, a two-part stainless body, 40 × 40 × 5 mm, camera, screen, a Copy button that writes to the Log tab, weather and AI sensors, a wireless charger, a 100-unit run, PDF manuals, firmware and connector software, and separate documents.

## 2. Delivered

| Item | Path | Status |
|---|---|---|
| Plan, requirement trace, risk analysis, roadmap | `docs/hardware/LOT-PAGER-01-PLAN-AND-ROADMAP.md` | Done |
| Buying list with links and 100-unit cost model | `docs/hardware/LOT-PAGER-02-BOM.md` | Done (prices are estimates) |
| Mechanical: two-part 316L body, Z stack-up, charger | `docs/hardware/LOT-PAGER-03-MECHANICAL.md` | Done |
| LOT API connector spec | `docs/hardware/LOT-PAGER-04-API-CONNECTOR.md` | Done |
| Firmware document | `docs/hardware/LOT-PAGER-05-FIRMWARE.md` | Done |
| PCBWay and 100-unit manufacturing plus certification | `docs/hardware/LOT-PAGER-06-MANUFACTURING-PCBWAY.md` | Done |
| PDF manuals, one per document | `docs/hardware/pdf/*.pdf` (7 files) | Built |
| **Server connector** `/api/device` (pair, devices, revoke, notify, inbox, copy, telemetry) | `src/server/routes/device-api.ts`, `src/server/server.ts` | Built; `tsc` on the server project is clean |
| **Log tab:** `COPY:` and `PAGER:` entries | `src/server/routes/api.ts`, `src/client/components/Logs.tsx` | Built; client build passes |
| Firmware skeleton (ESP32-S3, memory LCD, BME688, touch Copy, piezo, deep sleep) | `hardware/lot-pager/firmware/` | Written, not yet compiled (PlatformIO is not in this environment) |
| Bridge software (pair, provision, simulate, notify) | `hardware/lot-pager/tools/lot_pager_bridge.py` | Written; `--help` runs |

## 3. Key engineering decisions

1. **Wireless charging uses NFC-WLC, not Qi.** Qi cannot pass through the solid steel back, so the device charges face-down on a felt-topped puck.
2. **Wi-Fi instead of a BLE relay.** The LOT PWA cannot use Web Bluetooth on iOS.
3. **Sharp memory LCD.** It holds the last notification at about 0 µW and fits the monochrome LOT style.
4. **Rev A at 6.5 mm, Rev B at 5.0 mm.** The 5.0 mm stack has zero margin.
5. **The camera goes in a 3.7 mm corner column, off by default**, with an explicit opt-in.
6. **No database migration.** The device registry lives in `user.metadata.devices`, and revocation takes effect immediately.

## 4. Checks run

| Check | Result |
|---|---|
| `tsc -p tsconfig.server.json --noEmit` | 0 errors |
| `yarn client:js:build` | Passes. The remaining warnings were already there before this session. |
| `tsc -p tsconfig.json` (client) | 4 errors, all present before this session in `Logs.tsx` lines 99/103/3795/3862. None come from the new code. |
| `compressForDevice` behaviour | "Coffee time!" passes through unchanged; long text is cut at a word boundary and stays within 48 chars |
| PDF render | 7 PDFs; page 1 of 01 and 02 inspected visually |

**Not verified:**

- The firmware has not been compiled.
- The endpoints have not been exercised against a live database.
- BOM prices and links have not been checked live.
- `brand.lot-systems.com`, `/about` and the CQGS page could not be reached, because the hosts are blocked by the session's network allow-list. The brand style comes from `docs/technical/LOT-STYLE-GUIDE.md`.

## 5. Open decisions for Vadik

1. Do you accept a 0.8 mm camera boss if the corner column fails? The alternative is to drop the camera for a pure 5.0 mm slab.
2. Certification route: full FCC/CE at about $12–20k, or an evaluation-kit batch confirmed by a compliance lab.
3. Default cadence: Calm (15 min, about 10 days of battery) or Pager (5 min, about 3.5 days).
4. Back plate: fully blank mirror, or an inside-only LOT etch.

## 6. Next session (P1 / P2)

- [ ] Order the Phase 1 dev-kit list (BOM §A) and compile the firmware on hardware.
- [ ] Deploy `/api/device` to staging and run `lot_pager_bridge.py simulate --copy` end to end.
- [ ] Settings → Devices UI: pair with a 6-digit code, revoke, choose a cadence.
- [ ] "Pager Pulse" scheduled job: AI writes ≤ 48-char `device_notify` nudges from circadian, self-care and weather signals.
- [ ] Rate limiting and Copy de-duplication on `/api/device/*`.
- [ ] Request PCBWay quotes: CNC 316L frame and back ×10, plus a mirror-polish coupon.

## 7. Program numbers (estimates)

- About **$145 per set** (device plus puck) at 100 units, before certification.
- About **$37k–51k** program total to 100 shipped units, including NRE, EVT/DVT and certification.
- About **24 weeks** from EVT kick-off to units in hand.
