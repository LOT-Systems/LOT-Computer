<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 05 · Firmware

**Doc:** LOT-PAGER-05 · **Rev:** 0.1 (2026-12-12) · **Code:** `hardware/lot-pager/firmware/` (PlatformIO, Arduino-ESP32)

## 1. Build & flash

```bash
pip install platformio
cd hardware/lot-pager/firmware
pio run -t upload && pio device monitor
```

The toolchain and library versions are pinned in `platformio.ini`.

## 2. Pin map, Rev A (`include/pins.h`)

| Signal | GPIO | Notes |
|---|---|---|
| LCD SCK / MOSI / CS | 12 / 11 / 10 | Sharp memory LCD, SPI, write-only |
| LCD EXTCOMIN / DISP | 9 / 8 | VCOM toggle at 1 Hz, driven by the ULP while asleep |
| I²C SDA / SCL | 4 / 5 | BME688 0x77, BMI270 0x68, BQ25120A 0x6A |
| Copy touch pad | 3 (T3) | Also the deep-sleep wake source |
| Piezo | 21 | LEDC PWM, 4 kHz, two 40 ms taps |
| Charger INT / WLC IRQ | 6 / 7 | Wake on "placed on puck" |
| Camera DVP | XCLK 15 · D0–D2 16/17/18 · D3–D7 38–42 · VSYNC 1 · HREF 2 · PCLK 47 | Driver in `src/camera.cpp`, built only with `-DLOT_CAMERA=1`. Power-gated by a TPS22916. Uses LEDC channel 1; the piezo uses channel 0. |

## 3. Session state machine

```
 ┌──────── deep sleep (≈20 µA total, LCD holds last frame) ◄────────────────┐
 │ wake: timer(pollSeconds) │ Copy touch │ placed on charger                 │
 ▼                                                                           │
 BOOT ─► cold boot? ─yes─► "Hello." + 5 s USB provisioning window            │
   │                                                                         │
   ▼                                                                         │
 token? ─no─► "Pair me at lot-systems.com", 60 s provisioning window         │
   │yes                                                                      │
   ▼                                                                         │
 Wi-Fi up (≤ 8 s) ─fail─────────────────────────────────────────────────────►┤
   │                                                                         │
   ├─ wake = Copy  ─► POST /copy {lastText} ─► screen "LOT  COPIED."          │
   └─ wake = timer ─► GET /inbox?since ─► new id? ─► render + chime           │
   ▼                                                                         │
 every 3rd wake: BME688 forced read ─► POST /telemetry                       │
   ▼                                                                         │
 Wi-Fi off ─► arm touch + timer ─────────────────────────────────────────────┘
```

**Copy semantics:** pressing Copy sends the notification currently shown on screen to the Log tab. A long press (≥ 1.5 s, DVT) is reserved for **camera capture**, and only when the user has enabled the camera on the site.

## 4. Information compression per session (requirement 8)

| Layer | What is kept | Size |
|---|---|---|
| RTC RAM (survives sleep) | `wakeCount`, `lastId[40]`, `lastText[52]`, `sinceIso[32]`, `pollSeconds` | ≈ 130 B |
| NVS flash | ssid, pass, token, api | ≈ 1 KB |
| Over the air | Inbox (≈ 300 B), copy (≈ 120 B), telemetry (≈ 150 B) | < 0.6 KB per session |
| Screen | One 48-char message, LOT header | 2 KB framebuffer |

## 5. Power modes

The server can override them through `pollSeconds`.

| Mode | Poll | Est. use | Est. life, 100 mAh |
|---|---|---|---|
| Calm | 15 min | ≈ 9 mAh/day | ≈ 10 days |
| Pager (default for EVT) | 5 min | ≈ 27 mAh/day | ≈ 3.5 days |
| Live (on charger) | Wi-Fi light sleep, DTIM 3 | ≈ 1.5 mA | n/a (charging) |

Measure on the Nordic PPK2 at P1. The firmware writes `wakeCount` and `rssi` into telemetry to calibrate the model.

## 6. Security

- **EVT:** `setInsecure()` TLS is allowed on dev kits **only**.
- **DVT:**
  - pin the ISRG Root X1 CA bundle,
  - enable flash encryption and Secure Boot v2 (ESP32-S3 eFuses),
  - turn off the NVS provisioning window after pairing, unless the unit is on the puck and Copy is held for 10 s (factory reset).
- The token is never printed. `INFO` reports only `token=set|missing`.

## 7. Backlog (DVT firmware)

1. ULP-RISC-V program toggles the LCD EXTCOMIN at 1 Hz during deep sleep. This is required to avoid DC bias on the memory LCD.
2. BQ25120A driver: battery %, charge state, ship mode.
3. PTX30W: detect WLC and show "Charging." with the battery bar.
4. BSEC2 library: IAQ index and AI gas classes (coffee, fresh air, smoke), as an optional cue for "Coffee time!"
5. BMI270: flip the device face-down to snooze notifications for 1 h; double-tap the steel to dismiss.
6. OTA from `/api/device/firmware` (signed images).
7. Camera: the driver exists (S2). Still to do: wire the long-press (≥ 1.5 s) to it, upload to `/api/device/photo`, and show the visible "CAM" banner.

## 8. Changes in S2 (2026-12-13)

| Change | Why |
|---|---|
| `include/lot_text.h`: a pure word-wrap that lays text out as 6 rows × 10 columns, turns UTF-8 into ASCII (`…` becomes `..`), and marks overflow | In S1, GFX wrapped text mid-word, and its comment claimed "3 × 16" at size 2, which is wrong: size-2 cells are 12 × 16 px, so 10 columns. The server's "…" would have rendered as garbage in the ASCII font. |
| `test/test_lot_text.cpp`: 11 host checks, **GREEN** | The layout is verified without hardware |
| `chime()` moved to the Arduino-ESP32 **core 2.0.x** LEDC API (`ledcSetup`, `ledcAttachPin`, channel 0) | `platform = espressif32@6.9.0` ships core 2.0.17. The S1 calls (`ledcAttach` and `ledcDetach`) exist only in core 3.x, **so S1 firmware would not compile.** |
| `src/camera.cpp`, `include/camera.h` and the camera pin map | Requirement 5, off by default |

**Note:** a full `pio run` is still unverified, because the PlatformIO registry is blocked in the build environment. The first P1 task is `pio run` on a workstation.
