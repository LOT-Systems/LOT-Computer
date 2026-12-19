# 07 — LOT Device API v1 (LOT API connector)

**Implementation:** `src/server/routes/device-api.ts` · **Tests:** `npm run test:device-api`
**Status:** merged into the site server on the dev branch. It needs **no database migration**, because device records live in `users.metadata`.

## 1. Pairing: user side (cookie session, inside `/api`)

| Method | Path | Body | Response |
|---|---|---|---|
| `POST` | `/api/devices/pair` | `{ "name"?: "Desk Pager" }` | `{ id, name, token }`. **The token is shown once only** |
| `GET` | `/api/devices` | — | `[{ id, name, createdAt, lastSeenAt, firmware, telemetry }]` |
| `DELETE` | `/api/devices/:id` | — | `{ ok: true }`. The token stops working immediately |
| `POST` | `/api/devices/notify` | `{ "text": "Coffee time!", "ttlMinutes"?: 240 }` | `{ ok, id, text }`. `text` is returned in its compressed form |

* Maximum 5 devices per account.
* Token: `lotd_<12-hex id>_<43-char base64url secret>` (256-bit). The server stores **only `sha256(token)`**, kept in `metadata.lotDevices[].tokenHash` and mirrored in `metadata.lotDeviceHashes[]`. The device lookup is a single JSONB containment query: `"metadata" @> '{"lotDeviceHashes":["<hash>"]}'`.

Server-side helper for scheduled jobs and AI engines:

```ts
import { enqueuePagerMessage } from '#server/routes/device-api'
await enqueuePagerMessage(user, 'Coffee time!', 'nudge', 120) // no-op if the user has no device
```

## 2. Device side: `/api/device/v1` (Bearer device token)

Every request carries `Authorization: Bearer lotd_…`. It should also send `X-LOT-Firmware`. A missing, unknown or revoked token returns `401`.

| Method | Path | Body | Response |
|---|---|---|---|
| `GET` | `/hello` | — | `{ v:1, n:"Vadik", tz:"America/Los_Angeles", now:<unix>, poll:600, max:64 }` |
| `GET` | `/next` | — | `{ m: { i, t, k, ts } \| null, poll }` |
| `POST` | `/ack` | `{ i }` | `{ ok }`. Marks the message as shown or dismissed, so it is not re-sent |
| `POST` | `/copy` | `{ i?, t }` | `{ ok, id }`. Creates `Log{ event:'device_copy', text:t }` |
| `POST` | `/telemetry` | `{ t?, h?, p?, b? }` | `{ ok }`. Stored on the device record. Values outside the valid range become `null` |

### Message selection in `/next`

1. The **queue** comes first: site, AI or system messages, FIFO, excluding expired and already-acked ones.
2. If the queue is empty, an **ambient nudge** is chosen from the user's local clock. Each one is active for 45 minutes after its slot. It has a stable id `amb-YYYYMMDD-HHMM`, so an ack hides it for the rest of that day.

| Local time | Nudge |
|---|---|
| 07:30 | Good morning. Water first. |
| **10:30** | **Coffee time!** |
| 13:00 | Lunch. Step away from the screen. |
| 15:30 | Stand up. Breathe. 3 slow breaths. |
| 18:30 | Log one thing you learned today. |
| 22:00 | Wind down. Screens off soon. |

3. `poll` is **600 s** from 07:00 to 23:00 local and **1800 s** at night. The device always obeys the server value, so battery behaviour can be tuned from the site without a firmware update.

## 3. Compression (req. 8)

Every pager text goes through `compressPagerText()` before it is stored or sent:

* Unicode is folded to printable ASCII. Accents are stripped. Smart quotes become `'` and `"`, dashes become `-`, and `…` becomes `...`. Emoji are dropped. The device font is ASCII.
* Whitespace is collapsed and the text is trimmed.
* Text longer than **64 characters** is cut to 63 and a `~` is appended.
* Wire keys are single letters (`m,i,t,k,ts`), so a typical `/next` response is under 120 bytes.

## 4. The Copy → Log flow

```
 [device]  tap COPY
    │  POST /api/device/v1/copy  {"i":"amb-20261219-1030","t":"Coffee time!"}
    ▼
 [server]  Log.create({ event:'device_copy', text:'Coffee time!',
                        metadata:{ source:'lot-pager', deviceId, deviceName,
                                   messageId, telemetry } })
    │  'device_copy' is in the /api/logs displayable list
    ▼
 [site]    Log tab → DEVICE: block
           ┌──────────────────────────────────┐
           │ DEVICE:  Coffee time!            │
           │          COPY · LOT Pager · 21.4°C · 41%RH │
           └──────────────────────────────────┘
```

## 5. Try it without hardware

```bash
# 1. In the browser console on lot-systems.com (logged in):
fetch('/api/devices/pair',{method:'POST',headers:{'Content-Type':'application/json'},body:'{"name":"Sim"}'}).then(r=>r.json()).then(console.log)
# 2. Copy the token, then:
python3 hardware/lot-pager/tools/lot_pager_sim.py --token lotd_... hello
python3 hardware/lot-pager/tools/lot_pager_sim.py --token lotd_... next
python3 hardware/lot-pager/tools/lot_pager_sim.py --token lotd_... copy   # → check the Log tab
```

## 6. Limits and future changes

* Rate limiting: the site-wide limits apply. At about 6 polls per hour per device, 100 units generate about 600 requests per hour.
* `users.metadata` read-modify-write is not atomic. This is fine for one device polling every 10 minutes. Move to a `devices` table (S-7) before 1,000 units.
* Planned: `GET /fw` (OTA, R5) and `POST /glance` (opt-in camera, R6).
