# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-12-14 · Branch: claude/determined-turing-knhfx9
### Session Type: Scheduled run "LOT® Mail" — adopt BEST, extend (Cohort context)

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  LOT® EMAIL v1 · COMPOSE IN LOG · ARRIVE IN SYNC                 ║
║  December 14, 2026 · Scheduled run "LOT® Mail"                   ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
║  STATUS: GREEN · 18/18 ROUTE CHECKS · 0 NEW TYPE ERRORS          ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. HEADLINE

This run built on top of the previous run instead of starting from master again. It fast-forwarded the BEST branch `determined-turing-07az88` (2026-12-13), which was green on a clean clone. It then shipped item 3 from that report's NEXT list: **letters started from Cohort Connect now say where they came from.**

```
  Sync · Email
  ✉ Vadik M.   Saw you in Cohort — coffee Thursday?        2m ago
     via Cohort · 82% match
     Saw you in Cohort — coffee Thursday?
     [Reply in Log]
```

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
  LOG                          SERVER                               SYNC
  ───                          ──────                               ────
  /email to Hitomi.    ──▶  GET  /api/email/resolve        ──▶  Email · 1 new   Inbox / Sent
  See you at dinner.         POST /api/email {source?}      ──▶  ✉ Vadik M.  See you…  2m ago
  EMAIL:                     sync.emit('lot_email')         ──▶  [Reply in Log]
   TO      HITOMI TANAKA     GET  /api/email?box=sent       ◀──  → Hitomi T.  Read · 1m ago
   CONTEXT VIA COHORT · 82%  POST /api/email/:id/read
  [Send]
  ✉ Sent to Hitomi T. · 04:12

  COHORT CONNECT (System tab · LOT Community matching)
  [Email] ─▶ emailContext {to:"Hitomi T", source:"cohort:82"}
          ─▶ "/email to Hitomi T." prefilled in Log
```

- **One table** (`lot_emails`), **one command** (`/email to Name.`), **one panel** (Email in Sync).
- Members email each other only. There is no SMTP and no outside addresses.
- Sending is always explicit: nothing goes out until you press `[Send]`.
- SSE `lot_email` is delivered only to the sender and the receiver.

---

## 3. THIS SESSION'S CHANGES

| File | Change |
|------|--------|
| `migrations/20261214120000_add-lot-email-source.cjs` | **NEW** — nullable `lot_emails.source` `VARCHAR(32)`; `down` removes the column |
| `src/server/models/lot-email.ts` | `source: string \| null` attribute, optional on create |
| `src/server/routes/api.ts` | `POST /api/email` accepts `source`. Server whitelist: `cohort` or `cohort:<0–100>`. Anything else is stored as `null`, and an out-of-range percentage becomes a bare `cohort`. `source` is returned in the inbox/sent lists and the SSE payload |
| `src/shared/types/index.ts` | `LotEmailEvent.source` |
| `src/client/stores/state.ts` | `emailContext` atom `{ to, source }` |
| `src/client/components/CohortConnectWidget.tsx` | `[Email]` sets `emailContext` to `cohort:<match %>` before it prefills Log |
| `src/client/components/LogEmailComposer.tsx` | Shows `CONTEXT  VIA COHORT · 82% MATCH`. The context is sent **only while the command still names that member**: if you retype the recipient, it drops off. It is cleared after the send |
| `src/client/components/LotEmailInbox.tsx` | An opened letter shows its context line (`via Cohort · 82% match`) above the body |
| `src/client/utils/lotEmail.ts` | `emailRecipientName`, `sameRecipient`, `formatEmailSource` |
| `scripts/tests/test-lot-email.ts` | +6 cases |
| `docs/benchmark/LOT-MANIFEST.md` | LOT Mail BEST → `determined-turing-knhfx9` @ `ac5bf06f` |

Carried unchanged from 07az88: the `.gitignore` `/server/` fix, the parser, the resolver, the Inbox/Sent switch, the Read mark, the hourly flood guard (20 letters), and the `/system` help line.

---

## 4. INTEGRATIONS

**LOT Chat (Sync).** The Email panel sits above the chat and fills live over SSE. Members without chat access still see their mail. `Reply in Log` takes them back to the Log, because the Log is where every letter is written.

**Cohort Dating via LOT Community.** Cohort Connect is the matching surface for "members with shared patterns". Its `[Email]` action now passes along *why* two people are writing. The match percentage moves with the letter into both Syncs, so the first letter between two matched members explains itself. It still records the `cohort_email_initiated` signal.

---

## 5. VERIFICATION — GREEN

```
CHECK                                          RESULT
─────────────────────────────────────────────  ─────────────────────────────
yarn install --frozen-lockfile (clean clone)   PASS
yarn build (esbuild client + tsc server)       PASS
tsc --noEmit (client)                          104 errors = baseline · 0 NEW
git check-ignore on new migration              not ignored · tracked
migrations:up on fresh Postgres 16 (SSL)       PASS (full chain incl. 20261214120000)
\d lot_emails                                  source character varying(32) present
yarn test:email (Fastify inject + PG16)        18 / 18 PASS
```

New harness cases (13–18):
13. `formatEmailSource('cohort:82')` → `via Cohort · 82% match`
14. `sameRecipient('hitomi  t', 'Hitomi T')` → true
15. A send with `source: cohort:82` returns `cohort:82` in the payload.
16. A send with `source: <script>` stores `null` (whitelist).
17. A send with `source: cohort:999` stores `cohort` (range clamp).
18. The receiver's Inbox lists the letter with `source: cohort:82`.

Not verified: there was no browser click-through of Cohort → Log → Sync. The UI was checked by the build and the type check only.

---

## 6. DEPLOY STATUS

- Pushed to `claude/determined-turing-knhfx9`. Production deploys from the default branch, so **this ships when the branch is merged**. No PR was opened, because this routine does not ask for one.
- On deploy, `production:run` runs `migrations:up`, which creates `lot_emails` and then adds `source`.
- Rollback: both migrations have `down`. The client changes are additive.

---

## 7. LEXICON / DOCTRINE

- **Letter context**: one short, server-whitelisted tag saying where a letter was started. It is shown once, quietly, above the body. It is never free text, so it cannot be used to spoof a system message.
- **Context binds to the name**: the context travels only with the recipient it was created for. Changing the `/email to` line drops it, so a context can't be attached to someone else by accident.
- **Adopt, don't re-roll**: this is the first run in the series that started from the previous BEST instead of from master. *Doctrine: a scheduled feature run fast-forwards the manifest's BEST branch before it writes any code.*

---

## 8. NEXT

1. **Merge `determined-turing-knhfx9` to master.** It is a strict superset of 07az88 and every earlier LOT Mail iteration.
2. An optional notice from LOT: "You have a letter in Sync", with no content, sent once after 24h unread.
3. Thread view: group the Inbox by person, so Reply ↔ letter pairs read as one conversation.
4. Still pending: `direct_messages` has a model but no migration, and `/api/sync` never forwards `direct_message`. Retire it in favour of LOT® Email, and point Cohort's `Send message` at Email too.
