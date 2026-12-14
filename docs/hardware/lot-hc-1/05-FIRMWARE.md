---
title: "LOT HC-1 — Firmware Specification"
subtitle: "LOT Hardware Computer · Doc 05 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 05 · FIRMWARE SPECIFICATION

```
DOCUMENT   HC1-05 / FW            REV   A
TOOLCHAIN  ESP-IDF v5.x (C), FreeRTOS; ESP-DL for on-device vision tags
SOURCE     docs/hardware/lot-hc-1/firmware/  (skeleton, session 1)
```

## 01 · Principles

1. **Sleep is the default state.** Every code path ends in deep sleep.
2. **The server thinks; the device shows.** No AI text generation on device.
3. **Every press leaves a mark.** A COPY press is queued in RTC memory
   until the server acknowledges it — it is never lost to a bad Wi-Fi moment.
4. **Camera off unless asked.** Power-gated; no image leaves the device
   unless the owner enabled `camera.upload` on the site.

## 02 · State machine

```
            ┌──────────── timer (15 min) ─────────────┐
            v                                          │
  [DEEP SLEEP] ──btn──> [WAKE_BTN] ──> [COPY_SEND] ──> │
       ^  ^  └──imu──> [WAKE_TAP] ──> [SHOW_LAST] ───> │
       │  └───────────────────────────────────────────┘
       │        [WAKE_TIMER] ─> [SENSE] ─> [FETCH] ─> [SHOW] ─> buzz? ─┘
       │
  first boot / long-press 8 s ──> [PROVISION] (BLE, paired via site)
```

## 03 · Wake cycle (timer)

1. Read BME688 (forced mode) + fuel gauge.
2. Connect Wi-Fi with cached BSSID/channel (fast-connect ≤ 700 ms target).
3. `GET /api/device/notifications?since=<cursor>` with
   `Authorization: Bearer <device_token>`, `Accept-Encoding: gzip`.
   Piggy-back telemetry in headers `X-LOT-T`, `X-LOT-RH`, `X-LOT-P`,
   `X-LOT-IAQ`, `X-LOT-BAT` (saves a second request).
4. Flush any queued COPY events (`POST /api/device/copy`).
5. Render newest message; buzz once if `priority >= 1`.
6. Store cursor + message in RTC RAM; Wi-Fi off; sleep until
   `next_poll_s` from the server response (server can slow the device down).

## 04 · COPY button

| Gesture | Action |
|---------|--------|
| Short press | Copy current message + sensor snapshot to Log (`device_copy`) |
| Double press | Copy + camera scene tag (only if enabled) |
| Hold 3 s | Show device status (battery, Wi-Fi, last sync) |
| Hold 8 s | Enter provisioning / re-pair |

Feedback: haptic tick on press; screen shows "Copied." after server ACK, or
"Queued." when offline (LOT style: periods, no symbols).

## 05 · Display

- 160 × 68 1-bit. Font: a 1-bit monospaced bitmap font (Arial-like
  proportions per LOT style guide), 2 lines × 16 chars at 2× scale or
  4 lines × 26 chars at 1×.
- Messages longer than fit are truncated server-side (`text_short`, ≤ 52 chars).
- EXTCOMIN toggled at 1 Hz by the ULP co-processor during sleep.

## 06 · Sensors

- **BME688**: Bosch BSEC2 library, IAQ in ULP mode (every 5 min) or LP mode
  (every 3 s, only when charging). Self-heating offset learned while on charger.
- **BMI270**: any-motion + tap interrupts; orientation used to detect face-down.
- **HM01B0**: QVGA mono; ESP-DL model (≤ 300 kB int8) outputs one of a
  small label set (e.g. `desk`, `outdoors`, `dark`, `person`); only the label
  is sent unless upload is enabled.

## 07 · Provisioning + security

- Pairing: owner opens *Settings → Device* on lot-systems.com, gets a
  6-digit code. The device (in provisioning mode) advertises BLE; the
  owner's phone browser (Web Bluetooth) passes Wi-Fi credentials + code.
  Device exchanges code for a **device token** (`POST /api/device/pair`).
- Token stored in encrypted NVS (flash encryption + secure boot v2 enabled
  in production fuses).
- TLS 1.2+ with the server CA pinned (bundle updated via OTA).
- OTA: `GET /api/device/firmware` returns version + signed image URL;
  dual-partition rollback.

## 08 · Payload compression (requirement 8)

| Direction | Format | Budget |
|-----------|--------|--------|
| Server → device | gzip JSON, ≤ 3 messages, `text_short` ≤ 52 chars | ≤ 512 B on wire |
| Device → server | JSON, numeric telemetry rounded (T 0.1 °C, RH 1 %, P 0.1 hPa) | ≤ 256 B |

## 09 · Source layout

```
firmware/
  main/main.c          state machine + wake cycle
  main/lot_api.c/.h    HTTPS client for /api/device/*
  main/display.c/.h    Memory LCD driver + text layout
  main/sensors.c/.h    BME688 / BMI270 / fuel gauge
  main/button.c/.h     COPY gesture decoder + RTC queue
  main/config.h        pins, endpoints, timing
```
