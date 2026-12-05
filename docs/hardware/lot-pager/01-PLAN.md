---
title: "LOT Pager P1 — Product Plan & Architecture"
subtitle: "Document HW-01 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Product Plan & Architecture

**Codename:** P1 · **Owner:** Vadik, Inventor, COSMO® CIA · **Rev:** A (session HW-01, 2026-12-05) · **Status:** spec draft, ready for EVT planning

## 1. What it is

A 40 × 40 mm square of stainless steel that sits on a desk or in a pocket and acts as a **physical terminal for lot-systems.com**. The site's AI engine decides when to say something small and useful ("Coffee time!", "Rain in 40 min — take the umbrella", "Evening check-in"). The device **buzzes like a pager**, shows the line on a tiny always-on screen, and one **Copy** button sends that line, plus the local weather reading, back to the user's **Log** tab.

One face is mirror-polished stainless steel. The other face holds the screen, camera and button under one piece of cover glass. It charges wirelessly.

## 2. Requirements traceability (brief items 1–19)

| # | Requirement | Where it is handled | Status |
|---|---|---|---|
| 1 | PCBWay | PCB, assembly (PCBA) and CNC stainless body, all quoted at PCBWay — HW-09 | Planned |
| 2 | Pager-like notification from the AI site | Server `device_notification` queue → device poll → vibration motor + screen — HW-06, HW-05 | Spec'd |
| 3 | 2-part stainless body | Part A: polished back shell (316L). Part B: front bezel frame with glass. Joined by 4× M1.2 screws or laser weld — HW-04 | Spec'd |
| 4 | Flat silver square 40 × 40 × 5 mm | Stack-up §5. 5.0 mm is the DVT target; EVT is allowed 6.0 mm | **Risk R2** |
| 5 | Camera | Himax HM0360 low-power VGA sensor (built-in motion detection), on the front face | Spec'd |
| 6 | LOT API connector | New `/api/device/v1/*` routes with Bearer device token. Reuses the existing `Log` model — HW-06 | Spec'd, server work next |
| 7 | PDF manuals | `docs/hardware/lot-pager/pdf/*.pdf`, built by `build-pdfs.sh` | Done (Rev A) |
| 8 | Compress information each session | (a) Wire format: compact JSON, ETag, under 512 B per sync. (b) The device sends sensor *summaries*, not streams. (c) `COMPRESSED-STATE.md` carries a digest from one doc session to the next | Done (Rev A) |
| 9 | Firmware documents | HW-05, plus a reference firmware skeleton in `firmware/` | Rev A |
| 10 | Software to connect with firmware | `tools/lot-device-sim.mjs` (device emulator / provisioning client) — HW-07 | Rev A |
| 11 | Separate documents | One document per discipline (HW-01…HW-10), each with its own PDF | Done |
| 12 | Charger | Qi receiver with integrated Li-ion charger (TI BQ51050B), plus a dock — HW-08 | Spec'd |
| 13 | 100-unit run | Pilot of 100 units with BOM costed at qty 100 — HW-02, HW-09 | Costed |
| 14 | Weather sensor | Bosch BME688 (temperature, humidity, pressure, gas/IAQ), behind a vent with ePTFE membrane | Spec'd |
| 15 | AI-grade off-the-shelf sensors | BME688 + BSEC2 AI gas classification; HM0360 on-sensor motion/ROI; BMA400 tap-to-wake | Spec'd |
| 16 | "Copy" button → Log tab | Short press → `POST /api/device/v1/copy` → `Log{event:'note', metadata.source:'lot-pager'}` | Spec'd |
| 17 | One side polished stainless | Back shell 316L, mirror polish (#8), optional anti-fingerprint coating | Spec'd |
| 18 | Other side: camera + screen + button | Front glass: 1.28" memory LCD, camera aperture, steel button cap over a snap dome | Spec'd |
| 19 | Wireless charger | Qi 5 W receive through the **front glass**. Device charges face-down on the dock | **Risk R1** |

## 3. System architecture

```
 lot-systems.com (Fastify + Postgres)                    LOT Pager P1
 ┌──────────────────────────────────────┐   HTTPS/TLS  ┌───────────────────────────┐
 │ AI engine (ai-engines.ts)            │◄────────────►│ ESP32-S3 (Wi-Fi + BLE)    │
 │  └─ notification composer (new)      │  poll 15 min │  ├─ Memory LCD 128×128    │
 │ device_notifications queue (new)     │  + on wake   │  ├─ ERM vibration (pager) │
 │ /api/device/v1/sync  copy  telemetry │              │  ├─ Copy button (dome)    │
 │ Log model ── Log tab (existing UI)   │              │  ├─ HM0360 camera         │
 └──────────────────────────────────────┘              │  ├─ BME688 weather/IAQ    │
                                                       │  ├─ BMA400 tap-to-wake    │
         Qi dock (5 W) ─── magnetic field ───────────► │  └─ BQ51050B Qi + LiPo    │
                                                       └───────────────────────────┘
```

**Data flow, pager path:** the AI composer on the server writes a row to `device_notifications`. The device wakes on its RTC timer or a tap, then calls `GET /sync` with `If-None-Match`. If new: the motor buzzes 2 × 120 ms, the screen shows the text, and the device acknowledges in its next request.

**Data flow, Copy path:** button press → `POST /copy {nid}` → the server looks up the notification text, attaches device weather, and creates a `Log` row. The row appears on the Log tab with no UI change, because the Log tab already renders `note` events.

## 4. Key component choices (summary — full list in HW-02)

| Function | Part | Why |
|---|---|---|
| MCU + radio | Espressif **ESP32-S3-PICO-1-N8R2** (7 × 7 mm SiP, 8 MB flash, 2 MB PSRAM) | Camera interface, Wi-Fi + BLE, AI vector instructions, all in one tiny package |
| Display | **Sharp LS013B7DH03** 1.28" 128 × 128 Memory LCD | Reflective silver-grey look (on-brand "silver"), always on at µW, about 0.7 mm thick |
| Camera | **Himax HM0360** VGA, AI-class ultra-low-power sensor | On-chip motion detect wakes the MCU; thin module |
| Weather | **Bosch BME688** | T/RH/P + gas. BSEC2 AI classifies air (the "AI-grade" item) |
| Motion | **Bosch BMA400** | 14 µA → tap/pick-up wake |
| Haptic | 8 × 2.0 mm coin ERM (0820) | Real pager buzz |
| Charging | **TI BQ51050B** Qi RX + charger, Würth WE-WPCC Rx coil, ferrite sheet | One chip handles both Qi and battery charging |
| Power | TI **TPS62840** buck (60 nA Iq), **MAX17048** fuel gauge | Long standby; accurate battery % on screen |
| Battery | LiPo 2.0 × 20 × 30 mm, ~70 mAh, with PCM | Fits the 5 mm stack |
| Antenna | Johanson 2450AT18A100 chip antenna under the glass | The steel body is a Faraday cage; RF must exit through the glass |

## 5. Mechanical stack-up (Z axis, target 5.0 mm)

| Layer | Thickness (mm) |
|---|---|
| Cover glass (chemically strengthened aluminosilicate) | 0.55 |
| OCA + Memory LCD | 0.80 |
| Ferrite sheet + Qi coil (behind LCD) | 0.45 |
| PCB, 4-layer 0.6 mm, components on the bottom side only (max 0.6 mm parts) | 0.60 + 0.60 |
| LiPo 202030 | 2.00 |
| Back shell floor (316L, polished) | 0.40 |
| Air gaps and tolerance (battery swell allowance) | 0.20 |
| **Total** | **5.60 → 0.60 over the 5.0 target** |

**Ways to close the gap at DVT (−0.75 total, giving 4.85 mm):** thin the floor under the battery to 0.25 mm (−0.15); use a 0.4 mm PCB (−0.20); recess the coil and ferrite into a PCB cut-out under the LCD (−0.40). The camera module (about 2.3 mm) and ERM (2.0 mm) sit **beside** the battery, inside a PCB cut-out, not stacked on it. **EVT is built at 6.0 mm on purpose** to de-risk electronics first.

## 6. Top risks (detail in HW-03)

- **R1 — Qi through the display stack.** Stainless steel heats up and fails Qi foreign-object detection, so the back cannot charge. The front has the LCD (with metal electrodes) and a PCB ground plane. *Mitigation:* the coil sits directly behind the LCD on ferrite; EVT test matrix (heating < 8 °C rise, Rx ≥ 2 W). *Fallback A:* 20 mm sapphire window in the back. *Fallback B:* magnetic 2-pin pogo dock.
- **R2 — 5.0 mm height.** See §5.
- **R3 — RF through steel.** Antenna under the glass, 3 mm keep-out from the bezel; tune with a VNA at EVT.
- **R4 — Battery life.** About 70 mAh gives about 10 days at a 15-min poll (HW-05 §6). Mitigation: adaptive poll, optional BLE relay through the phone.
- **R5 — Certification cost.** A chip-down radio needs FCC/CE intentional-radiator testing (about $12–20k). Alternative: EVT on a pre-certified module, accepting a larger X/Y.

## 7. Document set

HW-01 Plan · HW-02 BOM & buying list · HW-03 Roadmap & risk analysis · HW-04 Mechanical / stainless body · HW-05 Firmware · HW-06 LOT API connector · HW-07 Companion software · HW-08 Charger · HW-09 Manufacturing (100 units, PCBWay) · HW-10 User manual · COMPRESSED-STATE (session digest)
