# SESSION REPORT — LOT® EMAIL v1 · CONSOLIDATION
## Date: 2026-12-01 · Branch: claude/determined-turing-e91wxp
### Session Type: Scheduled routine — LOT® Email (Log → Sync → Cohort)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® EMAIL v1 · "/email to Hitomi."                            ║
║  December 1, 2026 · Scheduled routine                           ║
║  Status: GREEN BUILD · PUSHED TO BRANCH · NOT YET MERGED        ║
╚══════════════════════════════════════════════════════════════════╝
```

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. WHAT THIS SESSION DID

This routine has run many times, and each run pushed its own
`claude/determined-turing-*` branch. This session didn't start over. It
**adopted the newest iteration** (`determined-turing-kavke5`, 2026-11-30,
already based on current `master`) by fast-forwarding to it. It then
re-verified that iteration and fixed the one item still open on the
Community side.

| Step | Result |
|------|--------|
| Survey prior iterations (by commit date) | Newest = `kavke5` `36dd019b`, ancestor check vs `master`: OK |
| Fast-forward onto this branch | Clean, no conflicts |
| Fix Known-Limit #5 (dead `/community` link) | Done, see §3 |
| Refresh stale LOT Mail notes (About row, LOT-MANIFEST) | Done |
| Green gate | GREEN, see §4 |

## 3. CHANGES THIS SESSION

| File | Change |
|------|--------|
| `src/client/components/CohortConnectWidget.tsx` | "View all N members" used to navigate to `/community`, a route the client router doesn't define. It now expands the cohort list in place, and **Show top 5** collapses it again. Every member then has **Send message**, which opens the private Mail thread (`/dm/:userId`). |
| `src/client/components/About.tsx` | The LOT Mail row named the superseded branch `relaxed-hamilton-eRBVA` and a MailWidget that was never built. It now describes the system as it actually ships. |
| `docs/benchmark/LOT-MANIFEST.md` | LOT Mail BEST row and ship queue → `determined-turing-e91wxp` |
| `docs/LOT-SR-20261201-EMAIL.md` | This report |

Carried in from `kavke5` (unchanged, re-verified):

```
 LOG                         SERVER                         SYNC
 Thinking of the tea house.  POST /api/email                Mail
 /email to Hitomi.     ──▶   resolve "Hitomi" → user  ──▶   Hitomi K.  → Thinking of…
 [MAIL: To Hitomi] [Send]    direct_messages row            click → /dm/:id (thread)
 ✉ to Hitomi.  (log marked)  SSE direct_message (2 parties)
                                                            COHORT CONNECT (Community)
                                                            Send message → /dm/:id
```

- `src/client/utils/emailCommand.ts`: parser plus the `✉` mark
- `src/client/components/Logs.tsx`: `MAIL:` compose block and Send. Also fixes the autosave race that could blank a log right after an immediate save.
- `src/client/components/MailInbox.tsx`, `Sync.tsx`: Sync → Mail inbox
- `src/server/routes/api.ts`: `POST /api/email` and `GET /api/email/inbox`. SSE `direct_message` events go to the sender and receiver only.
- No migration. It reuses the existing `direct_messages` table.

## 4. VERIFICATION

| Check | Result |
|-------|--------|
| `tsc --noEmit -p tsconfig.server.json` | **0 errors** |
| `tsc --noEmit -p tsconfig.json` (client) | 104 errors, **identical to `master` baseline (104)**, 0 new |
| `yarn build` (client + server) | **GREEN** |
| Parser smoke (6 cases + mark/re-parse) | PASS: `/email to Hitomi.` → `{to:"Hitomi", body:"Thinking of the tea house."}`; plain text → `null`; marked `✉ to Hitomi.` re-parses to `null` (no double send) |

Not re-run this session: the Postgres + Playwright E2E matrix from the
2026-11-30 session (11 API cases, SSE privacy, browser compose→Sync). The
server/API code it covered is byte-identical here.

## 5. DEPLOYMENT STATUS

- Pushed to `claude/determined-turing-e91wxp`. **Not merged and no PR opened.** The routine isn't authorized to do either.
- Production deploys from `master`. Merging this branch ships LOT® Email, and no migration is needed.
- **Recommendation:** ship this branch and prune the older `determined-turing-*` email iterations. They are superseded, and new daily copies only add noise.

## 6. KNOWN LIMITS / NEXT

1. Unread state is per browser (localStorage). Syncing it across devices needs a `readAt` column and a migration.
2. Name lookup is first name plus an optional last-name prefix. Members with no first name can only be reached from Cohort.
3. Messages stay inside LOT. Outbound internet email isn't supported.
4. The 30-per-hour limit is held in memory per process.

## 7. LEXICON

- **Adopt, don't re-roll**: when a routine repeats, build on the newest green iteration instead of writing a fresh one.
