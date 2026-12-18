# LOT-FM-001 · BASIC (RATION) · SESSION REPORT 01

```
================================================================================
LOT-SR-BASICS-20261218-M1      MODULE: BASIC (RATION)      PHASE: MONTH 1 / 3
STATUS: GREEN      BRANCH: claude/beautiful-johnson-lvr2v1
================================================================================
```

## 0. ONE-LINE STATUS AGAINST THE ENVELOPE

**OPEN TAB live in code, read-only, 23 lines. Planning COGS avg $35.90 / peak $37.45 landed per box. Min margin 63%. Within envelope ($40 / 60%).**

## 1. WHAT WAS BUILT (MONTH 1 — LEDGER & DOCTRINE)

| # | Item | File |
|---|------|------|
| 1 | 23-item ration load, public (nomenclature, qty, unit of issue, cadence, stagger offset). No COGS. | `src/shared/basics/manifest.ts` |
| 2 | COGS table, **server only**, with box fixed costs (carton, pick/pack, freight) and a 12-month envelope calculator | `src/server/basics/cogs.ts` |
| 3 | Ceiling gate script. Exits 1 on any breach. | `scripts/basics/ceiling-check.ts` |
| 4 | Basics tab UI: status line, doctrine, terms, ledger, totals | `src/client/components/Basics.tsx` |
| 5 | Public OPEN TAB entry for logged-out visitors | `src/client/entries/basics.tsx` |
| 6 | `/basics` route: members get the app shell, strangers get the public ledger | `src/server/index.ts` |
| 7 | Public JSON: `GET /api/public/basics/manifest` (COGS withheld) | `src/server/routes/public-api.ts` |
| 8 | Nav: `Basics` enabled for members and the public. Logged-out nav uses full page loads. | `src/client/components/ui/Layout.tsx`, `src/client/stores/router.ts`, `src/client/entries/app.tsx` |

**EXIT CRITERION:** A stranger can read what LOT issues and on what terms. **MET in code.** Goes live on the next deploy.

## 2. HOUSE STYLE

- Liberation Mono bold stack (falls back to Courier New / monospace). No font file in repo yet. **Action:** self-host `LiberationMono-Bold.woff2`.
- White ground / black ink, fixed. Hierarchy by inversion only: the status line and the selected row are inverted.
- 2px rules. Square corners. Max 80ch. Tabular numerals. Uppercase.
- No color, radius, icons or marketing copy.
- Known gap: the global nav pills are rounded (shared app chrome, out of scope).

## 3. ENVELOPE (12-MONTH CYCLE, PLANNING ESTIMATES)

```
MO  ITEMS  LANDED  MARGIN
 1     13   34.55     65%
 2     15   34.15     66%
 3     14   37.45     63%
 4     14   37.05     63%
 5     15   35.05     65%
 6     14   37.15     63%
 7–12 repeat (6-month cycle)
AVG $35.90 · PEAK $37.45 · MIN MARGIN 63% · WITHIN ENVELOPE
```

Box fixed: carton $1.20 + pick/pack $2.50 + ground freight $8.50 = **$12.20**.
Each item has a stagger `offset`, so quarterly and semiannual items never land together. The ceiling holds for **every** box, not just on average.
All 23 COGS lines are status `ESTIMATE`. They become `QUOTED` in Month 3.

## 4. RATION LOAD (PUBLIC)

| LN | NOMENCLATURE | ISSUE | EVERY |
|----|--------------|-------|-------|
| 01 | TOOTHBRUSH, MANUAL, SOFT | 1 EA | 3 MO |
| 02 | TOOTHPASTE, FLUORIDE, 100ML | 1 EA | 1 MO |
| 03 | FLOSS, DENTAL, WAXED, 50M | 1 EA | 3 MO |
| 04 | SOAP, BAR, UNSCENTED, 120G | 2 EA | 1 MO |
| 05 | SHAMPOO, CONCENTRATE, 250ML | 1 EA | 2 MO |
| 06 | DEODORANT, STICK, UNSCENTED | 1 EA | 2 MO |
| 07 | RAZOR, CARTRIDGE, 4-COUNT | 1 PK | 3 MO |
| 08 | TISSUE, TOILET, 2-PLY, 6-ROLL | 1 PK | 1 MO |
| 09 | TISSUE, FACIAL, 80-SHEET | 1 BX | 1 MO |
| 10 | TOWEL, PAPER, 2-ROLL | 1 PK | 1 MO |
| 11 | WIPES, SURFACE, 40-COUNT | 1 PK | 1 MO |
| 12 | DETERGENT, LAUNDRY, SHEET, 30-CT | 1 PK | 1 MO |
| 13 | SPONGE, CELLULOSE, 3-COUNT | 1 PK | 1 MO |
| 14 | BAG, REFUSE, 13GAL, 20-COUNT | 1 PK | 1 MO |
| 15 | UNDERWEAR, COTTON, BLACK | 2 EA | 3 MO |
| 16 | SOCKS, CREW, COTTON, BLACK | 3 PR | 3 MO |
| 17 | SHIRT, T, CREW, WHITE | 1 EA | 3 MO |
| 18 | BANDAGE, ADHESIVE, 30-COUNT | 1 BX | 6 MO |
| 19 | ANALGESIC, ACETAMINOPHEN, 50-CT | 1 BX | 6 MO |
| 20 | BALM, LIP, STICK | 1 EA | 3 MO |
| 21 | SUNSCREEN, SPF30, 100ML | 1 EA | 3 MO |
| 22 | BATTERY, AA, ALKALINE, 8-COUNT | 1 PK | 6 MO |
| 23 | CARD, MANIFEST, PRINTED | 1 EA | 1 MO |

Units per year: 194.

**Source note:** LOT-FM-001 (Section 2 cadence) is not in this repo. This load was drafted from the directive and `docs/corporate/LOT_FMCG_SUBSCRIPTION_PLAN_2027.md`. **S-2 to confirm or replace it.** Line numbers and NSNs are stable from here on.

**Price conflict:** the 2027 FMCG plan prices Basic Essentials at $399/mo. This directive sets **$100/mo additive**. This build follows the directive.

## 5. VERIFICATION

- `yarn build` (client + server tsc): **PASS**
- `tsc -p tsconfig.server.json --noEmit`: **0 errors**
- `npx tsx --tsconfig tsconfig.paths.json scripts/basics/ceiling-check.ts`: **WITHIN ENVELOPE**, exit 0
- Headless Chromium, public bundle, desktop 1280 and phone 390: **0 page errors, 23 ledger rows rendered**
- Not verified: the live server route (no database in the build container). Smoke test after deploy: `GET /basics` logged out, `GET /api/public/basics/manifest`.

## 6. 90-DAY PLAN — REMAINING

### MONTH 2 — UPGRADE & ROSTER (target window: next session onward)
1. Migration: `basic_subscriptions` table (`userId`, `state` ∈ USERSHIP_AI | PENDING | ON_STRENGTH | STEADY_STATE | STOOD_DOWN, `cadenceStart`, `sizing` JSON, `shipTo` JSON, timestamps). Also `basic_state_events` as an append-only audit log.
2. Pure state machine in `src/shared/basics/state.ts`, with the allowed transitions listed in a table. Rejected transitions throw.
3. API (auth): `GET /api/basics/me`, `POST /api/basics/upgrade` (requires Usership), `POST /api/basics/roster`, `POST /api/basics/stand-down`.
4. UI: UPGRADE control (inverted button), roster intake form (sizing for lines 15–17, ship-to, cadence start), STAND DOWN with a two-step confirm.
5. Billing: add a $100/mo recurring line item to the existing Usership subscription (find the provider in `src/server`). Stand down cancels the line item and keeps the AI plan.
6. Issue log scaffold: empty ledger with a NEXT ISSUE date computed from `cadenceStart`.
7. **EXIT:** a Usership member can go ON STRENGTH and back off, end to end.

### MONTH 3 — ISSUE & FULFILLMENT
1. Load engine: `loadForMonth(m)` already exists. Wire it to each subscriber's issue number.
2. Replace the ESTIMATE COGS with supplier quotes (status QUOTED and a source). The ceiling gate runs in CI.
3. Printed manifest card: a print-CSS page or PDF per issue, using the same grid as the OPEN TAB.
4. Dispatch: admin `/us` view of due issues, mark DISPATCHED with a tracking number. The issue log accrues and NEXT ISSUE advances.
5. **EXIT:** the first real ration ships. Margin is verified ≥60% on actual landed cost.

## 7. DISTRACTION ELIMINATED

Excluded from this module: per-item customization and à-la-carte add-ons. One ration, one cadence, one price.

## 8. OPEN QUESTIONS FOR S-2

1. Confirm or replace the 23-item load (Section 2 of LOT-FM-001 is not in the repo).
2. Confirm $100/mo additive vs the $399/mo in the 2027 FMCG plan.
3. Which billing provider holds Usership today? (Needed for Month 2 additive billing.)
4. Ship-to region at launch: US only?
