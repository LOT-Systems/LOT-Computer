# LOT-01 · 01 · Plan & Roadmap

**Owner:** Vadik, Inventor (COSMO® CIA) · **Doc rev:** A (2026-12-06) · **Status:** Concept → Architecture freeze

## 1. Product definition

| Attribute | Target |
|---|---|
| Form | Flat silver square, **40 × 40 × 5 mm** (stretch target; see risk R1) |
| Body | 2 parts of 316L stainless steel: (a) a monocoque **back/frame** with a mirror-polished outer face, (b) a **front bezel** that retains the cover glass |
| Face A | Mirror-polished stainless (#8 finish), no openings |
| Face B | Cover glass over a 1.28" reflective memory LCD, camera, and one **Copy** button |
| Connectivity | Wi-Fi 2.4 GHz (direct to lot-systems.com) + BLE (pairing/provisioning) |
| Sensors | Weather: temperature, humidity, pressure, gas/VOC (Bosch BME688, AI-trainable). Motion: IMU with on-chip ML (wrist/table/pick-up detection). Ambient light |
| Output | Memory LCD (always-on, ~µW static), haptic tick |
| Power | ~70–100 mAh Li-Po. Wireless charging through Face B onto a LOT dock |
| Software | ESP-IDF firmware, OTA updates, LOT Device API (doc 07), companion pairing page |
| Run | **100 units**, PCB/PCBA by **PCBWay**, CNC steel via PCBWay CNC or a dedicated watch-case shop |

### Core user loop
1. The LOT site's AI engines (Memory / QIE / scheduled jobs) decide to send a nudge, e.g. `Coffee time.`
2. The server queues a `device_notification` for the user's device(s).
3. The device wakes on its poll interval (or right away if a BLE phone relay is connected). It shows the text and gives one haptic tick.
4. The user presses **Copy**. The device POSTs `device_copy` with the notification id, plus an optional camera frame and weather snapshot.
5. The server writes a Log entry. It shows in the user's **Log** tab as "Copied from LOT-01 · Coffee time. · 21°C 44% RH".

## 2. Critical engineering findings (read first)

| ID | Finding | Consequence | Decision |
|---|---|---|---|
| F1 | **Qi and other inductive charging do not pass through stainless steel.** Eddy currents heat the metal and block power transfer. | The coil cannot sit behind the polished face. | Put the receive coil behind the **glass** (Face B). The device charges **face-down** on a soft-top LOT dock. See doc 05. |
| F2 | **Wi-Fi/BLE do not radiate out of a closed steel box.** | The antenna must sit under the glass, away from the steel walls. | Put a chip antenna in the glass "chin" next to the camera, with a ≥3 mm keep-out from the bezel and a π-match tuned in the final housing. |
| F3 | **5.0 mm total height is very tight.** Glass + display + PCB + parts + battery + 0.5 mm back wall ≈ 5.1–5.6 mm. Typical camera modules are 2.5–4 mm tall. | The camera cannot stack over the battery. | Camera goes through a PCB cut-out beside the battery (L-shaped cell). Fallback: **5.8 mm** body. Decision gate at EVT. |
| F4 | **The weather sensor needs air.** A sealed steel case reads the case, not the room. | A gas, humidity or pressure sensor needs a vent. | Add a Ø0.4 mm laser-drilled vent in the bezel edge, sealed with an ePTFE membrane (IP54 target). Apply a self-heating correction in firmware. |
| F5 | **Radio certification.** A chip-down ESP32-S3 is a new intentional radiator. Selling 100 units in the US/EU needs FCC/CE (RED). | Roughly $10–25k and 4–8 weeks. | EVT uses chip-down. Get a lab quote in Phase 1. Alternative: a pre-certified module with a smaller battery. |
| F6 | **Li-Po shipping (UN38.3)** and a custom thin cell have MOQ and lead time. | 6–10 weeks. | Order cell samples in Phase 1. |

## 3. System architecture

```
 ┌──────────── lot-systems.com (Fastify + Postgres) ────────────┐
 │  AI engines → notification composer → device_notifications   │
 │  /api/device/*  (Bearer device token)                        │
 │  Log tab  ← device_copy · device_capture · weather_update    │
 └───────────────▲────────────────────────────┬─────────────────┘
                 │ HTTPS (TLS1.2+, CBOR/JSON) │ poll / long-poll
          ┌──────┴────────────────────────────▼──────┐
          │ LOT-01  ESP32-S3 (Wi-Fi + BLE)           │
          │  memory LCD · camera · Copy button       │
          │  BME688 · BHI260AP/BMI270 · ALS          │
          │  Qi RX + charger · fuel gauge · haptic   │
          └──────────────────────────────────────────┘
                 ▲ BLE (pairing / Wi-Fi provisioning)
          companion page lot-systems.com/device (Web Bluetooth)
```

## 4. Roadmap (phases & gates)

| Phase | Window | Output | Gate |
|---|---|---|---|
| **P0 Architecture** | Dec 2026 (this session) | Docs 01–09, BOM, API spec, simulator, PDFs | Architecture review by Inventor |
| **P1 Proof of concept** | Jan 2027 (3–4 wk) | Dev-kit breadboard (ESP32-S3 + Sharp memory LCD + BME688 + camera); server `/api/device/*` merged behind a feature flag; Copy → Log working end-to-end | Live Copy press visible in the Log tab |
| **P2 EVT** | Feb–Mar 2027 (6–8 wk) | 10 boards (PCBWay 6-layer HDI, assembled), 3D-printed and 2 CNC steel shells, Qi through glass measured, antenna tuned | ≥2 days battery at 10-min poll; RSSI ≥ −70 dBm at 5 m in steel; Qi ≥ 1.5 W |
| **P3 DVT** | Apr–May 2027 (6–8 wk) | 20 units in production-intent steel + glass; firmware 1.0 RC; FCC/CE pre-scan; drop/IP tests; UN38.3 | Pre-scan pass; 1.2 m drop; IP54 |
| **P4 PVT / Production** | Jun–Jul 2027 (6–8 wk) | **100 units** + 100 docks, packaging, PDF manuals printed | Final QA yield ≥ 95% |
| **P5 Field** | Aug 2027 → | OTA channel, analytics, v2 feedback | — |

### Roadmap analysis
- **Critical path:** steel enclosure + cover glass (tooling, polishing, 4–6 wk lead) and the custom thin Li-Po cell (6–10 wk). Start both in P1 in parallel with firmware; don't wait for EVT.
- **Main schedule risk:** RF + Qi inside steel (F1/F2). Make a CNC "RF mule" shell in P1, before the PCB is final.
- **Software is not on the critical path.** The server connector and firmware can mature on dev kits while hardware tooling runs.
- **Cost driver:** mirror polish and CNC of 2 steel parts (≈30–40% of unit cost at qty 100). Quote at least 3 shops (PCBWay CNC, a watch-case shop in Shenzhen/Dongguan, a US Swiss-turning shop).
- **Scope guard:** no speaker, no mic, no GPS, no cellular in v1. Every extra part threatens the 5 mm height.

## 5. Risk register

| ID | Risk | L | I | Mitigation |
|---|---|---|---|---|
| R1 | 5.0 mm height not achievable with camera | H | M | L-shaped cell, camera through PCB cut-out; fallback to 5.8 mm |
| R2 | Antenna detuned by steel | H | H | Early RF mule; tunable π-network; glass chin keep-out |
| R3 | Qi coupling weak through display stack | M | H | Thin FPC coil + ferrite between display and PCB; NFC-WLC fallback |
| R4 | Battery life too short | M | M | Memory LCD; deep sleep 10 µA class; adaptive poll; BLE phone relay |
| R5 | Mirror polish yield / scratches | M | M | Protective film to end customer; finish last; 10% spare shells |
| R6 | Certification cost/time | M | H | Lab quote in P1; module fallback |
| R7 | Privacy: camera on a "pager" | M | H | Camera only on a deliberate long press; LED/screen indicator; frames encrypted in transit and auto-deleted by policy |

## 6. Brief → coverage matrix

| Brief item | Where |
|---|---|
| 1 PCBWay | 04 §5, 09 |
| 2 Pager notification from AI site | 07 §3, 06 §3 |
| 3 2-part stainless body | 03 |
| 4 40×40×5 mm silver square | 03 §1, F3 |
| 5 Camera | 02, 04, 06 |
| 6 LOT API connector | 07 |
| 7 PDF manuals | manuals/ |
| 8 Compress info each session | HW-LEDGER.md + session report §Compressed state |
| 9 Firmware docs | 06 |
| 10 Software to connect with firmware | 08 + /hardware/lot-device-sim |
| 11 Separate documents | this folder (one doc per domain) |
| 12 Charger | 05 (dock) |
| 13 100-unit run | 09 |
| 14 Weather sensor | BME688, 02/04 |
| 15 AI-grade off-the-shelf sensors | BME688 (BME AI-Studio), BHI260AP (self-learning AI) |
| 16 Copy button → Log tab | 07 §4 |
| 17 Polished stainless side | 03 |
| 18 Camera + screen + button side | 03 §3 |
| 19 Wireless charger | 05 |
