<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 02 · Components Buying List (BOM)

**Doc:** LOT-PAGER-02 · **Rev:** 0.2 (2026-12-13)

**About the prices:** prices are planning estimates for a 100-unit order as of late 2026. They have not been verified against live distributor stock, because distributor sites were not reachable from the build environment. Re-quote before ordering. Links go to distributor keyword searches, so they keep working when SKUs and reels change.

## A. Phase 1 — Dev-kit prototype (buy now, about $120 per kit)

| Qty | Part | Purpose | Est. $ | Link |
|---|---|---|---|---|
| 1 | Espressif **ESP32-S3-DevKitC-1-N8R8** | MCU, Wi-Fi/BLE, camera port, PSRAM | 16 | https://www.digikey.com/en/products/result?keywords=ESP32-S3-DEVKITC-1-N8R8 |
| 1 | Adafruit **SHARP Memory Display 1.3" 168×144** (PID 3502), or a bare LS013B7DH03 | Always-on screen (the dev kit uses the closest breakout) | 25 | https://www.adafruit.com/search?q=sharp+memory+display |
| 1 | **BME688** breakout (Adafruit 5046 or Pimoroni) | Weather plus AI gas sensing | 20 | https://www.adafruit.com/search?q=BME688 |
| 1 | **BMI270** breakout (SparkFun / Adafruit) | Motion, tap and wrist gestures | 15 | https://www.digikey.com/en/products/result?keywords=BMI270+breakout |
| 1 | OV2640 / GC0308 camera for ESP32 (24-pin DVP) | Camera bring-up | 8 | https://www.digikey.com/en/products/result?keywords=ESP32+camera+module+OV2640 |
| 1 | 20 mm piezo disc | Pager tap and chime | 1 | https://www.digikey.com/en/products/result?keywords=piezo+bender+20mm |
| 1 | LiPo 3.7 V, 100–150 mAh, JST-PH | Power-budget test | 6 | https://www.adafruit.com/search?q=lipo+150mAh |
| 1 | Copper tape pad 10 × 10 mm and 0.55 mm glass coupon | Capacitive Copy pad under glass | 3 | any |
| 1 | NFC-WLC evaluation kit (Renesas PTX30W listener + PTX130W poller) | Wireless-charging feasibility | ~150 shared | https://www.renesas.com/search?keywords=PTX30W |
| 1 | Nordic **Power Profiler Kit II** | Measures µA sleep and mAh per wake | 100 shared | https://www.digikey.com/en/products/result?keywords=nRF-PPK2 |

## B. Production BOM — LOT·PAGER Rev B (per unit at 100 units)

| Ref | Part (MPN class) | Key spec | Size (mm) | Est. $/u | Link |
|---|---|---|---|---|---|
| U1 | **ESP32-S3-PICO-1-N8R2** (SiP) | 240 MHz dual-core with vector instructions for ML, 8 MB flash, 2 MB PSRAM, Wi-Fi 4 + BLE 5 | 7 × 7 × ~1.1 | 4.50 | https://www.digikey.com/en/products/result?keywords=ESP32-S3-PICO-1 |
| ANT1 | 2.4 GHz ceramic chip antenna (e.g. Johanson 2450AT18) | Under the glass, in the bottom strip | 3.2 × 1.6 | 0.60 | https://www.digikey.com/en/products/result?keywords=2450AT18A100 |
| DS1 | **Sharp LS013B7DH03** memory LCD | 1.28", 128 × 128, reflective, a few µW static | ~ 23 × 27 × 0.8 | 13.00 | https://www.digikey.com/en/products/result?keywords=LS013B7DH03 |
| CAM1 | **GC0308**-class VGA DVP camera, module height ≤ 3.3 mm | Supported by `esp32-camera` | ~ 6 × 6 × ≤3.3 | 6.00 | https://www.digikey.com/en/products/result?keywords=GC0308 |
| U2 | **Bosch BME688** | Temperature, humidity, pressure, gas; BSEC AI | 3 × 3 × 0.93 | 9.00 | https://www.digikey.com/en/products/result?keywords=BME688 |
| U3 | **Bosch BMI270** | 6-axis IMU, smart wrist and gesture engine | 2.5 × 3 × 0.8 | 3.20 | https://www.digikey.com/en/products/result?keywords=BMI270 |
| U4 | **TI BQ25120A** | Wearable charger, 300 nA I_Q, LDO, buck, I²C, WCSP | 2.5 × 2.5 × 0.6 | 2.40 | https://www.digikey.com/en/products/result?keywords=BQ25120A |
| U5 | **Renesas PTX30W** NFC-WLC listener | Up to ~1 W, single chip, battery-charger interface | WLCSP | 2.80 | https://www.renesas.com/search?keywords=PTX30W |
| L1 | Flexible NFC loop antenna with ferrite sheet (custom FPC) | Runs around the display perimeter | 37 × 37 × 0.2 | 2.00 | PCBWay FPC |
| BT1 | LiPo pouch, about 1.2 mm thick, 80–100 mAh, PCM, UN38.3 | About 28 × 22 mm class | — | 4.50 | https://www.alibaba.com/trade/search?SearchText=ultra+thin+lipo+1.2mm |
| BZ1 | 15–20 mm piezo bender, 0.2 mm | Bonded to the back plate as the haptic and chime | — | 0.40 | https://www.digikey.com/en/products/result?keywords=piezo+bender |
| SW1 | Capacitive Copy pad (copper on PCB, through the glass) | No moving parts, sealed | — | 0.00 | — |
| U6 | TPS22916 load switch ×2 | Power-gates the camera and sensors | 0.8 × 0.8 | 0.60 | https://www.digikey.com/en/products/result?keywords=TPS22916 |
| X1 | 40 MHz crystal (if not inside the SiP) and passives | | | 1.50 | |
| J1 | 4 gold pogo target pads on the frame edge window | Factory flashing and backup charging | — | 0.30 | |
| VENT | ePTFE adhesive vent, Ø3 mm (Gore / Saint-Gobain class) | Lets the BME688 breathe while staying splash-proof | — | 0.60 | https://www.digikey.com/en/products/result?keywords=ePTFE+vent+adhesive |
| PCB | 4-layer HDI 0.6 mm, ENIG, laser vias (PCBWay) | | ~37 × 37 | 6.00 | https://www.pcbway.com/HighQualityPCB.html |
| PCBA | SMT assembly with WCSP/LGA, X-ray (PCBWay) | | | 9.00 | https://www.pcbway.com/pcb-assembly.html |
| MECH-1 | **Frame**, 316L CNC: glass pocket, openings, vent, pogo window, bead-blast or brushed | | 40 × 40 × 5 | 22.00 | https://www.pcbway.com/rapid-prototyping/cnc-machining/ |
| MECH-2 | **Back plate**, 316L 0.5 mm, mirror-polished #8, PVD-clear optional | | 39.2 sq | 9.00 | same |
| MECH-3 | Cover glass, 0.55 mm aluminosilicate, black ink mask, AR coat, camera hole clear | | 38.8 sq | 4.00 | glass vendor (e.g. via PCBWay sourcing) |
| MECH-4 | OCA, die-cut PSA (3M 300LSE), foam, ferrite, Kapton | | | 1.50 | |
| | **Device subtotal (est.)** | | | **≈ $103** | |

## C. LOT charger puck (per unit)

| Part | Spec | Est. $/u |
|---|---|---|
| Renesas **PTX130W** NFC-WLC poller with matching network | Up to ~1 W transmit | 3.50 |
| USB-C receptacle (power only), 5 V; TPS2595 eFuse | | 1.20 |
| 2-layer PCB plus PCBA (PCBWay) | Ø 50 mm | 4.00 |
| Aluminium or 316L CNC puck body with a 40.4 mm square, felt-lined pocket that aligns the device; silicone foot | Ø 55 × 8 mm | 11.50 |
| USB-C cable, 1 m | | 1.50 |
| **Puck subtotal (est.)** | | **≈ $21.70** (Rev 0.2: magnets removed, because 316L is non-magnetic; see LOT-PAGER-07 §2) |

## D. 100-unit cost summary (planning)

| Item | Total |
|---|---|
| 100 × device ($103) | $10,300 |
| 100 × charger ($21.70) | $2,170 |
| Packaging (rigid box, printed quick card with QR to the PDF manuals) 100 × $6 | $600 |
| Scrap and yield buffer, 10 % | $1,307 |
| **Recurring subtotal** | **≈ $14,380 (≈ $144 per set)** |
| NRE: stencils, fixtures, CNC programming, glass tooling, antenna tune | $4,000–7,000 |
| EVT ×10 plus DVT ×20 build rounds | $6,000–9,000 |
| Certification: FCC 15C/15B, ISED, CE-RED; UN38.3 paperwork | $12,000–20,000 |
| **Program total to 100 shipped units** | **≈ $37k–51k** |

Rule of thumb: without certification, per-unit landed cost is about **$145–180**. When certification is spread over 100 units, it adds **$120–200 per unit**. Certification is a one-time cost and does not recur at 1,000 units.
