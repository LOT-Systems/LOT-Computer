<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 03 · Mechanical: Body, Stack-up & Charger

**Doc:** LOT-PAGER-03 · **Rev:** 0.1 (2026-12-12)

## 1. Two-part stainless body

| Part | Material | Process | Finish | Features |
|---|---|---|---|---|
| **FRAME** (front + walls) | 316L stainless | 5-axis CNC from bar | Outer walls: fine bead-blast or brushed. Front lip: polished chamfer 0.2 mm. | 1.2 mm walls. Glass pocket 38.8 × 38.8 × 0.6 mm. Inner ledge for the back plate. Ø0.6 mm vent with ePTFE patch (weather sensor). 4-pad pogo window 6 × 2 mm on the bottom edge (factory and backup charging). 2 internal snap ribs. |
| **BACK** (polished side) | 316L, 0.5 mm | CNC or fine-blank, then lap | **Mirror #8**, optional clear PVD against fingerprints | No holes or screws. The piezo disc is bonded on the inside (it is the pager tap). An optional LOT mark is laser-etched on the *inside* only. |

**Joining:** the back plate drops into the frame ledge. It is held by a 0.1 mm die-cut 3M 300LSE ring plus 2 snap ribs. Service: warm to 60 °C, then suction-lift. This is a phone-style repair, so the polished face stays unbroken.

**Weight estimate:** frame about 14 g, back about 6 g, glass about 2 g, internals about 6 g. **Total about 28 g.**

## 2. Z stack-up (front → back)

| Layer | Rev A EVT (mm) | Rev B DVT (mm) |
|---|---|---|
| Cover glass, aluminosilicate | 0.70 | 0.55 |
| OCA (display bond) | 0.15 | 0.10 |
| Sharp LS013B7DH03 memory LCD | 0.80 | 0.80 |
| PCB (Rev A 0.8 std / Rev B 0.6 HDI) plus tallest part | 1.60 | 1.20 |
| LiPo pouch | 2.00 (≈150 mAh) | 1.20 (≈80–100 mAh) |
| Piezo plus PSA | 0.25 | 0.25 |
| Back plate | 0.50 | 0.50 |
| Clearance and swell allowance | 0.50 | 0.40 |
| **Total** | **6.50** | **5.00** |

Rev B has zero margin. The DVT must measure every layer from real samples before the CNC programs are frozen.

## 3. Front-face layout (looking at the glass)

```
 ┌──────────────────────── 40.0 ────────────────────────┐
 │  ink mask 1.6                                        │
 │   ┌──────────── active 23.0 × 23.0 ───────────┐      │
 │   │         128 × 128 memory LCD              │      │   NFC-WLC loop antenna
 │   │                                           │      │   runs in the ink-mask
 │   └───────────────────────────────────────────┘      │   border, all 4 sides
 │                                                      │
 │   (o) CAM Ø2.0 clear      ANT keep-out   [  Copy  ]  │   Copy = 10 × 6 mm
 │   corner column 3.7 deep   8 × 3 mm      printed     │   capacitive pad,
 └──────────────────────────────────────────────────────┘   subtle printed bar
```

- **Camera:** the module sits in a PCB cutout in the bottom-left corner column (glass to back = 3.7 mm usable). Its lens is directly behind a clear Ø2.0 mm window in the ink mask.
- **Antenna:** a chip antenna sits at the PCB edge under the bottom ink strip, with no copper and no steel within 3 mm above it. This strip is the device's only RF window (R2).
- **Copy pad:** copper on the PCB top layer, read through 0.55 mm of glass with the ESP32-S3 touch peripheral. It also acts as a wake source.

## 4. Environmental targets

- Splash resistance IPX4 (glass bonded, vent membrane, pogo pads sealed with gold-plated inserts)
- Drop: 1.2 m onto concrete ×10, on faces and corners. The glass sits 0.1 mm below the frame lip.
- Operating range: 0–40 °C. Charging range: 5–40 °C (enforced by the BQ25120A NTC).

## 5. Charger (requirements 12 and 19)

> **Superseded by LOT-PAGER-07 (Rev 0.2).** The magnet alignment below does not work, because 316L is non-magnetic. The puck now uses a square pocket instead.

**Why not Qi:** the back is solid steel, and Qi cannot pass through it; it would only heat the plate. The front face is mostly display, so there is no room for a ≥ 20 mm Qi coil and ferrite.

**Solution: NFC Wireless Charging (NFC Forum WLC).**

| | Device (listener) | Puck (poller) |
|---|---|---|
| Chip | Renesas PTX30W | Renesas PTX130W |
| Antenna | Flex loop in the glass border with a ferrite sheet behind it | PCB loop under a felt top |
| Power | About 250 mW–1 W (re-measure at EVT) | 5 V USB-C in |
| Alignment | 4 ring magnets in the puck attract the steel frame, so the device lands face-down and centred | |

A 100 mAh cell at about 0.5 W charges to 80 % in roughly 1 h.

**Bonus:** the same NFC antenna lets a phone tap to open the pairing page. This is on the roadmap.

**Puck:** Ø 55 × 8 mm, aluminium or 316L, felt top so the glass never touches metal, and a USB-C cable. One status dot sits on the side of the puck, not on the device.

## 6. CAD deliverables for PCBWay (EVT)

1. `frame.step`, `back.step`, `glass.dxf` (ink-mask layers), `puck.step`
2. 2D drawings with GD&T: back-plate flatness 0.05 mm, Ra ≤ 0.025 µm mirror area
3. Finish callouts: mirror #8 back, bead-blast frame walls; the critical-cosmetic A-surface is the back plate
