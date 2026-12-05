---
title: "LOT Pager P1 — BOM & Components Buying List"
subtitle: "Document HW-02 · Rev A · 2026-12-05"
---

# LOT Pager P1 — BOM & Buying List (100-unit run)

> **Prices are planning estimates (USD, Dec 2026, qty 100), not quotes.** This session's network blocked distributor sites, so the links are **distributor keyword searches**. They resolve to the current listing and avoid dead product URLs. Verify stock, price and lifecycle before you order. Buy **+10 % attrition** on every electronic line (110 sets for 100 units).

## A. Electronics (per unit)

| Ref | Part (MPN) | Function | Qty | Est. $ @100 | Buy link |
|---|---|---|---|---|---|
| U1 | Espressif ESP32-S3-PICO-1-N8R2 | MCU, Wi-Fi/BLE, 8 MB flash, 2 MB PSRAM | 1 | 4.20 | [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-PICO-1-N8R2) · [LCSC](https://www.lcsc.com/search?q=ESP32-S3-PICO-1-N8R2) |
| DS1 | Sharp LS013B7DH03 | 1.28" 128×128 Memory LCD | 1 | 14.00 | [DigiKey](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) · [Mouser](https://www.mouser.com/c/?q=LS013B7DH03) |
| J1 | Hirose FH12-10S-0.5SH or similar 10-pin 0.5 mm FPC (verify against the LCD datasheet) | LCD connector | 1 | 0.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=FH12-10S-0.5SH) |
| CAM1 | Himax HM0360 module (FPC, low-profile lens) | VGA AI-class camera | 1 | 11.00 | [Search](https://www.digikey.com/en/products/result?keywords=HM0360) · [Alibaba (modules)](https://www.alibaba.com/trade/search?SearchText=HM0360+camera+module) |
| J2 | 24-pin 0.4 mm board-to-FPC connector (low profile ≤ 0.9 mm) | Camera connector | 1 | 0.80 | [DigiKey](https://www.digikey.com/en/products/result?keywords=0.4mm+24+pin+FPC+connector) |
| U2 | Bosch BME688 | Temperature / humidity / pressure / gas (BSEC2 AI) | 1 | 8.50 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BME688) · [Mouser](https://www.mouser.com/c/?q=BME688) |
| U3 | Bosch BMA400 | Ultra-low-power accelerometer (tap wake) | 1 | 1.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BMA400) |
| U4 | TI BQ51050B (DSBGA) | Qi receiver + Li-ion charger | 1 | 2.60 | [TI](https://www.ti.com/product/BQ51050B) · [DigiKey](https://www.digikey.com/en/products/result?keywords=BQ51050B) |
| L1 | Würth WE-WPCC receiver coil, ~20–28 mm, with ferrite | Qi Rx coil | 1 | 3.20 | [Würth WE-WPCC](https://www.we-online.com/en/components/products/WE-WPCC) |
| U5 | TI TPS62840 | 3.3 V buck, 60 nA Iq | 1 | 1.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS62840) |
| U6 | Analog/Maxim MAX17048 | Fuel gauge | 1 | 1.40 | [DigiKey](https://www.digikey.com/en/products/result?keywords=MAX17048G%2BT10) |
| U7 | TI TPS22916C | Load switch (camera rail) | 1 | 0.35 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS22916C) |
| Q1 | N-MOSFET SOT-723 + flyback diode | ERM driver | 1 | 0.20 | [LCSC](https://www.lcsc.com/search?q=SOT-723+N-MOSFET) |
| M1 | 0820 coin ERM vibration motor, 8 × 2.0 mm | Pager buzz | 1 | 0.80 | [Alibaba](https://www.alibaba.com/trade/search?SearchText=0820+coin+vibration+motor) |
| SW1 | Snaptron metal snap dome, 4 mm, 160–240 gf | "Copy" button | 1 | 0.15 | [Snaptron](https://www.snaptron.com/) |
| ANT1 | Johanson 2450AT18A100 | 2.4 GHz chip antenna | 1 | 0.45 | [DigiKey](https://www.digikey.com/en/products/result?keywords=2450AT18A100) |
| — | Pi-match 0402 (3 parts, values tuned at EVT) | Antenna match | 3 | 0.10 | — |
| Y1 | 32.768 kHz crystal 1.6 × 1.0 mm | RTC accuracy in deep sleep | 1 | 0.30 | [DigiKey](https://www.digikey.com/en/products/result?keywords=32.768kHz+1610) |
| BT1 | LiPo 202030 (2.0 × 20 × 30 mm) ~70 mAh with PCM + NTC, custom tabs | Battery | 1 | 4.00 | [Grepow](https://www.grepow.com/) · [Alibaba](https://www.alibaba.com/trade/search?SearchText=202030+lipo) |
| — | Passives (~45 × 0201/0402), ESD TVS ×2, test pads | Misc | 1 | 2.50 | — |
| PCB | 4-layer, 0.6 mm (EVT) → 0.4 mm (DVT), ENIG, 0.1 mm via | PCB | 1 | 6.00 | [PCBWay PCB](https://www.pcbway.com/) |
| PCBA | SMT both sides (EVT); bottom-only at DVT | Assembly | 1 | 12.00 | [PCBWay Assembly](https://www.pcbway.com/) |
| | | **Electronics subtotal** | | **≈ 75.85** | |

## B. Mechanical (per unit)

| Part | Spec | Est. $ @100 | Source |
|---|---|---|---|
| Back shell (Part A) | 316L, CNC, #8 mirror polish, 40 × 40 mm, 0.4 mm floor | 22.00 | [PCBWay CNC](https://www.pcbway.com/) |
| Front bezel (Part B) | 316L, CNC, bead-blast or brushed inner, polished edge chamfer | 14.00 | PCBWay CNC |
| Button cap | 316L turned, 5 mm, polished | 1.50 | PCBWay CNC |
| Cover glass | 0.55 mm aluminosilicate, CNC'd with camera hole and button hole, AR/AF coat, black mask print | 5.00 | [Alibaba cover glass](https://www.alibaba.com/trade/search?SearchText=custom+cover+glass+0.55mm) |
| Vent membrane | ePTFE adhesive vent, 3 mm (IP54) | 0.40 | [Gore](https://www.gore.com/products/categories/venting) |
| Screws | 4 × M1.2 × 2.5 stainless Torx | 0.30 | — |
| Adhesives | PSA die-cut set (glass, battery, ferrite) | 0.80 | — |
| Gasket | FIP silicone or die-cut foam | 0.50 | — |
| | **Mechanical subtotal** | **≈ 44.50** | |

## C. Charger dock and packaging (per unit)

| Part | Spec | Est. $ @100 | Source |
|---|---|---|---|
| Qi Tx pad | Certified 5 W Qi pad, rebranded/laser-etched (EVT). Custom puck at PVT (HW-08) | 9.00 | [Alibaba Qi 5W OEM](https://www.alibaba.com/trade/search?SearchText=OEM+5W+qi+charger+pad) |
| USB-C cable | 1 m braided | 1.50 | — |
| Box | Rigid box, foam insert | 4.00 | — |
| Printed quick start | A6 card (from HW-10) | 0.40 | — |
| | **Dock + packaging subtotal** | **≈ 14.90** | |

## D. Totals

| Item | Per unit | × 100 |
|---|---|---|
| Electronics (incl. +10 % attrition) | 83.40 | 8,340 |
| Mechanical | 44.50 | 4,450 |
| Dock + packaging | 14.90 | 1,490 |
| **Unit COGS** | **≈ 142.80** | **≈ 14,280** |

**One-time NRE and tooling (estimate)**

| Item | $ |
|---|---|
| Dev kits and breakouts (Phase 2) | 600 |
| EVT: 10 PCBA + 5 aluminium bodies + 5 steel bodies | 2,500 |
| DVT: 20 units | 3,500 |
| Custom battery tooling / samples | 800 |
| Stencils, test jig (pogo bed), programming fixture | 1,200 |
| RF tuning (VNA rental / lab day) | 800 |
| FCC Part 15C + 15B + Part 18/Qi, CE RED (chip-down) | 12,000–20,000 |
| **NRE total** | **≈ 21,400–29,400** |

**All-in for the 100-unit pilot: about $36k–44k**, or about $360–440 per unit. Certification is the largest single line (see HW-03, R5, for the module path that reduces it).

## E. Phase 2 bench dev-kit buying list (order first, about $250)

| Item | Link |
|---|---|
| ESP32-S3-DevKitC-1-N8R2 ×2 | [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-DevKitC-1-N8R2) |
| Sharp Memory LCD breakout 1.28"/1.3" ×2 | [Adafruit search](https://www.adafruit.com/search?q=sharp+memory+display) |
| BME688 breakout ×1 | [Adafruit search](https://www.adafruit.com/search?q=BME688) |
| HM0360 / HM01B0 eval board ×1 | [DigiKey](https://www.digikey.com/en/products/result?keywords=HM0360) |
| BMA400 breakout ×1 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BMA400+evaluation) |
| BQ51050B EVM ×1 | [TI](https://www.ti.com/product/BQ51050B) |
| Qi 5 W Tx pad ×1, 0820 ERM ×5, LiPo 70–150 mAh ×3 | Alibaba / Adafruit |
| Nordic PPK2 power profiler ×1 | [DigiKey](https://www.digikey.com/en/products/result?keywords=PPK2) |
