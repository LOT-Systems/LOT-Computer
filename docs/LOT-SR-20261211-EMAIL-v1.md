# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-12-11 · Branch: claude/determined-turing-6a5qz3
### Session Type: Feature build — simplest LOT® Email (Log → Sync → Cohort)

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  LOT® EMAIL v1 · COMPOSE IN LOG · ARRIVE IN SYNC                 ║
║  December 11, 2026 · Scheduled run                               ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with Lot Chat (Sync) and Cohort Dating through LOT Community.
> Push a full .MD report after each session.

---

## 2. DESIGN — ONE TABLE, ONE COMMAND, ONE INBOX

```
  LOG                         SERVER                          SYNC
  ───                         ──────                          ────
  /email to Hitomi.   ──▶  GET  /api/email/resolve  ──▶  TO  HITOMI TANAKA
  See you at dinner.        POST /api/email          ──▶  lot_emails row
  [Send]                    sync.emit('lot_email')   ──▶  SSE → receiver only
  ✉ Sent to Hitomi T.                                    ✉ Vadik M.  See you…   2m ago
                                                          [Reply in Log] ─┐
  COHORT CONNECT                                                         │
  [Email] ─▶ "/email to Hitomi T." dropped into Log ◀────────────────────┘
```

Principles held:
- **Member-to-member only.** No outbound SMTP, no external addresses. LOT® Email is internal mail between joined LOT members.
- **Explicit send.** The Log command never fires while typing. It renders an `EMAIL:` block with a `[Send]` button.
- **Log is the record.** After sending, the Log keeps a `✉ Sent to Hitomi T. · 14:32` receipt line. The receipt also locks the composer, so the same letter can't go out twice.
- **Private delivery.** The SSE `lot_email` event goes only to the sender's and receiver's connections. It is never broadcast.

---

## 3. COMMAND GRAMMAR

| Log text                                        | Recipient   | Body                          |
|-------------------------------------------------|-------------|-------------------------------|
| `/email to Hitomi.` + lines below               | Hitomi      | the other lines of the log    |
| `/email to Hitomi K. Coffee at 9?`              | Hitomi K…   | `Coffee at 9?`                |
| `/email to Hitomi: hi`                          | Hitomi      | `hi`                          |

- The recipient ends at the first `.` or `:`. Without one, the rest of the line is read as the name.
- Name resolution: first name, or first name + last-name prefix, case-insensitive. It searches joined members only, excludes you, and returns at most 5 matches ordered by most recently seen.
- Several matches give `SELECT RECIPIENT` with one button per match. No matches give `NO MEMBER "X"`.
- `/system` help now lists `/email to Name.`.

---

## 4. CHANGES

| File | Change |
|------|--------|
| `migrations/20261211120000_add-lot-emails.cjs` | **NEW** `lot_emails` table (id, senderId, receiverId, body, readAt, timestamps) + 2 indexes |
| `src/server/models/lot-email.ts` | **NEW** Sequelize model `LotEmail` |
| `src/server/models/index.ts` | Register `LotEmail` |
| `src/server/routes/api.ts` | `GET /api/email/resolve`, `GET /api/email`, `POST /api/email`, `POST /api/email/:id/read`; SSE `lot_email` case (only the two parties receive it) |
| `src/shared/types/index.ts` | `LotEmailEvent`, `LotEmailParty`, `SyncEvents.lot_email` |
| `src/client/utils/lotEmail.ts` | **NEW** pure parser `parseEmailCommand` + `buildEmailCommand` |
| `src/client/components/LogEmailComposer.tsx` | **NEW** `EMAIL:` block under the Log entry: resolve, preview, send, receipt |
| `src/client/components/LotEmailInbox.tsx` | **NEW** inbox at the top of Sync: unread `✉`, open = mark read, Reply in Log |
| `src/client/components/Logs.tsx` | Mount composer; `appendLine` helper; consume `logPrefill` in primary editor; `/system` help line |
| `src/client/components/Sync.tsx` | Inbox above chat, **also shown to members without chat access** |
| `src/client/components/CohortConnectWidget.tsx` | `[Email]` action per cohort match → prefill Log, `cohort_email_initiated` signal |
| `src/client/stores/state.ts` | `logPrefill` atom (Cohort/Sync → Log hand-off) |
| `src/client/queries.ts` | `useLotEmails`, `resolveEmailRecipient`, `useSendLotEmail`, `useMarkLotEmailRead` |

Guards:
- Body is capped at 4000 characters.
- You can't email yourself.
- The recipient must be a joined member.
- Each sender can send at most **20 letters per hour** (`429` → `HOURLY LIMIT REACHED`).
- Only the receiver can mark a letter read.

---

## 5. INTEGRATIONS

**Sync (LOT Chat).** The inbox sits at the top of Sync, above the chat input. New letters arrive live: the SSE `lot_email` event invalidates the inbox query. The unread count shows as `Email · N new`. `Reply in Log` sends the user back to Log with `/email to <Name>.` already typed. Members without chat access still see their mail.

**Cohort Dating via LOT Community.** Each expanded match in Cohort Connect (System tab, shared-pattern matching) now has an `[Email]` button. It puts `/email to Hitomi T.` into the primary Log editor and switches to Log, so a cohort introduction becomes a one-line letter. Each use records the `cohort_email_initiated` intention signal (userId, similarity, hour).

> Note: the codebase has no separate "dating" module. Cohort Connect is the existing matching surface ("members with shared patterns"), so that is where the Email action went.

---

## 6. VERIFICATION — GREEN

```
CHECK                                     RESULT
────────────────────────────────────────  ──────
yarn build (client esbuild + server tsc)  PASS
tsc --noEmit (client)                     104 errors before = 104 after · 0 NEW
parser unit cases                         7 / 7 PASS
migration up on fresh Postgres 16         PASS (full chain, 22 migrations)
route harness (Fastify inject + PG16)     13 / 13 PASS
```

Route harness cases:
- `resolve "Hitomi."` returns 2 joined members (Tanaka, Kato). The unjoined "Hitomi Ghost" is excluded.
- `resolve "Hitomi T"` returns only Tanaka.
- Resolving your own name returns no match.
- An empty body returns 400. Emailing yourself returns 400.
- Sending returns 200 and emits `lot_email` with the right receiverId.
- The receiver's inbox shows 1 unread letter with the sender's name.
- A non-receiver's mark-read updates 0 rows. The receiver's mark-read updates 1, and unread then reads 0.
- The sender's inbox stays empty: sent letters live in the sender's Log receipts.
- The 21st letter in one hour returns 429.

Not verified: there was no browser click-through of the Log → Sync flow. The UI was checked only by the build and the type check.

---

## 7. DEPLOY STATUS

- Pushed to `claude/determined-turing-6a5qz3`. Production deploys from the default branch, so **this ships when the branch is merged**.
- `migrations:up` runs as part of `production:run`, which creates `lot_emails` on deploy.
- Rollback: the migration's `down` drops `lot_emails`. The client code is additive only.

---

## 8. LEXICON

- **LOT® Email**: a member-to-member letter. It is written in Log, arrives in Sync, and has no threads, folders or attachments.
- **Receipt line**: `✉ Sent to <Name> · HH:MM`. It is the Log's permanent record of a letter, and it locks the composer for that letter.
- **Prefill**: the `logPrefill` hand-off from any surface into the primary Log editor.

## 9. NEXT

1. Optional outbound notice: one plain email from LOT saying "You have a letter in Sync", with no content, sent only after 24h unread.
2. A Sent view in Sync, which `GET /api/email?box=sent` would make cheap.
3. Cohort context line in letters started from Cohort Connect (e.g. `via Cohort · 82% match`).
4. A pre-existing finding: `direct_messages` has a model but **no migration**, and the `direct_message` SSE event is never forwarded by `/api/sync`. Worth fixing or retiring in favour of LOT® Email.
