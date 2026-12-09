<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · "Square": hardware computer for lot-systems.com

A 40 × 40 × 5 mm stainless-steel pager for LOT. The site writes notifications for you on its own ("Coffee time."). One **COPY** key sends what is on the screen back to your Log tab.

Inventor: Vadik · COSMO® CIA · Started 2026-12-09

## Documents (each one is also a PDF in `manuals/`)

| # | Document | Purpose |
|---|---|---|
| 01 | [Plan](docs/01-PLAN.md) | Requirements trace (all 19), architecture, feasibility flags, decision gates |
| 02 | [BOM / buying list](docs/02-BOM.md) | Parts, links, costs for the 100-unit run |
| 03 | [Roadmap and analysis](docs/03-ROADMAP.md) | 22-week plan, critical path, risks |
| 04 | [Mechanical](docs/04-MECHANICAL.md) | Two-part 316L body, stack-up, mirror side |
| 05 | [Electrical](docs/05-ELECTRICAL.md) | Block diagram, pin map, power budget, PCB rules |
| 06 | [Firmware](docs/06-FIRMWARE.md) | ESP-IDF architecture, state machine, session compression |
| 07 | [LOT API connector](docs/07-LOT-API-CONNECTOR.md) | `/api/device/v1` and COPY → Log mapping |
| 08 | [Manufacturing (PCBWay)](docs/08-MANUFACTURING-PCBWAY.md) | EVT/DVT/PVT, assembly, test, shipping |
| 09 | [User manual](docs/09-USER-MANUAL.md) | Quick start for owners |

## Code

| Path | What | Status |
|---|---|---|
| `firmware/` | ESP-IDF project (ESP32-S3) | Skeleton. The capsule encoder is host-tested |
| `software/lot-bridge/` | Node CLI: simulator, pair, inbox, capsule decode (no dependencies) | 6/6 tests pass |
| `software/server-draft/device-api.ts` | Fastify routes for `/api/device/v1` | Draft, not wired into the build |
| `scripts/test-firmware-host.sh` | C encoder ⇄ Node decoder cross-check | Passes |
| `scripts/build-pdfs.sh` | Markdown → PDF manuals | — |

## Session reports

`reports/LOT-HW-SR-YYYYMMDD-NN.md`. Each report ends with a compressed **state capsule**, so the next session can resume without re-reading everything.
