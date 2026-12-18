# 04 · Firmware: LOT-01

Source: `hardware/lot-01/firmware/` (PlatformIO, Arduino-ESP32 on ESP-IDF). Version **0.1.0** (Session 01 skeleton).

## 1. Build and flash

```bash
pip install platformio
cd hardware/lot-01/firmware
pio run                 # build
pio run -t upload       # flash over USB-C (dev kit) or the test pads (production)
pio device monitor      # 115200 baud serial console
```

> Session 01: the build is **not verified**. The cloud sandbox cannot reach the PlatformIO registry. The first compile happens on the dev kit in P1.

### Continuous integration (Session 04)

The routine's sandbox cannot reach the PlatformIO registry, so `pio run` runs on GitHub Actions:
`.github/workflows/lot01-hardware.yml` (on every push touching `hardware/lot-01/**`, or by hand). It uploads
`firmware.bin`, `firmware.elf` and the build log as the `lot01-firmware` artifact, and a second job runs the
host checks (pin map, netlist ERC, QR payload in JS and C++, connector).

**First compile (Session 04, run 50302979457):** ✅ `[SUCCESS]` on `espressif32@6.9.0` (Arduino 2.0.17, IDF 4.4).
RAM 14.2 % (46,560 of 327,680 B) · Flash 27.9 % (931,645 of 3,342,336 B, default app partition).
Fixes it took: `Adafruit SHARP Memory Display@1.1.3` does not exist (pinned to the resolved 1.1.4; GFX 1.13.0,
BME68x 1.3.40408, ArduinoJson 7.4.3); EXT1 uses `ANY_LOW` (the S3 mode; `ALL_LOW` is ESP32-only and deprecated).
Next: a custom 8 MB partition table with two OTA slots (FW-06) — the default table leaves 4.6 MB unused.

## 2. Wake cycle (one session = one wake)

```
 deep sleep ──(timer n s | COPY press | tap via LIS2DUX12 INT)──► boot
   │
   ├─ cold boot? → 3 s serial console (provisioning)
   ├─ no token?  → screen "Pair me." + 120 s console
   ├─ sense()    → BME688 T/RH/P (+ gas), battery %
   ├─ Wi-Fi up (8 s timeout)
   │    ├─ COPY wake → POST /copy {id, t} → buzz once (ok) or three times (fail) → "COPIED > LOG"
   │    ├─ POST /telemetry {t,h,p,iaq,b,fw}
   │    └─ GET  /pull → new id? → draw note, buzz (2× if priority 2), store id+text in NVS
   ├─ Wi-Fi off
   └─ deep sleep for n s (60…3600, server-suggested; default 900)
```

Each wake sends **one** compact telemetry packet and receives **at most one** note. This is the device-side meaning of "compress the information in each session": the radio is on for about 2.5 s per wake.

## 3. Modules

| File | Role |
|------|------|
| `config.h` | Pin map, timing, NVS keys, server host |
| `lot_api.h/.cpp` | LOT API connector client: `pull()`, `copy()`, `telemetry()` |
| `main.cpp` | Wake cycle, display, haptic, sensing, provisioning console, sleep |

## 4. Provisioning console (USB serial)

| Command | Effect |
|---------|--------|
| `wifi <ssid> <password>` | Store Wi-Fi in NVS |
| `token lot1_<48 hex>` | Store the device token (from `POST /api/devices/pair`) |
| `status` | Print firmware version, boot count, SSID, token present |
| `wipe` | Clear NVS (factory reset) |
| `reboot` | Restart |

The host tool does this for you: `lotctl provision --port /dev/ttyACM0 --ssid … --password … --token …`.

## 5. Memory LCD care

The Sharp panel needs its VCOM polarity inverted about once a second, or the image fades and the panel slowly degrades.

- **Awake:** the MCU drives EXTCOMIN with LEDC at 1 Hz.
- **Asleep:** the RV-3028-C7 CLKOUT (1 Hz, 45 nA) drives EXTCOMIN (EXTMODE = H).
- Firmware 0.1 does not configure the RTC yet. Tracked as **FW-03**.

## 6. Backlog

| ID | Item | Version |
|----|------|---------|
| FW-SEC-01 | ✅ **CA pinning done (Session 02)**: `src/ca.h` pins ISRG Root X1/X2 + USERTrust RSA; `setInsecure()` only with `-DLOT_TLS_INSECURE=1`. Still open: flash encryption + secure boot v2 | 0.2 (before any unit leaves the lab) |
| FW-02 | BSEC2 IAQ (BME688 AI gas classes), trained with BME AI-Studio | 0.2 |
| FW-03 | RV-3028 CLKOUT 1 Hz → EXTCOMIN; RTC alarm as a backup wake | 0.2 |
| FW-04 | BQ25120A I²C: charge state, ship mode. 🟡 VBMON battery % and the /CD pin (GPIO 47) handling are in 0.1 since Session 03 | 0.2 |
| FW-05 | PTX30W NFC WLC listener: charging indicator ("Charging 63 %") | 0.3 |
| FW-06 | OTA: `GET /api/device/v1/fw` → signed image, A/B partitions, rollback | 0.3 |
| FW-07 | Camera: QR pairing using quirc. 🟡 **Parser done (Session 03)**: `src/pair_payload.h`, 8 host tests, payload `LOT1;T:<token>;[S:<ssid>;P:<pass>;]` shared with the site (05 §7). Still open: HM01B0 capture + quirc decode | 0.3 |
| FW-08 | Long-press COPY → 320×320 mono snapshot → Log | 0.4 |
| FW-09 | LIS2DUX12 ML core: pick-up and tap wake, face-down to "Do not disturb" | 0.4 |
| FW-12 | Check the BQ25120A VBMON register layout (reg 0x0A) and the /CD timing on the dev kit; compare with a multimeter | 0.2 |
| FW-13 | Turn on `LOT_TAP_WAKE` once FW-09 sets LIS2DUX12 INT1 to active-low (its default would wake the chip in a loop) | 0.4 |
| FW-14 | `partitions_lot01.csv`: 8 MB, nvs + otadata + 2 × 3 MB app + 1.9 MB spiffs (fonts, BSEC2 state) | 0.2 |
| FW-10 | Fonts: LOT typeface bitmap at 16 px and 24 px (brand.lot-systems.com) | 0.3 |
