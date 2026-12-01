# 08 · Charger: Qi Receiver + LOT Dock

## 1. In the device (receiver)

| Item | Spec |
|---|---|
| Receiver | TI **BQ51050B**: Qi (WPC 1.2) receiver with an integrated Li-ion charger, so no second charger IC is needed |
| Coil | Thin flex receiver coil with ferrite, ≤ 0.4 mm, Ø ~26 mm, behind the display and glass |
| Charge current | 0.5–1 C → **45–85 mA** (cell-friendly; ~1.5 h to 100 %) |
| Thermal | NTC on the cell; charging pauses at 42 °C |
| Orientation | **Face-down** (glass on the pad, polished steel up) |

## 2. LOT Dock (wireless charger in the box)

A generic Qi pad will work, but a 40 mm device on a 5 W pad tends to misalign and warm the steel. The Dock is
tuned for this coil:

| Item | Spec |
|---|---|
| Transmitter | TI **BQ500212A** (5 V, WPC A11-class) or a pre-certified 5 W Tx module, A11 coil |
| Input | USB-C, 5 V / 1 A (cable in the box, no wall brick) |
| Body | Ø 60 × 8 mm CNC 6061 aluminium, bead-blast + anodised black, with a 40.4 × 40.4 × 0.8 mm square recess for self-alignment |
| Top | 0.5 mm glass or PC insert over the Tx coil (no metal in the field) |
| Indicator | One white LED: breathing while charging, off when full |
| FOD | Foreign-object detection on. The recess and the coil distance are tuned so the steel rim stays below the FOD threshold |
| BOM | ~USD 15–25 / unit at 100 (02 §C) |

## 3. Tests

Charge efficiency ≥ 45 % in the Dock. Device skin ≤ 41 °C. Dock top ≤ 45 °C. 1,000 place/remove cycles. Charging status is shown on the device
LCD ("Charging 63 %") and reported in `/telemetry` (`batt.chg`).
