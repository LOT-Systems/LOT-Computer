# LOT-01 — Hardware Computer for lot-systems.com

**Codename:** LOT-01 · **Form:** 40 × 40 × 5 mm, two-part stainless steel · **Run:** 100 units
**Owner:** Vadik, Inventor · COSMO® CIA · **Doc set opened:** 2026-12-15 (Session 01)

LOT-01 is a pocket-sized pager for lot-systems.com. One face is mirror-polished stainless steel.
The other face holds a small always-on silver screen, a camera and one button.
The site sends calm, autonomous notes ("Coffee time!"). The device buzzes once and shows the note.
When you press **Copy**, the note is written to the **Log** tab on lot-systems.com.

```
   POLISHED SIDE                    FACE SIDE
  ┌──────────────┐               ┌──────────────┐
  │              │               │ ┌──────────┐ │
  │   (mirror)   │               │ │ Coffee   │ │
  │              │               │ │ time!    │ │ ◉ camera
  │              │               │ └──────────┘ │
  └──────────────┘               │   [ COPY ]   │
       40 mm                     └──────────────┘
```

## Document set (separate documents, one concern each)

| # | Document | What it decides |
|---|----------|-----------------|
| 00 | [State capsule](00-STATE-CAPSULE.md) | **Read first.** Compressed state, cross-session consolidation, open decisions |
| 01 | [Plan and roadmap](01-PLAN-AND-ROADMAP.md) | Phases, dates, decisions, risks, roadmap analysis |
| 02 | [Bill of materials and buying list](02-BOM-BUYING-LIST.md) | Parts, links, 100-unit quantities, cost |
| 03 | [Electronics and PCB (PCBWay)](03-ELECTRONICS-PCB.md) | Block diagram, pin map, PCBWay order spec |
| 04 | [Firmware](04-FIRMWARE.md) | Wake cycle, power budget, provisioning, OTA |
| 05 | [LOT API connector](05-LOT-API-CONNECTOR.md) | Device ↔ site protocol (live in this repo) |
| 06 | [Mechanical: stainless body](06-MECHANICAL-ENCLOSURE.md) | Two-part 316L body, Z stack-up, 5 mm feasibility |
| 07 | [Wireless charger](07-CHARGER.md) | Why Qi fails through steel; NFC charging dock |
| 08 | [Manufacturing: 100-unit run](08-MANUFACTURING-100.md) | Test jig, QA, certification, logistics |
| 09 | [User manual](09-USER-MANUAL.md) | The manual that ships in the box |
| — | [Session reports](sessions/) | One compressed report after every session |
| — | [PDF manuals](pdf/) | PDFs built from these documents |

## Where things live in the repo

| Path | Contents |
|------|----------|
| `src/server/routes/device-api.ts` | The LOT API connector (server side): `/api/device/v1/*`, `/api/devices/*` |
| `src/client/components/Logs.tsx` | Renders `device_copy` events as `COPY:` blocks in the Log tab |
| `hardware/lot-01/firmware/` | ESP32-S3 firmware (PlatformIO) |
| `hardware/lot-01/tools/lotctl.py` | Host software: pair, provision over USB, simulate a device, push notes |
| `hardware/lot-01/tools/build-pdfs.sh` | Builds `docs/hardware/pdf/*.pdf` from these documents |
| `hardware/lot-01/tests/connector.test.mjs` | Unit checks for the connector (no database) |
| `hardware/lot-01/tools/gen-ca.sh` | Regenerates the firmware's pinned root CAs (`firmware/src/ca.h`) |

## How the 19 brief items map to the documents

| # | Brief item | Where it is answered |
|---|-----------|----------------------|
| 1 | PCBWay | 03 §5 (PCB and assembly order), 06 §6 (CNC stainless), 08 |
| 2 | Pager-like notification from the site | 05 `/pull`; 04 wake cycle; haptic in 03 |
| 3 | Two-part stainless body | 06 |
| 4 | 40 × 40 × 5 mm flat silver square | 06 §3: feasible, with a 4.80 mm stack and 0.20 mm margin |
| 5 | Camera | 03 (HM01B0); 04 §6 (QR pairing, photo to Log) |
| 6 | LOT API connector | 05, plus `device-api.ts` |
| 7 | PDF manuals | `pdf/`, `build-pdfs.sh` |
| 8 | Compress the information in each session | `00-STATE-CAPSULE.md`; 05 §4 (compact payloads); `sessions/` digests |
| 9 | Firmware documents | 04 |
| 10 | Software to connect with firmware | `lotctl.py`, 05 |
| 11 | Separate documents | This index |
| 12 | Charger | 07 |
| 13 | 100-unit run | 08, plus 02 quantities |
| 14 | Weather sensor | BME688 (T / RH / pressure / gas) |
| 15 | AI-grade off-the-shelf sensors | BME688 (BSEC AI), LIS2DUX12 (on-chip ML core), HM01B0 (always-on vision) |
| 16 | Copy button sends to the Log tab | 05 `/copy` → `device_copy` log event |
| 17 | One side polished stainless | 06 (back shell, mirror Ra ≤ 0.05 µm) |
| 18 | Other side: camera, screen, button | 06 (front plate) |
| 19 | Wireless charger | 07 (NFC wireless charging dock) |
