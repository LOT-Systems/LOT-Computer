# LOT-SR-20261216-BASICS-01 — SESSION REPORT

```
MODULE    BASIC (RATION) / LOT-FM-001     SESSION   01 OF 90-DAY BUILD
DATE      2026-12-16                      BRANCH    claude/beautiful-johnson-c0lx3j
MONTH     1 — LEDGER & DOCTRINE           TRIGGER   SCHEDULED ROUTINE "BASICS"
BUILD     GREEN                           CHECKS    10/10 PASS
```

## STATUS LINE AGAINST THE ENVELOPE

`M1 BUILT, NOT DEPLOYED. OPEN TAB RENDERS. WORST ISSUE LANDED USD 38.65 / 40 (EST). MARGIN 61.35%. QUOTES 0/23.`

## RECONNAISSANCE

- The Basics nav button existed on master but was greyed out (no route).
- Six earlier attempts exist on `claude/nifty-allen-*`. The one marked BEST
  (`nifty-allen-jWyOe`, commit `8b07ca9`) branched before PR #53 and is 400+
  files behind master. It was not merged. Its 23-line load and doctrine were
  used as the starting reference and rebuilt on current master in a smaller
  shape.
- That earlier attempt put COGS in client code. This session moves COGS to a
  server-only file so "COGS withheld" holds for the browser bundle too.

## DELIVERED

| FILE | PURPOSE |
|------|---------|
| `src/shared/basics.ts` | 23-line load, doctrine, price constants, load engine, upgrade state machine, Open Tab type |
| `src/server/utils/basics-cogs.ts` | Per-line COGS estimates, per-issue overhead, `costIssue`, `envelopeCheck` over a 12-issue cycle. Server only. |
| `src/server/routes/public-api.ts` | `GET /api/public/basics` — doctrine, price, load, envelope verdict (WITHIN / BREACH). No figures. |
| `src/server/index.ts` | `/basics` added to client routes. Logged in → app tab. Logged out → public Open Tab (no login wall). |
| `src/client/components/Basics.tsx` | Status line, doctrine, price line, manifest ledger, 12-issue load grid, UPGRADE (closed) |
| `src/client/entries/basics.tsx` | Public entry bundle for logged-out visitors |
| `src/client/index.css` | `.lb-*` terminal tokens: mono bold, white ground/black ink, 2px rules, square corners, inversion-only headers |
| `src/client/components/ui/Layout.tsx`, `stores/router.ts`, `entries/app.tsx` | Basics tab enabled and routed |
| `scripts/tests/test-basics.ts` + `npm run test:basics` | 10 checks: load, engine, state machine, envelope |
| `docs/basics/LOT-FM-001-BUILD-PLAN.md` | 90-day tracker. Next sessions advance it. |

## VERIFICATION

```
PASS 01 LOAD IS 23 LINES, UNIQUE SEQ 01-23
PASS 02 ISSUE 01 CARRIES EVERY LINE
PASS 03 ISSUE 02 CARRIES MONTHLY ONLY
PASS 04 ISSUE 04 ADDS QUARTERLY, NOT SEMI-ANNUAL
PASS 05 ISSUE 07 ADDS SEMI-ANNUAL
PASS 06 INVALID ISSUE NUMBERS SHIP NOTHING
PASS 07 STATE MACHINE: FULL PATH AND STAND DOWN
PASS 08 STATE MACHINE: REFUSALS
PASS 09 EVERY LINE PRICED
PASS 10 ENVELOPE: WORST ISSUE <= USD 40 LANDED, MARGIN >= 60%
```

- `yarn build` (client + server): green.
- Server `tsc`: 0 errors before, 0 after.
- Client `tsc`: 104 errors before, 104 after. All in older files; none new.
- Rendered the public bundle in Chromium at 1280 px and 390 px with the real
  endpoint payload. No horizontal page scroll at either width. The ledger
  scrolls inside its box on phones. No script errors. (The one 404 is a
  missing favicon on the test harness, not the page.)
- NOT VERIFIED: the endpoint and `/basics` route on a live server with a DB.
  This container has no database. Smoke test is M1.10.

Screenshots: `docs/basics/basics-desktop.png`, `docs/basics/basics-phone.png`.

## ENVELOPE (ESTIMATES)

```
ISSUE  LINES  GOODS  OVERHEAD  LANDED  MARGIN
00001     23  21.65     17.00   38.65  61.35%
00002     18  19.10     17.00   36.10  63.90%
00004     22  20.95     17.00   37.95  62.05%
00007     23  21.65     17.00   38.65  61.35%
CYCLE AVG LANDED USD 36.83 / AVG MARGIN 63.17%
```

The worst issue has USD 1.35 of headroom. Postage (USD 8.50 assumed) is
the line most likely to break it. Get a postage quote before signing for goods.

## DECISIONS NEEDED FROM OWNER

1. **Billing path for the USD 100/mo add-on** (blocks M2.5). Users carry a
   `stripeCustomerId` column, but the repo has no Stripe API calls or
   webhooks. Confirm Stripe is the processor and how Usership is charged
   today.
2. **Apparel sizing.** The intake spec asks for sizing, but none of the 23
   lines is sized. Either drop sizing from the roster or add a sized line.
   Adding one breaks the envelope at current estimates.
3. **Deploy.** Month 1's exit condition is "Live." This branch is pushed but
   not merged or deployed.

## NEXT SESSION

M1.9–M1.11 if deployed; otherwise begin M2.2 (`basic_subscriptions`
migration) and M2.3 (upgrade / roster / stand-down routes on the tested
state machine).

ELIMINATED DISTRACTION: the stale 400-file `nifty-allen-jWyOe` branch.
It is reference only from here on.
