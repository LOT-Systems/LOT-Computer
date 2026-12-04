# LOT Pager · Components Buying List (BOM)

**Document:** HW-02 · Rev A · 2026-12-04
**Quantity basis:** 100 units, with 10% spares on passives and 5% on ICs

> All prices are **budget estimates in USD for qty 100, from memory**. They were **not** checked live this session, because outbound access to vendor sites was limited. Every line marked ⚠ must be confirmed on the vendor page before you place an order.
>
> Links go to the manufacturer page or to a Digi-Key/Mouser search, so they keep working when stock changes.

## A. Electronics (per unit)

| Ref | Function | Part | Qty | ~$ ea @100 | Link |
|---|---|---|---|---|---|
| U1 | MCU, Wi-Fi + BLE 5, camera DVP, 8 MB flash, 2 MB PSRAM in 7×7×1 mm | Espressif **ESP32-S3-PICO-1-N8R2** | 1 | 4.20 | [espressif.com](https://www.espressif.com/en/products/modules) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=ESP32-S3-PICO-1-N8R2) |
| U2 | Weather and air-quality sensor with AI gas classification | Bosch **BME688** | 1 | 9.50 | [bosch-sensortec.com](https://www.bosch-sensortec.com/products/environmental-sensors/gas-sensors/bme688/) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=BME688) |
| U3 | IMU with Machine Learning Core (wake, tap and flip gestures) | ST **LSM6DSV16X** | 1 | 3.10 | [st.com](https://www.st.com/en/mems-and-sensors/lsm6dsv16x.html) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=LSM6DSV16X) |
| U4 | Qi receiver and Li-ion charger in one chip | TI **BQ51050B** (RHL) | 1 | 3.40 | [ti.com](https://www.ti.com/product/BQ51050B) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=BQ51050B) |
| U5 | Battery fuel gauge | Analog **MAX17048G+T10** | 1 | 1.60 | [analog.com](https://www.analog.com/en/products/max17048.html) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=MAX17048) |
| U6 | 3.3 V buck regulator, 60 nA quiescent current | TI **TPS62840** | 1 | 1.10 | [ti.com](https://www.ti.com/product/TPS62840) |
| U7 | Haptic driver for the pager buzz | TI **DRV2605L** | 1 | 1.70 | [ti.com](https://www.ti.com/product/DRV2605L) |
| U8 | Load switch that cuts camera power when it is off | TI **TPS22916C** | 1 | 0.35 | [ti.com](https://www.ti.com/product/TPS22916) |
| CAM | VGA CameraCube, about 2.5 mm tall, DVP | OmniVision **OVM7692** ⚠ (EOL check; alternative: GC0308 thin module) | 1 | 6.00 | [ovt.com](https://www.ovt.com/) · [Digi-Key](https://www.digikey.com/en/products/result?keywords=OVM7692) |
| LCD | 1.28" 128×128 Sharp Memory LCD, about 0.74 mm panel, µW hold | Sharp **LS013B7DH03** ⚠ (confirm outline fits a 37 mm interior) | 1 | 9.00 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) |
| J1 | FPC connector for the LCD, 10-pin 0.5 mm | Hirose FH12/FH34 series ⚠ | 1 | 0.60 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=FH34SRJ-10S-0.5SH) |
| SW1 | Copy button, 1.9 mm tactile switch | C&K **KMR221GLFS** | 1 | 0.45 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=KMR221GLFS) |
| M1 | Haptic LRA, coin type, about 2.5 mm ⚠ (DVT moves to a thinner part) | Vybronics VG0832012 or similar | 1 | 1.90 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=LRA%20vibration%20motor) |
| L1 | Qi receiver coil, about 25–30 mm ⚠ | Würth WE-WPCC receiver series | 1 | 2.80 | [we-online.com](https://www.we-online.com/en/components/products/WE-WPCC) |
| — | Ferrite shield sheet behind the coil, 0.1 mm | Würth WE-FSFS ⚠ | 1 | 0.70 | [we-online.com](https://www.we-online.com/en/components/products/WE-FSFS) |
| ANT | 2.4 GHz chip antenna placed at the seam | Johanson **2450AT18B100** | 1 | 0.45 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=2450AT18B100) |
| BAT | LiPo with PCM: EVT about 150 mAh at 2.5 mm, DVT about 100 mAh at 1.6 mm ⚠ | Custom cell, e.g. PKCELL or Grepow, 30×30 mm footprint | 1 | 3.50 | [grepow.com](https://www.grepow.com/) |
| TP | USB-C test/charge pads (factory only, not user-facing) | Pogo pads on the PCB | — | 0.00 | — |
| — | Passives (about 45 parts: 0201/0402 R/C, 32.768 kHz crystal, ESD diodes) | Generic | 1 set | 1.80 | via PCBWay parts sourcing |
| | | | | **≈ 61.40** | |

## B. Mechanical (per unit)

| Part | Spec | Vendor | ~$ ea @100 |
|---|---|---|---|
| Front frame | 316L stainless, CNC, bead-blast or satin, pocketed for glass, button and seam | PCBWay CNC ([pcbway.com/rapid-prototyping/manufacture](https://www.pcbway.com/rapid-prototyping/manufacture/)) | 14.00 ⚠ |
| Back plate | 316L, 0.5 mm floor, **#8 mirror polish** | PCBWay CNC with polishing finish | 11.00 ⚠ |
| Steel button cap | 316L, CNC, polished | PCBWay CNC | 2.00 ⚠ |
| Antenna seam insert | Black zirconia ceramic, or PEEK for EVT, 0.8 mm | PCBWay (PEEK) or a ceramic CNC shop | 3.00 ⚠ |
| Front window | 0.55 mm chemically strengthened glass, black ink border, camera hole cleared, AR coating optional | Custom cover-glass vendor (Alibaba / Lens Technology tier-2) | 2.50 ⚠ |
| Adhesives | 3M 9474LE / 300LSE die-cuts, waterproof gasket | Die-cut vendor | 0.80 |
| Screws | 4 × M1.0 torx stainless, or glue-only in DVT | Misumi / McMaster | 0.40 |
| | | | **≈ 33.70** |

## C. Fabrication and assembly (per unit at 100)

| Item | Spec | ~$ ea |
|---|---|---|
| PCB | 6-layer, 0.6 mm FR-4, HDI 1+N+1 laser vias (needed for the ESP32-S3-PICO-1 LGA at 0.5 mm pitch), ENIG, 37 × 37 mm with camera cut-out | 6.00 ⚠ |
| PCBA | SMT both sides, stencil, X-ray of the LGA, programming the test firmware | 9.00 ⚠ |
| Final assembly and test | Hand assembly at PCBWay box-build, or in-house | 6.00 |
| Packaging | Small black box, card manual, QR code for pairing | 3.00 |

## D. Accessories

| Item | Qty | ~$ | Link |
|---|---|---|---|
| Qi charging pad, 5 W, flat, bundled | 100 | 6.00 ea | Generic OEM ⚠ |
| Dev kit: ESP32-S3-DevKitC-1 | 3 | 15 ea | [Digi-Key](https://www.digikey.com/en/products/result?keywords=ESP32-S3-DevKitC-1) |
| BME688 dev board (Bosch shuttle or Adafruit 5046) | 2 | 20 ea | [Adafruit](https://www.adafruit.com/product/5046) |
| Sharp Memory LCD breakout (Adafruit 3502) | 2 | 25 ea | [Adafruit](https://www.adafruit.com/product/3502) |
| BQ51050B EVM | 1 | 50 | [ti.com](https://www.ti.com/tool/BQ51050BEVM-764) ⚠ |
| Nordic PPK2 power profiler | 1 | 100 | [nordicsemi.com](https://www.nordicsemi.com/Products/Development-hardware/Power-Profiler-Kit-2) |

## E. Total for 100 units (estimate)

| Bucket | Per unit | × 100 |
|---|---|---|
| Electronics (A) | 61.40 | 6,140 |
| Mechanical (B) | 33.70 | 3,370 |
| Fab + PCBA + assembly + packaging (C) | 24.00 | 2,400 |
| Qi pad (D) | 6.00 | 600 |
| **Unit cost** | **≈ 125** | **≈ 12,510** |
| One-time costs: stencils, CNC fixtures, glass tooling, RF tuning, FCC/CE pre-scan | | ≈ 6,000–9,000 |
| Dev kits and tools (D) | | ≈ 400 |
| **Pilot program total** | | **≈ $19–22k** |

Certification note: shipping 100 units to customers in the US needs FCC Part 15. Using a **pre-certified module** removes most of the intentional-radiator testing. The ESP32-S3-PICO-1 is a SiP, **not** a certified module, so P1 needs its own FCC ID (about $8–15k).

**Recommendation:** keep the PICO-1 for EVT size tests, and price an ESP32-S3-MINI-1 variant in the 6.5 mm body as a lower-cost certification path. Decide at Gate G2 (HW-09).
