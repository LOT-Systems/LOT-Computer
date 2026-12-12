# LOT·PAGER: hardware connected to lot-systems.com

LOT·PAGER is a 40 × 40 × 5 mm stainless-steel square. The back is mirror-polished steel. The front has glass over a memory LCD, a camera and a **Copy** button. It charges wirelessly over NFC-WLC on the LOT puck.

| Path | What |
|---|---|
| `firmware/` | ESP32-S3 firmware (PlatformIO). Covers wake, inbox, render, Copy and telemetry, then sleep. |
| `tools/lot_pager_bridge.py` | Host software: pair, provision over USB, simulate a pager, notify |
| `tools/build_manuals.py` | Markdown → PDF manuals in `docs/hardware/pdf/` |
| `../../docs/hardware/` | Documents 00–06 and the session reports |
| `../../src/server/routes/device-api.ts` | The `/api/device` connector on the site |

Start with `docs/hardware/LOT-PAGER-00-INDEX.md`.
