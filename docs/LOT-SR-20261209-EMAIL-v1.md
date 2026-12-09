# SESSION REPORT — LOT® EMAIL v1
## Date: 2026-12-09 · Branch: claude/determined-turing-izvxip
### Session Type: Feature — LOT® Email (Log → Sync), Cohort / Community integration

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  LOT® EMAIL v1 · SIMPLEST MAIL BETWEEN OPERATORS                 ║
║  December 9, 2026 · Scheduled run                                ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.
> Push a full .MD report after each session.

---

## 2. DESIGN — WHAT "SIMPLEST" MEANS HERE

| Decision | Choice | Why |
|---|---|---|
| Transport | Internal, operator → operator (no SMTP) | Recipients are LOT members addressed by name, not addresses. No new infra, no deliverability risk. |
| Storage | Existing `direct_messages` table, body prefixed with `✉ ` | Zero schema change, zero migration. Email and DM share one thread, so replies happen in the DM view. |
| Addressing | First name, or `First Last`, or exact email (case-insensitive) | `/email to Hitomi.` works as written. Ambiguity returns candidate names instead of guessing. |
| Compose surface | Primary Log editor | Matches the existing slash-command grammar (`/qi`, `/scan`, `/story`). |
| Send | Explicit **Send** button in an `EMAIL:` block | Log autosaves while typing, so a keystroke trigger would fire before the body exists. One button, no accidental sends. |
| Delivery surface | **LOT® Email** list at the top of Sync, live via SSE | "New messages appear in Sync." |

---

## 3. USER FLOW

```
LOG                                        SYNC (Hitomi)
─────────────────────────────────          ─────────────────────────────────
/email to Hitomi. Dinner Thursday?         LOT® Email
                                           ✉ Vadik   Dinner Thursday?   NEW
EMAIL:                                       │
  TO     Hitomi                              └─ click → /dm/<sender> (reply)
  BODY   Dinner Thursday?
  [Send]  DELIVERED TO HITOMI … · SYNC
```

Grammar (parsed by `src/client/utils/lotEmail.ts`):

```
/email to Hitomi. <body>
/email to Hitomi Tanaka: <body>
/email Hitomi
<multi-line body on following lines>
```

The recipient ends at the first `.` `:` `,` or end of line. The body is everything after it.

---

## 4. CHANGES

| File | Change |
|---|---|
| `src/server/routes/api.ts` | **+** `POST /api/email` (resolve recipient → store `✉ `-prefixed DM → SSE `lot_email` + `direct_message` → `lot_email_sent` log event). **+** `GET /api/email` mailbox (last 30, sent + received, with names). **+** SSE forwarding for `direct_message` / `lot_email`, delivered **only to sender and receiver**. |
| `src/client/utils/lotEmail.ts` | **New.** Pure `/email` parser. |
| `src/client/components/LotMail.tsx` | **New.** Sync mailbox: up to 8 latest, `NEW` marker (per-browser last-seen), click to open the DM thread, live SSE prepend. |
| `src/client/components/Sync.tsx` | Renders `<LotMail />` above chat. Also shown to members without chat access, so everyone receives mail. |
| `src/client/components/Logs.tsx` | `EMAIL:` draft block (TO / BODY / Send / status) in the primary editor. Prefill consumer. `/email` added to `/system` help. |
| `src/client/components/CohortConnectWidget.tsx` | **Cohort dating hook:** new **Email** button prefills Log with `/email to <First Last>. ` and records a `cohort_email_initiated` signal. **Send message** now opens the private DM thread instead of public Sync. |
| `src/client/stores/state.ts` | `logComposePrefill` atom (Cohort → Log handoff). |
| `src/client/queries.ts` | `useLotEmails`, `useSendLotEmail`. |

---

## 5. BUG FOUND AND FIXED

**Live direct messages were never delivered.** `POST /direct-messages` emitted
`sync.emit('direct_message', …)`, but the SSE `/api/sync` switch had no case for it, so
`DirectMessageThread` only showed new messages after a reload. The new case forwards
`direct_message` and `lot_email` to the two parties only. Live DMs now work.

---

## 6. SECURITY NOTES

- Mail SSE is scoped per user (`senderId` / `receiverId` check). It is never broadcast.
- LIKE wildcards (`%`, `_`, `\`) in the name are escaped, so `/email to %` can't enumerate users.
- An ambiguous name returns at most 6 candidates as `{id, name}` so a future picker can choose. Email addresses never leave the server.
- Body is capped at 2000 characters, the same limit as DMs.
- Self-send is excluded from recipient resolution.

---

## 7. VERIFICATION

| Check | Result |
|---|---|
| `yarn build` (client esbuild + server tsc) | **GREEN** (only the pre-existing duplicate-key warnings in `badges.ts`) |
| `tsc -p tsconfig.server.json` | 0 errors |
| `tsc -p tsconfig.json` (client) | No new errors (pre-existing errors in Logs/Sync lines untouched by this change) |
| Parser cases | `/email to Hitomi. See you` → `{Hitomi, "See you"}` · `/email to Hitomi Tanaka: …` → full name · multi-line body ✓ · `/email to` → null · `/emailing x` → null |
| Live end-to-end (DB + two sessions) | **NOT RUN.** No Postgres in the scheduled container. Verify on staging: send from A, confirm it appears live in B's Sync. |

---

## 8. DEPLOYMENT STATUS

- Pushed to `claude/determined-turing-izvxip`.
- `app.yaml` deploys from `master`. This run may push only to its session branch, so
  **production deploy needs a merge to master** (PR or Ship).
- No migration required.

---

## 9. KNOWN GAPS / NEXT

1. `/community` ("View all N members" link in Cohort Connect) has no route in the app.
   It's a pre-existing dead link. A minimal Community page listing cohort matches with an
   **Email** action is the natural v2.
2. The unread marker is per-browser (localStorage), not server-side read receipts.
3. No outbound email notification ("you have LOT® mail"). `src/server/utils/email.ts`
   could send one through the existing mailer as an opt-in v2.
4. If two members share a first name, the sender must add a last name. The error lists the candidates.

---

```
END OF REPORT · LOT-SR-20261209-EMAIL-v1
```
