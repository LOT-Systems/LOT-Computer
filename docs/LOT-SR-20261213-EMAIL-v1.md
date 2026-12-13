# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-12-13 · Branch: claude/determined-turing-07az88
### Session Type: Scheduled run — adopt, repair, extend (Log → Sync → Cohort)

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  LOT® EMAIL v1 · COMPOSE IN LOG · ARRIVE IN SYNC                 ║
║  December 13, 2026 · Scheduled run "LOT® Mail"                   ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
║  STATUS: GREEN · 12/12 ROUTE CHECKS · 0 NEW TYPE ERRORS          ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. HEADLINE

**The previous BEST branch (`determined-turing-6a5qz3`, 2026-12-11) fails to build on a fresh clone.**

Its report lists `src/server/models/lot-email.ts`, but the file was never committed. `.gitignore` line 50 has the rule `server/`, which hides compiled output. It also matches **any** directory named `server`, including `src/server/`. Existing models were tracked before that rule was added, so only new server files are hidden. Git ignores them silently, and the build passed only in the authoring container.

Fix: the rule is now `/server/` (repo root only). The model is restored and tracked. The build is green on a clean checkout.

> This trap applies to **every** new file under `src/server/`, so it may also explain other "green locally, red after merge" iterations in the self-assembly series.

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with Lot Chat (Sync) and Cohort Dating through LOT Community.
> Push a full .MD report after each session.

---

## 2. SYSTEM (as shipped on this branch)

```
  LOG                         SERVER                              SYNC
  ───                         ──────                              ────
  /email to Hitomi.   ──▶  GET  /api/email/resolve      ──▶  Email · 1 new   Inbox / Sent
  See you at dinner.        POST /api/email              ──▶  ✉ Vadik M.  See you…   2m ago
  [Send]                    sync.emit('lot_email')       ──▶  [Reply in Log]
  ✉ Sent to Hitomi T.       GET  /api/email?box=sent  ◀NEW   → Hitomi T.  Read · 1m ago
                            POST /api/email/:id/read
  COHORT CONNECT (System tab · LOT Community matching)
  [Email] ─▶ "/email to Hitomi T." prefilled in Log
```

- **One table** (`lot_emails`), **one command** (`/email to Name.`), **one panel** (Email in Sync).
- Members email each other only. There is no SMTP and no outside addresses.
- Sending is always explicit: the Log shows an `EMAIL:` block, and nothing goes out until you press `[Send]`.
- The SSE `lot_email` event goes only to the sender and the receiver.

---

## 3. THIS SESSION'S CHANGES

| File | Change |
|------|--------|
| `.gitignore` | `server/` → `/server/`, so new `src/server/**` files can be committed again |
| `src/server/models/lot-email.ts` | **RESTORED + TRACKED**: Sequelize `LotEmail` model (uuid id, senderId, receiverId, body, readAt, timestamps) |
| `src/server/routes/api.ts` | `GET /api/email?box=sent` (letters you sent, with `to` and `readAt`). The unread count is now a real `COUNT(*)`, not a count over the latest 50. The response also carries `box` |
| `src/client/queries.ts` | `useSentLotEmails`, plus an optional `to` on `LotEmailRecord` |
| `src/client/components/LotEmailInbox.tsx` | `Inbox / Sent` switch. Sent rows show `→ Name`, with a `Read ·` mark once the recipient opens the letter. `Write again in Log` prefills `/email to Name.`. The SSE event refreshes Sent when you are the sender. The panel shows if either box has letters |
| `scripts/tests/test-lot-email.ts` | **NEW** route harness: Fastify inject against real Postgres |
| `package.json` | `yarn test:email` |
| `docs/benchmark/LOT-MANIFEST.md` | LOT Mail BEST → `determined-turing-07az88` |

Carried from 6a5qz3, unchanged: the migration, the parser, the Log composer, the Cohort `[Email]` action, the `logPrefill` hand-off, and the `/system` help line.

---

## 4. INTEGRATIONS

**LOT Chat (Sync).** The Email panel sits above the chat. New letters arrive live over SSE. Members without chat access still get their mail. `Reply in Log` takes them back to the Log, because the Log is where every letter is written.

**Cohort Dating via LOT Community.** Cohort Connect (System tab) is the existing matching surface for "members with shared patterns". Each match has an `[Email]` button. It prefills `/email to Hitomi T.` in Log and records the `cohort_email_initiated` signal. A match becomes a one-line letter, and that letter then appears in both people's Sync.

---

## 5. VERIFICATION — GREEN

```
CHECK                                          RESULT
─────────────────────────────────────────────  ──────────────────────────
yarn build (esbuild client + tsc server)       PASS  (was FAIL on 6a5qz3 clean clone: TS2307 lot-email.js)
tsc --noEmit (client)                          104 errors = baseline · 0 NEW
git ls-tree HEAD contains models/lot-email.ts  PASS
migrations:up on fresh Postgres 16 (SSL)       PASS  (full chain incl. 20261211120000_add-lot-emails)
yarn test:email (Fastify inject + PG16)        12 / 12 PASS
```

Harness cases:
1. Parsing `/email to Hitomi.` with a body line → to=`Hitomi`, body=`See you at dinner.`
2. Resolving `Hitomi.` → 2 joined members. The unjoined "Hitomi Ghost" is excluded.
3. Resolving `Hitomi T` → Tanaka only.
4. Send → 200.
5. Emailing yourself → 400.
6. The Sent box lists 1 letter to Hitomi. **(new)**
7. The Sent box shows unread = 0. **(new)**
8. The sender's Inbox is empty.
9. The receiver's Inbox has 1 unread letter from Vadik.
10. A mark-read by someone other than the receiver updates 0 rows.
11. The receiver's mark-read updates 1 row.
12. The sender sees `readAt` (the Read mark) in the Sent box. **(new)**

Not verified: there was no browser click-through of the Log → Sync UI. The UI was checked by the build and the type check only.

---

## 6. DEPLOY STATUS

- Pushed to `claude/determined-turing-07az88`. Production deploys from the default branch, so **this ships when the branch is merged** (no PR opened; this run was not asked to open one).
- On deploy, `production:run` runs `migrations:up`, which creates `lot_emails`.
- Rollback: the migration's `down` drops the table. The client changes are additive only.

---

## 7. LEXICON / DOCTRINE

- **Ignore-shadow**: a source file hidden by an unanchored `.gitignore` rule. It builds locally and is missing on every clone. *Doctrine: a self-assembly run checks `git ls-tree HEAD` for each new file before it calls itself green.*
- **Sent box**: the sender's own view of letters that went out. The `Read ·` mark is the only receipt LOT® Email gives. There are no typing indicators and no delivery ticks.

---

## 8. NEXT

1. **Merge this branch and stop re-rolling.** Every scheduled run since 2026-11-29 has rebuilt Email v1 from master on a new branch. Merging would let later runs build on top of it.
2. Optional notice from LOT: "You have a letter in Sync", with no content, sent once after 24h unread.
3. A `via Cohort · 82% match` context line on letters started from Cohort Connect. This needs one nullable `source` column.
4. Still pending from earlier reports: `direct_messages` has a model but no migration, and `/api/sync` never forwards `direct_message`. Retire it in favour of LOT® Email.
