# LOT HC-1 — LOT Hardware Computer

A 40 × 40 × 5 mm two-part stainless-steel pager for lot-systems.com:
Memory-LCD screen, camera, weather/air sensor, one **COPY** button that
writes to the Log tab, Qi wireless charging. 100-unit run via PCBWay.

| Doc | Title | PDF |
|-----|-------|-----|
| [01](01-PLAN.md) | Master plan + requirement map | [pdf](pdf/01-PLAN.pdf) |
| [02](02-BOM.md) | Components buying list (qty 100) | [pdf](pdf/02-BOM.pdf) |
| [03](03-MECHANICAL.md) | Enclosure + Z-stack | [pdf](pdf/03-MECHANICAL.pdf) |
| [04](04-ELECTRICAL.md) | Electrical + power budget | [pdf](pdf/04-ELECTRICAL.pdf) |
| [05](05-FIRMWARE.md) | Firmware specification | [pdf](pdf/05-FIRMWARE.pdf) |
| [06](06-SOFTWARE-API.md) | Software + LOT API connector | [pdf](pdf/06-SOFTWARE-API.pdf) |
| [07](07-ROADMAP.md) | Roadmap + risk analysis | [pdf](pdf/07-ROADMAP.pdf) |
| [08](08-MANUFACTURING-PCBWAY.md) | Manufacturing with PCBWay | [pdf](pdf/08-MANUFACTURING-PCBWAY.pdf) |
| [09](09-USER-MANUAL.md) | User manual (draft) | [pdf](pdf/09-USER-MANUAL.pdf) |

- `STATE.md` — compressed capsule; every scheduled session starts here.
- `reports/` — full `.md` report per session.
- `software/device-sim.mjs` — API contract simulator (`node software/device-sim.mjs mock`).
- `firmware/` — ESP-IDF skeleton.
- `tools/build-pdfs.sh` — regenerates `pdf/` (pandoc + Chromium).
