<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · Manufacturing at PCBWay (100-unit run)

**Doc:** LOT-HW-08-MFG · **Rev:** A (2026-12-09)

## 1. What PCBWay does and what we do

| Step | PCBWay service | Link | Our input |
|---|---|---|---|
| PCB fabrication | HDI 4L 0.5 mm, ENIG | [PCB order](https://www.pcbway.com/orderonline.aspx) | Gerbers, drill, stack-up note |
| PCBA (SMT) | Turnkey + consigned (we consign the LCD, camera, BME688, BHI260AP) | [PCB assembly](https://www.pcbway.com/pcb-assembly.html) | BOM CSV, centroid, assembly drawing |
| CNC 316L Parts A, B, C | 5-axis CNC + wire EDM slot + polishing | [CNC machining](https://www.pcbway.com/rapid-prototyping/cnc-machining/) | STEP + PDF drawings, finish callouts |
| Laser etch | serial (inside A), wordmark (B) | same quote | vector artwork |
| Box build | glass bond, display, battery, close-up | [Box build / assembly](https://www.pcbway.com/assembly-service.html) | Work instruction (this doc §3), test jig |
| Programming + test | flash via pogo, run factory test | as box build | jig + script (`lot-bridge factory`) |

## 2. Order phases

| Phase | Qty | Purpose | Exit criteria |
|---|---|---|---|
| EVT | 10 PCBA + 5 shells S + 5 shells T | Electrical bring-up, RF/Qi through glass, thickness choice (D-2) | All blocks work · Qi charges at ≥ 80 % efficiency of the bare coil · RSSI loss in the closed housing ≤ 6 dB |
| DVT | 20 complete units | Design locked, pre-scan for certification, drop test and IP54 | Pre-scan passes · 1.2 m drop × 6 faces · 7-day battery test |
| PVT / pilot | **100 units** (+10 % parts) | The real run | ≥ 95 % first-pass yield · zero cosmetic rejects on face B |

## 3. Assembly work instruction (summary)

1. **Incoming QC:** inspect the mirror plate B under a light box. Reject scratches > 0.5 mm or orange peel.
2. Bond the glass into A with UV adhesive and fixture-clamp for 60 s.
3. Apply the display OCA and place it with the jig (±0.1 mm).
4. Place the ferrite + coil, then the PCBA. Connect the display FPC (J1) and the camera FPC.
5. **Flash and test #1 (battery not fitted):** pogo jig powers VBAT, runs `lot-bridge factory --stage pcba`.
6. Place the battery on adhesive and solder the tabs (or use the connector in build T).
7. Fit the gasket, close B, torque the screws.
8. **Test #2 (final):** Qi pad charge detect, factory QR on the LCD, Wi-Fi join, pair-code dry-run against the staging server.
9. Clean (lint-free cloth + IPA on A only). Put a peel-off film on B, box the unit.

## 4. End-of-line test record

Each unit produces one JSON line from `lot-bridge factory`: `{serial, deviceId, fw, i2c:5/5, lcd:ok, cam:crc, haptic:ok, rssi:-48, qi:ok, battery:3.92V}`. It is uploaded to `/api/device/v1/factory` (admin token) so every device is traceable.

## 5. Shipping

The battery is packed inside the equipment, **UN3481, PI 967 Section II**. Ship DDP to the US. Keep the cell's UN38.3 summary in the shipping file.
