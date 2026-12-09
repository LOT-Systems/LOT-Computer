<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Components Buying List (BOM)

**Doc:** LOT-HW-02-BOM · **Rev:** A (2026-12-09) · **Quantity basis:** 100 units + 10 % attrition = **110 sets**

> **About prices:** prices are engineering estimates for 100–250 pcs at the end of 2026. They were **not** checked live: the distributor sites couldn't be reached from the build environment. Get a real quote before ordering. The links go to distributor search pages, which stay valid when SKUs are revised. Use PCBWay's "Consigned + Turnkey" PCBA quote to have them source the passives.

## A. Electronics (on the PCBA)

| Ref | Function | Part (MPN) | Qty/unit | Est. unit USD @110 | Ext. USD | Buy link |
|---|---|---|---|---|---|---|
| U1 | MCU + Wi-Fi/BLE + 8 MB flash + 8 MB PSRAM | Espressif **ESP32-S3-PICO-1-N8R8** (7×7×1.4 mm LGA) | 1 | 4.50 | 495 | [LCSC](https://www.lcsc.com/search?q=ESP32-S3-PICO-1-N8R8) · [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-PICO-1-N8R8) |
| DS1 | Display, 1.28" 128×128 reflective, always-on | Sharp **LS013B7DH03** Memory LCD (0.74 mm glass) | 1 | 11.00 | 1 210 | [DigiKey](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) · [Mouser](https://www.mouser.com/c/?q=LS013B7DH03) |
| J1 | Display FPC connector, 10-pin 0.5 mm | Hirose **FH12-10S-0.5SH** | 1 | 0.60 | 66 | [DigiKey](https://www.digikey.com/en/products/result?keywords=FH12-10S-0.5SH) |
| CAM1 | Camera, VGA ultra-low-power | Himax **HM0360** module, z ≤ 3.0 mm, FPC (Arducam/Himax partner) | 1 | 9.00 | 990 | [Arducam search](https://www.arducam.com/?s=HM0360) · [Himax](https://www.himax.com.tw/products/cmos-image-sensor/always-on-vision-sensors/) |
| U2 | Weather / air AI sensor (T, RH, P, gas + AI) | Bosch **BME688** | 1 | 8.50 | 935 | [Mouser](https://www.mouser.com/c/?q=BME688) · [DigiKey](https://www.digikey.com/en/products/result?keywords=BME688) |
| U3 | AI smart-sensor IMU (self-learning gestures) | Bosch **BHI260AP** | 1 | 7.50 | 825 | [Mouser](https://www.mouser.com/c/?q=BHI260AP) |
| U4 | Ambient light (auto front-light off, presence) | Vishay **VEML6035** | 1 | 0.90 | 99 | [DigiKey](https://www.digikey.com/en/products/result?keywords=VEML6035) |
| U5 | Qi receiver + Li-ion charger | TI **BQ51050B** (YFP/RHL) | 1 | 3.20 | 352 | [TI](https://www.ti.com/product/BQ51050B) · [DigiKey](https://www.digikey.com/en/products/result?keywords=BQ51050B) |
| L1 | Qi Rx coil, ≤ 0.6 mm with ferrite, ~20 mm | Würth **WE-WPCC** receiver series (pick from the 7603xx catalogue) | 1 | 3.50 | 385 | [Würth](https://www.we-online.com/en/components/products/WE-WPCC) |
| U6 | 3V3 buck, 60 nA Iq | TI **TPS62840** | 1 | 1.10 | 121 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS62840) |
| U7 | Fuel gauge | Analog Devices **MAX17048G+** | 1 | 1.60 | 176 | [DigiKey](https://www.digikey.com/en/products/result?keywords=MAX17048G) |
| U8 | Haptic driver (LRA/ERM) | TI **DRV2605L** | 1 | 1.70 | 187 | [DigiKey](https://www.digikey.com/en/products/result?keywords=DRV2605L) |
| M1 | Pager buzz: coin ERM, ≤ 2.0 mm | Vybronics **VC0820** class, 8 mm coin | 1 | 1.20 | 132 | [Vybronics](https://www.vybronics.com/coin-vibration-motors) |
| SW1 | COPY key: 4 mm metal snap dome | Snaptron **F04** series | 1 | 0.15 | 17 | [Snaptron](https://www.snaptron.com/) |
| ANT1 | 2.4 GHz chip antenna | Johanson **2450AT18A100** | 1 | 0.40 | 44 | [DigiKey](https://www.digikey.com/en/products/result?keywords=2450AT18A100) |
| Y1 | 40 MHz crystal (for the SiP) | 2016 package, ±10 ppm | 1 | 0.25 | 28 | [LCSC](https://www.lcsc.com/search?q=40MHz%202016) |
| ESD | ESD on the COPY key and FPC | TI **TPD1E10B06** | 2 | 0.15 | 33 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPD1E10B06) |
| TP | Test pads (pogo bed-of-nails) | none (copper) | 8 | — | — | — |
| — | Passives (0201/0402), about 55 parts | PCBWay turnkey | 1 lot | 1.80 | 198 | [PCBWay PCBA](https://www.pcbway.com/pcb-assembly.html) |

**Electronics subtotal ≈ USD 57 / unit** (about 6 290 for 110 sets)

## B. Power cell

| Ref | Part | Spec | Est. USD | Link |
|---|---|---|---|---|
| BT1 (5.0 mm build) | Custom LiPo **162530** | 1.6 × 25 × 30 mm, ~70 mAh, PCM + NTC, 30 mm flex tail | 3.50 | [PCBWay parts sourcing](https://www.pcbway.com/) · [Grepow](https://www.grepow.com/) · [Alibaba: 162530 lipo](https://www.alibaba.com/trade/search?SearchText=162530+lipo) |
| BT1 (6.0 mm build) | LiPo **262530** | 2.6 × 25 × 30 mm, ~140 mAh | 3.00 | [Alibaba: 262530 lipo](https://www.alibaba.com/trade/search?SearchText=262530+lipo) |

UN38.3 test report and MSDS are **mandatory** for air freight from PCBWay. Ask the cell vendor for them up front.

## C. Mechanical: two-part stainless body (PCBWay CNC)

| Ref | Part | Material / finish | Est. USD | Link |
|---|---|---|---|---|
| MECH-A | Front frame + side walls, 40 × 40, 0.5 mm walls, windows for the display, camera and light sensor, COPY key bore, 0.3 mm RF/Qi break slot filled with black epoxy | 316L, brushed #4, laser-etched serial inside | 22.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/cnc-machining/) |
| MECH-B | Back plate, 40 × 40 × 0.6 mm, 4 blind M1.0 bosses (welded studs) | 316L, **mirror #8**, laser-etched "LOT" logo | 16.00 | same |
| MECH-C | COPY key cap, Ø 6 mm, 0.4 mm travel | 316L, bead-blasted | 2.00 | same |
| MECH-D | Cover glass 38.4 × 38.4 × 0.55 mm, black ink mask, AR coat, camera window clear | Chemically strengthened aluminosilicate, Gorilla-class | 3.00 | [PCBWay quote](https://www.pcbway.com/rapid-prototyping/) |
| MECH-E | Gasket / adhesive | 3M 300LSE die-cut, 0.1 mm | 0.40 | [3M VHB / 300LSE](https://www.3m.com/) |
| MECH-F | Screws | M1.0 × 2.0 Torx T3, A2 stainless, ×4 | 0.30 | [Misumi](https://us.misumi-ec.com/) |
| MECH-G | Vent membrane for the BME688 | Gore / Saati ePTFE, Ø 2 mm, IP54 | 0.35 | [Gore vents](https://www.gore.com/products/categories/venting) |
| MECH-H | Ferrite sheet under the coil, 0.1 mm | TDK IFL / Würth WE-FSFS | 0.50 | [Würth](https://www.we-online.com/en/components/products/WE-FSFS) |

**Mechanical subtotal ≈ USD 45 / unit** (about 4 900)

## D. Charger and packaging

| Ref | Part | Spec | Est. USD | Link |
|---|---|---|---|---|
| CHG-1 | Qi pad, 5 W BPP, flat, felt or PU top (phase 1) | Off-the-shelf, Qi-certified (WPC list) | 7.00 | [WPC product DB](https://jpsapi.wirelesspowerconsortium.com/products/qi) |
| CHG-2 | USB-C cable, 1 m, braided | — | 1.20 | — |
| PKG | Rigid box, foam insert, printed quick-start card (QR → PDF manual) | PCBWay or local | 3.50 | — |

**Charger and packaging subtotal ≈ USD 12 / unit**

## E. One-off costs (NRE) and services

| Item | Est. USD |
|---|---|
| PCBWay EVT prototypes: 10 PCBAs + 10 CNC sets (two thicknesses) | 1 800 |
| PCBWay DVT: 20 units | 2 400 |
| Stencil, test fixture (pogo bed + jig), programming fixture | 900 |
| Mirror-polish trials / golden sample | 400 |
| RF certification FCC 15C + ISED (+ CE RED optional) | 12 000 – 20 000 |
| Battery UN38.3 / MSDS (from the vendor; budget if not supplied) | 0 – 2 500 |
| Shipping (DDP, battery-in-equipment, UN3481) | 600 |

## F. Roll-up for the 100-unit run

| Bucket | USD |
|---|---|
| Electronics (110) | 6 290 |
| Battery (110) | 385 |
| Mechanical (110) | 4 900 |
| PCBWay PCB fab + SMT assembly + box build labour (100) | 3 500 |
| Charger + packaging (100) | 1 170 |
| **Production subtotal** | **≈ 16 245 → ≈ USD 162 / unit** |
| NRE without certification | ≈ 6 100 |
| **Total without certification** | **≈ USD 22 k** |
| **Total with FCC/ISED** | **≈ USD 34 – 42 k** |

## G. Long-lead and risk items (order first)

1. **Sharp LS013B7DH03.** Allocation is common. Buy 120 pcs right after EVT sign-off.
2. **HM0360 camera module.** Order a sample in EVT. Choose the FPC length and lens FOV (about 80°) before DVT.
3. **Custom 162530 LiPo.** Lead time 4–6 weeks, MOQ often 500. Negotiate 200, or use the 6 mm build with a stock 262530.
4. **Mirror #8 polish.** First-article inspection at PCBWay. Ask for photos of the golden sample under a light box.
