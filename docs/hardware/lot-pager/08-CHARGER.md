# 08 — LOT Pager: Charger (wireless)

## 1. The physics problem

Qi transfers power by magnetic induction at about 110–205 kHz. **Solid stainless steel blocks it.** Eddy currents heat the steel, and the receiver gets almost no power. The steel body of the LOT Pager therefore **cannot** charge through the mirror face.

## 2. Solution: a ring coil under the glass

* The **Qi receiver coil (L1)** is a custom flexible **ring**: inner diameter 27 mm, outer 36 mm, about 10 µH, with a 0.1 mm ferrite sheet behind it. It sits **under the 34 × 34 mm cover glass**, around the display.
* **TI BQ51050B** (Qi v1.2 receiver with an integrated Li-ion charger) charges the 100 mAh cell at **100 mA (1C)** by default, or **200 mA (2C)** if the cell vendor allows it. The current is set by one resistor on the ILIM pin.
* **To charge, the device lies screen-down** on the LOT Dock or any Qi pad. The mirror face points up, which is also the most beautiful way to leave it on a desk.
* The `CHG` pin goes to GPIO21. The firmware shows `CHARGING 64%` on the memory LCD, which works even upside-down because the screen holds its image.

## 3. The LOT Dock (in the box)

| Item | Spec |
|---|---|
| Body | CNC 6061 aluminium puck, Ø60 × 8 mm, bead-blast + clear anodise, with a **40.2 × 40.2 × 1.0 mm recess** that aligns the coil to ±0.5 mm |
| Electronics | 5 W Qi transmitter module (single-coil A11 type, e.g. an NXP MWCT-based or ConvenientPower reference design) |
| Input | USB-C 5 V / 1 A. A 1 m braided cable is included. No power brick (any USB port works) |
| Foreign-object detection | Handled by the Qi Tx IC. Because the recess is lined with a 0.3 mm silicone pad, the steel frame never touches the Tx coil area |
| Indicator | None, because the device screen shows charge state. That keeps LOT quiet |

The device also charges on **any standard Qi pad** (phone chargers) if it lies screen-down and is roughly centred.

## 4. Fallback (if gate G-2 fails)

If the ring coil cannot deliver a full 1C charge (100 mA) at ΔT ≤ 8 °C with the display in place, switch to **two hidden gold pogo contacts** on the back frame edge, with a magnetic dock. The dock still looks like it charges wirelessly. PCB footprints for both options are on EVT so the choice costs no extra spin.

## 5. Charge timing

| Mode | Current | 0 → 80 % | 0 → 100 % |
|---|---|---|---|
| Standard (1C) | 100 mA | ≈ 50 min | ≈ 75 min |
| Fast (2C, cell-permitting) | 200 mA | ≈ 25 min | ≈ 45 min |

## 6. Safety

* The cell is fitted with a protection circuit module (over-voltage, under-voltage and over-current) and an NTC. The BQ51050B TS pin halts charging outside 0–45 °C.
* Shipping: UN38.3 test summary and MSDS from the cell vendor. The cell is under 20 Wh, so it ships under Section II, packed with equipment.
