---
title: "LOT HC-1 — Mechanical & Enclosure"
subtitle: "LOT Hardware Computer · Doc 03 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 03 · MECHANICAL & ENCLOSURE

```
DOCUMENT   HC1-03 / MECH          REV   A
ENVELOPE   40.0 × 40.0 × 5.0 mm (target)  ·  6.0 mm (fallback, gate G1)
MATERIAL   316L stainless steel, 2 parts  ·  glass window on function side
```

## 01 · Two-part body

| Part | Side | Finish | Holds |
|------|------|--------|-------|
| **Back shell** | Polished side | Mirror #8 polish, no marks except a laser micro-mark "LOT" + serial on the inner wall | Battery, PCB stack, all walls (it is a shallow tray) |
| **Front bezel** | Function side | Brushed or fine bead-blast (silver, low glare), 1.0 mm rim | Glass window, button pin, vent |

- Wall 0.6 mm, floor 0.3 mm. Corner radius R3 outside; edge chamfer 0.2 mm.
- Bezel joins shell with a 0.4 mm step-lap; bonded with die-cut VHB plus two
  hidden M1.0 screws reached from the front under the glass edge
  (serviceable) **or** permanent adhesive (cheaper, not serviceable).
  Decision **D6** at session S4.
- Weight estimate: ~17 g (steel ~12 g, glass 1.5 g, battery 2.5 g, PCB 1 g).

## 02 · Z-stack budget (front → back)

| # | Layer | Thickness mm | Cumulative |
|---|-------|-------------:|-----------:|
| 1 | Cover glass (strengthened, AR) | 0.40 | 0.40 |
| 2 | OCA / PSA | 0.05 | 0.45 |
| 3 | Memory LCD (LS011B7DH03) | 0.80 | 1.25 |
| 4 | Qi RX coil 0.45 + ferrite 0.10 | 0.55 | 1.80 |
| 5 | PCB, 4-layer 0.6 mm (top side: only ≤0.5 mm parts outside coil) | 0.60 | 2.40 |
| 6 | Bottom-side parts ≤0.95 mm around a 1.8 mm pouch cell | 1.80 | 4.20 |
| 7 | Swell + tolerance gap | 0.15 | 4.35 |
| 8 | Back shell floor | 0.30 | **4.65** |
|   | **Margin to 5.00** | **0.35** | |

The camera module (≤2.3 mm) drops through a PCB cut-out in the top-left
corner and spans layers 3–6; the battery outline avoids that corner.

```
 SECTION A-A (not to scale)
 ┌──────────────────── glass 0.40 ───────────────────────┐
 │cam│  LCD 0.80                         │ btn pin       │
 │ m │  coil + ferrite 0.55              │               │
 │ o │  PCB 0.60 ─────────────────────── │               │
 │ d │  [ parts ] [   LiPo 1.80   ] [parts]              │
 └───┴── back shell floor 0.30 (mirror) ─────────────────┘
```

## 03 · Function-side layout (front face, 38 × 38 visible window)

```
 +--------------------------------------+
 | (o) cam 3.0Ø       BME688 vent .     |  <- top band 8 mm
 | +----------------------------------+ |
 | |   160 x 68  MEMORY LCD           | |  <- 31.8 x 13.4 mm
 | |   "Coffee time!"                 | |
 | +----------------------------------+ |
 |                                      |
 |               ( COPY )               |  <- 6 mm button pin, bottom band
 +--------------------------------------+
 ink mask: black, openings for LCD, camera, vent
```

## 04 · Radio + wireless-power windows (why the glass is mandatory)

- **Qi through steel does not work** — eddy currents heat the steel and the
  charger refuses (foreign-object detection). The coil sits under the glass;
  the device charges **face-down**. The pad must be soft-topped (silicone)
  to protect the glass. BMI270 detects "face-down + charging" and shows a
  charge glyph when lifted.
- **Wi-Fi/BLE antenna** sits at the top edge under the glass, 3 mm keep-out
  from the steel bezel; bezel slot (0.3 mm, glass-filled) on the top edge is
  the fallback if range tests fail (gate G2).
- The coil lies under the LCD. Memory-LCD pixel electrodes are metal and will
  absorb some field. **Risk R2.** Mitigation A: perimeter wire-wound coil around
  the LCD. Mitigation B: NFC wireless charging (13.56 MHz, smaller antenna,
  ~250 mW — enough for 120 mAh at ~0.5 C).

## 05 · Environment

- Splash-resistant (IPX4 goal): glass PSA seal, silicone-sealed button pin,
  ePTFE vent over BME688 (the sensor must breathe; no full sealing).
- Thermal: BME688 placed away from ESP32-S3 and the charger IC; firmware
  applies self-heating compensation (Doc 05 §06).

## 06 · Deliverables for session S4

STEP files for both shells, glass DXF with ink mask, PCB outline DXF,
exploded drawing, PCBWay CNC quote pack (material cert, finish spec, tolerance
±0.02 mm on mating step).
