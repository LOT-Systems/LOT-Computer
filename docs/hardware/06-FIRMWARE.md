# LOT-01 · 06 · Firmware

**Toolchain:** ESP-IDF v5.x (C), FreeRTOS. Builds use `idf.py`. Repo path (proposed): `hardware/firmware/`.

## 1. Modules

| Module | Responsibility |
|---|---|
| `power` | Deep-sleep scheduler, wake sources (RTC timer, Copy button EXT0, IMU INT, charger PGOOD), adaptive poll interval |
| `net` | Wi-Fi STA (up to 3 stored networks), TLS 1.2+ with session resumption, pinned ISRG Root X1 + backup CA |
| `lotapi` | Device API client (doc 07): `poll`, `ack`, `copy`, `telemetry`, `capture`. CBOR bodies (JSON fallback), retries with jitter |
| `ui` | Memory LCD driver (SPI + EXTCOMIN toggling), 1-bit framebuffer, LOT typeface (monospace bitmap, 2 sizes), screens: Idle clock, Notification, Copied., Charging, Pairing code, Error |
| `notify` | Notification queue (ring of 8 in RTC memory), haptic pattern (one tick = new, two = urgent) |
| `copy` | Button debouncing: short press = Copy; long press 2 s = Capture (camera); 10 s = pairing mode |
| `camera` | Power-gated sensor, QVGA grayscale JPEG (≤ 25 KB), sent only on explicit long press |
| `sense` | BME688 (BSEC2 library, IAQ + AI-Studio classifier), OPT3004, BHI260AP gestures (flip-down = DND) |
| `ble_prov` | BLE GATT provisioning: Wi-Fi credentials + device claim code, used by the companion page |
| `ota` | A/B partitions, signed images (ECDSA P-256 secure boot v2), rollback on failed boot |
| `store` | NVS encrypted: device token, Wi-Fi creds, settings |

## 2. Wake/sleep state machine
```
 ┌──────────┐ timer/IMU/button ┌────────┐ Wi-Fi up ┌──────────┐
 │DEEP SLEEP├─────────────────►│  WAKE  ├─────────►│  SYNC    │ poll → ack → telemetry(batched)
 └────▲─────┘                  └───┬────┘          └────┬─────┘
      │                            │ button             │ new notif
      │                       ┌────▼────┐          ┌────▼─────┐
      └───────────────────────┤  COPY   │◄─────────┤  NOTIFY  │ draw + haptic, stay 8 s awake
          draw final frame    └─────────┘  press   └──────────┘
          (memory LCD holds it with no power)
```

## 3. Notification rendering
- Max **64 chars**, 3 lines × 16 chars in the large font. The server pre-wraps the text (doc 07 `lines[]`).
- Footer: time · battery bar · Wi-Fi dot.
- Style follows the LOT style guide: no emoji, periods over symbols ("Copied." not "Copied ✓"), regular weight.

## 4. Copy flow
1. Short press → the UI shows `Copied.` right away (optimistic).
2. Build the event `{nid, ts, env:{t,rh,p,iaq}, batt}`. It goes in a persistent outbox (up to 32 events) if offline.
3. `POST /api/device/copy` → 201. Then haptic tick and clear the outbox item.
4. On failure, retry on the next wake. The UI shows a small `↑` pending marker.

## 5. Compression & data minimization
- CBOR bodies are ~40–60% smaller than JSON. Telemetry is batched (12 samples → 1 POST/hour) and delta-encoded.
- Camera: on-device grayscale QVGA JPEG at q=60, uploaded only on an explicit long press.

## 6. Security
- Secure boot v2 + flash encryption enabled in production (eFuses burned at the factory test station).
- A per-device token (256-bit) is issued at claim. It is stored encrypted and is revocable from the site.
- No inbound ports. The device only makes outbound HTTPS calls.

## 7. Factory test firmware (`lot01-fct`)
Self-test runs in this order: flash ID, PSRAM, LCD pattern, camera frame CRC, BME688 chip ID + reading range, BHI260AP ID, OPT3004 lux > 0, fuel gauge, Qi PGOOD, haptic current, Wi-Fi RSSI to the station AP, button press. It reports a JSON line over USB-Serial-JTAG to the test PC. See 09 §3.

## 8. Versioning
`LOT-01 fw MAJOR.MINOR.PATCH+build`. It is reported in every request header `X-LOT-FW`. The OTA channel is selected server-side (`stable`/`beta`).
