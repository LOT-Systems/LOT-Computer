# LOT Pager · SQUARE-01 — Firmware & Host Software

**Doc:** HW-05 · **Rev:** 0.1 · **Date:** 2026-12-07 · **Firmware:** 0.1.0 (skeleton, not yet compiled)

## 1. Source layout — `hardware/lot-pager/firmware/`

| File | Role |
|---|---|
| `platformio.ini` | Targets `square01` (product) and `devkit` (breadboard, TLS-insecure dev build) |
| `include/pins.h` | Pin map (mirrors `04-ELECTRICAL.md §3`) |
| `include/config.h` | Host, poll timing, page limits |
| `include/root_ca.h` | Pinned root CA for the LOT host — **must be filled at EVT** |
| `src/main.cpp` | Wake → poll → show → Copy/Dismiss → deep sleep state machine |
| `src/lot_api.cpp` | LOT API Connector client (`/device-api/v1`) |
| `src/ui.cpp` | Sharp memory LCD rendering (header, word-wrapped page, toasts) |
| `src/sensors.cpp` | BME688 + MAX17048 |
| `src/provision.cpp` | USB-serial provisioning console |
| `src/camera.cpp` | GC0308 init/deinit (Phase 5, not called yet) |

## 2. State machine

```
           ┌──────── timer (next s) ────────┐
           ▼                                │
 DEEP SLEEP ──button──► SHOW LAST PAGE ──short──► COPY → "Copied to Log" ─┐
     ▲   │                      └──long───► DISMISS ──────────────────────┤
     │   └─timer─► WIFI → [telemetry every 3rd] → GET /inbox → ACK        │
     │                       new page? ─yes─► SHOW + BUZZ ×2 ─(press)─────┤
     └────────────────────────────────────────────────────────────────────┘
```

RTC memory keeps `lastPageId`, `lastPageText`, `pollSeconds` across deep sleep. The server's `next`
field sets the poll period (clamped 60–3600 s).

## 3. Build & flash

```bash
pip install platformio
cd hardware/lot-pager/firmware
pio run -e devkit                 # breadboard build
pio run -e devkit -t upload       # flash over USB
pio device monitor                # 115200 baud
```

> **Status this session:** the PlatformIO package registry was blocked by the build environment's
> network policy, so the firmware has **not been compiled yet**. First compile is the opening task of
> Phase 1. Library versions are pinned in `platformio.ini`, and the pinned platform uses the
> Arduino-ESP32 2.x API (`ledcSetup`/`ledcAttachPin`).

## 4. Provisioning protocol (USB CDC, 115200, line-based)

| Command | Effect | Reply |
|---|---|---|
| `WIFI <ssid>\t<password>` | store Wi-Fi in NVS | `LOT> OK wifi` |
| `TOKEN lotd_<48 hex>` | store device token | `LOT> OK token` / `ERR token` |
| `HOST https://…` | override API host (staging) | `LOT> OK host` |
| `INFO` | print fw, ssid, token set?, host, MAC | `LOT> fw=… ` |
| `CLEAR` | erase NVS (factory reset) | `LOT> OK cleared` |
| `DONE` | leave console | `LOT> OK bye` |

The console opens for 8 s on cold boot and for 60 s when no token is stored.

## 5. Host software — `hardware/lot-pager/tools/lot-pager.mjs`

Zero-dependency Node 18+ CLI.

```bash
export LOT_SESSION=<value of the auth_token cookie from lot-systems.com>
node tools/lot-pager.mjs pair --name "Desk"          # prints lotd_… token ONCE
node tools/lot-pager.mjs provision --port /dev/ttyACM0 --ssid Home --pass '***' --token lotd_…
node tools/lot-pager.mjs page "Coffee time!"         # queue a page from the site side
node tools/lot-pager.mjs devices                     # list paired devices + last telemetry
node tools/lot-pager.mjs simulate --token lotd_…     # virtual SQUARE-01 in the terminal
```

`simulate` renders a 128 × 128 screen in the terminal (c = Copy, d = dismiss, p = poll now). Use it
to test the whole site ↔ device loop with no hardware.

## 6. Security

- Device token: `lotd_` + 48 hex (192-bit). Server stores **SHA-256 only**; shown once at pairing.
- Revoke at any time: `DELETE /api/devices/:id` → the device gets 401 on its next poll.
- TLS: production build pins the root CA (`root_ca.h`) **plus a backup root**, so a CDN certificate
  change can't lock out the fleet. The `devkit` build uses `setInsecure()` and must never ship.
- Flash encryption + secure boot v2: enable at PVT (one-time eFuse burn, irreversible — done on the
  factory jig, documented in the Assembly & Test manual).

## 7. Roadmap items owned by firmware

OTA (HTTPS, dual partition) · ULP-RISC-V VCOM toggling so a page stays on screen in deep sleep ·
Wi-Fi fast reconnect (BSSID + channel cache) · BSEC2 · tap-to-wake · camera features.
