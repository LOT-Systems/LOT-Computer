---
title: "LOT Pager P1 — Wireless Charger"
subtitle: "Document HW-08 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Wireless Charging & Dock

## 1. Physics constraint

Qi uses a 110–205 kHz magnetic field. A stainless-steel plate in the field heats up from eddy currents and trips the transmitter's foreign-object detection (FOD). **The polished steel back cannot be the charging face.** Charging therefore happens through the **front glass**: the device lies **face-down** on the dock. A soft microfiber top on the dock protects the glass.

## 2. Receiver (in device)

| Item | Choice |
|---|---|
| IC | TI **BQ51050B**: Qi v1.2 receiver with an integrated Li-ion charger (4.20 V). No separate charger IC needed |
| Coil | Würth WE-WPCC Rx, ~20–28 mm, test 3 sizes at EVT. Ferrite shield between the coil and the PCB |
| Charge current | 0.5 C = 35 mA (70 mAh cell); set by the ILIM resistor |
| Thermal | NTC on the cell tied to the BQ51050B TS pin; stop at 45 °C |
| Status | /CHG pin → ESP32 RTC GPIO → screen shows ⚡ and % from the MAX17048 |
| Full charge | ≈ 2.5 h from empty (CC-CV at 35 mA) |

**R1 test matrix (EVT):** 3 coil sizes × {LCD present, LCD dummy glass} × {Al body, steel body}. Measure Rx power, coil ΔT, LCD ΔT, and FOD trips. Pass: ≥ 2 W available, ΔT < 8 °C after 60 min, zero FOD trips across 20 placements.

## 3. Dock (transmitter)

| Phase | Dock |
|---|---|
| EVT/DVT | Off-the-shelf **certified 5 W Qi pad** (WPC-listed), USB-C powered |
| PVT/MP | Branded puck: 50 × 50 × 8 mm, **316L top ring + glass or leather pad**, USB-C input, Qi Tx reference design (e.g. NXP / ST / Renesas 5 W Tx controller, chosen at PVT), white status LED under the pad |
| Fallback B | Magnetic 2-pin pogo dock (5 V) on the bezel edge. Use only if R1 fails |

**Branding:** a Qi logo needs WPC certification of both device and dock. For 100 units, market as "wireless charging (Qi-compatible)" without the logo.

## 4. Safety

- Use a cell with a PCM (OV/UV/OC/short), NTC, and UN38.3 test report. Air shipping needs UN38.3 + MSDS.
- IEC 62368-1 review of the dock; the cell meets IEC 62133-2.
- Firmware refuses OTA updates below 30 % battery unless charging.
