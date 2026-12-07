# LOT Pager · SQUARE-01

A 40 × 40 mm two-part stainless-steel pager for **lot-systems.com**. Side A is a polished mirror; side B
has a 1.28" memory LCD, a camera and one **Copy** button. It receives calm, AI-written pages
("Coffee time!") and writes them to your **Log** tab when you press Copy. It charges wirelessly and has
a weather sensor. Planned run: 100 units, built with PCBWay.

| | |
|---|---|
| Plan & requirements trace | [docs/01-PLAN.md](docs/01-PLAN.md) |
| Components buying list (BOM + links + cost) | [docs/02-BOM.md](docs/02-BOM.md) |
| Mechanical (2-part 316L body) | [docs/03-MECHANICAL.md](docs/03-MECHANICAL.md) |
| Electrical (pin map, power, PCB) | [docs/04-ELECTRICAL.md](docs/04-ELECTRICAL.md) |
| Firmware & host software | [docs/05-FIRMWARE.md](docs/05-FIRMWARE.md) |
| LOT API Connector (server, implemented) | [docs/06-LOT-API-CONNECTOR.md](docs/06-LOT-API-CONNECTOR.md) |
| Charger (LOT Puck, Qi) | [docs/07-CHARGER.md](docs/07-CHARGER.md) |
| 100-unit manufacturing (PCBWay) | [docs/08-MANUFACTURING-100.md](docs/08-MANUFACTURING-100.md) |
| Roadmap & risk analysis | [docs/09-ROADMAP.md](docs/09-ROADMAP.md) |
| PDF manuals | [pdf/](pdf/) (rebuild: `python3 tools/build_pdfs.py`) |
| Firmware (ESP32-S3, PlatformIO) | [firmware/](firmware/) |
| Host CLI + device simulator | [tools/lot-pager.mjs](tools/lot-pager.mjs) |

Server side of the connector lives in the main app: `src/server/routes/device-api.ts`,
`src/server/models/device.ts`, `migrations/20261207120000_create-devices.cjs`.

## Session state (compressed — read this first next session)

```
SQ01 · S1 · 2026-12-07 · PHASE 0 DONE
DONE   plan · BOM($24-32k/100u) · mech · elec · fw-skeleton · CLI+sim · API(impl+tested) · Log-tab COPY/PAGE · 5 PDFs
LOCKED ESP32-S3-MINI-1-N4R2 · LS013B7DH03 · BME688 · BMI270 · BQ51050B · MAX17048 · TPS62840 · GC0308 · 316L 2-part
LOCKED charge face-down through glass (steel blocks Qi) · bezel 0.2mm slit · poll 600s · page<=64ch · token sha256
OPEN   5.0mm (Rev A 6.0) · RF through steel · Qi eff through bezel · fw NOT compiled (PlatformIO registry blocked)
OPEN   root CA not pinned · no Settings>Devices UI · no quiet hours · no rate limit on /device-api
NEXT   compile fw · Settings>Devices UI · quiet hours + AI-pages toggle · KiCad Rev A · STEP A/B/C/Puck · order BOM §A
```
