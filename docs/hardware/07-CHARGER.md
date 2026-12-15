# 07 · Charger: LOT Dock (wireless)

## 1. Why not a normal Qi pad

Qi works at 110–205 kHz. Stainless steel between the coils absorbs that field as eddy currents.
Charging fails, and the steel heats up, which is a safety issue.
The polished back cannot have a window (brief item 17).
The only non-metal face is the glass front, and the display already covers most of it.
A 19 mm Qi receiver coil (e.g. Würth 760308101214, Ø19 × 0.8 mm) would have to sit **behind** the display, adding 0.8 mm and shielding issues.

## 2. Chosen: NFC wireless charging (NFC Forum WLC 2.x)

| | Device (listener) | Dock (poller) |
|-|-------------------|---------------|
| IC | Renesas **PTX30W** (up to 1 W harvest, I²C) | Renesas **PTX130W** |
| Antenna | Thin loop around the display window, under the glass, on 0.1 mm ferrite | 35 mm PCB loop + ferrite |
| Power | About 250 mW into the cell (60 mAh at about 1C) → full charge in about 75 min | 5 V USB-C |

- The device is placed **face-down** in the dock's felt-lined recess. Magnets in the dock align the device by its steel back (316L is only weakly magnetic, so the recess does the alignment).
- The screen faces down while charging, so the dock LED shows charging state. The device shows its battery level the next time it wakes.

## 3. Dock design

- 52 × 52 × 8 mm square puck (R10 corners) in 6061 aluminium, clear anodized, with a 40.4 × 40.4 × 1.2 mm recess. A round puck would need Ø ≥ 56 mm, because the device diagonal is about 52 mm. A 316L version can match the device.
- USB-C (5 V, CC 5.1 kΩ sink). One white status LED (breathing = charging, solid = full).
- PCB: 2-layer, ordered from PCBWay together with the main board.

## 4. Fallback

If NFC WLC fails EVT (efficiency through the glass and LCD stack < 25 %), fall back to **2 pogo pins + magnets** on the bezel edge of H2.
That is a contact charger, not wireless, so it needs your approval.
