# 09 — LOT Pager: 100-Unit Run at PCBWay

## 1. What PCBWay builds

| Package | PCBWay service | Qty (incl. spares) | Lead time (est.) |
|---|---|---|---|
| Bare PCB, 4L HDI 0.6 mm ENIG | PCB Prototype / HDI | 120 | 7–10 days |
| PCBA turnkey (both sides, X-ray for QFN/WCSP) | PCB Assembly → Turnkey | 110 | 15–20 days |
| P1 front plate, 316L, mirror polished | CNC Machining + Finishing (polishing, passivation) | 115 | 15–20 days |
| P2 back frame, 316L, bead-blast, laser mark | CNC Machining + Finishing (bead blast, laser) | 115 | 15–20 days |
| P4 button actuators, 316L | CNC Turning | 130 | 10 days |
| LOT Dock puck, 6061, anodised | CNC Machining + Anodising | 110 | 15 days |
| Box build (optional) | Box Build Assembly | 100 | +7 days |

Consigned to PCBWay (we buy and ship them in): DSP1 Sharp LCD, CAM1 HM0360, BT1 custom cell, L1 coil, P3 cover glass.

## 2. Files to submit

```
LOT-PAGER-EVT-r1/
├── gerber/            RS-274X + NC drill + IPC-356 netlist
├── assembly/
│   ├── bom.xlsx       (generated from docs/hardware/lot-pager/bom.csv, with LCSC part numbers)
│   ├── cpl.csv        pick-and-place, both sides
│   └── assembly.pdf   polarity + consigned-part notes
├── mech/
│   ├── P1-front.step  + P1-front.pdf  (GD&T, finish callouts from 04-MECHANICAL §5)
│   ├── P2-frame.step  + P2-frame.pdf
│   ├── P4-button.step + P4-button.pdf
│   └── DOCK.step      + DOCK.pdf
└── firmware/
    └── lot-pager-factory.bin   (merged bootloader + partitions + app)
```

## 3. Ordering steps

1. **PCB:** pcbway.com → *PCB Instant Quote* → 4 layers, 0.6 mm, HDI (1-step laser via), ENIG, min trace 3/3 mil, impedance control ON (50 Ω CPWG note). Upload the Gerbers.
2. **PCBA:** add *Assembly* → Turnkey → both sides → upload BOM + CPL. Mark the consigned lines. Request **X-ray inspection** and **functional test with our fixture** (we ship 1 fixture).
3. **CNC:** pcbway.com → *CNC Machining* → upload STEP + PDF for each part. Material **Stainless steel 316L**. Finishes: P1 "mirror polishing" + passivation; P2 "bead blasting" + "laser engraving". Request **5 first-article sets first** (FAI) before releasing 115.
4. **Program flashing:** PCBWay can flash `lot-pager-factory.bin` through the test pads. Otherwise we flash at EOL (below).
5. **Shipping:** DDP to the LOT assembly location. The batteries go *separately* from the cell vendor if PCBWay does not box-build.

## 4. Yield plan

| Stage | Expected yield | Spares built |
|---|---|---|
| PCBA (HDI, QFN56, WCSP) | 95 % | +10 |
| CNC P1 mirror (cosmetic reject) | 90 % | +15 |
| CNC P2 | 95 % | +15 |
| Final assembly + EOL | 97 % | — |
| **Net good units** | **≥ 100** | |

## 5. Final assembly (LOT side or PCBWay box build)

Follows 04-MECHANICAL §2. Takt time is about 6 min per unit, so 100 units take about 10 operator-hours.

## 6. End-of-line (EOL) test: every unit

Fixture: pogo bed (USB + power + GPIO0), a Qi Tx pad, and a reference BME688 in the same chamber.

| # | Test | Pass criterion |
|---|---|---|
| 1 | Flash factory firmware + read MAC | MAC logged to the serial→MAC sheet |
| 2 | Current: deep sleep | ≤ 40 µA |
| 3 | Display pattern (checkerboard + text) | Operator visual OK |
| 4 | Button press | GPIO3 edge detected |
| 5 | Haptic | Operator feels the pulse. ERM current 50–90 mA |
| 6 | BME688 vs. reference after 10 min soak | ΔT recorded → NVS offset. RH ±5 % |
| 7 | Gauge reads plausible SOC | 0–100 % |
| 8 | Qi charge through glass | CHG low within 5 s, I_bat ≥ 90 mA |
| 9 | Wi-Fi to the test AP | RSSI ≥ −55 dBm at 1 m, in the closed body |
| 10 | **API end-to-end** | Fixture pairs against a staging account. `/next` shows the test message. Copy creates the Log entry. Then unpair |
| 11 | Provision the buyer's token (if pre-sold) | `STATUS` = token set |

## 7. QC: cosmetics

The mirror face has zero tolerance for scratches visible at 300 mm. The film stays on until the box. Each unit is photographed (mirror and device face) and the photos are stored with its serial number.

## 8. Compliance checklist

- [ ] FCC Part 15C (2.4 GHz intentional radiator) + 15B. FCC ID on the frame edge laser mark plus e-label on the screen (Settings → About)
- [ ] ISED (Canada) if shipping there
- [ ] Battery UN38.3 + MSDS
- [ ] RoHS / REACH declarations from PCBWay + vendors
- [ ] Prop 65 review (stainless steel contains nickel, so check the warning requirement)
