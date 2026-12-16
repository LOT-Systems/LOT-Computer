# LOT-FM-001 / BASIC (RATION) — 90-DAY BUILD PLAN

```
MODULE   BASIC (RATION)          PRICE    USD 100 / MO
CEILING  USD 40 LANDED           MARGIN   >= 60%
WINDOW   2026-12-16 → 2027-03-16 BRANCH   claude/beautiful-johnson-c0lx3j
```

Living tracker. Every scheduled session reads this first, advances the next
open line, and appends a session report to `docs/basics/reports/`.

## MONTH 1 — LEDGER & DOCTRINE (2026-12-16 → 2027-01-15)

| ID   | TASK                                                         | STATE |
|------|--------------------------------------------------------------|-------|
| M1.1 | Shared doctrine module `src/shared/basics.ts` (23 lines)     | DONE  |
| M1.2 | Load engine `loadForIssue(n)` — cadence per Section 2        | DONE  |
| M1.3 | Server-only COGS envelope `src/server/utils/basics-cogs.ts`  | DONE  |
| M1.4 | Public endpoint `GET /api/public/basics` (COGS withheld)     | DONE  |
| M1.5 | `/basics` route: in-app tab (logged in) + Open Tab (public)  | DONE  |
| M1.6 | Terminal tokens `.lb-*` — mono bold, 2px rules, inversion    | DONE  |
| M1.7 | Status line, doctrine, price line, ledger, cycle grid        | DONE  |
| M1.8 | Verification `npm run test:basics` (10 checks)               | DONE  |
| M1.9 | Deploy to production; confirm `/basics` live logged-out      | OPEN  |
| M1.10| Public-endpoint smoke test against a running server + DB     | OPEN  |
| M1.11| OG/meta tags for `/basics` share card                        | OPEN  |

EXIT: a stranger can read what LOT issues and on what terms. Read-only. Live.

## MONTH 2 — UPGRADE & ROSTER (2027-01-16 → 2027-02-15)

| ID   | TASK                                                              | STATE |
|------|-------------------------------------------------------------------|-------|
| M2.1 | State machine (pure) USERSHIP → PENDING → ON STRENGTH → STEADY   | DONE (shared, tested) |
| M2.2 | Migration `basic_subscriptions` (state, roster, cadence start)    | OPEN  |
| M2.3 | Routes: `POST /api/basics/upgrade`, `/roster`, `/stand-down`      | OPEN  |
| M2.4 | Roster intake form (sizing, shipping, cadence start) in tab       | OPEN  |
| M2.5 | Billing: USD 100/mo additive line on existing Usership billing    | OPEN — needs owner decision on processor |
| M2.6 | STAND DOWN: cancel ration line, retain AI plan                    | OPEN  |
| M2.7 | Issue log scaffold (`basic_issues` table, empty log UI)           | OPEN  |
| M2.8 | Log events `UPG:` / `STDN:` in Logs                               | OPEN  |

EXIT: a Usership member can go ON STRENGTH and back OFF, end to end.

## MONTH 3 — ISSUE & FULFILLMENT (2027-02-16 → 2027-03-16)

| ID   | TASK                                                              | STATE |
|------|-------------------------------------------------------------------|-------|
| M3.1 | Load engine wired to issue scheduling (issue N per subscriber)    | OPEN (engine DONE) |
| M3.2 | Supplier quotes: replace 23 ESTIMATE lines with CONFIRMED         | OPEN — 0/23 |
| M3.3 | Printed manifest card (print CSS / PDF) per issue                 | OPEN  |
| M3.4 | Admin dispatch: mark PACKED / SHIPPED / DELIVERED, tracking no.   | OPEN  |
| M3.5 | NEXT ISSUE advances; first delivery → STEADY STATE                | OPEN  |
| M3.6 | Margin verification on real landed cost per issue                 | OPEN  |
| M3.7 | First real ration dispatched to a real subscriber                 | OPEN  |

EXIT: first real ration ships. Margin verified >= 60%.

## ENVELOPE (PLANNING ESTIMATES — NOT QUOTES)

```
WORST ISSUE (01, 07)  23 LINES  GOODS 21.65  OVERHEAD 17.00  LANDED 38.65  MARGIN 61.35%
QUARTERLY (04, 10)    22 LINES  GOODS 20.95  OVERHEAD 17.00  LANDED 37.95  MARGIN 62.05%
MONTHLY ONLY          18 LINES  GOODS 19.10  OVERHEAD 17.00  LANDED 36.10  MARGIN 63.90%
OVERHEAD = CARTON 2.50 + CARD 0.30 + PICK/PACK 2.50 + POSTAGE 8.50 + PAYMENT FEE 3.20
```

Headroom on the worst issue is USD 1.35. Postage is the swing line; a 2 lb
ground parcel above USD 9.85 breaches the ceiling on issues 01/07.
