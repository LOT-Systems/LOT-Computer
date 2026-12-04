# LOT Pager · Manufacturing: 100-Unit Run at PCBWay

**Document:** HW-08 · Rev A · 2026-12-04

## 1. Why PCBWay

A single vendor covers PCB fab (HDI), PCBA (turnkey parts sourcing), CNC machining of 316L with polishing, and box-build. That cuts down shipping between vendors for a 100-unit pilot.

- PCB / PCBA: <https://www.pcbway.com/orderonline.aspx> · <https://www.pcbway.com/pcb-assembly.html>
- CNC: <https://www.pcbway.com/rapid-prototyping/manufacture/>

## 2. Build lots

| Lot | Qty | Body | Purpose | Lead time (est.) |
|---|---|---|---|---|
| Proto A | 3 boards | none (6.5 mm 3D-print shell) | Bring-up: power, RF, LCD, sensors | 3 weeks |
| EVT | 10 | 6.5 mm, PEEK seam | RF through the seam, Qi through glass, thermal, battery life | 4–5 weeks |
| DVT | 10 (part of the 100) | 5.0 mm, zirconia seam | Final stack, drop, IP54, FCC pre-scan | 5 weeks |
| PVT | 90 | 5.0 mm | Pilot customers | 5–6 weeks |

## 3. What to send PCBWay (per lot)

1. Gerbers + drill + IPC-356 netlist (KiCad export)
2. BOM CSV with MPNs and approved alternates
3. Centroid / pick-and-place file
4. Assembly drawing (both sides), with X-ray required for U1
5. STEP + 2D PDF drawings for the front frame, back plate and button, with the finish spec (#8 mirror on the back plate)
6. Programming instructions plus `lot-fct` image (HW-05 §7)

## 4. Quality gates

| Test | Pass criteria |
|---|---|
| ICT / FCT | 100% of boards pass `lot-fct` |
| RF | RSSI at 1 m from the golden AP is ≥ −55 dBm, measured through the closed body |
| Qi | Charges 20→80% in ≤ 90 min on the bundled pad, with case temperature ≤ 41 °C |
| Sleep current | ≤ 25 µA on the PPK2 |
| Cosmetic | Back plate has no scratches visible at 30 cm under a D65 light booth |
| Drop | 1.0 m onto concrete × 6 faces, then still working |

## 5. Compliance

- FCC Part 15 B+C (SDoC is not enough, because the device has an intentional radiator)
- CE RED, if any units ship to the EU
- UN38.3 for shipping the battery
- Qi certification is optional; marketing must not use the "Qi" logo without it
