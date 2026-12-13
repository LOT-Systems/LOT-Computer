<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 08 · Sensors, Weather & Camera

**Doc:** LOT-PAGER-08 · **Rev:** 0.2 (2026-12-13) · Covers requirements **5 (camera)**, **14 (weather sensor)** and **15 (AI-grade off-the-shelf sensors)**.

## 1. Sensor set

| Ref | Part | Measures | "AI grade" means | I²C addr | Power |
|---|---|---|---|---|---|
| U2 | Bosch **BME688** | Temperature, humidity, pressure, gas (VOC) | The BSEC 2 library runs a trained gas classifier, the AI-Studio model, on the MCU. It outputs IAQ, CO₂-eq and bVOC-eq. | 0x77 | About 0.9 mA during a 1 s forced measurement, 0.15 µA asleep |
| U3 | Bosch **BMI270** | 6-axis motion | On-chip wrist-gesture, tap and any-motion engines run without waking the MCU | 0x68 | About 30 µA in low-power motion |
| U1 | ESP32-S3 | — | Vector instructions run ESP-DL / TFLite-Micro models such as a person detector on the camera frame | — | — |

All three are catalogue parts with distributor stock and no NDA. They count as "off-the-shelf".

## 2. Weather: what the pager can and cannot measure

| Signal | Trust | Why |
|---|---|---|
| Pressure, hPa | **High** | Barometric pressure is not affected by body heat. A fall of ≥ 3 hPa in 3 h is a classic "weather is turning" signal. |
| Humidity, %RH | Medium | It is biased by the hand and pocket. It is still useful for "dry air" at a desk. |
| Gas, kΩ / IAQ | Medium–High for change | Lower resistance means more VOCs, which is a good "open a window" trigger. The absolute value needs BSEC calibration, which takes about 4 days. |
| Temperature, °C | **Low** | The steel body sits at skin temperature (+1–4 °C). It is **never** shown as room or outdoor temperature. The site uses its existing Open-Meteo weather (`src/server/utils/weather.ts`) for outdoor temperature. |

**How the site uses it (built in this session):** `/api/device/telemetry` stores the latest values on the device record. **Pager Pulse** (`src/server/utils/pager-pulse.ts`) turns them into notifications:

| Condition (local hour 07–23) | Pager line | Frequency |
|---|---|---|
| `gasKOhm < 20` | `Air is heavy. Open a window.` | At most once per 4-hour block |
| `humidity < 30 %` | `Dry air. Drink water.` | At most once per 4-hour block |

**Next step:** a pressure trend (it needs the last 3 h of readings, so the device record will keep a 12-point ring buffer) and fusion with Open-Meteo ("Rain in 1 h. Take a coat.").

## 3. Camera (requirement 5)

**Part:** GC0308-class VGA DVP camera, module height ≤ 3.3 mm, in the 3.7 mm corner column (LOT-PAGER-03 §2). The Rev A dev kit uses OV2640. The camera is power-gated by a TPS22916, so it draws 0 µA when off.

**Firmware:** `hardware/lot-pager/firmware/src/camera.cpp`, built in this session. It captures one QVGA JPEG into PSRAM. It is compiled in only with `-DLOT_CAMERA=1`; the default build has no camera code.

**Trust model.** These rules are design requirements, not options:

1. Off by default, both at build time and per user. The user turns it on at lot-systems.com → Settings → Devices.
2. It captures only on an explicit **long-press of Copy** (≥ 1.5 s). There is no timer capture, no motion capture and no streaming.
3. The screen shows `CAM` for the whole capture, and the piezo gives one long tap.
4. The frame uploads to the user's own Log (event `device_photo`, planned) and is deleted from device RAM right away. There is no background analysis. On-device ML runs only when the user turns on a named feature.
5. Physical privacy: the aperture is behind the glass ink mask, so a sticker or shutter can cover it.

**What it is for (P4+):** "Copy what I see". A long-press photographs a note, a label or a meal, and it lands in the Log next to the notification that prompted it.

## 4. Sensor bring-up checklist (P1 dev kit)

- [ ] BME688 forced-mode read at 0x77, and BSEC 2 IAQ reaching accuracy level 3 within 4 days
- [ ] BMI270 double-tap interrupt wakes the ESP32-S3 from deep sleep
- [ ] OV2640 QVGA JPEG under 20 kB, capture-to-deinit in under 600 ms
- [ ] Telemetry visible in `GET /api/device/devices`
- [ ] Pager Pulse air line fires when a marker pen is opened next to the sensor (VOC test)
