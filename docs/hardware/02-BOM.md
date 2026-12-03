# 02 — LOT Tile: Components Buying List (BOM)

Document LOT-HW-02 · v0.1 · 2026-12-03

> **Price and link status.** This session had no access to the public web; the network policy
> blocked distributor sites. All prices are engineering estimates from known market ranges (2025–26).
> Links are stable manufacturer or distributor **search URLs**, not deep links, so they survive
> catalogue changes. **Verify every price and stock level before ordering.** That task is
> scheduled for session 02.

---

## A. Phase P1 — Dev-kit prototype (buy now, ~$150)

This proves the whole loop (site → screen → Copy → Log tab) before any custom PCB.

| # | Part | Why | Qty | Est. $ | Where |
|---|------|-----|----:|-------:|-------|
| A1 | Seeed **XIAO ESP32S3 Sense** (ESP32-S3 + 8 MB PSRAM + camera) | Same MCU as production, with a camera | 2 | 14 ea | https://www.seeedstudio.com/XIAO-ESP32S3-Sense-p-5639.html |
| A2 | Adafruit **SHARP Memory Display** breakout 1.3" 168×144 | Same display family as production | 1 | 25 | https://www.adafruit.com/product/3502 |
| A3 | Adafruit **BME688** breakout (temp/hum/pressure/gas, AI) | Weather sensor, req 14/15 | 1 | 20 | https://www.adafruit.com/product/5046 |
| A4 | **BMI270** IMU breakout (SparkFun or Adafruit) | Tap/lift wake | 1 | 20 | https://www.digikey.com/en/products/result?keywords=BMI270%20breakout |
| A5 | Adafruit **Universal Qi Wireless Receiver** | Prove charging through glass | 1 | 15 | https://www.adafruit.com/product/1901 |
| A6 | Adafruit **Qi Wireless Charging Transmitter** | Puck stand-in | 1 | 27 | https://www.adafruit.com/product/2162 |
| A7 | LiPo 3.7 V ~100–150 mAh, JST-PH | Battery | 2 | 6 ea | https://www.adafruit.com/product/1570 |
| A8 | 6 mm tactile switches, jumper wires, breadboard, USB-C cable | Copy button + wiring | 1 set | 10 | any |

**Subtotal ≈ $150 incl. spare XIAO and LiPo.**

## B. Production BOM — per unit at 100 pcs

| Ref | Part (MPN) | Function | Qty/unit | Est. $ @100 | Source / link |
|-----|------------|----------|---------:|------------:|---------------|
| U1 | **Espressif ESP32-S3-MINI-1-N4R2** (pre-certified, 4 MB flash + 2 MB PSRAM) | MCU + Wi-Fi/BLE | 1 | 3.50 | https://www.digikey.com/en/products/result?keywords=ESP32-S3-MINI-1-N4R2 |
| DS1 | **Sharp LS013B7DH03** 1.28" 128×128 Memory LCD | Screen, ~0 W hold | 1 | 11.00 | https://www.digikey.com/en/products/result?keywords=LS013B7DH03 |
| CAM1 | **Himax HM01B0** 320×320 mono module (FPC) | Ultra-low-power AI camera | 1 | 9.00 | https://www.digikey.com/en/products/result?keywords=HM01B0 |
| U2 | **Bosch BME688** | Weather + air quality (AI-trainable gas) | 1 | 7.00 | https://www.bosch-sensortec.com/products/environmental-sensors/gas-sensors/bme688/ |
| U3 | **Bosch BMI270** | IMU, on-chip gesture/tap | 1 | 2.50 | https://www.bosch-sensortec.com/products/motion-sensors/imus/bmi270/ |
| U4 | **TI BQ51050B** (Qi receiver + Li-ion charger, single chip) | Wireless charging | 1 | 3.20 | https://www.ti.com/product/BQ51050B |
| U5 | **TI TPS63802** buck-boost 3.3 V | System rail from LiPo | 1 | 1.80 | https://www.ti.com/product/TPS63802 |
| U6 | **Analog Devices MAX17048** fuel gauge | Battery % to the site | 1 | 1.40 | https://www.analog.com/en/products/max17048.html |
| L1 | Würth **WE-WPCC** receiver coil, ≤ 0.6 mm with ferrite, ~25 mm | Rx coil behind the glass | 1 | 3.00 | https://www.we-online.com/en/components/products/WE-WPCC |
| BT1 | Custom LiPo **2.0–2.4 × 20 × 30 mm, ~100 mAh**, PCM + NTC, UN38.3 | Battery | 1 | 4.00 | Grepow / PKCELL / Alibaba custom thin-cell vendor (MOQ to confirm) |
| SW1 | Snaptron metal dome, 4 mm, ~200 gf | Copy button | 1 | 0.20 | https://www.snaptron.com/ |
| LED1 | 0402 white LED (camera-active indicator) | Privacy | 1 | 0.05 | LCSC/Digi-Key generic |
| J1 | 2-pad pogo test/charge pad (gold) | Factory programming + fallback charge | 1 | 0.30 | Mill-Max 0906 series target |
| — | Passives, ESD (TPD1E10B06 ×3), FPC connectors (×2) | Support | 1 lot | 2.50 | LCSC (PCBWay turnkey) |
| PCB | 4-layer, **0.6 mm**, 40 × 40 mm, ENIG, camera cutout | PCB | 1 | 2.00 | PCBWay |
| PCBA | SMT both sides, turnkey | Assembly | 1 | 8.00 | PCBWay (setup ~$90 one-off, below) |
| GL1 | Aluminosilicate cover glass 0.4 mm, AR coat, black ink mask, camera hole | Front window | 1 | 3.00 | Custom glass vendor (Alibaba/Dongguan); PCBWay does not do glass |
| ENC | 316L CNC **Part A** back shell (mirror #8) + **Part B** front frame | Body | 1 set | 38.00 | PCBWay CNC + polishing |
| HW | 4× M1.0 × 2 mm Torx screws, silicone gasket, OCA/PSA adhesive | Assembly | 1 | 0.90 | Generic / 3M 300LSE |
| CHG | LOT charging puck (see 09-CHARGER) | Charger | 1 | 15.00 | PCBWay PCBA + CNC |
| PKG | Box, microfibre pouch, QR card linking the PDF manual | Packaging | 1 | 3.00 | PCBWay packaging or local |

**Per unit ≈ $118.** 

## C. 100-unit run budget

| Line | $ |
|------|--:|
| 100 × unit BOM (B) | 11,800 |
| PCBWay PCBA setup, stencil, programming fixture | 350 |
| CNC first-article + fixtures for polishing | 400 |
| Spares (5% attrition: 5 boards + 5 shells) | 600 |
| DHL freight + import duty (US, est.) | 700 |
| **Subtotal production** | **≈ 13,850** |
| FCC Part 15B (module route, D-4) | 3,000–5,000 |
| CE RED (only if selling in the EU) | +5,000–7,000 |

## D. AI-grade sensor notes (req 15)

- **BME688.** Its gas sensor can be trained with Bosch BME AI-Studio to classify air
  signatures (e.g. "coffee brewing", "fresh air", "stale room"). That gives the AI engine a
  real-world trigger for "Coffee time." pager messages.
- **BMI270.** Built-in wrist/tap gesture engine. Tapping the face wakes the device without
  the button, so the button stays reserved for Copy.
- **HM01B0.** Designed for always-available TinyML vision at <2 mW. It can run person or
  presence detection on-device with TFLite Micro. Frames only leave the device on an
  explicit long-press (privacy, R-5).

A PCBWay-format BOM CSV is in [bom-pcbway.csv](bom-pcbway.csv).
