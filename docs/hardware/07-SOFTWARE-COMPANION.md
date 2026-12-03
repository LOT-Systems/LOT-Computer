# 07 — Software That Connects to the Firmware

Document LOT-HW-07 · v0.1 · 2026-12-03

There are three pieces of software. All of them live in this repo.

## 1. Site: Settings › Devices (in `src/client`)

- **Pair a Tile.** The page shows a 6-digit code (10-min TTL) and a QR code for provisioning.
- Device list with name, battery %, last seen, firmware version, and Revoke.
- **Send to Tile.** A text field (≤ 64 chars) that pushes a manual pager message.
- Toggles: autonomous messages on/off, quiet hours, max per day.
- Design follows LOT-STYLE-GUIDE: `Block` component, opacity hierarchy, "Done." style copy.

## 2. Server: device connector (`src/server/routes/device-api.ts`)

As specified in 06. Plus a scheduled job in `src/server/scheduled-jobs.ts` that generates
autonomous messages.

## 3. Provisioning page (Web Bluetooth / SoftAP)

- `https://lot-systems.com/tile/setup` is a static page. Chrome on desktop or Android talks
  to the Tile over **Web Bluetooth** using ESP-IDF's `wifi_provisioning` protocol (protocomm).
  It sends the Wi-Fi SSID, password and pairing code in one step.
- iOS fallback: the user joins the `LOT-Tile-XXXX` SoftAP and the page posts the same payload
  to `192.168.4.1`.
- Factory tooling: `scripts/tile-factory.mjs` (session P6) flashes over the pogo pads with
  `esptool`, writes the serial number and runs a sensor self-test. It prints a QA label.

## 4. Simulator

`docs/hardware/firmware/sim/tile_sim.mjs` lets server work go ahead before boards exist.
