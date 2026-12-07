# LOT API Connector — SQUARE-01 device API reference

**Doc:** HW-06 · **Rev:** 0.1 · **Date:** 2026-12-07 · **Status:** implemented in this repo, integration-tested on local Postgres

Server code: `src/server/routes/device-api.ts`, `src/server/models/device.ts`,
migration `migrations/20261207120000_create-devices.cjs`. Log-tab rendering: `src/client/components/Logs.tsx`.

## 1. Site-side endpoints (user's lot-systems.com session cookie)

| Method | Path | Body | Returns |
|---|---|---|---|
| POST | `/api/devices/pair` | `{ name?, serial? }` | `{ device, token }` — token shown **once** |
| GET | `/api/devices` | — | `{ devices: [{ id, name, serial, firmwareVersion, lastSeenAt, telemetry, createdAt }] }` |
| DELETE | `/api/devices/:id` | — | `{ ok: true }` (revokes the token) |
| POST | `/api/devices/page` | `{ text }` | `{ id, text }` — queues a manual page |

Limit: 5 devices per user.

## 2. Device endpoints — `/device-api/v1` (header `Authorization: Bearer lotd_…`)

Optional header `X-LOT-FW: 0.1.0` → stored as `firmwareVersion`. Every call updates `lastSeenAt`.

### GET `/inbox`
```json
{ "t": 1765112400, "pages": [{ "id": "uuid", "text": "Coffee time!" }], "next": 600 }
```
- Returns up to 5 pending pages, oldest first.
- If nothing is pending and the last autonomous page is older than **90 min**, the server composes
  one: the site's AI engine (`aiEngineManager.getEngine('auto')`) gets the local hour, room
  telemetry, and the user's last 5 notes/check-ins/copies, and writes ≤ 40 chars. If no engine is
  available, a rule set keyed to local hour/temperature is used ("Coffee time!" at 09–11 h).
- `next` = seconds until the next poll.

### POST `/ack` — `{ "ids": ["uuid", …] }` → `{ ok, acked }`
Marks pages `delivered`.

### POST `/copy` — `{ "pageId"?: "uuid", "text"?: "…" }` → `{ ok, id }`
The **Copy** button. Creates a Log entry `event: "device_copy"` with the page text. If `pageId` is
given, the **server's** text for that page is used (the device can't change it), and the page is
marked `copied`. Metadata carries device name and the latest room telemetry. It shows in the
**Log tab** as:

```
COPY:  Coffee time!
       LOT PAGER · 22.4°C · 41%
```

### POST `/telemetry`
```json
{ "tempC": 22.4, "humidity": 41, "pressureHpa": 1012.8, "gasOhm": 48000,
  "batteryPct": 88, "charging": false, "rssi": -58 }
```
Values outside physical ranges are dropped. Stored on `devices.metadata.telemetry` (latest only — no
Log spam).

## 3. Data model

```
devices: id uuid PK · userId → users.id (cascade) · name · serial · tokenHash (sha256, unique)
         firmwareVersion · lastSeenAt · metadata jsonb { telemetry, lastAutoPageAt } · timestamps
logs (existing): event 'device_page'  text, metadata { status: pending|delivered|copied, source: ai|rule|manual, deviceId }
                 event 'device_copy'  text, metadata { deviceId, deviceName, pageId, telemetry }
```
Both events were added to the Log tab's displayable list in `GET /api/logs`.

## 4. Compression rule (requirement 8)

Every page passes through `compressPage()`: newlines/tabs folded, smart quotes and dashes to
ASCII, whitespace collapsed, hard cap **64 chars** with an ellipsis. One page = one screen = one
small HTTPS response (~120 bytes JSON). The AI prompt asks for ≤ 40 chars so it fits at the large
font (10 × 4).

## 5. Test evidence (this session)

Integration test against PostgreSQL 16 using the compiled server modules + Fastify `inject`:
pair → 401 on missing or unknown token → telemetry (out-of-range RSSI dropped) → autonomous rule page
→ manual page → inbox order → ack ×2 → empty inbox (90-min gate holds) → Copy uses server text over
the spoofed device text → Log row `device_copy` with telemetry → page marked `copied` →
`firmwareVersion` / `lastSeenAt` recorded → revoke → 401 → migration down/up round trip.
**Result: ALL DEVICE API TESTS PASSED.**

## 6. Deploy notes

1. Run migrations (`scripts/db/migrations.ts`) — creates `devices`.
2. No new env vars. The AI page uses whatever engine the site already has configured.
3. Cloudflare/Caddy: `/device-api/*` must not be behind any cookie/CSRF middleware (it isn't — it's
   registered beside `/api/public`).
4. Rate limiting: add a per-token limit (e.g. 60 req/h) at the proxy before the 100-unit ship.
