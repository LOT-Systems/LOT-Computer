# 06 — LOT Pager: Firmware

**Source:** `hardware/lot-pager/firmware/` (PlatformIO, Arduino-ESP32 on ESP-IDF 4.4) · **Version:** `0.1.0-evt`
**Status:** written against the published library APIs. It has **not yet been compiled or run on hardware**; that is the R1 gate G-1.

## 1. Files

| File | Purpose |
|---|---|
| `platformio.ini` | Two environments: `lot-pager-evt` (custom PCB) and `devkit` (ESP32-S3-DevKitC + breakouts, for R1) |
| `include/pins.h` | Pin map. Mirrors 05-ELECTRICAL §4 |
| `include/config.h` | API host, poll defaults, button timings, NVS keys |
| `src/main.cpp` | Whole application: display, haptic, sensors, LOT API client, provisioning, sleep |

## 2. State machine

The device never runs `loop()`. Every activation is a fresh `setup()` after a deep-sleep wake.

```
                 ┌──────────── cold boot ────────────┐
                 │  draw "LOT PAGER vX"              │
                 │  USB provisioning window 5 s      │
                 └───────────────┬───────────────────┘
                                 ▼
                     token + Wi-Fi in NVS? ──no──► "NOT PAIRED" (60 s window) ──► sleep
                                 │yes
          ┌──────────────────────┼─────────────────────────┐
   wake = TIMER             wake = BUTTON (ext0)        wake = IMU (ext1)
          │                      │                           │
   Wi-Fi up                measure press                  redraw / (R3: glance)
   [first] GET /hello        <1.5 s: POST /copy → POST /ack → "COPIED → LOG"
   GET /next                 ≥1.5 s: POST /ack (dismiss)
   new id? → draw + buzz×2   ≥10 s : factory reset (clear NVS)
   every 3rd: POST /telemetry
          └──────────────────────┴───────────────────────────┘
                                 ▼
               set timer = server `poll` (600 s day / 1800 s night)
               enable ext0 (COPY) + ext1 (IMU) → deep sleep
```

RTC memory holds the current message id/text, the poll interval, the wake counter and the hello flag, so the screen and the Copy button keep working across sleeps without any network request.

## 3. Display

* 128 × 128, 1-bit. Font: Adafruit GFX classic at size 2 (12 × 16 px). That gives 10 characters × 6 lines, which is enough for the 64-character pager limit with word-wrap.
* Footer line (size 1): `[COPY] to Log`, then `COPIED -> LOG` / `COPY FAILED` after a press.
* The memory LCD needs a VCOM polarity toggle (EXTCOMIN) at about 1 Hz even while the MCU sleeps. **R2 task:** a ULP-RISC-V program toggles GPIO9 during deep sleep (≈ 2 µA).

## 4. Sensors

* **BME688:** forced mode, TPH plus one gas heater step (300 °C / 100 ms) on every 3rd wake. In R3 this moves to Bosch BSEC2, which produces IAQ, CO₂-equivalent and the AI-Studio class. The self-heating offset is stored in NVS from the EOL calibration (09 §6).
* **MAX17048:** reads the SOC register (0x04) at 1/256 % per LSB.
* **BMI270:** R2. Configured for any-motion/tap wake on INT1.
* **HM0360:** R6. Stays in power-down (`CAM_PWDN` high) in v1.

## 5. Networking and security

* HTTPS only, to `lot-systems.com/api/device/v1`. Server certificates are checked against the embedded Mozilla CA bundle (`data/cert/x509_crt_bundle.bin`, built with `gen_crt_bundle.py` from ESP-IDF and embedded with `board_build.embed_files`).
* Auth: `Authorization: Bearer lotd_<id>_<secret>`. The token lives in NVS. In production, NVS encryption is enabled together with flash encryption (R4).
* Headers: `X-LOT-Firmware: <version>`, recorded by `/hello` and shown in Settings → Devices.
* A 401 response draws "DEVICE REVOKED / Re-pair at LOT" and the device stops polling until it is re-provisioned.
* Planned power optimisations (R2): cache the BSSID and channel, use a static IP from the last DHCP lease, and resume TLS sessions. Together they cut the wake time from about 3 s to about 1.2 s.

## 6. Provisioning protocol (USB-CDC, 115200)

Line-based protocol. Each command ends with `\n` and every reply starts with `OK` or `FW`.

| Command | Effect |
|---|---|
| `WIFI <ssid>\t<pass>` | Store Wi-Fi credentials |
| `TOKEN lotd_…` | Store the device token |
| `STATUS` | → `FW <ver> SSID <ssid> TOKEN set|missing` |
| `RESET` | Clear NVS |
| `REBOOT` | Restart |

Host tool: `hardware/lot-pager/tools/lot_pager_provision.py`.

## 7. Build, flash, OTA

```bash
pip install platformio
cd hardware/lot-pager/firmware
pio run -e devkit                 # R1 bring-up build
pio run -e devkit -t upload       # flash a DevKitC over USB
pio device monitor                # 115200 serial
# EVT/production: flash through bottom test pads (USB D+/D-), hold GPIO0 low on reset
```

**OTA (R5):** the device calls `GET /api/device/v1/fw?v=<current>` and receives `{url, sha256, sig}`. It downloads into the inactive OTA partition and checks the ECDSA-P256 signature against a public key compiled into the firmware. If the new image fails three boots, it rolls back. This needs secure boot v2 and flash encryption, both enabled at PVT.

## 8. Bring-up checklist (R1, gate G-1)

- [ ] `pio run -e devkit` compiles cleanly
- [ ] Sharp LCD breakout shows "LOT PAGER 0.1.0-evt"
- [ ] Provision with the tool using a real token from `POST /api/devices/pair`
- [ ] Queue a message from the site (`POST /api/devices/notify {"text":"Coffee time!"}`). It appears within one poll, followed by the buzz
- [ ] Press BOOT (Copy) and a `DEVICE:` entry appears in the Log tab
- [ ] Revoke the device on the site. The next poll shows "DEVICE REVOKED"
- [ ] 48 h soak test with no crash. Measure average current with a PPK2
