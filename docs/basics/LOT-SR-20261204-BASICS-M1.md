# LOT-SR-20261204 · BASICS · MONTH 1 · SESSION 01

```
================================================================================
LOT-FM-001 / SELF-ASSEMBLY DIRECTIVE · MODULE: BASIC (RATION) · 90-DAY BUILD
SESSION 01 · 2026-12-04 · BRANCH claude/beautiful-johnson-lc1dnt
STATUS: MONTH 1 INCREMENT BUILT · BUILD GREEN · ENVELOPE HELD (EST)
================================================================================
```

## 0. ONE-LINE STATUS AGAINST THE ENVELOPE

`M1 OPEN TAB BUILT · 23/23 LINE ITEMS · PEAK LANDED USD 38.45 ≤ 40.00 · GROSS MARGIN 62% ≥ 60% · QUOTES 0/23 CONFIRMED (ESTIMATES)`

## 1. WHAT SHIPPED THIS SESSION

| # | Component | File | State |
|---|-----------|------|-------|
| 1 | Public manifest (23 items, nomenclature + cadence, no COGS) | `src/shared/constants/basics.ts` | DONE |
| 2 | Doctrine, terms of issue, price line constants | `src/shared/constants/basics.ts` | DONE |
| 3 | Load engine core: `issuesInMonth()`, `loadForMonth(n)` | `src/shared/constants/basics.ts` | DONE (pulled forward from M3) |
| 4 | Server-only COGS table + `landedForMonth()` + `envelope()` | `src/server/basics/cogs.ts` | DONE |
| 5 | Envelope gate script (exit 1 on breach) | `scripts/basics-envelope.ts` | DONE |
| 6 | Basics tab UI: status line, doctrine, terms, ledger, price | `src/client/components/Basics.tsx` | DONE |
| 7 | Route `/basics`, nav tab enabled (logged in + logged out) | `stores/router.ts`, `ui/Layout.tsx` | DONE |
| 8 | OPEN TAB: logged-out visitors read the ledger without an account | `entries/login.tsx` | DONE |
| 9 | Server serves `/basics` as SPA route | `src/server/index.ts`, `src/server/server.ts` | DONE |

**Exit criterion M1:** *A stranger can read what LOT issues and on what terms. Read-only. Live.*
→ Met in code. Goes live on next deploy of this branch.

![Basics tab, desktop](./LOT-SR-20261204-BASICS-M1-desktop.png)

## 2. THE 23-ITEM LOAD (PUBLIC LEDGER)

Cadence codes: `MO` every box · `QTR` every 3rd box · `SEMI` every 6th box. Phases stagger quarterly items across the 3-month cycle to flatten peak cost.

| LN | SN | Nomenclature | Qty | Cad |
|----|----|--------------|-----|-----|
| 1 | LOT-B01 | SOCKS, CREW, COTTON, BLACK | 2 PR | MO |
| 2 | LOT-B02 | BRIEFS, COTTON, BLACK | 3 EA | QTR |
| 3 | LOT-B03 | SHIRT, T, COTTON, WHITE | 1 EA | QTR |
| 4 | LOT-B04 | TOOTHBRUSH, MANUAL, SOFT | 1 EA | QTR |
| 5 | LOT-B05 | TOOTHPASTE, FLUORIDE, 100ML | 1 TB | MO |
| 6 | LOT-B06 | FLOSS, DENTAL, WAXED, 50M | 1 EA | QTR |
| 7 | LOT-B07 | SOAP, BAR, UNSCENTED | 2 EA | MO |
| 8 | LOT-B08 | SHAMPOO, UNSCENTED, 250ML | 1 BT | MO |
| 9 | LOT-B09 | DEODORANT, STICK, UNSCENTED | 1 EA | MO |
| 10 | LOT-B10 | RAZOR, CARTRIDGE, 5-BLADE | 2 EA | MO |
| 11 | LOT-B11 | TISSUE, FACIAL, POCKET | 1 PK | MO |
| 12 | LOT-B12 | SUNSCREEN, SPF 30, 100ML | 1 TB | QTR |
| 13 | LOT-B13 | BALM, LIP, SPF 15 | 1 EA | QTR |
| 14 | LOT-B14 | CREAM, HAND, 75ML | 1 TB | QTR |
| 15 | LOT-B15 | BANDAGE, ADHESIVE, ASSORTED, 20 | 1 BX | QTR |
| 16 | LOT-B16 | EARPLUGS, FOAM, 5 PR | 1 PK | QTR |
| 17 | LOT-B17 | COFFEE, GROUND, MEDIUM, 340G | 1 BX | MO |
| 18 | LOT-B18 | TEA, BLACK, BAGGED, 25 | 1 BX | MO |
| 19 | LOT-B19 | ELECTROLYTE, TABLET, 10 | 1 TB | MO |
| 20 | LOT-B20 | MULTIVITAMIN, DAILY, 30 | 1 BT | MO |
| 21 | LOT-B21 | BATTERY, AA, ALKALINE, 4 | 1 PK | QTR |
| 22 | LOT-B22 | CLIPPER, NAIL, STEEL | 1 EA | SEMI |
| 23 | LOT-B23 | CARD, MANIFEST, PRINTED | 1 EA | MO |

**Note:** The directive references "Section 2 cadence" of LOT-FM-001; that source was not in the repo. This load is a draft authored to fit the envelope. **S-2 to confirm or replace** — edit `BASICS_MANIFEST` and rerun the gate.

## 3. ENVELOPE (INTERNAL · COGS WITHHELD FROM PUBLIC)

Definitions: **landed** = goods + pack (USD 1.20) + freight (USD 7.50). **Gross margin** = (100 − landed) / 100. Payment processing (USD 3.20) is reported separately as opex.

```
MONTH  LANDED        (steady-state 12-month cycle)
    1  38.45
    2  37.35
    3  35.75
    4  38.45
    5  38.15   ← semiannual clipper month
    6  35.75
   ... repeats
PEAK 38.45 · MEAN 37.32 · CEILING 40.00
MARGIN PEAK 62% · MEAN 63%
NET AFTER PAYMENT AT PEAK USD 58.35
QUOTES CONFIRMED 0/23
STATUS: WITHIN ENVELOPE
```

Gate: `npx tsx scripts/basics-envelope.ts` — exits 1 if the manifest is not exactly 23 unique SNs, any COGS row is missing, peak landed exceeds USD 40, or peak margin falls below 60%. First run (razor ×4, payment counted as landed) **breached** at USD 43.75; corrected by razor ×2, landed definition, and re-phasing hand cream and earplugs.

**Risk:** every unit cost is a planning estimate (`quoted: false`). Headroom at peak is USD 1.55. A freight rate above ~USD 9.05 or a coffee spec upgrade breaches. Confirm freight and coffee quotes first.

## 4. CHECKS

| Check | Result |
|-------|--------|
| `yarn build` (client + server) | GREEN |
| Client `tsc --noEmit` | 104 errors, all pre-existing (baseline 104 before change); 0 new |
| Server `tsc -p tsconfig.server.json` | 0 errors |
| Envelope gate | WITHIN ENVELOPE |
| Render harness, 1100px | no console errors, no horizontal scroll |
| Render harness, 390px | no console errors, no horizontal scroll (SN column hidden < 480px) |
| Live server boot with DB | NOT RUN (no database in this container) |

## 5. DESIGN NOTES

- House style is applied **inside the tab only**: monospace bold stack (`LiberationMono-Bold` → `Liberation Mono` → `Courier New` → monospace), 2px rules, square corners, character-grid columns (`ch` units), inversion (`bg-acc text-bac`) as the only hierarchy device. It uses theme tokens, so it inverts properly under dark/mirror themes rather than hard-coding white/black.
- No icons, no color, no radius, no marketing copy.
- The global nav button itself remains the app's rounded button. Changing global chrome is out of scope.
- LiberationMono-Bold is not self-hosted in `public/`; the stack falls back to Courier New. **Action:** add the font file (SIL OFL) to `public/fonts` in M2.
- Repo gotcha: `.gitignore` contains `server/`, which silently ignores **new** directories under `src/server/`. `src/server/basics/cogs.ts` was force-added. Recommend narrowing that rule to `/server/`.

## 6. 90-DAY PLAN (REMAINING)

### MONTH 2 · UPGRADE & ROSTER (target 2027-01)
- Prisma model `BasicsEnlistment { userId, state, size, address, cadenceStart, stripeSubId, createdAt, updatedAt }` + migration.
- State machine (server, pure + tested): `USERSHIP_AI → PENDING → ON_STRENGTH → STEADY_STATE`; `STAND_DOWN` from any active state → `USERSHIP_AI` (ration dropped, AI retained).
- Roster intake form in the tab (sizing for B01–B03, shipping address, cadence start date).
- Stripe: second recurring price USD 100/mo on the existing customer (additive). Webhooks drive `PENDING → ON_STRENGTH`.
- UPGRADE control on the tab for logged-in Usership members; STAND DOWN control when on strength.
- Issue log scaffold (`BasicsIssue { enlistmentId, month, items[], status }`).
- Self-host LiberationMono-Bold.
- **Exit:** a Usership member goes ON STRENGTH and back OFF, end to end (Stripe test mode).

### MONTH 3 · ISSUE & FULFILLMENT (target 2027-02)
- Load engine already exists (`loadForMonth`). Wire it to enlistments: month index = months since cadence start.
- Replace all 23 estimates with supplier quotes; flip `quoted: true`; gate must stay green.
- Printed manifest card generator (PDF, terminal grid, one per box, lists that month's load).
- Scheduled job: create next issue, advance NEXT ISSUE, accrue issue log.
- First real dispatch to a real subscriber; margin verified against actual invoices.
- **Exit:** first real ration ships. Margin verified ≥ 60%.

## 7. DECISIONS NEEDED FROM S-2

1. Confirm or replace the 23-item load (Section 2 of FM-001 was not available).
2. Confirm the landed definition: payment fees excluded (as built) or included (would breach at current estimates).
3. Fulfillment model for M3: self-pack vs 3PL. This sets the pack and freight lines.

## 8. DISTRACTION ELIMINATED

Did not touch the global nav button style or other tabs (Self-care, Kids, Home). Basics only.
