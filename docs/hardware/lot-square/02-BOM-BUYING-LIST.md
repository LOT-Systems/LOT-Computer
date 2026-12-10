# LOT Square — Components Buying List (BOM)

Source of truth: [`hardware/lot-square/bom/bom.csv`](../../../hardware/lot-square/bom/bom.csv), 25 lines.
All prices are **planning estimates at 100-unit quantity**, in USD, from Dec 2026. Confirm each one with a live quote before ordering. Links go to the manufacturer page or a distributor keyword search, so they keep working when part suffixes change.

## 1. Electronics

| Ref | Part | Why this part | Est. $ | Link |
|---|---|---|---|---|
| U1 | **ESP32-S3** (MINI-1 module for EVT, QFN chip-down for DVT) | Wi-Fi + BLE, camera DVP port, AI vector instructions, mature OTA and secure boot | 3.50 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=ESP32-S3-MINI-1-N8) |
| U3 | **Bosch BME688** | Weather sensor: temperature, humidity and pressure, plus an AI gas sensor (BSEC2) | 7.50 | [Bosch](https://www.bosch-sensortec.com/products/environmental-sensors/gas-sensors/bme688/) |
| U4 | **Bosch BHI260AP** | Self-learning AI motion hub. Detects "flip face-up" to wake the screen and runs gestures at µW | 6.00 | [Bosch](https://www.bosch-sensortec.com/products/smart-sensor-systems/bhi260ap/) |
| U5 | **Himax HM0360** module | Ultra-low-power VGA "always-on vision" AI image sensor | 9.00 | [Himax](https://www.himax.com.tw/products/cmos-image-sensor/always-on-vision-sensors/) |
| DS1 | **Sharp memory LCD 1.28″ 128×128** | Silver-grey reflective panel, readable in sunlight, holds an image at ~0 W | 12.00 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) |
| U6 | **TI BQ51050B** | Wireless RX and Li-ion charger in one chip | 2.80 | [TI](https://www.ti.com/product/BQ51050B) |
| L1 | Custom FPC perimeter RX coil + ferrite | Has to fit around the display under the glass | 3.00 | [PCBWay FPC](https://www.pcbway.com/flexible-pcb-manufacturing.html) |
| BT1 | Ultra-thin LiPo 1.6–2.0 mm, 60–90 mAh | Height budget | 4.00 | RFQ (custom cell) |
| U7 | MAX17048 fuel gauge | Accurate % shown on screen | 1.60 | [ADI](https://www.analog.com/en/products/max17048.html) |
| U8 / M1 | DRV2605L + 8 mm coin LRA | The pager tap | 3.80 | [TI](https://www.ti.com/product/DRV2605L) · [LRA](https://www.digikey.com/en/products/result?keywords=LRA+8mm+coin) |
| SW1 | C&K KMR2 low-profile tactile switch | Copy button, 1.9 mm | 0.60 | [Digi-Key](https://www.digikey.com/en/products/result?keywords=KMR221G) |
| U9 | TPS62840 buck | 60 nA quiescent current, which protects the deep-sleep budget | 1.30 | [TI](https://www.ti.com/product/TPS62840) |
| LED1 | 0402 camera indicator LED | Wired in hardware to the camera power rail, so firmware cannot disable it | 0.05 | — |

## 2. Mechanical & PCB (PCBWay)

| Ref | Item | Est. $ | Link |
|---|---|---|---|
| PCB1 + PCBA | 4-layer 0.6 mm ENIG, 37 × 37 mm, turnkey SMT, both sides | 14.00 | [PCBWay PCBA](https://www.pcbway.com/pcb-assembly.html) |
| H1 | 316L back cup, CNC, **#8 mirror** back | 32.00 | [PCBWay CNC](https://www.pcbway.com/rapid-prototyping/manufacture/?type=2) |
| H2 | 316L front bezel 0.5 mm + bonded glass | 14.00 | same |
| G1 | 0.55 mm aluminosilicate glass, silver mirror-ink border, cutouts | 4.50 | RFQ |
| V1 | Gore ePTFE adhesive vent | 0.80 | [Gore](https://www.gore.com/products/categories/venting) |
| A1 | Die-cut adhesives | 0.70 | — |

## 3. Charger dock & packaging

| Item | Est. $ |
|---|---|
| Dock: matched TX coil, TX controller (BQ500212A class), USB-C 5 V, magnets, CNC steel/aluminium puck | 18.00 |
| Packaging + printed quick-start | 4.00 |

## 4. Cost roll-up (planning)

| Bucket | Per unit | × 100 |
|---|---|---|
| Device BOM + PCBA + housing | **≈ $121** | $12,100 |
| Dock + packaging | ≈ $22 | $2,200 |
| **Variable cost** | **≈ $143** | **≈ $14,300** |

| One-time / NRE (estimate) | $ |
|---|---|
| EVT (5 units, prototype CNC + PCBA + stencils) | 2,500–4,000 |
| DVT (15 units) | 3,500–6,000 |
| Test fixtures (pogo-bed, RF shield box, charge jig) | 1,500–3,000 |
| FCC 15B + CE (with certified module) | 4,000–8,000 |
| **or** FCC 15C intentional radiator + CE RED (chip-down, 5.0 mm) | 12,000–25,000 |
| UN38.3 cell report (usually supplied by the cell vendor) | 0–3,000 |
| **Total programme, 100 units, module path** | **≈ $26k–38k** |

## 5. Dev-kit for Session 3 (buy now, ~$120 total)

- ESP32-S3-DevKitC-1 — [Espressif](https://www.espressif.com/en/products/devkits)
- BME688 breakout (Adafruit / Pimoroni) — [search](https://www.adafruit.com/?q=BME688)
- BHI260AP shuttle/eval board, or start with BMI270 — [Bosch](https://www.bosch-sensortec.com/software-tools/tools/application-board-3-0/)
- Sharp memory LCD 1.28″ breakout — [search](https://www.adafruit.com/?q=sharp+memory+display)
- HM0360 / HM01B0 eval module — [search](https://www.digikey.com/en/products/result?keywords=HM0360)
- DRV2605L haptic breakout + coin LRA — [search](https://www.adafruit.com/?q=DRV2605L)
- Any 5 W Qi pad + BQ51050B EVM for the charging tests — [TI](https://www.ti.com/tool/BQ51050BEVM-764)
