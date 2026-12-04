# LOT Hardware · LOT Pager (P1)

A 40 × 40 × 5 mm stainless steel pager for lot-systems.com. It shows AI notifications, and its **Copy** button sends the current notification to your Log.

| Doc | Title | PDF |
|---|---|---|
| [HW-01](01-PLAN.md) | Product plan and requirement trace | [pdf](pdf/01-PLAN.pdf) |
| [HW-02](02-BOM-BUYING-LIST.md) | Components buying list (BOM) with links | [pdf](pdf/02-BOM-BUYING-LIST.pdf) |
| [HW-03](03-MECHANICAL.md) | Mechanical and 2-part stainless enclosure | [pdf](pdf/03-MECHANICAL.pdf) |
| [HW-04](04-ELECTRICAL.md) | Electrical design, sensors, charger | [pdf](pdf/04-ELECTRICAL.pdf) |
| [HW-05](05-FIRMWARE.md) | Firmware specification | [pdf](pdf/05-FIRMWARE.pdf) |
| [HW-06](06-LOT-API-CONNECTOR.md) | LOT API connector (server) | [pdf](pdf/06-LOT-API-CONNECTOR.pdf) |
| [HW-07](07-COMPANION-SOFTWARE.md) | Companion software (CLI, web pairing, BLE) | [pdf](pdf/07-COMPANION-SOFTWARE.pdf) |
| [HW-08](08-MANUFACTURING-PCBWAY-100.md) | Manufacturing: 100-unit PCBWay run | [pdf](pdf/08-MANUFACTURING-PCBWAY-100.pdf) |
| [HW-09](09-ROADMAP.md) | Roadmap, risks, budget | [pdf](pdf/09-ROADMAP.pdf) |
| [HW-10](10-USER-MANUAL.md) | User manual (draft) | [pdf](pdf/10-USER-MANUAL.pdf) |

Session reports are in [reports/](reports/). Each one ends with a compressed session digest.

To rebuild the PDFs, run `node scripts/hardware/build-pdfs.mjs`. It uses pandoc and Playwright Chromium.
