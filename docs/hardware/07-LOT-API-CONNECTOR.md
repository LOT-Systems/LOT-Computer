# LOT-01 · 07 · LOT API Connector (Device API)

**Status:** Spec rev A. Not yet implemented server-side (planned for session HW-02 / Phase 1).
**Base:** `https://lot-systems.com/api/device`. JSON or CBOR (`Content-Type: application/cbor`).

## 1. Why a separate route group
Today the LOT server authenticates `/api/*` with a **cookie JWT session** (`src/server/server.ts`, onRequest hook). A pager has no browser cookie. The plan:
- Register a new plugin at `/api/device` **outside** the cookie-guarded group.
- Use its own `onRequest` hook: `Authorization: Bearer <device_token>` → look up `sha256(token)` in a new `devices` table → attach `req.user` + `req.device`.

## 2. Data model (new migration)
```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  serial TEXT UNIQUE NOT NULL,          -- LOT01-000123
  "tokenHash" TEXT NOT NULL,            -- sha256 hex, never the raw token
  name TEXT DEFAULT 'LOT-01',
  firmware TEXT, "lastSeenAt" TIMESTAMPTZ, "revokedAt" TIMESTAMPTZ,
  settings JSONB DEFAULT '{}',          -- poll, dnd, camera_enabled
  "createdAt" TIMESTAMPTZ, "updatedAt" TIMESTAMPTZ
);
CREATE TABLE device_notifications (
  id UUID PRIMARY KEY,
  "userId" UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text VARCHAR(64) NOT NULL,
  priority SMALLINT DEFAULT 0,          -- 0 normal (1 tick), 1 urgent (2 ticks)
  source TEXT,                          -- 'memory_engine' | 'qie' | 'scheduled_job' | 'manual'
  "deliveredAt" TIMESTAMPTZ, "copiedAt" TIMESTAMPTZ, "expiresAt" TIMESTAMPTZ,
  "createdAt" TIMESTAMPTZ
);
```
New Log events: `device_copy`, `device_capture`, `device_paired`. Add them to the `displayableEvents` list in `GET /api/logs` (`src/server/routes/api.ts`) so they appear in the **Log** tab. The device's weather telemetry reuses the existing `weather_update` event (stored with `metadata.source = 'lot-01'`).

## 3. Endpoints

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | `/api/device/claim/start` | none (rate-limited) | Device sends `{serial, fw}` and gets `{claimCode: "7Q4-K9P", pollUrl, expiresIn: 600}`. The code is shown on the LCD |
| POST | `/api/device/claim/confirm` | **cookie (user)** | User types the code on lot-systems.com/device, which binds the serial to the user |
| POST | `/api/device/claim/poll` | none (serial + nonce) | Device polls and gets `{deviceToken}` once, after the user confirms |
| GET | `/api/device/notifications?since=<iso>&wait=25` | Bearer | Long-poll ≤25 s. Returns `{items:[{id,text,lines[],priority,ts}], next_poll_s}` |
| POST | `/api/device/notifications/:id/ack` | Bearer | Mark delivered (`deliveredAt`) |
| POST | `/api/device/copy` | Bearer | **Copy button.** Body `{nid?, ts, env?, batt?}` → creates a Log `device_copy` → 201 `{logId}` |
| POST | `/api/device/capture` | Bearer | `multipart/form-data` JPEG ≤ 64 KB + `{nid?}` → creates a Log `device_capture` with the image reference |
| POST | `/api/device/telemetry` | Bearer | Batched `{samples:[{ts,t,rh,p,iaq,lux,batt}]}`. The latest sample is upserted as `weather_update` |
| GET | `/api/device/config` | Bearer | `{poll_s, dnd:{from,to}, camera_enabled, ota:{version,url,sha256,sig}}` |
| DELETE | `/api/device/:id` | cookie (user) | Revoke the device from the site settings |

### Example: Copy → Log tab
```http
POST /api/device/copy
Authorization: Bearer lot01_dt_9f...e2
X-LOT-FW: 1.0.0+42
Content-Type: application/json

{"nid":"c1b6…","ts":"2027-02-14T09:31:07Z","env":{"t":21.4,"rh":44,"p":1012.6,"iaq":38},"batt":71}
```
Server action:
```ts
await fastify.models.Log.create({
  userId: req.user.id,
  event: 'device_copy',
  text: notification?.text ?? 'Copy',
  metadata: { deviceId: req.device.id, notificationId: body.nid, env: body.env, batt: body.batt },
  context: { source: 'lot-01', fw: req.headers['x-lot-fw'] },
})
```
Log tab rendering: `Copied from LOT-01 · Coffee time. · 21°C 44%`.

## 4. Notification composer (the "AI-powered site" side)
- A new scheduled job, `device-nudges`, runs every 15 min per user with an active device. It respects DND and local time.
- Inputs: circadian phase (`getCircadianPhase`), the latest weather, today's Log, self-care plan, Memory Engine context.
- Output: **≤ 64 characters**, in LOT voice, no emoji. Examples: `Coffee time.` · `Rain at 4. Take the coat.` · `Breathe. 4 in, 6 out.` · `Water. Then one page.`
- Rate limit: ≤ 6 per day, ≥ 45 min apart, never between 22:00 and 07:00 local unless the user opts in.
- Uses the existing AI engine abstraction (`docs/technical/AI-ENGINE-GUIDE.md`). Model choice follows the site's configured engine.
- Manual send: admin/user can type a message at `/device`, which enqueues it with `source: 'manual'`.

## 5. Security & limits
- The token is shown once to the device. The DB keeps only `sha256`. Revocation is immediate.
- Rate limits per device: 60 req/min. Copy: 30/min. Capture: 10/hour.
- Capture images are stored encrypted, deleted after 30 days by default, and visible only to the owner.
- All endpoints reject `revokedAt IS NOT NULL` with 401. The device then shows `Unpaired.` and enters claim mode.

## 6. Reference implementation
`hardware/lot-device-sim/` contains a **mock server** (Python stdlib) that implements these endpoints in memory, plus a **device simulator** that runs the full loop: claim → poll → show → Copy → Log. Run `python3 hardware/lot-device-sim/lot_device_sim.py selftest`.
