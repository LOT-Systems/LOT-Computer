<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Mechanical Design and Stainless Steel Enclosure

| Field | Value |
|---|---|
| Document | HW-03 · Mechanical |
| Revision | A · 2026-12-11 |
| Envelope | 40.0 × 40.0 × 5.0 mm, corner radius R4, edge chamfer 0.3 × 45° polished |
| Material | AISI 316L stainless steel (skin-safe, low nickel release, polishes to a mirror) |

## 1. Two-part body

```
   SIDE B (front)                         SIDE A (back)
 ┌──────────────────────┐              ┌──────────────────────┐
 │ ┌──────────────────┐ │              │                      │
 │ │  ░░ SCREEN ░░░░  │ │              │                      │
 │ │  ░░░░░░░░░░░░░░  │ │              │      mirror #8       │
 │ │  ░░░░░░░░░░░░░░  │ │              │                      │
 │ │                  │ │              │        LOT®          │
 │ │  (o) cam   [■]   │ │              │      SN 001/100      │
 │ └──────── glass ───┘ │              │                      │
 └──────────────────────┘              └──────────────────────┘
   316L front frame (satin)              316L back plate (polished)
```

| Part | Process | Key dims | Finish |
|---|---|---|---|
| **Front frame** | 5-axis CNC from 316L bar | Outer 40 × 40, wall 1.2 mm, height 4.2 mm, glass ledge 0.6 mm deep × 1.0 mm wide, Ø 4.2 mm button bore | Sides bead-blast or satin #4; top chamfer polished |
| **Back plate** | CNC + lap + polish | 40 × 40, 0.8 mm total, 0.5 mm floor inside a 0.3 mm locating lip | **Mirror #8, Ra ≤ 0.05 µm**, laser mark (fiber laser, annealing black) |

**Joining:** 4 × M1.2 screws from the inside of the front frame into bosses on the back plate,
hidden under the glass. The glass is fitted last with 0.1 mm frame tape (3M VHB 5925 or Tesa 61395). This
keeps the polished back unbroken and allows service: heat the glass, lift it, unscrew.
Pilot alternative: press-fit lip + adhesive (cheaper, not serviceable).

## 2. Where the signals go: RF and Qi strategy

A closed stainless box is a Faraday cage, and a stainless back heats up on a Qi pad. So:

- **All radio and charging pass through the glass (Side B).**
- **Qi:** a flex-PCB ring coil (OD 37 / ID 28 mm) sits directly under the glass in the black-mask
  bezel area, on a 0.1 mm ferrite sheet that shields the PCB. The device charges **face-down**.
  The coil sits about 0.6 mm from the transmitter surface, close enough for good coupling.
  The BMI270 detects face-down and the screen shows "Charging."
- **Wi-Fi/BLE:** the antenna end of the ESP32-S3 module sits under a 5 mm strip of glass at the
  top edge, with **no coil copper over the antenna keep-out**. The coil ring is opened (C-shape) at that edge.
- **Back plate:** a 0.1 mm ferrite sheet on the inside stops the steel from loading the coil.

**EVT test gates:** Wi-Fi RSSI loss less than 10 dB versus the bare module; Qi charge reaches 100 % in under 90 min;
back plate below 41 °C (skin-contact limit) while charging.

## 3. Thickness stack (Z budget)

| Layer (front → back) | Thickness mm |
|---|---|
| Glass 0.55 + frame tape 0.10 | 0.65 |
| Memory LCD module (LS013B7DH03 class) / coil ring + ferrite under the bezel (side by side, not stacked) | 0.85 |
| Air gap / foam | 0.10 |
| PCB 4-layer HDI | 0.60 |
| Back-side parts: battery 1.8 **or** ESP32-S3-MINI module 2.4 (in a PCB cutout, 0.6 recovered) | 1.80 |
| Kapton + gap | 0.10 |
| Back plate floor | 0.50 |
| Tolerance stack | 0.30 |
| **Total** | **4.90** |

**Camera:** the HM0360 module (about 6 × 6 × 2.5 mm) sits in a PCB cutout under the glass camera hole, so its
height overlaps the PCB and the LCD layers.

**What makes 5.0 mm hard:**
1. The battery is the limit. 1.8 mm gives about 80–100 mAh. A 2.5 mm cell (≈ 150 mAh) needs a **5.7 mm** body.
2. The pre-certified ESP32-S3-MINI module is 2.4 mm. It only fits in a PCB cutout.
3. **Recommendation:** build EVT at **6.0 mm** first to prove RF and Qi, then shrink to 5.0 mm at DVT
   once the bare-chip or cutout layout is proven. Keep the 40 × 40 footprint fixed in both.

## 4. Plan view (XY), PCB 38 × 38 mm

```
 ┌───────────── antenna keep-out (glass, no copper) ─────────────┐
 │ [ESP32-S3-MINI-1 15.4×20.5, antenna end up, PCB cutout]        │
 │                       │  LiPo 20 × 30 × 1.8 (back side)        │
 │  BME688 vent ↗        │                                        │
 │  (at frame gap)       │                                        │
 │ [HM0360 cam]  [dome]  │   BQ51050B · TPS62840 · MAX17048       │
 └────────────── coil ring (C-shape) under the bezel ─────────────┘
```

**BME688 venting:** the weather sensor needs air. A 0.3 mm gap between glass and frame on one side
plus a 0.2 mm laser-cut vent slot in the frame, sealed with an ePTFE membrane (Gore-type, IP54).
The sensor sits on a thermal-isolation slot cut-out in the PCB so self-heating from the MCU does not bias temperature.
Firmware applies an offset compensation (HW-05).

## 5. Finishes and tolerances

- Polishing: #8 mirror on the back. Protect it with peelable PE film from polishing until packing.
- Flatness: back plate ≤ 0.03 mm, so it does not rock on a desk.
- Laser marking: LOT® mark + "SN 001/100" … "100/100". Each unit has its own serial (a limited-run feature).
- Optional PVD coating is not used. The brief says silver, so keep the bare steel.

## 6. CAD deliverables (next session)

- `hardware/cad/LOT-P1-front.step`, `LOT-P1-back.step`, `LOT-P1-glass.dxf`
- 2D drawings with GD&T for PCBWay CNC quote
