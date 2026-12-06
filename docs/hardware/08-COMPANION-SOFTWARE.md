# LOT-01 · 08 · Companion Software (connects to the firmware)

## 1. Components

| Component | Where | Tech | Purpose |
|---|---|---|---|
| **Device page** `lot-systems.com/device` | LOT web client (`src/client`) | React + Web Bluetooth | Pair: enter the claim code, push Wi-Fi credentials over BLE, rename, set DND, revoke, send a test notification |
| **Device API** | LOT server (`src/server/routes/device-api.ts`, planned) | Fastify + Sequelize | Doc 07 |
| **Simulator + mock server** | `hardware/lot-device-sim/` | Python 3 stdlib | Develop and test without hardware; CI contract test |
| **Factory tool** `lot01-station` | test PC | Python + esptool + pyserial | Flash, burn eFuses, run FCT, print serial label, register the serial |
| **OTA publisher** | admin API | Node script | Upload a signed image and set the channel |

## 2. BLE provisioning GATT (firmware `ble_prov`)
- Service `4c4f5401-0000-4c4f-5400-000000000001` ("LOT\x01")
- `…0002` Wi-Fi SSID (write, encrypted link)
- `…0003` Wi-Fi password (write)
- `…0004` Claim code (read)
- `…0005` Status (notify: `idle|connecting|online|claimed|error:<code>`)
- Uses LE Secure Connections pairing. The numeric comparison code is shown on the device LCD.

## 3. Pairing UX
1. Hold Copy for 10 s. The LCD shows `Pair` + a 6-digit code.
2. On a phone or laptop, open lot-systems.com/device → **Add LOT-01** → choose the device in the browser BLE picker → confirm the code.
3. Enter Wi-Fi. The device connects and calls `claim/start`. The page auto-confirms because the user is logged in.
4. The device shows `Hello.` and a `device_paired` entry appears in the Log.

Fallback without Web Bluetooth (iOS Safari): the device starts a SoftAP `LOT-01-XXXX` with a captive page for Wi-Fi. The claim code shown on the LCD is typed on the site.

## 4. Simulator usage
```
python3 hardware/lot-device-sim/lot_device_sim.py serve           # mock LOT server on :8787
python3 hardware/lot-device-sim/lot_device_sim.py device --base http://127.0.0.1:8787
python3 hardware/lot-device-sim/lot_device_sim.py selftest        # end-to-end contract test
```
Point `device --base https://lot-systems.com` at the real server once `/api/device` ships.
