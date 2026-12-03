---
title: "LOT Tile — Firmware & Integration Manual"
subtitle: "Draft v0.1 · December 2026 · Engineering"
---

# Scope

This manual covers how to build, flash, provision and debug LOT Tile firmware, and how it
talks to the LOT API connector. It is the canonical engineering companion to documents
04, 05 and 06 in `docs/hardware/`.

# Toolchain

- ESP-IDF v5.3+ (`idf.py`), target `esp32s3`.
- Python 3.11, `esptool` 4.x.
- Node 18+ for the simulator `firmware/sim/tile_sim.mjs`.

# Build & flash

```
idf.py set-target esp32s3
idf.py menuconfig        # LOT Tile → API base URL, poll interval, quiet hours
idf.py build
idf.py -p /dev/ttyACM0 flash monitor     # USB over the pogo pads or the dev-kit USB-C
```

To enter the bootloader on a closed unit, hold **Copy** while placing it on the factory pogo fixture.

# Partition table

| Name | Type | Size |
|------|------|------|
| nvs | data | 24 KB |
| otadata | data | 8 KB |
| ota_0 | app | 1.75 MB |
| ota_1 | app | 1.75 MB |
| nvs_keys | data | 4 KB (flash encryption) |

# Protocol summary

All endpoints are under `https://lot-systems.com/api/device/v1`, with header
`Authorization: Bearer <token>`.

| Call | When |
|------|------|
| `POST /pair {c,hw,fw,mac}` | Once, during provisioning |
| `GET /inbox?since=N` | Every wake. Obey `p` (seconds) for the next sleep |
| `POST /copy {i}` | Copy button. The server writes `Log{event:'device_copy'}` |
| `POST /telemetry {tC,rh,hPa,iaq,bat,rssi}` | Every 30 min |
| `POST /photo` (JPEG ≤ 60 KB) | Long-press |
| `GET /ota` | Daily |

Error handling: on 401, wipe the token and return to pairing. On 429 or 5xx, use exponential
backoff capped at 1 h. Offline: show `Offline.` and keep the last message.

# Power rules

- Every wake must finish in under 3 s of Wi-Fi time. Cache the BSSID and channel; use a static IP if one is configured.
- EXTCOMIN for the memory LCD toggles at 1 Hz from the ULP or LEDC in sleep. **Never leave it static**, because a static EXTCOMIN damages the LCD over time.
- The camera power rail is off except during capture. The privacy LED is on the same rail by design.

# Factory test (per unit)

1. Flash over the pogo pads. 2. Boot log OK. 3. I²C scan finds 0x76, 0x68 and 0x36.
4. LCD checkerboard. 5. Camera frame with mean luminance in range. 6. Copy dome press.
7. Wi-Fi RSSI ≥ −65 dBm at 1 m from the test AP. 8. Charge current ≥ 40 mA on the puck.
9. Write the serial to NVS and print the label.

# Security

Secure Boot v2 and flash encryption (release mode) are enabled on production units only.
Keep the signing keys offline, and never commit them to this repository.
