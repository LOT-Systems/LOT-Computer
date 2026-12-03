# LOT Tile — Hardware Program

**Codename:** LOT Tile (working name, S-2 to confirm)
**Owner:** Vadik Marmeladov, Inventor — COSMO® / LOT Systems
**Status:** PHASE 0 — Specification & Plan (session 01, 2026-12-03)
**Production target:** 100 units, PCBWay (PCB + PCBA + CNC stainless)

A flat silver square, 40 × 40 × 5 mm. It is a pager for LOT. One face is mirror-polished
stainless steel. The other face has a screen, a camera and one button. LOT-systems.com sends
it short autonomous notifications ("Coffee time."). Pressing the button **copies** the
current message back to the user's **Log** tab on lot-systems.com.

## Documents (separate by design: requirement 11)

| # | Document | Purpose |
|---|----------|---------|
| 01 | [01-PLAN.md](01-PLAN.md) | Requirements trace, architecture, roadmap analysis, risks, decisions for S-2 |
| 02 | [02-BOM.md](02-BOM.md) | Components buying list with links, 1-unit and 100-unit cost |
| 03 | [03-MECHANICAL.md](03-MECHANICAL.md) | Two-part stainless body, 5 mm stack-up, finishes, charging window |
| 04 | [04-ELECTRONICS.md](04-ELECTRONICS.md) | Block diagram, power budget, PCB rules for PCBWay |
| 05 | [05-FIRMWARE.md](05-FIRMWARE.md) | Firmware architecture, states, OTA, security |
| 06 | [06-LOT-API-CONNECTOR.md](06-LOT-API-CONNECTOR.md) | Device ↔ lot-systems.com protocol, endpoints, Log "Copy" signal |
| 07 | [07-SOFTWARE-COMPANION.md](07-SOFTWARE-COMPANION.md) | Provisioning tool + site-side software that talks to the firmware |
| 08 | [08-PCBWAY-ORDER.md](08-PCBWAY-ORDER.md) | Fab, assembly, CNC and 100-unit run checklist |
| 09 | [09-CHARGER.md](09-CHARGER.md) | Wireless charger puck |
| M1 | [manuals/USER-MANUAL.md](manuals/USER-MANUAL.md) | End-user manual (rendered to PDF) |
| M2 | [manuals/FIRMWARE-MANUAL.md](manuals/FIRMWARE-MANUAL.md) | Firmware engineer manual (rendered to PDF) |
| — | [sessions/](sessions/) | One full `.md` report per session, each opening with a compressed capsule |
| — | [firmware/](firmware/) | Firmware source skeleton |

PDFs are in `manuals/pdf/`. To rebuild them, run `node docs/hardware/build-pdf.cjs`.
