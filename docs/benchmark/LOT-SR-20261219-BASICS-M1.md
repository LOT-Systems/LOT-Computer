# LOT-SR-20261219-BASICS-M1 — SESSION REPORT

```
================================================================================
LOT SYSTEMS / SESSION REPORT
DOCUMENT:  LOT-SR-20261219-BASICS-M1
MODULE:    BASICS (BASIC RATION) · LOT-FM-001 REV A
PHASE:     MONTH 1 / 3 — LEDGER & DOCTRINE
DAY:       0 OF 90 (2026-12-19)
TRIGGER:   SCHEDULED ROUTINE "BASICS"
BRANCH:    claude/beautiful-johnson-q0ku0y
RESULT:    GREEN — M1 BUILT. AWAITING DEPLOY.
================================================================================
```

## 00 STATUS AGAINST THE ENVELOPE

```
M1 BUILT | 23 ITEMS | WORST MONTH $29.20 LANDED ≤ $40 | MIN MARGIN 70.8% ≥ 60% | COGS WITHHELD
```

## 01 RESEARCH

| SOURCE | FINDING |
|---|---|
| Google Drive `LOT_RATION_SYSTEM_SPEC.md` (LOT-FM-001 REV A) | Full manual located. 23-item register, §2.3 monthly load, §3–4 visual tokens, §5 OPEN TAB states, §6 upgrade state machine. Used as the only source. |
| `src/client/components/ui/Layout.tsx` | `Basics` already existed in nav as a disabled placeholder (beside Self-care / Kids / Home). Enabled it. |
| `src/server/index.ts` | Production entry. `KNOWN_CLIENT_ROUTES` send strangers to login — so `/basics` got its own handler to keep the tab public. |
| `src/server/models/user.ts` | `stripeCustomerId` column exists; no Stripe SDK, keys or webhook. Month 2 billing is blocked on S-2. |
| `docs/corporate/LOT_FMCG_SUBSCRIPTION_PLAN_2027.md` | Older plan ($399/mo Basic Essentials, $99 modules). **Superseded by LOT-FM-001 ($100/mo).** Not reconciled in code; flagged here. |

## 02 BUILT

| FILE | WHAT |
|---|---|
| `src/shared/constants/ration.ts` | The register as code: 23 items, cadence, §2.3 load, envelope, doctrine, terms. `checkMonth` / `checkEnvelope` (internal), `getCadenceDivergence`, `getMonthlyLoad` (M3 load engine seed), `getPublicLedger` (strips COGS). |
| `scripts/ration/ration-check.ts` | Envelope gate. Red if count ≠ 23, any month > $40 landed, margin < 60%, or public ledger leaks `estCogs`. |
| `src/server/routes/public-api.ts` | `GET /api/public/basics` → public ledger JSON, 5-min cache. |
| `src/server/index.ts` | `GET /basics` → `app` bundle for members, `basics` public bundle for strangers. |
| `src/client/components/Basics.tsx` | OPEN TAB UI: header, STATUS LINE, 01 DOCTRINE, 02 RATION LOAD (23-line ledger, inverted header), 03 PRICE, 04 TERMS, 05 UPGRADE (rendered, gated), directive + blinking cursor. |
| `src/client/entries/basics.tsx` | Standalone public entry (no auth, no app stores). |
| `src/client/stores/router.ts`, `ui/Layout.tsx`, `entries/app.tsx` | `basics` route, nav tab live, TabPanel wired. Audience from `me.tags` (USERSHIP vs MEMBER). |
| `scripts/build/client.build.ts` | Adds the `basics` entry. |
| `src/client/index.css` | Cursor blink (the only motion; off under reduced-motion). |
| `docs/basics/README.md` | Living 90-day tracker. Read first next session. |

### HOUSE STYLE COMPLIANCE

| RULE | HOW |
|---|---|
| One face, one weight, one size | `LiberationMono-Bold` stack, 700, 13px/20px across the whole surface |
| Inversion-only hierarchy | Section codes, status line, table header, directive = `bg-acc text-bac` |
| 2px rules, square corners | `border-t-2` between sections; upgrade control `border-2`, radius 0 |
| No icons, no color | None. Ink/ground use the theme's acc/bac pair (black/white on default) so inversion holds in every theme |
| Voice | Uppercase, imperative, no adjectives, no exclamation |

## 03 VERIFICATION

```
client:build ............ GREEN  (dist/client/js/basics.js emitted)
server:build (tsc) ...... GREEN
tsc --noEmit (client) ... 11 errors in touched files BEFORE and AFTER — all pre-existing, 0 new
ration-check ............ GREEN
playwright /basics ...... 23 rows · no page errors · no horizontal scroll at 1280 / 390
```

Envelope (item-cost sums, + $7 fulfillment + $3 packaging):

```
MO  ITEMS  GOODS    LANDED   MARGIN
01     10  $15.60   $25.60   74.4%
02      9  $15.60   $25.60   74.4%
03      8  $12.20   $22.20   77.8%
04      8  $13.30   $23.30   76.7%
05      9  $15.30   $25.30   74.7%
06      7  $13.90   $23.90   76.1%
07      9  $15.60   $25.60   74.4%
08      8  $14.10   $24.10   75.9%
09      8  $14.80   $24.80   75.2%
10     10  $19.20   $29.20   70.8%   ← WORST
11      9  $15.30   $25.30   74.7%
12      6  $ 8.60   $18.60   81.4%
AVG GOODS $14.46
```

Screens: `docs/basics/M1-open-tab-desktop.png`, `docs/basics/M1-open-tab-phone.png`.

Not verified: a live server boot (no database in this container). The
`/basics` handler and the public API route compile; they have not been hit
over HTTP.

## 04 DEFECTS FOUND IN THE MANUAL

1. **§2.1 vs §2.3 disagree in 7 places** (tee in MO 4/8, handkerchief MO 2, MO 10 backfill includes paste and drops cotton pad). Code ships §2.3 as printed. Decision for S-2. Listed in `docs/basics/README.md`.
2. **§2.3 goods figures ≠ item sums** (e.g. MO 10 printed ~$17.90, sums to $19.20). Ceiling still holds.
3. **Two price models in the repo** ($399 FMCG plan vs $100 LOT-FM-001). LOT-FM-001 is treated as governing.

## 05 NEXT SESSION — M2 START

1. Migration `ration_roster` + pure state-machine module with unit checks.
2. Roster intake (sizing, ship-to, cadence start) behind the UPGRADE control.
3. STAND DOWN flow + issue log scaffold.
4. **Blocked on S-2:** Stripe secret key, webhook secret, and a USD 100/mo price ID for BASIC. Without them, M2 ships with a manual "payment authorized" admin switch in place of billing.

## 06 S-2 ACTIONS

- [ ] Merge this branch so the OPEN TAB goes live (M1 exit = stranger can read it).
- [ ] Rule on the 7 cadence divergences.
- [ ] Provide Stripe credentials / price ID for M2 billing.

```
ELIMINATE ONE DISTRACTION.
END OF REPORT // LOT-SR-20261219-BASICS-M1
```
