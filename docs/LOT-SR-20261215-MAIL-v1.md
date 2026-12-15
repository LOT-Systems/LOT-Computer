# SESSION REPORT — LOT® MAIL v1
## Date: 2026-12-15 · Branch: claude/determined-turing-7du3kl
### Session Type: Feature build — simplest internal email (routine "LOT® Mail")

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® MAIL v1 · COMPOSE IN LOG · RECEIVE IN SYNC                ║
║  December 15, 2026 · scheduled routine run                      ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. DESIGN DECISION — ONE RECORD, THREE DOORS

LOT already had a `direct_messages` table, a `/dm/:userId` thread page and a
`direct_message` SSE event. LOT® Mail is built **on that table** instead of
adding a new one. No migration, no new model, no schema risk.

```
  LOG  "/email to Hitomi"  ─┐
  COHORT  [Mail] button    ─┼──►  direct_messages  ──►  SSE direct_message
  DM THREAD  /dm/:id       ─┘          │                     │
                                       ▼                     ▼
                              SYNC → Mail inbox      DM thread (live)
```

| Door            | What happens                                                   |
|-----------------|----------------------------------------------------------------|
| Log             | `/email to Name` shows an `EMAIL:` block → Send                |
| Sync            | "Mail" list: one row per person, `New` tag, click → thread     |
| Cohort Connect  | Match card button "Mail" opens the private thread (was → Sync) |

## 3. COMMAND GRAMMAR

```
/email to Hitomi
Message body on the following lines.

/email to Hitomi: one-line message
/email Hitomi Rossi — message        ("to" optional; /mail alias)
/email to @hitomi
```

- Command must start a line (`i like /email to x` does not fire).
- Text above the command stays a private log; body = inline text + following lines.
- After sending, the command line is rewritten to `✉ to Hitomi · sent 04:07`
  so the entry can never send twice and the log keeps a receipt.
- Listed in `/system` help.

## 4. RECIPIENT RESOLUTION (`resolveMailRecipients`)

- Joined, non-suspended members only; never yourself.
- `firstName ILIKE "q%"` (+ `lastName ILIKE` if two words); exact first/full
  name match wins over prefix matches.
- 0 matches → `NO MEMBER "X"`; several → buttons to choose; 1 → ready.
- Composer sends the resolved **user id**, so the choice is unambiguous.

## 5. FILES

| File | Change |
|------|--------|
| `src/server/routes/api.ts` | `GET /api/mail/resolve`, `POST /api/mail`, `GET /api/mail` (latest per person); SSE now forwards `direct_message` **only to sender + receiver** |
| `src/client/utils/lotMail.ts` | NEW — pure parser `parseEmailCommand` + `stampEmailSent` |
| `src/client/components/LogMailComposer.tsx` | NEW — `EMAIL:` block under a Log entry (TO / BODY / VIA / Send) |
| `src/client/components/SyncMail.tsx` | NEW — Mail inbox in Sync, live via SSE, `New` since last visit |
| `src/client/components/Logs.tsx` | mounts composer; `/email to [name]` in `/system` help |
| `src/client/components/Sync.tsx` | mounts `SyncMail` (also for members without chat access) |
| `src/client/components/CohortConnectWidget.tsx` | "Send message" → "Mail", opens `/dm/:userId` |
| `src/client/queries.ts` | `useMail`, `useSendMail`, `MailThread`, `MailUser` |

Signals: `direct_message_sent` log with `metadata.channel = 'lot_mail'` and
`source` (log / sync / cohort); client signal `cohort:lot_mail_sent` — feeds
existing social-arc patterns (P105) with no extra wiring.

## 6. BUG FIXED ON THE WAY

`POST /api/direct-messages` emitted `direct_message`, but the `/api/sync` SSE
switch had no case for it, so DM threads never updated live. The new case
delivers it — privately — to both parties. DM threads are now real-time.

## 7. VERIFICATION

| Check | Result |
|-------|--------|
| `yarn server:build` (tsc) | ✅ green |
| `yarn client:build` (esbuild) | ✅ green (pre-existing duplicate-key warnings in badges.ts only) |
| `tsc --noEmit` on touched files | ✅ no new errors (2 pre-existing implicit-any in Sync.tsx chat listeners) |
| Parser unit run (8 cases incl. negatives) | ✅ all as expected |
| Live DB / end-to-end send | ⚠ not run — no Postgres in the routine container |

## 8. DEPLOY STATUS

Pushed to `claude/determined-turing-7du3kl`. Production (`app.yaml`) deploys
from `master` — **merge the branch to ship**. No migration required.

## 9. NEXT (v2 candidates)

- Read receipts (`readAt` column) instead of per-device "last seen".
- Mail badge in the Sync tab label when `New` > 0.
- Optional outbound copy to real email via existing Resend utils (opt-in).
- `/email` autocomplete of names while typing in Log.

---
