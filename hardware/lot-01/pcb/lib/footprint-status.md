# LOT-01 Rev A · footprint status (Session 06)

Symbols: `lot01.kicad_sym` (generated, 19 symbols). Each footprint below maps the logical pin names used as symbol pin
numbers to physical pads. **No pad geometry is guessed:** a footprint is drawn only from the vendor's land pattern.

| Ref | Part | Footprint name in netlist | Source | State |
|-----|------|---------------------------|--------|-------|
| U1 | ESP32-S3-PICO-1-N8R8 | `LOT01:LGA56_7x7` | Espressif PICO-1 datasheet §"PCB land pattern" + Espressif KiCad library (espressif/kicad-libraries) | ⬜ import from Espressif lib, rename pads to IOxx names |
| U2 | BME688 | `LOT01:LGA8_3x3` | KiCad 8 stock `Package_LGA:Bosch_LGA-8_3x3mm_P0.8mm_ClockwisePinNumbering` | ✅ S06, pads CSB/GND×2/SCK/SDI/SDO/VDD/VDDIO |
| U3 | LIS2DUX12 | `LOT01:LGA12_2x2` | ST datasheet land pattern (LGA-12 2 × 2 × 0.74 mm) | ⬜ draw |
| U4 | BQ25120A | `LOT01:DSBGA25` | TI YFP 25-ball DSBGA, 0.4 mm pitch: TI land pattern | ⬜ draw (or TI's Ultra Librarian export) |
| U5 | PTX30W | `LOT01:WLCSP` | Renesas datasheet: not yet in hand | 🔴 blocked on Q6 |
| U6 | RV-3028-C7 | `LOT01:C7_3.2x1.5` | Micro Crystal C7 package drawing | ⬜ draw |
| U7 | DRV2603 | `LOT01:QFN10_2x2` | TI RUN 10-pin 2 × 2 mm | ⬜ draw |
| U8 | TPS62840 | `LOT01:DSBGA6` | TI YBG 6-ball DSBGA | ⬜ draw |
| DS1 | LS013B7DH03 | `LOT01:FPC10_0.5` | Sharp spec: 10-pin FPC, mates a 0.5 mm FFC connector (pick connector, then its stock footprint) | ⬜ choose connector |
| CAM1 | HM01B0-MNA module | `LOT01:FPC_module` | Module vendor FPC drawing | ⬜ choose module vendor |
| SW1 | C&K KMR221G | `LOT01:KMR2` | KiCad 8 stock `Button_Switch_SMD:SW_Push_1P1T_NO_CK_KMR2` | ⚠️ S06 footprint is valid, but the part is too tall for the body (S07, doc 06 §2 M-1). Replace with a Ø5 mm dome contact once the MPN is chosen (Q11) |
| D1 | BAT54C | `LOT01:SOT-523` | KiCad 8 stock `Package_TO_SOT_SMD:SOT-523` | ✅ S06, pads A1/A2/K (check the chosen MPN's pinout, e.g. BAT54CT) |
| D2 | TPD1E10B06 | `LOT01:0402` | KiCad 8 stock `Diode_SMD:D_0402_1005Metric` | ✅ S06, pads IO/GND (part is bidirectional) |
| ANT1 | Johanson 2450AT18A100 | `LOT01:0603` | Johanson layout note (needs the keep-out + matching pads) | ⬜ draw with keep-out |
| ANT2 | NFC loop FPC | `LOT01:FPC` | Custom: designed with the PTX30W antenna guide | 🔴 blocked on Q6 |
| M1, BT1 | LRA, Li-Po | `LOT01:pads` | Solder pads sized to the parts' tabs | ⬜ after part samples |
| L1, L2 | Murata DFE201610P (0806) | `LOT01:0806` | KiCad 8 stock `Inductor_SMD:L_Murata_DFE201610P` (no generic L_0806 in KiCad 8) | ✅ S06, pads 1/2 |
| R*, C* | 0402 / 0805 | stock `Device:R/C` | KiCad stock | ✅ no work |
| TP1–TP10 | Test pads | `LOT01:TP_1.0mm` | KiCad 8 stock `TestPoint:TestPoint_Pad_D1.0mm` | ✅ S06 |

Count: **6 ✅ + 1 ⚠️** (R/C + 6 built, SW1 to be replaced) · 9 ⬜ (vendor-drawn or part choice) · 2 🔴 (PTX30W chip + NFC loop, both wait on Q6).

## How LOT01.pretty is built (Session 06)

`tools/build_footprints.py` copies each stock footprint from the official `kicad/kicad:8.0` image byte for byte,
renames it to the netlist name and renames pads to the logical pin names, then checks every footprint's pad set
against its symbol's pins in `lot01.kicad_sym`. CI (`kicad` job) rebuilds it with `--check`, so the committed
`LOT01.pretty/` must match a fresh build, and `kicad-cli fp export svg` must open all of them.
Next: vendor land patterns for U1 (Espressif library), U3, U4, U6, U7, U8.
