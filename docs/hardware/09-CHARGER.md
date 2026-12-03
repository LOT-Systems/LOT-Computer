# 09 — LOT Charging Puck (Wireless Charger)

Document LOT-HW-09 · v0.1 · 2026-12-03 · Requirements 12 + 19

- **Form.** A 50 × 50 × 8 mm square puck in 316L. The top is a silicone or microfibre pad with a
  shallow 40.4 mm recess, so the Tile drops in **face-down** and self-aligns. The recess also
  protects the glass.
- **Electronics.** A Qi transmitter (e.g. NXP/ST single-chip transmitter, or a pre-certified Qi
  Tx module for 100 units). USB-C 5 V input. Small coil tuned for the Tile's ~25 mm Rx coil.
  Charge rate about 0.5 C (~50 mA), which keeps the cell cool.
- **Status.** One white LED under the pad that breathes while charging. The Tile's own screen
  shows `Charging. 64%`. Because the Tile lies face-down, the puck LED is the visible signal.
- **Foreign-object detection** (FOD) on, to protect against keys and coins.
- **Fallback.** The puck also carries 2 spring pins that meet the Tile's edge pogo pads. They
  are used at the factory for flashing and as the D-1 alternative.
- **In the box.** Puck + 1 m USB-C cable (no wall adapter, to reduce cost and certification scope).
- **Cost.** About $15 at 100 units (02-BOM line CHG).
