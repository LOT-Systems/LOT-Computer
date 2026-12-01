# 05 · Firmware: LOT Pager (fw 0.x → 1.0)

## 1. Platform

| Item | Choice |
|---|---|
| SDK | ESP-IDF v5.x (C), FreeRTOS |
| Partitions | `nvs`, `otadata`, `phy`, `ota_0` 1.5 MB, `ota_1` 1.5 MB, `storage` 0.9 MB (see `firmware/partitions.csv`) |
| Security | Secure Boot v2 (RSA-3072), Flash Encryption (release mode), NVS encryption, JTAG disabled in PVT |
| TLS | mbedTLS, TLS 1.3, server pinned to the ISRG Root X1 + X2 CA bundle, session tickets for fast resume |
| Encoding | CBOR (`tinycbor`) on the wire. See 06 §4 |
| Repo path | `docs/hardware/lot-pager/firmware/` (skeleton), moving to `hardware/sq01-fw/` at P1 |

## 2. State machine

```
           ┌────────────── timer (server next_poll_s) ─────────────┐
           │             ┌── button / IMU tap ──┐                  │
 [DEEP_SLEEP] ──wake──▶ [BOOT_FAST] ──▶ [DECIDE] ──▶ [SYNC] ──▶ [RENDER] ──▶ [DEEP_SLEEP]
                                          │                         ▲
                                          ├──▶ [COPY]  ─────────────┤
                                          ├──▶ [CAPTURE] ───────────┤
                                          └──▶ [SCHEDULED_SHOW] ────┘  (no radio: message already cached)
```

- **SCHEDULED_SHOW**: Messages arrive ahead of time with a `display_at` timestamp. The RTC wakes the chip at that
  time, the LCD draws the text, and the chip goes back to sleep. No radio is needed. This is how a "pager" can still last more than a week.
- **SYNC**: Wi-Fi connect (fast-connect with a cached BSSID and channel) → `GET /sync` → store messages in an RTC/NVS ring of 16 →
  send queued `ack`/`log`/`telemetry` → read `next_poll_s` (default 900 s, clamped 120–3600) → sleep.

## 3. Button: the "Copy" contract

| Gesture | Action |
|---|---|
| **Short press** | **COPY**: the current message (id + text) goes into the outbox, the screen shows `Copied ✓`, and a SYNC is forced. The server writes a Log event `device_copy` that appears in the **Log tab on lot-systems.com** |
| Double press | Show the next or previous cached message |
| Long press 2 s | CAPTURE: camera on (tally LED on), one VGA JPEG, upload to `/capture` → Log `device_capture` |
| Hold 10 s | Re-pair / Wi-Fi provisioning mode (BLE Improv) |
| IMU double-tap | Wake and show the latest message |

Offline: the outbox persists in NVS (up to 32 items) and retries with exponential backoff (30 s → 1 h).

## 4. Display rendering

Sharp memory LCD, 144 × 168, 1-bit. Fonts: one bitmap sans in 3 sizes, generated from the LOT brand font
(licence permitting) with `lv_font_conv`. Layout: a 12 px status bar (battery, Wi-Fi, time), and the message body
auto-sized up to 4 lines and 64 characters. EXTCOMIN toggles at 1 Hz from the RTC (LP core) to prevent DC bias.

## 5. Power budget (85 mAh cell)

| Activity | Current × time | mAh/day |
|---|---|---|
| Deep sleep (SoC + buck + LCD static + sensors idle) | ~12 µA × 24 h | 0.29 |
| Sync (Wi-Fi + TLS resume) | ~120 mA × 1.6 s × 96/day (15 min) | 5.1 |
| Scheduled shows (no radio) | ~20 mA × 0.15 s × 24 | 0.02 |
| BME688 LP mode (every 5 min) | — | 0.25 |
| Copy / capture (5/day) | ~180 mA × 3 s | 0.75 |
| **Total** | | **≈ 6.4 mAh/day → ~13 days** (target ≥ 7) |

## 6. OTA

`GET /fw/latest` returns `{v, url, sha256, sig}`. The device downloads to the inactive slot, checks the signature
and boots it. If the new image does not reach a successful `/sync` within 3 boots, it rolls back.
Updates only run when the battery is above 40 % or the device is on the Dock.

## 7. Factory flow

Jig flashes the bootloader and app → burns eFuses (secure boot key digest, flash encryption) → writes `hw_id` and
the device key into NVS → self-test (I²C, LCD, camera, RF RSSI) → prints a QR label (hw_id) for the box.
