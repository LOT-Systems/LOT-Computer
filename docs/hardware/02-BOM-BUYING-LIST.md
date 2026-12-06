# LOT-01 · 02 · Components & Buying List

All prices are **estimates (USD, Dec 2026) to verify** against live distributor stock before ordering. The links are distributor search links, so they keep working when the exact SKU changes.
Machine-readable copy: [bom/LOT-01-BOM.csv](bom/LOT-01-BOM.csv).

## A. Phase 1 dev-kit (buy now, 2 sets)

| # | Item | Purpose | Est. | Link |
|---|---|---|---|---|
| D1 | ESP32-S3 dev board with 8 MB PSRAM and camera connector (e.g. ESP32-S3-EYE, XIAO ESP32S3 Sense) | MCU + camera bring-up | $15–45 | https://www.digikey.com/en/products/result?keywords=ESP32-S3-EYE · https://www.seeedstudio.com/catalogsearch/result/?q=XIAO%20ESP32S3%20Sense |
| D2 | Sharp Memory LCD breakout 1.3" (LS013B7DH05 class) | Screen bring-up | $25–45 | https://www.adafruit.com/search?q=sharp+memory+display |
| D3 | BME688 breakout | Weather + AI gas | $20 | https://www.adafruit.com/search?q=BME688 · https://www.digikey.com/en/products/result?keywords=BME688 |
| D4 | BHI260AP or BMI270 breakout | Motion / AI gestures | $15–30 | https://www.digikey.com/en/products/result?keywords=BHI260AP |
| D5 | VEML7700 breakout | Ambient light | $5 | https://www.adafruit.com/search?q=VEML7700 |
| D6 | Qi receiver eval board (BQ51050B class) + small Qi TX pad | Charging through glass test | $30–60 | https://www.ti.com/product/BQ51050B · https://www.digikey.com/en/products/result?keywords=BQ51050B%20EVM |
| D7 | LRA/ERM coin haptic + DRV2605L breakout | Pager tick | $10 | https://www.adafruit.com/search?q=DRV2605L |
| D8 | 1S Li-Po 3.7 V 100–150 mAh (thin) | Power budget test | $6 | https://www.adafruit.com/search?q=lipo+100mah |
| D9 | Nordic PPK2 power profiler | µA-level battery life measurement | $100 | https://www.digikey.com/en/products/result?keywords=PPK2 |
| D10 | 40×40 mm 316L test plates (1 polished, 1 bead-blast) + 0.55 mm glass coupons | RF/Qi steel mule | $50 | PCBWay CNC quote: https://www.pcbway.com/rapid-prototyping/CNC-machining/ |

**Phase 1 budget:** ~$450–650 for 2 sets, PPK2 included.

## B. Production BOM (per unit, qty 100)

| Ref | Part (preferred) | Alt | Package / size | Qty | Est. @100 | Link |
|---|---|---|---|---|---|---|
| U1 | **ESP32-S3R8** (8 MB PSRAM in package) | ESP32-S3FH4R2 | QFN56 7×7×0.9 mm | 1 | $3.50 | https://www.digikey.com/en/products/result?keywords=ESP32-S3R8 |
| U2 | 16 MB QSPI flash (W25Q128JW, 1.8 V) | GD25LQ128 | USON8 | 1 | $1.20 | https://www.digikey.com/en/products/result?keywords=W25Q128JW |
| Y1 | 40 MHz crystal 2016 | — | 2.0×1.6 | 1 | $0.40 | https://www.digikey.com/en/products/result?keywords=40MHz%202016%20crystal |
| ANT1 | 2.4 GHz chip antenna (Johanson 2450AT18 class) + π-match | Ignion NN02 | 3.2×1.6 | 1 | $0.80 | https://www.digikey.com/en/products/result?keywords=2450AT18 |
| LCD1 | **Sharp LS013B7DH03** 1.28" 128×128 memory LCD (reflective, silver look) | LS013B7DH05 1.26" 144×168 | ~1 mm thick, FPC | 1 | $12–16 | https://www.digikey.com/en/products/result?keywords=LS013B7DH03 |
| CAM1 | Low-profile VGA camera, **HM0360 / GC0308** class FPC module (≤2.5 mm z) | OV7675 module | ~6×6×2.5 mm | 1 | $5–9 | https://www.digikey.com/en/products/result?keywords=HM0360 |
| U3 | **Bosch BME688** gas/T/RH/P (AI: BME AI-Studio) | BME280 (no gas) | LGA 3×3×0.93 | 1 | $9–11 | https://www.digikey.com/en/products/result?keywords=BME688 |
| U4 | **Bosch BHI260AP** self-learning AI smart sensor (IMU + MCU) | BMI270 | LGA 3.6×4.1×0.83 | 1 | $7–9 | https://www.digikey.com/en/products/result?keywords=BHI260AP |
| U5 | VEML7700 / OPT3004 ambient light | — | 2×2 | 1 | $1.00 | https://www.digikey.com/en/products/result?keywords=OPT3004 |
| U6 | **TI BQ51050B** Qi receiver + Li-ion charger | BQ51003 + BQ25125 | DSBGA/QFN | 1 | $3.50 | https://www.ti.com/product/BQ51050B |
| L1 | Qi Rx coil, thin FPC/wound with ferrite, ≤0.6 mm, ~25–30 mm | Würth WE-WPCC Rx series | custom | 1 | $2.50–4 | https://www.we-online.com/en/components/products/WPCC |
| U7 | Fuel gauge MAX17048 | BQ27441 | WLP 0.9×1.7 | 1 | $1.80 | https://www.digikey.com/en/products/result?keywords=MAX17048 |
| U8 | Buck-boost 3.3 V, low Iq (TPS63900 / TPS62840 buck) | — | WCSP | 1 | $1.50 | https://www.ti.com/product/TPS63900 |
| U9 | Haptic driver DRV2605L + **LRA Ø8×2.5 mm** (or piezo) | — | — | 1+1 | $3.00 | https://www.ti.com/product/DRV2605L |
| SW1 | **Copy button**: low-profile side-actuated tact (Alps SKSL/SKRT series), or capacitive pad under glass (see 03 §3) | — | ≤1.0 mm | 1 | $0.40 | https://www.digikey.com/en/products/result?keywords=SKSL%20tactile |
| BT1 | Custom Li-Po 1S, **~80 mAh, ≤1.6 mm**, L-shape, PCM + NTC, UN38.3 | Stock 302530 (~100 mAh) | — | 1 | $3–6 (MOQ 500–1k) | https://www.pcbway.com/ (battery sourcing via PCBA) or a cell vendor |
| J1 | 5-pad pogo test/flash/recovery contacts (under glass edge or inside) | Tag-Connect footprint | — | 1 | $0 | https://www.tag-connect.com/ |
| PCB1 | 6-layer HDI, 0.6 mm, 1 laser via, ENIG | 4-layer 0.8 mm | 36×36 mm | 1 | $8–15 (with PCBA ~$25–40) | https://www.pcbway.com/orderonline.aspx |
| FPC1 | Flex for LCD/camera tail if required | — | — | 0–1 | $2 | PCBWay FPC |
| MECH | 316L body (2 parts) + glass + gaskets + 4× M1.0 screws or PSA + ePTFE vent | — | — | 1 set | $30–70 | see 03 + 09 |
| DOCK | LOT charging dock: 5 W Qi TX (e.g. TI BQ500212A / NXQ1TXH5 ref design or certified TX module), USB-C, aluminum/steel puck + silicone top | — | Ø60×10 mm | 1 | $10–18 | https://www.ti.com/product/BQ500212A |
| PKG | Box, insert, printed User Manual card | — | — | 1 | $4–8 | — |

### Per-unit summary (qty 100, estimate)

| Bucket | Low | High |
|---|---|---|
| Electronics (parts + PCB + PCBA) | $60 | $90 |
| Enclosure (2 steel parts, polish, glass, sealing) | $35 | $75 |
| Battery | $4 | $8 |
| Dock | $10 | $18 |
| Packaging + manual | $4 | $8 |
| **Unit cost** | **$113** | **$199** |

**One-time (NRE), estimate:** PCB layout/RF $0 (in-house) to $6k; CNC fixtures + polish setup $1–3k; glass tooling $0.5–1.5k; battery tooling $0.5–1k; FCC + CE testing $10–25k; UN38.3 $2–4k. **Total NRE ≈ $14–40k.**
**100-unit program total ≈ $26–60k.**
