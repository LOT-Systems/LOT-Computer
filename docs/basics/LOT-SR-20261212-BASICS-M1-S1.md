================================================================================
LOT SYSTEMS / SESSION REPORT
DOCUMENT: LOT-SR-20261212-BASICS-M1-S1
TITLE:    LOT-FM-001 BASIC (RATION) — MONTH 1 / SESSION 1 — OPEN TAB LEDGER
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
BRANCH:   claude/beautiful-johnson-cykcfu
DATE:     2026-12-12
TIME:     01:00 UTC
TRIGGER:  SCHEDULED TASK (90-day Basics build)
RESULT:   GREEN
================================================================================

STATUS LINE (vs envelope):
  M1 S1 — OPEN TAB BUILT. 23 LINES. MAX LANDED 33.30 / CEILING 40.00. GROSS ≥67%.

--------------------------------------------------------------------------------
00 // PREFLIGHT
--------------------------------------------------------------------------------
REPO:          OK (clean tree on branch, base 9f2b88c)
PRIOR WORK:    About.tsx cites branch nifty-allen-jWyOe for Basics — branch no
               longer exists on origin. Built fresh.
FM-001 SOURCE: Not present in repo. 23-item load + cadence drafted to fit the
               envelope; flagged for S-2 sign-off (plan §5 Q3).
DEPS:          npm ci needed --legacy-peer-deps (pre-existing nanostores peer
               conflict; not changed).

--------------------------------------------------------------------------------
01 // INTAKE
--------------------------------------------------------------------------------
ARTIFACT:       LOT-FM-001 self-assembly directive, MODULE BASIC, 90-day build
CLASSIFICATION: ENGINEERING + DOCTRINE
ACTION:         Month 1 increment (ledger & doctrine) + standing 90-day plan
ROUTED TO:      docs/basics/

--------------------------------------------------------------------------------
02 // BUILT
--------------------------------------------------------------------------------
NEW  src/shared/constants/basics.ts     doctrine, 23-line manifest, cadence,
                                        loadForMonth(), strength states,
                                        getBasicsPublicLedger() (no cost fields)
NEW  src/server/utils/basics-cogs.ts    SERVER-ONLY COGS + fixed costs,
                                        costIssue(), verifyBasicsEnvelope()
NEW  scripts/basics/verify-envelope.ts  gate; npm run basics:verify
NEW  src/client/components/Basics.tsx   OPEN TAB + BasicsStatusLine
NEW  src/client/entries/basics.tsx      logged-out entry
MOD  src/server/server.ts               GET /basics (member→app, public→basics)
MOD  src/server/routes/public-api.ts    GET /api/public/basics
MOD  src/client/stores/router.ts        route basics:/basics
MOD  src/client/entries/app.tsx         Basics TabPanel
MOD  src/client/components/ui/Layout.tsx  Basics tab enabled; logged-out nav
                                        does full navigation between entries
MOD  scripts/build/client.build.ts      basics entry
MOD  package.json                       basics:verify script

UI: Liberation Mono Bold stack, uppercase, inversion bars only, 2px rules,
square corners, ch-unit grid, no icons, no color beyond ground/ink tokens.
UPGRADE control rendered disabled ("NOT YET OPEN") — wired in Month 2.

--------------------------------------------------------------------------------
03 // CHECKS
--------------------------------------------------------------------------------
CHECK                                   RESULT
server tsc (tsconfig.server.json)       PASS (0 errors)
client tsc (tsconfig.json)              104 errors before = 104 after (0 new;
                                        pre-existing debt)
client build (esbuild prod + postcss)   PASS
envelope gate (basics:verify)           PASS — 0 breaches / 12 issues
COGS leak: client bundle grep           PASS (no COGS strings in dist/client/js)
COGS leak: public ledger JSON           PASS (no cost fields)
headless render /basics 1280px          PASS — 0 console errors
headless render /basics 390px           PASS — 0 errors, no horizontal scroll
                                        (fixed in-session: grid min-width)
NOT RUN: full server boot (no database in sandbox). /basics route and
         /api/public/basics verified by typecheck + unit call only.

--------------------------------------------------------------------------------
04 // ENVELOPE (planning estimates; supplier quotes due Month 3)
--------------------------------------------------------------------------------
```
LOT-FM-001 / BASIC / ENVELOPE GATE
ITEMS 23  CEILING 40.00  FIXED/ISSUE 9.80  PROCESSING 3.20
MO  ITEMS   GOODS   FIXED  LANDED  GROSS   NET
01     13   18.40    9.80   28.20    72%   69%
02     13   22.00    9.80   31.80    68%   65%
03     13   20.60    9.80   30.40    70%   66%
04     14   23.50    9.80   33.30    67%   64%
05     13   22.90    9.80   32.70    67%   64%
06     14   22.30    9.80   32.10    68%   65%
07     12   17.60    9.80   27.40    73%   69%
08     13   22.00    9.80   31.80    68%   65%
09     13   20.60    9.80   30.40    70%   66%
10     14   23.50    9.80   33.30    67%   64%
11     13   22.90    9.80   32.70    67%   64%
12     14   22.30    9.80   32.10    68%   65%
MAX LANDED 33.30  AVG LANDED 31.35  MIN GROSS 67%  AVG GROSS 69%
STATUS: GREEN — CEILING HELD
```

--------------------------------------------------------------------------------
05 // SCREENS
--------------------------------------------------------------------------------
![desktop](basics-desktop.png)
![phone](basics-phone.png)
(full-page captures; the sticky nav appears mid-page in the capture only)

--------------------------------------------------------------------------------
06 // OPEN — NEEDS S-2
--------------------------------------------------------------------------------
Q1 Force pure white/black on Basics tab regardless of user theme?
Q2 Usership billing rail — what system adds the USD 100/mo line?
Q3 Sign off the 23 lines + cadence (or send FM-001 §2 canonical list).
Q4 Domestic US only for issue #1?
Q5 Merge branch → master to make the OPEN TAB live (Month 1 exit requires
   "Live"; this session does not merge or deploy).

--------------------------------------------------------------------------------
07 // NEXT SESSION
--------------------------------------------------------------------------------
1.7 self-host Liberation Mono Bold · 1.10 fix About "Basics Tab" row ·
begin 2.1 roster/issue-log migrations. See LOT-FM-001-BASIC-PLAN.md §3–4.

ELIMINATED DISTRACTION: no cart, no catalogue, no item choice. One load.
================================================================================
