<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 06 · Manufacturing: PCBWay & the 100-Unit Run

**Doc:** LOT-PAGER-06 · **Rev:** 0.1 (2026-12-12)

## 1. What goes to PCBWay

| Package | PCBWay service | Link | Files |
|---|---|---|---|
| Main PCB | Advanced/HDI PCB: 4L, 0.6 mm, ENIG, laser micro-vias, impedance control for the antenna feed | https://www.pcbway.com/HighQualityPCB.html | Gerbers, drill, stack-up, IPC netlist |
| PCBA | Turnkey assembly (they source parts) or consigned (we ship the SiP, LCD and cell). Ask for X-ray on WCSP and LGA. | https://www.pcbway.com/pcb-assembly.html | BOM (LOT-PAGER-02 §B), CPL/centroid, assembly drawing |
| NFC antenna | Flexible PCB, 2L, with ferrite stiffener | https://www.pcbway.com/flexible-pcb-manufacturing.html | FPC Gerbers |
| Frame and back | CNC machining, 316L, mirror polishing, bead blasting | https://www.pcbway.com/rapid-prototyping/cnc-machining/ | STEP plus drawings (LOT-PAGER-03 §6) |
| Charger puck | 2L PCB plus PCBA; CNC aluminium body | same | |

**Recommended order of quotes:**

1. CNC frame and back ×10. This is the longest lead time and the biggest cosmetic risk.
2. PCB and PCBA ×10.
3. FPC antenna ×20.

Ask PCBWay for a **mirror-polish sample coupon** before releasing the EVT order.

## 2. The 100-unit run plan

| Step | Detail |
|---|---|
| Golden sample | Approve 1 DVT unit plus 1 polished back as the cosmetic reference (A-surface: no scratches visible at 30 cm under D65 light) |
| Pilot lot | 10 units off the production line → full test → release the remaining 90 |
| End-of-line test (per unit, about 4 min) | 1. Flash and verify. 2. `lot_pager_bridge.py info`. 3. Wi-Fi RSSI against a reference AP (≥ −60 dBm at 1 m). 4. BME688 sanity check (±2 °C against reference). 5. Copy-pad touch delta. 6. Charge on the puck ≥ 250 mW. 7. Piezo audible. 8. Camera frame captured. 9. Ship mode on. |
| Serialisation | Laser-etch the serial inside the frame, and record it in the device registry on first pairing |
| Packaging | Rigid box: device, puck, USB-C cable, quick card with a QR code to the PDF manuals (`docs/hardware/pdf/`) |
| Shipping | Lithium battery contained in equipment (UN3481, PI 967 Section II); UN38.3 test summary on file |

## 3. Certification checklist

| Item | Needed for | Est. cost | Note |
|---|---|---|---|
| FCC Part 15C (intentional radiator) plus 15B | USA sale | $8–12k | Required because the PICO SiP is not a certified module |
| ISED (Canada) | CA | +$2k | Usually tested together with FCC |
| CE-RED (EN 300 328, EN 301 489, EN 62368-1, EN 62311) | EU | $6–9k | |
| NFC-WLC (13.56 MHz) | Both | included | Part 15.225 |
| UN38.3 / IEC 62133 | Battery shipping | vendor-supplied | Get the cell vendor's report |
| RoHS / REACH declarations | EU | low | From the BOM vendors |

**Cheaper path, to confirm with a compliance lab before acting:** a first batch labelled and distributed as an evaluation kit to R&D-tier members under the applicable FCC rules for equipment not marketed to the public. Whether this route fits a 100-unit paid run is a legal question. Get written confirmation from a test lab or counsel first.

## 4. Schedule to 100 units

- From P3 kick-off to units in hand: about 24 weeks (see LOT-PAGER-01 §5).
- The critical path is: CNC polish approval → DVT 5.0 mm stack → certification.
