# SESSION REPORT — LOT® EMAIL v1 · SYNC TAB SIGNAL
## Date: 2026-12-02 · Branch: claude/determined-turing-y7x21y
### Session Type: Scheduled routine — LOT® Email (Log → Sync → Cohort)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  LOT® EMAIL v1 · "/email to Hitomi."                            ║
║  December 2, 2026 · Scheduled routine                           ║
║  Status: GREEN BUILD · PUSHED TO BRANCH · NOT YET MERGED        ║
╚══════════════════════════════════════════════════════════════════╝
```

## 1. TASK

> Design, develop, and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with a command "/email to Hitomi."
> New messages appear in Sync.
> Incorporate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2. WHAT THIS SESSION DID

| Step | Result |
|------|--------|
| Survey prior iterations | Newest = `determined-turing-e91wxp` (`df27bde2`, 2026-12-01), based on current `master` |
| Adopt it (fast-forward) | Clean. Carries `kavke5` + `e91wxp` work unchanged |
| Close the visibility gap | New mail now lights **Sync ●** in the nav from any page (§3) |
| Green gate | GREEN (§4) |
| Manifest | LOT Mail BEST → `determined-turing-y7x21y` |

## 3. CHANGES THIS SESSION

The gap: "New messages appear in Sync", but a member writing in Log or
reading System had no signal that Hitomi had replied. They only found out
when they opened Sync.

| File | Change |
|------|--------|
| `src/client/utils/mailUnread.ts` (new) | Shared unread state: `$mailUnread` atom, `readMailSeen`, `markMailSeen`, `hasUnreadMail`. It replaces the private helpers in MailInbox. |
| `src/client/components/ui/Layout.tsx` | The Sync tab shows `Sync ●` while unread mail is waiting. It checks `/api/email/inbox` once on sign-in, then updates live from the SSE `direct_message` event (receiver only). The dot is suppressed if you are already in that thread. |
| `src/client/components/MailInbox.tsx` | Uses the shared helpers and keeps `$mailUnread` in step with the rows it shows. |
| `src/client/components/DirectMessageThread.tsx` | An open thread counts as read, so mail opened from Cohort → Send message also clears the dot. |
| `docs/benchmark/LOT-MANIFEST.md` | BEST row and ship queue → `y7x21y` |

Full system as shipped on this branch:

```
 LOG                         SERVER                         SYNC
 Thinking of the tea house.  POST /api/email                [Sync ●]  ← nav, any page
 /email to Hitomi.     ──▶   resolve "Hitomi" → user  ──▶   Mail
 [MAIL: To Hitomi] [Send]    direct_messages row            ● Hitomi K.  Thinking of…
 ✉ to Hitomi.  (log marked)  SSE direct_message (2 parties) click → /dm/:id (thread)

 COHORT CONNECT (System → LOT Community / Cohort Dating)
 View all N members (in place) → Send message → /dm/:id → shows in Sync → Mail
```

No migration. It reuses the existing `direct_messages` table.

## 4. VERIFICATION

| Check | Result |
|-------|--------|
| `tsc --noEmit -p tsconfig.server.json` | **0 errors** |
| `tsc --noEmit -p tsconfig.json` (client) | 104, **same as the `master` baseline**. 0 in touched files |
| `yarn build` (client + server) | **GREEN** |
| Smoke (tsx, 7 cases) | PASS: parse `/email to Hitomi.` gives to/body; a marked log doesn't resend; plain text gives `null`; unread when new; read after open; own message not unread |

Not run: Postgres + browser E2E (no database in this container). The
server/API code is byte-identical to the iteration E2E-tested on 2026-11-30.

## 5. DEPLOYMENT STATUS

- Pushed to `claude/determined-turing-y7x21y`. **Not merged, no PR opened.** The routine isn't authorized to do either.
- Production deploys from `master`. To ship: merge this branch, which needs no migration and no env change.
- **Recommendation:** ship `y7x21y`, mark every older `determined-turing-*` email branch SUPERSEDED, and prune them. The routine has now produced 13+ parallel copies. Until one is merged, each new run can only add polish on top of an unshipped branch.

## 6. KNOWN LIMITS / NEXT

1. Unread is per browser (localStorage). Making it work across devices needs a `readAt` column and a migration.
2. Name lookup is first name plus an optional last-initial prefix. Members with no first name can only be reached from Cohort.
3. Messages are internal to LOT. There's no outbound internet email.
4. The rate limit (30 per hour) lives in memory per process.

## 7. LEXICON

- **Signal at the edge**: a new channel isn't finished until the nav tells you something arrived. The inbox alone is a place, not a signal.
