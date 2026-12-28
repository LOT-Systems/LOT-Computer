# 04 · Firmware: LOT-01

Source: `hardware/lot-01/firmware/` (PlatformIO, Arduino-ESP32 on ESP-IDF). Version **0.1.5** (Session 13: motor voltage set by the firmware, bench commands).

## 1. Build and flash

```bash
pip install platformio
cd hardware/lot-01/firmware
pio run                 # build
pio run -t upload       # flash over USB-C (dev kit) or the test pads (production)
pio device monitor      # 115200 baud serial console
```

### Continuous integration (Session 04)

The routine's sandbox cannot reach the PlatformIO registry, so `pio run` runs on GitHub Actions:
`.github/workflows/lot01-hardware.yml` (on every push touching `hardware/lot-01/**`, or by hand). It uploads
`firmware.bin`, `firmware.elf` and the build log as the `lot01-firmware` artifact, and a second job runs the
host checks (pin map, netlist ERC, QR payload in JS and C++, connector).

**First compile (Session 04, run 50302979457):** ✅ `[SUCCESS]` on `espressif32@6.9.0` (Arduino 2.0.17, IDF 4.4).
RAM 14.2 % (46,560 of 327,680 B) · Flash 27.9 % (931,645 of 3,342,336 B, default app partition).
Fixes it took: `Adafruit SHARP Memory Display@1.1.3` does not exist (pinned to the resolved 1.1.4; GFX 1.13.0,
BME68x 1.3.40408, ArduinoJson 7.4.3); EXT1 uses `ANY_LOW` (the S3 mode; `ALL_LOW` is ESP32-only and deprecated).
### Partition table (FW-14, Session 05)

`firmware/partitions_lot01.csv` uses all 8 MB: nvs 20 KB · otadata 8 KB · **app0 + app1 3 MB each** (A/B OTA with rollback,
FW-06) · LittleFS 1.88 MB (fonts, BSEC2 state, snapshots) · coredump 64 KB. `tools/check_partitions.py` checks alignment,
overlap, the 8 MB fit and that both slots match; in CI it also fails the build if `firmware.bin` passes 85 % of a slot.
At 0.1.0 the image was 931,645 B, i.e. 29.6 % of a 3 MB slot.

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
| `rv3028.h` | RTC CLKOUT 1 Hz for the LCD VCOM (FW-03), header-only, host-tested |
| `bq25120a.h` | Charger: charge state, dock detect, VBMON battery mV/%, ship mode (FW-04, Session 06), camera supply (S11), header-only, 23 host tests |
| `note_layout.h` | Text size and word wrap for the 128 × 128 screen (Session 08), header-only, host-tested |
| `haptic.h` | Motor voltage and buzz timing (Session 13), header-only, 7 host tests |
| `../partitions_lot01.csv` | 8 MB flash layout, two OTA slots (FW-14) |

## 4. Provisioning console (USB serial)

| Command | Effect |
|---------|--------|
| `wifi <ssid> <password>` | Store Wi-Fi in NVS |
| `token lot1_<48 hex>` | Store the device token (from `POST /api/devices/pair`) |
| `status` | Print firmware version, boot count, RTC result, charge state (`chg=CHARGING/0`), SSID, token present |
| `ship` | Arm BQ25120A ship mode (< 1 µA). Refused on the dock (`ERR ship: on dock`). Lift the unit off; it wakes the next time it is docked |
| `note <text>` | Draw a note without the website (Session 13) |
| `buzz` | One buzz; prints the motor voltage asked for |
| `i2c` | List the chips that answer on the I²C bus |
| `wipe` | Clear NVS (factory reset) |
| `reboot` | Restart |

The host tool does this for you: `lotctl provision --port /dev/ttyACM0 --ssid … --password … --token …`.

## 5. Memory LCD care

The Sharp panel needs its VCOM polarity inverted about once a second, or the image fades and the panel slowly degrades.

- **Always (Session 05, FW-03):** the RV-3028-C7 CLKOUT runs at 1 Hz (≈45 nA) day and night and drives EXTCOMIN
  directly (EXTMODE = H). GPIO8 sits behind 10 kΩ and stays an **input** (S12): driven low, it would waste about 0.17 mA.
- `src/rv3028.h` reads the Clkout register on every wake (≈0.1 ms). If it is not 1 Hz (a new RTC ships at 32 kHz), it
  writes the RAM mirror, copies it to the RTC EEPROM with auto refresh paused, waits for EEbusy and reads it back.
  The EEPROM is written once per unit. 7 host tests in `tests/rv3028_test.cpp` (fake register file) run in CI.
- **Fallback:** if the RTC does not answer, GPIO8 toggles EXTCOMIN at 1 Hz with LEDC (14-bit, because 1 Hz is below the
  8-bit LEDC floor of ≈1.2 Hz) while awake, and `status` on the console shows `rtc=2`.
- Register addresses are from the RV-3028-C7 application manual and are confirmed on the EVK in P1 (**FW-15**).

## 5a. Charger and ship mode (FW-04, Session 06)

- Every wake `sense()` reads BQ25120A status (reg 0x00) and faults (0x01), then triggers one VBMON conversion (0x0A),
  waits 3 ms and turns the result into millivolts (2 % steps of 4.20 V) and a 0–100 % over 3.30–4.20 V. Reserved
  threshold codes are rejected instead of reported as a battery level.
- **Dock detect** without a spare GPIO: charging or charged means VIN is present; "ready" counts as docked only if the
  VIN under-voltage flag is clear. This is the rule FW-12 must confirm on the dev kit (risk R12 in doc 01).
- **Ship mode** is how units leave the factory (doc 08 §2, < 1 µA). The chip enters it only when VIN goes away and
  leaves it only when VIN returns, so the first customer dock wakes the unit. The driver refuses to arm on the dock and
  reads the flag back, so a dropped write is caught on the jig.
- **Never switch the SYS rail off** (register 0x05). Since Session 09 it enables the 3V3 regulator, so the device would turn itself off.
- **Camera supply** (Session 11). `cameraRail(bus, on)` sets the output to 2.8 V while it is off, reads the setting back, and only then
  switches it on. After reset the chip is in pass-through, which would put battery voltage on the camera. Not called yet: the camera
  driver (FW-07) must use it and nothing else. 4 host tests. Confirm register 0x07 on the dev kit (FW-12).

## 5b. Showing a note (Session 08, 0.1.3)

- **DISP pin.** The panel shows its memory only while DISP is HIGH; LOW gives an all-white screen. Versions 0.1.0 to 0.1.2
  defined the pin and never drove it, so no note would have been visible. It now goes HIGH after the first drawing (the
  panel memory is random at power-on) and is **held HIGH through deep sleep**.
- **Held pins.** `SLEEP_PINS` in `main.cpp` lists every output that must keep its level in deep sleep: DISP high, LCD select
  low, motor off, camera trigger low, charger /CD low. EXTCOMIN is not held since 0.1.4: the RTC drives it. Before, only /CD was held and the motor enable could float.
- **Whole words.** `note_layout.h` picks the largest of three text sizes at which every word fits on a line.
  "Coffee time!" is now two large lines; 0.1.2 would have drawn "Coffee tim" and "e!". Notes up to the server's
  64-character limit are tested to keep all their text inside the box.
- **Characters.** The built-in font is ASCII. Ellipsis, dashes and curly quotes are converted, the degree sign is dropped,
  and everything else (Cyrillic, emoji) shows as `?` until FW-10 adds a real font.
- **Rotation.** The panel lies on its side, so `LCD_ROTATION` is 1. It may have to be 3: that depends on the side the LCD
  cable leaves, which needs the Sharp drawing or a sample (FW-16).

## 5c. The buzz (Session 13, 0.1.5)

One pulse is 100 ms on at 1.70 V RMS, then 40 ms of active braking. Until 0.1.4 it was 60 ms at the driver's full 2.2 V, which is above the
motor's maximum. The motor needs up to 50 ms to reach full strength, so 60 ms was also barely a tick. `haptic.h` cannot ask for more
than 1.85 V, whatever value is passed in. LEDC channel 2 is used because channels 0 and 1 share a timer and channel 0 can run the screen clock.

## 6. Backlog

| ID | Item | Version |
|----|------|---------|
| FW-SEC-01 | ✅ **CA pinning done (Session 02)**: `src/ca.h` pins ISRG Root X1/X2 + USERTrust RSA; `setInsecure()` only with `-DLOT_TLS_INSECURE=1`. Still open: flash encryption + secure boot v2 | 0.2 (before any unit leaves the lab) |
| FW-02 | BSEC2 IAQ (BME688 AI gas classes), trained with BME AI-Studio | 0.2 |
| FW-03 | ✅ **CLKOUT 1 Hz → EXTCOMIN done (Session 05)**: `src/rv3028.h`, 7 host tests. Still open: RTC alarm as a backup wake | 0.1.1 |
| FW-04 | ✅ **Done (Session 06)**: `src/bq25120a.h` — STAT decode, dock detect, VBMON → mV → %, reserved-code rejection, ship mode with dock refusal and read-back; `ship` console command; 19 host tests in CI. Bit positions confirmed on the dev kit with FW-12 | 0.1.2 |
| FW-05 | PTX30W NFC WLC listener: charging indicator ("Charging 63 %") | 0.3 |
| FW-06 | OTA: `GET /api/device/v1/fw` → signed image, A/B partitions, rollback | 0.3 |
| FW-07 | Camera: QR pairing using quirc. 🟡 **Parser done (Session 03)**: `src/pair_payload.h`, 8 host tests, payload `LOT1;T:<token>;[S:<ssid>;P:<pass>;]` shared with the site (05 §7). Still open: HM01B0 capture + quirc decode | 0.3 |
| FW-08 | Long-press COPY → 320×320 mono snapshot → Log | 0.4 |
| FW-09 | LIS2DUX12 ML core: pick-up and tap wake, face-down to "Do not disturb" | 0.4 |
| FW-12 | Check the BQ25120A VBMON register layout (reg 0x0A) and the /CD timing on the dev kit; compare with a multimeter | 0.2 |
| FW-13 | Turn on `LOT_TAP_WAKE` once FW-09 sets LIS2DUX12 INT1 to active-low (its default would wake the chip in a loop) | 0.4 |
| FW-14 | ✅ **Done (Session 05)**: `partitions_lot01.csv`, 2 × 3 MB OTA + 1.88 MB LittleFS, `check_partitions.py` in CI | 0.1.1 |
| FW-15 | Check the RV-3028 register addresses (0x0E/0x0F/0x27/0x35) and the 1 Hz on TP-EXTCOMIN with a scope on the EVK | 0.2 |
| FW-16 | Dev kit: confirm DISP held in deep sleep, the current with six held pins, and `LCD_ROTATION` 1 or 3 on the real panel | 0.2 |
| FW-17 | BQ25120A EVM: confirm SYS is on by default on battery, enables U8, and drops in ship mode. Measure < 1 µA | 0.2 |
| FW-18 | (S12) Dev kit: camera standby current and IO voltage, 3V3 at the screen, EXTCOMIN high level, screen at 1 Hz. The camera has no power-down pin: standby is register 0x0100 = 0 | 0.2 |
| FW-19 | (S13) Measure the motor drive: 1.70 V RMS across 25 Ω, before a motor is soldered (doc 10, test 4.4) | 0.2 |
| FW-10 | Fonts: LOT typeface bitmap at 16 px and 24 px (brand.lot-systems.com) | 0.3 |
