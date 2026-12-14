---
title: "LOT HC-1 — Components Buying List (BOM)"
subtitle: "LOT Hardware Computer · Doc 02 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 02 · COMPONENTS BUYING LIST (BOM) — qty 100 run

```
DOCUMENT   HC1-02 / BOM           REV   A
PRICES     ESTIMATES in USD at qty 100–110, Dec 2026, before tax/shipping.
           Every line must be re-quoted. Nothing ordered.
LINKS      Distributor search links (stable). Part numbers marked (V) must be
           verified against the current datasheet for Z-height before order.
```

Buy **110 sets** (10 % spare for bring-up losses and rework).

## A · Electronics

| Ref | Function | Part (primary) | Qty/unit | Est. $/unit @100 | Buy link |
|-----|----------|----------------|---------:|-----------------:|----------|
| U1 | MCU + Wi-Fi + BLE + AI vector ext. | Espressif **ESP32-S3FH4R2** (QFN56, 4 MB flash, 2 MB PSRAM in-package) | 1 | 3.20 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=ESP32-S3FH4R2) · [LCSC](https://www.lcsc.com/search?q=ESP32-S3FH4R2) |
| Y1 | 40 MHz crystal, 2016 | Any 40 MHz ±10 ppm, 2.0×1.6 mm | 1 | 0.15 | [LCSC](https://www.lcsc.com/search?q=40MHz%202016) |
| ANT1 | 2.4 GHz chip antenna (behind glass) | Johanson **2450AT18A100** or equiv. ≤0.5 mm high (V) | 1 | 0.40 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=2450AT18A100) |
| DS1 | Display 1.08" 160×68 Memory LCD (silver-grey, reflective) | Sharp **LS011B7DH03** (~31.8×13.4×0.8 mm) (V) | 1 | 9.50 | [Digi-Key](https://www.digikey.com/en/products/detail/sharp-microelectronics/LS011B7DH03/25953418) |
| CAM1 | AI vision sensor, QVGA mono, ultra-low-power | Himax **HM01B0** in thin module ≤2.3 mm (V — module vendor TBD) | 1 | 6.00 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=HM01B0) |
| U2 | Weather + air quality (T/RH/P/VOC, AI-Studio) | Bosch **BME688** (3.0×3.0×0.93 mm) | 1 | 7.80 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=BME688) |
| U3 | 6-axis IMU (tap-to-wake, orientation = face-down charge detect) | Bosch **BMI270** (2.5×3.0×0.83 mm) | 1 | 2.60 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=BMI270) |
| U4 | Qi receiver + Li-ion charger, single chip | TI **BQ51050B** (QFN, 4.2 V) | 1 | 3.40 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=BQ51050B) |
| L1 | Qi RX coil, thin, ≤25 mm Ø, ≤0.6 mm (V) | Würth WE-WPCC receiver-coil family (select thinnest) | 1 | 2.50 | [Würth](https://www.we-online.com/en/components/products/WE-WPCC) |
| FER1 | Ferrite shield sheet 0.1 mm behind coil | TDK/Würth flexible ferrite sheet, cut to 30×30 | 1 | 0.60 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=flexible%20ferrite%20sheet) |
| U5 | 3.3 V buck-boost, ultra-low Iq | TI **TPS63802** (or TPS62840 buck) | 1 | 1.40 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=TPS63802) |
| U6 | Fuel gauge | TI **BQ27427** or Maxim MAX17048 | 1 | 1.30 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=MAX17048) |
| U7 | Battery protection | TI BQ29700 + dual FET (or protection in pack) | 1 | 0.50 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=BQ29700) |
| SW1 | COPY button, ultra-low-profile tact switch (V ≤0.6 mm) | Panasonic EVQ-P7 series or equiv. | 1 | 0.45 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=EVQ-P7) |
| LRA1 | Pager buzz: haptic (optional, if Z allows) | Thin ERM/LRA ≤2 mm, else piezo disc | 1 | 1.20 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=LRA%20coin%20vibration) |
| BT1 | LiPo, thin pouch, ~1.8 mm × 30 × 30, ~120 mAh | Custom/semicustom pouch (e.g. "183030"), with PCM + NTC | 1 | 2.80 | [Alibaba search](https://www.alibaba.com/trade/search?SearchText=183030%20lipo) |
| J1 | Factory flash/test pads (pogo, no connector) | Tag-Connect-style pad pattern | — | 0.00 | [Tag-Connect](https://www.tag-connect.com/) |
| — | Passives, ESD (USB-less), RF match, FPC for LCD | 0201/0402 kit | ~45 | 1.50 | LCSC (PCBWay sourcing) |
| | | | | **≈ 45.30** | |

## B · Mechanical

| Ref | Part | Spec | Est. $/unit @100 | Source |
|-----|------|------|-----------------:|--------|
| M1 | Back shell (polished side) | 316L, CNC from plate, 0.3 mm floor, mirror #8 polish | 14.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/cnc-machining/) |
| M2 | Front bezel (function side) | 316L, CNC, bead-blast or brushed, window cut-out | 11.00 | PCBWay CNC |
| M3 | Front window | 0.4 mm chemically strengthened glass (or 0.3 mm sapphire), AR coat, black ink mask with camera + sensor holes | 3.50 | PCBWay / glass vendor |
| M4 | Bonding | 3M VHB / PSA die-cut frame + gasket | 0.60 | PCBWay die-cut |
| M5 | Button actuator | 316L pin through bezel + silicone seal | 0.80 | PCBWay CNC |
| M6 | Sensor vent membrane | ePTFE vent (BME688 port) | 0.40 | Gore/Donaldson equiv. |
| M7 | Fasteners | 2× M1.0 Torx screws **or** press-fit + adhesive (no visible screws on polished side) | 0.20 | — |
| | | | **≈ 30.50** | |

## C · PCB + assembly (PCBWay)

| Item | Spec | Est. $/unit @100 |
|------|------|-----------------:|
| PCB | 4-layer, **0.6 mm** FR-4, ENIG, 0.1/0.1 mm, via-in-pad, 38×38 mm with camera cut-out | 2.20 |
| PCBA | Turnkey SMT, ~70 placements, X-ray for QFN, PCBWay-sourced parts | 6.50 |
| Test | Functional test fixture (pogo) amortized | 1.00 |
| | | **≈ 9.70** |

## D · Charger + packaging

| Item | Spec | Est. $/unit @100 | Source |
|------|------|-----------------:|--------|
| Qi pad | Off-the-shelf certified Qi 5 W pad, white-label, USB-C | 6.00 | [Alibaba search](https://www.alibaba.com/trade/search?SearchText=qi%20charger%20pad%20oem) |
| Box + manual card | Rigid box, QR to PDF manual | 3.50 | PCBWay / local printer |

## E · Roll-up (estimate, qty 100)

| Block | $/unit | × 100 |
|-------|-------:|------:|
| A Electronics | 45.30 | 4,530 |
| B Mechanical | 30.50 | 3,050 |
| C PCB + PCBA | 9.70 | 970 |
| D Charger + pack | 9.50 | 950 |
| NRE (stencil, fixtures, CNC programming, glass tooling) | — | ~1,500 |
| Prototype rounds (2 × 5 units, all-in) | — | ~1,800 |
| Certification (FCC Part 15 using a pre-certified-module path is **not** possible with a bare chip — budget intentional-radiator test) | — | ~6,000–12,000 |
| **Total program (excl. cert)** | **~95 / unit** | **~12,800** |

> Cost lever: swap the bare ESP32-S3 for a pre-certified module only if a
> ≤1.2 mm-thick certified module exists at G1 — it would cut certification
> cost sharply but costs Z-height. Tracked as R3 in Doc 07.
