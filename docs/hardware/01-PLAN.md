# LOT Pager · Product Plan

**Codename:** LOT-P1 "Pager"
**Inventor:** Vadik, COSMO® CIA
**Document:** HW-01 · Rev A · 2026-12-04
**Status:** EVT planning. Nothing is ordered or fabricated yet.

---

## 1. What it is

The LOT Pager is a 40 × 40 × 5 mm square object in stainless steel that pairs with a lot-systems.com account. One side is plain mirror-polished steel. The other side has a small screen, a camera and one button.

The site's AI engine (the Memory Engine and Quantum Intent Engine already running in this repo) sends **autonomous notifications** to the device, for example "Coffee time!". The device shows them on the screen with a short vibration, like a pager. Pressing the button, called **Copy**, sends the current notification back to the user's **Log** tab on lot-systems.com as a new log entry. The device also reports local weather (temperature, humidity, pressure and air quality) so the AI has the user's physical context.

The interaction is meant to stay small:

```
 SITE (AI)  ── notification ──▶  PAGER  ── vibrate + show ──▶  USER
 SITE (Log) ◀── "Copy" event ──  PAGER  ◀── button press ───  USER
 SITE (AI)  ◀── weather/air ──── PAGER  (every 15 min, compressed)
 SITE (Log) ◀── photo (opt.) ─── PAGER  ◀── long-press ─────  USER
```

## 2. Requirement trace (the 19 inputs)

| # | Requirement | Decision | Where |
|---|---|---|---|
| 1 | PCBWay | PCBWay makes the PCB, does assembly (PCBA) and CNC-machines the stainless steel, so one vendor ships the whole kit | HW-08 |
| 2 | Pager-like notification from the AI site | New `/api/device/*` routes. The AI engines queue notifications and the device fetches them over HTTPS. Vibration from an LRA | HW-06, HW-05 |
| 3 | 2-part stainless steel body | 316L CNC shells: a **front frame** and a **back plate**. The joint between them doubles as the RF antenna slot | HW-03 |
| 4 | Flat silver square, 4 × 4 cm × 5 mm | Outline 40.0 × 40.0 mm. **5.0 mm is the DVT target; EVT is built at 6.5 mm** (see §4) | HW-03 |
| 5 | Camera | OmniVision OVM7692 CameraCube (VGA, about 2.5 mm tall) on the DVP interface of the ESP32-S3 | HW-04 |
| 6 | LOT API connector | Device token auth, plus `GET /api/device/notifications`, `POST /api/device/log`, `POST /api/device/telemetry` and `POST /api/device/capture` | HW-06 |
| 7 | Results in PDF manuals | Each HW document is also rendered to PDF in `docs/hardware/pdf/` | pdf/ |
| 8 | Compress the information in each session | The device batches telemetry as CBOR + heatshrink. Each build session ends with a compressed "session digest" block | HW-05 §6, reports/ |
| 9 | Firmware documents | Firmware spec: ESP-IDF v5.x, state machine, OTA, power budget | HW-05 |
| 10 | Software to connect with the firmware | Server routes in this repo, plus `lot-pager-cli`, a USB/BLE provisioning tool | HW-06, HW-07 |
| 11 | Separate documents | One file per subject: HW-01 to HW-10 | README |
| 12 | Charger | The TI BQ51050B combines a Qi receiver and a Li-ion charger in one chip, with a USB-C test pad for the factory | HW-04 |
| 13 | 100-unit run | Pilot of 100 units: 10 EVT, then 90 PVT. Costed in HW-08 | HW-08 |
| 14 | Weather sensor | Bosch BME688: temperature, humidity, pressure and gas (VOC) | HW-04 |
| 15 | AI-grade off-the-shelf sensors | BME688 (trained with BME AI-Studio) and ST LSM6DSV16X IMU (on-chip Machine Learning Core: wrist raise, tap and flip gestures) | HW-04 |
| 16 | "Copy" button signals back to the Log tab | A short press writes a `device_copy` log event, which shows in the Log tab | HW-06 |
| 17 | One side polished stainless | The back plate is 316L with a #8 mirror finish and is otherwise blank, apart from an optional laser-etched serial number | HW-03 |
| 18 | Other side: camera, screen, button | The front frame holds a 0.55 mm glass window over the screen and camera, with the button flush in the frame | HW-03 |
| 19 | Wireless charger | Qi 1.3 receiver. **The device charges face-down through the front glass** (see §4) | HW-03, HW-04 |

## 3. Architecture

```
                ┌──────────────────────────── 40 mm ───────────────────────────┐
  FRONT GLASS   │  [ Sharp Memory LCD 1.28" 128×128 ]   (●) cam   ▢ COPY btn   │
                ├──────────────────────────────────────────────────────────────┤
  PCB 0.6mm     │ ESP32-S3-PICO-1 · BME688 · LSM6DSV16X · DRV2605L · BQ51050B  │
                │ MAX17048 fuel gauge · TPS62840 buck · chip antenna @ seam     │
                ├──────────────────────────────────────────────────────────────┤
  ENERGY        │ LiPo ~1.6mm 100mAh   ·  Qi Rx coil (under display, front)     │
                ├──────────────────────────────────────────────────────────────┤
  BACK PLATE    │            316L stainless · #8 mirror polish                  │
                └──────────────────────────────────────────────────────────────┘
```

Data path: Wi-Fi 2.4 GHz → HTTPS (TLS 1.3, device token) → `lot-systems.com/api/device/*` → Fastify → PostgreSQL `logs` table → Log tab.

BLE is used only for first pairing and for the CLI tool.

## 4. Engineering risks (read before buying)

These come from physics. They need a decision from the inventor, and each one has a recommended answer.

1. **Steel blocks radio.** A closed stainless shell is a Faraday cage, so Wi-Fi and BLE will not get out.
   **Fix:** make the joint between the front frame and the back plate a 0.8 mm insulating seam of black zirconia or PEEK, and place a chip antenna directly behind it. This is the same approach phones use with antenna bands. Keep the seam slot about 30 mm long on one edge.

2. **Qi does not pass through steel.** Eddy currents heat the plate and no power transfers.
   **Fix:** put the Qi coil behind the **front glass**, around or under the display, and charge the device face-down. The polished back stays clean, which supports the design idea.
   **Fallback:** 2 magnetic pogo pins in the seam with a small dock.

3. **5 mm is very tight.** The stack has to fit 0.5 mm back plate + 1.6 mm battery + 0.6 mm PCB + 1.0 mm components + 0.7 mm display + 0.55 mm glass + 0.3 mm adhesives and coil = **5.25 mm**. The camera module is 2.5 mm and must sit in a pocket cut through the PCB.
   **Plan:** build EVT at 6.5 mm (150 mAh battery, easy rework), then thin to 5.0 mm in DVT with a 100 mAh cell and a PCB cut-out for the camera.

4. **The battery is small (about 100 mAh).** The power budget in HW-05 §5 gives about 5 to 7 days per charge with Wi-Fi polling every 5 minutes, plus a light-sleep "pager window". That only works with the **Sharp Memory LCD**, which draws µW to hold an image. An OLED would cut battery life to about 1 day.

5. **Thin steel and the button.** Use a 1.9 mm tactile dome switch (C&K KMR2) under a machined steel key that floats in the frame with 0.05 mm clearance.

6. **Camera privacy.** The camera is off by default. It powers only on a long press of the button, a short light pattern shows on screen, and every photo is uploaded only into the user's own Log. This must be stated in the manual.

## 5. Out of scope for P1

Microphone, speaker, cellular, GPS and on-device LLM.

The AI stays on the site. The device has sensors and shows notifications, nothing more.
