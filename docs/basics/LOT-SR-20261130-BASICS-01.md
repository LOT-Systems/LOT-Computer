# LOT-SR-20261130-BASICS-01 — BASIC (RATION) MODULE · SESSION 01

```
================================================================================
LOT-FM-001 / SELF-ASSEMBLY DIRECTIVE · MODULE: BASIC (RATION) · 90-DAY BUILD
SESSION 01 · 2026-11-30 · BRANCH claude/beautiful-johnson-u4df65
STATUS: M1 LIVE-READY · M2 OPERATIONAL (BILLING UNPROVISIONED) · M3 ENGINE BUILT
================================================================================
```

## 0. ONE-LINE STATUS AGAINST THE ENVELOPE

**USD 100/MO · PEAK LANDED USD 37.35 (ISSUE 5) · MIN MARGIN 62.6% · CEILING HOLDS ON ESTIMATES · 0/23 SUPPLIER QUOTES CONFIRMED.**

---

## 1. INTAKE

| Field | Value |
|---|---|
| Directive | LOT-FM-001 — build the BASICS tab (physical layer) over 90 days |
| Base | `master` @ `9f2b88c` |
| Prior art | `claude/nifty-allen-jWyOe` (single commit `8b07ca9`, unrelated history, no merge base with current master). Read for reference. Not merged. |
| Approach | Fresh build on current master. Shared doctrine module + server-only COGS + member API + OPEN TAB public page + member tab. |

The LOT-FM-001 manual's Section 2 (cadence table) and 23-item list were **not in the repo or the directive**. The 23-item load below is this session's proposal. Treat it as a draft for S-2 sign-off.

---

## 2. WHAT SHIPPED THIS SESSION

### 2.1 Files

| Path | Role |
|---|---|
| `src/shared/basics.ts` | Doctrine: price, ceiling, margin floor, 23-line manifest, load engine `issueLoad(n)`, roster validation, UPGRADE state machine, issue types. **Contains no COGS.** |
| `src/server/utils/basics-cogs.ts` | **Server only.** Per-line COGS estimates, box overhead, `issueCost(n)`, `annualCostReport()`. |
| `src/server/routes/basics-api.ts` | Member API `/api/basics` + quartermaster API `/admin-api/basics` |
| `src/server/index.ts` | Registers routes; `/basics` added to client routes. Logged-out → public `basics` entry (OPEN TAB), logged-in → app |
| `src/client/components/Basics/Ledger.tsx` | StatusLine, Doctrine, PriceLine, ManifestLedger, OpenTab |
| `src/client/components/Basics/Basics.tsx` | Member tab: strength pipeline, UPGRADE, roster intake, STAND DOWN, issue log, printable manifest card |
| `src/client/entries/basics.tsx` | Public OPEN TAB entry |
| `src/client/index.css` | `.lot-basic` terminal tokens (see §5) |
| `src/client/stores/router.ts`, `ui/Layout.tsx`, `entries/app.tsx`, `queries.ts`, `scripts/build/client.build.ts` | Route, nav enable (logged-in), tab panel, queries, build entry |
| `scripts/tests/basics-check.ts` | Envelope check (manifest, load engine, COGS ceiling, margin, state machine) |
| `scripts/tests/basics-api-check.mjs` | End-to-end UPGRADE / STAND DOWN drill against compiled routes, no DB |
| `docs/basics/open-tab-*.png` | Render evidence (desktop 1280, phone 390) |

### 2.2 Month status

| Month | Build | State |
|---|---|---|
| **M1 LEDGER & DOCTRINE** | OPEN TAB at `/basics`, public, read-only. 23-line ledger (NSN, nomenclature, issue qty, cadence, class; COGS withheld). Doctrine. Price line. Status line. Tokens + grid. | **DONE.** Ships on deploy. |
| **M2 UPGRADE & ROSTER** | State machine USERSHIP/AI → PENDING → ON STRENGTH → STEADY STATE. Roster intake (name, CONUS address, top/bottom/sock size, first-issue month). STAND DOWN (drops ration, cancels scheduled issues, AI untouched). Issue log. | **OPERATIONAL, ONE GAP:** the $100/mo charge is recorded as `PENDING_PROVISION`, not collected. No payment processor SDK in the repo. |
| **M3 ISSUE & FULFILLMENT** | Load engine with staggered cadence. COGS ceiling check per issue. Printable manifest card (print CSS, sized lines resolved from roster). Quartermaster advance SCHEDULED → PACKED → DISPATCHED → DELIVERED with tracking; DELIVERED schedules the next issue and moves ON STRENGTH → STEADY STATE. | **ENGINE BUILT.** Blocked on supplier quotes, billing, and a first real subscriber. |

---

## 3. THE 23-ITEM LOAD (PROPOSED)

Cadence = issued every N months. Offset staggers heavy lines so no single box breaches the ceiling.

| NSN | Nomenclature | Issue | Cadence | Class |
|---|---|---|---|---|
| 01 | TOOTHBRUSH, MANUAL, SOFT | 1 EA | Q3MO | HYG |
| 02 | TOOTHPASTE, FLUORIDE, 100ML | 1 TU | MONTHLY | HYG |
| 03 | FLOSS, DENTAL, WAXED, 50M | 1 EA | Q2MO | HYG |
| 04 | SOAP, BAR, UNSCENTED, 110G | 1 EA | MONTHLY | HYG |
| 05 | SHAMPOO, UNSCENTED, 250ML | 1 BT | Q2MO | HYG |
| 06 | DEODORANT, STICK, UNSCENTED | 1 EA | Q2MO | HYG |
| 07 | RAZOR, CARTRIDGE, REFILL | 2 EA | MONTHLY | HYG |
| 08 | LIP BALM, PLAIN | 1 EA | Q3MO | HYG |
| 09 | SUNSCREEN, MINERAL, SPF 30 | 1 TU | Q3MO | HYG |
| 10 | HAND CREAM, FRAGRANCE-FREE | 1 TU | Q3MO | HYG |
| 11 | NAIL CLIPPER, STEEL | 1 EA | ANNUAL | HYG |
| 12 | UNDERWEAR, BRIEF, COTTON, BLACK | 1 EA | MONTHLY | APP (sized) |
| 13 | SOCKS, CREW, COTTON, BLACK | 1 PR | MONTHLY | APP (sized) |
| 14 | T-SHIRT, CREW, COTTON, WHITE | 1 EA | Q3MO | APP (sized) |
| 15 | TOWEL, HAND, COTTON, WHITE | 1 EA | Q6MO | APP |
| 16 | BANDAGE, ADHESIVE, ASSORTED | 1 BX | Q6MO | MED |
| 17 | ELECTROLYTE, POWDER, SACHET | 6 EA | MONTHLY | MED |
| 18 | MULTIVITAMIN, TABLET, 30 CT | 1 BT | MONTHLY | MED |
| 19 | COFFEE, GROUND, 250G | 1 BG | MONTHLY | SUS |
| 20 | TEA, BLACK, BAGGED, 25 CT | 1 BX | MONTHLY | SUS |
| 21 | OATS, ROLLED, 1KG | 1 BG | Q2MO | SUS |
| 22 | PEN, BALLPOINT, BLACK | 2 EA | Q6MO | OPS |
| 23 | NOTEBOOK, FIELD, RULED, A6 | 1 EA | Q3MO | OPS |

### 3.1 Finding: the first-cut load broke the ceiling

The first draft (3 briefs + 3 pairs of socks every quarter, 2 T-shirts every 6 months, 4 razor cartridges, 2 soap bars, 10 electrolyte sachets, 340 g coffee) averaged **USD ~41.90 landed per month**. That breaches the USD 40 ceiling on average, so no amount of staggering could fix it. Peak issue was USD 46.65, a 53.4% margin.

The fix, made as a quartermaster would:
- Apparel goes flat: 1 brief and 1 pair of socks every month, and 1 T-shirt every quarter. The member gets the same number of pieces each year, and the boxes level out.
- Consumables are trimmed: razors 4→2, soap 2→1, electrolyte 10→6, coffee 340 g→250 g, oats monthly→Q2MO.
- Offsets were set so the Q2, Q3 and Q6 lines never stack in the same month.

### 3.2 12-month cost cycle (ESTIMATES — server-side only, never shown to the client)

Overhead per box: carton USD 1.20 + card USD 0.15 + postage USD 9.50 = **USD 10.85**.

```
ISSUE  LINES  GOODS    LANDED   MARGIN
    1     13   25.20    36.05   64.0%
    2     13   24.90    35.75   64.3%
    3     14   26.10    36.95   63.0%
    4     13   26.30    37.15   62.9%
    5     15   26.50    37.35   62.6%   ← PEAK
    6     14   25.00    35.85   64.2%
    7     13   25.20    36.05   64.0%
    8     13   24.90    35.75   64.3%
    9     14   26.10    36.95   63.0%
   10     13   26.30    37.15   62.9%
   11     14   25.00    35.85   64.2%
   12     14   25.00    35.85   64.2%
```

Headroom at peak: **USD 2.65.** That is thin. If postage comes in above USD 12.15 at peak weight, the ceiling breaks. A postage quote is the first thing to confirm.

---

## 4. UPGRADE STATE MACHINE

```
USERSHIP/AI ──UPGRADE──▶ PENDING ──ROSTER_CONFIRMED──▶ ON STRENGTH ──FIRST_ISSUE_DELIVERED──▶ STEADY STATE
     ▲                      │                              │                                     │
     └───────STAND_DOWN─────┴──────────────────────────────┴─────────────────────────────────────┘
```

- UPGRADE requires the `Usership` tag. Everyone else sees the ledger and the line "UPGRADE REQUIRES USERSHIP".
- The roster can be amended while ON STRENGTH or STEADY STATE. That does not change state.
- STAND DOWN cancels any issue still SCHEDULED and sets billing to NONE. It never touches tags or the AI engine.
- After a STAND DOWN, a re-up continues the load rotation from the next issue number, shipped in the newly chosen month.
- State is stored in `user.metadata.basic` (JSONB), so no migration was needed. The last 50 transitions are kept in `history`.

### API

| Method | Path | Who | Effect |
|---|---|---|---|
| GET | `/api/basics` | member | view: eligible, state, roster, issues, nextIssue, billing |
| POST | `/api/basics/upgrade` | Usership | USERSHIP → PENDING |
| POST | `/api/basics/roster` | member | PENDING → ON STRENGTH, schedules issue; or amends roster |
| POST | `/api/basics/stand-down` | member | → USERSHIP |
| POST | `/admin-api/basics/:userId/issues/:no/advance` | admin only (checked in handler; the admin-api group alone also admits Usership) | next fulfillment status, optional `tracking` |

---

## 5. VISUAL SPEC → CODE

| Spec | Implementation |
|---|---|
| LiberationMono-Bold | `font-family: 'Liberation Mono', 'LiberationMono-Bold', 'Courier New', monospace; font-weight: 700`. The font file is not bundled, so it falls back to Courier New where it isn't installed. |
| White ground / black ink | `--lb-ground:#fff; --lb-ink:#000`, scoped to `.lot-basic`. The surface ignores the app theme on purpose. |
| Inversion-only hierarchy | Section heads, status line, active pipeline state, primary buttons and row hover are all ink-on-ground swaps. No weights, sizes or opacity beyond the H1. |
| 2px rules · square corners | `--lb-rule: 2px solid`. `border-radius:0 !important` and no shadows inside the scope. |
| Fixed character grid | Padding and gaps in `ch`; 20px line rhythm (18px on phone); ledger columns `nowrap` except nomenclature. |
| No icons, no color, no marketing | None present. The copy is imperative. |
| Phone | Tested at 390px with no horizontal scroll (scrollWidth = 390). CLASS column hidden; form fields stack. |

Render evidence: `docs/basics/open-tab-desktop.png`, `docs/basics/open-tab-phone.png`.

---

## 6. VERIFICATION

| Check | Result |
|---|---|
| `yarn server:build` | GREEN |
| `yarn client:build` | GREEN (`dist/client/js/basics.js` emitted). Pre-existing duplicate-key warnings in `badges.ts` are unchanged. |
| `tsc --noEmit` on new and touched files | 0 new errors. The repo has a pre-existing baseline of about 100 errors, including `router.ts` RouterConfig, which is unchanged. |
| `npx tsx scripts/tests/basics-check.ts` | **GREEN — ENVELOPE HOLDS** (17 checks) |
| `scripts/tests/basics-api-check.mjs` (with placeholder DB env, stubbed user) | **GREEN — UPGRADE PATH HOLDS** (18 checks: 403 for non-Usership, 409 when skipping a state, 400 on a bad ZIP, full fulfillment cycle, STAND DOWN, re-up rotation, Usership retained) |
| Chromium render, OPEN TAB 1280 / 390 | 23 rows, no console errors, no horizontal overflow |
| Member tab render in the live app | **NOT VERIFIED.** It needs a DB-backed session. It compiles, type-checks and is driven by the API tested above. |

---

## 7. OPEN ITEMS (BLOCKERS TO M2/M3 EXIT)

1. **Billing — S-2 decision.** No Stripe SDK in the repo. `stripeCustomerId` exists on User, but nothing creates charges. To provision: create a USD 100/mo Price and add it as a second subscription item to the Usership subscription on ROSTER_CONFIRMED; remove it on STAND DOWN. Until then the UI shows "AWAITING PROVISION" and no one is charged.
2. **Supplier quotes.** 0/23 confirmed. Record each in `BASIC_COGS[nsn].quote`; `basics-check` reports the count. Postage goes first, because it has the least headroom.
3. **Manifest sign-off.** The 23 lines are this session's proposal. The source FM-001 Section 2 was not available.
4. **Fulfillment console.** The quartermaster advance exists only as an API. The next session should add a minimal `/us` view listing ON STRENGTH members and their next issue.
5. **Logged-out nav.** The logged-out nav array still lists Basics as disabled, but logged-out users never render Layout, so this has no visible effect.

## 8. NEXT SESSION (ONE DISTRACTION ELIMINATED)

Do the fulfillment console in `/us` and nothing else: ON STRENGTH roster, next-issue load with resolved sizes, advance button, and tracking input. Billing waits for the S-2 processor decision.

```
END LOT-SR-20261130-BASICS-01
```
