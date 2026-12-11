<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Firmware Document

| Field | Value |
|---|---|
| Document | HW-05 · Firmware architecture, states, provisioning, OTA, factory test |
| Revision | A · 2026-12-11 · FW 0.1.0 (skeleton) |
| Source | `hardware/firmware/` (PlatformIO, Arduino-ESP32 3.x on ESP-IDF 5) |

## 1. Design rules

1. **Asleep by default.** The device is awake for less than 3 s per cycle. The memory LCD keeps the message on screen with the MCU off.
2. **One wake, one job.** A timer wake does sensors → telemetry → poll. A button wake does Copy only.
3. **The server sets the pace.** Each poll response carries `n`, the seconds until the next poll.
4. **Fail quiet.** On a network error the screen keeps the last message. Only a button press shows an error.
5. **Never ship `setInsecure()`.** TLS uses a pinned root CA. The device token is stored in encrypted NVS.

## 2. State machine

```
            ┌──────────── timer (n s) ────────────┐
            ▼                                      │
  [DEEP SLEEP] ──button──▶ [COPY] ──▶ POST /v1/copy ─┤
      ▲   │                                       │
      │   └──timer──▶ [SENSE] ─▶ POST /v1/telemetry ─▶ GET /v1/pager ─▶ [DRAW?] ┘
      │
      └── hold 10 s ──▶ [PAIRING] (BLE) ──▶ token + Wi-Fi saved ─▶ [SENSE]
```

| Wake source | ESP32-S3 mechanism |
|---|---|
| Timer | `esp_sleep_enable_timer_wakeup(n)` |
| Copy button | `ext0` on RTC GPIO4, active low |
| IMU (flip/face-down) | `ext1` on GPIO15 (v0.2) |
| Qi placed | PG_N falling edge → show "Charging." (v0.2) |

## 3. Provisioning (pairing)

1. Hold Copy for 10 s. The screen shows "Pair. Code 4821".
2. The device advertises BLE GATT service `LOT-P1` (Espressif **WiFiProv** over BLE with security 1 and a proof-of-possession = the 4-digit code).
3. On **lot-systems.com → Settings → Devices** (web page, next session), the user clicks *Pair LOT Pager*.
   The browser calls `POST /api/device/pair`, gets the token, and sends Wi-Fi credentials plus the token
   to the device over Web Bluetooth.
4. The device stores `ssid`, `pass` and `token` in the NVS namespace `lot` (NVS encryption on, flash encryption on in production).
5. Fallback for the pilot: provision over USB-CDC serial from a small web page (Web Serial).

## 4. Sensors

| Sensor | Use | Firmware notes |
|---|---|---|
| BME688 | Weather + air quality | Forced mode once per wake: heater 320 °C / 100 ms. v0.2 moves to Bosch **BSEC2** for IAQ index and BME AI-Studio gas classes (e.g. "coffee", "fresh air"). Temperature offset per unit (MCU self-heating), calibrated at EOL against a reference probe |
| HM0360 | Copy + photo | Powered only on a long press. One frame at QQVGA (160 × 120) mono → JPEG q=40 (≈ 3–6 kB) → upload. v0.1 sends only a reference; the image upload endpoint is on the roadmap |
| BMI270 | Orientation | Face-down means charging or "do not disturb". Double-tap means re-show the last message (v0.2) |
| MAX17048 | Battery % | Sent as `bat` in telemetry. Below 10 % the poll interval doubles |

## 5. Session compression ("compress the information in each session")

A **device session** is one wake cycle. Everything it learns is compressed into one compact record:

| Where | Format | Size |
|---|---|---|
| Uplink telemetry | Short-key JSON `{"tc":21.4,"rh":40,"hpa":1013,"iaq":52,"bat":87,"fw":"0.1.0"}` | ≈ 70–90 B |
| Downlink pager | `{"m":[{"id","t","k","ts"}],"n":900,"now":…}` | ≈ 120–200 B |
| RTC memory (survives sleep) | Last message id, text (≤ 48 chars), last ts, next poll | 100 B |
| Copy | `{"id","t"}` (+ `img` reference) | ≈ 80 B |

v0.3 option: the same keys in **CBOR** (`Content-Type: application/cbor`) cut payloads by about 35 %. The server would accept both.

## 6. OTA updates

- Dual OTA partitions (`ota_0`, `ota_1`) on the 4 MB flash. Images are signed (Secure Boot v2, RSA-3072).
- The pager response gains an `fw` field (`{"v":"0.2.0","url":…,"sha256":…}`). The device updates only when on Qi power **and** battery > 50 %.
- Rollback: `esp_ota_mark_app_valid_cancel_rollback()` runs after the first successful poll.

## 7. Factory / end-of-line (EOL) test firmware

A separate env `[env:lot-p1-factory]` (next session) runs on the pogo-bed jig and prints JSON over UART:

```
{"sn":"LOT-P1-0042","i2c":["0x77","0x68","0x36","0x24"],"lcd":"ok","cam_crc":"ok",
 "rssi":-41,"btn":"ok","piezo":"ok","qi":"ok","vbat":3.91,"t_off":-1.2,"pass":true}
```

The jig script writes the unit serial and the temperature offset to NVS, then flashes production firmware.

## 8. Build status

| Item | Status |
|---|---|
| `src/main.cpp`, `src/config.h`, `platformio.ini` | Written in session 1 (structure, wake logic, API client, LCD, BME688) |
| Compile | See the session report (HW-SR-20261211-01) for the compile result |
| Camera, BLE provisioning, MAX17048, OTA, factory env | Stubs. Roadmap sprints FW-2 to FW-4 |
