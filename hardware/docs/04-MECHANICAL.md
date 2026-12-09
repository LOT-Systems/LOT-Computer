<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Mechanical Design: Two-Part Stainless Body

**Doc:** LOT-HW-04-MECH · **Rev:** A (2026-12-09)

## 1. Envelope

| Parameter | Value |
|---|---|
| Footprint | 40.00 × 40.00 mm (±0.05), corner radius R4.0 |
| Height | **5.00 mm** (build S) / **6.00 mm** (build T), gate D-2 |
| Mass target | ≤ 28 g (S) / ≤ 32 g (T) |
| Material | AISI **316L** stainless (low magnetism, corrosion resistant, polishes well) |
| Ingress | IP54 target (splash, dust). The BME688 vent uses an ePTFE membrane |

## 2. The two parts

```
 SECTION X-X (build S, 5.00 mm), not to scale
 face A (front) ───────────────────────────────────────────── z = 5.00
 ┌─frame A──┐▓▓▓▓▓▓▓▓▓▓▓ cover glass 0.55 ▓▓▓▓▓▓▓▓▓▓▓┌──frame A─┐
 │          │░░░░░ Memory LCD 0.74 ░░░░░  [CAM 2.8 in PCB cutout]│
 │  wall    │▒▒▒ Qi coil + ferrite 0.55 ▒▒▒  [parts ≤1.0 ring]   │
 │  0.50    │═════════ PCB 4L 0.50 (single-side populated) ══════│
 │          │▓▓▓▓▓▓▓▓ LiPo 162530 1.60 (+0.15 swell) ▓▓▓▓▓▓▓▓▓▓▓│
 └──────────┴───────────── back plate B 0.60 (mirror) ───────────┘ z = 0
                ▲ 4× M1.0 Torx from inside frame lugs into B studs
```

### Part A: front frame (with side walls)
* Machined from 316L bar. 5-axis CNC at PCBWay, finish **brushed #4**, edges chamfered 0.2 mm.
* The front opening holds the cover glass on a 0.3 mm ledge, flush to ±0.03 mm.
* **RF/Qi break:** one 0.3 mm wire-EDM slot through the frame at the bottom-left corner, back-filled with black epoxy. It breaks the closed loop of metal around the coil and the antenna, and acts as the design signature: one thin dark line.
* COPY key bore: Ø 6.2 mm, centred 6 mm above the bottom edge on face A. The key cap is retained by a 0.2 mm flange, and a snap dome sits on the PCB.
* Inside: 4 corner lugs with Ø 1.1 mm clearance holes. Serial number laser-etched inside.

### Part B: back plate (mirror side)
* 0.60 mm 316L sheet, flat-lapped, then **mirror #8** (Ra ≤ 0.05 µm). No holes and no visible fasteners.
* Four M1.0 studs **resistance-welded** on the inside, so nothing shows through the mirror. Check for weld read-through on the first article; if it shows, fall back to adhesive bonding with a tamper seal.
* Optional laser-etched "LOT" wordmark, 6 mm cap height, centred.

### Assembly order
1. Bond the cover glass into Part A (UV adhesive).
2. Place the display with OCA, then the coil and ferrite, then the PCBA, and connect the FPCs.
3. Place the battery on the 0.1 mm 300LSE pad. Connect it and run the power-on test.
4. Lay the gasket, close with Part B, and torque the 4 screws to 0.03 N·m.

## 3. Stack-up budget

| Layer | Build S (mm) | Build T (mm) |
|---|---|---|
| Cover glass | 0.55 | 0.55 |
| OCA / air | 0.05 | 0.05 |
| Memory LCD LS013B7DH03 | 0.74 | 0.74 |
| Qi coil + 0.1 ferrite | 0.55 | 0.55 |
| PCB, 4-layer, 0.5 mm | 0.50 | 0.50 |
| Adhesive (2 ×) | 0.10 | 0.10 |
| LiPo | 1.60 | 2.60 |
| Swelling allowance (≈ 8 %) | 0.15 | 0.20 |
| Back plate | 0.60 | 0.60 |
| Tolerance stack | 0.16 | 0.11 |
| **Total** | **5.00** | **6.00** |

The camera (≈ 2.8 mm) and the components on top of the PCB (≤ 1.0 mm) sit in the **ring around the display**, so they don't add to the stack. The PCB has a 9 × 9 mm cutout where the camera module goes through.

## 4. Front-face layout (face A)

```
 0,40 ┌─────────────────────────────────────────┐ 40,40
      │  ◉ cam Ø2.2 (5,35)          ◦ ALS (35,35)│
      │   ┌───────────────────────────────┐     │
      │   │  active area 23.0 × 23.0      │     │
      │   │  centred at (20, 21.5)        │     │
      │   └───────────────────────────────┘     │
      │             ( COPY Ø6 )  (20, 6)        │
      │ ╲ RF break slot          ∘ vent (36,4)  │
 0,0  └─────────────────────────────────────────┘ 40,0
```

## 5. CAD deliverables (next session)

* `hardware/mech/LOT-HW-01-A.step`, `-B.step`, `-C.step`, plus 2D drawings with GD&T as PDF.
* PCBWay CNC quote needs STEP + PDF drawing, material 316L, finishes per part, quantity 110, and inspection: CMM report on 5 pcs plus a photo of the mirror surface.
