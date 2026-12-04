# LOT Pager · Firmware Specification

**Document:** HW-05 · Rev A · 2026-12-04
**Stack:** ESP-IDF v5.3+ (C), FreeRTOS, mbedTLS, `esp_https_ota`, NimBLE (pairing only)
**Repo (planned):** `hardware/firmware/` in this repository

## 1. State machine

```
            ┌────────────┐  first boot / reset-hold 10s
            │ UNPAIRED   │──────────────► BLE advertise "LOT-XXXX"
            └─────┬──────┘                 (lot-pager-cli or web-BLE pairs, writes Wi-Fi + device token)
                  ▼
 ┌──────────► DEEP_SLEEP ◄───────────────────────────────┐
 │  wake: RTC timer (5 min) │ BTN │ IMU gesture │ Qi PG  │
 │                ▼                                      │
 │            SYNC: Wi-Fi up → TLS resume → GET /notifications?since=<cursor>
 │                 → POST /telemetry (batched, compressed) → Wi-Fi off
 │                ▼                                      │
 │      new notification? ── yes ─► NOTIFY: LCD draw + haptic "pager" pattern
 │                │                        │
 │                no                 BTN short ─► COPY: POST /log {event:device_copy}
 │                │                        │      LCD "Copied." 2s
 │                │                  BTN long (2s) ─► CAMERA: power on, capture QVGA JPEG,
 │                │                        │      POST /capture, power off
 └────────────────┴────────────────────────┘
```

## 2. Tasks

| Task | Priority | Responsibility |
|---|---|---|
| `app_main` | — | Boot, NVS, wake reason dispatch |
| `net_task` | 5 | Wi-Fi connect (static channel/BSSID cache for fast reconnect), HTTPS client, retry with backoff |
| `ui_task` | 4 | Sharp LCD frame buffer (128×128×1 bit = 2 KB), 8×16 font, word wrap, maximum 4 lines × 16 chars |
| `sense_task` | 3 | BSEC2 library for BME688 (LP mode, 3 s → 300 s ULP), IMU MLC config upload |
| `haptic_task` | 3 | DRV2605L library effect 47 ("buzz 100%") × 2 = pager pattern |
| `cam_task` | 2 | `esp32-camera` driver, QVGA JPEG q=12, about 12 KB |

## 3. Display rules (LOT style)

- Monochrome, system-style mono font, no icons, no emoji. Periods over symbols ("Copied.").
- Layout: line 1 is the time in 60% grey dither, lines 2–4 hold the message, and the bottom row is a small battery bar.
- Messages longer than 64 chars scroll vertically on button double-tap. The **server** is asked to send short messages of at most 64 chars.

## 4. Security

- Each device holds a unique **device token** (256-bit, issued at pairing), stored in NVS encrypted with **flash encryption + secure boot v2**. Both are enabled at the factory in the PVT build.
- TLS 1.3 with the ISRG Root X1 + X2 bundle pinned (lot-systems.com uses Let's Encrypt; confirm at EVT).
- OTA: signed images only, with A/B partitions and rollback on boot failure.

## 5. Power budget (DVT, 100 mAh)

| State | Current | Duty | mAh/day |
|---|---|---|---|
| Deep sleep (MCU + RTC + LCD hold + IMU MLC + BME688 ULP) | ≈ 18 µA | ~99% | 0.43 |
| Sync (Wi-Fi + TLS resume) | ≈ 110 mA avg × 1.8 s | 288×/day (5 min) | 15.8 |
| Notify (haptic + LCD) | 80 mA × 0.4 s | 10×/day | 0.09 |
| Copy (sync + POST) | 110 mA × 1.5 s | 5×/day | 0.23 |
| Camera | 150 mA × 3 s | 1×/day | 0.13 |
| **Total** | | | **≈ 16.7 → ~6 days** |

Adaptive polling: while face-down (charging or DND), or at night according to the user's circadian phase on the site, poll every 15 min. That gives about 9 days.

## 6. Per-session compression (requirement #8)

A *session* is one wake-to-sleep cycle. All data the device collects in a session is packed into a single **CBOR** map and compressed with **heatshrink** (window 8, lookahead 4; about 1.2 KB of RAM, suited to MCUs). The packet goes into one POST:

```
CBOR { v:1, sid:<u32 session counter>, t0:<unix>, bat:<mV>, soc:<%>,
       env:[[dt, T*100, RH*100, P/10, IAQ, gas_class], ...],   // deltas since last sync
       imu:[gesture_ids...], rssi:<dBm> }
→ heatshrink → Content-Type: application/x-lot-cbor-hs
```

About 15 min of buffered readings compresses from about 1.4 KB of JSON-equivalent to about 220 B. The server decodes it and writes **one** `weather_update` log containing a summarized context, not raw samples. This keeps the Log tab clean and the Memory Engine prompt small.

## 7. Factory test firmware

Running `lot-fct` over USB pads does the following:
1. Self-test each I²C device and check its ID.
2. Draw a checkerboard on the LCD.
3. Run the haptic.
4. Capture a camera frame and check its CRC.
5. Report the Wi-Fi RSSI against a golden AP.
6. Measure Qi PG on the fixture.
7. Burn eFuses (secure boot) and print the QR label.

## 8. Build

```
idf.py set-target esp32s3
idf.py -D SDKCONFIG_DEFAULTS="sdkconfig.defaults;sdkconfig.evt" build flash monitor
```
