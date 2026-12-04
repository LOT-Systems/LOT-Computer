# LOT Pager · LOT API Connector

**Document:** HW-06 · Rev A · 2026-12-04
**Server:** this repo, Fastify (`src/server`). The new routes go under `/api/device`.

## 1. Fit with the existing system (checked in code this session)

| Existing piece | File | How the device uses it |
|---|---|---|
| `logs` table: `event`, `text`, `metadata`, `context` JSONB | `src/server/models/log.ts` | A Copy press creates `event: 'device_copy'`. Telemetry creates `weather_update` |
| Log tab feed filter `displayableEvents` | `src/server/routes/api.ts` (`GET /api/logs`, ~L1082) | **Add `'device_copy'` and `'device_capture'`** so they appear in the Log tab. `weather_update` is already listed |
| Weather fetch per user city | `src/server/routes/api.ts` `GET /api/weather` | The device sends *local* readings, and the server can blend them with forecast data |
| Route mounting | `src/server/server.ts` (`/api`, `/api/public`) | Mount `deviceRoutes` at `/api/device` **outside** the cookie session guard, with its own bearer-token guard |
| `LogEvent` type | `src/shared/types/index.ts` | Add `'device_copy' \| 'device_capture' \| 'device_notification'` |

## 2. Auth: device pairing (OAuth device-code style)

1. On the paired phone or desktop, signed in, the user opens **Settings → Devices → Pair** and gets an 8-char code.
2. `lot-pager-cli` (or Web-BLE on that page) sends the code plus Wi-Fi credentials to the device over BLE.
3. The device calls `POST /api/device/pair {code, serial, fw}` and receives `{deviceToken}`.
4. The server stores only `sha256(deviceToken)` in a new `devices` table:
   `id, userId, serial, name, tokenHash, fwVersion, lastSeenAt, battery, revokedAt`.
5. All later calls send `Authorization: Bearer <deviceToken>`. Revoking a device in Settings sets `revokedAt`.

## 3. Endpoints

| Method | Path | Body / query | Response |
|---|---|---|---|
| POST | `/api/device/pair` | `{code, serial, fw}` | `{deviceToken, userTz}` |
| GET | `/api/device/notifications` | `?since=<cursor>` | `{cursor, items:[{id, text≤64, priority, ttl}]}` (at most 3) |
| POST | `/api/device/log` | `{event:'device_copy', notificationId, text}` | `201 {logId}` |
| POST | `/api/device/telemetry` | `application/x-lot-cbor-hs` body (HW-05 §6) | `204` |
| POST | `/api/device/capture` | `image/jpeg` ≤ 64 KB, `?notificationId=` | `201 {logId}` creates a `device_capture` log |
| GET | `/api/device/ota` | `?fw=` | `{url, sha256, sig}` or `204` |

Rate limits: 1 request every 30 s on average per device, with a burst of 10. Bodies are limited to 64 KB.

## 4. Where notifications come from

The site already runs proactive AI: the self-care engine, the Quantum Intent Engine directives and scheduled jobs. A new table, `device_notifications` (`id, userId, text, source, priority, createdAt, deliveredAt, copiedAt`), is filled by:

- a small `queueDeviceNotification(userId, text, source)` helper called from existing engines, starting with the circadian and self-care nudges ("Coffee time!", "Stretch.", "Water.");
- an LLM step that **compresses** any long engine output to ≤ 64 chars in LOT tone (no emoji, end with a period or "!").

Delivery is pull-only for P1 (fetched every 5 min). Push would need an always-on socket, which the battery budget does not allow.

## 5. Copy → Log tab: the exact flow

```
[BTN short] → firmware takes the notification on screen (id, text)
            → POST /api/device/log {event:'device_copy', notificationId, text}
server      → Log.create({ userId, event:'device_copy', text,
                            metadata:{ source:'lot-pager', serial, notificationId },
                            context:{ battery, rssi, env:lastEnv } })
            → device_notifications.copiedAt = now()
Log tab     → GET /api/logs now includes 'device_copy' → entry appears in the user's Log.
```

## 6. Implementation checklist (next session)

- [ ] Migration: `devices` and `device_notifications` tables
- [ ] `src/server/routes/device-api.ts` with a bearer guard
- [ ] Register in `server.ts` at prefix `/api/device`
- [ ] Add the events to `displayableEvents` and `LogEvent`
- [ ] CBOR + heatshrink decoder (`cbor-x` + a small heatshrink port in TS)
- [ ] Settings → Devices UI (pair code, list, revoke)
- [ ] `queueDeviceNotification` hook in one engine as a pilot
- [ ] A device simulator script, so the API can be tested before hardware exists
