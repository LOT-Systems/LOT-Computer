<!--
  LOT SYSTEMS CORPORATION
  Made in the USA | brand.lot-systems.com
-->

# LOT-01 · Hardware Program

A 40 × 40 × 5 mm stainless steel pager. One face is a mirror-polished plate. The other face carries a screen, a camera and one button.
It shows short autonomous notifications from lot-systems.com (for example "Coffee time."). The button works as **Copy**: it sends a signal back to the site's **Log** tab.

| # | Document | Covers brief items |
|---|----------|--------------------|
| 00 | [HW-LEDGER.md](HW-LEDGER.md): compressed state that carries over between sessions | 8 |
| 01 | [01-PLAN-AND-ROADMAP.md](01-PLAN-AND-ROADMAP.md): plan, phases, risks, roadmap analysis | all |
| 02 | [02-BOM-BUYING-LIST.md](02-BOM-BUYING-LIST.md) + [bom/LOT-01-BOM.csv](bom/LOT-01-BOM.csv): components and buying links | 5, 12, 14, 15, 19 |
| 03 | [03-MECHANICAL-ENCLOSURE.md](03-MECHANICAL-ENCLOSURE.md): 2-part stainless body and stack-up | 3, 4, 17, 18 |
| 04 | [04-ELECTRICAL-PCB-PCBWAY.md](04-ELECTRICAL-PCB-PCBWAY.md): schematic blocks, PCB, PCBWay order | 1, 5, 14, 15 |
| 05 | [05-CHARGING.md](05-CHARGING.md): wireless charging through a steel body, and the dock | 12, 19 |
| 06 | [06-FIRMWARE.md](06-FIRMWARE.md): firmware architecture and state machine | 9 |
| 07 | [07-LOT-API-CONNECTOR.md](07-LOT-API-CONNECTOR.md): device API for lot-systems.com | 2, 6, 16 |
| 08 | [08-COMPANION-SOFTWARE.md](08-COMPANION-SOFTWARE.md): pairing, provisioning, simulator | 10 |
| 09 | [09-MANUFACTURING-100-UNITS.md](09-MANUFACTURING-100-UNITS.md): 100-unit run, cost, QA | 13 |
| PDF | [manuals/](manuals/): User Manual, Engineering Manual, Firmware & API Manual | 7 |

Reference software: [`/hardware/lot-device-sim/`](../../hardware/lot-device-sim/) is a device simulator with a mock LOT server. It implements the protocol in doc 07.

Session reports go in `docs/LOT-SR-YYYYMMDD-HW-NN.md`.
