# LOT Pager · Hardware Program (codename SQUARE-01)

> A 40 × 40 × 5 mm stainless-steel "pager" that receives AI notifications from lot-systems.com,
> such as *"Coffee time!"*, and sends one-button **Copy** signals back to the **Log** tab.

| Field | Value |
|---|---|
| Owner | Vadik, Inventor, COSMO® CIA |
| Program start | 2026-12-01 (session HW-01) |
| Production run | 100 units |
| Fab / assembly / CNC | PCBWay (single vendor) |
| Status | **P0 spec + P2 server connector built (HW-02).** Hardware still needs Vadik's decisions D-1…D-6 before PCB layout starts |
| State capsule | [00-STATE-CAPSULE.md](00-STATE-CAPSULE.md): read this first, ≤ 1 page |

## Document set (one file per topic)

| # | Document | Covers brief items |
|---|---|---|
| 01 | [Plan & Roadmap](01-PLAN-AND-ROADMAP.md): phases, schedule, budget, risks, decisions | all, 13 |
| 02 | [BOM & Buying List](02-BOM-BUYING-LIST.md): dev kit, production BOM, links, costs | 1, 5, 14, 15 |
| 03 | [Mechanical & Enclosure](03-MECHANICAL-ENCLOSURE.md): 2-part steel body, Z-stack | 3, 4, 17, 18 |
| 04 | [Electronics & PCBWay](04-ELECTRONICS-PCBWAY.md): schematic blocks, PCB spec, order sheet | 1, 5, 14, 15 |
| 05 | [Firmware](05-FIRMWARE.md): architecture, power, button, OTA, security | 9, 16 |
| 06 | [LOT API Connector](06-LOT-API-CONNECTOR.md): pairing, sync, Copy → Log, telemetry | 2, 6, 8, 16 |
| 07 | [Companion Software](07-COMPANION-SOFTWARE.md): server module, simulator, provisioning | 10 |
| 08 | [Charger](08-CHARGER.md): Qi receiver plus the LOT Dock wireless puck | 12, 19 |
| 09 | [User Manual](09-USER-MANUAL.md): the end-user manual shipped in the box | 7 |
| — | `pdf/`: PDF versions of every document above | 7 |
| — | `software/`: device simulator + mock LOT API, real-server acceptance test | 10 |
| — | `firmware/`: ESP-IDF skeleton and partition table | 9 |

Rebuild the PDFs with `node docs/hardware/lot-pager/build-pdfs.mjs`. This needs pandoc and the Playwright Chromium.

## One-paragraph architecture

An **ESP32-S3** SoC (Wi-Fi + BLE, camera port, in-package flash/PSRAM) sleeps at about 10 µA.
It wakes on its RTC, the **Copy** button, or a tap on the **BMI270** IMU. When it wakes, it syncs
with `lot-systems.com/api/device/v1` over TLS using a compact CBOR payload. The server sends the
next AI notifications **with display times in advance**, so "Coffee time!" appears on time without
the radio staying on. A **Sharp Memory LCD** shows the text at almost zero power. Pressing the button
writes a `device_copy` event to the user's Log. A **BME688** AI gas/weather sensor and an
**OVM7692** wafer-level camera feed environment data and snapshots back to LOT. Power comes from
a ~85 mAh thin LiPo charged through the glass front by a **BQ51050B** Qi receiver. The
mirror-polished 316L back stays face-up on the dock.
