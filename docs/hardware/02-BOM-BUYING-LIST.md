<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Components Buying List (BOM)

| Field | Value |
|---|---|
| Document | HW-02 · Bill of materials and buying list |
| Revision | A · 2026-12-11 |
| Quantity basis | 100 units + 10 % attrition = **110 sets** (passives: 120 %) |

> **About prices and links.** Prices are planning estimates in USD at 100–110 pcs, based on typical
> 2025–2026 distributor pricing. They were **not** checked live this session (the session network could
> not reach vendor sites). Links go to distributor **search pages** for the exact part number, so they
> keep working when product pages move. Confirm stock and price before you order. PCBWay can also buy
> all of these parts as part of turnkey PCBA.

## 1. Electronics: one board set

| # | Function | Part (manufacturer · MPN) | Why this part | Qty/unit | Est. $/unit | Buy |
|---|---|---|---|---|---|---|
| E1 | MCU + Wi-Fi + BLE | Espressif **ESP32-S3-MINI-1-N4R2** (pre-certified module, 15.4 × 20.5 × 2.4 mm) | FCC/CE modular approval saves about $15–25k of certification; S3 has a camera (DVP) port and vector instructions for on-device ML (ESP-DL) | 1 | 3.40 | [DigiKey](https://www.digikey.com/en/products/result?keywords=ESP32-S3-MINI-1-N4R2) · [LCSC](https://www.lcsc.com/search?q=ESP32-S3-MINI-1-N4R2) |
| E1-alt | MCU (v2, thinner) | Espressif **ESP32-S3FH4R2** bare QFN56 7 × 7 × 0.9 mm + chip antenna | Saves 1.5 mm and 250 mm² but needs a full intentional-radiator certification | (1) | 2.60 | [LCSC](https://www.lcsc.com/search?q=ESP32-S3FH4R2) |
| E2 | Screen | Sharp **LS013B7DH03**, 1.28″ 128 × 128 memory-in-pixel LCD, reflective, silver-grey | Holds the image at µW power, readable in sunlight, looks like printed metal and fits a silver object. The pager screen | 1 | 13.00 | [DigiKey](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) · [Mouser](https://www.mouser.com/c/?q=LS013B7DH03) |
| E3 | Weather + air AI sensor | Bosch **BME688** (T, RH, P, gas; BME AI-Studio classification) 3 × 3 × 0.93 mm | AI-grade off-the-shelf environmental sensor | 1 | 9.50 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BME688) · [LCSC](https://www.lcsc.com/search?q=BME688) |
| E4 | Camera | Himax **HM0360** VGA low-power AI vision sensor, FPC module, lens height ≤ 2.6 mm | Built for always-ready AI vision at mW power; mono/VGA is enough for "Copy + photo" | 1 | 9.00 | [Search HM0360 module](https://www.digikey.com/en/products/result?keywords=HM0360) (module source to confirm: Himax distributors or a custom module from the camera-module vendor that PCBWay quotes) |
| E5 | Motion AI (optional) | Bosch **BMI270** IMU 2.5 × 3 × 0.8 mm | Flip-to-wake, double-tap, and face-down (charging) detection with on-chip features | 1 | 2.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BMI270) |
| E6 | Qi receiver + Li-ion charger | TI **BQ51050B** (Qi WPC 1.1 receiver with integrated Li-ion charger) | One chip: coil → battery, no extra charger IC | 1 | 3.20 | [DigiKey](https://www.digikey.com/en/products/result?keywords=BQ51050B) · [Mouser](https://www.mouser.com/c/?q=BQ51050B) |
| E7 | Qi coil | Custom **flex-PCB ring coil** (OD 37 mm / ID 28 mm, 2-layer FPC 0.12 mm) + 0.1 mm ferrite sheet. Off-the-shelf fallback: Würth **WE-WPCC** receiver coil family | Ring fits under the black glass bezel around the screen | 1 | 2.50 | [PCBWay FPC](https://www.pcbway.com/flexible.html) · [Würth WE-WPCC search](https://www.digikey.com/en/products/result?keywords=WE-WPCC%20receiver) |
| E8 | 3.3 V buck | TI **TPS62840** (60 nA Iq) | Keeps standby under 25 µA total | 1 | 1.10 | [DigiKey](https://www.digikey.com/en/products/result?keywords=TPS62840) |
| E9 | Fuel gauge | Analog Devices **MAX17048** | Battery % with no sense resistor | 1 | 1.60 | [DigiKey](https://www.digikey.com/en/products/result?keywords=MAX17048) |
| E10 | Battery | LiPo pouch **≈ 1.8 × 20 × 30 mm, 80–100 mAh**, with PCM and flex tabs (custom size from Grepow / EEMB / PKCELL) | Thickest single part. It sets the 5 mm budget | 1 | 3.50 | [Search "LiPo 182030"](https://www.google.com/search?q=LiPo+182030+battery+3.7V) · ask PCBWay to source |
| E11 | Copy button | Snaptron **metal dome** Ø 5 mm, 0.3 mm, 300–400 gf, on a gold PCB pad, actuated by a 316L button cap | The thinnest possible tactile click | 1 | 0.30 | [Snaptron](https://www.snaptron.com) |
| E12 | Pager "tick" | Ø 12 mm piezo disc 0.3 mm, bonded to the inside of the back plate (uses the steel as a sound board) | Silent-ish tick, no motor height | 1 | 0.60 | [DigiKey piezo 12mm](https://www.digikey.com/en/products/result?keywords=piezo%20bender%2012mm) |
| E13 | ESD / TVS | Nexperia **PESD5V0S1UL** ×3 (button, pogo pads) | Steel body touches skin and must survive IEC 61000-4-2 ±8 kV | 3 | 0.30 | [DigiKey](https://www.digikey.com/en/products/result?keywords=PESD5V0S1UL) |
| E14 | Factory/program port | **Tag-Connect TC2030-IDC-NL** footprint (no part on the board) + 4 hidden pogo pads | Flash and test without a USB connector, so the shell stays sealed | 0 | 0.00 | [Tag-Connect](https://www.tag-connect.com) |
| E15 | Passives, crystal, FPC connectors | 0201/0402 R/C, Hirose/Kyocera 0.3 mm pitch FPC connectors for LCD and camera | n/a | ~45 | 3.00 | PCBWay turnkey sourcing |
| E16 | PCB | 4-layer HDI, 0.6 mm FR-4, ENIG, 38 × 38 mm, 1 blind via layer, black mask | Thin board, gold pads for the dome | 1 | 6.00 | [PCBWay HDI](https://www.pcbway.com/HighQualityOrderOnline.aspx) |
| E17 | Assembly (PCBA) | PCBWay turnkey, double-sided, 0201 | n/a | 1 | 9.00 | [PCBWay PCBA](https://www.pcbway.com/pcb-assembly.html) |
| | **Electronics subtotal** | | | | **≈ 77** | |

## 2. Enclosure and front window

| # | Item | Spec | Qty/unit | Est. $/unit | Buy |
|---|---|---|---|---|---|
| M1 | Back plate | 316L stainless, CNC, 40 × 40 × 0.8 mm (0.5 mm floor), **mirror polish #8**, laser-etched mark + serial | 1 | 14.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/CNC-machining/) |
| M2 | Front frame | 316L stainless, CNC, bead-blast or satin #4 sides, polished chamfer, window pocket, button bore | 1 | 18.00 | PCBWay CNC |
| M3 | Front window | 0.55 mm chemically strengthened aluminosilicate glass (sapphire option for v2), 36 × 36 mm, black silk-screen mask with clear screen aperture and IR-clear camera hole, AF coating | 1 | 4.50 | Custom glass vendor (PCBWay can source) |
| M4 | Button cap | 316L Ø 4 mm turned pin with flange | 1 | 1.20 | PCBWay CNC |
| M5 | Fasteners | 4 × M1.2 × 2 mm A2 screws, hidden under the glass; **or** press fit + 3M VHB 5925 frame tape | 4 | 0.40 | McMaster / PCBWay |
| M6 | Internal | Ferrite sheet 0.1 mm (back), Kapton insulation, foam gasket 0.2 mm, OCA 0.1 mm | 1 set | 1.50 | n/a |
| | **Mechanical subtotal** | | | **≈ 40** | |

## 3. In the box

| # | Item | Spec | Qty/unit | Est. $/unit |
|---|---|---|---|---|
| B1 | Charger | Qi-certified 5 W pad (OEM, white-label) **plus** USB-C 5 V/2 A wall adapter (UL-listed) | 1 | 9.00 |
| B2 | Packaging | Rigid two-piece box, foam insert, printed PDF manual QR card | 1 | 5.00 |
| | **Box subtotal** | | | **≈ 14** |

## 4. Totals for 100 units

| Line | Per unit | × 110 sets (×100 for box) |
|---|---|---|
| Electronics | 77 | 8,470 |
| Mechanical | 40 | 4,400 |
| Box + charger | 14 | 1,400 |
| **Variable total** | **≈ 131** | **≈ 14,270** |
| Stencil, fixtures, test jig, pogo bed | n/a | 900 |
| EVT prototype round (10 units, CNC + PCBA, express) | n/a | 2,500 |
| DVT round (20 units) | n/a | 3,500 |
| FCC SDoC + CE (unintentional radiator; modular radio) + UN38.3 for battery shipping | n/a | 6,000–9,000 |
| Shipping, duties, contingency 15 % | n/a | ≈ 4,000 |
| **Program total (estimate)** | | **≈ 31,000–34,000** |

## 5. Ordering sequence

1. **Now:** buy EVT samples: 5 × BME688, 5 × LS013B7DH03, 3 × HM0360 eval kit, 5 × BQ51050B EVM or bare IC, ESP32-S3 dev kit, Qi pad. Build a bench prototype (≈ $400).
2. **After the EVT layout freeze:** PCBWay quote for HDI board, PCBA and CNC (upload Gerbers, BOM, CPL, STEP).
3. **DVT:** 20 units. Lock the battery supplier (custom size needs about 4–6 weeks and an MOQ that is often 500 cells; negotiate or pay for 500).
4. **PVT / pilot:** 110 sets.
