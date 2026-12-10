# LOT Square — 100-Unit Production Run

## 1. Build plan
| Build | Qty | Housing | PCB | Purpose |
|---|---|---|---|---|
| EVT | 5 (+5 bare boards) | CNC 316L, as-machined | 4-layer, ESP32-S3-MINI-1 | Function, power, RF, charging |
| DVT | 15 | CNC 316L, #8 mirror, glass bonded | Final layout | Reliability, drop, IP54, EMC pre-scan |
| PVT/MP | 100 + 5 spares | Same as DVT | Same | Ship |

## 2. PCBWay order checklist (per build)
1. Gerbers + drill + IPC-356 netlist, BOM (MPN-level), pick-and-place centroid, assembly drawing with polarity marks.
2. PCBA: turnkey parts, with consigned parts for the custom coil, battery and LCD.
3. CNC: STEP files for parts A and B, 2D drawing with tolerances (±0.02 on mating lips), finish callouts (#8 mirror on the A back), PE film, laser-mark file.
4. Ask for: X-ray of the QFN/LGA, AOI report, first-article photos, CMM report on 3 housings.

## 3. Factory test flow (per unit, ~4 min)
1. **ICT / flying probe** at PCBA (PCBWay).
2. **Flash + identity** (`lot-square-cli flash`, `identity`).
3. **Self-test** on a pogo jig: LCD pattern, haptic (accelerometer pickup), BME688 within ±1 °C / ±5 % RH of the reference, BHI260 orientation, camera frame, fuel gauge, charge PG on the TX coil jig, Wi-Fi RSSI in the shield box.
4. **Bond** the front (part B) to the back cup (part A). Press for 30 s, then cure for 24 h.
5. **Final functional test:** charge on the dock, sync to the staging LOT server, receive "Coffee time.", press Copy, and confirm the `device_copy` Log entry via the admin API.
6. Clean, apply the PE film to the mirror back, pack with the dock and quick-start card.

## 4. Compliance
- **FCC:** with the certified module, use Part 15B SDoC plus the module grant (label "Contains FCC ID: <module grant ID>". Copy the ID from the exact module variant's grant on fccid.io/FCC EAS). Chip-down needs a Part 15C grant.
- **CE:** RED (EN 300 328, EN 301 489, EN 62368-1, EN 62479). **UKCA** similar.
- **Battery:** UN38.3 test summary plus MSDS from the cell vendor. Ship as UN3481 (packed with equipment).
- **RoHS/REACH** declarations from PCBWay and the component vendors.
- Qi logo certification is **not** needed. Do not use the Qi logo.

## 5. Timeline to 100 units (from D1–D3 sign-off)
≈ 24–28 weeks. Critical path: custom thin LiPo (8–10 weeks), certification (6–8 weeks), mirror-polish CNC lead time (3–4 weeks per build).
