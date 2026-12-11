<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-P1: LOT API Connector (Server ↔ Firmware)

| Field | Value |
|---|---|
| Document | HW-06 · Device API v1 |
| Revision | A · 2026-12-11 |
| Code | `src/server/routes/device-api.ts`, registered at `/api/device` in `src/server/server.ts` |
| Log tab | `device_copy` added to displayable events (`src/server/routes/api.ts`), rendered as a **PAGER:** block (`src/client/components/Logs.tsx`) |
| Status | **Implemented and tested** with Fastify `inject` (pair, poll, push, copy, telemetry, unpair, bad token) |

## 1. Authentication

- **Token format:** `lotd_<userId>_<48 hex secret>`.
- **Storage:** only the SHA-256 of the secret is stored, in `users.metadata.devices[]`
  (`{id, name, secretHash, createdAt, lastSeenAt, fw}`). No database migration is needed.
- The comparison uses `crypto.timingSafeEqual`. Up to 4 devices per user.
- **Revocation:** `POST /api/device/unpair` removes the entry, and the token returns `401` at once.

## 2. Endpoints

### Web side (signed-in user, cookie session)

| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/api/device/pair` | `{ "name": "Desk" }` | `{ "deviceId", "token" }`. The token is shown once |
| POST | `/api/device/unpair` | `{ "deviceId" }` | `{ "ok": true }` |
| POST | `/api/device/push` | `{ "text": "Coffee time!" }` | `{ "ok": true, "id" }`. Queued (max 8, ≤ 48 chars) |

### Device side (`Authorization: Bearer lotd_…`)

| Method | Path | Body / query | Response |
|---|---|---|---|
| GET | `/api/device/v1/pager?since=<unix>` | n/a | `{ "m": [{ "id", "t", "k": "auto"/"push", "ts" }], "n": 900, "now" }` |
| POST | `/api/device/v1/copy` | `{ "id", "t", "img"? }` | `{ "ok": 1 }`. Creates a Log `device_copy` entry: *"Copied from LOT Pager: Coffee time!"* |
| POST | `/api/device/v1/telemetry` | `{ "tc", "rh", "hpa", "iaq", "bat", "fw" }` | `{ "ok": 1 }`. Stored as `users.metadata.deviceTelemetry` |

## 3. Where the messages come from

1. **Push queue** (`users.metadata.pagerQueue`): anything the site's AI engines (Memory Engine, QIE,
   self-care jobs) or the user want to say. Wiring the scheduled jobs in `src/server/scheduled-jobs.ts`
   into the queue is the next server task (roadmap SW-2).
2. **Autonomous slot message:** if the queue has nothing newer than `since`, the server writes one line per
   hour from the user's local time zone and the device's own weather reading:

| Local time | Message |
|---|---|
| 06–09 | Good morning. Water first. |
| 09–11 | **Coffee time!** |
| 11–13 | Stand up. Look far away. |
| 13–15 | Lunch. Slow down. |
| 15–17 | Nice outside. Take a walk. (18–28 °C) / Tea time. |
| 17–20 | Close the day. Write one line. |
| 20–23 | Screens down. Read. |
| 23–06 | Sleep. LOT is watching the time. |

The autonomous slot makes no AI call per poll, so 100 devices × 96 polls a day add **no model cost**.
AI-written lines go through the queue, which the engines fill at most a few times a day.

## 4. Example session (verified this session)

```
POST /api/device/pair            → 200 {token: "lotd_1111…_59b0…"}
GET  /api/device/v1/pager        → 401 (no token)
GET  /api/device/v1/pager        → 200 {"m":[{"id":"auto-499165","t":"Good morning. Water first.","k":"auto"}],"n":900}
POST /api/device/push "Coffee time!" → 200
GET  /api/device/v1/pager        → 200 {"m":[{"t":"Coffee time!","k":"push"}]}
POST /api/device/v1/copy         → 200; Log: event=device_copy text="Copied from LOT Pager: Coffee time!"
POST /api/device/v1/telemetry    → 200; metadata.deviceTelemetry={tc:21.4,rh:40,hpa:1013,iaq:50,bat:87}
POST /api/device/unpair          → 200; the next device call → 401
```

## 5. Security notes and open items

- Rate limit: add 60 req/min per device token (Fastify rate-limit plugin). Not yet in place.
- `lastSeenAt` is written on every poll (one `users` row update per device every 15 min). That is fine for 100
  units. Move it to a `devices` table if the fleet grows past about 10k.
- Image upload for "Copy + photo" (`POST /api/device/v1/copy/image`, JPEG ≤ 8 kB) is planned but not built.
- Web UI for pairing (Settings → Devices) is not built yet. The endpoint exists.
