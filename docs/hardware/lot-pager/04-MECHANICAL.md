---
title: "LOT Pager P1 — Mechanical: Two-Part Stainless Body"
subtitle: "Document HW-04 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Mechanical Design

## 1. Envelope

- **Outline:** 40.0 × 40.0 mm square, corner radius R3.0, edge chamfer 0.3 × 45°, polished.
- **Height:** 5.0 mm (DVT target), 6.0 mm (EVT).
- **Mass target:** ≤ 28 g. 316L has a density of 7.98 g/cm³; at about 2.2 cm³ of steel that is roughly 18 g of steel plus 9 g of internals.
- **Colour / material finish:** "flat silver" in natural 316L. No paint.

## 2. Two-part construction

```
 Section A–A (not to scale)
   ┌───────────── cover glass 0.55 ─────────────┐   ← FRONT (screen / camera / button)
 ┌─┤ bezel (Part B) 316L, 1.0 wall              ├─┐
 │ │  LCD │ coil+ferrite │ PCB │ cam │ ERM       │ │
 │ │            LiPo 2.0                          │ │
 └─┴──────────── back shell (Part A) 316L ───────┴─┘   ← BACK (mirror polish #8)
```

| Part | Process | Finish | Key features |
|---|---|---|---|
| **A — Back shell** | 5-axis CNC from 316L bar | Outer face **#8 mirror**; inner face as-machined | 0.4 mm floor (0.25 under battery); 4 × M1.2 blind bosses; vent port Ø0.8 mm on the side wall (BME688); optional laser engraving (logo, serial) |
| **B — Front bezel** | CNC 316L | Top edge polished; sides blended with the back shell | 1.0 mm side wall; 0.6 mm glass ledge; button bore Ø5.2; gasket groove 0.5 × 0.4 |
| Button cap | Swiss turning, 316L | Polished, 0.4 mm proud of the glass | Retaining flange; actuates the snap dome through a silicone plunger |
| Cover glass | Aluminosilicate 0.55 mm, CNC, chemically strengthened | AR + anti-fingerprint; black ink mask with 2 windows | Camera hole Ø2.4 (or ink-free window), button hole Ø5.4 |

**Joining:** EVT uses 4 × M1.2 Torx screws from the back. They show on the polished face, so the back must be re-polished after rework. DVT option: screws hidden under the glass, entering from the front through the bezel into the shell. PVT option: laser weld the seam, which makes the device unserviceable and needs inventor sign-off.

## 3. Front face layout (40 × 40)

```
┌────────────────────────────────────┐
│  ┌──────────────────────────┐      │
│  │                          │      │
│  │   Memory LCD 128×128     │  ◉ cam (Ø2.4, top-right)
│  │   active ≈ 23 × 23 mm    │      │
│  │                          │      │
│  └──────────────────────────┘      │
│                         ( ● ) COPY │  steel button, bottom-right
└────────────────────────────────────┘
   antenna at the bottom-left glass edge, 3 mm metal keep-out
```

The LCD is offset toward the top-left so that the camera and button share the right column. Confirm the LCD outline against the Sharp datasheet before CAD.

## 4. Sealing and environment

- **Target:** IP54 (splash and dust). The BME688 needs air, so the device is **not** waterproof.
- ePTFE vent membrane over the side vent port.
- Glass bonded with PSA plus a FIP gasket at the bezel/shell seam.

## 5. Tolerances and PCBWay CNC notes

- General ±0.05 mm; glass ledge flatness 0.03 mm; seam step ≤ 0.02 mm between Parts A and B.
- Specify "316L, mirror polish #8 on surface S1, protect with film" on the drawing. Ask PCBWay for **first-article pictures** before the batch is polished.
- Send STEP + 2D PDF drawing with the S1 surface called out. Ask for passivation (ASTM A967) before polish.
- EVT: also order 5 × **6061 aluminium** copies (cheap) for RF and Qi tests.

## 6. CAD deliverables (next sessions)

`mech/P1-shell.step`, `mech/P1-bezel.step`, `mech/P1-glass.dxf`, `mech/P1-assembly.pdf`. Not created in Rev A. Blocked on decisions 1 and 2 in HW-03 §3.
