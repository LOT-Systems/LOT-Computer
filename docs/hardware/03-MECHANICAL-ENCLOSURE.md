# LOT-01 · 03 · Mechanical: 2-Part Stainless Body

## 1. Envelope
- Outer: **40.0 × 40.0 mm**, corner radius R4.0. Height **5.0 mm** target, **5.8 mm** fallback (risk R1).
- Edge: 0.3 mm chamfer on both faces. The side wall is brushed. Face A is mirror polished.
- Mass target: ≤ 22 g (316L ≈ 8.0 g/cm³; shell ≈ 12–14 g).

## 2. Parts

| Part | Material / process | Finish | Notes |
|---|---|---|---|
| **P1 Back/frame (monocoque)** | 316L, CNC milled from 42×42×6 bar | **Face A: #8 mirror** (Ra ≤ 0.02 µm); walls vertical-brushed | Back wall 0.45–0.5 mm. Side walls 1.2 mm. Internal ledge for bezel. 4 bosses for M1.0 screws (or a PSA land) |
| **P2 Front bezel** | 316L, CNC, 0.8 mm | Brushed or bead-blast, matching the side wall | Holds the cover glass. Pocket for the button cap. Ø0.4 mm vent with ePTFE membrane on the lower edge |
| G1 Cover glass | 0.55 mm aluminosilicate (Gorilla/Dragontrail) or 0.5 mm sapphire | AR + oleophobic. Black ink mask printed inside, with windows for the display, camera and ALS | Bonded to the bezel with 0.15 mm PSA |
| Gaskets | 0.2 mm silicone/PORON perimeter | — | IP54 target |
| Button cap | 316L pin, Ø2.5 mm, through the bezel, PTFE O-ring | Polished tip | Acts on a side-actuated tact switch. Alternative: a capacitive pad under the glass with haptic confirmation (fully sealed, thinner) |

Assembly: the PCB stack drops into P1. P2 + glass closes it with 4 M1.0 pentalobe screws from the front face, under the glass ink edge. Or, for an invisible-screw look, use a PSA + gasket closure (serviceable with heat).

## 3. Face B layout (camera, screen, button side)

```
 ┌──────────────────────────────────┐  40.0
 │  ┌────────────────────────────┐  │
 │  │                            │  │
 │  │   1.28" memory LCD         │  │  ~24 × 24 mm active
 │  │   128 × 128                │  │
 │  │     "Coffee time."         │  │
 │  └────────────────────────────┘  │
 │                                  │
 │   (o) cam    · als    [ COPY ]   │  "chin" 8 mm, antenna under ink
 └──────────────────────────────────┘
```
- Copy button: lower-right, on the face (requirement 18). Pressing it with the thumb while holding the device is natural.
- Camera: lower-left, Ø3 mm aperture in the ink.
- Antenna: under the chin ink, between the camera and the button, ≥3 mm from the steel.

## 4. Z stack-up (target 5.0 mm)

| Layer | mm |
|---|---|
| Cover glass + PSA | 0.70 |
| Memory LCD module | 1.00 |
| Qi FPC coil + ferrite sheet | 0.45 |
| PCB 6L HDI | 0.60 |
| Tallest component (shields none; LRA in a cut-out) | 0.80 → in battery zone 0 |
| Battery (L-shape, beside camera) | 1.60 |
| Clearance / foam | 0.20 |
| Back wall (polished) | 0.45 |
| **Total** | **≈ 5.0–5.4** |

The camera module (≤2.5 mm) sits in a PCB cut-out and uses the battery's Z space. The battery is L-shaped around it.

## 5. Finishing & QA for the polished face
- Polish sequence: 400 → 800 → 1500 → 3000 grit, then buff with green/white compound → #8 mirror. Ultrasonic clean, passivate (ASTM A967), apply PE protective film.
- Inspect under a D65 light box at 30 cm. Reject on scratches > 0.1 mm wide or any orange peel.
- Optional: laser-mark a 0.1 mm-deep "LOT" + serial on the inner face only, so the mirror stays clean.

## 6. Deliverables to produce in P1/P2
- STEP for P1, P2 and G1 (Fusion/Onshape), with 2D drawings with GD&T for the PCBWay CNC quote.
- Glass drawing with ink windows.
- RF mule: P1 + P2 with a blank PCB and antenna, to measure detuning early.
