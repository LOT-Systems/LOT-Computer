<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT Hardware: LOT-P1 "LOT Pager"

A 40 × 40 × 5 mm stainless steel pager for LOT-systems.com. One side is polished steel. The other side
has a screen, a camera and a **Copy** button that writes back to the Log tab.

| # | Document | PDF |
|---|---|---|
| 01 | [Product plan + requirements traceability](01-PRODUCT-PLAN.md) | [pdf](pdf/01-PRODUCT-PLAN.pdf) |
| 02 | [Components buying list (BOM) + costs](02-BOM-BUYING-LIST.md) | [pdf](pdf/02-BOM-BUYING-LIST.pdf) |
| 03 | [Mechanical: two-part stainless enclosure](03-MECHANICAL-ENCLOSURE.md) | [pdf](pdf/03-MECHANICAL-ENCLOSURE.pdf) |
| 04 | [Electronics + PCBWay order spec](04-ELECTRONICS-PCBWAY.md) | [pdf](pdf/04-ELECTRONICS-PCBWAY.pdf) |
| 05 | [Firmware document](05-FIRMWARE.md) | [pdf](pdf/05-FIRMWARE.pdf) |
| 06 | [LOT API connector (server ↔ firmware)](06-LOT-API-CONNECTOR.md) | [pdf](pdf/06-LOT-API-CONNECTOR.pdf) |
| 07 | [Manufacturing: 100-unit pilot](07-MANUFACTURING-100-UNITS.md) | [pdf](pdf/07-MANUFACTURING-100-UNITS.pdf) |
| 08 | [Roadmap + risk analysis + decisions](08-ROADMAP-ANALYSIS.md) | [pdf](pdf/08-ROADMAP-ANALYSIS.pdf) |
| 09 | [User manual](09-USER-MANUAL.md) | [pdf](pdf/09-USER-MANUAL.pdf) |
| n/a | [HW-LEDGER: compressed state across sessions](HW-LEDGER.md) | n/a |
| n/a | [Session reports](sessions/) | n/a |

**Code**

- Server connector: `src/server/routes/device-api.ts` (registered at `/api/device`)
- Log tab rendering: `device_copy` → **PAGER:** block in `src/client/components/Logs.tsx`
- Firmware: `hardware/firmware/` (PlatformIO, ESP32-S3)
- PDF builder: `node scripts/hardware/build-manuals.mjs` (needs `pandoc` + Playwright Chromium)
