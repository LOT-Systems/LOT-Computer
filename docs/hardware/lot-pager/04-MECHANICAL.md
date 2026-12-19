# 04 — LOT Pager: Mechanical (2-part 316L body)

## 1. Parts

| Part | Material | Process | Finish | Key features |
|---|---|---|---|---|
| **P1 Front plate** | 316L stainless | CNC from 2.0 mm plate | **#8 mirror polish** on the outer face. Inner face as-machined | 40.0 × 40.0 mm. Edge 1.2 mm thick, centre pocket to 0.5 mm skin. 4 × M1.0 blind threaded bosses. 0.3 mm edge chamfer, polished |
| **P2 Back frame** | 316L stainless | CNC from solid | Bead-blast (Ra ≈ 1.6 µm), uniform matte silver | 40.0 × 40.0 × 3.8 mm open shell. 34.4 × 34.4 mm glass ledge. Ø4 mm Copy-button bore with stainless actuator. Ø1.0 mm vent hole behind the ePTFE disc. 4 × M1.0 counterbored clearance holes |
| P3 Cover glass | 0.4 mm chemically strengthened alumino-silicate (opt. sapphire) | Cut, CNC edge, print | AR coat outside, black ceramic ink border inside with a clear display window and camera aperture | 34.0 × 34.0 mm, R1.5 corners |
| P4 Button actuator | 316L | Swiss-turned | Polished top | Ø3.6 mm, 0.8 mm travel to the KXT3 dome, silicone O-ring for IP54 |

316L was chosen because it is austenitic, so it is effectively non-magnetic and the Dock's alignment magnets work. It is also hypoallergenic for pocket use, takes a true mirror polish, and PCBWay CNC lists it as standard.

## 2. Assembly order

1. The battery (BT1) is bonded with PSA into the P1 front-plate pocket. Kapton isolation goes underneath.
2. The PCBA drops onto the battery with the display side up, and the battery tabs are soldered.
3. The display (DSP1) and camera (CAM1) FPCs are connected. The display is bonded onto the PCB with a foam frame, and the Qi ring coil (L1) surrounds it.
4. The cover glass (P3) is laminated into the P2 frame ledge with die-cut adhesive (5-minute fixture press).
5. The button actuator and O-ring go into P2. The ePTFE vent goes on its inside.
6. The perimeter gasket goes on. P2 closes onto P1 with 4 × M1.0 × 2.5 Torx T3 screws, torque 0.06 N·m.
7. Leave the protective PE film on the mirror face until the box is closed.

## 3. 5.0 mm stack-up (through the display centre)

| Layer | mm | Cumulative |
|---|---|---|
| P1 skin (mirror face) | 0.50 | 0.50 |
| Kapton + PSA | 0.10 | 0.60 |
| BT1 LiPo 100 mAh | 1.60 | 2.20 |
| Air gap (swell allowance ≈ 8 %) | 0.15 | 2.35 |
| PCB 4L HDI | 0.60 | 2.95 |
| Foam / adhesive | 0.15 | 3.10 |
| DSP1 Sharp LS013B7DH03 | 0.85 | 3.95 |
| OCA | 0.10 | 4.05 |
| P3 cover glass | 0.40 | 4.45 |
| Frame lip above glass (0.15) + **margin** | 0.55 | **5.00** |

**The camera** is too tall to sit on top of the PCB (≈ 2.6 mm module), so it mounts **through a PCB cut-out** into the strip next to the battery. The usable depth there is 0.6 → 4.45 mm = 3.85 mm. **The components** (QFN 0.9 mm, ERM 2.0 mm) sit on the battery side of the PCB, in a 36 × 8 mm strip the battery does not cover.

## 4. Plan view: back face (device face)

```
 0                                        40 mm
 ┌──────────────────────────────────────────┐
 │ ┌──────────────────────────────────────┐ │  P2 frame (3 mm wall)
 │ │ ◉ cam (Ø2.0 aperture)       ANT ▒▒▒  │ │  ← antenna under glass edge
 │ │      ┌──────────────────────┐        │ │
 │ │  ╭───┤                      ├───╮    │ │  ← Qi ring coil under glass
 │ │  │   │   1.28" memory LCD   │   │    │ │
 │ │  │   │     23 × 23 mm AA    │   │    │ │
 │ │  ╰───┤                      ├───╯    │ │
 │ │      └──────────────────────┘        │ │
 │ │                                      │ │  P3 glass 34 × 34
 │ └──────────────────────────────────────┘ │
 │   · vent                        (●) COPY │  ← Ø3.6 actuator in frame
 └──────────────────────────────────────────┘
```

## 5. Tolerances and finish spec for PCBWay

* General ±0.05 mm. Glass ledge ±0.03 mm. Flatness of the P1 mirror face ≤ 0.03 mm.
* Mirror polish: #8, Ra ≤ 0.05 µm, no orange-peel. Inspect at 300 mm under D65 light with no visible lines.
* Bead-blast on P2: glass bead #120, uniform. Mask the internal threads.
* Passivation per ASTM A967 after machining, before polishing.
* Supply drawings as STEP + PDF with GD&T (prepared in R2).
