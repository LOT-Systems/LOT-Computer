# 10 · Bench test plan (phase P1): LOT-01

One sheet to work from the day the dev-kit parts arrive. It replaces the scattered notes FW-12 and FW-15 to FW-18.
Parts to order: [02 §A](02-BOM-BUYING-LIST.md). Kit 1 is enough for part 2 and part 3. Kit 2 adds part 4.

**You also need:** a computer with USB, a multimeter, and an oscilloscope for tests 3.3 and 4.4 (a cheap USB one is fine).

## 1. Wiring (kit 1)

Board: ESP32-S3-DevKitC-1-**N8R8**, version **1.1**. Version 1.0 has its colour LED on GPIO 48, which LOT-01 uses for the motor.

| From | To | Note |
|------|----|------|
| 3V3, GND | All modules | |
| GPIO 2 / GPIO 3 | SDA / SCL of the BME688 and RV-3028 boards | The boards bring their own pull-ups |
| GPIO 4 / 5 / 6 / **0** | Screen adapter: SCLK / SI / SCS / DISP | DISP changed in Session 15 |
| RV-3028 CLKOUT | Screen EXTCOMIN | If the clock board does not bring CLKOUT out: wire GPIO 8 here **and disconnect the clock board**. The firmware drives GPIO 8 only when no clock chip answers. `status` then shows `rtc=2`, and the screen has no clock while asleep: skip 3.3 and 3.4 |
| 3V3 | Screen VDD, VDDA, EXTMODE | 1 µF from VDD to GND, close to the adapter |
| GND | Screen VSS, VSSA | |
| GPIO 9 | 3V3 through 10 kΩ | **Do not skip.** Left open, the board wakes up again as soon as it goes to sleep |
| GPIO 11 | INT1 of the LIS2DUX12 board (STEVAL-MKI238A) | Same SDA and SCL as above, CS to 3V3, **SA0 to GND** (address `0x18`). Without the board, leave GPIO 11 open |
| GPIO 7 | A push button to GND, and 10 kΩ to 3V3 | This is the Copy key since Session 15. **Do not press the BOOT button while the device runs:** it is on GPIO 0, which now drives the screen, so it would short an output |

**Screen cable.** The adapter's pin 1 may sit at the wrong end, depending on which side of the cable has the contacts.
Before power: use the multimeter to check that VSS on the cable reaches GND on your wiring. A mirrored cable puts 3.3 V on the wrong pins.
Write down which way it was right. It decides the connector orientation on the real board (test 2.4).

## 2. First light (about 1 hour, no website needed)

Flash with `pio run -t upload` through the port marked **USB**, then open the serial console (`pio device monitor`).
The console listens for 2 minutes while the device has no token.

| # | Do | Pass | Result |
|---|----|------|--------|
| 2.1 | Type `i2c` | `0x76` (weather), `0x52` (clock) and `0x18` (motion) are listed. `0x77` instead: the BME688 board's address jumper must be changed | |
| 2.2 | Type `note Coffee time!` | Two large lines, black on silver, words whole | |
| 2.3 | Look at the direction of the text with the cable on the **left** of the screen, as in the body | Upright. If upside down, set `LCD_ROTATION` to 3 (FW-16) | |
| 2.4 | Look at the cable: which face has the metal contacts, seen from the front of the screen? | Noted, with a photo. Measure cable width, length and thickness (expected 0.3 mm) | |
| 2.5 | Type `status` | `rtc=0` or `rtc=1`: the clock chip answers and runs at 1 Hz | |
| 2.6 | Type `note Сухой воздух. Выпейте воды.` | Four lines, every letter readable at arm's length, no `?` | |

## 3. Sleep, clock and website

| # | Do | Pass | Result |
|---|----|------|--------|
| 3.1 | Provision Wi-Fi and token (`lotctl provision`), send "Coffee time!" from **Settings → Devices** | The note appears within one poll | |
| 3.2 | Press the Copy button while a note is showing | One buzz-length pulse on GPIO 1 at once, then "COPIED > LOG" on the screen, `COPY:` entry in the Log tab | |
| 3.3 | Scope on EXTCOMIN | 1.00 Hz, high level within 0.1 V of the 3.3 V supply (FW-15) | |
| 3.4 | Let it sleep for 10 minutes | The note stays visible and does not fade (FW-16) | |
| 3.5 | PPK2 in series with the board's 3V3 pin, USB unplugged: record one full wake | Charge per wake. Budget: 0.076 mAh (110 mA for 2.5 s). Ignore the **sleep** reading: the board's own USB chip and LED draw far more than LOT-01 | |
| 3.6 | Same recording: highest peak | Below 500 mA (risk R1) | |
| 3.7 | Update (needs the release key, Q17): sign a build with a higher version at 100 %, type `update` in the first 3 s after a restart | "Updating.", restart, `status` shows the new version, Wi-Fi and token still there | |
| 3.8 | Same, with a build that has a wrong `LOT_HOST` | After 4 wakes the old version is back by itself (about 1 hour) | |
| 3.9 | Same, and pull the USB cable during the download | Old version starts, screen and Copy work | |
| 3.10 | Switch the router off, press Copy three times (wait for sleep in between), switch it on, wait for one poll | "SAVED, SENDS LATER", then "COPIED > LOG". Three `COPY:` entries, each at the time of its press (FW-20) | |
| 3.11 | Same, and cut the power between the presses and the router | The presses are still sent | |
| 3.12 | Hold the button for 5 minutes, then release it. Watch the current or the serial port | One Log entry. It sleeps while the button is held and wakes once, briefly, at the release | |
| 3.13 | Hold the button while connecting the power | It starts normally | |
| 3.18 | After one poll, switch the router off. Press the reset button, wait an hour, press Copy, switch the router on | `status` after the reset shows `time=…/rtc`. The `COPY:` entry has the time of the press, within 2 s (FW-21) | |
| 3.19 | Type `motion` with the sensor board flat, then upside down, then on edge | `z` near +1000 or −1000 mg when flat, near 0 on edge. `FACE-DOWN` **only when the top of the chip looks up** (in LOT-01 the chip looks at the back) | |
| 3.20 | `motion`, then tap the board twice, ten times. Then knock on the table, put a cup down, type on a keyboard | At least 8 of 10 found, none of the others. If not, change the peak limit in `TAP_CFG0 + 4` (`motion.h`) one step at a time. Repeat in the steel body | |
| 3.21 | Asleep: tap twice. Then send a note with the sensor's chip side up, and one with `--priority 2` | "CHECKING", then the answer. First note without a buzz, second with two. It goes back to sleep and stays asleep after each buzz | |
| 3.22 | PPK2 on the sensor board's supply alone | Below 15 µA. Above: consider 200 Hz, or switching tap off at night | |

3.1, 3.2, 3.7 to 3.12, 3.18 and 3.21 need the connector running on a server: it is only on the hardware branch today (Q8).

## 4. Charger and motor (kit 2)

| # | Do | Pass | Result |
|---|----|------|--------|
| 4.1 | BQ25120A board: remove its ISET resistor, fit **4.99 kΩ**. Battery simulator or a 100 mAh cell at 3.7 V | 38 to 42 mA. Near 200 mA: stop, wrong resistor | |
| 4.2 | Connect its I²C, /CD to GPIO 47 and /INT to GPIO 9 (remove the 10 kΩ if the board has its own). Compare `status` and the battery reading with a multimeter | Within 2 % (FW-12). Lifting the supply changes `chg=` as in 04 §5a (risk R12) | |
| 4.3 | Battery only, then ship mode (`ship`) | The SYS output is 1.8 V as soon as the battery is connected, and 0 V in ship mode. Current below 1 µA (FW-17). **This proves the board can switch itself off and on** | |
| 4.4 | First EVT board, **before the motor is soldered**: 25 Ω across the motor pads, type `buzz`, scope across the resistor | 1.70 V RMS, never above 1.85 V (FW-19) | |
| 4.5 | Motor soldered, body closed, `buzz` on a table and in a pocket | Felt, not loud. If weak, raise `DRIVE_MV`, at most to 1800 | |

4.4 waits for the EVT board on purpose: TI's own driver board costs about $180 and was hard to find in stock, and the test takes
five minutes on ours.

## 5. Waits for more parts

| Test | Needs |
|------|-------|
| Camera standby current and 3.0 V supply (FW-18) | One HM01B0-MNA-**01**FT870 module and a 24-pin adapter. Camera boards with their own regulators cannot show it |
| 3.14 Lens (FW-07): hold the camera square to a printed 5 mm grid at 80 mm, `lotctl snap --port <port>` | Same camera module, with its pin table (Q14). Pass: a clean picture. Speckle: set `CAM_PCLK_INVERT` to 1. Commit the picture: it gives the real lens curve and width, now assumed 87° |
| 3.15 Reading: type `cam` with the pairing code at 60, 80 and 100 mm, on a laptop and on a phone, light and dark theme | As above. Pass: a `3` in at least two of the six `read=` digits, free stack above 4000 |
| 3.16 Pairing with a wrong password, then with the right one | As above. "No Wi-Fi. Check the password.", then "Paired." without pressing anything |
| 3.17 Unpaired, on battery, for 10 minutes | Kit 1. After 2 minutes "PRESS COPY TO START" and the current falls to the sleep level |
| Regulator output at 3.3 V (FW-18) | First EVT board: 08 §2, first line |
| Charging through the glass | Renesas kit (Q6) |
| Wi-Fi range inside steel (risk R3) | Aluminium mock body and an antenna sample |

## 6. When the sheet is full

Commit the results to this file. A failed line stops the PCB order; a line that is not yet run is allowed only if it is in part 5.
