# 06 · LOT API Connector: `/api/device/v1`

Grounded in the current codebase. The Fastify server (`src/server/server.ts`) mounts the session-authed `/api` and the
public `/api/public`. Log rows come from `models.Log` (`userId, event, text, metadata, context`). The Log tab
lists the events whitelisted in `GET /api/logs` (`src/server/routes/api.ts` ~L1082).

The device **cannot use a browser cookie**, so the connector is a **separate Fastify plugin** with its own
`Device` token auth. It is mounted at `/api/device/v1` **before** the cookie-guarded `/api` plugin.

## 1. Pairing: device-code flow (RFC 8628 style)

```
Device                          lot-systems.com                         User (browser)
  │ POST /pair/start {hw_id,fw} ─▶ creates PairRequest, 10-min TTL
  │ ◀─ {user_code:"K7Q-4MZ", device_code, interval:5}
  │ shows "lot-systems.com/pair  K7Q-4MZ"                    ─▶ Settings › Devices › Pair, enters code
  │ POST /pair/poll {device_code} (every 5 s) ─▶ pending… ─▶ approved
  │ ◀─ {device_token, device_id, user_tz}
  │ stores the token in encrypted NVS
```

The token is a 256-bit random value. The server stores **only its SHA-256 hash**, and the user can revoke it from Settings.

Wi-Fi provisioning happens before pairing. It uses **Improv Wi-Fi over BLE** (open protocol), driven by a
Web Bluetooth page at `lot-systems.com/pair` in Chrome/Edge, or the Espressif provisioning app as a fallback.

## 2. Endpoints

All endpoints except pairing need `Authorization: Device <token>`. Content is `application/cbor` in production, and
`application/json` is accepted for development and the simulator.

| Method | Path | Body → Response | Effect |
|---|---|---|---|
| POST | `/pair/start` | `{hw_id, fw}` → `{user_code, device_code, interval, expires_in}` | — |
| POST | `/pair/poll` | `{device_code}` → `{status}` or `{device_token, device_id, tz}` | — |
| GET | `/sync?cursor=` | → `{n:[…], cursor, next_poll_s, cfg}` | marks messages delivered |
| POST | `/ack` | `{ids:[…]}` → `{ok}` | marks messages shown |
| POST | `/log` | `{kind:"copy", nid, txt, ts}` → `{ok, log_id}` | **creates Log `device_copy`** |
| POST | `/telemetry` | `{env:{t,h,p,iaq,gas}, batt:{pct,mv,chg}, rssi, fw, up}` → `{ok}` | creates Log `device_env` (at most hourly), updates Device |
| POST | `/capture` | `image/jpeg` (≤ 60 kB) → `{ok, log_id}` | stores the image, creates Log `device_capture` with an AI caption |
| GET | `/fw/latest` | → `{v, url, sha256, sig}` or 204 | OTA |

### Notification object (`n[]`), compressed keys

| Key | Meaning | Example |
|---|---|---|
| `i` | id (uuid, sent as 16 raw bytes in CBOR) | — |
| `t` | text, ≤ 64 characters UTF-8 | `"Coffee time!"` |
| `a` | display_at (unix s); 0 = now | `1764583200` |
| `x` | expires_at (unix s) | `1764590400` |
| `p` | priority 0 = quiet, 1 = normal, 2 = buzz-equivalent (invert screen) | `1` |
| `k` | kind: `ai`, `reminder`, `weather`, `system` | `"ai"` |

`cfg` = `{quiet:[22,7], tz:"Europe/…", max_day:12}`

## 3. Server additions (to build in P2)

**Tables (migration):**
- `devices`: `id, userId, hwId (unique), name, tokenHash, fwVersion, lastSeenAt, battery, rssi, revokedAt, createdAt`
- `device_pair_requests`: `id, hwId, userCode, deviceCodeHash, userId nullable, status, expiresAt`
- `device_notifications`: `id, userId, deviceId nullable, text, kind, priority, displayAt, expiresAt, deliveredAt, ackedAt, source jsonb`

**Log events:** add `device_copy`, `device_capture`, `device_env`, `device_paired` to the `displayableEvents`
whitelist in `GET /api/logs`. Without this step, Copy writes to the database but does not show in the Log tab.

**AI notification scheduler** (`scheduled-jobs.ts`): every 30 min per paired user, build a context
from the existing memory and context utilities (weather, time of day, recent Logs, routines). Ask
`aiEngineManager` for 0–3 short notifications (≤ 64 characters, plain tone, e.g. "Coffee time!", "Rain at 16:00, take the
umbrella"). Write them to `device_notifications` with `displayAt`, de-duplicated, and respect quiet hours and `max_day`.

**Settings › Devices UI:** list devices (battery, last seen, firmware), rename, revoke, "Send test message".

**Implemented (HW-02):** `src/server/routes/device-api.ts` + `src/server/models/device.ts` + migration `20261202120000`.
The user-side approval is `POST /api/devices/pair {user_code}` (cookie). Deviations from the draft: JSON only for now
(CBOR in P3, when firmware is real). `/capture` returns 501 until D-5 is decided. `/fw/latest` returns 204 until signed
firmware exists. Per-route rate limits: pair/start 10/min, pair/poll 30/min, sync 60/h, log 60/h.

## 4. Compression: "compress the information in each session"

Every radio session stays as small as possible, because radio time is battery:
- CBOR with 1-letter keys, UUIDs as raw bytes, unix-second integers. A typical `/sync` with 3 messages is ≈ 180 B
  (JSON ≈ 520 B).
- One round-trip per wake: the device pipelines `log`/`ack`/`telemetry` on the same TLS connection (HTTP/1.1 keep-alive).
- TLS session resumption skips the full handshake (saves ~4 kB and ~600 ms).
- Telemetry is delta-coded: the device sends `env` only if Δt > 0.3 °C, Δh > 2 %, or once per hour.

## 5. Security & privacy

Tokens are hashed at rest. Each device is rate-limited (60 req/h). Camera images are stored per user, never used for
training, and deletable from the Log. The hardware tally LED is always on while the camera has power. A user can revoke a device and it stops
syncing immediately. Copy sends only the message text the user is looking at.
