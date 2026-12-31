# 05 · LOT API connector: device ↔ lot-systems.com

Implementation: `src/server/routes/device-api.ts`. Written in Session 01 but **not committed** (`.gitignore` rule `server/` hid it); rebuilt and committed in Session 02, with the ignore rule fixed (`!src/server/`).
Tests, no database needed: `connector.test.mjs` (7 checks) and, since Session 14, `connector.e2e.test.mjs` (20 checks: the real routes and a simulated device over whole days), both in `hardware/lot-01/tests/`.
Protocol version **v = 1**. Clients: firmware `lot_api.cpp` and host tool `lotctl.py`.

## 1. Auth model

| Caller | Auth | Prefix |
|--------|------|--------|
| Owner (browser or `lotctl`) | Existing lot-systems.com session cookie | `/api/devices` |
| Device (firmware) | `Authorization: Bearer lot1_<48 hex>` | `/api/device/v1` |

- The token is created by `POST /api/devices/pair` and returned **once**.
- Only `sha256(token)` is stored, in `users.metadata.lotDevices[]`. Owners can revoke with `DELETE /api/devices/:id`.
- Each user can pair up to 4 devices.

## 2. Owner endpoints

| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/devices` | — | `[{id,name,createdAt,lastSeenAt,fw,last,queued,update?}]` |
| POST | `/api/devices/pair` | `{name?}` | `{ok,id,token}` |
| DELETE | `/api/devices/:id` | — | `{ok}` |
| POST | `/api/devices/notify` | `{t, ttl?=3600, p?=1}` | `{ok,queued}`. Queues a pager note for all of the user's devices (maximum 16 queued) |

## 3. Device endpoints

| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/device/v1/pull?ai=1&last=<id on screen>` | — | `{v:1, s:<unix>, m?:{id,t,p}, u?:<newer version>, n:<s>}` |
| POST | `/api/device/v1/copy` | `{id?, t, c?, at?}` | `{ok,id}`, or `{ok,dup:true}` for a press that is already logged. Creates a **`device_copy`** Log event, shown in the Log tab as `COPY:` |
| POST | `/api/device/v1/telemetry` | `{t,h,p,iaq,b,fw}` | `{ok}`. Saved on the device record; not logged |
| GET | `/api/device/v1/fw` | — | `{v,size,sha,sig}`, or 204 if no update (§8) |
| GET | `/api/device/v1/fw/bin` | — | The firmware image, or 404 |

### How `/copy` avoids double and misdated entries (Session 15)

- `c` is the id of the press. The site remembers the last 16 per device. The device sends a press until it gets a reply, so the same one can
  arrive twice; it is logged once.
- `at` is the unix time of the press. The Log entry gets that time. It is ignored if it is more than 7 days old or more than 5 minutes ahead.
- A press that arrives more than 30 minutes late is saved without weather and place, because those describe now and not then.
- `401`, `5xx` and no connection: the device keeps the press and tries again. `400`: it drops it.
- Firmware before 0.1.7 sends neither field and works as before.

### How `/pull` picks a note (first match wins)

1. **Queue**: notes the owner pushed with `/notify`. Highest priority first, then oldest. A note leaves the queue when the device
   names it in `last`, so a reply lost on the way does not lose the note.
2. **Sensor rules** (from the latest telemetry):
   - battery ≤ 10 % → "Battery low. Place on charger."
   - IAQ > 150 → "Air is heavy. Open a window."
   - RH < 25 % → "Dry air. Drink water."
   - RH > 75 % → "Humid. Light layers today."
   - pressure down by 3.6 hPa or more in about 3 hours → "Pressure falling. Rain likely."
3. **Circadian rules** (user's local time):
   - 06:30 "Good morning. Water first."
   - 10:00 "**Coffee time!**"
   - 12:30 "Lunch. Step away."
   - 15:00 "Stretch. Breathe."
   - 17:30 "Walk outside?"
   - 21:30 "Wind down. Screens off."
   - A circadian note fires in the 30 minutes after its slot. Sensor notes fire at most once per local day per kind.
     A note that was already sent does not block the ones below it.
4. **AI note** (`?ai=1`): one sentence of at most 32 characters from `aiEngineManager`, cached for 1 hour per user.

**Quiet hours:** from 22:00 to 06:30 local time the site sends no rule or AI notes. Notes from the owner (step 1) still arrive.

The server remembers the last 32 ids it sent to each device, so none is sent twice.
`n` tells the device when to wake next: 60 s while more notes are waiting, otherwise 900 s.

**What Session 14 fixed.** Until then only the *last* id was remembered. In a dry room the dry-air note and the AI note replaced each other
on every poll. Simulated over one day at 15-minute polls, before and after:

| Room | Buzzes a day | At night | "Coffee time!" shown |
|------|--------------|----------|----------------------|
| Normal | 34 → 22 | 9 → 0 | yes → yes |
| Dry (20 % RH) | **96** → 22 | 34 → 0 | **never** → yes |
| At altitude (840 hPa) | **96** → 22 | 34 → 0 | **never** → yes |

The altitude case came from the old rain rule, "pressure below 1000 hPa". That is true every day at more than about 150 m above sea level.

## 4. Compression rules ("compress the information in each session")

- Short JSON keys (`v s m n t h p b`). A typical `/pull` response is about 80 bytes.
- One note per pull. Notes are trimmed to **64 characters** (whitespace collapsed), sized for the 128×128 screen.
- Telemetry values are rounded to 0.1 and range-checked on the server (−40…85 °C, 0…100 %RH, 300…1100 hPa).
- Only the latest telemetry packet is kept, plus at most 9 pressure readings (4 hours) for the rain rule. Storage stays at O(devices).

## 5. Try it without hardware

```bash
export LOT_BASE=https://lot-systems.com          # or your staging URL
export LOT_COOKIE=<session cookie name> LOT_SESSION=<cookie value>
python3 hardware/lot-01/tools/lotctl.py pair --name "LOT-01 #001"
export LOT_TOKEN=lot1_...
python3 hardware/lot-01/tools/lotctl.py notify "Coffee time!"
python3 hardware/lot-01/tools/lotctl.py sim pull          # → {"v":1,"m":{"t":"Coffee time!",...}}
python3 hardware/lot-01/tools/lotctl.py sim copy --text "Coffee time!"   # → appears in Log tab
```

## 6. Server change list (Session 01)

| File | Change |
|------|--------|
| `src/server/routes/device-api.ts` | New: `deviceRoutes`, `deviceOwnerRoutes`, `ruleMessage()` |
| `src/server/server.ts` | Registers `/api/device/v1` and `/api/devices` |
| `src/server/routes/api.ts` | Adds `device_copy` to the Log tab's displayable events |
| `src/client/components/Logs.tsx` | Renders `device_copy` as a `COPY:` block with the device name |
| `.gitignore` | Session 02: `!src/server/` so new server files are tracked |
| `src/client/components/DevicesSettings.tsx`, `Settings.tsx` | Session 03: Settings → Devices block (§7) |

**Known limit:** device state is a read-modify-write of `users.metadata`. Two requests from the same account at the same moment (owner `/notify` while a device `/pull`s) can drop one write. Acceptable for 100 units; a `devices` table (D-06) removes it.

No database migration: device state lives in the `users.metadata` JSONB column.

## 7. Settings → Devices (site, Session 03)

`src/client/components/DevicesSettings.tsx` shows a **Devices** block in Settings, above Public Profile.
It is hidden when `GET /api/devices` fails.

| Action | Call |
|--------|------|
| List devices: name, firmware, last seen, queued notes, battery, °C, %RH, hPa, IAQ | `GET /api/devices` |
| **Pair a device** (optional name) | `POST /api/devices/pair`; the token is shown **once** |
| Send "Coffee time!" to every paired device | `POST /api/devices/notify` |
| Unpair | `DELETE /api/devices/:id` |

After pairing, the page shows the token three ways: as text, as a `lotctl provision` line, and as a
**QR code** that the LOT-01 camera reads (firmware 0.1.8 or later). The QR payload is:

```
LOT1;T:lot1_<48 hex>;                       token only
LOT1;T:lot1_<48 hex>;S:<ssid>;P:<password>;   token + Wi-Fi
```

In S and P, `\`, `;` and `:` are escaped with `\`. The Wi-Fi name and password are typed into the page
and go into the QR code only; **they are never sent to the server.** The same three test vectors
(`hardware/lot-01/tests/vectors/pair_payload.json`) are checked against the browser builder
(`pair_payload.test.mjs`) and the firmware parser (`pair_payload_test.cpp`).

**How the code is drawn matters** (Session 16): `PAIR_QR` in `DevicesSettings.tsx` fixes it to 280 px, black on white, with a 4-module border, whatever
the theme. `qr_camera.test.mjs` reads those values and fails if a change makes the code unreadable for the camera (04 §5f).

## 8. Firmware releases (FW-06, Session 14)

Code: `src/server/routes/device-firmware.ts`. A release is two files in `hardware/lot-01/release/` (or in the folder named by
`LOT_FW_DIR`): `release.json` and `firmware.bin`. The folder does not exist yet, so nothing is offered.

**Once, before the first units are flashed** (decision Q17). On your own computer, not in a session and not on the server:

```bash
python3 hardware/lot-01/tools/fw_release.py keygen --out ~/lot01-release-key.pem
```

Paste the *public* key it prints into `firmware/src/ota_key.h` and commit it. Back up the private key offline. **If it is lost, units
already delivered can never be updated over the air; if it leaks, someone else can sign firmware for them.**

**For every release:**

```bash
# 1. raise LOT_FW_VERSION in platformio.ini, build, test on one unit over USB
python3 hardware/lot-01/tools/fw_release.py sign --bin firmware.bin --version 0.1.8 --key ~/lot01-release-key.pem
# 2. commit hardware/lot-01/release/ and deploy: 5 % of the devices are offered it
python3 hardware/lot-01/tools/fw_release.py pct 100      # 3. when those report the new version, commit and deploy again
```

- The tool refuses an image that does not contain the version it is labelled with. Such a release would install again and again.
- The site refuses a release whose size or hash does not match. It does **not** check the signature: only the device's own key counts, so
  someone who breaks into the site cannot install firmware.
- **Settings → Devices** shows "0.1.8 installs on the dock" while an update is waiting.
- To stop a release, set `pct 0` and deploy. Units that already have it keep it; repair them with a higher version.
