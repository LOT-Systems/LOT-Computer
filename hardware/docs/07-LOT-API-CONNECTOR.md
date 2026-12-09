<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-HW-01 · LOT API Connector (Device API v1)

**Doc:** LOT-HW-07-API · **Rev:** A (2026-12-09) · **Base:** `https://lot-systems.com/api/device/v1`

## 1. Design principles

* **Reuse the Log.** The device writes to the existing `logs` table (`src/server/models/log.ts`) using new `event` values, so the Log tab shows device activity with no UI work: `device_copy`, `device_photo` and `device_env`.
* **Bearer device tokens**, separate from user web sessions. Each token is bound to one user, can be revoked in Settings, and is scoped only to `/api/device/v1/*`.
* **Pull, not push.** The device sleeps; the server only queues messages. No vendor push service is involved.

## 2. Server changes (implementation plan)

| Item | Where | Notes |
|---|---|---|
| `devices` table | `migrations/` + `src/server/models/device.ts` | `id, userId, deviceId (hex), tokenHash, name, fwVersion, lastSeenAt, battery, settings JSONB` |
| `device_inbox` table | same | `id, deviceId, userId, text ≤ 120, kind (autonomous/manual/system), createdAt, deliveredAt, ackAt` |
| Routes | `src/server/routes/device-api.ts`, registered under the `/api/device/v1` prefix | Draft in `hardware/software/server-draft/device-api.ts` (not yet wired into the build) |
| Notification generator | `src/server/scheduled-jobs.ts` | Each hour it picks ≤ 1 candidate per user from the AI context engine (circadian phase, weather, recent logs) and enqueues it only if relevant. Quiet hours run 22:00–07:00 local |
| Log types | `src/shared/types` `LogEvent` | add `'device_copy' \| 'device_photo' \| 'device_env'` |
| Settings UI | Settings → Device | pair code, device list, poll interval, quiet hours, revoke |

## 3. Endpoints

### `POST /pair`
Request `{ "deviceId": "a1b2c3d4e5f60718", "pairCode": "482913", "fw": "0.1.0" }` → `200 { "token": "<opaque>", "pollInterval": 600 }`
The pair code is created in the web UI and expires after 10 minutes. It is limited to 5 attempts per device per hour.

### `GET /inbox?since=<cursor>&wait=<0..25>`
Headers: `Authorization: Bearer <token>`
`200 { "messages": [ { "id": "m_9f2", "text": "Coffee time.", "kind": "autonomous", "at": "2026-12-09T09:41:00Z" } ], "cursor": "m_9f2", "pollInterval": 600, "weather": { "t": 4.5, "summary": "Clear." } }`
With `wait>0` the request is held open until a message arrives (live mode on the charger).

### `POST /events`
`Content-Type: application/cbor+deflate` (the session capsule, see doc 06 §4) or `application/json` for debugging.
`200 { "accepted": 3, "logIds": ["…"] }`
Server mapping:

| Capsule event | Log row |
|---|---|
| `copy` | `event='device_copy'`, `text=<message text>`, `metadata={deviceId, messageId, session}` |
| `photo` | `event='device_photo'`, `text='Photo.'`, `metadata={deviceId, imageUrl, w, h}` |
| `ack` | no Log row; sets `device_inbox.ackAt` |
| env `w` | rolled into an hourly `device_env` Log row, `text='Room 18.2°C · 41% · IAQ 52.'` |

### `POST /upload` (photo)
`Content-Type: image/jpeg`, ≤ 64 KB → `{ "ref": "u_…" }`. Stored with the existing object-storage pattern. The capsule then references it by `ref`.

### `GET /firmware?current=0.1.0` → `204`, or `200 { "version", "url", "sha256", "sig" }`

## 4. The "Copy" signal, end to end

```
user presses COPY ─► fw: capsule.e += {k:"copy", m:"m_9f2"} ─► Wi-Fi up (≈0.6 s)
  ─► POST /events (≈130 B) ─► server: inbox lookup m_9f2 → Log.create(device_copy)
  ─► Log tab (existing polling/sync) shows "Coffee time." with source = device
total ≈ 1.5–3 s from press to Log row
```

## 5. Rate limits and abuse protection

* 60 requests/min per token, 1 photo per 10 s, 500 photos per device per day.
* Any token used from two `deviceId`s → revoke and alert the admin.
* Text from the device is capped at the existing `MAX_LOG_TEXT_LENGTH` (3000).
