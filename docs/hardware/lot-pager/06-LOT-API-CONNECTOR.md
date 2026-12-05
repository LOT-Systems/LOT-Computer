---
title: "LOT Pager P1 — LOT API Connector Specification"
subtitle: "Document HW-06 · Rev A · 2026-12-05"
---

# LOT API Connector — Device Protocol v1

This spec is grounded in the current server code: Fastify routes in `src/server/routes/*.ts`, the `Log` model in `src/server/models/log.ts`, and the `LogEvent` type in `src/shared/types/index.ts`.

## 1. Why a new route group

The existing `/api/*` routes are guarded by the session cookie (`src/server/server.ts` → `onRequest` 401 if `!req.user`). A pager has no browser cookie, so P1 adds a **separate route group, `/api/device/v1`**, authenticated by a **Bearer device token**. It must be registered *outside* the cookie guard, next to `publicApiRoutes`.

## 2. Data model (new)

```ts
// src/server/models/device.ts  (to implement in P1)
Device {
  id: UUID (pk)
  userId: UUID → users.id (CASCADE)
  name: string            // "Desk pager"
  tokenHash: string       // sha256(token); the token itself is never stored
  hwRev: string           // "P1-EVT"
  fwVersion: string
  lastSeenAt: Date
  lastTelemetry: JSONB    // compressed summary (see §6)
  settings: JSONB         // { pollMin: 15, quietHours: [22,7], camera: false }
  createdAt, updatedAt
}

DeviceNotification {
  id: UUID
  userId: UUID
  text: string(≤ 96)      // "Coffee time!"
  kind: 'care'|'weather'|'checkin'|'system'|'custom'
  priority: 0|1|2          // 2 = long buzz
  expiresAt: Date
  deliveredAt?: Date
  copiedAt?: Date
  createdAt
}
```

Migration: `migrations/2026xxxx-create-devices.js` (following the existing pattern in `migrations/`).

## 3. Pairing

1. The user opens **Settings → Devices → Pair** on lot-systems.com. The server creates a 6-digit `pairCode` with a 10-minute TTL, kept in memory or Redis.
2. The device is provisioned over BLE (Web Bluetooth from the same Settings page) or by the CLI (HW-07) with Wi-Fi credentials and the pair code.
3. The device calls:

```
POST /api/device/v1/pair
{ "code": "482913", "hw": "P1-EVT", "fw": "0.1.0", "mac": "…" }
→ 200 { "token": "lotd_…(32B base64url)", "deviceId": "…", "pollMin": 15 }
```

The token is stored in the ESP32 NVS encrypted partition (flash encryption on).

## 4. Endpoints

All endpoints except `/pair` require `Authorization: Bearer lotd_…`. All bodies are JSON. Wire fields use short keys to keep payloads small (see §6).

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/device/v1/pair` | Exchange a pair code for a token |
| GET | `/api/device/v1/sync` | Fetch pending notifications and config. Supports `If-None-Match` → `304` |
| POST | `/api/device/v1/ack` | Mark notifications as shown `{i:[ids]}` → `{ok, etag}` (new ETag, so the next idle sync is a 304) |
| POST | `/api/device/v1/copy` | **"Copy" button** → create a Log entry |
| POST | `/api/device/v1/telemetry` | Compressed sensor and battery summary |
| POST | `/api/device/v1/capture` | (opt-in) JPEG moment photo → Log attachment (P2+) |
| DELETE | `/api/device/v1/self` | Device-initiated unpair (factory reset) |

### 4.1 `GET /sync`

```
GET /api/device/v1/sync
If-None-Match: "n7"
→ 304   (nothing new: about 150 B on the wire)
→ 200 ETag: "n8"
{
  "n": [ { "i": "c1f…", "t": "Coffee time!", "k": "care", "p": 1, "x": 1765000000 } ],
  "c": { "poll": 15, "qh": [22, 7], "cam": 0 },
  "ts": 1764990000
}
```

### 4.2 `POST /copy` — the Copy button (brief item 16)

```
POST /api/device/v1/copy
{ "i": "c1f…", "w": { "t": 21.4, "h": 41, "p": 1013, "q": 52 }, "b": 81 }
→ 201 { "logId": "…" }
```

Server behaviour. It reuses the logic of the existing `POST /api/logs`: `getLogContext(user)` and then `Log.create`.

```ts
await fastify.models.Log.create({
  userId: device.userId,
  text: notification.text,                 // "Coffee time!"
  event: 'note',                           // the Log tab already renders 'note'
  metadata: {
    source: 'lot-pager',
    deviceId: device.id,
    notificationId: notification.id,
    weather: body.w,                       // local BME688 reading
  },
  context: await getLogContext(user),
})
await notification.update({ copiedAt: new Date() })
```

No frontend change is needed for the entry to appear. Optional polish: a small "◼ P1" source badge in the Log tab when `metadata.source === 'lot-pager'`.

If `i` is missing (button pressed with no message on screen), the server logs `text: "⟡ Pager mark"`. That gives the user a one-press timestamp, "I was here".

### 4.3 `POST /telemetry`

```
{ "s": 1764990000, "e": 1764993600,          // window start / end
  "t": [19.8, 21.4, 22.1],                   // min, avg, max °C
  "h": [38, 41, 44], "p": [1012, 1013, 1013],
  "q": 52, "qa": 2,                          // BSEC IAQ, accuracy
  "b": 81, "chg": 0, "rssi": -61, "fw": "0.1.0" }
```

Stored in `Device.lastTelemetry`. Optionally fed to the existing weather and memory context, so the AI composer knows the room's real conditions.

## 5. AI notification composer (server, P1)

A new scheduled job in `src/server/scheduled-jobs.ts` runs every 15 minutes for users with a paired device. It:

1. Builds context: local time, weather (`#server/utils/weather`), recent Log entries, device telemetry, quiet hours.
2. Asks `aiEngineManager` (existing) for **at most one line of 40 characters or fewer**, or `NONE`. Prompt rules: kind, short, actionable, no more than 6 messages a day, never during quiet hours.
3. Inserts a `DeviceNotification`.

Rule-based fallbacks, used without AI: "Coffee time!" (first activity after 9:00), "Rain in ~40 min" (weather), "Evening check-in" (the existing emotional check-in time).

## 6. Compression rules (brief item 8)

| Layer | Rule |
|---|---|
| Wire | Short keys; integers in place of floats where possible; `ETag` / `304` for idle polls; TLS session resumption (saves about 4 KB per handshake) |
| Content | Notification text ≤ 96 bytes UTF-8 (screen fits 4 lines × 16 characters at 8×16 px) |
| Telemetry | One **summary per session** (min/avg/max over the wake window), never raw samples |
| Batching | Copy events made offline are queued in RTC memory (max 16) and flushed on the next sync |
| Budget | ≤ 512 B up and ≤ 1 KB down per sync, excluding TLS |

## 7. Security

- Tokens: 256-bit random, stored as sha256 server-side, revocable from Settings.
- Rate limit: 60 requests per hour per device; `/pair` 5 per hour per IP.
- TLS 1.2+ with the server CA pinned in firmware (ISRG Root X1 + a backup).
- Captures are opt-in, and the device shows ● on screen while the camera is active.
