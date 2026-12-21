# LOT-SR-20261221 · LOT® Email v1

**Session:** Scheduled routine "LOT® Mail" · 2026-12-21 04:02 UTC
**Branch:** `claude/determined-turing-obx271`
**Status:** GREEN — client + server build pass, zero new type errors, end-to-end verified against a real Postgres 16

---

## 1. Directive

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command `/email to Hitomi`. New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. What shipped

| Surface | Behavior |
|---|---|
| **Log** | Typing `/email to Hitomi` on any line opens an inline `EMAIL:` block. Lines **after** the command are the message; text above it stays private Log. Inline form `/email to Hitomi K: see you at 8` also works. |
| **Recipient resolve** | First name, case-insensitive; optional last name or last initial (`Hitomi K`) narrows it. One match is auto-selected; several show as choices; none shows `NO COMMUNITY MEMBER NAMED …`. |
| **Send** | One button. On success the command line is rewritten in place to `✉ Sent to Hitomi Kato · 4:12 AM`. The log keeps a record and can't send the same email twice. |
| **Sync** | A new `Mail` section sits between the chat input and the chat stream: `✉ Name  body  time  Reply`, plus an `N new` counter. Mail arrives live over SSE. Clicking an unread email marks it read. `Reply` / `Write` opens Log with `/email to <Name> <Initial>` prefilled. |
| **Cohort dating** | The Cohort widget (LOT Community matches) gets an `Email` button next to `Send message`. It prefills `/email to <Name>` in Log and records the `cohort_email_initiated` signal. |
| **/system** | The help screen now lists `/email to X`. |

Screenshots (from the real app on a local DB): `docs/releases/lot-email/01-log-compose.png`, `02-sync-mail.png`, `03-reply-in-log.png`.

## 3. Architecture

```
Log ("/email to Hitomi")
  └─ LotEmailComposer ── GET  /api/emails/recipients?q=Hitomi
                      └─ POST /api/emails ──► lot_emails row
                                           ├─► Log event "email_sent"
                                           └─► sync.emit('lot_email')
                                                 └─ SSE /api/sync: only to sender + receiver
Sync
  └─ LotMail ── GET /api/emails (latest 50, inbox + sent, unread count)
            └─ POST /api/emails/:id/read (receiver only)
            └─ Reply → stores.lotEmailDraft → Log
Cohort widget → Email → stores.lotEmailDraft → Log
```

### Files

| File | Change |
|---|---|
| `migrations/20261221120000_add-lot-emails.cjs` | New `lot_emails` table (id, senderId, receiverId, body, source, readAt, timestamps), with indexes on (receiverId, createdAt) and (senderId, createdAt). Safe to re-run. |
| `src/server/models/lot-email.ts` | Sequelize model `LotEmail` |
| `src/server/models/index.ts` | Registers the model |
| `src/server/routes/api.ts` | Four endpoints plus the SSE `lot_email` case, which goes only to the two participants |
| `src/shared/types/index.ts` | `LotEmail`, `PublicLotEmail`, `LotEmailPerson`, and `lot_email` in `SyncEvents` |
| `src/client/utils/lotEmail.ts` | Pure parser (`parseEmailCommand`), `buildEmailDraft`, `sentMarker` |
| `src/client/components/LotEmailComposer.tsx` | The `EMAIL:` block in Log |
| `src/client/components/LotMail.tsx` | The Mail section in Sync |
| `src/client/components/Logs.tsx` | Mounts the composer, takes in the draft, adds the `/system` help line |
| `src/client/components/Sync.tsx` | Mounts `<LotMail />` |
| `src/client/components/CohortConnectWidget.tsx` | `Email` button |
| `src/client/queries.ts`, `src/client/stores/state.ts` | Hooks and the `lotEmailDraft` atom |

### Access and safety
- **LOT Community = Sync-eligible members:** Admin, R&D, Usership, Onyx, Legacy. Suspended accounts are excluded. The same group is gated for sending, receiving, lookup and the inbox, so a member can't email outside it or list who is in it.
- Lookup returns at most 5 people, with id, first name and last name only. Email addresses are never exposed.
- Body is capped at 4000 characters. Each sender can send 20 emails per hour (kept in memory). Self-send is blocked.
- SSE mail events go only to the sender and receiver. They are never broadcast.
- Only the receiver can mark an email read.

## 4. Verification

| Check | Result |
|---|---|
| `yarn build` (client esbuild + server tsc) | PASS |
| `tsc --noEmit` (client) vs. baseline | 0 new errors. The 104 remaining errors are pre-existing. |
| `tsc --noEmit -p tsconfig.server.json` | 0 errors |
| Migration on fresh Postgres 16 (all 22 migrations) + second run of the new one | PASS, safe to re-run |
| API: resolve `Hitomi.` → 2 matches, `Hitomi K` → 1, a non-community user → 0 | PASS |
| API: send, self-send 400, non-community recipient 404, non-community inbox 403 | PASS |
| API: sender can't mark read (404), receiver can; unread count goes 1 → 0 | PASS |
| SSE: the receiver gets `lot_email`, a third non-community user gets nothing | PASS |
| `email_sent` Log event written | PASS |
| Browser (Playwright): Log compose → pick between 2 Hitomis → Send → marker saved by autosave → log moves down the list | PASS |
| Browser: Sync Mail shows `N new`, live arrival with no refresh, click marks read | PASS |
| Browser: Reply → `/log` prefilled `/email to Vadik M` → composer resolves the recipient | PASS |

### Bugs found and fixed during the session
1. **The log got deleted after Send.** The first version saved the "✉ Sent" marker immediately. That raced the 7s debounced autosave: once the server echoed the save, the stale debounced value (`""`) was written back and the server deleted the empty log. **Fix:** the marker is set locally only, and the normal autosave (or the save on unmount / tab switch) persists it.
2. **The Reply draft was overwritten.** Log's mount-time server-sync effect reset the injected draft to the empty server text. **Fix:** the draft is applied one tick after mount.

## 5. Deploy notes
- `production:run` already runs `migrations:up`, so `lot_emails` is created on the next deploy. No new env vars are needed.
- Pre-existing finding, not fixed: the `direct_messages` table used by `/dm/:userId` has **no migration** in `migrations/`. Unless it was created by hand in production, the DM thread endpoints will fail. LOT Email does not depend on it.

## 6. Kept simple on purpose (next candidates)
- No subjects, threads, attachments or outbound internet email. This is internal LOT mail only.
- `source` is stored (`log` / `sync` / `cohort`), but every email sent today records `log`, because cohort and reply drafts are composed in Log too. Tagging cohort-originated drafts would make it possible to measure cohort-dating conversion.
- The unread count could appear on the `Sync` tab button.
- The hourly limit is per process (in memory). It would move to Redis or the DB if the app scales beyond one node.
