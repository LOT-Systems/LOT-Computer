# LOT Pager · SQUARE-01 — Charger (LOT Puck) & Wireless Charging

**Doc:** HW-07 · **Rev:** 0.1 · **Date:** 2026-12-07

## 1. The physics constraint

Qi works by a magnetic field at ~110–205 kHz. **Stainless steel in that field heats up and blocks
power** (eddy currents). So:

- The **polished back (Side A) cannot be the charging face**: a solid 0.5 mm steel plate stops Qi.
- The **front (Side B)** is glass over the screen, so the coil goes **behind the screen glass**, inside the
  steel bezel. The bezel's **0.2 mm slit** (see 03-MECHANICAL §2) breaks the steel ring around the coil.
- Result: **SQUARE-01 charges face-down.** Like a pager resting on its face. The mirror side faces up
  while charging, which is also the nicest way to see it on a desk.

## 2. Receiver (in the device)

| Item | Choice |
|---|---|
| IC | TI **BQ51050B** — Qi v1.2 receiver **and** Li-ion charger in one chip (no separate charger IC) |
| Coil | Würth WE-WPCC series, ≤ Ø25 mm, ~10–12 µH, with 0.1 mm ferrite backing |
| Charge current | 80 mA (1 C) → full charge ≈ 75–90 min |
| Thermal | NTC on cell → TS pin; foldback at 45 °C |
| Status | CHG pin → GPIO6; screen shows `+` beside the battery % |
| Any Qi pad? | Yes in principle (Qi BPP, 5 W class). Small coils on large pads need alignment — the Puck solves that |

## 3. LOT Puck (shipped charger)

```
   top view                           section
  ┌───────────────┐            ┌──────────────────────────┐
  │  ┌─────────┐  │            │  ▄▄▄ device (face down) ▄▄│  ← 40.4 mm recess, 1.2 mm deep
  │  │ 40.4 sq │  │            │ ─── 1.0 mm PC/glass window ─│
  │  └─────────┘  │            │   ((  Qi TX coil A11  ))   │
  │     LOT       │            │   TX board · USB-C ─►      │
  └───────────────┘            └──────────────────────────┘
   Ø60 × 8 mm, aluminium 6061, bead-blast + clear/silver anodize
```

- **Body:** aluminium (non-magnetic, less eddy loss than steel). Only the **centre is a non-metal
  window**; the aluminium frame keeps a ≥ 6 mm clearance to the coil and has its own slit for the same
  shorted-turn reason.
- **Electronics:** an off-the-shelf **5 W Qi transmitter module** (A11 single coil, USB-C 5 V in) with
  existing Qi/FCC paperwork from its maker. **Choose one that already has FCC Part 18 paperwork**, so the
  LOT program does not have to certify a transmitter.
- **Locating recess:** 40.4 × 40.4 mm, 1.2 mm deep, R4.2 corners: the device drops in centred on the coil.
- **Feet:** 4 silicone dots. **Cable:** USB-C 1 m included, no wall adapter (planning choice: lowers
  cost and avoids certifying a mains PSU).

## 4. Fallback (if EVT shows Qi through the bezel is < 50 % efficient or > 8 °C rise)

Add two **hidden gold pogo-contact pads** on the bezel edge (VBUS, GND), paired with spring pins in
the Puck recess. The Puck keeps the same look; charging becomes "contact-wireless". Decide at EVT gate G2.

## 5. Tests at EVT

| Test | Pass |
|---|---|
| Charge 10 → 100 % on Puck | ≤ 2 h |
| Face temperature rise | ≤ 8 °C over ambient |
| Charge on 3 third-party Qi pads | starts within 3 s when centred |
| Foreign-object (coin) on Puck | TX module stops (FOD) |
| Misalignment ± 3 mm in recess | still charges |
