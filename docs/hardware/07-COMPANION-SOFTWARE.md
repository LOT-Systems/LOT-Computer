# LOT Pager · Companion Software

**Document:** HW-07 · Rev A · 2026-12-04

Three pieces of software connect to the firmware.

## 1. `lot-pager-cli` (Node 20, planned in `hardware/tools/cli/`)

| Command | What it does |
|---|---|
| `lot-pager scan` | Lists nearby `LOT-XXXX` BLE devices (uses `@abandonware/noble`) |
| `lot-pager pair --code ABCD1234 --ssid ... --psk ...` | Writes Wi-Fi credentials and the pair code over BLE GATT. The device finishes pairing with the server |
| `lot-pager flash firmware.bin` | Flashes over USB pads (wraps `esptool.py`) |
| `lot-pager monitor` | Serial log viewer |
| `lot-pager simulate --token ...` | Software device that polls notifications, sends fake telemetry and presses Copy. Used to test the server before hardware exists |
| `lot-pager fct` | Runs the factory test (HW-05 §7) and writes the result CSV |

## 2. Web pairing (on lot-systems.com)

**Settings → Devices** uses Web Bluetooth (Chrome and Edge on desktop and Android) to do the same job as `pair` without installing anything. On iOS, where Web Bluetooth is not available, users fall back to the CLI or to a QR code plus SoftAP captive portal.

## 3. BLE GATT profile (pairing only)

| Characteristic | UUID (draft) | Access |
|---|---|---|
| Wi-Fi SSID | `4c4f5401-…` | write |
| Wi-Fi PSK | `4c4f5402-…` | write, encrypted link (LESC) |
| Pair code | `4c4f5403-…` | write |
| Status | `4c4f5404-…` | notify: `idle / wifi_ok / paired / error:<code>` |
| Serial / FW | `4c4f5405-…` | read |

BLE turns off after pairing to save power. Hold the button for 10 s to start pairing again.
