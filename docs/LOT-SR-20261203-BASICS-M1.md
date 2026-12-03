# LOT-SR-20261203 · BASICS · MONTH 1 — LEDGER & DOCTRINE

```
================================================================================
LOT-FM-001 / SELF-ASSEMBLY DIRECTIVE · MODULE: BASIC (RATION) · 90-DAY BUILD
SESSION: 01            DATE: 2026-12-03          BRANCH: claude/beautiful-johnson-49enj0
PHASE:   MONTH 1/3     STATE: EXIT CRITERIA MET (pending deploy)
================================================================================
```

## 00 · STATUS LINE (ONE LINE, AGAINST THE ENVELOPE)

`M1 LEDGER LIVE IN BUILD · 23 LINES · PEAK BOX USD 38.15 / CEILING 40 · MARGIN 61.85% / FLOOR 60 · BASIS: ESTIMATES, 0/23 QUOTED`

## 01 · WHAT SHIPPED

| SEQ | ITEM | FILE |
|---|---|---|
| 01 | 23-line ration manifest, doctrine, terms, state vocabulary, **load engine** (cadence + phase) | `src/shared/constants/basics.ts` |
| 02 | Server-only COGS envelope. Per-line landed estimate, fixed box costs, 12-issue peak/avg check | `src/server/utils/basics-envelope.ts` |
| 03 | Public API `GET /api/public/basics`: manifest without COGS, load profile, envelope **verdict only** | `src/server/routes/public-api.ts` |
| 04 | `GET /basics`: members get the in-app tab, strangers get the standalone OPEN TAB (no login wall) | `src/server/index.ts` |
| 05 | OPEN TAB UI: masthead, doctrine, terms line, ledger, load profile, upgrade path (read-only), status line | `src/client/components/Basics.tsx` |
| 06 | Terminal tokens: `.lot-basic` scope, white/black, 2px rules, square corners, ch-grid, mono bold | `src/client/index.css` |
| 07 | Public entry bundle | `src/client/entries/basics.tsx`, `scripts/build/client.build.ts` |
| 08 | Nav: **Basics** enabled. Members switch tabs in-app; logged-out visitors get a full-page load of `/basics` | `ui/Layout.tsx`, `stores/router.ts`, `entries/app.tsx` |
| 09 | Envelope gate: `yarn basics:envelope`. Exits 1 on ceiling or margin breach | `scripts/basics/envelope-check.ts`, `package.json` |

Screens (1x, verification captures): `docs/basics/basics-desktop.png`, `docs/basics/basics-phone.png`.

## 02 · THE LOAD (PUBLIC)

Six sections: GARMENT 3 · HYGIENE 9 · DENTAL 3 · FIELD CARE 2 · QUARTERS 4 · PROVISION 2 = **23 lines**.
Cadence: 9 MONTHLY · 12 QUARTERLY · 2 SEMI-ANNUAL.

**Load engine.** A line ships on issue N when `(N − 1) mod cadence === phase`. Phases stagger the quarterly
and semi-annual lines across the cycle. Every line ships at least once in any 6 consecutive issues.

Lines per box, issues 01–12: `12 14 12 12 14 12 12 14 12 12 14 12`

## 03 · ENVELOPE (INTERNAL — NOT PUBLISHED)

| ISSUE | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| LANDED USD | 38.15 | 36.75 | 38.05 | 38.15 | 37.05 | 38.05 | 38.15 | 36.75 | 38.05 | 38.15 | 37.05 | 38.05 |

- PEAK 38.15 → margin **61.85%**. AVG 37.70 → margin 62.30%. **CEILING HOLDS. FLOOR HOLDS.**
- Fixed per box: carton 0.90 · manifest card 0.25 · pick/pack 2.00 · postage 8.50 = **11.65**.
- **Finding:** the first draft loaded every quarterly line in the same issue. Peak box was **USD 59.55 (40.45% margin), a breach.**
  The gate caught it. The fix: phase staggering, briefs 1/mo → 2/qtr, deodorant and razors moved to quarterly, pocket tissues 4 → 2 packs, ration bars 4 → 2.
- **Risk:** buffer is **USD 1.85** at peak. Postage is the dominant lever (73% of fixed cost). Every unit cost is a
  PLANNING ESTIMATE. None is a supplier quote. The public page says so ("ENVELOPE BASIS: PLANNING ESTIMATES").

## 04 · VERIFICATION

| CHECK | RESULT |
|---|---|
| `yarn build` (client + server) | GREEN. Only existing warnings (duplicate keys in `badges.ts`) |
| `tsc --noEmit` | 104 errors, all existing before this session (baseline 110). **0 new** |
| `yarn basics:envelope` | EXIT 0 · HOLDS / HOLDS |
| Public verdict via compiled `#server/utils/basics-envelope` | `{"withinCeiling":true,"marginHolds":true,"basis":"PLANNING ESTIMATES"}` |
| Browser render `/basics` at 1280 and 390 wide | No horizontal scroll · 0 console errors · status line reads `ENVELOPE HOLDS` |

Not verified: the full Fastify server with a database, and the in-app tab while logged in. This container has no Postgres.
The in-app path reuses the same component inside the existing `TabPanel`.

## 05 · DECISIONS

1. **COGS isolation by file boundary.** Costs live under `src/server/`, so they never reach the client bundle.
   The public API publishes a verdict and its basis, never figures.
2. **Ceiling enforced on the PEAK box, not the average.** "Never breach the ceiling" applies to every box.
3. **Prior art reviewed, not merged.** Branch `nifty-allen-jWyOe` had a one-shot 3-month build. Its history is unrelated to
   master, it was never merged, and its unpriced 23-item list included supplements (regulatory exposure).
   This session rebuilt Month 1 on current master. Month 2 can reuse its state-machine ideas.
4. **Eliminated distraction:** no disabled UPGRADE button in M1. The path is shown as read-only state boxes.

## 06 · NEXT (MONTH 2 — UPGRADE & ROSTER)

- [ ] `basic_subscriptions` migration; state machine USERSHIP/AI → PENDING → ON STRENGTH → STEADY STATE.
- [ ] Gate UPGRADE on active Usership. Add $100/mo to the existing billing (check which billing provider is live).
- [ ] Roster intake: garment sizing (lines 01–03), shipping address, cadence start date.
- [ ] STAND DOWN: drops the ration, keeps the AI plan.
- [ ] Issue log scaffold. The status line shows the member's real state.
- [ ] **Owner input needed:** confirm the 23-line load and the postage assumption before supplier RFQs start (Month 3).

```
END OF REPORT · LOT-FM-001 · M1 · ELIMINATE ONE DISTRACTION
```
