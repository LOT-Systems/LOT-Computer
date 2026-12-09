<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Firmware

**Doc:** LOT-HW-06-FW · **Rev:** A (2026-12-09) · **Source:** `hardware/firmware/`

## 1. Stack

* **ESP-IDF v5.3 LTS**, in C. No Arduino layer, so power control is fully in our hands.
* Components: `esp_wifi`, `esp_http_client` (TLS 1.3, session tickets), `esp_camera`, `esp_ota_ops`, `nvs_flash`, `ulp` (RISC-V ULP for EXTCOMIN and debounce), and a vendored `tinycbor` plus `miniz` (deflate).
* Bosch libraries: BSEC2 for the BME688 (IAQ and AI-Studio classes) and the BHI260AP firmware blob (gesture: pick-up, flip, double-tap).

## 2. Module layout

```
firmware/
├── CMakeLists.txt
├── sdkconfig.defaults
└── main/
    ├── main.c            boot, wake-cause dispatch, state machine
    ├── lot_config.h      endpoints, timings, pins
    ├── lot_api.c/.h      HTTPS client: inbox pull, capsule post, OTA check
    ├── lot_capsule.c/.h  session capsule: CBOR encode + deflate
    ├── lot_display.c/.h  Memory LCD driver + 8×12 bitmap font, LOT layout
    ├── lot_sensors.c/.h  BME688 / BHI260AP / VEML6035 / MAX17048
    ├── lot_camera.c/.h   HM0360 grayscale capture → JPEG (esp_jpg_encode)
    └── lot_power.c/.h    sleep planner, haptic, charger state
```

## 3. State machine

```
           ┌──────────── wake: timer │ COPY │ pick-up │ Qi-on ────────────┐
           ▼                                                             │
   [BOOT/WAKE] ─► read wake cause ─► sample sensors (BSEC step)          │
           │                                                             │
           ├─ COPY short ─► capsule += {copy, msg_id} ─────────┐         │
           ├─ COPY long  ─► camera → JPEG ─► capsule += photo ─┤         │
           ├─ timer/pickup ───────────────────────────────────┤         │
           ▼                                                   ▼         │
      [NET] Wi-Fi fast connect (stored BSSID+channel, ≤ 600 ms)          │
           ├─ POST /events  (capsule, if not empty)                      │
           ├─ GET  /inbox?since=<cursor>                                 │
           │      └─ new msg? → haptic 2× · render · ACK in next capsule │
           ▼                                                             │
      [SLEEP PLAN] on Qi? → LIVE (stay connected, long-poll)             │
                   else  → deep sleep for poll_interval (default 600 s) ─┘
```

Offline behaviour: if the network fails, the capsule is kept in an NVS ring buffer of 16 entries and sent on the next good wake. A COPY made offline still shows "Copied." and is marked "queued" with a small dot.

## 4. Session compression (requirement 8)

Each wake is one **session**. Everything that happened in it goes into one *session capsule*:

```
capsule := deflate( CBOR {
  v: 1,                       // schema version
  d: <device_id 8 B>,
  s: <session counter u32>,
  t: <unix time u32>,
  b: <battery % u8>,
  e: [ {k:"copy", m:<msg_id>}, {k:"ack", m:<msg_id>}, {k:"photo", ref:<upload id>} ],
  w: [T×100 i16, RH×10 u16, P/10 u16, IAQ u16, class u8],   // env summary
  w30: [min,max,avg] per channel over 30 min                  // folded readings
})
```

* Measured with `lot-bridge simulate`: **67 bytes** for one COPY plus an env reading, against 201 bytes of the same data as compact JSON (≈ 3× smaller). The budget with folded 30-min stats is ≤ 140 bytes (checked by a unit test). Fewer bytes means less airtime and less energy.
* The server decodes the capsule (`software/lot-bridge/src/capsule.js` is the reference decoder) and writes **one** compressed Log line per session when there is user-visible content (copy or photo). Env-only sessions are folded into the hourly `device_env` summary, so the Log tab doesn't fill with sensor noise.

## 5. Display layout (128 × 128, 1-bit)

```
┌────────────────────────────┐
│ LOT                 ▮▮▮▯   │  row 0–12: wordmark, battery
│                            │
│ Coffee time.               │  rows 24–88: message, up to 4 lines × 15 chars,
│                            │  word-wrapped, 8×12 font, ×2 scale if ≤ 12 chars
│                            │
│ 09:41      18°C   41%      │  rows 104–116: time · temp · RH
└────────────────────────────┘
```

Inverse video (white on black) is used for 3 s after a new message and then reverts. "Copied." flashes for 1.2 s.

## 6. Provisioning and security

* Each unit is flashed at the factory with: `device_id` (from the eFuse MAC), a device keypair (Ed25519, private key in flash encrypted with the eFuse key), and the LOT root CA.
* **Pairing:** on first boot the device starts a SoftAP plus a captive page, or BLE provisioning through `lot-bridge pair`. The user enters Wi-Fi details and a 6-digit **pair code** shown at lot-systems.com → Settings → Device. The server binds the `device_id` to the user and returns a revocable `device_token` (opaque, 256-bit).
* Secure Boot v2 and flash encryption are turned on in PVT.
* OTA: an A/B partition scheme. The device checks `/api/device/v1/firmware` once a day while on the charger; images are signed and the device rolls back automatically if it fails to boot.

## 7. Factory test mode

Hold COPY while the Qi field turns on. The device then runs a self-test of the LCD checkerboard, the I²C scan (5 devices expected), a camera frame CRC, a haptic pulse, Wi-Fi RSSI on the test AP, and fuel gauge read-back. The result goes out as a QR code on the LCD for the test jig (see doc 08).
