# 03 · Electronics and PCB (PCBWay): LOT-01

## 1. Block diagram

```
                ┌──────────── NFC loop (around display, under glass)
                │
           ┌────▼────┐ VRECT  ┌───────────┐  VBAT  ┌──────────┐
           │ U5      ├───────►│ U4        ├───────►│ BT1 Li-Po│ 2.0 mm, 45–60 mAh
           │ PTX30W  │  I²C   │ BQ25120A  │        └────┬─────┘
           └─────────┘        │ charger,  │             │ VBAT
                              │ VBMON, NTC│        ┌────▼─────┐  Rev A (S04)
                              │ LDO 2.8 V─┼─► CAM  │ U8       │  750 mA buck
                              └───────────┘  AVDD  │ TPS62840 │
                                                   └────┬─────┘
           3V3 ─────────────────────────────────────────┴──────────┐
                                                                   │
   ┌──────────┐ SPI  ┌────────────────────────────┐ DVP 8-bit ┌────▼─────┐
   │ DS1 LS013│◄─────┤  U1 ESP32-S3-PICO-1-N8R8   ├◄─────────┤ CAM1     │
   │ B7DH03   │      │  Wi-Fi/BLE → ANT1 chip ant │          │ HM01B0   │
   └────▲─────┘      └──┬────┬────┬────┬─────────┘          └──────────┘
        │ EXTCOMIN 1 Hz │I²C │GPIO│GPIO│
   ┌────┴─────┐ OR)┌────▼──┐ ┌▼───┐ ┌▼──────────┐
   │ U6       │    │U2 BME │ │SW1 │ │U7 DRV2603 │
   │ RV-3028  │    │U3 LIS │ │Copy│ │+ M1 LRA   │
   └──────────┘    └───────┘ └────┘ └───────────┘
```

## 2. Pin map (Rev A, Session 03, matches `firmware/src/config.h`)

The source of truth is [`hardware/lot-01/pcb/rev-a-pinmap.csv`](../../hardware/lot-01/pcb/rev-a-pinmap.csv).
`python3 hardware/lot-01/tools/check_pinmap.py` checks it against `config.h` and the ESP32-S3 rules
(no GPIO 26–37, no strapping pins 45/46, wake pins must be RTC GPIOs 0–21, GPIO 19/20 stay USB).

| Signal | GPIO | Note |
|--------|------|------|
| COPY button | 7 | RTC GPIO, EXT0 wake, active low, 100 k pull-up. Moved off GPIO 0 in S15 (§15) |
| HAPTIC_EN / HAPTIC_PWM | 1 / 48 | DRV2603 EN / PWM. The PWM sets the motor voltage: 1.70 V RMS (S13, §14) |
| I²C SDA / SCL | 2 / 3 | BME688 0x76, LIS2DUX12 0x18, BQ25120A 0x6A, RV-3028 0x52, PTX30W, HM01B0 SCCB 0x24 |
| LCD SCK / MOSI / SCS / DISP | 4 / 5 / 6 / 0 | SCS is active **high**. GPIO 0 is the boot pin: nothing may pull it low (§15) |
| LCD EXTCOMIN (backup only) | 8 | Behind R15 10 k. An input while the RV-3028 CLKOUT runs (S12) |
| CHG_INT | 9 | BQ25120A /INT, EXT1 wake (placed on the dock) |
| CAM_TRIG | 10 | Keep low. The camera has no power-down pin (S12) |
| ACC_INT | 11 | LIS2DUX12 INT1, EXT1 double-tap wake, active low (on since S18, 04 §5i) |
| CAM D0–D6 / D7 | 12–18 / 21 | HM01B0 8-bit DVP on the LCD_CAM peripheral |
| CAM PCLK / VSYNC / HREF / MCLK | 38 / 39 / 40 / 41 | MCLK from LEDC, 6–24 MHz |
| NFC_IRQ | 42 | PTX30W status |
| CHG_CD | 47 | BQ25120A /CD: HIGH while awake on battery (I²C on), LOW in sleep (charges on the dock, Hi-Z on battery). Held in deep sleep |
| U0TX / U0RX | 43 / 44 | Factory console test pads |
| USB D− / D+ | 19 / 20 | Test pads only (factory flash) |

**Rev 0 → Rev A changes (found in Session 03):**

1. Rev 0 put the camera bus on "12–21", which includes **GPIO 19/20, the USB pins** used for factory flashing. Camera D7 moved to 21 and the control lines to 38–41.
2. The LIS2DUX12 tap wake (FW-09) had **no pin**. It takes GPIO 11, an RTC GPIO, so it can wake the chip from deep sleep.
3. The BQ25120A **/CD pin had no GPIO**. On battery the charger's I²C only works with /CD high, and with /CD high on the dock it stops charging, so it cannot be tied to a rail. It is now GPIO 47.
4. The VBAT_ADC divider is removed: the battery level comes from BQ25120A VBMON over I²C, which also removes the divider's ≈20 µA leak (FW-12 checks the register layout on the dev kit).

## 3. Power budget

| State | Current | Time per day | mAh per day |
|-------|---------|--------------|-------------|
| Deep sleep (S3 + RTC + LCD static + charger Iq) | ≈ 15 µA | 24 h | 0.36 |
| Wake: sense + Wi-Fi + TLS + pull (≈ 2.5 s @ 110 mA avg) | 110 mA | 96 × 2.5 s | 7.3 |
| Haptic + display refresh | 60 mA | 10 × 0.3 s | 0.05 |
| **Total at a 15-min poll** | | | **≈ 7.7 → about 6 days on 50 mAh** |
| At a 30-min poll | | | about 11 days |

Peak current is 300–350 mA during Wi-Fi TX calibration. See risk R1. Mitigations: 2 × 100 µF bulk capacitors on VBAT, TX power capped at 13 dBm, a cell rated ≥ 3C pulse.

## 4. PCB stack and rules

- 4 layers, **0.60 mm finished**, 1 oz outer / 0.5 oz inner, ENIG.
- **38.1 × 38.1 mm** outline, 5.05 mm corner radius (the shell's internal pocket minus 0.15 mm per side; corrected in Session 07, see 06 §2).
- **Board shape (Session 08): one 12.2 mm wide tongue under the Copy key.** The board stops at y = −10.2 mm on both sides of
  it, which leaves the motor, the camera and the two screw bosses in open space. Area: 1,200 mm² per side, after the LCD flex notch (S10).
- The outline is generated: `mech/pcb_outline.py` cuts it from the body CAD into [`pcb/lot-01-rev-a-outline.kicad_pcb`](../../hardware/lot-01/pcb/lot-01-rev-a-outline.kicad_pcb)
  with the antenna keep-out and the part positions on `Dwgs.User`. Never edit the outline in KiCad.
- Components on the **bottom side only**, except the Copy dome contact and the Wi-Fi antenna. The bottom side faces the battery zone (see 06 §3).
- Antenna keep-out: 4 × 8 mm corner with no copper on any layer, sitting under the glass window. The body allows 1.95 mm to the nearest steel, not 3 mm (06 §2, risk R3).
- 10 test pads at 2.0 mm pitch (S10): 3V3, GND, VBAT, EN, IO0, U0TX, U0RX, D−, D+, NFC_TEST.

## 5. PCBWay order spec (EVT, 10 boards)

| Field | Value |
|-------|-------|
| Service | PCB + **Turnkey PCBA** ([pcbway.com/pcb-assembly.html](https://www.pcbway.com/pcb-assembly.html)) |
| Layers / thickness | 4 / 0.6 mm |
| Min trace / space | 4 / 4 mil |
| Via | 0.2 mm drill, via-in-pad filled + capped (under the PICO LGA) |
| Surface | ENIG 2 µ″ |
| Solder mask | Matte black |
| Silkscreen | None on the top side |
| Assembly | Double-sided, X-ray on LGA56 and DSBGA |
| Panel | 2 × 5 panel with mouse-bites, 5 mm rails, fiducials |
| Files | Gerber RS-274X, drill, centroid (XY), BOM (MPN + LCSC #), assembly drawing |
| Extras | Separate FPC order: NFC loop, 0.12 mm polyimide, with stiffener |

## 6. Rev A netlist and electrical rule check (Session 04)

`python3 hardware/lot-01/tools/gen_netlist.py --check` builds the whole Rev A connectivity from
`rev-a-pinmap.csv` (MCU side) plus the power tree, peripherals and passives declared in the script. It writes:

- [`pcb/lot-01-rev-a.net`](../../hardware/lot-01/pcb/lot-01-rev-a.net): KiCad netlist ("E" S-expression), 63 parts, 57 nets (S13).
  Pins are **logical** datasheet names; schematic capture maps them to pads.
- [`pcb/lot-01-rev-a-nets.md`](../../hardware/lot-01/pcb/lot-01-rev-a-nets.md): readable net list, rail budget and ERC report.

The check fails on: a pin on two nets (short), an unconnected power/IO pin, a single-node net, a pin-map peer that is
not a real part, an open-drain/button net with no pull-up, an I²C address collision, a wake pin that is not an RTC GPIO,
and a rail whose peak load is above 80 % of its regulator. It runs in CI on every push (`.github/workflows/lot01-hardware.yml`).

**What it found in Session 04**

1. **3V3 rail over budget.** Rev 0 took 3V3 from the BQ25120A buck, which is rated 300 mA. The summed peak on 3V3
   (ESP32-S3 Wi-Fi TX ≈355 mA + haptic ≈110 mA + sensors/LCD/camera IO) is ≈505 mA. Rev A adds **U8 TPS62840**
   (750 mA, 60 nA Iq, 0.97 × 1.47 mm) from VBAT for 3V3, 67 % margin. The BQ25120A keeps charging, the battery NTC,
   VBMON and the 2.8 V LS/LDO for the camera's analog rail. (BOM +$1.30.)
2. **Reference designators disagreed** between the pin map and the BOM (RTC/NFC swapped, LCD and camera called J1/J2,
   test pads called J1). The pin map now uses BOM refs: U5 PTX30W, U6 RV-3028, DS1 LCD, CAM1 camera, TP1–TP10.
3. **Added from the check:** D1 BAT54C diode-OR for EXTCOMIN with R6 100 k pull-down; R11 100 k pull-down on /CD so
   a dead MCU still lets the dock charge (D1 was removed from the clock line in S12, §13); D2 TPD1E10B06 ESD on the COPY line (the steel key is touchable).

**Open warnings:** PTX30W pinout and I²C address (Q6) · camera IO voltage and standby current (§13) · screen supply at its limit (§13) · cell data to confirm with
the vendor (§12). Closed: TPS62840 ball C1 = EN and the antenna terminals (S11), /MR and /RESET (S10).

## 7. KiCad symbol library (Session 05)

`python3 hardware/lot-01/tools/gen_kicad_sym.py --check` writes
[`pcb/lib/lot01.kicad_sym`](../../hardware/lot-01/pcb/lib/lot01.kicad_sym) (KiCad 8 format) from the same part list as the
netlist: **18 symbols, 152 pins**, one per active part (U1–U8, DS1, CAM1, ANT1/2, M1, BT1, SW1, D1, D2, L1, L2).
Pin numbers equal the logical pin names in `lot-01-rev-a.net`, so a netlist import resolves every node; footprints map
those names to pads. The check confirms the file is a balanced S-expression, has no duplicate pins, and that every
netlist node has a symbol pin. CI also opens the library with the official `kicad/kicad:8.0` image
(`kicad-cli sym export svg`) and uploads the symbol drawings as the `lot01-symbols-svg` artifact.

Footprints: [`pcb/lib/footprint-status.md`](../../hardware/lot-01/pcb/lib/footprint-status.md) lists every land pattern,
which can come from the KiCad stock library and which must be drawn from a datasheet. No pad geometry has been guessed.

**Finding (Session 05): EXTCOMIN runs at 32 kHz on a fresh RTC.** The RV-3028-C7 leaves the factory with CLKOUT enabled
at 32.768 kHz (EEPROM Clkout = 0xC0). That reaches the LCD's EXTCOMIN, which expects about 1 Hz. Firmware
0.1.1 rewrites it to 1 Hz on the first boot (FW-03) and the factory test checks it (doc 08 §2). Rev B option: route
CLKOUT through a 0 Ω link so the board can be built without the RTC driving the panel before first flash.

**Correction (Session 08): the S07 board could not have been made.** It had closed holes for the motor and the camera, each
0.25 mm from the board edge. Strips of FR-4 need about 1 mm to survive routing. The outline script now rejects any strip
under 1.0 mm and any inside corner tighter than R0.5; the S07 shape is kept as a test that must fail. Both limits are
common practice, to be confirmed with PCBWay.

**SW1 (Session 08):** the netlist and symbol now name the Snaptron GX04200 dome. Its pads are not drawn yet: they need the
Snaptron land pattern. The KMR2 footprint is removed from `LOT01.pretty`.

## 8. Status

Pin map, netlist, symbols, schematic, outline and a board with all parts and nets are generated and checked by KiCad (S10).
Next: the 9 missing footprints, then routing (EVT).

## 9. Session 09: five configuration faults in Rev A

The connections passed every check, but settings made by a resistor or a strap pin were never compared with the datasheets.

| # | Fault | Effect | Fix |
|---|-------|--------|-----|
| 1 | U8 VSET tied to ground through 0 Ω | Selects **1.8 V**, not 3.3 V. The ESP32 would not start on any board | R12 = 267 k, 1 % |
| 2 | U8 inductor 0.47 µH | Outside TI's 1.5–2.9 µH range | L1 = 2.2 µH |
| 3 | 2 × 100 µF on the U8 output | Above the 40 µF limit | Both moved to VBAT; 22 µF on 3V3 |
| 4 | U8 always enabled from the battery | Charger ship mode could not switch the ESP32 off, so "< 1 µA" was not possible | U8 EN driven by the BQ25120A SYS rail (1.8 V; EN needs 1.1 V) |
| 5 | U7 strapped for an ERM motor; the BOM has an LRA | Weak or no buzz | LRA/ERM pin to 3V3 |

U8 also had a MODE pin that its 6-ball package does not have. `gen_netlist.py` now fails on each of these.
Fix 4 relies on the 1.8 V rail being on by default when the battery is connected. Confirm on the BQ25120A EVM (FW-17).

Sources: [TPS62840](https://www.ti.com/lit/ds/symlink/tps62840.pdf), [BQ25120A](https://www.ti.com/lit/pdf/SLUSD08),
[DRV2603](https://www.ti.com/lit/gpn/drv2603). They were read through search extracts, because ti.com is not reachable from
the sandbox. **Someone should open the TPS62840 table and pinout once before the PCB order.**

## 10. Placement (Session 09)

![Placement](../../hardware/lot-01/mech/img/placement.png)

All 63 parts fit: 61 on the underside beside the battery, the antenna and the Copy dome on the face side. They use 61 % of the free area (S12)
([report](../../hardware/lot-01/mech/placement-report.md)). The checker enforces board edges, the cell, height, the antenna
corner, overlaps and the distances that matter (regulator parts, decoupling). It does not check routing.

- **Connectors.** A standard Hirose FH12 LCD connector is too long for the space beside the cell. The placement assumes a
  low-profile 4.5 × 7.5 mm part for the LCD, chosen in S13 (§14), and 10 × 5 mm for the camera, not chosen yet.
- **Wi-Fi feed.** The ESP32 is 16 mm from the antenna. The 50 Ω track has to run up the right side between the charger and the cell.
- **Weather sensor.** 13.7 mm from the ESP32, and next to the charger. Take readings before Wi-Fi starts (the firmware does)
  and expect a warm offset while charging.

## 11. Session 10: a KiCad project, and what KiCad found

Open `hardware/lot-01/pcb/lot-01-rev-a.kicad_pro` in KiCad 8. [Schematic as PDF](pdf/LOT-01-SCHEMATIC-REV-A.pdf).

![Board, underside](../../hardware/lot-01/pcb/img/board-underside.png)

Seen from the underside. Blue: solder pads. Boxes without pads: parts whose footprint is still missing.

| File | Made by | Edit by hand? |
|------|---------|---------------|
| `lot-01-rev-a.kicad_sch` | `tools/gen_schematic.py` from the netlist | No |
| `lot-01-rev-a.kicad_pcb` | `tools/gen_board.py` from outline, placement and netlist | **Yes, for routing.** The script refuses to overwrite a board with tracks |
| `lot-01-rev-a.kicad_pro` | Design rules: 0.1 mm track and gap, 0.2 mm drill | Yes |

`tools/check_kicad.py` runs KiCad's own checks, here and in CI. Result: 0 electrical findings, all 55 multi-pin nets read back
from the drawing equal the netlist, 0 design rule violations. 112 connections are waiting to be routed (S13). More will appear
with the missing footprints; the 85 pins without pads are listed as expected gaps.

**Four faults it brought out:**

| # | Fault | Effect | Fix |
|---|-------|--------|-----|
| 1 | BQ25120A /MR was tied to /RESET | /RESET can pull /MR low. TI needs /MR high to enter ship mode, and a low /MR also wakes the chip from it. Units could have run down on the shelf | Both pins left open; /MR has its own pull-up to the battery. The netlist check now rejects any connection |
| 2 | The listed antenna (2450AT18A100) is 3.2 × 1.6 × 1.3 mm | Drawn as 1.6 × 0.8 mm; only 1.0 mm of height is free | 2450AT14A0100001T, 1.6 × 0.8 × 0.4 mm |
| 3 | Courtyard of U8 taken as 1.5 × 2.0 mm; the footprint needs 3.0 × 3.5 mm | Parts too close to assemble | Power section placed again |
| 4 | Test pads at 1.27 mm pitch; their courtyard is 2.0 mm | Too tight for ordinary spring pins | 2.0 mm pitch |

**This board cannot be ordered yet.** 9 parts have no pads: U1, U5, DS1, CAM1, SW1, ANT1, ANT2, M1, BT1.

Sources, read through search extracts: [BQ2512x schematic checklist](https://e2e.ti.com/support/power-management-group/power-management/f/power-management-forum/826735/bq25120a-bq2512x-schematic-review-checklist),
[BQ2512x FAQ](https://www.ti.com/lit/pdf/sluaah8), [2450AT14A0100001T](https://www.johansontechnology.com/docs/3822/2450AT14A0100001T-rev2.0.pdf),
[2450AT18A0100001E](https://www.johansontechnology.com/docs/3827/Antenna-2450AT18A0100001E-Rev4.0.pdf).

## 12. Session 11: the battery charger was set up wrongly

TI's pin table for the BQ25120A was read ball by ball for the first time. Comparing it with Rev A showed six faults.
**The first one is a battery safety fault.** Nothing has been built, so no hardware is affected.

| # | Fault in Rev A | Effect | Fix |
|---|----------------|--------|-----|
| 1 | R8 = 1 kΩ on ISET. Current = 200 / R8 | **200 mA into a cell of about 50 mAh, roughly 4C.** Such cells normally accept 1C at most: overheating and swelling risk | R8 = 4.99 kΩ: 38 to 42 mA, below 1C for every cell on the buying list |
| 2 | The battery temperature pin (TS) had only the NTC, no divider | TS sits near 0 V. The charger reads "too hot" and never charges | R13 14 kΩ from the charger input, R14 14.3 kΩ to ground |
| 3 | C12 = 1 µF on PMID | TI asks for at least 3 µF left after derating | 10 µF, 0603, 10 V |
| 4 | Pins LSCTRL and PG missing from the symbol | LSCTRL would float. It switches the camera rail, whose state after reset is pass-through: up to 4.2 V on a 2.8 V camera | LSCTRL to ground, PG open. Firmware sets 2.8 V before it switches the rail on (04 §5a) |
| 5 | Antenna terminal 2 tied to ground | Johanson lists it as NC. It is a solder anchor; grounding it can detune the antenna | Left open |
| 6 | LIS2DUX12 pins 5 and 7 missing from the symbol | Pin 7 (RES) would float; ST asks for ground | RES to ground, pin 5 open |

**Check on fault 2.** With TI's threshold table and a 10 kΩ, B 3380 NTC, the divider stops charging below 1.6 °C, halves the
current below 10.9 °C, lowers the charge voltage above 45.5 °C and stops above 60.6 °C. Those are the usual lithium limits.

`gen_netlist.py` now fails on each fault. `tests/netlist_rules_test.py` proves it for faults 1 to 5; fault 6 falls under the general check for open pins.

**Camera IO voltage (changed in S12, see §13).** The camera's IO supply is on 3.3 V. Himax recommends 3.0 V at most (absolute maximum
4.0 V). Hobby boards run it at 3.3 V, but that is outside the rating. Feeding it from the 2.8 V rail could let the I²C
pull-ups drive a camera that is switched off, which can block the bus. A Schottky diode in the supply is the smaller change. Decide on the dev kit.

**Footprints.** U3 uses KiCad's stock 12-pad LGA. U4 is TI's 20-ball pattern from KiCad with a fifth column on the same 0.4 mm grid,
because KiCad has no 25-ball version; its courtyard is 0.25 mm, tighter than KiCad's usual 1 mm for this kind of part.
For U1 the pad **numbers** are now known (`pcb/lib/u1-pads.csv`): 17 of 57 were read for the PICO-1 itself and all match the ESP32-S3
chip, which supplies the rest. The pad **sizes** still need Espressif's drawing.

**How far to trust this.** The values come from search extracts of the datasheets, not from opened PDFs. Open the BQ25120A pin table
(TI SLUSD08) once before the PCB order. Sources: [BQ25120A](https://www.ti.com/lit/ds/symlink/bq25120a.pdf),
[TPS62840](https://www.ti.com/lit/ds/symlink/tps62840.pdf), [LIS2DUX12](https://www.st.com/resource/en/datasheet/lis2dux12.pdf),
[2450AT14A0100001T](https://www.johansontechnology.com/docs/3822/2450AT14A0100001T-rev2.0.pdf),
[ESP32-S3-PICO-1](https://www.espressif.com/sites/default/files/documentation/esp32-s3-pico-1_datasheet_en.pdf),
[HM01B0](https://cdn.sparkfun.com/assets/7/f/c/8/3/HM01B0-MNA-Datasheet.pdf).

## 13. Session 12: screen, camera and clock read pin by pin

U2 (weather), U6 (clock), U7 (motor driver), DS1 (screen) and CAM1 (camera) were compared with their datasheets. Five faults:

| # | Fault in Rev A | Effect | Fix |
|---|----------------|--------|-----|
| 1 | The 1 Hz screen clock passed through a diode (D1) | Sharp needs the high level within 0.1 V of the supply. The diode loses about 0.2 V, so the panel might miss the clock and degrade | RTC output wired straight to the screen. GPIO8 joins through R15, 10 kΩ, as a backup |
| 2 | R6 = 100 kΩ from that clock to ground | Draws about 16 µA day and night, as much as the whole device in sleep (≈ 15 µA) | R6 = 1 MΩ: under 2 µA |
| 3 | Camera drawn with a power-down pin | No HM01B0 module pin table we found has one. Firmware could not have switched the camera off | GPIO 10 now drives the trigger pin, held low. The camera rests in standby |
| 4 | Camera part in the buying list was HM01B0-MNA-**00**FT870 | That version has a separate 1.5 V supply pin and another pin order. Our board has no 1.5 V | HM01B0-MNA-**01**FT870 |
| 5 | RTC backup pin tied straight to ground | Micro Crystal asks for 10 kΩ | R16 = 10 kΩ |

**Camera IO supply (open since S11).** D1 is now used here. It drops 3.3 V to about 3.0 V while the camera runs and about 3.1 V in
standby. Himax recommends 3.0 V at most, so this is close but not fully inside. C17 (1 µF) buffers it.

**No fault found** in the U2 connections. U7 with PWM tied high gives its full 2.2 V RMS, which turned out to be too much for the
motor (S13, §14).

`gen_netlist.py` now rejects faults 1, 2 and 5 and a camera IO supply taken straight from 3.3 V. `tests/netlist_rules_test.py` proves it.

**Still open, to measure on the dev kit (FW-18):**

- **Camera standby current.** Copies of the datasheet give 3, 25 or 142 µA. At 142 µA the battery lasts about 4.5 days instead of 6.
  If it is that high, Rev B needs a switch in the camera's IO supply.
- **Screen supply.** Sharp recommends 3.3 V at most and our rail is 3.3 V nominal, so half of the tolerance lies above it (absolute maximum 3.6 V).
  TI's regulator has lower steps, but the resistor value for them could not be read.
- **Screen clock rate.** Two copies of the Sharp datasheet allow 1 to 60 Hz; a third says 54 to 65 Hz. We use 1 Hz. Check which one matches the parts delivered.
- **Camera pins.** Only 15 of the 24 pins of the -01 version were readable. The connector cannot be drawn from that. Confirm the module size for the -01 version too: the CAD assumes 20.0 × 12.5 mm.

**Sources**, read through search extracts, not opened PDFs:
Sharp LS013B7DH03 ([DigiKey copy](https://media.digikey.com/pdf/Data%20Sheets/Sharp%20PDFs/LS013B7DH03_Spec.pdf), [Mouser copy](https://www.mouser.com/datasheet/2/365/LS013B7DH03%20SPEC_SMA-224806.pdf)),
Himax HM01B0-MNA ([-01](https://cdn.sparkfun.com/assets/b/3/e/8/e/HM01B0-MNA-Datasheet.pdf), [-00](https://mm.digikey.com/Volume0/opasdata/d220001/medias/docus/4886/HM01B0-MNA-00FT870.pdf)),
[RV-3028-C7](https://www.microcrystal.com/fileadmin/Media/Products/RTC/App.Manual/RV-3028-C7_App-Manual.pdf),
[DRV2603](https://www.ti.com/lit/gpn/DRV2603), [BME688](https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme688-ds000.pdf),
[BAT54C](https://www.mouser.com/datasheet/2/149/BAT54C-192576.pdf).

## 14. Session 13: motor voltage and screen connector

**The motor would have been overdriven.** The driver's PWM pin was tied to 3.3 V, which gives its full output of 2.2 V RMS. The 8 mm motor
is rated 1.8 V and must stay at or below 1.85 V. Every buzz would have been 19 % above that limit, with a shorter motor life as the likely result.

| # | Fault in Rev A | Fix |
|---|----------------|-----|
| 1 | U7 PWM tied to 3.3 V: 2.2 V RMS on a 1.85 V motor | PWM comes from GPIO 48, the last spare pin. The firmware asks for 1.70 V (89 % duty, `haptic.h`) |
| 2 | U7 enable has no pull-down | R17, 100 kΩ. Without it the motor could run while the ESP32 is in reset or being flashed |

TI's formula was garbled in every copy we could read. We use a straight line from 0 V at 50 % duty to 2.2 V at 100 %, which matches TI's
text. Test 4.4 in [document 10](10-BENCH-TEST-PLAN.md) measures it before a motor is soldered. The same change brakes the motor
at the end of each pulse, so a buzz should feel shorter and cleaner.

`gen_netlist.py` rejects both faults and `tests/netlist_rules_test.py` proves it.

**Motor chosen:** Vybronics VG0832012. It is 3.25 mm high, 0.05 mm more than the CAD assumed. The gap to the front plate is now 0.20 mm, or
0.09 mm by RSS. In the absolute worst case it misses the 0.05 mm target by 0.01 mm.

**Screen connector chosen:** Hirose FH34SRJ-10S-0.5SH(50), 7.0 × 3.8 × 1.0 mm. The three 10-pin connectors in KiCad's library
(Molex 54548, TE 1734839, Hirose FH12) need 11.1 to 11.7 mm, and only 9 mm is free beside the battery. The FH34 also has contacts on both sides,
so it works whichever side the screen cable has its contacts on. Two things are still open:

- **Pads.** The land pattern is a drawing in the Hirose catalogue, which the sandbox cannot open (Q14). It is not drawn from guesswork.
- **Pin order.** Folding the cable to the underside may put pin 1 at the other end. If that is wrong, all ten signals are mirrored.
  Test 2.4 settles it with a real screen, so the connector must not be routed before that.

**Not found again:** TI's resistor value for a 3.2 V supply, and camera pins 10 to 18. Both need the PDF.

Sources, read through search extracts: [DRV2603](https://www.ti.com/lit/gpn/DRV2603),
[VG0832012](https://www.vybronics.com/coin-vibration-motors/lra/v-g0832012),
[FH34SRJ](https://www.hirose.com/en/product/p/CL0580-1251-5-50), [FH34 catalogue](https://www.mouser.com/datasheet/2/185/ed_FH34_20191223-2302142.pdf).

## 15. Session 15: the Copy key leaves the boot pin

GPIO 0 decides how the ESP32-S3 starts. If it is low when the chip powers up, the chip waits for a firmware download and nothing else runs:
no screen, no buzz, no Wi-Fi. Since Session 03 the Copy key was on that pin, and pressing the key pulls it low.

| When | What would have happened |
|------|-------------------------|
| A finger on the key while a new unit goes on the dock for the first time | The unit does not start. It looks dead out of the box |
| The key held while the battery voltage dips (risk R1) | Same. A press starts Wi-Fi, and Wi-Fi is the highest load, so both come together |

The second case follows from Espressif's own code: in ESP-IDF 4.4.7 a voltage dip resets the whole S3 chip in hardware, with the same
reset code as a power-up (`brownout_caps.h`, `brownout_hal.c`, `reset_reasons.h`). It has not been tried on hardware.

**Fix: two signals change places.** The key goes to GPIO 7, which can also wake the chip. The screen's DISP line goes to GPIO 0. The chip pulls
that pin up by itself at power-up, the screen input does not pull it down, and the firmware keeps it high while asleep.
Test pad TP5 stays on GPIO 0, so the factory jig can still force a download.

No part was added or moved, and nothing was routed yet, so the change is free. `check_pinmap.py` and `gen_netlist.py` now reject a key or a
pull-down on GPIO 0, and `tests/netlist_rules_test.py` proves it.

Pull-up on DISP while the chip starts: the screen may show random dots for a moment at the very first power-up. Look for it in test 2.2.
