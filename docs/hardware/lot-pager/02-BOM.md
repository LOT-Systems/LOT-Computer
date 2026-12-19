# 02 — LOT Pager: Components Buying List (BOM)

**Revision:** BOM-A (EVT) · **Basis:** 100-unit run · **Currency:** USD
**Prices are budgetary estimates (Dec 2026) for planning only.** Confirm every line with an LCSC, DigiKey or PCBWay quote before release. The links go to the manufacturer product page or a distributor search, so they stay valid when stock changes. Machine-readable copy: [`bom.csv`](bom.csv).

## 1. Line items (per unit)

| Ref | Part | MPN | Qty | Ext. $ | Buy | Notes |
|---|---|---|---|---|---|---|
| U1 | ESP32-S3 SoC (4MB flash + 2MB PSRAM in-package; Wi-Fi 4 + BLE 5; DVP camera IF) | Espressif ESP32-S3FH4R2 | 1 | $3.20 | [link](https://www.lcsc.com/search?q=ESP32-S3FH4R2) | Chip-down for 5 mm height; needs own FCC ID (see 03-ROADMAP risk R-02) |
| Y1 | 40 MHz crystal 2016 10ppm | Epson/TXC 40MHz 2016 | 1 | $0.25 | [link](https://www.lcsc.com/search?q=40MHz%202016%20crystal) |  |
| ANT1 | 2.4 GHz ceramic chip antenna | Johanson 2450AT18A100 | 1 | $0.40 | [link](https://www.digikey.com/en/products/result?keywords=2450AT18A100) | Placed under glass window edge — never under steel |
| U2 | Qi wireless receiver + integrated Li-ion charger (WCSP) | Texas Instruments BQ51050B | 1 | $3.50 | [link](https://www.ti.com/product/BQ51050B) | Wireless charging (req 12 + 19) |
| L1 | Qi Rx ring coil flex (ID 27 / OD 36 mm; ~10 uH) + ferrite sheet | Custom (Würth / Sunlord / TDK) | 1 | $2.50 | [link](https://www.we-online.com/en/components/products/WIRELESS_CHARGING) | Custom ring to surround display; EVT gate G-2 |
| U3 | Li-ion fuel gauge (ModelGauge; 1-cell) | Analog Devices MAX17048G+T10 | 1 | $1.80 | [link](https://www.digikey.com/en/products/result?keywords=MAX17048G%2BT10) |  |
| U4 | 3.3 V buck 750 mA 60 nA Iq | Texas Instruments TPS62840DLCR | 1 | $1.10 | [link](https://www.ti.com/product/TPS62840) | Handles ESP32-S3 Wi-Fi TX peaks |
| L2 | 2.2 uH 0806 inductor | Murata DFE201610E-2R2M | 1 | $0.20 | [link](https://www.digikey.com/en/products/result?keywords=DFE201610E-2R2M) |  |
| BT1 | LiPo 3.7 V ~100 mAh 1.6x28x30 mm with PCM + NTC | Custom pouch (e.g. Grepow / EEMB) | 1 | $3.50 | [link](https://www.grepow.com/) | UN38.3 + MSDS required for shipping |
| U5 | AI gas + temperature + humidity + pressure sensor (BSEC2 / BME AI-Studio) | Bosch BME688 | 1 | $9.00 | [link](https://www.bosch-sensortec.com/products/environmental-sensors/gas-sensors/bme688/) | Weather sensor (req 14) + AI-grade (req 15) |
| VENT1 | ePTFE vent membrane disc 3 mm adhesive | Gore / Saati protective vent | 1 | $0.60 | [link](https://www.gore.com/products/categories/venting) | Lets BME688 read ambient air through the frame |
| U6 | 6-axis IMU with on-chip AI gesture / wrist-wake | Bosch BMI270 | 1 | $2.80 | [link](https://www.bosch-sensortec.com/products/motion-sensors/imus/bmi270/) | Wake on lift/tap; optional (DNP-able) |
| CAM1 | AI-oriented ultra-low-power VGA mono camera module (DVP; on-chip motion detect) | Himax HM0360 module (FPC) | 1 | $10.00 | [link](https://www.himax.com.tw/products/cmos-image-sensor/always-on-vision-sensors/) | Camera (req 5). Alt colour: GalaxyCore GC0308 DVP module |
| DSP1 | 1.28in 128x128 Sharp Memory LCD (reflective; always-on; ~10 uW) | Sharp LS013B7DH03 | 1 | $11.00 | [link](https://www.digikey.com/en/products/result?keywords=LS013B7DH03) | Simple pager screen (req 18); silver-grey look |
| SW1 | Ultra-thin tactile switch 3x2x0.6 mm | C&K KXT3 series | 1 | $0.35 | [link](https://www.ckswitches.com/) | Copy button under steel actuator (req 16) |
| M1 | Coin ERM vibration motor dia 7-8 x <=2.0 mm | Vybronics / Jinlong coin ERM | 1 | $0.90 | [link](https://www.vybronics.com/coin-vibration-motors) | Pager buzz |
| Q1 | N-MOSFET SOT-723 + flyback diode for ERM | Nexperia PMZB290UNE + BAT54 | 1 | $0.15 | [link](https://www.lcsc.com/search?q=PMZB290UNE) |  |
| PASS | Resistors / capacitors / ESD (0201/0402; ~60 pcs) | Various | 1 | $1.50 | [link](https://www.lcsc.com/) |  |
| PCB | 4-layer HDI 0.6 mm FR-4 36x36 mm ENIG + display/camera FPC tails | PCBWay HDI | 1 | $6.00 | [link](https://www.pcbway.com/orderonline.aspx) | Rigid-flex option quoted at EVT |
| PCBA | Turnkey SMT assembly (both sides) + stencil amortised + AOI/X-ray (QFN/WCSP) | PCBWay Assembly | 1 | $8.00 | [link](https://www.pcbway.com/) | PCBWay → PCB Assembly → Turnkey |
| MECH1 | Front plate 316L stainless 40x40 mm; #8 mirror polish; internal pocket | PCBWay CNC Machining | 1 | $14.00 | [link](https://www.pcbway.com/) | Polished side (req 17); part 1 of 2 (req 3) |
| MECH2 | Back frame 316L stainless 40x40x5 mm shell; bead-blast; window + button + vent apertures | PCBWay CNC Machining | 1 | $18.00 | [link](https://www.pcbway.com/) | Camera/screen/button side (req 18); part 2 of 2 (req 3) |
| GLASS1 | Cover glass 0.4 mm chemically strengthened (or sapphire) 34x34 mm; AR; black print; camera aperture | Custom (Lens Technology / local glass shop) | 1 | $4.00 | [link](https://www.pcbway.com/) | Sapphire upgrade ~ +$12 |
| ADH1 | OCA + perimeter gasket + battery PSA kit | 3M / Tesa die-cut | 1 | $0.80 | [link](https://www.3m.com/) |  |
| SCR1 | M1.0 x 2.5 Torx T3 stainless screws | Generic | 4 | $0.40 | [link](https://www.mcmaster.com/) |  |
| MARK | Laser marking (LOT mark + serial + FCC ID) on back frame | PCBWay finishing | 1 | $1.00 | [link](https://www.pcbway.com/) |  |
| DOCK | LOT Dock: 5 W Qi Tx module in CNC aluminium puck with 40x40 recess + USB-C cable | Qi Tx module (e.g. NXP/ConvenientPower reference) + CNC | 1 | $9.00 | [link](https://www.pcbway.com/) | Charger (req 12); also works on any Qi pad |
| PKG | Box + printed quick-start + warranty card | Local print | 1 | $4.00 | — | PDF manuals ship digitally (req 7) |

## 2. Cost roll-up

| Group | $/unit |
|---|---|
| Compute | $3.45 |
| RF | $0.40 |
| Power | $12.60 |
| Sensor | $12.40 |
| Camera | $10.00 |
| Display | $11.00 |
| UI | $1.40 |
| Passives | $1.50 |
| PCB | $14.00 |
| Body | $38.20 |
| Charger | $9.00 |
| Packaging | $4.00 |
| **BOM subtotal** | **$117.95** |
| Attrition + spares (10 %: extra PCBA, glass, LCD) | $11.80 |
| **Landed BOM per unit** | **≈ $130** |
| **100-unit materials + build** | **≈ $12,974** |

### One-time costs (NRE): budgetary

| Item | $ |
|---|---|
| EVT PCB/PCBA spins × 2 (10 boards each, HDI + stencil) | 2,500 |
| CNC first articles 316L × 10 sets + polish trials | 1,500 |
| Custom Qi ring coil samples (2 iterations) | 800 |
| Cover-glass print screen + die-cut tooling | 600 |
| Test fixture (pogo bed, Qi pad, USB) × 2 | 1,000 |
| **FCC Part 15 intentional-radiator certification (chip-down radio)** | 12,000 – 18,000 |
| Battery UN38.3 / MSDS (from cell vendor, usually included) | 0 – 1,500 |
| **NRE total** | **≈ $18k – $26k** |

**Program total for 100 units:** ≈ **$31k – $39k**, which is **$310 – $390 per unit** all-in. Without FCC certification (e.g., internal / R&D units marked "not for sale") the total falls to ≈ $19k.

## 3. Buying sequence

1. **Now (R1 bring-up, ≈ $250):** ESP32-S3-DevKitC-1, Adafruit SHARP Memory Display breakout (1.28″), BME688 breakout, BMI270 breakout, MAX17048 breakout, a coin ERM, 100 mAh LiPo, and a TI BQ51050B EVM with a Qi pad. All are available from DigiKey or Mouser.
2. **R2 EVT (long-lead first):** HM0360 module samples (Himax distributor, 4–8 weeks), custom 100 mAh pouch cell (Grepow / EEMB, 4–6 weeks), custom Qi coil (Würth / Sunlord, 3–5 weeks).
3. **R4 production:** PCBWay turnkey buys the commodity parts (U1, U3, U4, passives) through LCSC. Consign the long-lead parts (CAM1, DSP1, BT1, L1) to PCBWay.

## 4. Alternates

| Ref | Alternate | Trade-off |
|---|---|---|
| U1 | ESP32-S3-MINI-1-N4R2 module | Pre-certified FCC ID, saving $12–18k, but adds about 2 mm, so the device becomes ~7 mm |
| CAM1 | GalaxyCore GC0308 (colour VGA DVP) | Colour image, but higher power and no on-chip motion detection |
| DSP1 | 0.85″ 128 × 128 TFT (GC9107) | Colour, but needs a backlight, about 20 mA, and is not always-on |
| BT1 | 1.2 mm × 30 × 30 mm ~70 mAh | +0.4 mm margin, but ~5 days of battery |
| GLASS1 | Sapphire 0.3 mm | Scratch-proof premium face, ≈ +$12 |
