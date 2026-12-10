# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-12-10 · Branch: claude/determined-turing-jzqese
### Session Type: Scheduled task — design, develop, deploy LOT® Email

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® EMAIL v1 · COMPOSE IN LOG · DELIVER IN SYNC               ║
║  December 10, 2026                                              ║
║  Authorized: S-2 // VADIK MARMELADOV (scheduled run)            ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.
> Push a full .MD report after each session.

## 2. STATUS GRID

| Item                               | Status |
|------------------------------------|--------|
| Data model + migration             | DONE   |
| API (`/api/email`)                 | DONE   |
| Log command `/email to <Name>.`    | DONE   |
| Sync Mail panel (inbox / sent)     | DONE   |
| Live delivery (SSE, private)       | DONE   |
| Cohort Connect → Email (dating)    | DONE   |
| `/system` help entry               | DONE   |
| Type check (no new errors)         | GREEN  |
| Production build (`yarn build`)    | GREEN  |
| Integration test vs Postgres 16    | GREEN  |
| Pushed to session branch           | DONE   |
| Production deploy (master)         | PENDING — needs merge by S-2 |
| Browser screenshot of UI           | NOT DONE (no authenticated local app run) |

## 3. DESIGN — THE SIMPLEST THING

One table, four routes, two UI surfaces. No external mail server: LOT® Email is
mail *between LOT operators*, addressed by name, never by address. Real email
addresses never leave the server.

```
  LOG                              SERVER                         SYNC
  ───                              ──────                         ────
  /email to Hitomi.        ──►  POST /api/email          ──►  Email · Inbox 1
  Subject: Tea (optional)        resolve "Hitomi" in            ● Vadik M  Tea — Sunday at 4?
  Sunday at 4?                   LOT Community                  [click → read, Reply]
  [EMAIL: block · Send]          INSERT lot_emails
                                 sync.emit('lot_email') ─SSE─► only sender + receiver

  COHORT CONNECT ── "Email" ──►  $emailComposeTo (channel: cohort) ──► Sync composer "To Hitomi · Cohort"
```

### 3.1 Log command grammar

```
/email to Hitomi.
Subject: Tea on Sunday        ← optional first line
Are you free after the walk?
```

- Command must start a line: `/email to <Name>` followed by `.` `:` `,` or end of line.
- `<Name>` = first name, or first + last name / last initial (`Hitomi T`, `Hitomi Tanaka`).
- Text after the terminator on the same line starts the body.
- Body = text after the command. If nothing follows, the text *before* the command is
  used — write first, address last.
- Typing the command shows an `EMAIL:` block under the note (TO / SUBJECT / BODY / STATUS).
  **Nothing is sent until Send is pressed** — the Log autosaves on every keystroke, so
  keystroke-triggered sending would deliver half-written mail.
- If several operators share the name, the block lists them as buttons; pick one.
- The same draft cannot be sent twice; editing it re-arms Send.

### 3.2 Sync

- `Email` row at the top of Sync: `Inbox N` (unread count) / `Sent`.
- Unread marked `●`; clicking opens the full body and sends a read receipt.
- `Reply` opens an inline composer (`To Hitomi`) — Ctrl/Cmd+Enter or Send.
- Cohort-origin mail carries a `Cohort` tag.
- Email works for **every** operator. Sync *chat* keeps its existing tag gate
  (Usership / Onyx / Legacy / R&D / Admin); non-chat members see the Mail panel and the gate notice.
- Empty state is one quiet line: `Email: write /email to Name. in Log.`

### 3.3 Cohort Dating via LOT Community

Cohort Connect member cards gain an **Email** button next to *Send message*. It
records the `cohort_email_initiated` signal, pre-addresses the Sync composer with the
match (`channel: cohort`), and navigates to Sync. Replies to cohort mail stay on the
cohort channel.

## 4. FILES

| File | Change |
|------|--------|
| `migrations/20261210120000_add-lot-emails-table.cjs` | NEW — `lot_emails` + 2 indexes |
| `src/server/models/lot-email.ts` | NEW — Sequelize model |
| `src/server/models/index.ts` | register `LotEmail` |
| `src/server/routes/email-api.ts` | NEW — routes + recipient resolver |
| `src/server/routes/api.ts` | mount routes; SSE cases `lot_email`, `lot_email_read` (filtered to sender/receiver) |
| `src/shared/types/index.ts` | `LotEmail`, `PublicLotEmail`, `LotEmailPerson`, `LotEmailChannel` |
| `src/client/utils/lotEmail.ts` | NEW — pure command parser |
| `src/client/stores/lotEmail.ts` | NEW — `$emailComposeTo` atom |
| `src/client/components/LotEmail.tsx` | NEW — `EmailComposeBlock` (Log), `LotMail` (Sync) |
| `src/client/components/Logs.tsx` | render compose block; `/system` help line |
| `src/client/components/Sync.tsx` | render `LotMail` (also for non-chat members) |
| `src/client/components/CohortConnectWidget.tsx` | **Email** button |
| `src/client/queries.ts` | `useLotEmail`, `useSendLotEmail`, `useMarkLotEmailRead` |
| `scripts/tests/test-lot-email.mjs` | NEW — integration test |

## 5. DATA MODEL

```
lot_emails
  id          UUID PK
  senderId    UUID → users.id  ON DELETE CASCADE
  receiverId  UUID → users.id  ON DELETE CASCADE
  subject     VARCHAR(160) NULL
  body        TEXT            (≤ 4000 chars)
  channel     VARCHAR(16)     'log' | 'sync' | 'cohort'
  readAt      TIMESTAMP NULL
  createdAt / updatedAt
  idx (receiverId, createdAt) · idx (senderId, createdAt)
```

## 6. API

| Method | Path | Notes |
|--------|------|-------|
| GET  | `/api/email` | `{ inbox, sent, unread }`, last 100, hides mail from suspended senders |
| GET  | `/api/email/resolve?to=Hitomi` | community candidates (id + names only) |
| POST | `/api/email` | `{ to \| toUserId, subject?, body, channel? }` → 200 / 400 empty / 403 suspended sender / 404 not found / 409 ambiguous + candidates / 429 rate limit |
| POST | `/api/email/:id/read` | receiver only |

**Guards:** recipient must be joined, not suspended, not self · 30 emails/hour/sender ·
body 4000 / subject 160 chars · SSE events delivered only to sender and receiver ·
a `lot_email_sent` Log event records metadata only (no body).

## 7. VERIFICATION

```
PARSER      8/8 cases     /email to Hitomi. · same-line body · Subject: · body-before ·
                          "First Last:" · /emailto (no) · mid-line (no) · uppercase
TYPECHECK   server 0 errors · client: no errors in new/changed email code
            (pre-existing client errors elsewhere untouched)
BUILD       yarn build → client + server GREEN
INTEGRATION scripts/tests/test-lot-email.mjs vs local PostgreSQL 16.15
            migration up · 409 ambiguous (2 Hitomis) · last-name resolve ·
            toUserId cohort path · 404 unjoined/suspended/self · 400 empty ·
            resolve endpoint · SSE emit payload · sent/inbox views ·
            read receipt (receiver-only) · 429 after 30/h      → ALL CHECKS PASSED
```

Run it again:

```
yarn server:build
DB_HOST=127.0.0.1 DB_PORT=5432 DB_NAME=test DB_USER=postgres DB_PASSWORD=x \
DB_SSL=false JWT_SECRET=$(openssl rand -hex 32) node scripts/tests/test-lot-email.mjs
```

## 8. DEPLOY

`app.yaml` deploys from `master`. This scheduled session may push only to
`claude/determined-turing-jzqese`, so the code is **pushed but not live**. To ship:

1. Merge `claude/determined-turing-jzqese` → `master`.
2. Deploy runs `migrations:up` (creates `lot_emails`) then starts the server.

## 9. OPEN ITEMS / NEXT

- Not verified in a real browser session (needs auth + a seeded DB); check the Log
  block and Sync panel visually after deploy.
- The Log note keeps the email text after sending (it is your Log); a future option
  could strip the command line on send.
- Optional: notify the receiver's real inbox via Resend ("You have LOT® Email from Vadik")
  — deliberately left out of v1 to keep it simple and private.
- Optional: unread badge on the Sync tab.

---

```
END OF REPORT · LOT® EMAIL v1 · GREEN BUILD · AWAITING MERGE
```
