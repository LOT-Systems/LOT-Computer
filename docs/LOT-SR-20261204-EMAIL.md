# LOT-SR-20261204 · LOT® EMAIL v1 · CONSOLIDATION

```
SESSION        LOT-SR-20261204-EMAIL
DATE           2026-12-04
BRANCH         claude/determined-turing-4st3zr
BASE           claude/determined-turing-y7x21y (manifest BEST)
MODE           Scheduled routine · Design → Develop → Deploy
BUILD          GREEN (yarn build · exit 0)
SERVER TSC     GREEN (tsc -p tsconfig.server.json --noEmit · 0 errors)
TESTS          14/14 PASS (scripts/tests/test-email-command.ts)
MIGRATIONS     NONE (reuses direct_messages)
DEPLOY         PUSHED TO BRANCH · production deploys on merge to master
```

---

## 1. Directive

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. Situation: branch sprawl

LOT® Email is already built. This routine has run about 20 times since
2026-11-16, and each run pushed its own `claude/determined-turing-*` branch.
**None of these branches is merged to master.** Two lineages now exist:

| Lineage | Head | Strengths |
|---------|------|-----------|
| A (kavke5 → e91wxp → y7x21y) | `868e403f` | Manifest BEST · Sync tab ● unread · shared mail-seen state · Cohort "View all" |
| B (2g6aa2, fresh rebuild) | `5a9fbbdf` | Parser tests · `/dm/:userId` hard-reload fix · ambiguity candidate buttons |

Rebuilding the feature again would add a 21st copy. This session **consolidates**
instead. It takes lineage A, folds in the two unique fixes from lineage B, and
updates the manifest so there is one ship candidate.

## 3. System (unchanged design, recap)

```
LOG  ──"/email to Hitomi."──►  POST /api/email  ──►  direct_messages
                                     │
                                     └─ SSE direct_message (sender + receiver only)
                                                │
SYNC ◄── Mail inbox + tab ● unread ◄────────────┘
  └─ row ► /dm/:userId thread (reply in place)

COHORT (LOT Community · Dating) ── [Email] ──► /dm/:userId
```

- **Log**: `/email to Hitomi.` on any line. The rest of the log is the body.
  `/mail` and `Name K:` inline forms also work. Sending takes one click, and
  autosave never sends. After the send, `/email` becomes `✉`, so the entry
  stays a journal record and cannot fire twice.
- **Server**: case-insensitive name match. LIKE wildcards are escaped. If two
  members share the name, the server returns `409` with candidates, so you add a
  last initial. The server never guesses. Self-send and suspended members are
  blocked. The limit is 30 sends per hour, and every send writes a
  `direct_message_sent` log with `channel: 'email'`.
- **Sync (LOT Chat)**: a Mail section shows one row per correspondent. The Sync
  tab shows a ● for unread mail. Delivery is realtime over SSE, and only the
  sender and receiver receive the event.
- **Cohort Dating**: the member card has an Email action that opens the private
  1:1 thread with that cohort match.

## 4. This session's changes

| # | Change | File |
|---|--------|------|
| C1 | Base reset to manifest BEST `y7x21y`. | — |
| C2 | **Fix:** a hard reload of `/dm/:userId` returned 404. The SPA route was missing from `KNOWN_CLIENT_ROUTES`. Ported from 2g6aa2. | `src/server/index.ts` |
| C3 | **New:** 14 parser checks covering the directive form, inline colon and dash, a mid-log command, Unicode names, case, URL false-positives, and sent-mark disarming. | `scripts/tests/test-email-command.ts` |
| C4 | Manifest: LOT Mail BEST moves to `determined-turing-4st3zr`. | `docs/benchmark/LOT-MANIFEST.md` |

## 5. Verification

```
npx esr scripts/tests/test-email-command.ts   14/14 PASS
yarn build                                    exit 0 (client + server)
tsc -p tsconfig.server.json --noEmit          0 errors
```

Not verified: a live end-to-end send against Postgres, because the routine
container has no database. First production check: type `/email to <member>.`
in Log, press Send, and confirm that the recipient's Sync tab shows ● and a Mail
row within about 1s. Then reload `/dm/<id>` and confirm it no longer returns 404.

## 6. Deploy: ACTION REQUIRED

Production deploys on push to `master` (`app.yaml`). This routine may push only
its own session branch, so **the feature cannot ship until a human merges it.**

**Recommendation:**
1. Merge `claude/determined-turing-4st3zr` to master. It needs no migration and
   no new environment variables.
2. Delete the stale `claude/determined-turing-*` email branches.
3. Retarget or pause this routine. The build is done, and further runs only
   produce duplicate branches. A good next directive is one v2 item at a time
   (see §7).

## 7. v2 candidates (not built)

- Persistent read state (a `readAt` column) so unread survives devices.
- Subject line: `/email to Hitomi re: Friday`.
- Opt-in external nudge ("You have LOT® Email from X") via the existing Resend
  pipeline (`src/server/utils/email.ts`).
- Cohort-aware tie-break on ambiguous names (prior correspondents, same city).

## 8. Lexicon

- **Consolidate, don't rebuild**: when a routine's feature exists on an
  unmerged branch, the next run improves that branch and does not start over.
- **Never guess**: when a name is ambiguous, the server returns candidates and
  the human picks one.
- **Sent mark**: `✉ to Name.` replaces the command, so a log can't send twice.
