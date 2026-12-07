# LOT Pager · SQUARE-01 — 100-Unit Manufacturing Plan (PCBWay)

**Doc:** HW-08 · **Rev:** 0.1 · **Date:** 2026-12-07

## 1. Why PCBWay

One vendor covers **PCB fab, PCBA (turnkey or partial-consigned), CNC machining in 316L, mirror
polishing, bead blasting and anodizing** (for the Puck). One account, one shipment, one QC contact.
Order pages: [PCB/PCBA](https://www.pcbway.com/orderonline.aspx) ·
[CNC](https://www.pcbway.com/rapid-prototyping/manufacture/?type=2).

## 2. Order packages

| Package | Contents | Qty |
|---|---|---|
| **P1 PCB** | Gerbers (RS-274X), drill, 0.6 mm 4L ENIG, impedance note for antenna feed (50 Ω CPWG) | 120 bare (incl. 10 test coupons) |
| **P2 PCBA** | BOM CSV (MPN, qty, ref), pick-and-place CSV, assembly drawing PDF, X-ray request for U2/U3/U4 | 110 |
| **P3 CNC shell (Part A)** | STEP + 2D PDF, 316L, mirror No. 8 outside, protective film on mirror face | 115 |
| **P4 CNC bezel (Part B) + button (Part C)** | STEP + 2D PDF, 316L, bead-blast satin, 0.2 mm wire-EDM slit | 115 + 115 |
| **P5 Puck** | STEP + 2D PDF, 6061-T6, bead-blast + silver anodize | 110 |

Consigned parts (shipped to PCBWay by LOT, or bought by PCBWay on our MPN): ESP32-S3-MINI-1-N4R2,
LS013B7DH03, BME688, BQ51050B, coil, camera module. Batteries ship **separately to final assembly**
(lithium freight rules; the cell vendor ships with UN38.3).

## 3. Final assembly — where

**Recommendation: LOT's own bench in the USA ("Made in the USA" final assembly) for 100 units.**
Two people, ~10 min/unit + 24 h adhesive cure → ~3 working days for 110 units, plus test.
Alternative: PCBWay box-build. That is faster, but final assembly then happens in China (the
country-of-origin label changes).

## 4. Line sequence (per unit)

1. **PCBA incoming test** on pogo jig: power-on current, 3V3 rail, flash firmware via USB pads,
   I2C scan (0x36, 0x68, 0x77), LCD test pattern, camera frame grab, button, ERM — automated by
   `tools/lot-pager.mjs` + a jig script (to write in Phase 3). Serial number = last 3 bytes of MAC.
2. Glass + bezel bond → cure.
3. LCD + coil stack → PCBA → battery → shell close.
4. **Final test:** Qi charge start on the Puck, battery % read, Wi-Fi join test AP, pair to a factory LOT
   account, poll inbox, Copy → Log entry appears, RSSI ≥ −70 dBm at 1 m.
5. Secure boot + flash encryption eFuses (irreversible) → factory reset (`CLEAR`) → sleep.
6. Visual: mirror face scratch inspection under a 5000 K light box, protective film on.
7. Pack: device, Puck, USB-C cable, printed quick-start card, pairing QR to `lot-systems.com`.

## 5. Yield and spares

110 kits → 100 shipped. Typical first-run losses: 2–4 PCBA (DSBGA/LGA), 2–3 mirror-finish rejects,
1–2 glass bond rejects. Keep 5 complete spares for warranty swaps.

## 6. Compliance checklist (USA)

| Item | Path | Est. |
|---|---|---|
| FCC Part 15C (radio) | Covered by ESP32-S3-MINI-1 modular grant **if** antenna keep-out and layout follow Espressif's integration guide; label "Contains FCC ID: 2AC7Z-ESPS3MINI1" (verify the exact grantee code on the module datasheet) | — |
| FCC Part 15B (unintentional) | Pre-scan + SDoC report at a test lab | $3–6k |
| Qi charger | Off-the-shelf TX with its own FCC Part 18 paperwork | — |
| Battery | UN38.3 test summary + MSDS from cell vendor; ship per IATA PI 967 | supplier |
| Labels | FCC ID, model SQ01, serial, "Made in USA" only if final assembly + substantial transformation in US — **confirm with counsel** | — |
| Qi logo | Do **not** use the Qi logo unless WPC-certified (say "wireless charging") | — |

## 7. Timeline for the run (after DVT sign-off)

| Week | Activity |
|---|---|
| 0 | Release P1–P5 to PCBWay; order consigned parts + cells |
| 2–3 | PCB + PCBA build, CNC + polishing |
| 4 | Ship to US (DHL, 4–6 days); cells arrive by ground |
| 5 | Final assembly + test (3–4 days) |
| 6 | Pack + ship to 100 users |
