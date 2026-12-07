# LOT Pager · SQUARE-01 — Components Buying List (BOM)

**Doc:** HW-02 · **Rev:** 0.1 · **Date:** 2026-12-07

> **Prices are planning estimates (USD, @100–110 pcs), not quotes.** Supplier sites could not be
> reached from the build environment this session, so every link below is a **distributor search
> link** on the exact part number. That kind of link keeps working when product-page URLs change.
> Confirm stock, price, lifecycle and datasheet dimensions before ordering. Quantities include
> ~10 % spares (110 kits → 100 good units).

## A. Phase 1 — dev-kit prototype (buy now, ≈ $160)

Use these to prove firmware + LOT API on a breadboard before any custom PCB.

| Qty | Part | Why | Link |
|---|---|---|---|
| 2 | Espressif **ESP32-S3-DevKitC-1-N8R2** | Same MCU family as the product | [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-DevKitC-1-N8R2) |
| 2 | Adafruit **SHARP Memory Display breakout 1.3" (#3502)** | Same driver family as LS013B7DH03 | [Adafruit](https://www.adafruit.com/product/3502) |
| 2 | Adafruit **BME688 breakout (#5046)** | Weather + gas sensor | [Adafruit](https://www.adafruit.com/product/5046) |
| 2 | Adafruit **MAX17048 LiPo fuel gauge (#5580)** | Battery % | [Adafruit](https://www.adafruit.com/product/5580) |
| 2 | **BMI270** breakout (SparkFun SEN-22397 or equivalent) | Tap-to-wake | [SparkFun](https://www.sparkfun.com/search/results?term=BMI270) |
| 2 | **GC0308** DVP camera module, 24-pin FPC + adapter | Camera bring-up | [AliExpress search](https://www.aliexpress.us/w/wholesale-GC0308-camera-module.html) |
| 2 | TI **BQ51050BEVM-764** (Qi receiver + charger EVM) | Qi path validation | [TI](https://www.ti.com/tool/BQ51050BEVM-764) |
| 1 | Any **Qi 5 W transmitter pad** | Charge source | — |
| 4 | **LiPo 3.7 V 100 mAh** with PCM, JST-PH | Bench battery | [Adafruit 1570](https://www.adafruit.com/product/1570) |
| 4 | Coin **ERM vibration motor Ø8–10 mm** | Pager buzz | [Adafruit 1201](https://www.adafruit.com/product/1201) |
| 1 | Breadboard, jumpers, tactile switches | — | — |

## B. Production BOM — electronics (per unit, Rev A)

| Ref | Qty | Manufacturer · Part number | Function | Package | Est. $ @100 | Link |
|---|---|---|---|---|---|---|
| U1 | 1 | Espressif **ESP32-S3-MINI-1-N4R2** | MCU + Wi-Fi/BLE, 4 MB flash, 2 MB PSRAM, FCC modular cert | 15.4 × 20.5 × 2.4 mm | 3.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-MINI-1-N4R2) · [LCSC](https://www.lcsc.com/search?q=ESP32-S3-MINI-1-N4R2) |
| LCD1 | 1 | Sharp **LS013B7DH03** | 1.28" 128 × 128 memory LCD, SPI, reflective | FPC, < 1 mm | 13.00 | [DigiKey](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) · [Mouser](https://www.mouser.com/c/?q=LS013B7DH03) |
| U2 | 1 | Bosch **BME688** | Temp / RH / pressure / gas (AI-Studio) | LGA 3 × 3 × 0.93 | 9.50 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BME688) |
| U3 | 1 | Bosch **BMI270** | 6-axis IMU, on-chip gesture/tap | LGA 2.5 × 3 × 0.8 | 3.20 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BMI270) |
| U4 | 1 | TI **BQ51050BYFPR** | Qi v1.2 receiver + Li-ion charger, single chip | DSBGA-28 | 4.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BQ51050BYFPR) |
| U5 | 1 | Analog Devices **MAX17048G+T10** | Fuel gauge (ModelGauge, no sense resistor) | TDFN-8 2 × 2 | 2.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=MAX17048G%2BT10) |
| U6 | 1 | TI **TPS62840DLCR** | 3.3 V buck, 60 nA Iq, 750 mA | VSON-8 1.5 × 2 | 1.30 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS62840DLCR) |
| U7 | 1 | TI **TPS22916CYFPR** | Load switch for camera rail | WCSP-4 | 0.45 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS22916CYFPR) |
| CAM1 | 1 | GalaxyCore **GC0308** module, ≤ 3.0 mm, FPC | VGA camera, grayscale for ESP-DL | module | 3.50 | [AliExpress search](https://www.aliexpress.us/w/wholesale-GC0308-camera-module.html) · [LCSC (sensor)](https://www.lcsc.com/search?q=GC0308) |
| L1 | 1 | Würth Elektronik **WE-WPCC receiver coil, ≤ Ø25 mm, ≤ 0.6 mm incl. ferrite** | Qi RX coil (choose exact PN at EVT by inductance ≈ 10–12 µH) | flex | 3.00 | [Würth search](https://www.we-online.com/en/components/products/WE-WPCC) |
| FS1 | 1 | **Ferrite shield sheet** 0.1 mm, 30 × 30 mm (TDK IFL / Würth WE-FSFS) | Protect PCB/battery from Qi field | sheet | 0.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=WE-FSFS) |
| SW1 | 1 | Snaptron **metal dome Ø4 mm** (F-series) + dome retainer | Copy button, 0.3 mm travel | dome | 0.15 | [Snaptron](https://www.snaptron.com/) |
| M1 | 1 | **Coin ERM Ø8 × 2.0 mm**, 3 V (e.g. Vybronics / Jinlong) | Pager vibration | coin | 0.90 | [DigiKey](https://www.digikey.com/en/products/result?keywords=coin%20vibration%20motor%208mm) |
| Q1 | 1 | Diodes **DMG1012T-7** | ERM driver MOSFET | SOT-523 | 0.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=DMG1012T-7) |
| D1 | 1 | **1N4148WS** | ERM flyback | SOD-323 | 0.03 | — |
| D2 | 1 | Nexperia **PESD5V0S1UL** | ESD on test pads / button | SOD-882 | 0.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=PESD5V0S1UL) |
| BT1 | 1 | **LiPo 3.7 V ≈ 80 mAh, 2.0 × 22 × 30 mm, PCM, UN38.3 report** (Grepow / PKCELL / AKM — custom size) | Battery | pouch | 4.50 | [Grepow](https://www.grepow.com/) |
| J1 | 1 | **FPC connector 10-pin 0.5 mm, 0.9 mm height** (Hirose FH34SRJ-10S-0.5SH) | LCD | FPC | 0.55 | [DigiKey](https://www.digikey.com/en/products/result?keywords=FH34SRJ-10S-0.5SH) |
| J2 | 1 | **FPC connector 24-pin 0.5 mm, ≤ 1.0 mm** (Hirose FH34SRJ-24S-0.5SH) | Camera | FPC | 0.70 | [DigiKey](https://www.digikey.com/en/products/result?keywords=FH34SRJ-24S-0.5SH) |
| TP | 8 | **Test pads** Ø1.0 mm (VBAT, GND, 3V3, EN, IO0, D+, D−, TX) | Factory flash/test via pogo jig | pad | — | — |
| C/R | ~35 | 0201/0402 passives (MLCC X5R/X7R, 1 % R) | Decoupling, pull-ups, BQ51050B network | 0201/0402 | 1.20 | — |
| **Subtotal electronics** | | | | | **≈ 53** | |

## C. Production BOM — mechanical (per unit)

| Ref | Qty | Item | Spec | Est. $ @100 | Source |
|---|---|---|---|---|---|
| MECH-A | 1 | **Back shell (Part A)** | 316L, CNC, 40 × 40 mm, wall 0.5, floor 0.5, **No. 8 mirror polish** outside | 28.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/manufacture/?type=2) |
| MECH-B | 1 | **Front bezel (Part B)** | 316L, CNC, 0.8 mm, window + Ø3.0 camera hole + Ø4.5 button hole, bead-blast satin | 18.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/manufacture/?type=2) |
| MECH-C | 1 | **Button cap** | 316L, Ø4.3 × 0.8 mm, flange retained | 2.50 | PCBWay CNC |
| GL1 | 1 | **Cover glass** | 0.55 mm chemically strengthened alumino-silicate, black silk-screen mask, AR coat optional, camera hole clear | 3.50 | cover-glass vendors on [Alibaba search](https://www.alibaba.com/trade/search?SearchText=custom+cover+glass+0.55mm+chemically+strengthened) |
| ADH1 | 1 | **Glass-to-bezel adhesive** die-cut 0.15 mm (tesa 61395 or 3M 300LSE) | waterproof bond | 0.40 | [tesa](https://www.tesa.com/) |
| ADH2 | 1 | **Shell-to-bezel adhesive** die-cut ring 0.1 mm (3M 9471LE) + 4 snap tabs | serviceable with heat | 0.30 | [3M](https://www.3m.com/) |
| VENT1 | 1 | **ePTFE vent membrane** Ø3 mm (Gore PolyVent / Saati) over 0.6 mm hole | BME688 air path, IP54 | 0.80 | [Gore](https://www.gore.com/products/categories/venting) |
| FOAM | 1 | 0.2 mm PORON foam pad | battery cushion | 0.10 | — |
| **Subtotal mechanical** | | | | **≈ 54** | |

## D. Charger — LOT Puck (per unit)

| Item | Spec | Est. $ | Source |
|---|---|---|---|
| **Qi 5 W transmitter board**, USB-C in, certified module (A11 coil) | Off-the-shelf, Ø ≤ 50 mm | 6.00 | [AliExpress search](https://www.aliexpress.us/w/wholesale-qi-transmitter-module-5w-usb-c.html) |
| Puck body | Aluminium 6061, CNC, Ø60 × 8 mm, 40.4 × 40.4 × 1.2 mm locating recess, bead-blast + anodize silver | 9.00 | PCBWay CNC |
| Top window | 1.0 mm PC/glass disc (Qi passes; metal would not) | 0.80 | — |
| Silicone feet + USB-C cable 1 m | — | 1.50 | — |
| **Subtotal** | | **≈ 17** | |

## E. PCB fabrication + assembly (PCBWay)

| Item | Spec | Est. for 110 |
|---|---|---|
| PCB | 4-layer FR-4, **0.6 mm**, 30 × 36 mm outline, ENIG, 0.1 mm trace/space, via-in-pad for DSBGA | $180–260 |
| Stencil | Steel, framed | $30 |
| PCBA | Turnkey (PCBWay sources passives; consign U1, U2, U4, LCD, coil, battery) | $1,100–1,600 incl. setup |
| X-ray | For DSBGA (U4) and LGA (U2, U3) | often included; confirm |

## F. Cost roll-up — 100-unit run (planning)

| Bucket | Per unit | × 110 kits |
|---|---|---|
| Electronics (B) | 53 | 5,830 |
| Mechanical (C) | 54 | 5,940 |
| Charger (D) | 17 | 1,870 |
| PCB + PCBA (E), amortised | 14 | 1,540 |
| Packaging + printed quick-start card | 6 | 660 |
| Freight + duties (est. 12 %) | — | 1,900 |
| **Unit-variable total** | **≈ 161 per kit** (≈ 177 per good unit) | **≈ 17,740** |
| NRE: FCC Part 15B + modular-integration check | | 3,000–6,000 |
| NRE: UN38.3 / MSDS (skip if cell supplier provides report) | | 0–3,500 |
| NRE: EVT + DVT prototype rounds (2 × 5–20 units) | | 3,000–5,000 |
| **Program total (planning range)** | | **≈ $24k – $32k** |
