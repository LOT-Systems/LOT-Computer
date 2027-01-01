# BASICS — 90-DAY PLAN (LOT-FM-001)

Envelope: USD 100/MO · margin ≥ 60% · landed ≤ USD 40 · 23-line load.

| MONTH | BUILD | EXIT | STATE (2027-01-01) |
|-------|-------|------|--------------------|
| 1 | OPEN TAB: 23-line ledger, doctrine, price, status line, public JSON `GET /api/public/basics` | stranger reads what LOT issues, on what terms | DONE in-app + public page `/open-tab` (2026-10-06). `/basics` direct-load route restored + browser smoke `npm run basics:smoke` (2026-11-29) |
| 2 | UPGRADE state machine, roster intake, additive billing record, STAND DOWN, issue log | Usership member goes ON STRENGTH and back OFF | DONE (billing LEDGERED only — no processor). EXIT browser-verified 2026-12-01: `npm run basics:upgrade-smoke`. Queue + operator view re-read without reload 2026-12-02. Sizing intake (TEE/BRIEF/SOCK) and live Postgres test 2026-12-22. AMEND ROSTER while ON STRENGTH 2026-12-23 |
| 3 | load engine (monthly + quarterly), supplier quotes vs ceiling, printed manifest card, first dispatch, NEXT ISSUE advance | first real ration ships; margin verified ≥ 60% | ENGINE BUILT (card, load, dispatch queue, quote intake). Dispatch envelope-gated 2026-11-25. ONLY lines never reissued on rejoin, stale-card dispatch refused 2026-12-23. Lapsed Usership holds dispatch, and other metadata writers cannot erase the record 2026-12-24. Cards print (one or all due, 4x6 or Letter) and unsized rosters are held 2026-12-27. Payment confirmed ahead of dispatch, paid issue ships before STAND DOWN completes (§6.4) 2026-12-28. S-2 records held lines, card prints HOLD 2026-12-29. Dispatch names its issue number, so an overdue box is not booked twice; roster intake needs a live Usership 2026-12-30. S-2 corrects a tracking number after dispatch, final boxes included 2026-12-31. Roster form survives month rollover 2027-01-01. No real shipment — blockers below |

## Modules
- `src/shared/basics/manifest.ts` — LOT-FM-001 REV A §2.1 register verbatim (items 001–023, CONSUMABLE/DURABLE/BRAND, month-list cadence, ONLY lines issue once), doctrine, terms (§5.3), price (no COGS). Conformed 2026-12-20; the earlier 23 lines were provisional and did not match the manual.
- `src/shared/basics/engine.ts` — pure state machine, roster validation, billing math, envelope check.
- `src/server/routes/basics.ts` — `GET /api/basics`, `POST /api/basics/{upgrade,roster,roster/amend,stand-down}`; record in `user.metadata.basics`. `User.save()` (`models/user.ts`) keeps every other metadata writer off it; never write metadata with `User.update()` or raw SQL.
- `src/client/components/OpenTab.tsx` + `entries/open-tab.tsx` — public page; `basics/Ledger.tsx` — ledger pieces shared with the tab.
- `src/client/components/Basics.tsx`, `basics/Enroll.tsx`, `basics/useBasic.ts` — tab UI.
- `src/shared/basics/card.ts` — printed manifest card (48-col text).
- `src/client/components/basics/printCards.ts` — prints cards, one per page; print rules in `index.css` (`#ration-print`). House face `font-ration` = `public/fonts/LiberationMono-Bold.ttf` (OFL).
- `src/server/basics/cogs.ts` — REV A §2.1 EST COGS + §1.2 fulfillment 7.00 / packaging 3.00 (server-only) + envelope; `npm run basics:envelope` exits 1 on breach.
- Admin: `GET /api/basics/admin/queue`, `POST /api/basics/admin/payment {userId,issue,payment}` or `{userId,issue,void:true}`, `POST /api/basics/admin/holds {userId,holds:"005 008",rosterRev}` (empty clears), `POST /api/basics/admin/dispatch {userId,issue,tracking,payment?,rosterRev?}`, `GET /api/basics/admin/shipped` (last 50 boxes), `POST /api/basics/admin/tracking {userId,issue,was,tracking}` (UI: `basics/Dispatched.tsx`), `GET /api/basics/admin/envelope`.
- `src/server/basics/quotes.ts` + `quotes-csv.ts` + `quotes.data.ts` — supplier quote intake (data empty), CSV parser/validator; live quotes override estimates; QUOTED only at 23/23. `npm run basics:rfq` writes `docs/technical/BASICS-RFQ.md`.
- `scripts/tests/basics-live.test.ts` — `npm run basics:live` (after `build`): real server + throwaway Postgres; gates, full path, restart, 12 concurrent dispatches ship once, no metadata in logs.
- `scripts/tests/basics-engine.test.ts` — `npm run basics:test`.
- `scripts/tests/basics-upgrade.smoke.ts` — `npm run basics:upgrade-smoke` (after `client:build`): real app bundle at `/basics`, API answered by the shared engine; clicks UPGRADE → roster (reject empty, accept valid) → ON STRENGTH → reload → S-2 DISPATCH → STEADY STATE → STAND DOWN → USERSHIP; phone 390px no h-scroll; zero page errors.
- `scripts/tests/basics-open-tab.smoke.cjs` — `npm run basics:smoke` (after `client:build`): headless Chromium, desktop + phone, 23 rows, price line, no COGS leak, no h-scroll, no errors, `/basics` in KNOWN_CLIENT_ROUTES.

## State machine
USERSHIP → (UPGRADE) PENDING → (ROSTER_COMPLETE) ON STRENGTH → (ISSUE_DISPATCHED) STEADY STATE.
STAND DOWN from PENDING / ON STRENGTH / STEADY STATE → USERSHIP. Drops ration, retains AI.
If the next issue is paid (`record.paid`), STAND DOWN sets `finalIssue` instead: billing CANCELLED, box ships, then USERSHIP. Voiding the payment also completes it.

## Month 3 prerequisites (need S-2 / outside the repo)
1. Payment processor (none in repo). Billing is ledgered, not charged.
2. Supplier quotes for all 23 lines: send `BASICS-RFQ.md`, put answers in a CSV, run `npm run basics:quotes -- sheet.csv` (dry run: validates, projects envelope) then `--write` (refuses a breaching sheet; writes `quotes.data.ts`). Margin is VERIFIED only at 23/23 live quotes.
3. Fulfillment partner / ship-from address; US-only until decided.
4. ~~Public OPEN TAB page~~ DONE: `GET /open-tab` (no auth) + `GET /api/public/basics`.
5. Legal review of the "issued, not sold" wording. (Ingestibles left the load with the REV A conform, 2026-12-20.)

## Repo hazard (fixed 2026-10-05)
`.gitignore` had `server/`, which silently ignored every NEW file under `src/server/`. Prior Basics sessions built `routes/basics.ts` and `cogs.ts` and they never reached git. Now `/server/`.
