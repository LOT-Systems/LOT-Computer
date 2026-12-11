# LOT-SR-20261211-BASICS-M1-01 — SESSION REPORT

```
================================================================================
LOT SYSTEMS / SESSION REPORT
MODULE:   BASIC (RATION) — BASICS TAB
DIRECTIVE: LOT-FM-001 / SELF-ASSEMBLY — 90-DAY BUILD
PHASE:    MONTH 1 — LEDGER & DOCTRINE
DAY:      01 / 90
DATE:     2026-12-11
BRANCH:   claude/beautiful-johnson-on7nwc
RUN:      SCHEDULED (UNATTENDED)
RESULT:   GREEN. M1 CORE BUILT. NOT YET DEPLOYED.
================================================================================
```

## 0. STATUS LINE

```
ENVELOPE: HELD | AVG GOODS $13.06 | AVG LANDED $23.06 | AVG MARGIN 77% | WORST MO 01 $25.60 / CEILING $40.00
```

## 1. INTAKE

| SOURCE | FINDING |
|---|---|
| Repo | No prior Basics work. Nav carried a dead `Basics` label (no route). |
| Google Drive | `LOT_RATION_SYSTEM_SPEC.md` = LOT-FM-001 REV A (2026-05-28). Two copies; latest used. Copied to `docs/basics/LOT-FM-001.md`. |
| Billing | `users.stripeCustomerId` exists. No Stripe SDK wired. Month 2 builds on it. |
| Ship-to | `users.address / city / country` exist. Month 2 roster intake reuses them. |

## 2. BUILT THIS SESSION

| # | ARTIFACT | PATH |
|---|---|---|
| 1 | 23-item register, doctrine, terms, price line, state enum, pure load engine. Ships to client. **No COGS.** | `src/shared/constants/ration.ts` |
| 2 | EST COGS + envelope math (landed = goods + $7 fulfillment + $3 packaging). **Server only.** | `src/server/utils/ration-envelope.ts` |
| 3 | OPEN TAB surface: status line, header, doctrine, manifest LEDGER / CADENCE toggle, price, terms, upgrade control (auth-gated), end-of-ledger cursor | `src/client/components/Basics.tsx` |
| 4 | Terminal tokens §4.1 scoped as `.lot-term`: mono bold, uppercase, inversion headers, 2px rules, square keys 2px/6px, no radius, no shadow | `src/client/index.css` |
| 5 | Public entry bundle (no account) | `src/client/entries/basics.tsx` + build entry |
| 6 | `GET /basics` — member gets in-app tab, visitor gets public ledger | `src/server/index.ts` |
| 7 | `GET /api/public/basics` — JSON ledger, nomenclature + cadence + cycle, COGS withheld | `src/server/routes/public-api.ts` |
| 8 | Router `basics: '/basics'`, Basics nav enabled (in-app route; logged-out = full-page href) | `router.ts`, `Layout.tsx`, `app.tsx` |
| 9 | Envelope + register audit script; non-zero exit on breach | `scripts/ration/envelope-check.ts` |
| 10 | 90-day plan + session log | `docs/basics/README.md` |

### UPGRADE CONTROL GATING (M1)

```
STATE      CONTROL                                NOTE
PUBLIC     [SIGN IN TO UPGRADE] → /               USERSHIP (AI) REQUIRED.
MEMBER     [UPGRADE → BASIC] disabled             USERSHIP (AI) REQUIRED BEFORE UPGRADE.
USERSHIP   [UPGRADE → BASIC] disabled             ROSTER NOT YET OPEN. STAND BY.
```

Roster opens in Month 2.

## 3. VERIFICATION

| CHECK | RESULT |
|---|---|
| `tsc -p tsconfig.server.json --noEmit` | PASS (0 errors) |
| `tsc -p tsconfig.json --noEmit` (client) | 104 errors before, 104 after. **0 new.** All pre-existing (app.tsx `metadata`, router typing, etc). |
| `yarn build` (client + server) | PASS. `dist/client/js/basics.js` emitted. Pre-existing duplicate-key warnings in `badges.ts` only. |
| Envelope check | HELD. 12/12 months ≤ $40 landed, all ≥ 74% margin. |
| Headless render `/basics` desktop 1280 | PASS. 0 console errors. No horizontal scroll. |
| Headless render `/basics` phone 390 | PASS. 0 console errors. No horizontal scroll. CLASS column drops at ≤640px. |
| CADENCE toggle | PASS. Inverts active key. QTY row = 10 08 08 07 09 07 09 07 08 08 09 06, matches engine. |
| COGS leak check | `ration.ts` (client bundle) carries no cost fields. COGS lives only in server util. |

Not verified: live server with DB (no database in this container). The
`/basics` server route and the JSON endpoint compiled but were not hit over HTTP.

Screens: `docs/basics/screens/basics-desktop-ledger.png`, `docs/basics/screens/basics-phone-cadence.png`.

## 4. ENVELOPE (EST COGS, PER §2.1 REGISTER)

```
MO  ITEMS   GOODS   LANDED  MARGIN  CEIL
01     10  $15.60   $25.60     74%  OK
02      8  $14.40   $24.40     76%  OK
03      8  $12.20   $22.20     78%  OK
04      7   $8.30   $18.30     82%  OK
05      9  $15.30   $25.30     75%  OK
06      7  $13.90   $23.90     76%  OK
07      9  $15.60   $25.60     74%  OK
08      7   $9.10   $19.10     81%  OK
09      8  $14.80   $24.80     75%  OK
10      8  $13.60   $23.60     76%  OK
11      9  $15.30   $25.30     75%  OK
12      6   $8.60   $18.60     81%  OK
AVG        $13.06   $23.06     77%
```

## 5. FINDING — CADENCE DRIFT IN LOT-FM-001 (S-2 RULING REQUIRED)

§2.1 (item register cadence) and §2.3 (printed monthly load check) disagree in
**4 of 12 months**. The build derives loads from §2.1 (one source of truth).

```
MO  §2.3 LISTS, §2.1 DOES NOT     §2.1 LISTS, §2.3 DOES NOT
02  016 HANDKERCHIEF              --
04  003 SHIRT, TEE                --
08  003 SHIRT, TEE                --
10  002 BRIEF, 005 PASTE,         009 PAD, COTTON
    008 DEODORANT ("backfill")
```

Either ruling holds the envelope: worst case under §2.3 is MO 04 at $23.30 landed.
Options: (A) keep §2.1 as-is — current build; (B) amend §2.1 cadences to match
§2.3 (003 → MO 2,4,6,8,10; 016 → MO 2,4,8,12; 002/005/008 add MO 10; 009 drop MO 10).
Change is one line per item in `src/shared/constants/ration.ts`.

## 6. DEVIATIONS FROM HOUSE STYLE (DECLARED)

1. **Font.** LiberationMono-Bold is not bundled. Stack falls back to Liberation
   Mono → system mono, weight 700. Bundle the face in a later M1 session (OPEN 1.11).
2. **Theme.** `--lot-bg / --lot-ink` map to the user's theme tokens. Default theme
   renders exact #FFF / #000. Dark/custom themes invert the ground. Spec says
   white/black non-negotiable — awaiting S-2 decision on hard lock (OPEN 1.14).
3. **Dim text.** Secondary lines use 40% opacity (existing LOT app convention),
   not inversion. Kept to two lines per section.
4. **Nav.** The global LOT nav (rounded pill buttons) remains on the tab. The
   OPEN TAB body is square; the shell is the shell.

## 7. NEXT SESSION

1. Deploy and confirm `/basics` + `/api/public/basics` live without an account (closes M1 exit).
2. Bundle LiberationMono-Bold.
3. Apply S-2 ruling on cadence drift if given.
4. Begin M2: `ration_rosters` migration + state machine skeleton.

## 8. ONE-LINE STATUS

```
M1 D01: OPEN TAB BUILT, READ-ONLY, GREEN. ENVELOPE HELD 77%. NOT YET LIVE. ELIMINATE ONE DISTRACTION.
```
