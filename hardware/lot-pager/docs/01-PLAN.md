# LOT Pager · SQUARE-01 — Product Plan

**Doc:** HW-01 · **Rev:** 0.1 · **Date:** 2026-12-07 · **Owner:** S-2 Vadik Marmeladov (Inventor, COSMO®)
**Status:** Phase 0 complete — plan, BOM, API connector and firmware skeleton in repo. Hardware not yet built.

---

## 1. What it is

A 40 × 40 mm stainless-steel square, as thin as a coin stack, that sits on a desk or in a pocket and
receives short, calm, AI-written notifications from **lot-systems.com** — *"Coffee time!"*, *"Stand up.
Stretch. Breathe."*, *"Write one line in your Log."*

- **Side A** is a mirror-polished stainless-steel plate. Nothing else. It is the object.
- **Side B** has the screen, a camera and one button. The button is **Copy**: one press writes the
  message on screen into the user's **Log** tab on lot-systems.com.
- It charges wirelessly. A weather sensor inside tells the site what the room feels like.

It is a sibling of the CUBIQ™ haptic cube track (`docs/corporate/LOT-CUBIQ-QUANTUM-CUBE-v0.md`): CUBIQ is
the *body that moves*; SQUARE-01 is the *surface that speaks*.

## 2. Requirements trace (brief → design)

| # | Brief item | Design answer | Doc |
|---|---|---|---|
| 1 | PCBWay | PCB + PCBA + CNC enclosure + polishing all quoted from PCBWay (one vendor, one shipment) | 08 |
| 2 | Pager-like notification from AI site | `GET /device-api/v1/inbox` — site composes an autonomous page (AI engine, rule fallback) | 06 |
| 3 | 2-part stainless body | Part A back cup + Part B front bezel, 316L, CNC | 03 |
| 4 | Flat silver square 40 × 40 × 5 mm | 40 × 40 mm locked. **5.0 mm is the Rev B target; Rev A EVT is 6.0 mm** (see §5) | 03 |
| 5 | Camera | GalaxyCore GC0308 VGA, ESP32-S3 DVP; features in Phase 5 | 04, 09 |
| 6 | LOT API connector | New `/device-api/v1` (Bearer device token) + `/api/devices/*` (site session) — **implemented & tested** | 06 |
| 7 | PDF manuals | `pdf/` — User, Firmware, Assembly & Test, API Connector | manuals/ |
| 8 | Compress information each session | Pages ≤ 64 chars (one screen, one radio burst); README carries a compressed session-state block for the next run | 06, README |
| 9 | Firmware documents | 05-FIRMWARE + Firmware Manual PDF | 05 |
| 10 | Software to connect with firmware | `tools/lot-pager.mjs` — pair, page, provision over USB, full device simulator | 05 |
| 11 | Separate documents | One file per subject, one PDF per manual | — |
| 12 | Charger | LOT Puck: Qi transmitter in a steel/aluminium puck with a 40 mm locating recess | 07 |
| 13 | 100-unit run | Build plan, costing, test jig, yield allowance (110 kits for 100 good) | 08 |
| 14 | Weather sensor | Bosch BME688 (T / RH / P / gas) behind a membrane-vented hole | 04 |
| 15 | AI-grade off-the-shelf sensors | BME688 (Bosch AI-Studio gas classes), BMI270 (on-chip gesture/tap AI), GC0308 (ESP-DL person detect) | 04 |
| 16 | Button = Copy → Log tab | `POST /device-api/v1/copy` → Log event `device_copy`, rendered as **COPY:** in Log tab — **implemented** | 06 |
| 17 | One side polished stainless | Part A, No. 8 mirror finish | 03 |
| 18 | Other side: camera, screen, button | Part B: glass window over 1.28" memory LCD, Ø3 mm camera aperture, steel button cap | 03 |
| 19 | Wireless charger | Qi receiver (TI BQ51050B) behind front glass; LOT Puck or any Qi pad | 07 |

## 3. System architecture

```
 lot-systems.com (Fastify + Postgres)                         SQUARE-01 (ESP32-S3)
 ┌──────────────────────────────────────┐   HTTPS / Wi-Fi   ┌───────────────────────────────┐
 │ /api/devices/pair  (user session)    │                   │ deep sleep ── timer / button  │
 │ /api/devices/page  (manual page)     │                   │      │                        │
 │                                      │  GET  /inbox  ◄───┤  poll every `next` s (600)    │
 │ /device-api/v1  (Bearer lotd_…)      │  POST /ack    ◄───┤  show page · buzz             │
 │   inbox → AI engine → "Coffee time!" │  POST /copy   ◄───┤  [Copy] button                │
 │   copy  → Log(device_copy) → Log tab │  POST /telemetry◄─┤  BME688 · MAX17048 · RSSI     │
 │   telemetry → devices.metadata       │                   │                               │
 └──────────────────────────────────────┘                   └───────────────────────────────┘
```

**Why polling, not push:** a 5 mm steel object has ~80 mAh. Holding a socket open over Wi-Fi costs
~20–30 mA; a 10-minute poll averages well under 1 mA. The server controls the cadence (`next`), so the
site can tighten it when it has something to say. A pager's latency (minutes) is acceptable by design.

## 4. Key decisions (with the alternative we rejected)

| Decision | Chosen | Rejected and why |
|---|---|---|
| Radio / MCU | **ESP32-S3-MINI-1-N4R2** (pre-certified module, Wi-Fi + BLE, camera DVP, vector AI ops) | Bare ESP32-S3 chip: thinner, but needs full FCC intentional-radiator certification (~$10k+) for 100 units |
| Screen | **Sharp LS013B7DH03 memory LCD**, 1.28", 128 × 128, reflective silver-grey, µW static | E-paper 1.54": no partial-refresh speed, thicker stack; OLED: drains battery, burns in |
| Connection | **Direct Wi-Fi to the site** | BLE via phone app: adds an app to build and maintain; pager must work without a phone |
| Charging | **Qi through the front glass** | Qi through polished back: steel blocks/heats in the field. Pogo pins: brief asks for wireless |
| Body metal | **316L stainless** | 304: slightly worse corrosion vs. skin/sweat; titanium: cost |
| Enclosure process | **CNC + hand polish (PCBWay)** for 100 | MIM: tooling only pays above ~2k units |

## 5. The 5 mm question — honest analysis

40 × 40 mm is easy. **5.0 mm total** is the hardest requirement in the brief. Stack-up through the
thickest column (display + battery):

| Layer | Rev A (EVT) mm | Rev B (target) mm |
|---|---|---|
| Front cover glass (chemically strengthened) | 0.55 | 0.40 |
| OCA / adhesive | 0.10 | 0.05 |
| Memory LCD module (verify datasheet) | 1.00 | 0.85 |
| Qi coil + ferrite | 0.60 | 0.45 |
| PCB (4-layer) | 0.80 | 0.60 |
| Components (one side, under display: passives only) | 0.40 | 0.30 |
| LiPo cell (thin pouch, side-by-side with module) | 2.00 | 1.60 |
| Back shell floor (316L) | 0.50 | 0.40 |
| Gaps / tolerance | 0.25 | 0.15 |
| **Total** | **≈ 6.2** | **≈ 4.8** |

Note the ESP32-S3-MINI-1 (2.4 mm) and camera module (≈ 2.5–3.5 mm) are placed **beside** the battery,
not on top of it, under the camera/button strip of the front face. Rev B reaches 5.0 mm only with a
1.6 mm custom cell (~60 mAh) and 0.4 mm glass. **Recommendation:** accept 6.0 mm for EVT, prove RF and
Qi, then make the 5.0 mm cut in DVT with real measurements.

## 6. Battery life budget (Rev A, 80 mAh)

| State | Current | Duty | Avg |
|---|---|---|---|
| Deep sleep (ESP32-S3 + LCD static + sensors idle + gauge) | ≈ 25 µA | ~99.7 % | 25 µA |
| Wake + Wi-Fi + TLS poll | ≈ 90 mA × 2.5 s | every 600 s | 375 µA |
| Telemetry (BME688 gas heater 150 ms) | ≈ 12 mA × 0.2 s | every 30 min | 1.3 µA |
| Page shown + buzz | ≈ 60 mA × 0.5 s | ~8/day | 3 µA |
| **Total** | | | **≈ 0.4 mA → ~8 days** |

Levers: poll at 15 min → ~12 days; Wi-Fi fast-reconnect (saved BSSID/channel) → ~1.2 s per poll → ~16 days.

## 7. Out of scope for v1 (explicit)

Images uploaded from the camera, OTA firmware updates, multiple Wi-Fi networks, BLE setup, and a
pairing UI inside the site (v1 pairs with the CLI) — all scheduled in `09-ROADMAP.md`.
