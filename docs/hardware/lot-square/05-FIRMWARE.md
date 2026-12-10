# LOT Square — Firmware Document (FW 0.1 design)

Skeleton source: [`hardware/lot-square/firmware`](../../../hardware/lot-square/firmware). **Status: design skeleton. It has not been compiled against ESP-IDF or run on hardware.**

## 1. Platform
- ESP-IDF v5.x, C, FreeRTOS. Arduino is not used because deep-sleep control and secure boot need IDF.
- Partition table: `nvs`, `otadata`, `ota_0`, `ota_1`, `factory_cfg` (read-only device identity).
- Security: Secure Boot v2 and Flash Encryption (release mode) on PVT units. Device token stored in encrypted NVS.
- TLS: ESP-TLS with the ISRG Root X1 + X2 bundle, and session-ticket resume to cut wake time.

## 2. Wake model (the "pager" loop)
```
          ┌──────────── deep sleep ◀───────────────────────────────┐
          │ wake sources: RTC timer · Copy button (ext0) ·         │
          │               BHI260AP INT (flip/lift) · charger PG    │
          ▼                                                        │
  why_woke() ──┬─ TIMER_SYNC   → wifi_up → GET inbox → store queue ─┤
               ├─ TIMER_FIRE   → pop due item → LCD + haptic ───────┤
               ├─ BUTTON short → POST copy(current item, sensors) ──┤
               ├─ BUTTON long  → camera capture → POST capture ─────┤
               ├─ BUTTON 2×    → show status (battery, Wi-Fi, time)─┤
               └─ MOTION flip  → refresh LCD (time + last message) ─┘
  next_wake = min(next_sync, next_due_item.fire_at)
```
- **Pre-fetched schedule:** inbox items carry `fire_at`. The device fires each one from its RTC, so notifications stay on time when Wi-Fi drops.
- **Sync interval:** the server sends `next_sync_s` (default 1800 s, 300 s while charging, 7200 s at night per user timezone).
- **Time:** SNTP at each sync. The RTC drifts by under 2 s per hour between syncs.

## 3. Modules
| Module | Responsibility |
|---|---|
| `app_main.c` | Wake-reason dispatch, sleep scheduling |
| `lot_client.c` | HTTPS to `/api/device/v1`, bearer token, retries, envelope parsing |
| `inbox.c` | RTC-RAM ring buffer of ≤ 16 queued messages (id, fire_at, text ≤ 64 B, kind) |
| `display.c` | Sharp memory LCD driver, 8×16 font, 16 columns × 7 lines, word wrap, status line |
| `haptic.c` | DRV2605L. Waveform "pager": 2 × 60 ms taps, 80 ms gap |
| `sensors.c` | BME688 + BSEC2 (IAQ, T, RH, P), BHI260AP virtual sensors (flip, lift, still) |
| `camera.c` | HM0360 QVGA grayscale JPEG via esp32-camera. LED rail is hardware-locked |
| `power.c` | MAX17048 SOC, charge state, low battery at 10 % |
| `provision.c` | First boot: BLE Wi-Fi provisioning (ESP `wifi_provisioning`), then a 6-digit pairing code on the LCD |
| `ota.c` | `esp_https_ota` from the URL in the inbox envelope, signed image, rollback on failed boot |

## 4. Screen grammar (LOT style: plain words, periods, no emoji)
```
┌────────────────┐
│10:00      82%  │  status line (time, battery)
│                │
│Coffee time.    │  message, up to 3 lines
│                │
│                │
│  Copy ▸ Log    │  hint shown for 5 s after arrival
└────────────────┘
```
After Copy: "Copied to Log." for 2 s. If offline, the copy is queued and the screen shows "Saved. Will sync."

## 5. Copy semantics
- **Short press:** copies the message on screen to the Log, with a sensor snapshot `{t, rh, p, iaq}` and the battery level.
- **Long press (≥ 1.5 s):** takes a camera frame (indicator LED on) and posts it to the Log as a capture. Requires the user to opt in from the site (`camera_enabled`).
- Offline queue: up to 8 copies are kept in RTC RAM / NVS and flushed at the next sync.

## 6. Factory & field updates
- Factory: flashed over native USB by `lot-square-cli flash` (see 07), which writes `factory_cfg` (serial, hardware revision).
- Field: the inbox envelope may contain `ota: {version, url, sha256}`. The device updates only when charging and SOC > 30 %.

## 7. Compression
- One envelope per sync. Short keys (`i,f,t,k`), at most 16 items, text ≤ 64 bytes UTF-8 (Latin plus Cyrillic glyphs in the font).
- `Accept-Encoding: gzip` on the inbox, and the request sends `If-None-Match` with the last `etag`. An unchanged inbox returns 304, which takes ~0.4 s of Wi-Fi.
