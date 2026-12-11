# BASICS — BASIC (RATION) MODULE — 90-DAY BUILD

```
DIRECTIVE:  LOT-FM-001 / SELF-ASSEMBLY — MODULE: BASIC (RATION)
SPEC:       docs/basics/LOT-FM-001.md (REV A)
BRANCH:     claude/beautiful-johnson-on7nwc
DAY 01:     2026-12-11
M1 EXIT:    2027-01-09   LEDGER & DOCTRINE
M2 EXIT:    2027-02-08   UPGRADE & ROSTER
M3 EXIT:    2027-03-10   ISSUE & FULFILLMENT
```

The Basics tab is the hardware / physical layer of the LOT System. The software
is the terminal; the ration is the payload.

## STATUS BOARD

```
MONTH  PHASE                   STATE         ENVELOPE
-----  ----------------------  ------------  --------------------------------
M1     LEDGER & DOCTRINE       BUILT (D01)   HELD | AVG LANDED $23.06 | 77%
M2     UPGRADE & ROSTER        NOT STARTED   --
M3     ISSUE & FULFILLMENT     NOT STARTED   --
```

Run the envelope check: `npx tsx scripts/ration/envelope-check.ts`

## FILE MAP

```
src/shared/constants/ration.ts        23-item register, doctrine, terms, states, load engine (PUBLIC)
src/server/utils/ration-envelope.ts   EST COGS + envelope math (SERVER ONLY, WITHHELD)
src/client/components/Basics.tsx      OPEN TAB surface (status line, manifest, cadence, price, terms, upgrade)
src/client/entries/basics.tsx         public /basics entry (no account)
src/client/index.css  (.lot-term)     terminal tokens §4.1
src/server/index.ts   GET /basics     member → app tab · visitor → public ledger
src/server/routes/public-api.ts       GET /api/public/basics (JSON ledger, COGS withheld)
scripts/ration/envelope-check.ts      envelope + register audit, non-zero exit on breach
```

## 90-DAY PLAN

### MONTH 1 — LEDGER & DOCTRINE (read-only, live)

| # | TASK | STATE |
|---|------|-------|
| 1.1 | 23-item register as typed shared constant | DONE D01 |
| 1.2 | Terminal tokens + character grid (`.lot-term`) | DONE D01 |
| 1.3 | Status line component | DONE D01 |
| 1.4 | Manifest ledger (nomenclature + cadence; COGS withheld) | DONE D01 |
| 1.5 | Cadence grid (12-month X matrix + QTY row) | DONE D01 |
| 1.6 | Doctrine, price line, terms | DONE D01 |
| 1.7 | Public `/basics` route + in-app Basics tab + nav | DONE D01 |
| 1.8 | Public JSON ledger `/api/public/basics` | DONE D01 |
| 1.9 | Envelope check script (server-only COGS) | DONE D01 |
| 1.10 | S-2 ruling on §2.1 vs §2.3 cadence drift | OPEN |
| 1.11 | Bundle LiberationMono-Bold webfont (currently fallback to Liberation Mono / system mono) | OPEN |
| 1.12 | Deploy to production; verify `/basics` live without account | OPEN |
| 1.13 | OG card / meta for `/basics` (monochrome, text-only) | OPEN |
| 1.14 | Light-theme lock decision (tokens follow user theme today) | OPEN |

EXIT: a stranger can read what LOT issues and on what terms. Read-only. Live.

### MONTH 2 — UPGRADE & ROSTER (Usership AI → BASIC)

| # | TASK |
|---|------|
| 2.1 | `ration_rosters` table (migration): userId, state, sizing, ship-to, cadenceStartMonth, nextIssueAt, stripeSubscriptionId, stoodDownAt |
| 2.2 | State machine server-side: USERSHIP → PENDING → ON_STRENGTH → STEADY_STATE; STAND DOWN → STOOD_DOWN at period end |
| 2.3 | `GET/POST /api/basics/roster` (intake: sizing SOCK/BRIEF/TEE, ship-to from existing user address fields, cadence start) |
| 2.4 | Stripe recurring price USD 100.00/mo, additive to Usership (reuse `users.stripeCustomerId`); webhook → ON_STRENGTH |
| 2.5 | UPGRADE control live: "UPGRADE → BASIC" → inverted "GOING ON STRENGTH…" → status line "ON STRENGTH \| NEXT ISSUE: DD-MM" |
| 2.6 | STAND DOWN control → "OFF STRENGTH. AI PLAN RETAINED." (cancel_at_period_end) |
| 2.7 | Issue log scaffold (`ration_issues` table + ledger view on tab) |
| 2.8 | Admin view on /us: roster list, states |

EXIT: a Usership member can go ON STRENGTH and back OFF, end to end (Stripe test mode, then live).

### MONTH 3 — ISSUE & FULFILLMENT (the box ships)

| # | TASK |
|---|------|
| 3.1 | Load engine wired to roster: cycle month = months since cadenceStart; emits issue record per subscriber |
| 3.2 | Supplier quotes logged in `ration-envelope.ts` (EST → CONFIRMED per item); envelope check blocks a month that breaches $40 |
| 3.3 | Printed manifest card generator (item 023): A6 monochrome PDF, nomenclature + issue code + directive |
| 3.4 | Scheduled job: monthly issue run, NEXT ISSUE advances, issue log accrues |
| 3.5 | Fulfillment handoff (pick list CSV / 3PL), tracking number on issue log |
| 3.6 | First real ration dispatched to a real subscriber; margin verified ≥ 60% on actuals |

EXIT: first real ration ships. Margin verified ≥ 60%.

## SESSION LOG

| DATE | DAY | REPORT | RESULT |
|------|-----|--------|--------|
| 2026-12-11 | 01 | [LOT-SR-20261211-BASICS-M1-01](./LOT-SR-20261211-BASICS-M1-01.md) | M1 core built, green, verified |
