# LOT Square — Plan, Feasibility Analysis & Roadmap

**Codename:** LS-01 "LOT Square"
**Owner:** Vadik, Inventor · COSMO®
**Status:** Session 1, concept + architecture (no hardware has been built or tested yet)
**Date:** 2026-12-10

---

## 1. Product in one paragraph

LOT Square is a 40 × 40 × 5 mm stainless-steel tile that works like a pager for LOT. The LOT site's AI sends short autonomous notifications ("Coffee time.") to a small always-readable screen, and a haptic tap announces each one. One face is mirror-polished 316L stainless steel. The other face, under glass, holds the screen, a camera and one **Copy** button. Pressing Copy sends the notification on screen, plus a sensor snapshot (weather and air), back to the user's **Log** tab on lot-systems.com. The device charges wirelessly and runs about a week per charge.

## 2. Requirements traceability (your 19 points → where they are solved)

| # | Requirement | Solution | Doc |
|---|---|---|---|
| 1 | PCBWay | PCB + PCBA + FPC coil + CNC 316L enclosure all from PCBWay, so one vendor holds the order | 04, 08 |
| 2 | Pager-like notification from AI site | LOT server queues notifications. The device pre-fetches them and fires them at their scheduled time with a haptic tap | 05, 06 |
| 3 | 2-part stainless body | Part A: polished back cup (back + 4 walls). Part B: front steel bezel bonded to glass | 03 |
| 4 | Flat silver square, 4 × 4 cm × 5 mm | 40.0 × 40.0 mm, 5.0 mm target (5.5 mm EVT fallback). See height budget | 03 |
| 5 | Camera | Himax HM0360 ultra-low-power VGA AI sensor | 04 |
| 6 | LOT API connector | New `/api/device/v1/*` device API with per-device tokens and pairing code | 06 |
| 7 | PDF manuals | `manuals/` contains the User, Firmware and Production manuals as PDFs | manuals |
| 8 | Compress info each session | (a) Device payloads ≤ 64 chars per message in a compact JSON envelope. (b) Each work session ends with a ≤ 10-line "capsule" in its report | 06, reports |
| 9 | Firmware documents | `05-FIRMWARE.md` + firmware skeleton in `hardware/lot-square/firmware` | 05 |
| 10 | Software to connect with firmware | Server device API, `lot-square-cli` factory/provisioning tool, site Settings → Devices | 06, 07 |
| 11 | Separate documents | One file per discipline, 01–08 | this folder |
| 12 | Charger | Custom stainless/aluminium dock with a matched TX coil and magnet alignment | 03, 04 |
| 13 | 100-unit run | EVT 5 → DVT 15 → PVT/production 100 | 08 |
| 14 | Weather sensor | Bosch BME688 (temperature, humidity, pressure, gas/IAQ), vented through an ePTFE membrane | 04 |
| 15 | AI-grade off-the-shelf sensors | BME688 (BSEC2 AI gas classification), Bosch BHI260AP (self-learning AI IMU), Himax HM0360 (AI vision) | 04 |
| 16 | Copy button → Log tab | Short press `POST /api/device/v1/copy` creates a Log entry with `event: 'device_copy'` | 06 |
| 17 | One side polished stainless | Part A back is #8 mirror polish, with no holes, screws or logos | 03 |
| 18 | Other side: camera + screen + button | Front glass: display, camera aperture, steel micro-button | 03 |
| 19 | Wireless charger | Perimeter FPC RX coil **under the front glass** (see §3, decision D1) | 03, 04 |

## 3. Feasibility analysis: the three physics conflicts

The 19 requirements are compatible, but three of them push against physics. Each one needs an explicit decision.

### D1. Wireless charging vs. a solid stainless back (CRITICAL)
Inductive (Qi-style) power **does not pass through a solid stainless-steel plate**. Eddy currents heat the plate, and transmitters shut off on Foreign-Object Detection. Because the polished side must stay solid steel, the receive coil has to sit **behind the front glass**.

- **Recommended:** a square perimeter FPC coil (outer ≈ 37 × 37 mm, inner ≈ 29 × 29 mm) with a ferrite sheet, placed under a silver-mirror-printed glass border. The device charges **face-down** on its dock. This also hides the screen at night, which fits a "nightstand mode".
- The RX coil is small. Delivery of ≈ 0.3–1 W is enough, because the battery is only 60–90 mAh. Charging off generic Qi pads is **best-effort only**, so we ship a matched dock.
- Alternatives if D1 is rejected: (a) a steel back with a zirconia/sapphire centre window (breaks requirement 17); (b) magnetic pogo-pin contacts on the edge (not wireless).

### D2. 5.0 mm total height
| Layer (front → back) | mm |
|---|---|
| Cover glass (aluminosilicate, 2.5D) | 0.55 |
| OCA / display module (mono reflective or memory LCD) | 1.00 |
| Main PCB, 4-layer, 0.6 mm | 0.60 |
| Tallest component **in the PCB zone** (chip-down ESP32-S3 QFN, 0.9) | 1.00 |
| Battery zone (side-by-side, not stacked): LiPo 1.6–2.0 | (parallel) |
| Back cup floor, 316L | 0.50 |
| Adhesives / tolerance | 0.35 |
| **Total** | **≈ 4.0–4.6** |

Verdict: **5.0 mm is achievable only if** (1) the MCU is chip-down (ESP32-S3 QFN56 or ESP32-S3-PICO SiP) rather than the 2.4 mm certified module, (2) the battery sits **beside** the electronics rather than under them, and (3) the camera module is ≤ 2.5 mm tall. Using the certified ESP32-S3-MINI-1 module pushes the height to ≈ 5.5–6.0 mm.
→ **Decision D2:** EVT-1 is built at 5.5 mm with the module, to de-risk firmware. DVT goes chip-down at 5.0 mm, which needs its own FCC/CE intentional-radiator certification (≈ $12–25k, see 08).

### D3. Radio inside a steel box
Wi-Fi/BLE escapes only through the front glass. The chip antenna sits under the glass border, on the side opposite the coil feed, with ≥ 3 mm clearance from the steel walls. Expect −6 to −10 dB compared with open air. That is acceptable for a home or office Wi-Fi device; confirm with an EVT range test.

## 4. Architecture overview

```
 lot-systems.com (AI engine)                      LOT Square (ESP32-S3)
 ┌───────────────────────────┐   HTTPS (TLS1.3)   ┌──────────────────────────────┐
 │ contextual-prompts / jobs │ ─ inbox (queued, ─▶│ deep sleep ⇄ RTC alarm       │
 │  → device_notifications   │   time-stamped)    │ haptic tap + display msg     │
 │ /api/device/v1/*          │ ◀─ copy / telemetry│ Copy btn → copy + sensors    │
 │ Log tab ← event device_copy│                   │ BME688 · BHI260AP · HM0360   │
 └───────────────────────────┘                    └──────────────────────────────┘
```

Key idea: **scheduled pre-fetch**. The server schedules most AI notifications ahead of time ("10:00 Coffee time."). The device downloads its queue at each wake (default every 30 min) and fires each item **on time from its RTC**, even if Wi-Fi is down. This gives pager-like timing without the 2–3 mA cost of staying connected.

## 5. Roadmap (sessions → phases)

| Phase | Weeks | Output | Gate |
|---|---|---|---|
| S1 Concept (this session) | 0 | Plan, BOM, docs, API spec, firmware skeleton, PDF manuals | Decisions D1–D3 signed |
| S2 Server connector | 1–2 | Implement `/api/device/v1` + Devices settings + `device_copy` in Log tab, behind a feature flag | Green build, staging test with a simulator |
| S3 Dev-kit prototype | 2–4 | ESP32-S3-DevKitC + BME688 + BHI260AP + HM0360 + 1.28" memory LCD breakout, running real firmware against staging | Notification → tap → Copy → Log round trip |
| EVT (5 units) | 4–10 | First PCBWay PCBA (module version, 5.5 mm) + CNC 316L prototype housings + dock | Battery ≥ 5 days, RF range, charging temperature ≤ 40 °C |
| DVT (15 units) | 10–18 | Chip-down 5.0 mm board, mirror polish, sealed vent, pre-scan EMC | Drop 1 m, IP54, pre-compliance pass |
| Certification | 14–22 | FCC Part 15C/15B, CE RED, UN38.3 battery docs, RoHS | Grants |
| PVT + Production (100) | 20–28 | 100 units + 100 docks, factory test, serial + provisioning | 98 % first-pass yield |

## 6. Risk register (top 8)

| Risk | Impact | Mitigation |
|---|---|---|
| Coil under glass delivers too little power | No wireless charging | Simulate in EVT with 2 coil variants; fall back to a pogo-pin dock |
| 5 mm height blown | Form-factor miss | 5.5 mm EVT; chip-down DVT; custom 1.6 mm cell |
| RF attenuation in steel | Poor connectivity | Antenna under glass, tune matching network at EVT |
| Custom thin LiPo MOQ / lead time | Schedule | Start supplier RFQ in S2; off-the-shelf 2.0 mm cell for EVT |
| Camera privacy perception | Brand trust | Camera only on long-press, visible indicator, frames never stored on device |
| BME688 reading self-heat from the charger | Bad weather data | Skip readings while charging or for 20 min after; firmware compensation |
| Mirror polish scratches during assembly | Cosmetic yield | Peelable PE film from the CNC vendor until final pack-out |
| Certification cost at 100 units | Budget | Keep the module version for the 100-unit run if the 0.5 mm height difference is accepted |

## 7. Decisions needed from you

1. **D1:** Accept face-down wireless charging through the front glass, with a matched dock?
2. **D2:** Accept 5.5 mm for the first 100 units (certified module, no new FCC intentional-radiator cert), or pay for 5.0 mm chip-down?
3. **Display:** Sharp memory LCD (silver-grey, always-on, ~zero power, mono) or tiny OLED (black, brighter, more power). Recommended: **memory LCD**, which matches the silver square.
4. **Camera purpose:** Is it for "capture a moment to the Log" (recommended, long-press only), or for AI scene sensing (always-on, with privacy implications)?
