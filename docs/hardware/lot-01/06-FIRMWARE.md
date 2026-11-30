# LOT·01 — Firmware Document

**Target:** ESP32-S3FH4R2 · **Framework:** Arduino-ESP32 3.x on PlatformIO (ESP-IDF 5.x underneath) · **Source:** `firmware/`

## 1. Modules
| File | Role |
|---|---|
| `src/main.cpp` | Boot, wake-cause dispatch, state machine |
| `src/config.h` | Pins, intervals, API host, limits |
| `src/lot_api.{h,cpp}` | HTTPS client for `/device-api/v1` (pair, inbox, ack, copy, telemetry) |
| `src/hw.{h,cpp}` | Sharp memory LCD, BME688 (BSEC2), MAX17048, haptic, charger status |

## 2. State machine
```
           ┌──────────── no token ────────────┐
 BOOT ─────┤                                  ▼
           │                               PAIRING ── shows user_code, polls /pair/poll
           └── token ──► WAKE_DISPATCH          │ ok → store token in NVS
                             │                  ▼
        timer ───────────────┼─► POLL ─ new item? ─► NOTIFY (buzz ×2, draw text) ─► ACK
        Copy key ────────────┼─► COPY  (POST /copy with shown item + env) ─► "✓ Logged"
        Copy long-press 1.5 s┼─► CAPTURE (Phase 2: photo → /copy multipart)
        IMU double-tap ──────┼─► REDRAW (show last message + battery + weather)
        Qi present ──────────┴─► CHARGING (show %, poll every 5 min)
                             ▼
                       DEEP_SLEEP (timer = next_poll_s, ext1 = KEY low, ext0 = IMU_INT1 high)
```

## 3. Power rules
- Wi-Fi up only inside POLL/COPY/TELEMETRY. Target < 1.2 s on-air per poll (static IP cache, TLS session resume).
- LCD keeps its image with no CPU. **EXTCOMIN 1 Hz comes from an RV-3028-C7 RTC's CLKOUT pin** (D-8, S04): see §3b.
- Camera and BME688 heater are behind load switches; both are off in sleep.
- Battery < 10 %: polling drops to hourly and the screen shows "Charge me ◐". Battery < 3 %: hard sleep until Qi is present.

### 3a. Double-tap wake (`src/imu.cpp`, S04)
The LSM6DSOX is set up by register writes. There is no vendor library: one less dependency, and every byte is testable on the host.

| Reg | 208 Hz low-power (default) | 417 Hz HP (ST AN5272 ref.) | Meaning |
|---|---|---|---|
| CTRL6_C 0x15 | 0x10 | 0x00 | XL_HM_MODE: low-power vs high-performance |
| CTRL1_XL 0x10 | 0x50 | 0x60 | ODR, ±2 g |
| TAP_CFG0 0x56 | 0x4F | 0x4F | tap on X/Y/Z, **latched** INT, clear-on-read |
| TAP_CFG1/2, TAP_THS_6D | 0x0C / 0x8C / 0x0C | same | threshold 12 ≈ 0.75 g; interrupts on |
| INT_DUR2 0x5A | 0x4A | 0x7F | gap 615 / 537 ms · quiet 38 / 29 ms · shock 77 / 58 ms |
| WAKE_UP_THS 0x5B | 0x80 | 0x80 | double-tap mode |
| MD1_CFG 0x5E | 0x08 | 0x08 | double-tap → INT1 |

- **Latched INT1 + read TAP_SRC on every boot.** `hw::begin()` reads TAP_SRC *before* anything else, so the wake reason is captured and the line drops. If a latch were left high, ext0 (level-triggered) would wake the chip again at once and drain the battery in a loop. `powerDownPeripherals()` clears the latch again before sleep.
- Full IMU set-up runs only on cold boot. On a deep-sleep wake it checks `WHO_AM_I` only.
- If the IMU is missing or is the wrong part, ext0 wake is **not** armed (so a floating pin can't cause wake storms).
- **P1 bench:** A/B the two profiles through the real glass and steel. Measure sleep current on the PPK2. Tune thresholds with 20 people × 20 taps, and count false wakes in a pocket and a bag over 24 h.

### 3b. LCD VCOM in deep sleep: RV-3028-C7 CLKOUT (`src/vcom.cpp`, D-8)
The LS013B7DH03 must have its common electrode inverted all the time (≈1 Hz), or DC bias builds up in the liquid crystal and the image burns in. The ESP32 is in deep sleep > 99 % of the time, and LEDC does not run there. Options compared:

| Option | Sleep current added | BOM | Firmware | Risk |
|---|---|---|---|---|
| **A. RV-3028-C7 CLKOUT → EXTCOMIN** (chosen) | ≈ 45 nA RTC + 1 Hz edge (≈ 0) | +1 part 3.2×1.5 mm, ≈ $1.5–2 | one-time EEPROM write | factory default CLKOUT is 32.768 kHz: the EOL step **must** run |
| B. ULP-RISC-V toggles GPIO13 every 500 ms | ULP wake ×2/s, ≈ 3–8 µA est. (on top of ~7 µA) | 0 | ULP program, RTC GPIO hold | doubles our sleep budget; ULP bugs = burned panels |
| C. TPL5010 nano-timer | ≈ 35 nA | +1 part, $0.60 | needs a DONE handshake, so it is not a free-running clock | not designed for this |
| D. Serial VCOM bit, wake every 30 s | ≈ +15 µA averaged | 0 | trivial | out of the panel's frequency spec |

**Why A:** near-zero current, no CPU involved, and a real RTC on the board for free (timestamps on offline Copy presses, a clock face later). Wiring: LCD **EXTMODE tied HIGH**, RV-3028 **CLKOUT → LCD EXTCOMIN**, and the same net to **GPIO13 as an input** so the EOL test can count edges (`vcom::edgesLookRight`). `vcom::ensure1Hz()` is idempotent and only writes the RTC EEPROM when the value differs, which saves write cycles. Verify the register map against the Micro Crystal application manual for the revision you buy.

## 4. Storage (NVS)
`token`, `device_id`, `wifi_ssid/pass` (provisioned via BLE in P1 → SoftAP fallback), `last_item_id`, `last_text`, `fw_channel`.

## 5. Wi-Fi provisioning
First boot: BLE provisioning with Espressif's `wifi_prov_mgr` (phone app or LOT web-bluetooth page). If BLE isn't available, the device starts a SoftAP `LOT-01-XXXX` with a captive page.

## 6. OTA
`/telemetry` may return `{ota:{url, sha256, ver}}`. Flash it only on Qi power. Uses an A/B partition scheme with rollback if the new image doesn't reach `POLL OK` within 2 boots. Images are signed (Secure Boot v2 in PVT) and flash encryption is on.

## 6b. Build (S04)
- `firmware/build-esp32.sh` compiles the full firmware for ESP32-S3 using GitHub only (arduino-cli 1.0.4 + arduino-esp32 2.0.17, the same core as PlatformIO `espressif32@6.9.0`). **S04 result: green, 0 warnings under `-Wall`. Image 964,416 B = 49 % of the 1,920 KB OTA slot. RAM: 47 KB static.** Budget: the camera driver (D-3) will add ≈ 150–250 KB, which still fits.
- `firmware/test/native/test_drivers.cpp`: IMU + RTC drivers against a fake I²C register map (26 checks).
- `firmware/test/native/run.sh`: real `lot_api.cpp` + ArduinoJson against the real server routes (12 checks).

## 7. Factory flashing & test
1. Pogo fixture hits the USB D+/D− and EN/BOOT pads.
2. `esptool.py --chip esp32s3 write_flash 0x0 factory.bin`.
3. Self-test firmware checks the LCD pattern, I²C IDs (BME688 0x76/0x77, LSM6DSOX 0x6A, MAX17048 0x36, RV-3028 0x52), **programs RV-3028 CLKOUT = 1 Hz and counts 9–11 edges on GPIO13 in 10 s**, then reads the camera ID, haptic, key, Wi-Fi scan RSSI, and Qi charge current. It prints a JSON line that the fixture logs against the serial number.
4. Production firmware is flashed and the serial is written to eFuse/NVS.

## 8. Build
```
cd docs/hardware/lot-01/firmware
pio run -e lot01            # build
pio run -e lot01 -t upload  # flash devkit (P1: ESP32-S3-DevKitC-1)
pio device monitor
```
For P1, set `LOT_API_BASE` in `config.h` to the simulator (`node ../connector/lot-device-sim.mjs --serve`) or to staging.


## Native test (S02): firmware client ↔ real server, no ESP32 toolchain needed
`firmware/test/native/` compiles the **unmodified** `src/lot_api.cpp` on Linux with g++ and the real ArduinoJson 7.2.1. It uses small shims (`Arduino.h` String/Stream, `HTTPClient` backed by curl, `WiFi`), then runs the full protocol against `connector/device-api.itest.mjs --serve`: pair → claim → token → empty inbox → "Coffee time!" → ack → since-cursor → Copy → Log row → telemetry → bad-token rejection. **Result: 12/12 pass.** The production TLS path (`setCACert`) also compiles.

Not yet covered: `main.cpp` and `hw.cpp`, which need the ESP32 core plus the BSEC2, SharpMem and MAX1704x libraries. Those need `pio run -e lot01-p1` on a machine that can reach `dl.platformio.org`. This session's network blocked it.

**TLS roots (S02):** `lot_api.cpp` now embeds ISRG Root X1 + X2 (Let's Encrypt) in place of the placeholder. Verify the live chain of lot-systems.com before PVT. If the edge uses Google Trust Services, add GTS Root R1/R4.
