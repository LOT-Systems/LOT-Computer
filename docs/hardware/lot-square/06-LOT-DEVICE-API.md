# LOT Square — LOT API Connector (Device API v1)

**Status:** specification only. Implementation is planned for Session 2 in `src/server/routes/device-api.ts`.

## 1. How it fits the existing server
- The current `/api/*` uses **cookie JWT sessions** (`src/server/server.ts`), which is not suitable for a device.
- New scope: `/api/device/v1/*`, registered in its own Fastify context with a `Authorization: Bearer <device_token>` hook.
- Device tokens are 32-byte random, stored **SHA-256 hashed** in a new `devices` table and revocable from Settings.
- Copies are written with the existing `Log` model (`src/server/models/log.ts`) as `event: 'device_copy'` (and `device_capture`). Both events must be added to `LogEvent` in `src/shared/types/index.ts` and to `displayableEvents` in `GET /api/logs` (`src/server/routes/api.ts`) so they appear in the **Log tab**.
- Notification source: the existing AI prompt generators (`src/server/utils/contextual-prompts.ts`, self-care, scheduled jobs) write to a new `device_notifications` table.

## 2. Data model (migration in S2)
```sql
CREATE TABLE devices (
  id UUID PRIMARY KEY, user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  serial TEXT UNIQUE NOT NULL, hw_rev TEXT, fw_version TEXT,
  token_hash TEXT, name TEXT DEFAULT 'LOT Square',
  camera_enabled BOOLEAN DEFAULT false, last_seen_at TIMESTAMPTZ,
  battery INT, created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ, revoked_at TIMESTAMPTZ
);
CREATE TABLE device_notifications (
  id UUID PRIMARY KEY, user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  text VARCHAR(64) NOT NULL, kind TEXT DEFAULT 'nudge',   -- nudge | check-in | insight | system
  fire_at TIMESTAMPTZ NOT NULL, delivered_at TIMESTAMPTZ, source TEXT,
  created_at TIMESTAMPTZ, updated_at TIMESTAMPTZ
);
CREATE TABLE device_pairings (code CHAR(6) PRIMARY KEY, serial TEXT, expires_at TIMESTAMPTZ);
```

## 3. Pairing flow
1. Device (on Wi-Fi, unpaired) → `POST /api/public/device/hello {serial, hw_rev, fw}` → `{code:"482913", expires_in:600}`. Rate-limited per IP and per serial.
2. Device shows **"Pair: 482 913"**.
3. User → lot-systems.com **Settings → Devices → Add**, enters the code (cookie-auth `POST /api/devices/claim {code}`).
4. Device polls `POST /api/public/device/token {serial, code}` → `{token}` once claimed. It stores the token and the code is deleted.

## 4. Device endpoints (Bearer token)
### `GET /api/device/v1/inbox`
Response (compact envelope):
```json
{ "v":1, "now":1765360800, "tz":"Europe/Berlin", "next_sync_s":1800, "etag":"a91f",
  "items":[ {"i":"9c1e","f":1765360800,"t":"Coffee time.","k":"nudge"},
            {"i":"9c1f","f":1765371600,"t":"Walk. 18°C outside.","k":"nudge"} ],
  "cfg":{"cam":false,"quiet":[22,7]}, "ota":null }
```
Rules: return only items with `fire_at` within the next 12 h, at most 16. Mark `delivered_at` when an item is acknowledged in the next request (`?ack=9c1e,9c1f`).

### `POST /api/device/v1/copy`
```json
{ "i":"9c1e", "t":"Coffee time.", "at":1765360842,
  "s":{"t":21.4,"rh":41,"p":1013.2,"iaq":38}, "b":82 }
```
→ creates `Log { event:'device_copy', text:'Coffee time.', metadata:{deviceId, notificationId, sensors, battery} }` → `{ok:true, log_id}`.

### `POST /api/device/v1/telemetry`
Batched sensor readings `{r:[[ts,t,rh,p,iaq],…], b, fw}` (≤ 48 rows). Readings are stored as `weather_update`-style context and used by the AI for local weather context ("Humid indoors. Open a window.").

### `POST /api/device/v1/capture` (only if `camera_enabled`)
`multipart/form-data` JPEG ≤ 60 KB → stored, then `Log {event:'device_capture'}`.

## 5. Site-side (Session 2)
- **Settings → Devices:** list, rename, camera opt-in, revoke, "Send test: Coffee time."
- **Log tab:** renders `device_copy` as "Copied from LOT Square · 21°C · 41 %".
- **Admin:** device fleet table (serial, user, firmware, last seen, battery) for the 100-unit run.

## 6. Security & privacy
Tokens are hashed. Every device route is rate-limited. TLS only. The camera is off by default; it needs both the site toggle and a long press, and the LED is hardware-locked. Tokens are revoked automatically when the user deletes their account (cascade).
