# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-11-30 · Branch: claude/determined-turing-kavke5
### Session Type: Feature — LOT® Email (Log → Sync → Cohort)

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® EMAIL v1 · "/email to Hitomi."                            ║
║  November 30, 2026 · Scheduled routine                          ║
║  Status: GREEN BUILD · PUSHED TO BRANCH · NOT YET MERGED        ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. DESIGN — SIMPLEST POSSIBLE

The repo already had a private `direct_messages` table and a `/dm/:userId`
thread view, but they were not connected to Log or Sync. Realtime delivery
was also broken: the server emitted `direct_message` events, but the SSE
stream never forwarded them.

LOT® Email v1 reuses that channel. It adds **no new table and no migration**.

```
 LOG                         SERVER                         SYNC
 ───                         ──────                         ────
 Thinking of the tea house.  POST /api/email                Mail
 /email to Hitomi.     ──▶   resolve "Hitomi" → user  ──▶   Hitomi K.  → Thinking of…
 [MAIL: To Hitomi] [Send]    direct_messages row            click → /dm/:id (thread)
                             SSE direct_message (2 parties only)
 ✉ to Hitomi.  (log marked)                                 COHORT CONNECT
                                                            "Send message" → /dm/:id
```

### Command syntax (case-insensitive, anywhere in a log)

| Typed                                       | To        | Body                          |
|---------------------------------------------|-----------|-------------------------------|
| `/email to Hitomi.` + lines above/below     | Hitomi    | the rest of the log           |
| `/email to Hitomi K: coffee?`               | Hitomi K… | `coffee?` (+ rest of log)     |
| `/mail to Hitomi — hi`                      | Hitomi    | `hi` (+ rest of log)          |
| `/email to Hitomi Coffee on Thursday`       | Hitomi    | `Coffee on Thursday`          |

- A `MAIL:` block appears under the log showing the recipient, the body and a **Send** button. Nothing is sent automatically.
- After sending, `/email` in the log becomes `✉`, so the log keeps a record and the same message can't be sent twice.
- The status line `SENT → HITOMI K. · 04:19 · REPLIES ARRIVE IN SYNC` shows for 15s and stays visible after the log rolls into a new entry.
- If two members share a first name, the server returns 409 with the first names and last initials (`Alex R · Alex S`). Typing `/email to Alex S.` resolves it.
- `/system` help now lists `/email to [name]`.

## 3. CHANGES

| File | Change |
|------|--------|
| `src/client/utils/emailCommand.ts` (new) | Pure parser `parseEmailCommand()` + `markEmailSent()` |
| `src/client/components/Logs.tsx` | `MAIL:` compose block, Send, `✉` mark, shared `$mailStatus` atom, `/system` help line, **autosave race fix** (see §5) |
| `src/client/components/MailInbox.tsx` (new) | Sync → Mail list: one row per correspondent, `●` unread (per-browser), live refresh on SSE |
| `src/client/components/Sync.tsx` | Mounts `MailInbox` (also shown to members without chat access) |
| `src/client/components/DirectMessageThread.tsx` | Header `Mail · Name` + `Sync` back link |
| `src/client/components/CohortConnectWidget.tsx` | Cohort "Send message" now opens the private thread `/dm/:userId` (it used to just open Sync) |
| `src/client/queries.ts` | `useSendEmail`, `useEmailInbox` |
| `src/server/routes/api.ts` | `POST /api/email`, `GET /api/email/inbox`, SSE `direct_message` forwarding to sender + receiver only |

### Server guards
- Requires auth (the existing `/api` hook).
- Suspended senders get 403. Suspended or unknown recipients get 404. Senders can't match themselves by name.
- `%`, `_` and `\` are escaped in name lookup, so `to: "%"` can't list every member.
- Bodies are capped at 2000 chars. Each sender can send 30 emails per hour (in-memory).
- The 409 response shows only first names and last initials, never IDs or emails.
- Every send writes a `direct_message_sent` log event with `channel: 'email'` and a `source` field (`log` or `cohort`).

## 4. VERIFICATION

| Check | Result |
|-------|--------|
| Server `tsc --noEmit` | **0 errors** (0 before) |
| Client `tsc` on touched files | 6 errors, all present before this change, **0 new** |
| `yarn build` (client + server) | **GREEN** |
| Parser unit cases (8) | PASS |
| Local E2E: Postgres 16 + built server + seeded users | PASS (see below) |

API matrix against a local server:

```
1  /email → "Hitomi"                    200  delivered
2  "hitomi k." (case + initial)         200  delivered
3  "Alex" (two Alexes)                  409  candidates: Alex R · Alex S
4  "Alex S"                             200  delivered
5  "Nobody"                             404
6  "%" wildcard injection               404
7  empty body                           400
8  no auth cookie                       401
9  reply via receiverId (cohort path)   200
10 inbox (both sides)                   threads + counts correct
11 SSE privacy                          Hitomi received her 3 events; NOT the Alex S message
```

Browser (Playwright, headless Chromium):

```
Log: type "Thinking of the tea house.\n/email to Hitomi."  → MAIL: block rendered
Click Send  → POST /api/email 200 → PUT /api/logs text "…\n✉ to Hitomi." 200
After roll  → SENT status still visible; DB log = "Thinking of the tea house. / ✉ to Hitomi."
Sync        → Mail: "Hitomi K. → Thinking of the tea house." → click → /dm/:id "Mail · Hitomi Kato"
```

## 5. BUG FOUND & FIXED (pre-existing)

**Log autosave blanked an entry after an immediate save.** The 7s debounced
autosave effect re-ran whenever `log.text` changed. If a command saved
right away (`/prayer`, `/story`, now `/email`) within 7s of typing, the
effect saved the stale debounced value, often `""`, over the new text.
Observed in E2E: `PUT text:"…✉ to Hitomi."` was followed at once by `PUT text:""`.

Fix (one guard in `NoteEditor`): skip the autosave when the debounced value
doesn't match the current editor value. The next debounce tick saves the
current value. This also protects the `/prayer` and `/story` append flows.

## 6. DEPLOYMENT STATUS

- Pushed to `claude/determined-turing-kavke5`. **Not merged**, and no PR was opened (the routine doesn't have approval for that).
- Production deploys from the default branch, so LOT® Email goes live once this branch is merged.
- **No migration is needed.** It uses the existing `direct_messages` table and its indexes.

## 7. KNOWN LIMITS / NEXT

1. Unread state is per browser (localStorage). A server-side `readAt` column would sync it across devices and needs a migration.
2. Name lookup matches first name, plus an optional last-name prefix. Members with no first name set can only be reached from Cohort or a profile.
3. No outbound internet email. LOT® Email stays inside LOT. A Resend-backed "you have mail" notice could come later.
4. The 30-per-hour limit is per process and resets when the server restarts.
5. The `/community` link in Cohort Connect ("View all N members") points to a route the client doesn't define. Not touched this session.

## 8. LEXICON

- **LOT® Email**: a private, asynchronous message written in Log and read in Sync → Mail. Stored as a direct message.
- **✉ mark**: what `/email` becomes in a log once sent. It is the record and stops duplicate sends.
