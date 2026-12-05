# LOT Pager P1 — Hardware Program

A 40 × 40 × 5 mm stainless-steel pager for **lot-systems.com**. It buzzes with AI notifications ("Coffee time!"), shows them on an always-on silver Memory LCD, and its **Copy** button sends the moment, plus room weather, to the user's **Log** tab.

| Doc | Title | PDF |
|---|---|---|
| [HW-01](01-PLAN.md) | Product plan & architecture (requirements 1–19 traced) | [pdf](pdf/HW-01-PLAN.pdf) |
| [HW-02](02-BOM.md) | BOM & buying list with links, 100-unit costing | [pdf](pdf/HW-02-BOM.pdf) |
| [HW-03](03-ROADMAP.md) | Roadmap, risk register, analysis, decisions needed | [pdf](pdf/HW-03-ROADMAP.pdf) |
| [HW-04](04-MECHANICAL.md) | Two-part 316L stainless body | [pdf](pdf/HW-04-MECHANICAL.pdf) |
| [HW-05](05-FIRMWARE.md) | Firmware design, power budget | [pdf](pdf/HW-05-FIRMWARE.pdf) |
| [HW-06](06-LOT-API-CONNECTOR.md) | LOT API connector `/api/device/v1` | [pdf](pdf/HW-06-LOT-API-CONNECTOR.pdf) |
| [HW-07](07-COMPANION-SOFTWARE.md) | Companion software (simulator, provisioning) | [pdf](pdf/HW-07-COMPANION-SOFTWARE.pdf) |
| [HW-08](08-CHARGER.md) | Wireless charger & dock | [pdf](pdf/HW-08-CHARGER.pdf) |
| [HW-09](09-MANUFACTURING.md) | Manufacturing, 100 units at PCBWay | [pdf](pdf/HW-09-MANUFACTURING.pdf) |
| [HW-10](10-USER-MANUAL.md) | User manual | [pdf](pdf/HW-10-USER-MANUAL.pdf) |
| [STATE](COMPRESSED-STATE.md) | Compressed program state, carried between sessions | — |

**Code:** `firmware/` (PlatformIO skeleton, Rev A, uncompiled) · `tools/lot-device-sim.mjs` (device simulator; `node tools/lot-device-sim.mjs --mock-server` → SELF-TEST PASS)

**Rebuild PDFs:** `bash docs/hardware/lot-pager/build-pdfs.sh` (pandoc + Playwright Chromium)
