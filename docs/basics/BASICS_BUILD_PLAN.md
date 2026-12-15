# BASICS — 90-DAY BUILD PLAN (LOT-FM-001)

```
MODULE: BASIC (RATION)   SOURCE: LOT-FM-001 REV A (2026-05-28, Drive: LOT_RATION_SYSTEM_SPEC.md)
TAB:    /basics          PRICE:  USD 100.00 / MO   CEILING: ≤ USD 40 LANDED   FLOOR: ≥ 60% GROSS
```

The Basics tab is the hardware/physical layer of the LOT® System. Each scheduled
session reads this file, advances the next open line, and files a report in
`docs/LOT-SR-YYYYMMDD-BASICS-*.md`.

## STATE LEDGER

| WK    | MONTH | DELIVERABLE                                                    | STATE   |
|-------|-------|----------------------------------------------------------------|---------|
| 01    | M1    | Shared manifest (23), doctrine, terms, price, load matrix      | ISSUED  |
| 01    | M1    | Server-only COGS envelope + `yarn test:basics` gate            | ISSUED  |
| 01    | M1    | `GET /api/public/basics` (COGS withheld)                       | ISSUED  |
| 01    | M1    | `/basics` route: public entry (no session) / app tab (session) | ISSUED  |
| 01    | M1    | `.lot-terminal` tokens, status line, ledger, nav enabled       | ISSUED  |
| 02    | M1    | Resolve §2.1 vs §2.3 load discrepancy (S-2 ruling)             | OPEN    |
| 02    | M1    | Bundle LiberationMono-Bold as self-hosted font (CSP font-src)  | OPEN    |
| 03    | M1    | Deploy; verify public /basics live, strangers can read         | OPEN    |
| 05    | M2    | `basics_roster` table + migration; plan state on user          | OPEN    |
| 05    | M2    | State machine USERSHIP→PENDING→ON_STRENGTH→STEADY_STATE        | OPEN    |
| 06    | M2    | Roster intake form (sizing, shipping, cadence start)           | OPEN    |
| 07    | M2    | Recurring USD 100/mo additive billing (provider TBD by S-2)    | OPEN    |
| 08    | M2    | STAND DOWN (ends at paid-cycle close, AI retained); issue log  | OPEN    |
| 09    | M3    | Load engine: per-subscriber cycle month → issue record         | OPEN    |
| 10    | M3    | Supplier quotes entered; envelope gate runs on real COGS       | OPEN    |
| 11    | M3    | Printed manifest card (item 023) generator, PDF                | OPEN    |
| 12    | M3    | First issue scheduled + dispatched; NEXT ISSUE advances        | OPEN    |
| 13    | M3    | Margin verified ≥60% on first real shipment                    | OPEN    |

## EXIT CRITERIA

- **M1** — A stranger can read what LOT issues and on what terms. Read-only. Live.
- **M2** — A Usership member can go ON STRENGTH and back OFF, end to end.
- **M3** — First real ration ships to a real subscriber. Margin verified ≥60%.

## HUMAN-ONLY DEPENDENCIES (the agent cannot do these)

1. Payment provider choice + keys for recurring billing (M2).
2. Supplier quotes for the 23 items (M3).
3. Fulfillment partner / shipping account (M3).
4. Ruling on the §2.1 / §2.3 load discrepancy (M1).
