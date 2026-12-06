# LOT-01 · 05 · Charging (Charger + Wireless Charger)

## 1. Physics constraint
Inductive charging (Qi, ~110–205 kHz) and NFC-WLC (13.56 MHz) **cannot pass through stainless steel**. The steel absorbs the field as eddy-current heat. LOT-01 therefore **charges through its glass face (Face B)**: you lay it face-down on the dock.

## 2. Device side
- **TI BQ51050B**: Qi-compliant receiver with an integrated Li-ion charger. No separate charger IC is needed.
- Charge current 100–150 mA (≈1–2C for an 80 mAh cell, set by ILIM). Full charge in ~60–75 min.
- Coil: thin ~25–30 mm receive coil with ferrite shielding, sandwiched between the LCD and the PCB. The ferrite shields the PCB ground and steel back, which keeps coupling efficiency up.
- NTC on the cell; thermal foldback at 42 °C (the steel back will feel warm: limit the surface to ≤ 41 °C).
- Foreign-object detection is handled by the transmitter. Firmware shows `Charging 64%` on the memory LCD while docked.

## 3. LOT Dock (charger)
- Ø60 × 10 mm puck. Bead-blasted aluminum or steel base. Soft silicone/microfiber top so the glass doesn't scratch.
- Electronics: a 5 W Qi TX (TI BQ500212A reference design or a pre-certified TX module), USB-C 5 V input, white status LED.
- An alignment ring of 4 small magnets in the dock + a steel target in the device. Use weak magnets so the device clicks into center without disturbing the IMU.
- Packaging includes a USB-C cable. Power adapter not included.

## 4. Backup / factory charging
- Pogo pads (VBAT/GND) under the bezel edge, used only for factory flashing, test and recovery. They are not user-facing.

## 5. Fallback if Qi coupling is too weak (risk R3)
- Switch to **NFC wireless charging (NXP PTX30W + PTX100W)**: a smaller antenna, ~250 mW, slower but fine for an 80 mAh pager.
- Or a 2-pin magnetic contact charger on the bezel edge. This is a reliable fallback but adds visible contacts.
