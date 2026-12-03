# LOT-SR-20261203 · LOT® EMAIL v1

```
SESSION        LOT-SR-20261203-EMAIL
DATE           2026-12-03
BRANCH         claude/determined-turing-2g6aa2
MODE           Scheduled routine · Design → Develop → Deploy
BUILD          GREEN (yarn build · exit 0)
SERVER TSC     GREEN (0 errors)
TESTS          10/10 PASS (scripts/tests/test-email-command.ts)
MIGRATIONS     NONE (reuses direct_messages table)
DEPLOY         PUSHED TO BRANCH · production deploys on merge to master
```

---

## 1. Directive

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command `/email to Hitomi`.
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. Design: the simplest thing that works

LOT® Email adds no new subsystem. It is a **name-addressed front door to the
existing direct-message rail** (`direct_messages` table, `/dm/:userId` thread
view), with three LOT surfaces attached:

```
LOG  ──/email to Hitomi──►  POST /api/email  ──►  direct_messages
                                   │
                                   └─ SSE direct_message (sender + receiver only)
                                              │
SYNC ◄── Mail inbox (live) ◄───────────────────┘
  └─ click ► /dm/:userId thread (reply in place)

COHORT (LOT Community) ── [Email] ──► /dm/:userId
```

No outbound SMTP and no external addresses: LOT® Email is member-to-member
inside LOT. Nothing is sent on autosave. Sending always takes a click.

## 3. Usage

In **Log**, type:

```
/email to Hitomi
Dinner Friday? 19:00.
```

An `EMAIL:` block appears under the entry:

```
TO      Hitomi
BODY    3 words
[Send]
```

Send → `SENT → HITOMI Y. · 14:32`. The command line in the log is replaced with
the receipt `✉ Sent to Hitomi Y. · 14:32`, so the entry stays a journal record
and can't be sent twice.

Accepted forms: `/email to Hitomi`, `/email Hitomi: text`, `/email to Hitomi — text`,
`/mail to Hitomi Y.` (a last-name initial narrows the match). The command can
sit on any line of the log, and every other line is the body.

## 4. Recipient resolution (server)

`POST /api/email { to | toUserId, message }`

1. Match joined, non-suspended users by `firstName` (case-insensitive, exact),
   plus a `lastName` prefix when a second word is given. LIKE wildcards are escaped.
2. One match → deliver.
3. Several matches → tie-break: **prior correspondents** first, then **same city**
   (LOT Community proximity).
4. Still ambiguous → `409 AMBIGUOUS RECIPIENT` with up to 8 candidates. The Log
   block shows them as buttons (`Hitomi Y. · Tokyo`). The client re-sends with
   `toUserId`, and the server never guesses.
5. None → `404 RECIPIENT NOT FOUND`. Self-send is blocked.

Every send writes a `direct_message_sent` log with `metadata.channel = 'email'`,
so QIE and social signals pick it up the same way they pick up DMs.

## 5. Sync integration (LOT Chat)

- New `EmailInbox` at the top of Sync: one line per correspondent with the latest
  message (`→` marks your own), the time, and a `✉` marker plus a "N new" count for
  arrivals during the session. Click opens the `/dm/:userId` thread.
- Visible to **all** members, including those without chat-tag access to the
  public Sync chat (their view shows Mail plus the existing access note).
- `GET /api/email/inbox` returns the latest message per peer (20 peers) and drops
  suspended users.

## 6. Cohort Dating via LOT Community

- `CohortConnectWidget` member card: **Send message → Email**. It now opens the 1:1
  thread `/dm/:userId` with that cohort member. Before this change it only
  navigated to the public Sync chat and lost the recipient.
- Signal `cohort_message_initiated` now carries `channel: 'email'`.

## 7. Fixes found along the way

| # | Defect | Fix |
|---|--------|-----|
| F1 | `direct_message` SSE events were emitted but **never forwarded** by `/api/sync` (no switch case), so DM threads were never realtime. | Added a `direct_message` case that writes **only** to the sender and receiver connections. |
| F2 | Hard reload of `/dm/:userId` returned 404 (not in `KNOWN_CLIENT_ROUTES`). | Added `/dm/:userId` to `src/server/index.ts`. |
| F3 | Cohort "Send message" dropped the recipient. | Routes to the DM thread (see §6). |

## 8. Files

| File | Change |
|------|--------|
| `src/server/routes/api.ts` | `POST /email`, `GET /email/inbox`, SSE `direct_message` case |
| `src/server/index.ts` | `/dm/:userId` client route |
| `src/client/utils/emailCommand.ts` | NEW: pure parser `parseEmailCommand`, `markEmailSent` |
| `src/client/components/LogEmailComposer.tsx` | NEW: `EMAIL:` block in Log |
| `src/client/components/EmailInbox.tsx` | NEW: Mail section in Sync |
| `src/client/components/Logs.tsx` | Mount composer on primary log; `/system` help lists `/email to [name]` |
| `src/client/components/Sync.tsx` | Mount inbox (both access states) |
| `src/client/components/CohortConnectWidget.tsx` | Email button → `/dm/:userId` |
| `src/client/queries.ts` | `useSendEmail`, `useEmailInbox`, types |
| `scripts/tests/test-email-command.ts` | NEW: 10 parser checks |

## 9. Verification

```
yarn build                                  exit 0  (client + server)
tsc -p tsconfig.server.json --noEmit        0 errors
esr scripts/tests/test-email-command.ts     10/10 PASS
client tsc                                  no new errors in touched code (pre-existing
                                            Sync.tsx L101/L110 implicit-any are untouched chat listeners)
```

Not verified in this session: a live end-to-end send against a database (no DB
in the routine container). The first production check should be: type
`/email to <member>` in Log, press Send, and confirm the line appears in the
recipient's Sync → Mail within ~1s.

## 10. Deploy

Production deploys on push to `master` (`app.yaml`). This routine may only push
`claude/determined-turing-2g6aa2`. **To ship: merge the branch to master.** No
migration and no new environment variables are required.

## 11. Next (v2 candidates, not built)

- Read state (`readAt` column) → persistent unread count in Sync and the nav.
- Subject line (`/email to Hitomi re: Friday`).
- Optional external notify: "You have LOT® Email from X" via the existing Resend
  pipeline (`src/server/utils/email.ts`), opt-in per user.
- Cohort-aware tie-break using `findCohortMatches` similarity.

## 12. Lexicon

- **LOT® Email**: a name-addressed, member-to-member message composed in Log and read in Sync.
- **Receipt line**: `✉ Sent to <Name> · <time>`. It replaces the command so a log can't send twice.
- **Never guess**: ambiguous names return candidates, and the human picks.
