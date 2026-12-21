# LOT-FM-001 · BASIC (RATION) MODULE — FIELD MANUAL

```
================================================================================
LOT-FM-001 / BASIC (RATION) · REV A · 2026-12-21
STATUS: MONTH 1 OF 3 — LEDGER & DOCTRINE — LIVE (READ-ONLY)
================================================================================
```

The Basics tab is the physical/hardware part of the LOT® System: a civilian
ration subscription that ships on cadence. Members of Usership (the AI plan)
can upgrade to it. This manual is the source for code. When this manual and
the code disagree, fix the code.

> REV A NOTE: the full text of LOT-FM-001 (Section 2 cadence, final 23-item
> load) was not in the repo. Section 2 below is the build agent's draft load,
> sized to the envelope. S-2 must ratify it or replace it. Line numbers are
> stable: replace a line's content, but never renumber.

## 1 · DOCTRINE

1. LOT ISSUES. LOT DOES NOT SELL.
2. THE MEMBER IS ON STRENGTH. THE RATION ARRIVES ON CADENCE.
3. ONE LOAD. TWENTY-THREE LINES. NO CHOICE FATIGUE.
4. UNSCENTED. BLACK. WHITE. NO BRAND ON THE SHELF BUT THE SYSTEM.
5. THE LEDGER IS PUBLIC. WHAT YOU READ IS WHAT SHIPS.
6. STAND DOWN AT ANY TIME. THE AI PLAN REMAINS.

## 1A · ENVELOPE

| TERM | VALUE |
|---|---|
| PRICE | USD 100 / MO, added on top of Usership |
| MARGIN FLOOR | ≥ 60% in **every** issue month |
| LANDED CEILING | ≤ USD 40 per issue (goods + carton + card + pick/pack + freight) |
| CYCLE | 12 months (the LCM of all cadences) |

## 2 · RATION LOAD (23 LINES) — DRAFT, PENDING S-2 RATIFICATION

Cadence: M = monthly · B = every 2 months · Q = quarterly · S = semiannual.
PH = phase offset, i.e. the month index within the cadence (0-based). Heavy
lines are staggered across phases so that no single issue goes over the
ceiling.

| LN | NOMENCLATURE | UI | QTY | CLS | CAD | PH |
|---|---|---|---|---|---|---|
| 01 | TOOTHBRUSH, MANUAL, SOFT | EA | 1 | HYG | Q | 0 |
| 02 | TOOTHPASTE, FLUORIDE, 100 ML | TB | 1 | HYG | M | 0 |
| 03 | FLOSS, WAXED, 50 M | EA | 1 | HYG | Q | 0 |
| 04 | SOAP, BAR, UNSCENTED, 120 G | BR | 2 | HYG | M | 0 |
| 05 | SHAMPOO, UNSCENTED, 400 ML | BT | 1 | HYG | B | 0 |
| 06 | DEODORANT, STICK, UNSCENTED | EA | 1 | HYG | B | 1 |
| 07 | RAZOR, CARTRIDGE, 4-BLADE | PK | 1 | HYG | Q | 1 |
| 08 | LIP BALM, UNSCENTED | EA | 1 | HYG | Q | 2 |
| 09 | SUNSCREEN, SPF 30, 100 ML | TB | 1 | HYG | Q | 2 |
| 10 | TOILET TISSUE, 2-PLY, 6 RL | PK | 1 | PAP | M | 0 |
| 11 | PAPER TOWEL, 2 RL | PK | 1 | PAP | B | 1 |
| 12 | FACIAL TISSUE, 100 CT | BX | 1 | PAP | B | 0 |
| 13 | UNDERWEAR, COTTON, BLACK | PK | 2 | TEX | Q | 1 |
| 14 | SOCKS, CREW, BLACK | PR | 3 | TEX | Q | 2 |
| 15 | T-SHIRT, CREW, BLACK, 180 GSM | EA | 1 | TEX | S | 0 |
| 16 | TOWEL, HAND, WHITE | EA | 1 | TEX | S | 3 |
| 17 | DISH SOAP, CONCENTRATE, 500 ML | BT | 1 | HSE | B | 1 |
| 18 | SPONGE, CELLULOSE | EA | 3 | HSE | M | 0 |
| 19 | LAUNDRY SHEET, 32 CT | PK | 1 | HSE | B | 0 |
| 20 | TRASH BAG, 13 GAL, 20 CT | RL | 1 | HSE | B | 1 |
| 21 | BANDAGE, ADHESIVE, 30 CT | BX | 1 | FLD | S | 4 |
| 22 | BATTERY, AA, ALKALINE, 8 CT | PK | 1 | FLD | S | 2 |
| 23 | NOTEBOOK, FIELD, A5, 48 PG | EA | 1 | FLD | S | 5 |

Source of truth: `src/shared/basics/index.ts`, which is public and ships to
the client. Landed costs live only in `src/server/utils/basics-cogs.ts`, which
is server-only. They are planning estimates until Month 3 replaces them with
supplier quotes. Verify with `yarn basics:envelope`. The command exits 1 on a
breach.

## 3 · VISUAL SPEC (TERMINAL REGISTER)

- TYPE: Liberation Mono Bold → Courier New → monospace. Tabular numerals. No ligatures.
- GROUND / INK: the active LOT theme's `bac` / `acc` (default: white / black). No other colors.
- HIERARCHY: inversion only (`bg-acc text-bac`). No weight ramps and no size ramps.
- RULES: 2px. CORNERS: square. ICONS: none. CASE: upper.
- GRID: fixed `ch` columns. Ledger columns are LN 3ch · NOMENCLATURE 1fr · UI 3ch · QTY 3ch · CAD 3ch.
- STATUS LINE: an inverted 3270 operator bar with fields split by `│`. Fields are FM · MOD · PHASE · STATE · ENVELOPE · NEXT ISSUE.
- VOICE: quartermaster. Imperative. Terse. No marketing copy.
- Tokens: `src/client/components/basics/terminal.tsx`.

## 4 · OPEN TAB (PUBLIC SURFACE)

| PATH | WHO | SERVES |
|---|---|---|
| `/basics` | logged out | the `basics` entry: the public ledger (state GUEST) |
| `/basics` | logged in | the app, with the Basics tab active |
| `GET /api/public/basics` | anyone | JSON: doctrine, price, manifest, envelope verdict (WITHIN/BREACH, no figures) |

## 5 · UPGRADE STATE MACHINE (MONTH 2)

```
USERSHIP/AI ──UPGRADE──▶ PENDING ──ROSTER COMPLETE + 1ST CHARGE──▶ ON STRENGTH
     ▲                      │                                        │
     │                   CANCEL                               1ST ISSUE DELIVERED
     │                      ▼                                        ▼
     └──────STAND DOWN──── (any) ◀──────────STAND DOWN──────── STEADY STATE
```
STAND DOWN drops the ration and keeps the AI plan. The state type is already
declared in `#shared/basics` (`BasicsState`).

## 6 · 90-DAY BUILD

| MO | NAME | EXIT | STATUS |
|---|---|---|---|
| 1 | LEDGER & DOCTRINE | a stranger can read what LOT issues and on what terms | **DONE · 2026-12-21** |
| 2 | UPGRADE & ROSTER | a Usership member can go ON STRENGTH and back OFF | OPEN |
| 3 | ISSUE & FULFILLMENT | the first ration ships, margin ≥ 60% verified | OPEN |

### Month 2 backlog
1. Migration: create `basics_enrollments` (userId, state, roster JSON, cadenceStart, stoodDownAt) and `basics_events` (an append-only issue/state log).
2. `POST /api/basics/upgrade`, `/roster`, `/stand-down`. Enforce state-machine guards on the server.
3. Billing: a recurring USD 100/mo item added on top of the existing Usership subscription. Find out which payment rail the repo uses before building this.
4. Roster intake UI: sizing (underwear, socks, T-shirt), shipping address (continental US), cadence start.
5. Wire the STATE field on the status line to the real enrollment state.

### Month 3 backlog
1. Load engine: `loadForMonth(m)` is already in place. Add issue scheduling from cadenceStart and advance NEXT ISSUE.
2. Replace the 23 ESTIMATE costs with QUOTE figures. The envelope script must stay green.
3. Generate the manifest card (printable, terminal register) for each issue.
4. Dispatch the first issue and record it in the issue log.
