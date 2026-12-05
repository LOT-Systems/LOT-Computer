---
title: "LOT Pager P1 — Roadmap & Risk Analysis"
subtitle: "Document HW-03 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Roadmap & Risk Analysis

## 1. Phases (Dec 2026 → Jun 2027)

| Phase | Window | Output | Exit gate |
|---|---|---|---|
| **P0 Spec** | Dec 1–14, 2026 | This document set (HW-01…10), BOM, API spec | Inventor sign-off on §Decisions |
| **P1 Software-first** | Dec 8 – Jan 10 | Server `/api/device/v1/*`, `Device` model + migration, pair-code UI in Settings, AI notification composer, `lot-device-sim` passing end-to-end | Simulator: notification → Copy → appears in Log tab |
| **P2 Bench bring-up** | Jan 4 – Jan 31 | Dev-kit firmware: LCD, buzz, button, BME688/BSEC2, HM0360 motion wake, Wi-Fi sync, deep sleep | PPK2 shows ≤ 25 µA sleep; full loop on bench |
| **P3 EVT** | Feb 1 – Mar 21 | 10 PCBA (PCBWay), 5 Al + 5 steel bodies at **6.0 mm**; RF tuning; Qi test matrix (R1) | Qi ≥ 2 W with ΔT < 8 °C; RSSI ≥ −75 dBm at 10 m; all features working |
| **P4 DVT** | Mar 22 – Apr 30 | 20 units at **5.0 mm**, 0.4 mm PCB, final glass and finish; drop/IP54/thermal; FCC/CE pre-scan | Pass pre-compliance; 1.2 m drop ×10; 10 day battery |
| **P5 PVT + Cert** | May 1 – May 31 | Golden sample; certification lab; test jig; packaging; PDF manuals Rev C | FCC/CE grants; jig first-pass yield ≥ 95 % |
| **P6 MP-100** | Jun 1 – Jun 30, 2027 | 100 units built, flashed, paired-ready, boxed | 100 units shipped; RMA plan |

```
Dec      Jan      Feb      Mar      Apr      May      Jun
P0 ██
P1  ███████
P2        ████
P3              ███████
P4                      █████
P5                            ████
P6                                 ████
```

**Critical path:** P1 server API → P2 firmware → EVT Qi/RF results (R1/R3) → DVT thickness (R2) → certification (R5). Certification lead time (3–6 weeks lab queue) is the most likely slip, so book a lab slot during DVT.

## 2. Risk register

| ID | Risk | L | I | Score | Mitigation | Owner / Phase |
|---|---|---|---|---|---|---|
| R1 | Qi through the front stack heats the LCD or fails FOD | M | H | **High** | Ferrite under coil, coil directly behind LCD, test 3 coil sizes at EVT. Fallback A: 20 mm sapphire back window. Fallback B: magnetic pogo dock | EVT |
| R2 | 5.0 mm not reachable | H | M | **High** | EVT at 6 mm; DVT moves to a 0.4 mm PCB, recessed coil, thinned floor. Accept 5.5 mm if 5.0 costs > 15 % of battery | DVT |
| R3 | RF blocked by the steel bezel | M | H | **High** | Antenna at the glass edge, 3 mm metal keep-out, VNA tuning, plus a BLE-via-phone fallback | EVT |
| R4 | Battery < 7 days | M | M | Med | Adaptive poll (5–60 min), camera off by default, BLE relay; measure with PPK2 | P2 |
| R5 | Certification cost or time | H | M | **High** | Option: EVT/DVT on ESP32-S3-MINI-1 (pre-certified, modular grant), accepting a 15 × 20 mm footprint. Chip-down only if thickness forces it | DVT |
| R6 | Memory LCD lead time or EOL | L | H | Med | Approved alternate: 1.02" e-paper (GDEW0102) or JDI MIP; footprint and driver abstraction in firmware | P2 |
| R7 | Polished 316L scratches or fingerprints | H | L | Med | AF nano-coating; ship with a microfiber pouch; offer brushed SKU | DVT |
| R8 | Camera privacy perception | M | M | Med | Hardware LED-less indicator: the screen shows ● while capturing; camera off by default; no images stored on the server without opt-in | P1 |
| R9 | BME688 self-heating skews temperature | H | L | Med | Thermal slot in PCB, sensor at the edge near the vent, software compensation, sample only after 10 min of sleep | EVT |
| R10 | Wi-Fi provisioning friction | M | M | Med | BLE provisioning from the browser (Web Bluetooth) on lot-systems.com Settings | P1/P2 |

L = likelihood, I = impact.

## 3. Decisions needed from the Inventor

1. **Charging face (R1):** accept face-down charging on the glass? (Recommended.) Or allow a sapphire window in the polished back?
2. **Thickness (R2):** is 5.5 mm acceptable if 5.0 costs ~30 % of battery life?
3. **Radio (R5):** pre-certified module (faster, cheaper, slightly larger) or chip-down (thinnest)?
4. **Camera role:** (a) presence wake only, (b) also "moment" photo to Log, (c) both. The current spec is (c), with photos opt-in.
5. **Name:** "P1" is a codename. Choose a product name and mark (®) for the back engraving.

## 4. Roadmap analysis

- **Software first is cheap and unblocks everything.** All server work (P1) can ship before any hardware exists. The simulator in `tools/` exercises the same API the firmware will use, so the Log tab "Copy" flow can be demonstrated in December.
- **The two physics risks (R1 Qi, R3 RF) are both caused by the stainless body.** Test them at EVT with **aluminium** bodies first (cheaper, same Faraday behaviour), then confirm in steel.
- **The 100-unit economics are dominated by NRE (≈ 60 %).** A second run of 500 would cut the all-in unit cost from ~$400 to ~$190. The 100-unit pilot should be treated as a market test, not a margin product.
- **Schedule confidence:** P0–P2: high. P3–P4: medium (2 board spins likely). P5: low (external labs). Realistic MP date is **June 2027 ± 6 weeks**.
