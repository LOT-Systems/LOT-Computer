# SESSION REPORT — LOT® MAIL v1
## Date: 2026-12-20 · Branch: claude/determined-turing-wuo7op
### Session Type: Feature build: the simplest LOT® Email system (scheduled routine "LOT® Mail")

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® MAIL v1 · /email to Hitomi.                               ║
║  December 20, 2026                                              ║
║  Authorized: S-2 // VADIK MARMELADOV (scheduled routine)        ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with Lot Chat (Sync) and Cohort Dating through LOT Community.
> Push a full .MD report after each session.

## 2. DESIGN DECISION: NO NEW TABLE

The `direct_messages` table (`DirectMessage` model) already holds private 1:1 messages,
and `/dm/:userId` (`DirectMessageThread`) already renders threads. LOT® Mail is that
ledger with a front door you address by name. Because of this:

- **No migration.** Nothing to apply to the database at deploy.
- **One inbox.** Mail sent from Log, from Cohort Dating, or from a `/dm` thread all lands
  in the same place: Sync › Mail.

## 3. FLOW

```
LOG                                   SERVER                         SYNC
─────────────────────────────────     ──────────────────────────     ─────────────────────
Dinner Friday? The river place.       POST /api/mail                 Mail
/email to Hitomi.                     { to:"Hitomi", message }       ✉ Vadik  Dinner Friday…
                                       → resolve joined operator     → Hitomi Sato  (sent)
MAIL:                                  → DirectMessage.create
TO       HITOMI                        → sse 'lot_mail' (sender +    click row → /dm/:userId
LENGTH   30 CHARS                         receiver ONLY)
[ Send to Hitomi ]                     → Log event direct_message_sent
                                                                     COHORT CONNECT
After send the command line becomes:                                 [Send message] → /dm/:userId
✉ Sent to Hitomi Sato · 04:12
```

### Log command grammar
- `/email to <First>` or `/email to <First> <Last>`, on its own line. Trailing `.` `!` `,` `:` `;` are allowed.
- `/mail to …` works the same way.
- **Body** = every other line of the log. Earlier `✉ Sent…` receipts are left out.
- A matching command shows a `MAIL:` block. **Nothing is sent until the user clicks Send.**
  Log triggers fire while the user types, so sending automatically would mail half-written text.
- After a send, the command line is replaced with a receipt, so it can't be sent twice.
- Listed in `/system` help.

### Server errors returned to Log
| Status | Shown as |
|---|---|
| 409 ambiguous name | `AMBIGUOUS  <names>` + hint to add the last name |
| 404 | `NOT FOUND  NO OPERATOR BY THAT NAME` |
| 429 (>30 mails/hour) | `HOLD  MAIL RATE LIMIT` |
| other | `OFFLINE  MAIL NOT SENT` |

## 4. FILES

| File | Change |
|---|---|
| `src/client/utils/lotMail.ts` | **New.** Pure parser `parseEmailCommand` + `stampMailReceipt`. |
| `src/server/routes/api.ts` | `GET /api/mail/recipients`, `POST /api/mail`, `GET /api/mail`. SSE: `lot_mail` and `direct_message` are now delivered **only to sender + receiver**. Legacy `POST /direct-messages` also emits `lot_mail`. |
| `src/shared/types/index.ts` | `LotMailEventPayload`, `SyncEvents.lot_mail`. |
| `src/client/queries.ts` | `useLotMail`, `useSendLotMail`, `LotMailItem`. |
| `src/client/components/Logs.tsx` | `MAIL:` compose block, send mutation, receipt stamping, `/system` entry. |
| `src/client/components/Sync.tsx` | `LotMailInbox` above chat (5 rows, expandable, live via SSE, `· new` marker). It also shows for operators without chat access. |
| `src/client/components/CohortConnectWidget.tsx` | Cohort Dating "Send message" now opens a private `/dm/:userId` thread instead of the public Sync chat. |

## 5. SECURITY & PRIVACY

- Mail goes only to joined, non-suspended operators. Suspended senders get 403.
- Recipient lookups return only `id`, `firstName`, `lastName`.
- SSE mail payloads are filtered per connection, so no other operator ever receives them.
- Found while building: `direct_message` events were never forwarded by the SSE switch, so
  live updates in `/dm` threads silently did nothing. They are now forwarded, privately.
- Message length is capped at 4000 characters. Flood guard: 30 mails per sender per hour.

## 6. VERIFICATION

| Check | Result |
|---|---|
| `tsc -p tsconfig.server.json --noEmit` | **0 errors** |
| Client `tsc --noEmit` | 104 errors before and 104 after. All pre-existing, none in new code. |
| `npm run build` (client + server) | **GREEN** |
| Parser cases (6 + receipt round-trip) | PASS: `Dinner Friday?\n/email to Hitomi.` → `{to:"Hitomi", body:"Dinner Friday?"}`. `/emailing` and inline mentions are ignored. A stamped log does not re-parse. |
| Live end-to-end against a DB | NOT RUN: no database in the routine container. |

## 7. DEPLOY

Code is pushed to `claude/determined-turing-wuo7op`. Production deploys from the main branch,
so going live needs a merge (PR). The routine did not open that PR without explicit permission.
No migration is required.

## 8. NEXT (v2 candidates)

1. Unread counters: add a `readAt` column to `direct_messages` and show a badge on the Sync tab.
2. Optional outbound real email via Resend (`src/server/utils/email.ts`) when the recipient is offline.
3. A `/email` autocomplete that uses `GET /api/mail/recipients` while the user types.
4. A Cohort "intro" template that pre-fills shared patterns into the first mail.
