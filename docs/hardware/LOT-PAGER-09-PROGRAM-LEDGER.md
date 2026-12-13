<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 09 · Program Ledger (compressed state)

**Doc:** LOT-PAGER-09 · Updated every session. This page applies requirement 8 ("compress the information in each session") to the program itself. Read this page first; the other documents hold the detail.

## 1. State in one screen

| Field | Value |
|---|---|
| Name | **LOT·PAGER** (frozen; see §3) |
| Phase | P0 done. **P2 software half done** (Pulse, rate limit, Copy de-dup). P1 hardware not started: no parts ordered yet. |
| Device | 40 × 40 × 5.0 mm (Rev B) / 6.5 mm (Rev A). 316L frame plus mirror back. Memory LCD 128², GC0308 camera, capacitive Copy pad, BME688, BMI270, ESP32-S3-PICO-1, NFC-WLC. |
| Charger | LOT Puck: NFC-WLC, about 250 mW, **pocket-aligned** (the magnets were dropped in Rev 0.2 because 316L is non-magnetic) |
| Site link | `/api/device/*`: pair, devices, revoke, notify, pulse, inbox, copy, telemetry. Copy writes `device_copy`, which shows as **COPY:** in the Log tab. |
| Cost (est.) | About $144 per set recurring at 100 units. About $37k–51k program total, including certification. |
| Critical path | Parts order → dev-kit soak → EVT CNC at PCBWay (about 3 weeks lead time) → certification (8 weeks) |
| Blockers | (1) No parts ordered. (2) Vadik decisions D1–D4. (3) The routine branches are never merged, so the work restarts from master every day (§3). |

## 2. Session log (one line each)

| Date | Session | Delta |
|---|---|---|
| 2026-12-12 | S1 | Plan, BOM, docs 00–06 and PDFs; `/api/device` connector; Log tab COPY/PAGER entries; firmware skeleton; bridge CLI |
| 2026-12-13 | S2 | Continued S1 instead of restarting it. Added **Pager Pulse** (autonomous "Coffee time!" and air alerts, no scheduler), per-device rate limit (429), Copy de-dup (60 s), `PUT /pulse`. Firmware: word-wrap layout plus a host unit test, Arduino-core-2.x LEDC fix (S1 code would not compile), opt-in camera driver and pin map. New docs 07 Charger, 08 Sensors & Camera, 09 Ledger. Charger magnet error corrected. |

## 3. Continuity rule (why this ledger exists)

Between 2026-11-30 and 2026-12-12 this routine produced **eight separate hardware programs** under seven names (LOT·01, LOT Pager P1, SQUARE-01, LOT Tile, SQ01, LOT-HW-01 Square, LOT Square LS-01, LOT·PAGER). Each one sits on its own unmerged `claude/brave-lamport-*` branch, and each started again from master. Nothing carried forward.

From S2 onward:

1. Each session **merges the previous session's branch first**, then adds to it. S2 merged `brave-lamport-a6wbkf`.
2. The name **LOT·PAGER**, the folders `docs/hardware/LOT-PAGER-*` and `hardware/lot-pager/`, and the API prefix `/api/device` are frozen.
3. Each session appends one line to §2 and refreshes §1.
4. To stop the drift for good, Vadik should do one of two things: merge the latest LOT·PAGER branch to master, or point the routine at one fixed branch.

## 4. Open decisions for Vadik

| ID | Decision | Default if no answer |
|---|---|---|
| D1 | Camera: corner column, a 0.8 mm boss, or no camera | Corner column; boss only if the module is taller than 3.3 mm |
| D2 | Certification: full FCC/CE (about $12–20k), or an evaluation kit first | Evaluation kit for EVT/DVT; full certification before any sale |
| D3 | Default cadence: Calm (15 min) or Pager (5 min) | Calm |
| D4 | Back plate: blank mirror, or an inside-only etch | Blank mirror |
| D5 | **Merge LOT·PAGER to master**, or pin the routine to a single branch | Keep merging forward session by session |

## 5. Next session (S3) queue

1. Settings → Devices UI: pair code, revoke, Pulse toggle, cadence.
2. A pressure-trend ring buffer and an Open-Meteo fusion line for Pulse.
3. `device_photo` endpoint (opt-in, size-capped, stored in the user's Log).
4. Firmware: BQ25120A battery percentage, charger wake into Live mode, BMI270 double-tap.
5. Order the P1 dev-kit list (BOM §A), which needs a human purchase.
