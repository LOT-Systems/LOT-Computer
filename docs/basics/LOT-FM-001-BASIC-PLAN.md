# LOT-FM-001 / BASIC (RATION) — 90-DAY BUILD PLAN

```
DOCUMENT:  LOT-FM-001-BASIC-PLAN
MODULE:    BASIC (RATION) — the Basics tab
OWNER:     S-2
WINDOW:    2026-12-12 → 2027-03-12  (3 × 30-day months)
BRANCH:    claude/beautiful-johnson-cykcfu
STATUS:    MONTH 1 — INCREMENT 1 SHIPPED TO BRANCH (read-only ledger live in code)
```

This file is the standing order for every scheduled session on the Basics tab.
Each session: read this file, pick up at **NEXT ACTION**, ship one working
increment, update the tracker below, and push a session report to
`docs/basics/LOT-SR-YYYYMMDD-BASICS-*.md`.

---

## 0. ENVELOPE (hard limits — every session checks these)

| TERM | VALUE | GATE |
|---|---|---|
| Price | USD 100 / month, additive to Usership (AI) | `BASICS_PRICE_USD` |
| Landed ceiling | USD 40.00 per issue, every issue | `npm run basics:verify` exits 1 on breach |
| Gross margin floor | ≥ 60% | derived: 1 − ceiling / price |
| Manifest | exactly 23 lines | verifier fails if ≠ 23 |
| COGS visibility | server only | `src/server/utils/basics-cogs.ts`; never imported by client/shared |

Current envelope (planning estimates, 12-issue horizon): **max landed $33.30,
avg $31.35, min gross 67%, net of card fees ≥ 64%.** Headroom at peak: $6.70.

---

## 1. ARCHITECTURE (as built)

```
src/shared/constants/basics.ts      PUBLIC. Doctrine, 23-item manifest (nomenclature,
                                    U/I, cadence), load engine (loadForMonth),
                                    strength states, getBasicsPublicLedger().
src/server/utils/basics-cogs.ts     SERVER ONLY. Unit COGS, fixed per-issue costs,
                                    costIssue(), verifyBasicsEnvelope().
scripts/basics/verify-envelope.ts   Gate. `npm run basics:verify`.
src/client/components/Basics.tsx    OPEN TAB surface + BasicsStatusLine.
src/client/entries/basics.tsx       Logged-out entry for /basics.
GET /basics                         Members → app (Basics tab). Strangers → public ledger.
GET /api/public/basics              Machine-readable ledger. No cost fields.
```

Nav: `Basics` is now an active tab (logged-in and logged-out). Logged-out nav
does full-page navigation between the separate public entries (`/`, `/basics`).

---

## 2. CADENCE (the load engine)

Month-of-strength `m` is 0-based. An item ships when `m ≥ offset` and
`(m − offset) % every == 0`.

| CADENCE | LINES |
|---|---|
| MONTHLY | 01 toothpaste · 04 soap · 14 tissue · 18 oats · 19 tea · 20 electrolyte · 21 nuts · 23 manifest card |
| EVERY 2 MO | 05 shampoo (o0) · 07 razor (o0) · 06 deodorant (o1) · 15 sponge (o1) · 16 laundry (o1) |
| EVERY 3 MO | 02 toothbrush · 17 trash bags (o0) · 03 floss · 11 underwear (o1) · 08 lip balm · 12 socks · 22 AA (o2) |
| EVERY 6 MO | 13 T-shirt (o3) · 09 sunscreen (o4) |
| ANNUAL | 10 nail clipper (o0) |

Offsets are phased so heavy lines never stack in one box. Any change to
cadence or offset must re-run the gate.

---

## 3. MONTH-BY-MONTH PLAN

### MONTH 1 — LEDGER & DOCTRINE (2026-12-12 → 2027-01-11)
EXIT: a stranger can read what LOT issues and on what terms. Read-only. Live.

| # | TASK | STATE |
|---|---|---|
| 1.1 | Manifest + doctrine + price as shared constants | DONE (S1) |
| 1.2 | Server-only COGS table + envelope verifier + npm gate | DONE (S1) |
| 1.3 | OPEN TAB component: doctrine, manifest ledger, first issue, terms | DONE (S1) |
| 1.4 | Status-line component (3270 register) | DONE (S1) |
| 1.5 | `/basics` public route + logged-out entry + nav enabled | DONE (S1) |
| 1.6 | `GET /api/public/basics` JSON ledger | DONE (S1) |
| 1.7 | Self-host Liberation Mono Bold (woff2, OFL) so the ledger does not fall back to Courier on non-Linux clients | OPEN |
| 1.8 | Basics-scoped token sheet (`--basics-ground/ink`) so the ledger stays white/black even under colored themes — **needs S-2 call** (see §5 Q1) | OPEN |
| 1.9 | Merge to master + deploy; verify `/basics` live logged-out on production | OPEN — needs S-2 merge |
| 1.10 | About.tsx "Basics Tab" row: point to this branch/plan (old row cites deleted branch nifty-allen-jWyOe) | OPEN |

### MONTH 2 — UPGRADE & ROSTER (2027-01-12 → 2027-02-10)
EXIT: a Usership member can go ON STRENGTH and back OFF, end to end.

| # | TASK |
|---|---|
| 2.1 | Migration: `basics_roster` (userId, strength, sizing JSON, ship-to, cadenceStart, monthOfStrength, stoodDownAt) and `basics_issue_log` (userId, month, items[], landed, status, tracking) |
| 2.2 | State machine (server): USERSHIP_AI → PENDING → ON_STRENGTH → STEADY_STATE; any → STOOD_DOWN; STOOD_DOWN → PENDING. Transitions only via server; illegal transitions 409 |
| 2.3 | UPGRADE control enabled for Usership members only; non-Usership sees "REQUIRES USERSHIP (AI)" |
| 2.4 | Roster intake form (terminal-style fields): garment size (S/M/L/XL), sock size, ship-to (US only), cadence start date |
| 2.5 | Billing: recurring USD 100/mo additive line. Discover current Usership billing path first (Stripe? manual?) — **needs S-2 call** (§5 Q2). Webhook → PENDING→ON_STRENGTH on first successful charge |
| 2.6 | STAND DOWN: cancels ration line only, Usership tag untouched; confirm dialog in quartermaster voice |
| 2.7 | Issue log scaffold rendered on the tab (empty ledger with headers) |
| 2.8 | Status line becomes live: YOU / MONTH OF STRENGTH / NEXT ISSUE |
| 2.9 | Log events: `BASIC-UP:` `BASIC-ON:` `BASIC-DN:` in Logs.tsx handler table |

### MONTH 3 — ISSUE & FULFILLMENT (2027-02-11 → 2027-03-12)
EXIT: first real ration ships to a real subscriber. Margin verified ≥ 60%.

| # | TASK |
|---|---|
| 3.1 | Issue engine job (scheduled-jobs.ts): on cadence day, compute `loadForMonth(monthOfStrength)`, cost it, refuse to issue if landed > 40, write issue-log row |
| 3.2 | Supplier quotes: replace each `ESTIMATE` in `BASICS_UNIT_COGS` with `QUOTE`; gate must stay green. Freight from real carrier rate card |
| 3.3 | Printed manifest card: server-rendered print sheet (A6, mono, member name, month, 23-line checklist with ✕ for issued lines) |
| 3.4 | Admin pick list in `/us` (Usership/admin only): who ships this cycle, what lines, sizes |
| 3.5 | Dispatch: mark shipped + tracking → status line NEXT ISSUE advances; member sees issue row |
| 3.6 | First issue scheduled and dispatched to a real subscriber |
| 3.7 | Margin audit: actual landed vs. ceiling for issue #1, recorded in session report |

---

## 4. TRACKER

| SESSION | DATE | MONTH | RESULT | REPORT |
|---|---|---|---|---|
| S1 | 2026-12-12 | M1 | GREEN — 1.1–1.6 shipped to branch | `LOT-SR-20261212-BASICS-M1-S1.md` |

**NEXT ACTION (S2):** 1.7 self-host Liberation Mono Bold → 1.10 About row →
start 2.1 migrations. Do 1.8 and 2.5 only after S-2 answers §5.

---

## 5. OPEN QUESTIONS FOR S-2

1. **Theme override.** House style says white ground / black ink. The LOT app
   has user themes (colored accents, dark, mirror). The ledger currently uses
   the app's `acc`/`bac` tokens, so it inverts correctly in every theme but is
   not always black-on-white. Force pure white/black on the Basics tab?
2. **Billing rail.** How is Usership billed today? The UPGRADE path needs to
   add a USD 100/mo line to the same rail.
3. **Manifest sign-off.** The 23 lines and cadences are a draft built to fit the
   ceiling (FM-001's own Section 2 list was not in the repo). Confirm or send
   the canonical list; the gate will re-verify.
4. **Ship zone.** Domestic US only for issue #1?
