# LOT Pager · SQUARE-01 — Roadmap & Risk Analysis

**Doc:** HW-09 · **Rev:** 0.1 · **Date:** 2026-12-07

## 1. Phases

| Phase | Window (planning) | Output | Gate |
|---|---|---|---|
| **0 · PLAN** | Dec 2026 — ✅ done this session | Plan, BOM, mechanical/electrical spec, API connector **live in code + tested**, firmware skeleton, host CLI + simulator, PDF manuals | — |
| **1 · PROTO** | Jan 2027 (3–4 wk) | Breadboard on dev kits (BOM §A). First firmware compile. Real pages from the site → screen → Copy → Log tab. Measured battery current. Pairing UI in site Settings. | **G1:** end-to-end loop works on hardware; avg current ≤ 0.5 mA |
| **2 · EVT** | Feb–Mar 2027 (6–8 wk) | KiCad Rev A, 5 PCBA + 5 CNC sets from PCBWay, **6.0 mm** body. RF and Qi measured with both steel parts fitted | **G2:** RSSI ≥ −70 dBm @ 3 m through bezel; Qi ≥ 50 % eff, ≤ 8 °C rise — else pogo fallback |
| **3 · DVT** | Apr–May 2027 (6–8 wk) | Rev B, 20 units, **5.0 mm** attempt, FCC 15B pre-scan, drop test (1 m × 26), 10-user beta, jig + factory test script, OTA | **G3:** 10 beta users × 2 weeks, ≥ 90 % pages delivered, zero safety issues |
| **4 · PVT / RUN** | Jun–Jul 2027 (6 wk) | 110 kits → **100 units** shipped, manuals final, secure boot on | **G4:** ≥ 95 % first-pass final-test yield |
| **5 · INTELLIGENCE** | Q3 2027 | Camera presence-wake (ESP-DL), BSEC2 gas classes ("coffee brewing" → page), tap-to-wake, page stays on screen in deep sleep (ULP VCOM), camera snapshot → Log | — |

## 2. Risk register

| # | Risk | L | I | Mitigation | Owner/gate |
|---|---|---|---|---|---|
| R1 | **5.0 mm not reachable** with an off-the-shelf module, camera and a useful battery | High | Med | Ship 6.0 mm if needed (still coin-thin); 5.0 mm path = 1.6 mm custom cell + 0.4 mm glass | G2/G3 |
| R2 | **Wi-Fi blocked by the steel body** | High | High | Antenna under the glass window, bezel slit, 5 mm keep-out, measure at EVT; fallback MINI-1U + flex antenna on the glass edge | G2 |
| R3 | **Qi through the steel bezel** inefficient or hot | Med | High | Slit, ferrite, coil smaller than the window; pogo "contact-wireless" fallback in Puck | G2 |
| R4 | Weather readings skewed by self-heat and the sealed case | High | Low | Vent + membrane, read right after wake before the radio runs, offset calibration | Phase 1 |
| R5 | FCC: module grant voided by layout | Med | Med | Follow Espressif integration guide to the letter; pre-scan in DVT | G3 |
| R6 | Lithium cell logistics (custom size, MOQ, UN38.3) | Med | Med | Choose a vendor stock size close to 22 × 30 mm first; ground freight | Phase 2 |
| R7 | Mirror finish damage in assembly | Med | Low | Film on from CNC to customer; 5 % spare shells | G4 |
| R8 | Memory LCD single-source (Sharp) | Low | Med | Buy all 110 LCDs at Phase 2; JDI memory LCD as alternate | Phase 2 |
| R9 | **Camera privacy** — a camera on a desk object | Med | High | Camera off and unpowered by default (load switch); no image leaves the device in v1; a visible on-screen camera icon whenever it is powered; opt-in only | Phase 5 |
| R10 | AI pages become noise | Med | Med | 90-min minimum gap, ≤ 40 chars, quiet hours from user's timezone (add in Phase 1), user can switch AI pages off | Phase 1 |
| R11 | Fleet lock-out on TLS certificate rotation | Low | High | Pin two roots; OTA before cert expiry | Phase 3 |

L = likelihood, I = impact.

## 3. Analysis — what matters most

1. **The radio is the product.** A beautiful steel square that drops Wi-Fi is a paperweight. R2 is
   the first thing EVT must retire. That is why the antenna-through-glass decision is locked now.
2. **Thickness is a choice, not a law.** 6.0 mm meets the spirit ("flat silver square") and gets the
   object into users' hands three months sooner. The 5.0 mm cut costs battery: ~60 mAh instead of ~80 mAh,
   so ~6 days instead of ~8.
3. **Software is ahead of hardware.** The LOT API Connector, Log-tab integration and a full simulator
   exist today. Pages can be designed, tuned and judged on the simulator before Phase 1 ends.
4. **Budget is small and bounded:** ≈ $24–32k for 100 units including NRE (02-BOM §F). The biggest
   swing factors are mirror polishing yield and the FCC lab.

## 4. Next session — first actions

1. Compile firmware (needs PlatformIO registry access) and fix any API drift.
2. Add a **Settings → Devices** panel in the site (pair button shows the token + QR; list; revoke).
3. Quiet hours + an "AI pages on/off" user setting in `/inbox`.
4. Start KiCad Rev A schematic from `04-ELECTRICAL.md`.
5. Write STEP models for Parts A/B/C and the Puck.
