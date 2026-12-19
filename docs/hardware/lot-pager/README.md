# LOT® Pager — hardware program (HW-01)

A small stainless-steel pager for lot-systems.com. It is a 40 × 40 × 5 mm square.
One face is mirror-polished 316L steel. The other face has a 1.28″ always-on screen, a camera and a single **Copy** button.
The device shows short autonomous messages from the LOT site (e.g. **"Coffee time!"**). Pressing **Copy** sends the message to the user's **Log** tab on lot-systems.com.

```
   FRONT (polished)              BACK (device face)
 ┌────────────────────┐        ┌────────────────────┐
 │                    │        │ ●cam               │
 │                    │        │   ┌────────────┐   │
 │     mirror 316L    │        │   │ Coffee     │   │
 │       (#8)         │        │   │ time!      │   │
 │                    │        │   │ [COPY]→Log │   │
 │                    │        │   └────────────┘   │
 │                    │        │            (COPY)  │
 └────────────────────┘        └────────────────────┘
        40 mm                   5 mm total height
```

## Documents

| # | Document | What's in it | PDF |
|---|----------|--------------|-----|
| 01 | [PLAN](01-PLAN.md) | Product definition, system architecture, requirements traceability | [pdf](pdf/01-PLAN.pdf) |
| 02 | [BOM](02-BOM.md) · [bom.csv](bom.csv) | Component buying list with links, cost roll-up for 100 units | [pdf](pdf/02-BOM.pdf) |
| 03 | [ROADMAP](03-ROADMAP.md) | Phases R0–R6, gates, budget, risk analysis | [pdf](pdf/03-ROADMAP.pdf) |
| 04 | [MECHANICAL](04-MECHANICAL.md) | Two-part 316L body, 5 mm stack-up, finishes | [pdf](pdf/04-MECHANICAL.pdf) |
| 05 | [ELECTRICAL](05-ELECTRICAL.md) | Block diagram, pin map, power budget | [pdf](pdf/05-ELECTRICAL.pdf) |
| 06 | [FIRMWARE](06-FIRMWARE.md) | Firmware architecture, state machine, build/flash/OTA | [pdf](pdf/06-FIRMWARE.pdf) |
| 07 | [LOT API](07-LOT-API.md) | LOT Device API connector: pairing, pager, Copy → Log | [pdf](pdf/07-LOT-API.pdf) |
| 08 | [CHARGER](08-CHARGER.md) | Wireless (Qi) charging and the LOT Dock | [pdf](pdf/08-CHARGER.pdf) |
| 09 | [MANUFACTURING](09-MANUFACTURING-PCBWAY.md) | 100-unit run at PCBWay: files, ordering, test, QC | [pdf](pdf/09-MANUFACTURING-PCBWAY.pdf) |
| 10 | [USER MANUAL](10-USER-MANUAL.md) | End-user manual | [pdf](pdf/10-USER-MANUAL.pdf) |

## Code

| Path | What it is |
|------|------------|
| `src/server/routes/device-api.ts` | LOT Device API, live in the site server (`/api/device/v1/*`, `/api/devices/*`) |
| `src/client/components/Logs.tsx` | Log-tab renderer for `device_copy` entries (`DEVICE:` block) |
| `hardware/lot-pager/firmware/` | PlatformIO firmware for the ESP32-S3 (`pio run`) |
| `hardware/lot-pager/tools/lot_pager_provision.py` | USB provisioning tool for Wi-Fi and the device token |
| `hardware/lot-pager/tools/lot_pager_sim.py` | Device simulator that runs against the real API |
| `scripts/tests/test-device-api.ts` | Unit tests (`npm run test:device-api`) |
| `scripts/build-hardware-pdfs.mjs` | Regenerates `pdf/` from these Markdown files |

## Session compression (req. 8)

Each session ends with a **capsule**: a block of 10 lines or fewer giving the program state, the decisions made and the next actions. It goes at the top of the session report in `docs/LOT-SR-*-HW-*.md`. The next session starts by reading the most recent capsule. It does not re-read the whole history.

Last capsule: see [`docs/LOT-SR-20261219-HW-01.md`](../../LOT-SR-20261219-HW-01.md).
