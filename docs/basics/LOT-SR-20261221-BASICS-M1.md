# LOT-SR-20261221 · BASICS · MONTH 1 · SESSION 1

```
================================================================================
SESSION REPORT · LOT-FM-001 BASIC (RATION) · 2026-12-21
ROUTINE: Basics (scheduled) · BRANCH: claude/beautiful-johnson-7ep5es
PHASE: MONTH 1 — LEDGER & DOCTRINE · RESULT: EXIT CRITERIA MET (pending deploy)
================================================================================
```

## STATUS LINE (VS ENVELOPE)
`MONTH 1 DONE · OPEN TAB BUILT · 23 LINES · PEAK LANDED 36.25/40.00 · MIN MARGIN 64%/60% · ENVELOPE WITHIN (ESTIMATES, 0/23 QUOTED)`

## WHAT WAS BUILT
| # | ITEM | FILE |
|---|---|---|
| 1 | Public manifest, doctrine, price, cadence helpers, state types | `src/shared/basics/index.ts` |
| 2 | Server-only landed-cost table and envelope evaluator | `src/server/utils/basics-cogs.ts` |
| 3 | `GET /api/public/basics` (cost withheld, verdict published) | `src/server/routes/public-api.ts` |
| 4 | Terminal tokens (font, inversion, 2px rules) | `src/client/components/basics/terminal.tsx` |
| 5 | Reusable 3270 status-line component | `src/client/components/basics/StatusLine.tsx` |
| 6 | OPEN TAB ledger UI | `src/client/components/basics/Basics.tsx` |
| 7 | In-app tab (state derived from the Usership tag) | `src/client/components/basics/BasicsTab.tsx` |
| 8 | Basics nav button enabled, `/basics` route, TabPanel | `Layout.tsx`, `router.ts`, `entries/app.tsx` |
| 9 | Public logged-out entry at `/basics` | `entries/basics.tsx`, `server/index.ts`, `server/server.ts`, `client.build.ts` |
| 10 | Envelope gate script (`yarn basics:envelope`) | `scripts/basics-envelope.ts`, `package.json` |
| 11 | `#shared/basics` ESM import map | `package.json` |
| 12 | Service worker cache bump so clients load the new bundle | `public/sw.js` → v2026-12-21-001 |
| 13 | Field manual and 90-day plan | `docs/basics/LOT-FM-001-BASIC-RATION.md` |

## VERIFICATION
- `yarn server:build`: GREEN. `dist/server/shared/basics/index.js` is emitted, and the `#shared/basics` import resolves under Node ESM.
- `yarn client:build`: GREEN. The new `basics.js` entry is emitted.
- `tsc --noEmit`: 104 errors before and after this change. All 104 already existed, and none are in the new files.
- COGS leak check: `LINE_COST_USD` / `basics-cogs` do **not** appear in `dist/client`.
- Render check (Playwright, built bundle, mock API): desktop 1280 and phone 375 both render with no horizontal scroll. The status line reads `ENVELOPE WITHIN`. Screenshots: `LOT-FM-001-open-tab-desktop.png`, `LOT-FM-001-open-tab-phone.png`.
- Not verified: the full server with a database (no Postgres in this container). The `/basics` logged-out routing is checked by code review only.

## ENVELOPE (yarn basics:envelope)
```
LOT-FM-001 · BASIC · ENVELOPE CHECK
MO  LINES  LANDED   MARGIN
01  10     32.25    68%
02  10     35.55    64%
03  11     36.25    64%
04  11     31.05    69%
05  10     35.95    64%
06  12     35.35    65%
07  10     32.25    68%
08  10     35.55    64%
09  11     36.25    64%
10  11     31.05    69%
11  10     35.95    64%
12  12     35.35    65%
PEAK 36.25 / CEILING 40.00 · AVG 34.40 · MIN MARGIN 64% / FLOOR 60%
QUOTED LINES 0/23 · CEILING WITHIN · MARGIN WITHIN
```

## DECISIONS
1. **The 23-item load is a draft.** The LOT-FM-001 source text (Section 2) is not in the repo, so the build agent drafted a load that fits inside the envelope. **S-2 must ratify it.**
2. **Price is USD 100/mo, per this directive.** This conflicts with `docs/corporate/LOT_FMCG_SUBSCRIPTION_PLAN_2027.md`, which says USD 399 Basic Essentials and USD 99 modules. The directive governs. The plan doc should be reconciled.
3. **Ground and ink follow the active LOT theme** (`bac`/`acc`) rather than hard-coded white/black. The default theme is white/black. This keeps Basics consistent with the user's chosen theme while hierarchy stays inversion-only.
4. **Liberation Mono is referenced by name but not bundled.** Systems without it fall back to Courier New. Bundling the font file is optional later work.
5. **The ceiling applies to every issue month**, not just the average. Phase offsets stagger the heavy lines.

## NEXT SESSION (MONTH 2 · UPGRADE & ROSTER)
- Find the existing billing rail for Usership.
- Add the DB migration for enrollments and the event log.
- Build the upgrade / roster / stand-down endpoints and the state machine.
- Build the roster intake UI.
- Wire STATE on the status line.

## ELIMINATE ONE DISTRACTION
Cut: per-item class column on the ledger. CLASS lives in the hover title and the manual; the ledger shows only LN / NOMENCLATURE / UI / QTY / CAD.
