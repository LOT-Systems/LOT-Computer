# 06 — LOT API Connector (Device ↔ lot-systems.com)

Document LOT-HW-06 · v0.1 · 2026-12-03 · **Status: specification. Not yet implemented in `src/server`.**

## 1. Grounding in the existing codebase

- Routes register in `src/server/routes/index.ts` (`/api`, `/api/public`, `/admin-api`, `/auth`).
- The Log tab is backed by `Log` (`src/server/models/log.ts`): `{userId, text, event, metadata, context}`.
- Today `POST /api/logs` creates `event: 'note'` logs for a **cookie-session user**. The device
  cannot use cookies, so it gets its own token-authenticated prefix.
- Weather already exists: `GET /api/weather` with the `WeatherResponse` model. Device readings
  are added as local ground truth.

## 2. New surface: `/api/device/v1`

Register this as a separate plugin, `src/server/routes/device-api.ts`, with prefix
`/api/device/v1`. It has its own `onRequest` hook that authenticates with
`Authorization: Bearer <device_token>`. It does **not** rely on the session-cookie auth
used by `/api`.

| Method | Path | Body (compact) | Returns | Purpose |
|--------|------|----------------|---------|---------|
| POST | `/pair` | `{c:"483-921", hw:"tile-evt1", fw:"0.1.0", mac:"…"}` | `{t:"<token>", id:"<deviceId>"}` | Exchange a 6-digit pairing code (shown in Settings › Devices) for a device token. **No bearer needed.** Rate-limited |
| GET | `/inbox?since=<seq>` | — | `{s:42, m:[{i:42,x:"Coffee time.",k:"n",ttl:3600}], p:600}` | Pager poll. `p` is the server-suggested next poll interval in seconds |
| POST | `/copy` | `{i:42}` (or `{x:"text"}` if the message expired) | `{ok:1, log:"<logId>"}` | **Copy button** → creates the Log entry (below) |
| POST | `/telemetry` | `{tC:21.4, rh:41, hPa:1012, iaq:52, bat:87, rssi:-61}` | `{ok:1}` | Weather sensor + battery |
| POST | `/photo` | `multipart/jpeg` (≤ 60 KB) | `{ok:1, log:"<logId>"}` | Long-press camera capture → Log (D-3) |
| GET | `/ota` | — | `{v:"0.2.0", url, sha256}` or `204` | Signed firmware update |

### Copy → Log tab (req 16)

```ts
// inside POST /api/device/v1/copy
await fastify.models.Log.create({
  userId: device.userId,
  event: 'device_copy',
  text: message.text,                       // e.g. "Coffee time."
  metadata: { source: 'lot-tile', deviceId: device.id, messageId: message.id, fw: device.fw },
  context: await getLogContext(user),       // same helper POST /api/logs uses
})
```

The Log tab UI needs a small renderer case for `event === 'device_copy'`. Proposed display:
`Copied from Tile · 14:32`, text at `opacity-90` and metadata at `opacity-60`, following
LOT-STYLE-GUIDE.

## 3. Data model (one migration)

```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY, user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  name TEXT, hw TEXT, fw TEXT, token_hash TEXT NOT NULL,      -- sha256, never store the raw token
  last_seen_at TIMESTAMPTZ, battery SMALLINT, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ);
CREATE TABLE device_messages (
  id BIGSERIAL PRIMARY KEY, device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  text VARCHAR(64) NOT NULL, kind CHAR(1) DEFAULT 'n',        -- n=notification a=alert w=weather
  source TEXT, expires_at TIMESTAMPTZ, delivered_at TIMESTAMPTZ, copied_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ);
CREATE TABLE device_pair_codes (code CHAR(6) PRIMARY KEY, user_id UUID, expires_at TIMESTAMPTZ);
```

## 4. Autonomous notifications (req 2)

- A new scheduled job in `src/server/scheduled-jobs.ts` (the existing scheduler) runs every 15
  minutes. For each user with a paired device, it asks the existing AI engine for **at most one**
  pager line. Inputs are local time, weather, recent logs and BME688 telemetry.
- Hard rules for the line: ≤ 64 characters, no emoji, ends with a period. The style matches
  "Coffee time." and LOT-STYLE-GUIDE.
- Daily cap of 6 messages and quiet hours by default (23:00–07:00 user time zone), to avoid
  pager fatigue.
- Manual send: Settings › Devices › "Send to Tile" (also useful for P1 testing).

## 5. Compression (req 8)

- **Short JSON keys**, ≤ 64-char texts and seq-based `since` polling keep a typical inbox
  response under 120 bytes. The 128×128 screen is the natural limit anyway (4 lines × 16 chars
  at 8×16 font, or 2 lines in a 16×32 display font).
- Each poll is **delta-only**: the device acks via `since`, and the server never resends
  delivered items.
- Optional v2: CBOR (`Accept: application/cbor`) saves about 30% more. It only matters for
  battery, not bandwidth.

## 6. Security

- Device token: 32 random bytes, base64url. Only its sha256 is stored. Revocable from
  Settings › Devices.
- TLS: pinned ISRG Root X1 + X2 in firmware. HTTPS only.
- Pair codes: 6 digits, 10-minute TTL, 5 attempts/IP/10 min.
- OTA: firmware images signed (ESP32 Secure Boot v2), with flash encryption on production units.
