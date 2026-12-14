---
title: "LOT HC-1 — Roadmap & Risk Analysis"
subtitle: "LOT Hardware Computer · Doc 07 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 07 · ROADMAP & RISK ANALYSIS

```
DOCUMENT   HC1-07 / ROADMAP       REV   A
HORIZON    Dec 2026 → ~Jun 2027 (100 units shipped)
```

## 01 · Phases

| Phase | Weeks | Output | Exit gate |
|-------|------:|--------|-----------|
| P0 Plan (S1) | 0 | 9 docs, BOM, sim, fw skeleton | Vadik approves D1–D5 |
| P1 Server connector (S2) | 1–2 | `/api/device/*`, composer, Settings → Device, Log rendering | Sim passes against staging |
| P2 Dev-kit proto | 2–5 | ESP32-S3 DevKit + LCD + BME688 + button on desk, real Log entries | "Coffee time!" → COPY → Log, 7 days on bench |
| P3 Schematic + layout | 4–8 | KiCad 4-layer 0.6 mm, antenna + Qi keep-outs | DFM pass at PCBWay |
| P4 Mechanical proto | 5–9 | CNC steel shells ×5 (PCBWay), glass ×10 | **G1: 5.0 mm closes?** |
| P5 EVT (5 units) | 9–12 | Full assemblies | **G2: Wi-Fi ≥ 8 m through glass, Qi charges ≥ 0.3 C** |
| P6 DVT (10 units) | 12–16 | Fixes, drop/IPX4/thermal, pre-scan EMC | **G3: pre-scan pass** |
| P7 Certification | 14–20 | FCC/IC/CE radio + battery UN38.3 | Certificates |
| P8 PVT / 100 units | 18–24 | PCBWay PCBA + CNC + in-house final assembly & test | 100 pass functional test |

```
 Dec  Jan  Feb  Mar  Apr  May  Jun
 P0
 ├P1─┤
   ├──P2──┤
       ├───P3───┤
         ├───P4───┤ G1
                ├──P5──┤ G2
                      ├──P6───┤ G3
                         ├────P7────┤
                               ├────P8────┤
```

## 02 · Risk register

| ID | Risk | Likelihood | Impact | Mitigation | Owner/Gate |
|----|------|-----------|--------|------------|-----------|
| R1 | 5.0 mm Z-stack does not close (camera module, battery swell) | High | High | 6.0 mm fallback; camera in PCB cut-out; 1.5 mm cell (−25 % capacity) | G1 |
| R2 | Qi field blocked by LCD metal + steel bezel → no charge / heating | Med-High | High | Perimeter coil; NFC-WLC alternative; pogo-magnet charger as last resort (violates req. 19 — needs Vadik) | G2 |
| R3 | Bare-chip radio → expensive certification | High | Med | Budget $6–12 k; or thin certified module if one fits | P7 |
| R4 | Wi-Fi range poor inside steel | Med | High | Antenna under glass, bezel slot fallback, BLE-to-phone relay mode | G2 |
| R5 | Thin HM01B0 module availability at qty 110 | Med | Med | Second source: OmniVision OV7675 / GalaxyCore thin modules; camera can be depopulated (feature flag) | P3 |
| R6 | Mirror polish scratches in assembly | Med | Med | Protective film until final pack; polish after machining, before anodize-free passivation | P4 |
| R7 | BME688 reads high (self-heating in a sealed steel box) | High | Low | Thermal isolation slot in PCB, compensation, vent | P5 |
| R8 | Privacy: camera on a desk object | Med | High (trust) | Hardware load-switch off by default; label-only; visible "camera on" glyph; opt-in upload | Always |
| R9 | LiPo shipping rules (100 units) | Low | Med | UN38.3 test report from cell vendor; ship cells installed | P7 |

## 03 · Analysis — what makes this succeed

- The **server side is the cheap, fast win**: P1 delivers the full loop
  (notification → COPY → Log) using a dev kit long before custom metal
  exists. That validates the *product*, not just the object.
- The **hard physics is in 5 mm + steel + wireless**. These three fight
  each other; G1/G2 force honest decisions early, before 100-unit money.
- **Unit cost ~$95** (Doc 02) at 100 units; the program is ~$13 k excl.
  certification. Certification is the single largest swing factor.
- Every gate result goes into the session report and the `STATE.md` capsule.
