# BASICS — 90-DAY BUILD TRACKER

```
================================================================================
LOT-FM-001 / SELF-ASSEMBLY DIRECTIVE · MODULE: BASIC (RATION) · 90-DAY BUILD
SOURCE: LOT_RATION_SYSTEM_SPEC.md (LOT-FM-001 REV A, 2026-05-28)
DAY 0:  2026-12-19          M1 EXIT: 2027-01-18
M2 EXIT: 2027-02-17         M3 EXIT: 2027-03-19
================================================================================
```

This file is the living state of the Basics build. Each scheduled session
reads it first, advances the next open line, and appends a session report
under `docs/benchmark/LOT-SR-YYYYMMDD-BASICS-*.md`.

## STATUS LINE

```
PHASE: M1 LEDGER & DOCTRINE | STATE: BUILT, AWAITING DEPLOY | ENVELOPE: GREEN
```

## MONTH 1 — LEDGER & DOCTRINE (READ-ONLY, LIVE)

| #   | LINE                                                      | STATE   |
|-----|-----------------------------------------------------------|---------|
| 1.1 | 23-item register + cadence + monthly load as code         | DONE    |
| 1.2 | Envelope check script (≤ $40 landed, ≥ 60% margin)        | DONE    |
| 1.3 | `GET /api/public/basics` — public ledger, COGS withheld   | DONE    |
| 1.4 | `/basics` route: members → app tab, strangers → OPEN TAB  | DONE    |
| 1.5 | Basics nav tab enabled (was a disabled placeholder)       | DONE    |
| 1.6 | Terminal tokens: one mono bold face, inversion, 2px rules | DONE    |
| 1.7 | Status-line component (§4.3)                              | DONE    |
| 1.8 | UPGRADE control rendered, gated by auth state (§5.2)      | DONE    |
| 1.9 | Deploy to production + stranger read verified live        | OPEN    |
| 1.10| Reconcile 7 cadence divergences §2.1 vs §2.3 (see below)  | OPEN — S-2 DECISION |

## MONTH 2 — UPGRADE & ROSTER (USERSHIP/AI → BASIC)

| #   | LINE                                                              | STATE |
|-----|-------------------------------------------------------------------|-------|
| 2.1 | Migration: `ration_roster` (userId, state, sizing, ship-to, cadenceStart, cycleMonth, paidThrough, stripeSubscriptionId) | OPEN |
| 2.2 | Pure state machine: USERSHIP/AI → PENDING → ON STRENGTH → STEADY STATE; STAND DOWN → OFF STRENGTH (AI retained) | OPEN |
| 2.3 | Roster intake form (sizing: sock, brief, tee; ship-to; start month) | OPEN |
| 2.4 | Billing: USD 100/mo recurring, additive to Usership. **Needs Stripe keys + product/price IDs from S-2.** `users.stripeCustomerId` column exists; no SDK wired yet. | BLOCKED |
| 2.5 | STAND DOWN control → issue ceases end of paid cycle             | OPEN  |
| 2.6 | Issue log scaffold (§4.3 ISSUE LOG, date-stamped)               | OPEN  |
| 2.7 | Status line flips: "ON STRENGTH \| NEXT ISSUE: DD-MM"           | OPEN  |

## MONTH 3 — ISSUE & FULFILLMENT (THE BOX SHIPS)

| #   | LINE                                                          | STATE |
|-----|---------------------------------------------------------------|-------|
| 3.1 | Load engine: subscriber cycle month → manifest (`getMonthlyLoad`) | PARTIAL (function exists) |
| 3.2 | Supplier quotes entered; envelope re-run on live COGS         | OPEN — S-2 |
| 3.3 | Printed manifest card generator (item 023), PDF, house style  | OPEN  |
| 3.4 | First issue scheduled + dispatched; tracking into issue log   | OPEN  |
| 3.5 | NEXT ISSUE advances monthly (scheduled job)                   | OPEN  |
| 3.6 | Margin verified ≥ 60% on the real first box                   | OPEN  |

## OPEN QUESTION FOR S-2 — CADENCE DIVERGENCE

The manual's §2.3 monthly load table does not match its own §2.1 cadence
column in 7 places. The code ships §2.3 as printed (it is the packing list)
and `getCadenceDivergence()` reports the gaps:

```
MO 02  016 HANDKERCHIEF   EXTRA    (§2.1 says MO 4,8,12)
MO 04  003 TEE            EXTRA    (§2.1 says MO 2,6,10)
MO 08  003 TEE            EXTRA
MO 10  002 BRIEF          EXTRA    ("backfill")
MO 10  005 PASTE          EXTRA    (not listed as backfill)
MO 10  008 DEODORANT      EXTRA    ("backfill")
MO 10  009 COTTON PAD     MISSING  (§2.1 says even months)
```

Also: the manual's per-month goods figures (e.g. MO 10 ~$17.90) differ from
the item-cost sums (MO 10 = $19.20). Every month still clears the ceiling:
worst case MO 10 at $29.20 landed / 70.8% margin.

## RUN THE CHECK

```
npx tsx scripts/ration/ration-check.ts
```
