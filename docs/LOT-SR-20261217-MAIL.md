<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-SR-20261217-MAIL · LOT® Mail v1.1

```
SESSION        LOT-SR-20261217-MAIL
DATE           2026-12-17 04:02 UTC  (scheduled routine "LOT® Mail")
BRANCH         claude/determined-turing-opdcun
BASE           adopts claude/determined-turing-mz0ras (2026-12-16 BEST) — fast-forward
STATUS         GREEN — yarn build PASS · 14/14 parser checks PASS · 0 new type errors
DEPLOY         PENDING MERGE → master (app.yaml deploys from master)
```

## 1 · Directive

> Design, develop and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with `/email to Hitomi.` New messages appear in Sync.
> Integrate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2 · Decision: build on mz0ras, don't start again

This routine has produced more than 20 `determined-turing-*` iterations. Yesterday's
`mz0ras` already did the full loop: Log → `/api/mail` → private SSE → Sync inbox →
DM thread → Cohort. It needs no schema migration. This session fast-forwards onto it
and closes the open items from its §5 instead of rewriting the same feature again.

## 3 · The system, end to end

```
LOG                              SERVER                         SYNC
─────────────────────────        ──────────────────────         ─────────────────────────
/email to Hitomi.                POST /api/mail {to,message}    nav:  [Sync ●]
Dinner on Friday?                 · name → joined member         Mail · 1 new
                                  · 30 mail / 24h                ✉ Vadik M  Dinner on…  04:11
MAIL:                             · DirectMessage row               └─ click → /dm/:id thread
TO      HITOMI                    · SSE lot_mail → sender +
BODY    17 CHARS   [Send]           receiver ONLY               COHORT (LOT Community)
                                  · Log direct_message_sent       match → "Send message"
✉ Sent to Hitomi · 04:11            {channel: lot_mail}           → same /dm thread
(receipt — can't resend)                                          hint: Log: /email to Hitomi
```

## 4 · What changed this session

| # | Change | Why |
|---|---|---|
| 1 | **Sync ● nav signal.** New `src/client/stores/mail.ts` (nanostore `mailSeenAt` + `useMailInbox`). `Layout.tsx` shows `Sync ●` when there is unread mail and you are not on Sync. | Closes mz0ras §5.3. Before this, mail was only visible if the member happened to open Sync. |
| 2 | **Single read state.** The Sync inbox and the nav share one atom. Opening Sync marks mail as seen, so the dot clears at once. Rows that were new keep full strength for the rest of that visit. | Before, read state was written only when leaving Sync, so a nav signal would have stayed lit while the mail was on screen. |
| 3 | **Reused-Log fix.** The parser only takes text after the latest `✉ Sent to …` receipt. | Closes mz0ras §5.5. Text from an earlier mail was sent again inside the next one. |
| 4 | **`/email to Hitomi. Dinner?`** on a single line: a period ends the name, and the text after it keeps its spacing and punctuation (`Dinner?`, not `Dinner ?`). | The exact directive phrasing `"to Hitomi."` with an inline message used to resolve the name as "Hitomi. Dinner". |
| 5 | **Daily limit counts mail only.** It now counts `Log` rows `direct_message_sent` with `channel: lot_mail` instead of all DirectMessages. | Before, 30 replies typed in a DM thread used up the member's daily mail allowance. |
| 6 | **Parser test harness.** `scripts/tests/test-lot-mail.ts`, run with `yarn test:lot-mail`. | Keeps the parser behaviour pinned for future iterations. |

### Files (this session)

```
A  src/client/stores/mail.ts              shared read state + inbox hook
A  scripts/tests/test-lot-mail.ts         14 parser checks
A  docs/LOT-SR-20261217-MAIL.md           this report
M  src/client/components/ui/Layout.tsx    Sync ● signal, stable nav keys
M  src/client/components/Sync.tsx         MailInbox → shared store
M  src/client/utils/lotMail.ts            receipt scoping, "Name." inline, raw rest-of-line
M  src/server/routes/api.ts               mail-only daily limit
M  package.json                           test:lot-mail script
M  docs/benchmark/LOT-MANIFEST.md         LOT Mail BEST → opdcun
```

Inherited from mz0ras (unchanged): `queries.ts` (useMail/useSendMail), `Logs.tsx`
(MAIL: block, receipt rewrite, `/system` help), `DirectMessageThread.tsx` (live
`lot_mail`), `CohortConnectWidget.tsx` (Send message → thread, `/email` hint),
`shared/types` (`LotMailEvent`), and private SSE fan-out for `direct_message` / `lot_mail`.

## 5 · Verification

```
yarn install --frozen-lockfile        PASS
yarn build (client esbuild + server)  PASS
tsc -p tsconfig.json (client)         104 errors before / 104 after — 0 new
                                      (the 2 in Sync.tsx L101/L110 are in existing chat code)
yarn test:lot-mail                    14/14 PASS
  /email to Hitomi.⏎Dinner on Friday?    → Hitomi | "Dinner on Friday?"
  Dinner on Friday?⏎/email to Hitomi     → Hitomi | "Dinner on Friday?"
  /email to Hitomi. Dinner?              → Hitomi | "Dinner?"
  /email to Hitomi Sato: hi              → "Hitomi Sato" | "hi"
  /email to Hitomi S.⏎hi                 → "Hitomi S" | "hi"
  /email Hitomi hello there              → Hitomi | "hello there"
  /mail to Kuzya⏎meow                    → Kuzya | "meow"
  /email to Hitomi                       → Hitomi | "" (Send disabled)
  ✉ Sent to Hitomi · HH:MM               → null (no resend)
  old⏎✉ receipt⏎new⏎/email to Kuzya      → Kuzya | "new" (old excluded)
  /emailer …, mid-line /email            → null
```

**Not verified:** a live end-to-end send. This container has no Postgres, so
`/api/mail` (including the new JSONB `metadata.channel` count) has passed type checking
and the build but has never run against a database. Check it on staging first.

## 6 · Security posture (unchanged + new)

- Mail content is only written to the sender's and receiver's SSE streams. It is never broadcast.
- Suspended members can't send, and their mail is filtered out of inboxes.
- Name lookup escapes LIKE wildcards. When a name is ambiguous, the error reveals only first name + last initial.
- New: the nav query runs only when `isLoggedIn`, so logged-out pages make no `/api/mail` calls.
- Read state lives in localStorage and every access is guarded. In a private window, mail simply shows as unread.

## 7 · Next

1. **Merge `claude/determined-turing-opdcun` → master** to deploy. This branch is a strict superset of mz0ras.
2. Staging smoke test: two accounts, `/email to <Name>.`, then confirm Sync ●, the inbox row and the DM thread update live.
3. Optional: a Resend notice ("You have LOT® Mail from Vadik") for members who are offline, with opt-out in Settings.
4. Optional: a `MAIL [SENT]` line in the Log feed for `direct_message_sent` with `channel: lot_mail`.

## 8 · Lexicon

- **Sync ●**: the nav signal for unread LOT® Mail. It clears as soon as Sync is open.
- **Receipt scope**: a receipt line closes a mail. Only text written after it can go into the next `/email`.
