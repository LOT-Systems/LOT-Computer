# LOT-SR-20261207 · LOT® EMAIL v1 · COMMUNITY GATE

```
SESSION        LOT-SR-20261207-EMAIL
DATE           2026-12-07
BRANCH         claude/determined-turing-nl4m7h
BASE           claude/determined-turing-4st3zr (manifest BEST, fast-forwarded)
MODE           Scheduled routine · Design → Develop → Deploy
BUILD          GREEN (yarn build · exit 0)
SERVER TSC     GREEN (tsc -p tsconfig.server.json --noEmit · 0 errors)
TESTS          14/14 PASS (scripts/tests/test-email-command.ts)
MIGRATIONS     NONE (reuses direct_messages)
DEPLOY         PUSHED TO BRANCH · production deploys only on merge to master
```

---

## 1. Directive

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. Situation

LOT® Email is already built and has been for weeks. This routine has now run
about 30 times, and every run pushed its own `claude/determined-turing-*`
branch. **None of them is merged to master**, so nothing has reached
production. The 2026-12-06 run (`sqowsh`) rebuilt the feature from scratch
again, which made a second, competing lineage.

This session follows the doctrine "consolidate, don't rebuild". It
fast-forwarded onto the manifest BEST (`4st3zr`). It then ported the one
material gap that `sqowsh` had covered and `4st3zr` had not: **the LOT
Community gate**.

## 3. System (current)

```
LOG  ──"/email to Hitomi."──►  POST /api/email ──[LOT Community gate]──► direct_messages
                                     │
                                     └─ SSE direct_message (sender + receiver only)
                                                │
SYNC ◄── Mail inbox + tab ● unread ◄────────────┘
  └─ row ► /dm/:userId thread (reply in place)

COHORT (LOT Community · Dating) ── [Email] ──► /dm/:userId
```

| Surface | Behaviour |
|---------|-----------|
| **Log** | Write `/email to Hitomi.` on any line, and the rest of the entry becomes the body. Sending takes one click, and autosave never sends. After the send, the command turns into `✉ to Hitomi.`, so the entry can't fire twice. |
| **Server** | Matches names case-insensitively and escapes LIKE wildcards. When a name is ambiguous it returns `409` with candidates and never guesses. Limit: 30 sends per hour. Every send writes a `direct_message_sent` log with `channel: 'email'`. |
| **Sync (LOT Chat)** | A Mail section shows one row per correspondent, and the Sync tab shows ● for unread mail. Delivery is realtime over SSE, and only the two parties receive the event. |
| **Cohort Dating** | The member card has an Email action that opens the private thread with that match. |
| **LOT Community** | *New this session.* Only members who can use LOT Chat can send or receive mail: Admin, R&D, Usership, Onyx and Legacy. Suspended members can do neither. |

## 4. This session's changes

| # | Change | File |
|---|--------|------|
| C1 | Fast-forward to manifest BEST `4st3zr` (4 commits, 18 files). | — |
| C2 | **Gate:** the sender must be a LOT Community member (the same tags as Sync chat, plus config admins). Anyone else gets `403` with a clear message, and Log already shows that message. | `src/server/routes/api.ts` |
| C3 | **Gate:** name lookup returns only LOT Community members. Non-members are invisible, so they are never "ambiguous" and never reachable. A `receiverId` send (from Cohort or a thread) is checked against the same gate. | `src/server/routes/api.ts` |
| C4 | **Guard:** a `receiverId` send to yourself returns `400`. Name lookup already excluded you. | `src/server/routes/api.ts` |
| C5 | Manifest: LOT Mail BEST moves to `determined-turing-nl4m7h`. | `docs/benchmark/LOT-MANIFEST.md` |

Deliberately **not** ported from `sqowsh`: the `subject` and `readAt`
migration. It is the right v2 step, but a schema change should land after v1
ships, not stack onto an unmerged branch.

## 5. Verification

```
npx esr scripts/tests/test-email-command.ts   14/14 PASS · ALL GREEN
tsc -p tsconfig.server.json --noEmit          0 errors
yarn build                                    exit 0 (client + server)
```

Not verified: a live end-to-end send against Postgres, because the routine
container has no database. First production check:
1. As a Usership member, type `/email to <member>.` in Log and press Send. The
   recipient's Sync tab should show ● and a Mail row within about 1s.
2. As a member without a chat tag, the same command should return
   "LOT Email requires LOT Community membership…".
3. Reload `/dm/<id>` and confirm it returns no 404.

## 6. Deploy: ACTION REQUIRED

Production deploys on push to `master`. This routine may push only its own
session branch, so **LOT® Email cannot ship until a human merges it.**

1. Merge `claude/determined-turing-nl4m7h` to master. It needs no migration
   and no new environment variables.
2. Delete the roughly 30 stale `claude/determined-turing-*` email branches.
   `sqowsh` is superseded, apart from its v2 migration idea.
3. Pause or retarget this routine. Each run that repeats the v1 directive only
   adds another unmerged branch. Suggested next directive: "LOT Email v2:
   persistent read state + subject line".

## 7. v2 backlog

- A `readAt` column so unread state syncs across devices. Design exists on `sqowsh`.
- A subject line: `/email to Hitomi re: Friday`.
- An opt-in external nudge through the existing Resend pipeline.
- A Cohort-aware tie-break for ambiguous names.

## 8. Lexicon

- **Community gate**: Email uses the same membership as LOT Chat, with one
  definition of "member" across Sync, Mail and Cohort.
- **Invisible, not refused**: name lookup skips non-members, so a name never
  leaks who exists outside the community.
- **Consolidate, don't rebuild**: this is the 5th session on the `4st3zr`
  lineage. Future runs should extend this branch.
