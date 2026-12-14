---
title: "LOT HC-1 — Manufacturing with PCBWay (100 units)"
subtitle: "LOT Hardware Computer · Doc 08 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 08 · MANUFACTURING — PCBWAY, 100-UNIT RUN

```
DOCUMENT   HC1-08 / MFG           REV   A
VENDOR     PCBWay (PCB, turnkey PCBA, CNC 316L, finishing, die-cut)
RUN        5 EVT → 10 DVT → 110 PVT (100 + 10 spare)
```

## 01 · What goes to PCBWay

| Package | Files | PCBWay service | Link |
|---------|-------|----------------|------|
| PCB | Gerber RS-274X, drill, stack-up note (4L, 0.6 mm, ENIG, impedance 50 Ω on RF) | PCB order | https://www.pcbway.com/orderonline.aspx |
| PCBA | BOM (MPN + LCSC/DK alt), centroid/CPL, assembly drawing, X-ray QFN | Turnkey assembly | https://www.pcbway.com/pcb-assembly.html |
| Shells | STEP + 2D drawing, 316L, mirror #8 (back), brushed (front), ±0.02 mm on mating step | CNC machining + finishing | https://www.pcbway.com/rapid-prototyping/cnc-machining/ |
| Stencil | Step stencil 0.08 mm for 0201 + QFN | Stencil | (with PCBA order) |
| Glass | DXF + ink-mask artwork (via PCBWay sourcing or a dedicated cover-glass vendor) | Sourcing | quote |

Links are PCBWay entry pages; quotes are generated per upload.

## 02 · Order sequence

1. **S6 — EVT pack**: 5 PCBA + 5 shell sets + 10 glass. Ask PCBWay for
   DFM report before payment.
2. **DVT**: 10 sets with fixes. Request first-article inspection (FAI)
   photos of polish and mating step.
3. **PVT**: 110 sets. Require AOI + X-ray + flashing of test firmware
   (PCBWay can program via pogo fixture we provide).

## 03 · In-house final assembly (per unit, ~12 min)

1. Flash production firmware + fuse secure boot (fixture, UART pads).
2. Functional test: LCD pattern, BME688 read, IMU, button, Wi-Fi RSSI,
   camera frame, Qi charge current, fuel gauge.
3. Fit battery (PSA), connect, ferrite + coil on PCB.
4. Place PCB stack in back shell; bond front bezel with glass.
5. Final test on Qi pad + pair with a test account → COPY → verify Log row.
6. Laser serial on inner wall recorded in `devices` table; protective film; box.

## 04 · Quality checklist

- Mirror finish: no visible scratch at 30 cm under daylight lamp.
- Flatness ≤ 0.05 mm over 40 mm; step gap ≤ 0.05 mm all round.
- Thickness: measured 5 points, report max.
- Wi-Fi RSSI ≥ −65 dBm at 3 m from reference AP in fixture.
- Battery: OCV, IR, capacity sample (5 %).

## 05 · Compliance pack

FCC Part 15 (intentional radiator), ISED, CE RED (if EU), UN38.3 +
MSDS from cell vendor, RoHS/REACH declarations from PCBWay + suppliers.
