<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 07 · Wireless Charger (LOT Puck)

**Doc:** LOT-PAGER-07 · **Rev:** 0.2 (2026-12-13) · Covers requirements **12 (charger)** and **19 (wireless charger)**. This document replaces LOT-PAGER-03 §5 as the source of truth.

## 1. The constraint

The back is solid, polished 316L stainless steel (requirement 17). A Qi field cannot pass through it. The plate shields the field and the eddy currents heat it. The front is mostly display, so a Qi coil (at least 20 mm across, with ferrite) does not fit beside the screen either.

**Decision (unchanged from Rev 0.1):** use **NFC Wireless Charging (NFC Forum WLC)** at 13.56 MHz. The loop antenna runs in the black-ink border under the front glass, so the device charges **face-down**.

## 2. Correction in Rev 0.2: magnets cannot align a 316L body

In Rev 0.1, four ring magnets in the puck were meant to attract the steel frame. **316L is austenitic stainless steel and is essentially non-magnetic**, so the magnets would not centre the device. Three ways to fix this:

| Option | How it works | Cost and impact | Verdict |
|---|---|---|---|
| A. **Pocket alignment** | The puck top has a 40.4 × 40.4 mm pocket, 1.2 mm deep, lined with felt. The device drops into it face-down. | No parts, no field interaction, and it matches the square-on-square object language | **Chosen** |
| B. Ferritic steel insert | A 0.2 mm 430 stainless ring inside the frame attracts the magnets | Adds Z height and detunes the NFC loop | Rejected |
| C. Magnets in the device | Two Ø2 × 0.5 mm N52 magnets in the frame corners | Adds Z height, attracts debris, and affects the BMI270 magnetics budget | Fallback only |

## 3. Power path

```
USB-C 5 V ─► TPS2595 eFuse ─► PTX130W poller ─► PCB loop (puck)
                                    ┊ 13.56 MHz, ~10 mm gap through glass
Device: flex loop + ferrite ─► PTX30W listener ─► BQ25120A charger ─► 80–100 mAh LiPo
                                                     └─► /INT ─► ESP32-S3 (PIN_CHG_INT 6)
```

| Item | Device (listener) | Puck (poller) |
|---|---|---|
| Chip | Renesas **PTX30W** | Renesas **PTX130W** |
| Antenna | Flex loop, 37 × 37 mm, with ferrite sheet behind | 2-layer PCB loop, Ø 45 mm |
| Delivered power (plan) | **About 250 mW** at the battery. NFC WLC 1.0 allows up to 1 W; measure the real figure at EVT. | 5 V / 0.5 A in |
| Charge time (plan) | 100 mAh at about 250 mW: **about 80 % in 75 min**, full in about 2 h | — |
| Charge current limit | BQ25120A ICHG = 50 mA (0.5 C), which is gentle on a thin pouch cell | — |

## 4. Thermal and safety rules

1. The charge current stops if the BQ25120A NTC input reads above 45 °C. The NTC sits against the cell.
2. The puck stops polling when no WLC listener answers, so a coin or key on the puck does not heat up. NFC WLC handles this natively; the puck never transmits blind power.
3. The felt top means the glass never touches metal. The puck body is anodised aluminium (Rev A) or 316L (Rev B).
4. The four gold pogo pads on the frame edge stay as the factory and backup charging path (J1 in the BOM).

## 5. Firmware hooks

- **Charger wake:** `PIN_CHG_INT` is a deep-sleep wake source. When the device lands on the puck it wakes, shows `Charging.`, and enters **Live** mode (light sleep, 60 s poll). Power is free while charging.
- **Battery percentage:** read from the BQ25120A over I²C and reported in `/telemetry.batteryPct`. This is on the DVT backlog; Rev A reports no battery value.
- **Tap-to-pair:** the same NFC antenna can present an NDEF link to the pairing page (`/settings/devices?pair=<id>`) to a phone. This is a roadmap item for P4.

## 6. Puck BOM (per unit at 100 units)

| Part | Est. $/u |
|---|---|
| PTX130W and matching network | 3.50 |
| USB-C receptacle (power only) and TPS2595 eFuse | 1.20 |
| 2-layer PCB with loop, Ø 50 mm, plus PCBA (PCBWay) | 4.00 |
| CNC body, Ø 55 × 8 mm, with a 40.4 mm square pocket; felt liner; silicone foot | 11.50 |
| USB-C cable, 1 m | 1.50 |
| **Subtotal** | **≈ $21.70** |

This is $1.30 less than Rev 0.1, because the four ring magnets are removed.

## 7. Verification plan (EVT)

| Test | Pass criterion |
|---|---|
| Power at the battery, centred and ±2 mm off-centre | ≥ 200 mW centred, ≥ 120 mW off-centre |
| Device glass temperature after 2 h of charging | ≤ 41 °C (skin-contact comfort) |
| Foreign object (coin) on the puck for 10 min | No temperature rise above 5 °C |
| Wi-Fi RSSI while charging | Within 3 dB of off-puck |
