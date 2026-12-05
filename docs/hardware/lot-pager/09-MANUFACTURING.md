---
title: "LOT Pager P1 — Manufacturing: 100-Unit Run at PCBWay"
subtitle: "Document HW-09 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Manufacturing Plan (100 units)

## 1. Supply split

| Item | Vendor | Notes |
|---|---|---|
| PCB (4L, 0.6 → 0.4 mm, ENIG, HDI laser vias if needed) | **PCBWay** | Impedance control on the 50 Ω antenna feed |
| PCBA (SMT, BGA/LGA X-ray, AOI) | **PCBWay** turnkey | PCBWay sources standard parts. **Consign** the LCD, camera, BME688 and battery (long lead or special) |
| Stainless shell + bezel + button cap | **PCBWay CNC** | 316L, polish, passivation, first-article photos |
| Cover glass | Glass vendor (Alibaba / Shenzhen) | Print mask, AR/AF coat |
| LiPo cell | Grepow / PKCELL (custom 202030) | UN38.3; 6–8 week lead |
| Final assembly | In-house (100 units ≈ 4 person-days), or PCBWay box-build quote | Clean bench for glass |

## 2. PCBWay order package (per spin)

1. Gerbers (RS-274X) + drill + IPC-356 netlist
2. BOM (CSV: Ref, Qty, MPN, Manufacturer, Description, Consigned Y/N)
3. Pick-and-place (centroid) file
4. Assembly drawing PDF (polarity, the LGA X-ray requirement)
5. Stack-up and impedance note (50 Ω CPWG antenna feed)
6. CNC: STEP + 2D PDF per part, material 316L, finish callouts (HW-04 §5)

KiCad 8 is recommended. PCBWay has a KiCad plugin for direct export.

## 3. Production flow

```
PCBA (PCBWay) → ICT/flash on jig → BME688 burn-in 24 h → mechanical assembly
→ glass bond (cure 24 h) → final functional test → pair-ready → engrave serial → box
```

## 4. Test jig (pogo bed, built in P5)

| Step | Test | Pass |
|---|---|---|
| 1 | Power rails 3.3 V ± 3 %, sleep current | ≤ 25 µA |
| 2 | Flash factory firmware over USB/UART (esptool) | CRC ok |
| 3 | Burn eFuses (secure boot, flash encryption), write serial number | Read-back |
| 4 | I²C scan: 0x76, 0x14, 0x36 | All present |
| 5 | LCD test pattern (camera-checked) | No dead lines |
| 6 | Camera frame grab | Mean luma in range |
| 7 | Wi-Fi RSSI to jig AP at 1 m | ≥ −45 dBm |
| 8 | ERM current draw | 50–90 mA |
| 9 | Button press via a solenoid | Event logged |
| 10 | Qi charge start on the jig pad | /CHG low ≤ 5 s |

Log every result to a CSV keyed by serial number. Target first-pass yield ≥ 95 %.

## 5. Order quantities (100-unit run)

PCBA 110 · shells 110 · bezels 110 · glass 120 (breakage) · cells 115 · docks 105 · boxes 105.

## 6. Lead times (typical)

PCB + PCBA 2–3 weeks · CNC steel + polish 2–3 weeks · glass 3 weeks · custom cells 6–8 weeks (**order at DVT**) · certification 4–6 weeks.
