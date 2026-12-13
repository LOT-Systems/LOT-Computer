<!--
  LOT SYSTEMS CORPORATION · Made in the USA · brand.lot-systems.com
-->

# LOT·PAGER — 04 · LOT API Connector

**Doc:** LOT-PAGER-04 · **Rev:** 0.1 (2026-12-12) · **Code:** `src/server/routes/device-api.ts`, mounted at `/api/device`

## 1. Auth model

| Caller | Credential | Used for |
|---|---|---|
| A logged-in user on lot-systems.com | Existing `auth_token` session cookie | Pair, list or revoke devices; push a notification |
| The pager | `Authorization: Bearer <device JWT>` | Inbox, copy, telemetry |

- The device JWT payload is `{ sub: userId, did: deviceId, typ: "lot-device" }`. It is signed with the server's existing JWT secret and expires after 365 days.
- **Revocation is immediate.** Every device request checks that `did` is still in `user.metadata.devices`.
- A device JWT **cannot** act as a site session. The cookie hook requires a matching `Session` row, and a device token never has one.
- **No migration is needed.** The device registry lives in `user.metadata.devices`, which is JSONB. Each user can have at most 4 devices.

## 2. Endpoints

### Site (cookie)

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/device/pair` | `{ name? }` | `{ deviceId, name, token, pollSeconds }`. The token is shown once. |
| GET | `/api/device/devices` | — | `[{ id, name, createdAt, lastSeenAt, fw, telemetry }]` |
| DELETE | `/api/device/devices/:id` | — | `{ ok }` |
| POST | `/api/device/notify` | `{ text }` | `{ id, text }`. Creates a `device_notify` Log entry, compressed to 48 chars. |
| PUT | `/api/device/pulse` | `{ enabled }` | `{ enabled }`. Turns Pager Pulse on or off; it is on by default. |

### Device (bearer)

| Method | Path | Body / Query | Returns |
|---|---|---|---|
| GET | `/api/device/inbox` | `?since=ISO` (default: last 24 h) | `{ now, pollSeconds, items: [{ id, event, text≤48, at }] }`, newest first, at most 8 |
| POST | `/api/device/copy` | `{ text, notificationId? }` | `{ id }`, or `{ id, deduped: true }` when the same device sent the same text within 60 s (a double press). Creates a `device_copy` Log entry. |
| POST | `/api/device/telemetry` | `{ tempC, humidity, pressureHpa, gasKOhm, iaq, batteryPct, rssi, fw }` | `{ ok, pollSeconds }`. Stores the latest values on the device record only. |

## 3. Log tab integration (requirement 16)

`device_notify` and `device_copy` are added to `displayableEvents` in `GET /api/logs`. `src/client/components/Logs.tsx` renders them like this:

```
PAGER:                       COPY:
Coffee time!                 Coffee time!
                             FROM LOT·PAGER
```

## 4. Session compression (requirement 8)

- `compressForDevice(text, 48)`:
  1. strips Markdown,
  2. collapses whitespace,
  3. cuts at a word boundary, but only when the boundary falls in the last 40 % of the limit,
  4. adds `…`.
- The inbox sends only `id`, `event`, `text` and `at`. A typical response is about 300 B. That is about 0.3 KB per 5-minute session, roughly 86 KB a day.
- Telemetry replaces the previous values and is never appended. The Log is never flooded by sensor data.
- On the device, the full session state lives in RTC RAM: last id, last text, `since` cursor and poll interval (about 120 B).

**Inbox event sources:** in P0 the inbox reads only `device_notify` and `badge_unlock`. Long-form events (`assembly_directive`, `lot_ai_story`, coherence pulses) need an AI one-liner first. That is Phase 2, "Pager Pulse".

## 5. Example session

```http
GET /api/device/inbox?since=2026-12-12T08:00:00.000Z
Authorization: Bearer eyJ…

200 {"now":"2026-12-12T09:05:00.000Z","pollSeconds":300,
     "items":[{"id":"6f…","event":"device_notify","text":"Coffee time!","at":"2026-12-12T09:01:12.000Z"}]}

POST /api/device/copy
{"text":"Coffee time!","notificationId":"6f…"}
200 {"id":"a1…"}
```

## 6. Pager Pulse: autonomous notifications (added in S2)

`src/server/utils/pager-pulse.ts` is a pure function. `/inbox` calls it on each device poll, so it needs no new cron job and does no work for users without a device.

| Local time (user `timeZone`) | Line |
|---|---|
| 07–10 | `Coffee time!` |
| 12–14 | `Water. Stand up. Look far.` |
| 15–17 | `Walk ten minutes. Find light.` |
| 21–23 | `Screens down. Log one line.` |
| 07–23, sensor gas < 20 kΩ | `Air is heavy. Open a window.` (at most once per 4-hour block) |
| 07–23, sensor RH < 30 % | `Dry air. Drink water.` (at most once per 4-hour block) |

- Each line fires once per slot per day. The sent keys live in `user.metadata.pagerPulse.keys`, pruned to today and yesterday.
- Each line is written as a `device_notify` Log entry with `metadata.source = 'pager_pulse'`, so it appears in the Log tab and on the pager at the same moment.
- The night is silent (23–07).
- AI phrasing (an LLM rewrite of the line from QIE and circadian context) is a later layer. The deterministic table is the fallback and costs nothing per call.

**Rate limit:** every bearer route takes from a per-device token bucket of 20 requests per 5 minutes. When the bucket is empty the route returns `429` with `Retry-After: 60`. A healthy pager makes at most 3 calls per wake.

## 7. Bridge software (requirement 10): `hardware/lot-pager/tools/lot_pager_bridge.py`

```bash
export LOT_SESSION_COOKIE=…      # from your browser while logged in
python3 lot_pager_bridge.py pair --name "Desk"          # → token
export LOT_DEVICE_TOKEN=… LOT_WIFI_PASS=…
python3 lot_pager_bridge.py provision --port /dev/ttyACM0 --ssid "Studio"
python3 lot_pager_bridge.py notify "Coffee time!"
python3 lot_pager_bridge.py simulate --cycles 3 --interval 20 --copy   # virtual pager, no hardware
```

Secrets are read only from environment variables, so they never end up in shell history.

## 8. Hardening backlog (before DVT)

- ~~Rate limit per device~~: done in S2 (20 requests per 5 minutes, token bucket, in-memory). A multi-process deploy would need Redis.
- ~~Copy de-duplication~~: done in S2 (same device, same text, within 60 s)
- Rate limit for `/pair` per user (cookie routes)
- A Settings → Devices UI, replacing cookie-copy pairing with a 6-digit code typed on the site
- Rotate the device token on OTA update
