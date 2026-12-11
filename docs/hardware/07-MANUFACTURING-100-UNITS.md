<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: Manufacturing Plan, 100-Unit Pilot Run

| Field | Value |
|---|---|
| Document | HW-07 · Manufacturing, assembly, test, compliance, logistics |
| Revision | A · 2026-12-11 |

## 1. Build phases

| Phase | Qty | Goal | Exit criteria |
|---|---|---|---|
| **Proto (bench)** | 2 | Dev kits wired: ESP32-S3 DevKit + LCD + BME688 + Qi EVM | Device API end to end against staging; Copy reaches the Log tab |
| **EVT** | 10 | First custom PCB + CNC shell at **6.0 mm** | RF loss < 10 dB in the shell, Qi charge works face-down, 7-day battery |
| **DVT** | 20 | 5.0 mm stack, final glass, BSEC2, OTA | Drop test 1.2 m × 26, ESD ±8 kV, IP54 vent, 41 °C skin limit, FCC pre-scan pass |
| **PVT / Pilot** | 110 sets → 100 shipped | Full process at PCBWay | First-pass yield ≥ 90 %, EOL test 100 % |

## 2. Assembly sequence (per unit, about 12 min manual final assembly)

1. PCBWay ships PCBA panels already programmed with factory firmware (via the Tag-Connect fixture).
2. Depanel. Run the EOL test on the pogo-bed jig (HW-05 §7). Record the serial and temperature offset.
3. Bond the ferrite sheet + piezo into the back plate. Bond the battery to the PCB back side (2 × Tesa pull-tabs).
4. Connect the LCD FPC and the camera FPC. Place the coil ring FPC on the ferrite. Solder the coil tabs.
5. Seat the PCB in the front frame. Fit the button cap + dome spacer. Screw the back plate on (4 × M1.2, 0.04 N·m).
6. Apply frame tape. Place the glass in an alignment nest. Press at 20 N for 10 s.
7. Final functional test: Qi charge on, pair to the factory account, receive "Hello. LOT-P1 #042.", press Copy, check the Log tab.
8. Clean, put PE film on the back, pack, and record the serial in the shipping manifest.

Final assembly can run in-house in the USA ("Made in the USA" final assembly) with PCBWay supplying
PCBA + CNC parts. This keeps the brand line true for final assembly. Confirm the labeling rules for country-of-origin claims (FTC "Made in USA" standard) before printing them on the box.

## 3. Compliance for selling 100 units in the USA / EU

| Item | Need | Path |
|---|---|---|
| FCC Part 15 C (radio) | Covered by the ESP32-S3-MINI-1 modular grant **only if** its antenna and integration rules are followed | Keep the module antenna keep-out. Label: "Contains FCC ID: 2AC7Z-ESPS3MINI1" (check the exact ID on the module) |
| FCC Part 15 B (unintentional) | Required | SDoC test at a lab, ≈ $2–3k |
| Qi | WPC logo use requires certification. Without it, say "wireless charging" only | Use a certified pad in the box |
| CE / UKCA (if EU/UK) | RED + EMC + LVD + RoHS | Lab, ≈ $3–5k |
| Battery | UN38.3 test summary for air shipping; IEC 62133-2 | Ask the cell supplier for the reports |
| Materials | RoHS, REACH; 316L nickel release (EN 1811) for skin contact | Supplier declarations |

## 4. Quality targets

- Cosmetic: no scratches visible at 30 cm under D65 on the polished side. Use a golden-sample board.
- Functional: 100 % EOL test, 100 % final functional test, 5 % sampled 24 h burn-in.
- Traceability: serial ↔ PCBA lot ↔ battery lot ↔ CNC lot in `hardware/production/units.csv`.

## 5. Timeline (calendar weeks from approval)

| Weeks | Work |
|---|---|
| 0–2 | Bench prototype, KiCad schematic, server pairing UI |
| 3–6 | EVT layout, PCBWay EVT order (PCB ≈ 5–7 days HDI, PCBA ≈ 7 days, CNC ≈ 7–10 days) |
| 7–8 | EVT bring-up and RF/Qi tests |
| 9–12 | DVT revision, custom battery order (4–6 weeks lead), glass tooling |
| 13–15 | DVT build and test, FCC pre-scan |
| 16–19 | Pilot order at PCBWay, compliance tests in parallel |
| 20–21 | Final assembly of 100 units, packing, ship |

**About 5 months** from go to 100 shipped units, if EVT closes in one revision. Add 4–6 weeks per extra spin.
