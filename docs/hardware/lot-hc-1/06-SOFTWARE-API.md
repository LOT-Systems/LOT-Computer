---
title: "LOT HC-1 — Software & LOT API Connector"
subtitle: "LOT Hardware Computer · Doc 06 of 09"
date: "2026-12-14 · Rev A (Session 1)"
---

# 06 · SOFTWARE & LOT API CONNECTOR

```
DOCUMENT   HC1-06 / API           REV   A
SERVER     lot-systems.com (Fastify + Sequelize, this repo)
MOUNT      /api/device/*  (new route group — to be built in session S2)
SIM        docs/hardware/lot-hc-1/software/device-sim.mjs
```

## 01 · What exists today in the repo (audited 2026-12-14)

| Piece | File | Reuse |
|-------|------|-------|
| Route registration | `src/server/routes/index.ts` | add `deviceRoutes` with prefix `/api/device` |
| Session-cookie auth (`req.user`) | `src/server/server.ts` (onRequest hooks) | device routes need **bearer-token auth** instead (no cookies on firmware) |
| Log model (`event`, `text`, `metadata`, `context`) | `src/server/models/log.ts` | COPY writes a `Log` row |
| Log tab feed | `GET /api/logs` in `src/server/routes/api.ts` (`displayableEvents` allow-list) | add `'device_copy'` to the allow-list so it shows in Log |
| `LogEvent` type | `src/shared/types/index.ts` | add `'device_copy' \| 'device_telemetry'` |
| Weather | `GET /api/weather`, `src/server/utils/weather` | server-side weather + device room climate side by side |
| AI engines | `src/server/utils/ai-engines.ts` (`aiEngineManager`) | compose short pager text |
| Memory answers (e.g. "go-to morning beverage: Coffee") | `src/server/utils/memory/*` | personalise ("Coffee time!") |
| Circadian phase | `getCircadianPhase` (client) | port to server for timing |

There is **no** notification/push system yet. S2 adds a small composer.

## 02 · New data model (S2)

```
devices
  id            uuid pk
  user_id       uuid fk users  (cascade)
  name          text            default 'HC-1'
  token_hash    text            sha256 of bearer token (token shown once)
  pair_code     text null       6 digits, 10-minute TTL
  fw_version    text
  last_seen_at  timestamptz
  settings      jsonb           { pollSeconds, quietHours, cameraUpload:false }
  created_at / updated_at

device_notifications
  id            uuid pk
  user_id       uuid fk
  text          text            full text (site)
  text_short    varchar(52)     pager text (device)
  kind          text            'ritual' | 'self_care' | 'weather' | 'system'
  priority      smallint        0 silent · 1 buzz · 2 buzz twice
  deliver_after timestamptz
  delivered_at  timestamptz null
  copied_at     timestamptz null
```

## 03 · Endpoints

All device calls: `Authorization: Bearer <device_token>`, JSON, gzip.

### `POST /api/device/pair-code` (site session auth)
Returns `{ code: "482913", expiresAt }` for *Settings → Device*.

### `POST /api/device/pair`
Body `{ code, hw: "HC-1", fw: "0.1.0", mac }` → `{ deviceId, token }`
(token returned once; stored hashed).

### `GET /api/device/notifications?since=<cursor>`
Optional telemetry headers `X-LOT-T`, `X-LOT-RH`, `X-LOT-P`, `X-LOT-IAQ`, `X-LOT-BAT`.
```json
{
  "cursor": "2026-12-14T13:00:00Z",
  "next_poll_s": 900,
  "messages": [
    { "id": "n_8f2c", "t": "Coffee time!", "k": "ritual", "p": 1, "at": "2026-12-14T08:05:00Z" }
  ]
}
```
Keys are short on purpose (payload budget ≤ 512 B, Doc 05 §08).

### `POST /api/device/copy`  ← the COPY button
```json
{ "nid": "n_8f2c", "t": "Coffee time!", "pressedAt": "2026-12-14T08:06:12Z",
  "env": { "t": 21.4, "rh": 41, "p": 1013.2, "iaq": 62 },
  "tag": "desk" }
```
Server effect:
```ts
await models.Log.create({
  userId: device.userId,
  event: 'device_copy',
  text: body.t,
  metadata: { source: 'hc-1', deviceId: device.id, nid: body.nid, env: body.env, tag: body.tag },
  context: { pressedAt: body.pressedAt },
})
```
→ appears in the **Log** tab on lot-systems.com. Response `{ ok: true, logId }`.
Idempotent on `(deviceId, nid, pressedAt)` so queued retries never duplicate.

### `POST /api/device/telemetry` (only when not piggy-backed)
Stores latest room climate on `devices.settings.lastEnv`; writes a
`device_telemetry` Log row at most once per hour (not shown in Log by default).

### `GET /api/device/firmware`
`{ version, url, sha256, sig }` for OTA.

## 04 · Notification composer (S2) — "AI-powered pager"

Runs in the existing scheduled-jobs loop (`src/server/scheduled-jobs.ts`):

1. **Rituals** from Memory answers × time of day
   (beverage = Coffee + morning phase → "Coffee time!").
2. **Self-care** prompts already produced by the site.
3. **Weather deltas** (rain in 1 h, big temperature drop).
4. **Room deltas** from the device itself (IAQ poor → "Open a window.").
5. AI engine rewrites to ≤ 52 chars in LOT voice (periods, no emoji);
   deterministic fallback template when AI is unavailable.
Rate limit: ≤ 8 buzzing messages/day, quiet hours respected.

## 05 · Site UI (S2/S5)

- *Settings → Device*: pair code, device list, battery, last seen,
  camera-upload toggle, quiet hours, revoke.
- *Log*: `device_copy` rows render like notes with a small `HC-1` source
  label and the room climate line ("21.4 °C · 41 % · IAQ 62").

## 06 · Device simulator

`software/device-sim.mjs` (Node ≥ 18, no deps) exercises the whole contract
against any base URL:

```
node device-sim.mjs pair   --base https://lot-systems.com --code 482913
node device-sim.mjs poll   --base ... --token $TOKEN
node device-sim.mjs copy   --base ... --token $TOKEN --nid n_8f2c --text "Coffee time!"
node device-sim.mjs mock   # runs an in-process mock server + full cycle, offline
```
Session 1 verified: `mock` mode passes end-to-end.
