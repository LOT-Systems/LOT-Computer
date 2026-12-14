---
title: "LOT HC-1 — Master Plan"
subtitle: "LOT Hardware Computer · Doc 01 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 01 · MASTER PLAN — LOT HC-1

```
DOCUMENT   HC1-01 / PLAN          REV   A (session 1, 2026-12-14)
OWNER      Vadik · Inventor · COSMO® CIA
CLASS      INTERNAL / BUILD       STYLE TERMINAL GRID
STATUS     DRAFT FOR REVIEW — no money spent, no orders placed
```

## 00 · What it is

LOT HC-1 is a **pager-sized hardware companion to lot-systems.com**. It is a
flat, silver, 40 × 40 mm square. It shows the short autonomous notifications
the LOT site already generates ("Coffee time!", a self-care prompt, a weather
change), measures the room it sits in, and has one button: **COPY**. Pressing
COPY writes the message on screen (plus a sensor snapshot) back into the
owner's **Log** tab on lot-systems.com.

```
   POLISHED SIDE (back)              FUNCTION SIDE (front)
  +--------------------+            +--------------------+
  |                    |            |  o cam      . vent |
  |                    |            |  +--------------+  |
  |     mirror 316L    |            |  | Coffee time! |  |
  |                    |            |  +--------------+  |
  |                    |            |        [COPY]      |
  +--------------------+            +--------------------+
        40 x 40 mm                    glass window + steel bezel
```

## 01 · The 19 requirements, mapped

| #  | Requirement                                   | Where it lands                              | Status |
|----|-----------------------------------------------|---------------------------------------------|--------|
| 1  | PCBWay                                        | PCB + PCBA + CNC steel, Doc 08              | PLANNED |
| 2  | Pager notification from AI-powered site       | `GET /api/device/notifications`, Doc 06     | SPEC'D |
| 3  | 2-part stainless body                         | Back shell + front bezel, Doc 03            | SPEC'D |
| 4  | Flat silver square 40×40×5 mm                 | Z-stack budget, Doc 03 §02                  | **AT RISK** |
| 5  | Camera                                        | Himax HM01B0-class sensor, Doc 04           | SPEC'D |
| 6  | LOT API connector                             | Device token + 4 endpoints, Doc 06          | SPEC'D |
| 7  | PDF manuals                                   | `pdf/` — every doc rendered                 | DONE (draft) |
| 8  | Compress information each session             | `STATE.md` capsule + payload budget         | DONE |
| 9  | Firmware documents                            | Doc 05                                      | DRAFT |
| 10 | Software that talks to firmware               | Doc 06 + `software/device-sim.mjs`          | DRAFT |
| 11 | Separate documents                            | 01…09, one file each                        | DONE |
| 12 | Charger                                       | Qi receiver + BQ51050B, Doc 04              | SPEC'D |
| 13 | 100-unit run                                  | Doc 08 + BOM costing at qty 100             | PLANNED |
| 14 | Weather sensor                                | Bosch BME688 (T/RH/P/gas)                   | SPEC'D |
| 15 | AI-grade off-the-shelf sensors                | BME688 (AI-Studio), HM01B0, BMI270          | SPEC'D |
| 16 | COPY button → Log tab on lot-systems.com      | `POST /api/device/copy` → `Log` event       | SPEC'D |
| 17 | One side polished stainless                   | Back shell, mirror #8 finish                | SPEC'D |
| 18 | Other side: camera + screen + button          | Front bezel + glass window                  | SPEC'D |
| 19 | Wireless charger                              | Qi coil under front glass, Doc 03 §04       | **AT RISK** |

## 02 · Three engineering truths (read before anything else)

1. **Steel blocks radio and wireless power.** A closed stainless box is a
   Faraday cage. Wi-Fi/BLE and Qi both need a *non-metal window*. The
   design therefore puts the glass on the function side and places the
   antenna and the Qi coil behind that glass. The device charges
   **face-down** on the pad; the polished side stays pure.
2. **5.0 mm is the edge of physics for this feature set.** The Z-stack
   (Doc 03) closes at ~4.9 mm only with a sub-2 mm battery, a 0.6 mm PCB,
   a ≤2.3 mm camera module sitting in a PCB cut-out, and 0.3 mm steel
   walls. Fallback is 6.0 mm. Decision gate G1 (Doc 07) forces this call
   after the first mechanical prototype.
3. **The device is a terminal, not a brain.** The AI runs on
   lot-systems.com. The device wakes, fetches one compressed message,
   shows it, sleeps. This is what makes a ~120 mAh battery last about two
   weeks.

## 03 · Architecture

```
 lot-systems.com (AI engines, Memory, Log)
        |  HTTPS / JSON (gzip), device bearer token
        v
 /api/device/*  ---- notifications ----> HC-1 (ESP32-S3)
        ^                                  | Memory LCD 160x68
        |<--- copy / telemetry / snap -----| BME688 · HM01B0 · BMI270
        |                                  | COPY button
   Log tab                                 | Qi RX -> LiPo
```

## 04 · Session plan (this routine)

Each scheduled run advances one block, then pushes a full `.md` report to
`docs/hardware/lot-hc-1/reports/` and refreshes `STATE.md` (the compressed
capsule the next run starts from).

| Session | Block                                                     |
|---------|-----------------------------------------------------------|
| S1 (now)| Plan, BOM, roadmap, all 9 docs, firmware + sim skeletons, PDFs |
| S2      | Server: `device` model + migration + `/api/device/*` routes behind a feature flag, tests |
| S3      | Schematic (KiCad) v0.1, power budget validation, antenna keep-out |
| S4      | Mechanical CAD (STEP) for shells, Z-stack v2, PCBWay CNC quote pack |
| S5      | Firmware: display + button + Wi-Fi provisioning on a dev kit |
| S6      | PCBWay proto order pack (5 units), DFM checklist          |
| S7+     | Bring-up, EVT → DVT → 100-unit PVT (Doc 07)               |

## 05 · Open decisions for Vadik

- **D1** Thickness: accept 6.0 mm fallback if 5.0 mm fails G1? (Recommend yes.)
- **D2** Camera use: on-device only (gesture/scene tag) or upload snapshots
  to Log? (Recommend: on-device only by default, opt-in upload.)
- **D3** Screen: Sharp Memory LCD (silver-grey, sunlight-readable, µW
  power) vs. OLED (black, brighter, 10–50× more power). (Recommend Memory LCD.)
- **D4** Steel grade: 316L (better corrosion, skin contact) vs. 304.
  (Recommend 316L.)
- **D5** Device name for retail/manuals (working name: HC-1).
