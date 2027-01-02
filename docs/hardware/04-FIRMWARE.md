# 04 · Firmware: LOT-01

Source: `hardware/lot-01/firmware/` (PlatformIO, Arduino-ESP32 on ESP-IDF). Version **0.1.10** (Session 18: double tap checks for a note, face-down is "do not disturb").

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
 deep sleep ──(timer n s | COPY press | double tap, §5i | dock)──► boot
   │
   ├─ cold boot? → 3 s serial console (provisioning)
   ├─ no token?  → 2 minutes of camera + console, then sleep until Copy or the dock (§5f)
   ├─ COPY wake  → store the press, buzz once (three times if 8 are already waiting), see §5e
   ├─ tap wake   → footer "CHECKING", no buzz; ends as a new note, "NO NEW NOTE" or "OFFLINE" (§5i)
   ├─ sense()    → BME688 T/RH/P (+ gas), battery %
   ├─ Wi-Fi up (8 s timeout)
   │    ├─ stored presses → POST /copy {id, t, c, at}, oldest first → "COPIED > LOG"
   │    ├─ POST /telemetry {t,h,p,iaq,b,fw}
   │    ├─ GET  /pull?last=<id on screen> → new id? → draw note, buzz (2× if priority 2, none if face-down), store id+text in NVS
   │    └─ newer firmware offered and on the dock? → §5d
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
| `rv3028.h` | RTC CLKOUT 1 Hz for the LCD VCOM (FW-03) and the time of day (FW-21, Session 17), header-only, 15 host tests |
| `bq25120a.h` | Charger: charge state, dock detect, VBMON battery mV/%, ship mode (FW-04, Session 06), camera supply (S11), header-only, 23 host tests |
| `note_layout.h` | Text size and word wrap for the 128 × 128 screen (Session 08), header-only, host-tested |
| `font_extra.h` | Our own letters (Session 17). Generated from `firmware/font/extra.txt` by `tools/gen_font.py` |
| `haptic.h` | Motor voltage and buzz timing (Session 13), header-only, 7 host tests |
| `copy_queue.h` | Copy presses that wait for Wi-Fi, key bounce (Session 15), header-only, 33 host checks |
| `motion.h` | Motion sensor: double tap, face-down, tap limit (Session 18), header-only, 21 host tests |
| `hm01b0.h` | Camera identity check and settings (Session 16), header-only, 11 host tests |
| `camera.h/.cpp` | Picture capture over the LCD_CAM peripheral and DMA (Session 16). Compiled, not run |
| `qr_pair.h` | Lens correction, QR decoding, pairing rules (Session 16), header-only, 20 host checks with simulated pictures |
| `../lib/quirc/` | QR decoder by Daniel Beer, ISC licence, unmodified |
| `ota.h` | Update rules and signature check (Session 14), header-only, 30 host checks |
| `ota_key.h` | Public release key. **Empty today, so updates are off** (Q17) |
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
| `cam` | One picture: brightness, what each lens setting reads (3 = pairing code), time, free stack (Session 16) |
| `camdump` | The picture itself. `lotctl snap --port <port>` saves it as a file |
| `motion` | Position in mg and whether it counts as face-down, then 10 seconds of double taps (Session 18) |
| `update` | Bench: install an offered update without the dock, and forget earlier failed tries (Session 14) |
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
  switches it on. After reset the chip is in pass-through, which would put battery voltage on the camera. Used by the pairing
  window since 0.1.8. 4 host tests. Confirm register 0x07 on the dev kit (FW-12).

## 5b. Showing a note (Session 08, 0.1.3)

- **DISP pin.** The panel shows its memory only while DISP is HIGH; LOW gives an all-white screen. Versions 0.1.0 to 0.1.2
  defined the pin and never drove it, so no note would have been visible. It now goes HIGH after the first drawing (the
  panel memory is random at power-on) and is **held HIGH through deep sleep**.
- **Held pins.** `SLEEP_PINS` in `main.cpp` lists every output that must keep its level in deep sleep: DISP high, LCD select
  low, motor off, camera trigger low, charger /CD low. EXTCOMIN is not held since 0.1.4: the RTC drives it. Before, only /CD was held and the motor enable could float.
- **Whole words.** `note_layout.h` picks the largest of three text sizes at which every word fits on a line.
  "Coffee time!" is now two large lines; 0.1.2 would have drawn "Coffee tim" and "e!". Notes up to the server's
  64-character limit are tested to keep all their text inside the box.
- **Characters.** See §5g.
- **Rotation.** The panel lies on its side, so `LCD_ROTATION` is 1. It may have to be 3: that depends on the side the LCD
  cable leaves, which needs the Sharp drawing or a sample (FW-16).

## 5c. The buzz (Session 13, 0.1.5)

One pulse is 100 ms on at 1.70 V RMS, then 40 ms of active braking. Until 0.1.4 it was 60 ms at the driver's full 2.2 V, which is above the
motor's maximum. The motor needs up to 50 ms to reach full strength, so 60 ms was also barely a tick. `haptic.h` cannot ask for more
than 1.85 V, whatever value is passed in. LEDC channel 2 is used because channels 0 and 1 share a timer and channel 0 can run the screen clock.

## 5d. Firmware updates (FW-06, Session 14, 0.1.6)

Without this, fixing a fault in 100 delivered units means getting all 100 back. The site side and the release steps are in 05 §8.

| Step | Rule |
|------|------|
| 1. Offer | `/pull` carries `u: "0.1.7"`. Only a higher version is accepted |
| 2. Wait for the dock | The charger must report the dock. Nothing is downloaded on battery |
| 3. Signature | ECDSA P-256 over version, size and hash, checked **before** the download, against the key in `ota_key.h` |
| 4. Download | Into the app slot that is not running. Stops after 10 s without data or 3 min in total |
| 5. Hash | SHA-256 of what was written must match. Only then does the slot become bootable |
| 6. Probation | The new image must reach the site once within 4 wakes (about 1 hour). If not, or if it crashes, the old one comes back |

- **Probation needed one extra function.** The Arduino core accepts every new image the moment it starts, unless
  `verifyRollbackLater()` returns true. A version with broken Wi-Fi would have been kept for good, with no way to send a fix.
- A version that fails 3 times is not tried again. The next version starts from zero.
- Wi-Fi details and the token are kept: they live in NVS, outside the app slots.
- **Not run on hardware yet.** Tests 3.7 to 3.9 of doc 10. Flash encryption and secure boot stay open (FW-SEC-01): until then,
  someone who opens the body and reaches the USB pads can still flash anything.

## 5e. The Copy key (FW-20, Session 15, 0.1.7)

Until 0.1.6 a press without Wi-Fi was lost, and a press whose reply got lost was reported as failed although it was in the Log tab.

- **Stored first, sent second.** Each press goes into flash with the note, its own id and the time. The buzz comes right after that, so it
  answers the finger and no longer waits for Wi-Fi. One buzz means the press is safe.
- **Sent on any later wake with Wi-Fi**, oldest first. Up to 8 presses can wait. A ninth is refused with three buzzes and "NOT SAVED: 8 WAITING";
  the older ones are kept.
- **Logged once, at the right time.** The site recognises a repeated press by its id and files it under the time it was made. The device clock is
  set from every `/pull` and runs on in deep sleep. After a power loss, and until the next `/pull`, presses carry no time and get the time of arrival.
- **A new token empties the queue** and forgets the last note, so a unit that changes owner cannot send old notes to the new account.
- **A held key.** The chip wakes on the *level* of the key. A key pressed in a bag would have woken it again and again and written a Log
  entry each time. If the key is still down at bedtime, the device now waits for its release instead. The 15-minute polls go on.
- **A press while awake** (the 3 to 10 seconds of a Wi-Fi session) was not noticed before. It now counts, for the note that was on screen.

| Footer on screen | Meaning |
|------------------|---------|
| `COPIED > LOG` | In the Log tab |
| `SAVED, SENDS LATER` | Stored on the device, no Wi-Fi now |
| `NOT SAVED: 8 WAITING` | Queue full |
| `NOT PAIRED` | The site does not know this device any more. The presses are kept |
| `COPY FAILED` | The site refused the entry |

## 5f. Pairing with the camera (FW-07, Session 16, 0.1.8)

An unpaired device looks for the code on **Settings → Devices** for 2 minutes after power-on, a Copy press or docking.

**What the simulation showed.** `tests/qr_camera.test.mjs` draws the code with the site's own code, photographs it with a simulated camera
(wide lens, blur, noise, shaking hand, tilted screen) and reads it with the firmware's own decoder. Four things would have stopped pairing:

| Fault | Result before | Now |
|-------|---------------|-----|
| The site drew the code in the colours of the user's theme | Dark and sunrise themes: never read, at any distance | Always black on white |
| 160 px code with a 1-module border | Light theme: readable only closer than about 8 cm | 280 px, 4-module border, lower error correction (fewer, larger modules) |
| The lens is about 87° wide and bends straight lines | 4 % of single pictures read at 8 cm | Each picture is flattened first; pairs in every simulated attempt from 6 to 10 cm |
| Decoder needs about 10 KB of stack, the Arduino default is 8 KB | Crash on the first good picture | 24 KB |

- **Distance: about 8 cm**, two LOT-01 lengths. At 35 cm, where the lens is sharpest, the code is only about 30 of 324 pixels wide.
- **Lens curve unknown.** The 87° and the 35 cm focus come from the Bitcraze AI-deck data sheet, a camera of the same family, not from our part.
  So each picture is read with another lens setting (`VIEWS`), in turn. The test also passes with a lens that bends nothing. Test 3.14 measures the real one.
- **Nothing is stored until the Wi-Fi in the code has worked.** The page redraws the code while the owner types. A code caught with half a
  password would have left a paired device that cannot reach the site and no longer looks for a code. It now says "No Wi-Fi. Check the password." and looks again.
- **A paired device ignores codes**, so nobody can take it over by showing it one. To change Wi-Fi without a cable: FW-22.
- **Unpaired battery life.** Until 0.1.7 an unpaired device stayed awake for 2 minutes out of every 17, enough to empty the cell within a day.
  After the 2 minutes it now sleeps and shows "Pair me. PRESS COPY TO START".
- The picture (105 KB) lives only in memory. It is never stored or sent.

## 5g. Letters on the screen (FW-10, Session 17, 0.1.9)

Until 0.1.8 every Russian letter was shown as `?`. The pictures below are drawn by the firmware's own layout code.

![Notes in English and Russian, and the alphabet](../../hardware/lot-01/firmware/font/preview.png)

| In the note | On the screen |
|-------------|---------------|
| Russian and Ukrainian | All 74 letters. 52 are our own drawings, the rest look the same as a Latin letter and use it |
| German, French, Spanish and similar | As written where the built-in font has the letter; otherwise without the accent (Ż → Z) |
| 21°C, №, €, → | 21°C, No, EUR, -> |
| Emoji | Left out. A note of emoji only shows `?`, so a buzz never ends in an empty screen |
| Other scripts (Chinese, Arabic, …) | `?` for each character |

- The letters use the same 5 × 7 grid as the built-in font, so the layout rules and sizes did not change.
- To change a letter: edit its picture in `firmware/font/extra.txt`, run `tools/gen_font.py`, and look at it with
  `tools/note_picture.sh out.png "Время кофе!"`. CI checks that the drawing and the header match.
- This is a working font, not the LOT typeface. That one waits for the brand site (Q5) and can replace it letter by letter.

## 5h. Time of day (FW-21, Session 17, 0.1.9)

Copy presses made without Wi-Fi carry the time of the press. It came from the ESP32's own clock, which drifts in deep sleep and is lost
with a restart. The RV-3028 was on the board only to run the screen.

- Every `/pull` now also sets the seconds counter in the RV-3028, if it is more than a second off. Every wake reads it back first.
- The chip keeps a flag (PORF) for "I lost my supply". While it is set, the time is not used, and the device falls back to its own clock.
- The 1 Hz screen clock is not touched by this.
- `status` shows the time in seconds since 1970, with `/rtc` behind it when it came from the RV-3028.
- Limit: a unit in ship mode, or with an empty battery, still loses the time until the next `/pull`.

## 5i. Double tap and face-down (FW-09, Session 18, 0.1.10)

| You do | LOT-01 does |
|--------|-------------|
| Tap the glass twice within about 0.3 s | Asks the site for a note at once instead of at the next 15-minute poll. The screen says "CHECKING", then shows the note, "NO NEW NOTE" or "OFFLINE" |
| Lay it on its face | New notes arrive without a buzz. A note sent as urgent (priority 2) still buzzes twice |
| Put it on the dock | Buzzes as usual. It always lies on its face there, so this had to be an exception |

- **Battery.** Each tap check costs as much as a normal poll (about 0.08 mAh). Taps are limited: four saved up, one given back at each
  timed wake. In the worst case, a bag that taps all day, the battery lasts about 3 days instead of 6. The sensor itself adds
  roughly 10 µA all day, about 3 % (estimated from ST's figures for other speeds; measure in test 3.22).
- **No wake loop.** The sensor's line is active-high after power-on, which would wake the device again and again. The firmware sets it
  active-low, reads the settings back, and uses the line only if it is really released. Without a working sensor there is simply no tap wake.
- **Our own motor** can look like a double tap. After a buzz the firmware waits 0.6 s, then forgets what the sensor saw, then sleeps.
- **A fault never silences it.** If the sensor does not answer, LOT-01 counts as face-up and buzzes.
- Face-down means flat, within about 25 degrees. Upright in a pocket is not face-down.
- The chip sits on the underside of the board, so on its Z axis face-down is +1 g. Test 3.19 confirms the sign.
- After the Copy key was held for a long time, double tap is off until the next wake (at most one poll).
- The machine-learning core of the chip is not used. The built-in tap detector does this job. "Picked up" detection is left out on purpose:
  it would use a Wi-Fi connection every time the device is moved.

**Sources:** addresses and bits from ST's own driver, published as the package
[lis2dux12-rs 2.1.0](https://crates.io/crates/lis2dux12-rs); tap values from ST application notes
[AN5909](https://www.st.com/resource/en/application_note/an5909-lis2dux12-ultralowpower-3axis-smart-accelerometer-with-antialiasing-filter-artificial-intelligence-and-advanced-digital-features-stmicroelectronics.pdf)
and, for three registers, AN5812 (the twin chip), through search extracts. They were chosen for ST's test board, not for a steel body: expect to adjust them (test 3.20).

## 6. Backlog

| ID | Item | Version |
|----|------|---------|
| FW-SEC-01 | ✅ **CA pinning done (Session 02)**: `src/ca.h` pins ISRG Root X1/X2 + USERTrust RSA; `setInsecure()` only with `-DLOT_TLS_INSECURE=1`. Still open: flash encryption + secure boot v2 | 0.2 (before any unit leaves the lab) |
| FW-02 | BSEC2 IAQ (BME688 AI gas classes), trained with BME AI-Studio | 0.2 |
| FW-03 | ✅ **CLKOUT 1 Hz → EXTCOMIN done (Session 05)**: `src/rv3028.h`, 7 host tests. Still open: RTC alarm as a backup wake | 0.1.1 |
| FW-04 | ✅ **Done (Session 06)**: `src/bq25120a.h` — STAT decode, dock detect, VBMON → mV → %, reserved-code rejection, ship mode with dock refusal and read-back; `ship` console command; 19 host tests in CI. Bit positions confirmed on the dev kit with FW-12 | 0.1.2 |
| FW-05 | PTX30W NFC WLC listener: charging indicator ("Charging 63 %") | 0.3 |
| FW-06 | ✅ **Done in code (Session 14)**: §5d. Off until the release key exists (Q17); to prove on the dev kit | 0.1.6 |
| FW-20 | ✅ **Done in code (Session 15)**: §5e, 33 host checks and 5 end-to-end checks. To prove on the dev kit: tests 3.10 to 3.13 | 0.1.7 |
| FW-21 | ✅ **Done in code (Session 17)**: §5h, 8 host tests. To prove on the dev kit: test 3.18 | 0.1.9 |
| FW-07 | ✅ **Done in code (Session 16)**: §5f, 20 simulated-camera checks and 11 camera checks. To prove on hardware: tests 3.14 to 3.17 | 0.1.8 |
| FW-22 | (S16) New Wi-Fi without a cable: today a paired device needs `lotctl provision` when the router or password changes (Q19) | 0.2 |
| FW-08 | Long-press COPY → 320×320 mono snapshot → Log | 0.4 |
| FW-09 | ✅ **Done in code (Session 18)**: §5i, 21 host tests. To prove on the dev kit: tests 3.19 to 3.22 | 0.1.10 |
| FW-12 | Check the BQ25120A VBMON register layout (reg 0x0A) and the /CD timing on the dev kit; compare with a multimeter | 0.2 |
| FW-13 | ✅ **Done (Session 18)**: `LOT_TAP_WAKE` is on, INT1 is active-low | 0.1.10 |
| FW-14 | ✅ **Done (Session 05)**: `partitions_lot01.csv`, 2 × 3 MB OTA + 1.88 MB LittleFS, `check_partitions.py` in CI | 0.1.1 |
| FW-15 | Check the RV-3028 register addresses (0x0E/0x0F/0x27/0x35) and the 1 Hz on TP-EXTCOMIN with a scope on the EVK | 0.2 |
| FW-16 | Dev kit: confirm DISP held in deep sleep, the current with six held pins, and `LCD_ROTATION` 1 or 3 on the real panel | 0.2 |
| FW-17 | BQ25120A EVM: confirm SYS is on by default on battery, enables U8, and drops in ship mode. Measure < 1 µA | 0.2 |
| FW-18 | (S12) Dev kit: camera standby current and IO voltage, 3V3 at the screen, EXTCOMIN high level, screen at 1 Hz. The camera has no power-down pin: standby is register 0x0100 = 0 | 0.2 |
| FW-19 | (S13) Measure the motor drive: 1.70 V RMS across 25 Ω, before a motor is soldered (doc 10, test 4.4) | 0.2 |
| FW-10 | ✅ **Letters done (Session 17)**: §5g. Still open: the LOT typeface (brand.lot-systems.com, Q5) | 0.1.9 |
