# 03 — LOT Pager: Roadmap & Analysis

**Calendar basis:** program start 2026-12-21 (Mon) · Target: 100 units shipped **2027-05** (about 21 weeks)

## 1. Phases and gates

| Phase | Weeks | Window | Output | Gate (exit criteria) |
|---|---|---|---|---|
| **R0 Definition** | done | 2026-12-19 | Plan, BOM, API, firmware skeleton, docs and PDFs | ✅ This session |
| **R1 Bring-up (dev-kit)** | 1–3 | Dec 21 – Jan 8 | Firmware runs on an ESP32-S3 DevKit with breakouts. Talks to production `/api/device/v1`. Copy lands in the Log tab | **G-1:** end-to-end "Coffee time!" → buzz → Copy → Log entry on a real account; 48 h soak test with no crash |
| **R2 EVT design** | 3–7 | Jan 5 – Feb 5 | Schematic, 4-layer HDI layout, 316L CAD, glass drawing, Qi coil spec | Design review: 5.0 mm stack closes in CAD. RF keep-out under glass confirmed |
| **R2b EVT build** | 7–10 | Feb 5 – Feb 26 | 10 EVT units from PCBWay (PCBA + CNC) | **G-2:** Wi-Fi RSSI ≥ −70 dBm at 10 m *inside the steel body*. Qi charges through the window at a full 1C (100 mA), ΔT ≤ 8 °C. Battery ≥ 6 days measured |
| **R3 DVT** | 10–14 | Feb 26 – Mar 26 | 10 DVT units with fixes. BSEC2 air-quality model. AI nudge generator on the server | **G-3:** drop test 1.2 m × 6 faces. IP54 splash. ESD ±8 kV contact. FCC pre-scan passes |
| **R3b Certification** | 12–18 | Mar 12 – Apr 23 | FCC Part 15C/15B test and FCC ID grant | **G-4:** FCC ID granted (or a documented R&D-only "not for sale" decision) |
| **R4 PVT + 100-unit run** | 16–20 | Apr 9 – May 7 | PCBWay turnkey: 110 PCBA, 110 body sets, box build, EOL test | **G-5:** EOL yield ≥ 95 %. Every unit pairs and copies to the Log on the fixture |
| **R5 Ship + OTA** | 20–21 | May 7 – May 21 | Units shipped. Signed OTA channel live. Support docs | **G-6:** 100 units registered on lot-systems.com. Crash-free rate ≥ 99 % at 7 days |
| **R6 v1.1** | after ship | Q3 2027 | Opt-in camera features (presence, "glance" capture to Log), Web Bluetooth pairing, multi-device | Inventor review |

```
          Dec        Jan          Feb          Mar          Apr          May
 R0 ■
 R1  ███
 R2      ██████
 R2b           ████
 R3                 ██████
 R3b                     █████████
 R4                                   ██████
 R5                                         ██
```

## 2. Budget (from 02-BOM)

| Bucket | $ |
|---|---|
| Dev-kit bring-up (R1) | 250 |
| EVT + DVT units and NRE excluding FCC | 6,400 |
| FCC certification | 12,000 – 18,000 |
| 100-unit production (≈ $130 × 100) | 13,000 |
| **Total** | **≈ $31.6k – $37.6k** |

## 3. Risk analysis (ranked)

| ID | Risk | Likelihood | Impact | Mitigation | Gate |
|---|---|---|---|---|---|
| **R-01** | **Steel body blocks the radio.** A 316L enclosure is a Faraday cage | High | Critical | Antenna sits under the glass window edge with ≥ 3 mm steel keep-out. Matching network tuned *in the enclosure*. Fallback: a ceramic insert on the frame edge | G-2 |
| **R-02** | **5 mm height forces a chip-down radio and therefore its own FCC ID** | Certain | High ($) | Budget $12–18k now. Alternative: ESP32-S3-MINI module at 7 mm (Inventor decision **D-1**) | R2 start |
| **R-03** | **Qi through the steel.** Eddy currents heat steel and Qi will not couple through it | High | Critical | The Rx coil sits under the glass only, as a ring around the display, with a ferrite shield. The LOT Dock aligns the coil. Fallback: 2 pogo pins on the frame edge (dock still "wireless-looking") | G-2 |
| R-04 | Memory LCD reflector or display metal detunes the coil | Medium | Medium | Measure coil Q with the display in place at EVT. Second coil iteration is budgeted | G-2 |
| R-05 | BME688 reads body heat, not the room | Medium | Medium | Vent with ePTFE membrane, thermal slot in the PCB, measure only after 60 s of sleep. EOL offset calibration | G-3 |
| R-06 | Battery life below 6 days | Medium | Medium | Adaptive polling (10/30 min, server-controlled). TLS session resumption. Static IP / BSSID cache to skip DHCP and scanning | G-2 |
| R-07 | Mirror polish scratches in assembly or transit | Medium | Low | PE protective film from polishing to box. Assembly on soft fixtures | G-5 |
| R-08 | HM0360 lead time / MOQ | Medium | Medium | Order samples in week 1. GC0308 is footprint-planned as alternate | R2 |
| R-09 | Wi-Fi setup friction (USB tool only) | Medium | Medium | v1: we provision before shipping (the token is pre-paired to the buyer's account). v1.1: Web Bluetooth pairing page | R5 |
| R-10 | Server metadata contention (concurrent writes to `users.metadata`) | Low | Low | 100 units at ≤ 6 requests/hour is negligible. Move to a `devices` table if units > 1,000 | — |

## 4. Decisions needed from the Inventor

| ID | Decision | Recommendation |
|---|---|---|
| **D-1** | Keep 5.0 mm (chip-down + FCC ID, +$12–18k) **or** accept ≈ 7 mm (pre-certified module) | **Keep 5.0 mm.** The flat silver square *is* the product. Use the module only on dev-kits |
| **D-2** | Cover glass: strengthened glass or sapphire (+$12/unit) | Sapphire for the 100-unit founders' run |
| **D-3** | Camera in v1: hardware fitted with features off (privacy-first), or not fitted | Fit it now and enable features via OTA in R6 |
| **D-4** | Sale vs. internal: 100 units for sale (needs FCC ID) or R&D/staff only | Decide before R3b. It changes the budget by $12–18k |

## 5. Software roadmap (site side)

| Step | Item | Status |
|---|---|---|
| S-1 | `/api/device/v1` hello / next / ack / copy / telemetry | ✅ shipped this session |
| S-2 | `/api/devices` pair / list / revoke / notify (cookie auth) | ✅ shipped this session |
| S-3 | `device_copy` in the Log tab (`DEVICE:` block) | ✅ shipped this session |
| S-4 | Settings → Devices UI (pair button that shows the token once, revoke, last seen, room weather) | R1 |
| S-5 | AI nudge generator: a scheduled job that calls `enqueuePagerMessage()` with one context-aware line per day from the user's Log/mood/weather | R3 |
| S-6 | Signed OTA firmware endpoint `/api/device/v1/fw` | R5 |
| S-7 | Migrate devices from `users.metadata` to a `devices` table | when > 1,000 units |
