<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 00 · Document Index

A 40 × 40 × 5 mm stainless-steel pager connected to lot-systems.com.

- **Back:** mirror-polished steel.
- **Front:** glass over an always-on screen, a camera and a **Copy** button that writes back to the Log tab.
- **Charging:** wireless, by laying the device face-down on the LOT puck.

| # | Document | PDF |
|---|---|---|
| 01 | [Plan, analysis & roadmap](LOT-PAGER-01-PLAN-AND-ROADMAP.md) | `pdf/LOT-PAGER-01-PLAN-AND-ROADMAP.pdf` |
| 02 | [Components buying list (BOM) with links and cost](LOT-PAGER-02-BOM.md) | `pdf/LOT-PAGER-02-BOM.pdf` |
| 03 | [Mechanical: two-part steel body, stack-up, charger](LOT-PAGER-03-MECHANICAL.md) | `pdf/LOT-PAGER-03-MECHANICAL.pdf` |
| 04 | [LOT API connector](LOT-PAGER-04-API-CONNECTOR.md) | `pdf/LOT-PAGER-04-API-CONNECTOR.pdf` |
| 05 | [Firmware](LOT-PAGER-05-FIRMWARE.md) | `pdf/LOT-PAGER-05-FIRMWARE.pdf` |
| 06 | [Manufacturing: PCBWay and the 100-unit run](LOT-PAGER-06-MANUFACTURING-PCBWAY.md) | `pdf/LOT-PAGER-06-MANUFACTURING-PCBWAY.pdf` |
| 07 | [Wireless charger (LOT Puck)](LOT-PAGER-07-CHARGER.md) | `pdf/LOT-PAGER-07-CHARGER.pdf` |
| 08 | [Sensors, weather and camera](LOT-PAGER-08-SENSORS-CAMERA.md) | `pdf/LOT-PAGER-08-SENSORS-CAMERA.pdf` |
| 09 | [Program ledger (compressed state, **read first**)](LOT-PAGER-09-PROGRAM-LEDGER.md) | `pdf/LOT-PAGER-09-PROGRAM-LEDGER.pdf` |

**Session reports** (a full `.md` report is pushed after each session): `LOT-PAGER-SR-YYYYMMDD.md` in this folder.

**Code:**

- `src/server/routes/device-api.ts`: the `/api/device` connector
- `src/server/utils/pager-pulse.ts`: Pager Pulse, the autonomous notifications
- `hardware/lot-pager/firmware/`: the firmware
- `hardware/lot-pager/tools/lot_pager_bridge.py`: host software that connects the firmware to the API
- `hardware/lot-pager/tools/build_manuals.py`: generates the PDF manuals

**Rebuild the PDFs:** `python3 hardware/lot-pager/tools/build_manuals.py`

**Tests:**

- Firmware layout: `cd hardware/lot-pager/firmware && g++ -std=c++17 -Iinclude test/test_lot_text.cpp -o /tmp/t && /tmp/t`
- Pulse: `npx esbuild src/server/utils/pager-pulse.ts --format=cjs --outfile=/tmp/pp.cjs && node hardware/lot-pager/tools/test_pager_pulse.cjs /tmp/pp.cjs`
