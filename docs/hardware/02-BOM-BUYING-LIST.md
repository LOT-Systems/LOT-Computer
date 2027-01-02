# 02 · Bill of materials and buying list: LOT-01

Prices are **estimates in USD as of December 2026** at the quantities shown. Confirm stock and price at checkout.
Links marked ✓ were checked this session. Links marked 🔎 are distributor searches, so you choose the reel or tape.
Quantity for the run = 110 (100 units + 10 % spare/yield).

## A. Phase 1 dev kit (corrected in Session 13, motion sensor added in Session 18)

**Do not order the earlier list.** Its XIAO ESP32-S3 Sense cannot run our firmware: its own camera already uses GPIO 10–18, 38–40, 47 and 48,
which LOT-01 needs for other things. Its Adafruit screen #3502 has 168 × 144 pixels, not 128 × 128, so it would not test our panel.
What each part is for: [10 · Bench test plan](10-BENCH-TEST-PLAN.md).

**Kit 1: screen, sensor, website, battery life (about $111, plus $100 for the power meter if you do not own one)**

| Item | Why | Link | Est. |
|------|-----|------|------|
| ESP32-S3-DevKitC-1-**N8R8**, version 1.1 | Same chip and memory as LOT-01, all our pins on the headers | [adafruit.com/product/5336](https://www.adafruit.com/product/5336) | $20 |
| **2 × Sharp LS013B7DH03** | The real screen: settles rotation, cable side and clock. Ask for its status at the same time (Q16) | [DigiKey](https://www.digikey.com/en/products/detail/sharp-microelectronics/LS013B7DH03/5300387) | $27 |
| 10-pin 0.5 mm FPC adapter to 2.54 mm, **with connector** | Connects the screen to a breadboard | 🔎 [DigiKey "FPC 0.5mm 10 adapter"](https://www.digikey.com/en/products/result?keywords=FPC%200.5mm%2010%20position%20adapter) | $5 |
| Bosch BME688 breakout | Weather and AI gas | [adafruit.com/product/5046](https://www.adafruit.com/product/5046) | $20 |
| RV-3028 clock breakout | Drives the screen clock. Ask the seller whether CLKOUT is brought out | [pishop.us](https://www.pishop.us/product/rv3028-real-time-clock-rtc-breakout/) | $15 |
| ST **STEVAL-MKI238A** (LIS2DUX12 adapter, added in S18) | Motion sensor: double tap and face-down | [ST eStore](https://estore.st.com/en/steval-mki238a-cpn.html), also DigiKey and Mouser | $16 |
| Breadboard, jumper wires, one push button, 10 kΩ, 1 µF | Wiring. The button is the Copy key (S15) | any | $8 |
| Nordic PPK2 (if not owned) | Current measurement | 🔎 [DigiKey "PPK2"](https://www.digikey.com/en/products/result?keywords=nRF-PPK2) | $100 |

**Kit 2: charger and motor (about $145)**

| Item | Why | Link | Est. |
|------|-----|------|------|
| TI BQ25120AEVM | Charge current, ship mode, power-on. The part of the board where most faults were found | [DigiKey](https://www.digikey.com/en/products/detail/texas-instruments/BQ25120AEVM/8105811) | $120–140 |
| 3.7 V LiPo, 100 mAh | For the board above | [adafruit.com/product/1570](https://www.adafruit.com/product/1570) | $6 |
| 2 × Vybronics VG0832012 | The motor for the first board | [DigiKey](https://www.digikey.com/en/products/detail/vybronics-inc/VG0832012/7364317) | $6 |

**Kit 3: wireless charging.** Renesas PTX130W/PTX30W kit: [renesas.com/PTX30W](https://www.renesas.com/en/products/ptx30w?tab=boards-kits), price on request (Q6).

Prices come from search copies of the shop pages and may be out of date.

## B. Production BOM per unit (LOT-01 rev B, ×110)

| Ref | Part | Function | Package / size | Link | Unit est. | ×110 |
|-----|------|----------|----------------|------|-----------|------|
| U1 | **ESP32-S3-PICO-1-N8R8** | MCU + Wi-Fi/BLE, 8 MB flash + 8 MB PSRAM | LGA56 7×7 mm | [datasheet](https://documentation.espressif.com/esp32-s3-pico-1_datasheet_en.html) ✓ · 🔎 [LCSC](https://www.lcsc.com/search?q=ESP32-S3-PICO-1-N8R8) | $4.20 | $462 |
| DS1 | **Sharp LS013B7DH03** | 1.28″ 128×128 memory LCD, silver reflective. **Supply risk (S12): Mouser lists it as obsolete, DigiKey as active, 20–28 weeks lead time. See R19** | about 26.6 × 30.3 × 0.745 mm | [DigiKey 425-2903-ND](https://www.digikey.com/en/products/detail/sharp-microelectronics/LS013B7DH03/425-2903-ND/5300387) ✓ | $13.50 | $1,485 |
| CAM1 | **Himax HM01B0-MNA-01FT870** module (S12). **Do not buy -00FT870:** it needs a separate 1.5 V supply | 320×320 always-on vision camera, < 2 mW | 20.0 × 12.5 mm with flex, 3.39 mm high | 🔎 [DigiKey](https://www.digikey.com/en/products/result?keywords=HM01B0-MNA-01FT870) · [SparkFun 15570](https://www.sparkfun.com/products/15570) (check the version and stock) | $9.00 | $990 |
| U2 | **Bosch BME688** | Weather: T / RH / pressure + AI gas (BSEC2) | LGA 3×3×0.93 mm | [LCSC C3664478](https://www.lcsc.com/product-detail/Temperature-and-Humidity-Sensor_Bosch-Sensortec-BME688_C3664478.html) ✓ | $7.50 | $825 |
| U3 | **ST LIS2DUX12** | Accelerometer with on-chip ML core (tap / pick-up wake) | LGA 2×2×0.74 mm | 🔎 [DigiKey](https://www.digikey.com/en/products/result?keywords=LIS2DUX12TR) | $1.90 | $209 |
| U4 | **TI BQ25120A** | LiPo charger + buck 1.8/3.3 V + LDO + button reset | DSBGA-25 2.5×2.5 mm | [ti.com/product/BQ25120A](https://ti.com/product/BQ25120A) ✓ | $2.10 | $231 |
| U5 | **Renesas PTX30W** | NFC wireless-charging listener (up to 1 W) | WLCSP | [renesas.com/PTX30W](https://www.renesas.com/en/products/ptx30w) ✓ | $2.50 | $275 |
| U6 | **Micro Crystal RV-3028-C7** | RTC 45 nA; 1 Hz CLKOUT drives LCD VCOM in sleep | 3.2×1.5 mm | 🔎 [DigiKey](https://www.digikey.com/en/products/result?keywords=RV-3028-C7) | $2.40 | $264 |
| U7 | TI DRV2603, strapped for an LRA motor since S09 (or N-MOSFET + diode) | LRA/ERM haptic driver | QFN 2×2 mm | 🔎 [DigiKey](https://www.digikey.com/en/products/result?keywords=DRV2603RUNR) | $1.10 | $121 |
| M1 | **Vybronics VG0832012** LRA (S13): 8.0 × 3.25 mm, wire leads, rated 1.8 V RMS, **1.85 V maximum**. An ERM coin motor needs the U7 strap changed | Pager buzz | Ø8 mm | [DigiKey](https://www.digikey.com/en/products/detail/vybronics-inc/VG0832012/7364317) | $2.30 | $253 |
| J1 | **Hirose FH34SRJ-10S-0.5SH(50)** (S13): 7.0 × 3.8 × 1.0 mm, contacts on both sides | Screen connector (at DS1 on the board) | 0.5 mm, 10 pins | [Hirose](https://www.hirose.com/en/product/p/CL0580-1251-5-50) | $0.80 | $88 |
| SW1 | **Metal dome, 4 mm: Snaptron GX04200** (candidate, S08), 0.23 mm high, 0.19 mm travel, 200 gf, 2 M presses. Replaces C&K KMR2, which does not fit (06 §2) | Copy button under the steel cap | 4.0 × 4.0 mm | [DigiKey GX04200](https://www.digikey.com/en/products/detail/snaptron/GX04200/20376515) | $0.45 | $50 |
| ANT1 | **Johanson 2450AT14A0100001T** (S10). Do not buy 2450AT18A100: it is 3.2 × 1.6 × 1.3 mm and does not fit | Wi-Fi/BLE, under the glass | 1.6 × 0.8 × 0.4 mm | [DigiKey](https://www.digikey.com/en/products/detail/johanson-technology-inc/2450AT14A0100001T/7943534) | $0.60 | $66 |
| ANT2 | NFC WLC loop: PCB-trace/FPC ring around the display | 13.56 MHz charging and data | FPC 0.12 mm | Custom (PCBWay FPC) | $1.20 | $132 |
| BT1 | Li-Po **2.00 mm MAXIMUM thickness (06 §4a) × 18 × 30 mm, 45–60 mAh, ≥ 3C pulse, 1C charge**, PCM + **NTC 10 kΩ at 25 °C, B ≈ 3380** (S11) | Battery | custom pouch | Quote: Grepow / UFine / CM Batteries ([example 2 mm cells](https://www.ufinebattery.com/products/3-7-v-30mah-ultra-thin-battery-012323) ✓) | $4.50 | $495 + about $600 tooling |
| U8 | **TI TPS62840** (Rev A, Session 04) | 3V3 rail buck, 750 mA, 60 nA Iq, from VBAT. Replaces the BQ25120A 300 mA buck as the 3V3 source: Wi-Fi peak is ≈505 mA | DSBGA-6 0.97×1.47 mm | 🔎 [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS62840) | $0.95 | $105 |
| L1 / L2 | Murata DFE201610P series: 2.2 µH for both U8 and U4 (S09) | Buck inductors | 0806 (2.0 × 1.6 × 1.0 mm) | 🔎 Murata / LCSC (S06: fixed for the stock footprint) | $0.30 | $33 |
| D1 | BAT54C dual Schottky | Lowers the camera IO supply (S12) | SOT-523 | 🔎 LCSC basic | $0.05 | $6 |
| TP1–TP10 | 10 test pads, 1.0 mm, 2.0 mm pitch (S10) (no connector) | Factory flash/test: 3V3, GND, VBAT, EN, IO0 (boot pin, on the screen DISP line since S15), U0TX, U0RX, D−, D+, NFC_TEST | pads | — | $0 | $0 |
| — | Passives, ESD (TPD1E10B06), crystal-less (PICO has its own), 2 × 100 µF 0805 X5R on VBAT, 22 µF 0603 on 3V3, 10 µF 0603 at U8, **267 k 1 % at U8 VSET**. S11, all 1 %: **R8 4.99 k** (charge current), **R13 14 k, R14 14.3 k** (battery temperature). **C12 10 µF 0603 10 V**. S12: R6 1 M, R15 and R16 10 k, C17 1 µF. S13: R17 100 k | Support | 0201/0402/0805 | 🔎 LCSC basic parts | $2.80 | $308 |
| PCB | 4-layer, **0.6 mm**, 1 oz, ENIG, 38.1 × 38.1 mm with a 12.2 mm tongue (open to the edge at camera and motor), via-in-pad | Main board | — | [PCBWay PCB quote](https://www.pcbway.com/orderonline.aspx) | $6.00 | $660 |
| PCBA | PCBWay turnkey assembly, double-sided | Assembly | — | [PCBWay PCBA](https://www.pcbway.com/pcb-assembly.html) | $14.00 | $1,540 |
| GL1 | 0.55 mm chemically strengthened glass (or 0.5 mm sapphire), printed black mask; plus a Ø3.9 mm camera lens disc | Face window | 36.6 × 28.4 mm | Custom cover-glass vendor | $3.50 | $385 |
| H1 | **Back shell**: 316L CNC, mirror-polished outside (Ra ≤ 0.05 µm) | Polished side | 40×40×4.0 mm tub ([STEP](../../hardware/lot-01/mech/step/)) | [PCBWay CNC 316/316L](https://www.pcbway.com/rapid-prototyping/cnc-machining/metal/stainless-steel/Stainless-steel-316-316L/) ✓ + polish via 3dcnc@pcbway.com | $32.00 | $3,520 |
| H2 | **Front plate**: 316L CNC, bead-blasted, window pocket, key bore, lens seat | Face side | 40×40×1.0 mm + tongue | same | $18.00 | $1,980 |
| H3 | 316L button cap, Ø5 × 1.0 mm, polished | Copy key | — | same | $2.00 | $220 |
| H4 | M1.0 × 2.5 Torx screws, 316 SS (×2) + tongue, or laser-weld | Joins the 2 parts | — | 🔎 [McMaster "M1 screw"](https://www.mcmaster.com/products/screws/thread-size~m1/) | $0.40 | $44 |
| H5 | ePTFE vent membrane, Ø3 mm (e.g. Gore PolyVent) | BME688 breathes, keeps dust out | — | 🔎 [DigiKey "PolyVent"](https://www.digikey.com/en/products/result?keywords=gore%20vent) | $0.60 | $66 |
| H6 | Die-cut PSA, foam, Kapton, NFC ferrite sheet 0.1 mm | Internal stack | — | Custom die-cut | $1.20 | $132 |
| **Device subtotal** | | | | | **≈ $135** | **≈ $15.0k** |

## C. LOT Dock: wireless charger (×110)

| Ref | Part | Link | Unit est. |
|-----|------|------|-----------|
| U1 | Renesas PTX130W NFC WLC poller | [renesas.com/PTX130W](https://www.renesas.com/en/products/ptx130w) ✓ | $3.50 |
| U2 | USB-C 5 V sink (CC resistors) + ESD + LDO | 🔎 LCSC basic | $1.20 |
| ANT | 35 mm PCB loop antenna + ferrite | PCB | $0.80 |
| PCB+PCBA | 2-layer, 45 × 45 mm, PCBWay | [PCBWay](https://www.pcbway.com/pcb-assembly.html) | $6.00 |
| Body | 6061 aluminium puck, bead-blast + clear anodize, felt top (or 316L to match) | PCBWay CNC | $14.00 |
| Cable | USB-C to USB-C 1 m, braided | Vendor | $2.50 |
| **Dock subtotal** | | | **≈ $28** |

## D. Packaging and documents (×110)

| Item | Unit est. |
|------|-----------|
| Rigid box, foam insert, silver foil LOT mark | $4.50 |
| Printed quick-start card (from `pdf/09-USER-MANUAL.pdf`) | $0.40 |
| Serial / QR pairing card | $0.20 |

## E. Total for the 100-unit run (estimate)

| Bucket | Est. |
|--------|------|
| 110 devices | $15.0k |
| 110 docks | $3.1k |
| Packaging | $0.6k |
| NRE: battery tooling, glass tooling, test jig, fixtures | $2.5k |
| EVT + DVT prototypes | $11.5k |
| Certification (FCC 15C + CE RED; see risk R2) | $10–20k |
| **Run total** | **≈ $42–52k → $420–520 per delivered unit**, including certification |

Without certification (closed beta under FCC §2.803 limits; check with counsel), the total is about $32k, about $320 per unit.
