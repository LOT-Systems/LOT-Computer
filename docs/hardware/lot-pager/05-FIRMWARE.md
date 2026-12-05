---
title: "LOT Pager P1 — Firmware Design"
subtitle: "Document HW-05 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Firmware

**Toolchain:** ESP-IDF v5.x with the Arduino-ESP32 3.x component (PlatformIO). **Language:** C++17. **Reference skeleton:** `docs/hardware/lot-pager/firmware/` (Rev A, *not yet compiled*: this session had no toolchain or network).

## 1. Module map

This is the target layout. Rev A ships `src/main.cpp` (state machine, API client, sync/copy/queue logic) plus `src/config.h`, with HAL stubs. P2 splits it into the modules below.

```
firmware/src/
  main.cpp          state machine, wake handling
  config.h          pins, URLs, timing constants
  lot_api.h/.cpp    HTTPS client for /api/device/v1 (HW-06)
  display.h/.cpp    Sharp Memory LCD driver + 8×16 font, 4×16 text layout
  sensors.h/.cpp    BME688 (BSEC2), BMA400, MAX17048
  haptics.h/.cpp    ERM buzz patterns
  camera.h/.cpp     HM0360 motion-detect + JPEG capture (opt-in)
  provision.h/.cpp  BLE GATT provisioning (Wi-Fi + pair code)
  store.h/.cpp      NVS (token, settings) + RTC queue (offline Copy events)
```

## 2. Pin map (ESP32-S3-PICO-1, EVT draft)

| Signal | GPIO | Notes |
|---|---|---|
| LCD SCLK / MOSI / CS | 12 / 11 / 10 | SPI2, 2 MHz, CS active high (Sharp) |
| LCD EXTCOMIN | 9 | 1 Hz toggle by the **ULP** in deep sleep |
| LCD DISP | 8 | Display enable |
| I²C SDA / SCL | 5 / 6 | BME688 0x76, BMA400 0x14, MAX17048 0x36 |
| BMA400 INT1 | 4 (RTC) | ext1 wake: tap / pick-up |
| COPY button | 3 (RTC) | ext0 wake, active low, internal pull-up |
| ERM gate | 7 | PWM via LEDC |
| CAM DVP D0–D7, PCLK, VSYNC, HREF, XCLK | 13–21, 38–40 | HM0360 |
| CAM power enable | 41 | TPS22916 |
| CAM motion INT | 2 (RTC) | ext1 wake (if camera enabled) |
| Qi CHG status (BQ51050B /CHG) | 1 (RTC) | Shows the charging glyph |
| Debug UART TX/RX, USB D+/D− | 43/44, 19/20 | Tag-Connect TC2030 pads |

GPIO 19/20 conflict between USB and the camera bus. Resolve in the schematic: move DVP lines, or use UART-only debug.

## 3. State machine

```
            ┌──────── timer (pollMin) ───────┐
 BOOT ─► PROVISION? ─► SLEEP ◄───────────────┤
              │          │  ext wake          │
              │          ▼                    │
              │        WAKE ── reason? ───────┤
              │   ┌──────┼──────────┬─────────┘
              │ button  tap/motion  timer
              │   ▼      ▼          ▼
              │  COPY   SHOW       SYNC ─► new? ─► BUZZ+SHOW ─► ACK
              │   │      │          │
              └───┴──────┴──────────┴──► SLEEP  (≤ 3 s awake typical)
```

- **SYNC:** connect to Wi-Fi (stored BSSID + channel for fast connect, about 300 ms), resume the TLS session, `GET /sync` with ETag, flush queued Copy events, post telemetry once an hour.
- **COPY:** if a notification is on screen, `POST /copy {i}`. Otherwise a "mark". The screen shows `COPIED ✓` and a 40 ms tick buzz. If offline, push to the RTC queue and show `QUEUED`.
- **Long press (2 s):** opt-in moment capture. The screen shows `●`, the device captures VGA JPEG and calls `POST /capture`.
- **Hold 5 s:** enter BLE pairing mode (screen `PAIR`, HW-07 §2).
- **Very long press (10 s):** factory reset (wipe NVS, `DELETE /self`).
- **Quiet hours:** buzz suppressed; the screen still updates.

## 4. Screen UI (128 × 128, 1-bit)

```
┌────────────────┐
│LOT        81%▮ │  status row: battery, ⚡ when charging, ● camera
│                │
│ Coffee time!   │  message: up to 4 lines × 16 chars, word-wrapped
│                │
│                │
│21.4° 41% ☁ 09:12│ footer: local weather + time
└────────────────┘
```

Font: monospace 8×16 (on-brand terminal look), with an inverted header bar. Idle screen: time, weather and the last message, dimmed with a checker pattern.

## 5. Haptic patterns

| Pattern | Use |
|---|---|
| `· ·` 2 × 120 ms, 100 ms gap | Normal notification (priority 1) |
| `—  —  —` 3 × 300 ms | Priority 2 |
| `·` 40 ms | Button acknowledgement |
| none | Quiet hours / priority 0 |

## 6. Power budget (70 mAh cell, 85 % usable = 59.5 mAh)

| State | Current | Duty | mAh/day |
|---|---|---|---|
| Deep sleep (S3 RTC + ULP COM toggle, BMA400, BME688 sleep, gauge, Qi leakage) | ~16 µA | 24 h | 0.38 |
| Sync (Wi-Fi + TLS resume + HTTP), 2.0 s at ~100 mA avg | 100 mA | 96 per day | 5.33 |
| BME688 sample (LP mode) | — | 96 per day | 0.10 |
| Buzz 6 per day + 10 Copy presses | — | — | 0.10 |
| **Total** | | | **≈ 5.9 mAh/day → ~10 days** |

Levers: a 30 min poll gives about 19 days. Server-hinted next-poll time (`c.poll`) lets quiet nights stretch to 60 min. Camera motion wake adds about 0.3 mA (−40 % life), so it is off by default.

## 7. OTA and versions

- Dual OTA partitions (`ota_0` / `ota_1`) + rollback. Firmware URL arrives in `sync.c.fw` when an update is available, and the update applies only when charging.
- Version scheme `MAJOR.MINOR.PATCH`, reported in every request header `X-LOT-FW`.
- Secure boot v2 + flash encryption enabled at PVT (eFuses burned on the jig, HW-09).

## 8. Bring-up checklist (P2)

1. LCD hello + EXTCOMIN through the ULP in deep sleep.
2. Button ext0 wake → buzz.
3. BME688 + BSEC2 IAQ reaching accuracy 3 after 24 h.
4. Wi-Fi fast-connect ≤ 600 ms; TLS resume working against lot-systems.com.
5. Full loop against `tools/lot-device-sim.mjs --mock-server` and then the real server.
6. PPK2 capture: sleep ≤ 20 µA, sync ≤ 0.06 mAh.
