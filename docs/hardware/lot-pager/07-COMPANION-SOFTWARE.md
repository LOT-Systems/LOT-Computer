---
title: "LOT Pager P1 — Companion Software"
subtitle: "Document HW-07 · Rev A · 2026-12-05"
---

# LOT Pager P1 — Software that Connects to the Firmware

Three pieces connect people and the site to the firmware:

| Piece | Where | Status |
|---|---|---|
| **lot-device-sim** | `docs/hardware/lot-pager/tools/lot-device-sim.mjs` | **Rev A, working** (Node 18+, no dependencies) |
| **Web provisioning** | lot-systems.com → Settings → Devices (Web Bluetooth) | P1 to-do |
| **Factory flasher** | `esptool` + jig script (HW-09) | P5 to-do |

## 1. lot-device-sim

A software twin of the pager. It speaks exactly the HW-06 protocol, so the server can be built and tested before the hardware exists. The firmware team also uses it as the reference client.

```bash
# 1. Self-test with the built-in mock server (no network, no account)
node lot-device-sim.mjs --mock-server

# 2. Pair against a real server
node lot-device-sim.mjs pair  --base https://lot-systems.com --code 482913
# 3. Poll like the device does (prints the 4×16 screen in the terminal)
node lot-device-sim.mjs sync  --base https://lot-systems.com
# 4. Press "Copy"
node lot-device-sim.mjs copy  --base https://lot-systems.com
```

The token is saved to `~/.lot-device-sim.json`. `--mock-server` starts a local HTTP server that implements `/pair`, `/sync` (with ETag/304), `/ack`, `/copy` and `/telemetry`. It then runs the full loop and exits 0 on success. The P1 server work in `src/server/routes/device-api.ts` should pass the same script against `http://localhost`.

## 2. Web provisioning (spec)

The Settings page connects to the BLE service `LOT-P1` and its characteristics:

| UUID suffix | Characteristic | Access |
|---|---|---|
| …0001 | Wi-Fi SSID | write |
| …0002 | Wi-Fi password | write (encrypted with BLE LE Secure Connections) |
| …0003 | Pair code | write |
| …0004 | Status (`idle`/`wifi_ok`/`paired`/`error:<n>`) | notify |

Flow: the user clicks Pair → the server issues a code → the browser writes SSID, password and code over BLE → the device calls `/pair` → status `paired` → Settings lists the device.

## 3. Host serial console (dev)

Firmware exposes a line protocol on USB-CDC at 115200 for bench work: `wifi <ssid> <pass>`, `pair <code> [base]`, `sync`, `copy`, `buzz <n>`, `sense`, `info`, `reset`. The simulator's sub-commands mirror these names on purpose.
