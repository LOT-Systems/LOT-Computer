# LOT-01 · 09 · Manufacturing: 100-Unit Run

## 1. Build quantities

| Item | Build qty | Reason |
|---|---|---|
| PCBA | 110 | 10% yield/spares |
| Steel P1 (polished back) | 115 | polish rejects |
| Steel P2 bezel | 110 | |
| Cover glass | 120 | breakage in bonding |
| Battery | 120 (or the vendor MOQ) | |
| Dock | 105 | |
| Box + manual | 110 | |

## 2. Flow
```
PCBWay PCBA (flashed with FCT fw) ─► incoming: FCT station 100% ─► battery attach + coil/LCD/camera FPCs
 ─► into P1 (steel) ─► gasket + P2/glass close ─► leak/press test (IP54 sample) ─► burn-in 24 h (poll mock server)
 ─► final QA: cosmetic (light box), Qi charge, RSSI, Copy→Log on staging ─► secure boot + flash encryption eFuses
 ─► serial laser mark (inner) + label ─► film, box, manual ─► ship (UN3481 Li-ion packed with equipment)
```

## 3. Factory test (FCT) pass criteria
| Test | Pass |
|---|---|
| Sleep current | ≤ 35 µA |
| Wi-Fi RSSI to station AP at 1 m in the closed steel case | ≥ −55 dBm |
| Qi charge current on the dock | ≥ 80 mA within 10 s |
| BME688 T/RH vs reference | ±1.5 °C / ±5 % RH |
| LCD | No dead rows (camera reads the checkerboard) |
| Camera | Frame CRC + mean luma in range |
| Button | 3 presses registered |
| End-to-end | `device_copy` visible via the staging API in < 5 s |

## 4. Schedule (from DVT sign-off)
| Week | Activity |
|---|---|
| 0 | PO: PCBWay PCBA (2–3 wk), CNC + polish (3–4 wk), glass (3–4 wk), battery (4–6 wk if not yet ordered) |
| 4–6 | Parts land, FCT, final assembly (2 people × 5 days for 100 units ≈ 25 min/unit) |
| 6 | Burn-in, QA, pack |
| 7 | Ship |

## 5. Compliance checklist
FCC Part 15B + 15C (intentional radiator), ISED, CE-RED, UKCA if applicable; Qi (optional logo licensing); UN38.3 + MSDS for the cell; RoHS/REACH declarations from PCBWay; WEEE/battery directive labelling for the EU; privacy notice for the camera (User Manual §Privacy).
