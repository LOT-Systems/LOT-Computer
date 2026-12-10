# LOT Square — Software That Connects to the Firmware

Three pieces of software talk to the device firmware:

| Software | Where | Purpose |
|---|---|---|
| **LOT Device API** | `src/server/routes/device-api.ts` (S2) | Cloud side: inbox, copy, telemetry, pairing (see 06) |
| **lot-square-cli** | `hardware/lot-square/tools/lot_square_cli.py` | Factory and bench tool: flash, write identity, self-test, register serials, simulate a device |
| **Site UI** | `src/client` Settings → Devices, Log tab | User pairing and viewing copies |

## lot-square-cli commands (skeleton provided)
```
python3 lot_square_cli.py flash     --port /dev/ttyACM0 --fw build/lot-square.bin
python3 lot_square_cli.py identity  --port /dev/ttyACM0 --serial LS01-0001 --hw EVT1
python3 lot_square_cli.py selftest  --port /dev/ttyACM0        # reads JSON result over serial
python3 lot_square_cli.py simulate  --base https://staging... --token $TOKEN   # fake device: inbox + copy
```
- `flash` wraps `esptool.py` (pip `esptool`).
- `selftest` sends `SELFTEST\n` over USB-CDC. Firmware answers with one JSON line: `{lcd, haptic, bme688, bhi260, cam, fuel, coil_pg, rssi}`.
- `simulate` lets Session 2 test the server connector before any hardware exists.

## Serial protocol (USB-CDC, factory mode only)
Line-based ASCII commands: `INFO`, `SELFTEST`, `SETID <serial> <hw>`, `WIFI <ssid> <psk>`, `FACTORY_LOCK`. Factory mode is disabled after `FACTORY_LOCK` (eFuse) on PVT units.
