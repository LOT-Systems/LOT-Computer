<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-SR-20261216-MAIL · LOT® Mail v1

```
SESSION        LOT-SR-20261216-MAIL
DATE           2026-12-16 04:07 UTC  (scheduled routine "LOT® Mail")
BRANCH         claude/determined-turing-mz0ras
STATUS         GREEN — client + server build pass · no new type errors
DEPLOY         PENDING MERGE → master (app.yaml deploys from master)
```

## 1 · Directive

> Design, develop and deploy the simplest LOT® Email system in LOT® style.
> Compose a message in Log with `/email to Hitomi`. New messages appear in Sync.
> Integrate with LOT Chat (Sync) and Cohort Dating through LOT Community.

## 2 · What shipped

### How to use it

```
/email to Hitomi
Dinner on Friday? The little place on 9th.
```

1. In any Log, write `/email to <Name>` on its own line. Write the message above or below it.
2. A **MAIL:** block appears under the Log:
   `TO HITOMI · BODY 42 CHARS · [Send]`
3. When you press **Send**, the command line becomes a receipt, `✉ Sent to Hitomi · 04:11`, so the same Log can't send the mail twice.
4. Hitomi sees it at the top of **Sync** under **Mail · 1 new**. Clicking the sender opens the private thread (`/dm/:userId`).

Variants: `/mail to Hitomi`, `/email Hitomi hello there` (message on the same line), `/email to Hitomi S` or `/email to Hitomi Sato` (to tell two members apart).

### Architecture: simplest possible, no migration

| Layer | Change |
|---|---|
| Storage | Mail reuses the existing `direct_messages` table. Mail, Cohort "Send message" and DM threads all form one conversation. **No schema migration.** |
| `POST /api/mail` | `{to, message}`. Looks up the recipient by name among joined, non-suspended members (case-insensitive, LIKE wildcards escaped). If several members share the name, it picks the one you already write to; otherwise it returns `409` with the candidates. Limit: 30 per 24 h, 2000 characters. Logs `direct_message_sent` with `channel: lot_mail`. |
| `GET /api/mail` | Inbox: the 20 most recent messages received, with sender names. Messages from suspended senders are filtered out. |
| SSE | New `lot_mail` event. **Private**: written only to the sender's and receiver's streams. The existing `direct_message` event is now delivered the same private way. Before this, DM threads never got live updates. |
| Log (`Logs.tsx`) | Pure parser `src/client/utils/lotMail.ts`, a MAIL: block with a Send button, a receipt rewrite, and a `/system` help entry. The send records the cohort signal `direct_message_sent` for the QIE. |
| Sync (`Sync.tsx`) | New `MailInbox` at the top. It is hidden when empty. New mail shows at full strength and read mail fades; read state is kept in localStorage. It updates live over SSE. It also shows to members without the chat tags, so every member can receive mail. |
| Cohort (`CohortConnectWidget.tsx`) | **Send message** now opens the private thread instead of public Sync. Each expanded member shows the hint `Log: /email to <FirstName>`. This is the Cohort Dating path: match, then mail, then thread. |
| DM thread | Listens to both `direct_message` and `lot_mail`, so mail from Log appears live in an open thread. |

### Files

```
A  src/client/utils/lotMail.ts
M  src/server/routes/api.ts              (+ /mail GET/POST, private SSE fan-out)
M  src/shared/types/index.ts             (+ LotMailEvent, SyncEvents.lot_mail)
M  src/client/queries.ts                 (+ useMail, useSendMail)
M  src/client/components/Logs.tsx        (MAIL: block, /system help)
M  src/client/components/Sync.tsx        (MailInbox)
M  src/client/components/DirectMessageThread.tsx
M  src/client/components/CohortConnectWidget.tsx
A  docs/LOT-SR-20261216-MAIL.md
```

## 3 · Verification

```
yarn build                      PASS  (client esbuild + server tsc)
tsc -p tsconfig.server.json     0 errors
tsc -p tsconfig.json (client)   104 errors before / 104 after: all already present, 0 new
parser checks                   /email to Hitomi⏎body      → to=Hitomi body=body
                                /email to Hitomi Sato: hi  → to="Hitomi Sato"
                                /email Hitomi hello there  → to=Hitomi body="hello there"
                                ✉ Sent to Hitomi · 04:10   → null (no resend)
                                /emailer, mid-line /email  → null
```

Not verified: an end-to-end send against a live Postgres. This container has no database, so the `/api/mail` route has passed type checking but has never run.

## 4 · Security notes

- Mail content never goes out on the public SSE broadcast. It reaches only the sender's and receiver's streams.
- Suspended members can't send mail, and their mail is hidden from inboxes.
- Name lookup escapes `%`, `_` and `\`, so a name can't be used as a wildcard to enumerate members.
- 30 mails per 24 hours per sender. When two members share a name, the error shows only first name + last initial.

## 5 · Next (not done this session)

1. **Merge** `claude/determined-turing-mz0ras` → `master` to deploy (DigitalOcean App Platform deploys from master).
2. Optional external delivery: a Resend notification ("You have LOT® Mail from Vadik") using `src/server/utils/email.ts`, with an opt-out.
3. Show a Mail unread count on the Sync tab label.
4. A `MAIL [SENT]` Log handler for `direct_message_sent` events with `channel: lot_mail`.
5. If a Log containing a receipt is reused with a new `/email`, the old text above the command goes out too. Consider sending only the text after the latest receipt.

## 6 · Lexicon

- **LOT® Mail**: private, name-addressed mail between LOT Community members, written in Log and read in Sync.
- **Receipt line**: `✉ Sent to <Name> · HH:MM`. Rewriting the command line into a receipt is what keeps a Log from sending the same mail twice.
