# 05 — LOT Tile: Firmware Architecture

Document LOT-HW-05 · v0.1 · 2026-12-03

## 1. Stack

- **ESP-IDF v5.3+** (C). Arduino is fine for P1, but production uses IDF for Secure Boot,
  flash encryption, OTA rollback and ULP.
- Components: `esp_http_client` + `esp_crt_bundle`, `esp32-camera` (HM01B0 driver), Bosch
  BSEC2 (BME688), Bosch BMI270 API, LVGL-free tiny framebuffer (128×128×1 bit = 2 KB) with
  one bitmap font.

## 2. State machine

```
         ┌──────── timer (p s) / IMU tap ───────┐
         ▼                                      │
 BOOT → PAIRING? ──no token──► SHOW CODE ENTRY → POST /pair → store token (NVS, encrypted)
         │ token
         ▼
       WAKE → Wi-Fi connect (cached BSSID/channel, static-IP option) → GET /inbox
         │        ├─ new message → render to LCD → (LCD holds it)
         │        └─ telemetry due (every 30 min) → POST /telemetry
         ▼
     DEEP SLEEP  (wake sources: RTC timer, COPY GPIO0, BMI270 INT1, charger-attach)
         │
   COPY press ─► WAKE → POST /copy {i} → LCD shows "Copied." for 2 s → back to message
   COPY long-press 1.5 s ─► CAMERA: power on (LED on in hardware) → 1 frame → POST /photo → power off
   COPY hold 10 s ─► Factory reset prompt
```

## 3. Screen language

- Messages render in one large font. Long lines wrap; text over 64 characters is cut with "…".
- System words follow the LOT style: `Copied.` `Offline.` `Charging.` `Low battery.` `Pair: enter code on lot-systems.com`
- Bottom row of 8 px: time (from server `Date` header), battery %, Wi-Fi dot.

## 4. Provisioning

The first boot opens a SoftAP `LOT-Tile-XXXX`, or BLE provisioning (ESP-IDF `wifi_provisioning`).
The companion page (07) sends the Wi-Fi credentials and a pairing code.

## 5. OTA

`GET /ota` daily. The image is A/B partitioned (`ota_0`, `ota_1`) and signed. If the new image
can't reach `/inbox` after boot, the device rolls back automatically.

## 6. Repository layout (skeleton in `firmware/`)

```
firmware/
  README.md
  main/lot_tile_main.c      state machine (skeleton)
  main/lot_api.h            connector endpoints + compact payload structs
  sim/tile_sim.mjs          desktop simulator that speaks the same protocol (for P1-S server tests)
```
