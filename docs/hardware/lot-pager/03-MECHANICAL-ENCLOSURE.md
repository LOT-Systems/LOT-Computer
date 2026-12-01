# 03 · Mechanical & Enclosure: 2-part Stainless Body

## 1. Envelope

| Parameter | Value |
|---|---|
| Outline | 40.00 × 40.00 mm square, edge radius R2.0, corner radius R4.0 |
| Height | **5.00 mm** nominal (± 0.10) |
| Material | AISI **316L** stainless (skin-safe, corrosion-resistant) |
| Mass target | ≤ 32 g (316L shell ~20 g + glass + cell + PCB) |
| Parts | **Front frame** (part A) + **Back cap** (part B) |

## 2. The two parts

**Part A: Front frame** (the "working" face: screen, camera, button)
- CNC from 316L plate. 0.6 mm side walls, 0.5 mm front band around a 34 × 36 mm glass window.
- Finish: fine bead-blast (matte), so it shows few fingerprints. See decision D-4.
- Holds: 0.5 mm cover glass (bonded on a 0.6 mm ledge with 3M VHB-class PSA), and the **Copy** button
  cap in a 6 mm round pocket at the top-right of the face (stainless cap → silicone plunger → metal dome on the PCB).
- Side-wall Ø0.3 mm laser vent with an ePTFE membrane (IP54) for the BME688 weather sensor.
- **Antenna slot:** 0.4 mm seam between frame and back cap along the top edge, filled with black
  polymer insert. This is the RF exit together with the glass.

**Part B: Back cap** (the "silent" face)
- CNC 316L, 0.6 mm floor, **#8 mirror polish** (Ra ≤ 0.05 µm), no holes and no markings except a
  laser-etched micro serial (0.3 mm text) on the inside lip.
- Closes onto part A with a 0.3 mm lip and a 360° perimeter PSA gasket, which is serviceable with heat.
  No visible screws.

## 3. Z-stack (5.00 mm budget)

Plan layout (front view):
```
┌──────────────────────────────────────┐  40 mm
│ [CAM]  [SoC 7×7]  [ANT]      (COPY)  │  ← top strip, 7.8 mm: camera, SoC, antenna, button
├──────────────────────────────────────┤
│ ┌──────────────────────────────────┐ │
│ │   Sharp Memory LCD 1.3"          │ │
│ │   active ~23 × 27 mm             │ │  ← centre: display, Qi coil and cell stacked
│ │   "Coffee time!"                 │ │     U-shaped PCB on 3 sides (PMIC, Qi, sensors)
│ └──────────────────────────────────┘ │
└──────────────────────────────────────┘
```

**Zone C, centre (display + coil + cell)**

| Layer | mm |
|---|---|
| Cover glass (aluminosilicate, AR) | 0.50 |
| Optical adhesive | 0.10 |
| Sharp LS013B7DH05 (verify on datasheet) | 0.90 |
| Qi receiver coil + ferrite sheet | 0.40 |
| Clearance | 0.10 |
| LiPo 202630 | 2.00 |
| Swell clearance | 0.10 |
| Back cap floor | 0.60 |
| **Total** | **4.70** ✓ |

**Zone T, top strip (camera)**

| Layer | mm |
|---|---|
| Cover glass (un-printed camera window Ø2.2) | 0.50 |
| OVM7692 CameraCubeChip | ~2.50 |
| PCB 4-layer | 0.50 |
| Clearance | 0.20 |
| Back cap floor | 0.60 |
| **Total** | **4.30** ✓ |

**Zone R, PCB ring (components)**

| Layer | mm |
|---|---|
| Front band (steel) | 0.50 |
| Air | 0.70 |
| PCB | 0.50 |
| Tallest part (BME688 0.93) | 1.00 |
| Clearance | 0.20 |
| Back floor | 0.60 |
| **Total** | **3.50** ✓ |

The tightest zone (C) leaves **0.30 mm margin**. That margin is the CNC tolerance and adhesive budget. If the
display or camera on the datasheet is thicker than listed, apply D-2: a 0.5 mm camera boss, or a 5.5 mm body.

## 4. Why the charging is through the front

Steel absorbs the 110–205 kHz Qi field and heats up. With the coil behind the **glass** front, the
device sits **face-down** on the LOT Dock (08). The mirror back faces up, and the device looks like a
polished stone while it charges. Keep ≥ 2 mm between the coil's outer turn and the steel frame (FOD and heating).

## 5. Drawings & CAD to produce (P3)

| File | Tool | Owner |
|---|---|---|
| `SQ01-A-front-frame.step`, `.pdf` (2D drawing, GD&T, Ra callouts) | Fusion 360 / Onshape | ME |
| `SQ01-B-back-cap.step`, `.pdf` | 〃 | ME |
| `SQ01-glass.dxf` (print mask, camera window, AR spec) | 〃 | ME |
| `SQ01-button-cap.step` | 〃 | ME |
| `SQ01-assembly.step` (with the KiCad PCB exported as STEP) | 〃 | ME + EE |

PCBWay CNC order notes: 316L, tolerance ±0.02 mm on the glass ledge and lip, ±0.05 mm general.
Part B gets "mirror polish #8, protective film both sides". Part A gets "bead blast #220 fine, passivation".

## 6. Tests (EVT/DVT)

Drop 1.0 m × 26 on concrete, glass must stay intact. Sweat/salt spray 24 h. IP54. Qi thermal: skin ≤ 41 °C after
60 min of charging. Button 100 k cycles. Seam-gap visual ≤ 0.05 mm.
