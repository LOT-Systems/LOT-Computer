# LOT Pager · Roadmap and Analysis

**Document:** HW-09 · Rev A · 2026-12-04
**Assumption:** work starts in December 2026. Dates are calendar weeks from start.

## 1. Phases and gates

| Wk | Phase | Output | Gate |
|---|---|---|---|
| 0–2 | **Plan + software first** | This doc set. Server `/api/device` routes + simulator. Dev-kit breadboard (ESP32-S3 DevKit + BME688 + Sharp LCD breakouts) | **G0:** "Coffee time!" reaches a breadboard from the live site, and Copy lands in the Log tab |
| 2–5 | **Schematic + PCB (Proto A)** | KiCad schematic, 6-layer layout, PCBWay Proto A order | G1: layout review |
| 5–8 | **Proto A bring-up** | Power, sleep current, LCD, sensors, camera, Qi bench test through glass | **G2:** choose the module (PICO-1 vs MINI-1) and FCC path. Choose Qi face-down vs pogo pins |
| 8–13 | **EVT (10 units, 6.5 mm)** | CNC bodies, PEEK seam, firmware 0.5 (OTA, secure boot off) | G3: RF ≥ −55 dBm through the body, ≥ 5 days battery |
| 13–19 | **DVT (10 units, 5.0 mm)** | Zirconia seam, thin cell, firmware 0.9, FCC pre-scan, drop/IP tests | G4: all HW-08 §4 tests pass |
| 19–22 | **Certification** | FCC ID, UN38.3 | G5: certificates issued |
| 22–28 | **PVT (90 units)** | Production firmware 1.0 (secure boot + flash encryption), packaging, manuals | G6: 100% FCT pass, ship |

**Critical path:** Proto A → EVT RF/Qi validation → FCC. The biggest schedule risk is the stainless RF seam.

## 2. Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Wi-Fi blocked by the steel body | High without a seam | Fatal | Insulating seam + chip antenna at the seam; tune at EVT |
| Qi does not work through steel | Certain (if through the back) | High | Coil behind the front glass, face-down charging. Pogo pins as fallback |
| 5 mm stack does not close | Medium | Medium | EVT at 6.5 mm. Camera pocket through the PCB. Thin custom cell |
| OVM7692 availability / EOL | Medium | Medium | Qualify the GC0308 thin module as a second source |
| FCC cost / time for a SiP design | High | Medium | Decide at G2: a pre-certified module trades size for certification cost |
| Battery life under 3 days | Low–Med | Medium | Memory LCD, 5–15 min adaptive polling, TLS session resumption |
| Polished back scratches in assembly | Medium | Low | Protective film until packaging, and the back plate goes on last |

## 3. Budget summary

About **$19–22k** for 100 units, including one-time costs (HW-02 §E). FCC adds about $8–15k.

**Total program ≈ $27–37k.**

## 4. Recommendation

Start with **software first**. In weeks 0–2, the `/api/device` connector and the simulator can be built and tested in this repo with **zero hardware spend**. That proves the core experience (AI notification → pager → Copy → Log) before money goes into PCBs and steel.

In parallel, order the dev kits listed in HW-02 §D, which cost about $400.
