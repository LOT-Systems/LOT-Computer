# 05 · LOT API connector: device ↔ lot-systems.com

Implementation: `src/server/routes/device-api.ts`. Written in Session 01 but **not committed** (`.gitignore` rule `server/` hid it); rebuilt and committed in Session 02, with the ignore rule fixed (`!src/server/`).
Tests: `node hardware/lot-01/tests/connector.test.mjs` (7 checks, no database needed).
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
| GET | `/api/devices` | — | `[{id,name,createdAt,lastSeenAt,fw,last}]` |
| POST | `/api/devices/pair` | `{name?}` | `{ok,id,token}` |
| DELETE | `/api/devices/:id` | — | `{ok}` |
| POST | `/api/devices/notify` | `{t, ttl?=3600, p?=1}` | `{ok,queued}`. Queues a pager note for all of the user's devices (maximum 16 queued) |

## 3. Device endpoints

| Method | Path | Body | Returns |
|--------|------|------|---------|
| GET | `/api/device/v1/pull[?ai=1]` | — | `{v:1, s:<unix>, m?:{id,t,p}, n:<s>}` |
| POST | `/api/device/v1/copy` | `{id?, t}` | `{ok,id}`. Creates a **`device_copy`** Log event, shown in the Log tab as `COPY:` |
| POST | `/api/device/v1/telemetry` | `{t,h,p,iaq,b,fw}` | `{ok}`. Saved on the device record; not logged |

### How `/pull` picks a note (first match wins)

1. **Queue**: notes the owner pushed with `/notify`. Highest priority first, then oldest.
2. **Sensor rules** (from the latest telemetry):
   - battery ≤ 10 % → "Battery low. Place on charger."
   - IAQ > 150 → "Air is heavy. Open a window."
   - RH < 25 % → "Dry air. Drink water."
   - RH > 75 % → "Humid. Light layers today."
   - pressure < 1000 hPa → "Pressure falling. Rain likely."
3. **Circadian rules** (user's local time):
   - 06:30 "Good morning. Water first."
   - 10:00 "**Coffee time!**"
   - 12:30 "Lunch. Step away."
   - 15:00 "Stretch. Breathe."
   - 17:30 "Walk outside?"
   - 21:30 "Wind down. Screens off."
   - A circadian note fires in the 30 minutes after its slot. Sensor notes fire at most once per local day per kind.
4. **AI note** (`?ai=1`): one sentence of at most 32 characters from `aiEngineManager`, cached for 1 hour per user.

A rule note's id is stable within one local hour, so the device never buzzes twice for the same note.
`n` tells the device when to wake next: 60 s while notes are queued, otherwise 900 s.

## 4. Compression rules ("compress the information in each session")

- Short JSON keys (`v s m n t h p b`). A typical `/pull` response is about 80 bytes.
- One note per pull. Notes are trimmed to **64 characters** (whitespace collapsed), sized for the 128×128 screen.
- Telemetry values are rounded to 0.1 and range-checked on the server (−40…85 °C, 0…100 %RH, 300…1100 hPa).
- No telemetry history is stored. Only the latest packet is kept, so storage stays at O(devices).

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
**QR code** that the LOT-01 camera reads (firmware 0.3). The QR payload is:

```
LOT1;T:lot1_<48 hex>;                       token only
LOT1;T:lot1_<48 hex>;S:<ssid>;P:<password>;   token + Wi-Fi
```

In S and P, `\`, `;` and `:` are escaped with `\`. The Wi-Fi name and password are typed into the page
and go into the QR code only; **they are never sent to the server.** The same three test vectors
(`hardware/lot-01/tests/vectors/pair_payload.json`) are checked against the browser builder
(`pair_payload.test.mjs`) and the firmware parser (`pair_payload_test.cpp`).
