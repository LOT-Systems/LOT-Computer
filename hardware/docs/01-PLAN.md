<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Product Plan

**Codename:** SQUARE · **Doc:** LOT-HW-01-PLAN · **Rev:** A (2026-12-09) · **Owner:** Vadik, Inventor · COSMO® CIA
**Status:** Concept frozen for EVT design. Three decision gates still open (D-1, D-2, D-3 below).

---

## 1. One-line definition

A silver square, 40 × 40 mm and about 5 mm thick, that sits on a desk or in a pocket. It shows short notifications that lot-systems.com writes for you on its own, like a pager. One button sends what is on the screen back to your **Log** tab.

```
   FRONT (face A)                     BACK (face B)
  ┌──────────────────────┐          ┌──────────────────────┐
  │ ○cam            ◦als │          │                      │
  │  ┌────────────────┐  │          │                      │
  │  │ Coffee time.   │  │          │     mirror-polished  │
  │  │                │  │          │     316L stainless   │
  │  │ 09:41   18°C   │  │          │                      │
  │  └────────────────┘  │          │          LOT         │
  │        [ COPY ]      │          │     (laser-etched)   │
  └──────────────────────┘          └──────────────────────┘
        40 × 40 × 5 mm                  no holes, no seams
```

## 2. How the 19 requirements are covered

| # | Requirement | How it is met | Doc |
|---|---|---|---|
| 1 | PCBWay | One vendor for PCB fab, PCBA, CNC stainless parts, polishing and box build | 08 |
| 2 | Pager-like notification from an AI site | The LOT server writes notifications (AI engine plus schedule) into a per-device inbox. The device wakes, pulls them, buzzes and shows them | 06, 07 |
| 3 | Two-part stainless body | Part A = front frame with side walls (316L, brushed). Part B = back plate (316L, mirror). Joined with 4 × M1.0 screws and a gasket | 04 |
| 4 | Flat silver square, 4 × 4 cm × 5 mm | 40.0 × 40.0 mm footprint. The 5.0 mm height is **tight**, see §5 and gate D-2 | 04 |
| 5 | Camera | Ultra-low-power VGA sensor, Himax HM0360 class, behind the front glass | 02, 05 |
| 6 | LOT API connector | New `/api/device/v1/*` endpoints with a device token. Writes go to the existing `logs` table | 07 |
| 7 | PDF manuals | Every doc is rendered to PDF in `hardware/manuals/` | build script |
| 8 | Compress the information in each session | Each device wake is one *session capsule*: CBOR + deflate, ≈ 70–140 B. Each work session also ends with a compressed state capsule in its report | 06, reports |
| 9 | Firmware documents | Architecture, state machine, power and OTA | 06 |
| 10 | Software to connect with the firmware | `software/lot-bridge` (Node CLI: device simulator, provisioning, capsule decoder) plus a server route draft | 07, software/ |
| 11 | Separate documents | One file per discipline, numbered 01–09 | this folder |
| 12 | Charger | Qi pad, 5 W, off-the-shelf, plus an optional branded puck in phase 2 | 02 |
| 13 | 100-unit run | Pilot run (PVT) at PCBWay | 08 |
| 14 | Weather sensor | Bosch BME688: temperature, humidity, pressure, gas. It reads through a vent with an ePTFE membrane | 05 |
| 15 | AI-grade off-the-shelf sensors | BME688 (BME AI-Studio on-sensor classification) and Bosch BHI260AP (self-learning AI IMU) | 02 |
| 16 | "Copy" button that signals the Log tab | Short press: copy the current notification to the Log as event `device_copy`. Long press: camera snapshot to the Log | 06, 07 |
| 17 | One side polished stainless | Back plate Part B, mirror finish (#8 / Ra ≤ 0.05 µm), nothing breaking the surface | 04 |
| 18 | Other side: camera, screen, button | Front: cover glass with the display window, camera aperture and light-sensor aperture, plus a stainless COPY key | 04 |
| 19 | Wireless charger | Qi receiver (TI BQ51050B) with a coil under the **front glass**. Steel blocks the field, see §5 | 05 |

## 3. System architecture

```
 lot-systems.com (Fastify + Postgres + AI engine)
   │  scheduled job: "autonomous notification" generator  ──► device_inbox
   │  /api/device/v1/inbox   GET   (pull, long-poll ≤25 s)
   │  /api/device/v1/events  POST  (CBOR capsule: copy, photo, sensors)
   │            └──► logs table → Log tab  (event = device_copy | device_photo | device_env)
   ▼ HTTPS / TLS 1.3, Wi-Fi 2.4 GHz
 ┌──────────────── LOT-HW-01 ────────────────┐
 │ ESP32-S3 (PICO-1 SiP, 8 MB flash, 8 MB PSRAM)                          │
 │  ├─ SPI ── Sharp Memory LCD 1.28" 128×128 (always-on, ~µW)             │
 │  ├─ DVP ── HM0360 VGA camera                                           │
 │  ├─ I²C ── BME688 (env) · BHI260AP (AI IMU, wrist/desk/pick-up) ·      │
 │  │         VEML6035 (ambient light) · DRV2605L (haptic) · MAX17048     │
 │  ├─ GPIO ─ COPY key (snap dome), BHI260AP wake interrupt               │
 │  └─ RF ─── chip antenna under the front glass (bezel corner)           │
 │ Power: Qi coil → BQ51050B (Rx + Li-ion charger) → LiPo → TPS62840 3V3  │
 └───────────────────────────────────────────────────────────────────────┘
```

**Why Wi-Fi direct and not BLE through the phone:** the device has to talk to the site on its own ("autonomous"). With a BLE-only design, the iPhone background limits would make delivery depend on the phone app. Wi-Fi costs more power, but the duty-cycled budget below still gives about 9–18 days per charge.

## 4. Interaction model

| Input | Action | Site effect |
|---|---|---|
| Notification arrives | 2 short haptic pulses. Text shows on the memory LCD, which keeps the image with no power | `device_inbox.deliveredAt` set |
| COPY, short press | Copies the current message. The screen shows "Copied." | Log entry `device_copy`, text = message |
| COPY, long press (1.5 s) | Camera captures a 320×240 grayscale JPEG | Log entry `device_photo` with image |
| COPY, double press | Shows the weather (local BME688 reading plus the site forecast) | none, or `device_env` if logging is on |
| Pick-up (BHI260AP gesture) | Refreshes the screen and pulls the inbox early | none |
| Idle | Screen shows the last message, time and room temperature. MCU in deep sleep | Sensor capsule every 30 min (`device_env`, compressed) |

Copy text follows the LOT voice: plain, a period at the end, no emoji ("Copied.", "Coffee time.").

## 5. Feasibility flags (read before ordering)

**F-1 · Steel blocks wireless charging and Wi-Fi.** A closed 316L shell is a Faraday cage. A Qi transmitter would heat the polished back plate and trip foreign-object detection. **Fix:** put the Qi coil and the antenna under the non-metal *front* face (glass). The device charges face-down on a felt-topped pad. The back stays a perfect, unbroken mirror (requirement 17). The front frame is a narrow ring, which needs a 0.3 mm insulated break (slot) so it doesn't form a shorted turn around the coil. → **Gate D-1.**

**F-2 · Five millimetres is the hard limit.** See the stack-up in `04-MECHANICAL.md`. At 5.0 mm, the battery is limited to a 1.6 mm LiPo, about 70 mAh, which gives about 9 days at the default 10-minute poll. At 6.0 mm, a 2.6 mm LiPo (about 140 mAh) gives about 18 days (power budget in `05-ELECTRICAL.md` §3). → **Gate D-2** (recommendation: prototype both in EVT and decide by feel).

**F-3 · Radio certification.** No pre-certified Wi-Fi module fits 40 × 40 × 5 mm, so the PICO-1 SiP needs an intentional-radiator certification: FCC Part 15C and ISED for 100 units in the US, plus CE RED for the EU. Budget: USD 12–20 k and 6–8 weeks. → **Gate D-3** (alternative: ship the 100 units as an "R&D tier evaluation kit" under the FCC pre-authorization marketing rules in 47 CFR §2.803. This must be confirmed by a compliance lawyer before relying on it).

**F-4 · Camera height.** The camera is the tallest optical part (≈2.6–3.0 mm with the lens). It sits in a PCB cutout next to the display, so it doesn't stack with the battery.

## 6. Decision gates

| Gate | Question | Options | Recommendation | Needed by |
|---|---|---|---|---|
| D-1 | Charging face | (a) Qi through the front glass · (b) ceramic window in the back · (c) magnetic pogo puck | **(a)**, because the mirror back stays untouched | before EVT layout |
| D-2 | Thickness | 5.0 mm / 70 mAh vs 6.0 mm / 140 mAh | build both shells in EVT | EVT review |
| D-3 | Certification path | Full FCC/CE vs evaluation-kit route | full FCC if any unit is sold | before PVT |

## 7. Success criteria for the 100-unit run

* ≥ 95 % first-pass yield at end-of-line test (doc 08).
* Notification latency ≤ 10 min by default and ≤ 30 s in "live" mode (while charging).
* COPY → visible in the Log tab in ≤ 5 s (95th percentile) while the device is awake.
* ≥ 7 days battery at the default settings (5.0 mm build).
* Mirror back has no visible defects at 30 cm under D65 light.
