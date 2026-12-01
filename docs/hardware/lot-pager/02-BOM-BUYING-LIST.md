# 02 · BOM & Buying List: LOT Pager

All prices are **estimates from Dec 2026, in USD. Confirm with live quotes before ordering.** This session could not
reach distributor sites. Links point to distributor **search pages** for the exact part number, so
they stay valid when product URLs change. Order from Mouser, DigiKey or LCSC; PCBWay can also
source the parts for PCBA ("turnkey").

## A. Dev-kit (P1 / EVT0): buy this week, ~USD 150–250

Goal: run the real firmware and the LOT API end-to-end before any custom PCB exists.

| Qty | Item | Part | ~USD | Link |
|---|---|---|---|---|
| 1 | ESP32-S3 dev board with camera port | Espressif ESP32-S3-EYE **or** Seeed XIAO ESP32S3 Sense | 15–45 | https://www.digikey.com/en/products/result?keywords=ESP32-S3-EYE · https://www.seeedstudio.com/catalogsearch/result/?q=XIAO%20ESP32S3%20Sense |
| 1 | Sharp Memory LCD 1.3" 168×144 breakout | Adafruit 3502 (LS013B7DH05) | 25 | https://www.adafruit.com/product/3502 |
| 1 | BME688 breakout | Adafruit 5046 **or** Pimoroni BME688 | 20 | https://www.adafruit.com/product/5046 |
| 1 | BMI270 breakout | SparkFun BMI270 (Qwiic) | 20 | https://www.sparkfun.com/search/results?term=BMI270 |
| 1 | Qi receiver test board | TI BQ51050BEVM-764 (or any 5 V Qi Rx module for early tests) | 60 | https://www.ti.com/tool/BQ51050BEVM-764 |
| 1 | Qi transmitter pad (any 5 W Qi pad) | — | 15 | — |
| 1 | LiPo 3.7 V 100–150 mAh, JST | Adafruit 1570 (100 mAh) | 6 | https://www.adafruit.com/product/1570 |
| 1 | Fuel gauge breakout | Adafruit MAX17048 (5580) | 7 | https://www.adafruit.com/product/5580 |
| 1 | Tactile button, jumper wires, breadboard | — | 10 | — |
| 1 | USB power meter (for battery-life measurements) | Nordic PPK2 (recommended) | 100 | https://www.nordicsemi.com/Products/Development-hardware/Power-Profiler-Kit-2 |

## B. Production electronics BOM (per unit)

| Ref | Function | Part number | Pkg / Z | ~USD @100 | Link |
|---|---|---|---|---|---|
| U1 | SoC Wi-Fi 4 + BLE 5, DVP camera, 4 MB flash + 2 MB PSRAM in-package | **Espressif ESP32-S3FH4R2** | QFN56 7×7, 0.9 mm | 2.8 | https://www.mouser.com/c/?q=ESP32-S3FH4R2 |
| Y1 | 40 MHz crystal ±10 ppm | e.g. Epson TSX-3225 40 MHz | 3225, 0.6 mm | 0.4 | https://www.digikey.com/en/products/result?keywords=TSX-3225%2040MHz |
| Y2 | 32.768 kHz RTC crystal | e.g. Epson FC-12M | 2012, 0.6 mm | 0.4 | https://www.digikey.com/en/products/result?keywords=FC-12M%2032.768 |
| ANT1 | 2.4 GHz chip antenna | Johanson **2450AT18A100** | 3.2×1.6 mm | 0.5 | https://www.mouser.com/c/?q=2450AT18A100 |
| U2 | Camera VGA, wafer-level, reflowable | **OmniVision OVM7692** (alt: Himax HM0360) | ~2.5 mm Z (verify) | 6–9 | https://www.digikey.com/en/products/result?keywords=OVM7692 |
| U3 | Display 1.26–1.3" reflective, always-on | **Sharp LS013B7DH05** (144×168) | ~0.9 mm glass (verify) | 13 | https://www.mouser.com/c/?q=LS013B7DH05 |
| U4 | Weather + AI gas sensor | **Bosch BME688** | LGA 3×3×0.93 mm | 9.5 | https://www.mouser.com/c/?q=BME688 |
| U5 | IMU with on-chip gesture/tap AI | **Bosch BMI270** | LGA 2.5×3×0.8 mm | 3.0 | https://www.mouser.com/c/?q=BMI270 |
| U6 | Qi receiver **with integrated Li-ion charger** | **TI BQ51050B** | WCSP/QFN | 3.4 | https://www.mouser.com/c/?q=BQ51050B |
| U7 | Fuel gauge (ModelGauge, no sense resistor) | **Analog MAX17048** | WLP 0.9×1.7 | 2.4 | https://www.mouser.com/c/?q=MAX17048 |
| U8 | 3.3 V buck, 60 nA Iq | **TI TPS62840** | WCSP/SON | 1.2 | https://www.mouser.com/c/?q=TPS62840 |
| U9 | 2.8 V / 1.5 V LDOs for camera | TI TLV755P series | X2SON 1×1 | 0.6 | https://www.mouser.com/c/?q=TLV755P |
| U10 | Battery protection | TI BQ2970 | DSBGA | 0.5 | https://www.mouser.com/c/?q=BQ2970 |
| U11 | Load switch for camera/display rails | TI TPS22916 | WCSP 0.4 mm | 0.4 | https://www.mouser.com/c/?q=TPS22916 |
| D1 | Camera tally LED (privacy) | 0402 white/amber, side-view or top | 0.35 mm | 0.1 | — |
| SW1 | **Copy** button: metal snap dome | Snaptron F-series 4–5 mm dome | 0.3 mm | 0.15 | https://www.snaptron.com |
| L1 | Qi receiver coil, thin flex + ferrite | Würth WE-WPCC receiver series (pick ≤ 0.5 mm, Ø ≤ 30 mm in REDEXPERT) | ~0.4 mm | 4 | https://www.we-online.com/en/components/products/WE-WPCC |
| BT1 | LiPo 3.85 V, ~85 mAh, **202630** (2.0×26×30 mm), with PCM, UN38.3 | Custom: Grepow / PKCELL / EEMB | 2.0 mm | 4 | https://www.grepow.com |
| — | Passives, ESD (TPD1E10B06), test pads, pi-match | — | — | 2.5 | — |
| | **Electronics subtotal** | | | **≈ 53–57** | |

## C. Full unit + run cost (per unit at 100 pcs)

| Line | ~USD/unit | Source |
|---|---|---|
| Electronics (B) | 55 | Mouser/DigiKey/LCSC or PCBWay turnkey |
| PCB 4-layer 0.6 mm ENIG + 0.1 mm flex tail (rigid-flex) | 6–9 | PCBWay |
| PCBA assembly (SMT both sides, X-ray for QFN/WLP) | 6–10 | PCBWay |
| Stainless 316L front frame, CNC + bead blast | 14–22 | PCBWay CNC |
| Stainless 316L back cap, CNC + **#8 mirror polish** | 12–20 | PCBWay CNC + polishing |
| Cover glass 0.5 mm aluminosilicate, AR coating, black print, camera hole un-printed | 3–5 | PCBWay / glass vendor (MOQ) |
| Button cap (316L, CNC) + gasket + PSA adhesive die-cuts | 2–3 | PCBWay |
| LOT Dock (charger, see 08) | 15–25 | PCBWay PCBA + CNC aluminum |
| Box + printed manual + USB-C cable | 6–10 | Local print |
| **Total landed ≈** | **125–180** | |

## D. PCBWay links

- PCB order: https://www.pcbway.com/orderonline.aspx
- Rigid-flex: https://www.pcbway.com/rigid-flex-pcb.html
- PCB assembly (turnkey): https://www.pcbway.com/pcb-assembly.html
- CNC machining (316L): https://www.pcbway.com/rapid-prototyping/cnc-machining/
- Surface finish / polishing options: https://www.pcbway.com/rapid-prototyping/
