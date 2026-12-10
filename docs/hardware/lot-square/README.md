# LOT Square (LS-01) — Hardware Programme

A 40 × 40 × 5 mm stainless-steel pager for LOT. The AI's notifications go to the screen, and the **Copy** button sends them back to the Log tab.

| Doc | Content |
|---|---|
| [01 Plan & Roadmap](01-PLAN-AND-ROADMAP.md) | Requirements traceability, feasibility (D1–D3), roadmap, risks, decisions |
| [02 BOM / Buying list](02-BOM-BUYING-LIST.md) | Parts, links, cost roll-up ([CSV](../../../hardware/lot-square/bom/bom.csv)) |
| [03 Mechanical](03-MECHANICAL-ENCLOSURE.md) | 2-part 316L body, layout, dock |
| [04 Electrical / PCB](04-ELECTRICAL-PCB.md) | Block diagram, power budget, PCBWay spec |
| [05 Firmware](05-FIRMWARE.md) | ESP-IDF architecture, wake model, screen grammar |
| [06 LOT Device API](06-LOT-DEVICE-API.md) | Connector spec: pairing, inbox, copy, telemetry |
| [07 Host software](07-HOST-SOFTWARE.md) | lot-square-cli, site UI |
| [08 Manufacturing](08-MANUFACTURING-100-UNITS.md) | 100-unit run, test, compliance |
| [manuals/](manuals/) | PDF: User, Firmware & Software, Hardware & Production |
| [reports/](reports/) | One .md session report per session |

Code: [`hardware/lot-square/firmware`](../../../hardware/lot-square/firmware) · [`hardware/lot-square/tools`](../../../hardware/lot-square/tools)

Regenerate PDFs: pandoc (md → html) and Playwright Chromium (html → pdf). See the session report.
