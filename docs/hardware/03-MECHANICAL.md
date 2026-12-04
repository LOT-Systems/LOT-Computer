# LOT Pager · Mechanical and Enclosure

**Document:** HW-03 · Rev A · 2026-12-04

## 1. Form

- **Outline:** 40.00 × 40.00 mm square, 1.5 mm corner radius, 0.3 mm edge chamfer.
- **Thickness:** 5.0 mm at DVT/PVT, 6.5 mm at EVT.
- **Material:** 316L austenitic stainless. It is low-magnetic, which keeps it from interfering with the Qi field and the IMU, and it resists sweat corrosion.
- **Mass target:** ≤ 28 g.

## 2. Two-part body

```
   SIDE SECTION (not to scale)
   ┌──────────────── FRONT FRAME (316L, satin) ────────────────┐
   │ glass 0.55 │ LCD 0.74 │ coil+ferrite 0.4 (beside LCD)      │
   │ PCB 0.6 + parts 1.0 (camera pocket through PCB)            │
   │ battery 1.6 (DVT) / 2.5 (EVT)                              │
   ╞═══ 0.8 mm insulating seam (zirconia/PEEK) = RF window ═════╡
   │        BACK PLATE 316L 0.5 mm · #8 mirror polish           │
   └────────────────────────────────────────────────────────────┘
```

| Part | Process | Finish | Notes |
|---|---|---|---|
| Front frame | 5-axis CNC from 316L bar | Satin, Ra 0.8 | Window pocket, button bore Ø4.0, BME688 vent (Ø0.6 hole + ePTFE membrane), seam step |
| Back plate | CNC + lapping | #8 mirror, Ra ≤ 0.05 | Blank. Optional laser serial number on the inner face only |
| Seam insert | CNC PEEK (EVT), ceramic zirconia (DVT) | Black matte | Ring between the halves. The antenna faces the seam |
| Button cap | CNC 316L | Polished top | Floats in the frame, travel 0.25 mm onto KMR2 |
| Window | Chemically strengthened glass 0.55 mm | Black ink mask, IR-clear hole over the camera | Bonded with 3M 9474LE |

## 3. Front face layout (looking at the screen)

```
 ┌──────────────────────────────────────┐
 │ ┌──────────────────────────┐   ( ● ) │ ← camera Ø3 aperture
 │ │                          │         │
 │ │   Sharp Memory LCD       │         │
 │ │   128 × 128              │    ▢    │ ← COPY button Ø4
 │ │   "Coffee time!"         │         │
 │ └──────────────────────────┘    ·    │ ← vent for BME688
 └──────────────────────────────────────┘
```

**Verify at EVT:** the LCD active area against the 40 mm outline. If the LS013B7DH03 outline is too wide for the camera and button column, move the camera and button to the bottom edge.

## 4. Wireless charging orientation

The device charges **face-down** on the bundled Qi pad, with the coil behind the glass. Add a small silicone ring to the pad so the glass is not scratched.

**Fallback if efficiency is under 45% at EVT:** 2 magnetic pogo pins in the seam and a puck dock.

## 5. Sealing

The target is IP54 (splash). Glass and seam are glued with adhesive, and the button has a silicone O-ring. The vent uses an ePTFE membrane so the BME688 still measures humidity and VOCs.

## 6. Files to produce (next sessions)

- `cad/lot-pager-evt.step` (Onshape or FreeCAD)
- 2D drawings with GD&T for PCBWay CNC
- Glass drawing (DXF + ink spec)
