# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-10 · **Run:** scheduled (automated) · **Branch:** `claude/practical-galileo-gz5v3i`
**Previous review:** 2026-12-09 (`claude/practical-galileo-w6k1rq`)
*LOT® AI — Self-care, delivered.™*

---

## 0. Run status — READ FIRST

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ **BLOCKED**: DNS `ENOTFOUND`. The host is outside this session's network allowlist. |
| https://lot-systems.com/about | ✗ **BLOCKED**: same reason |
| https://brand.lot-systems.com | ✗ **BLOCKED**: same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Read `master` (`9f2b88c`), the **14 branches pushed since the last review** (2026-12-09 04:14 → 2026-12-10 03:50 UTC), open PRs and Actions runs |

**Action needed (repeat, since 11-26):** add `lot-systems.com`, `institute.lot-systems.com` and
`brand.lot-systems.com` to this environment's allowed network domains (claude.ai/code → environment
settings → network access; docs: https://code.claude.com/docs/en/claude-code-on-the-web).
Until then this review **cannot see the Institute papers, the COSMO® Style guide or the brand standards**.

---

## 1. Delta since 12-09

`master` is still `9f2b88c` (2026-11-17): **23 days without a merge**. All 14 new branches fork from it, and none are merged.

| Stream | Branch | What changed |
|---|---|---|
| **Widget health** | `charming-albattani-dr6rc5` | Fixes the **QIE `dayMs` P0** again (`analyzeIntentions()` has thrown on every full scan since QIE v112, so pattern recognition P1–P151 and `getOptimalWidget()` are frozen in production). Also: UserMetrics Physiology crash, QOS **CARE** dimension always blank (`selfcare` vs `selfCare`), MonthlyPulse never firing (`/api/me` lacked `joinedAt`), and the arc extended **12 → 15 months**. Initial `app.js` 730 → 540 KB (−26 %). Client typecheck: 93 errors remain (not a build gate). |
| **Diagnostics** | `brave-rubin-o4cf5n` | A third, independent one-line `dayMs` fix in `intentionEngine.ts`. |
| **Health check** | `inspiring-volta-jic828` | Node check raised 18 → 20 to match `package.json`. Open: `degraded` status is dead code; **chat endpoint has no plan/role gate** (`TODO`). Does **not** touch the failing Weekly Rebuild workflow. |
| **Log / LOT® AI grammar** | `youthful-ritchie-2whtox` | Now **"Log Entry System — Log Compression Engine (LCE) v1"**. Spec file renamed again to `docs/technical/LOG-ENTRY-SYSTEM-LCE-v1.md` (third name in three days). `/arcade` is now **`/rank`** (aliases `/xp`, `/level`). Fixes a real defect: `/story` filtered for `log_entry`/`journal`, but Log entries are stored as `note`, so the story engine never read the journal. Narration by Together AI. |
| **Usership 12** | `elegant-mendel-wika4t` | SR-20261209: **The Twelve Seals is kept** (first day without a structural rewrite). Grounded gap list: no Usership start date; MonthlyPulse counts from account creation; Memory Story only reads the first 30 `answer` logs; OS version tops out around month 4. Docs only. |
| **Calendar** | `dreamy-babbage-1jzp5s` | Back to "**v2**": event watch, military dispatch alerts, reliability fixes (+1169 lines). PR #93 is now **135 days** old. |
| **Astrology v2** | `practical-curie-b0y98v` | Dashboard in the saved time zone, Logs resonance, rokuyo guidance, day-boundary fix. Touches `System.tsx` and `intentionEngine.ts`, **so it will conflict with the widget-health fix**. |
| **BASICS / FM-001** | `beautiful-johnson-vnqu7v` | M1–M3 carried again (22 commits, +3060). Gate green. |
| **QI·46 / COSMO®** | `cool-tesla-w0tye5` | Hold **day 12**. Still **0/70** voice replies; Checkpoints 0 and 0.3 on HOLD. New **F23**: the 12-08 run forked a second engine skeleton (`cms7wb`). The routine itself asks to merge `w0tye5` and retire `cms7wb`, or move to weekly. |
| **QIE** | `quantum-engine-widgets-RgFfC` | **v155**: P207 seventh-cycle-transcendent, Arch92, J89 (135 commits ahead; master is v113). |
| **Badges** | `cool-hypatia-djuawj`, `fervent-knuth-qo99xt` | 🚩 **Version collision.** Codex **v34** is now "Arcane Terminal + Dream Laboratory"; on 12-08 it was "Signal Forest", and `fervent-knuth` ships **v33** "Arcane Terminal" separately. The v34 report counts **697 badges in `badges.ts`** by grep, while the codexes claim 843 → 905. |
| **Hardware** | `brave-lamport-st14sh` | 🔁 **Renamed a fifth time**: now **LOT-HW-01 "SQUARE"** (Rev A). 40×40×5 mm silver square, pager-style notifications written by lot-systems.com, one button sends the screen to the Log. Concept frozen for EVT; decision gates D-1…D-3 open. Has a `server-draft/device-api.ts` (not in `src/`). |
| **CUBIQ Quantum Cube** | `tender-turing-6stlwo` | **R20 "the stride and the finish"**: arrival error ±13/±21 mm → ±7/±11 mm; Use Case 20 "The Hallway Console". |

## 2. LOT® AI "programming language" & ecosystem

No formal language spec exists in the repo. The Log command set is the nearest grammar, and it is still moving:

| Command | Status today |
|---|---|
| `/story day\|week\|month\|year` | LCE v1, now reads `note` entries (real fix) |
| `/system` | Command registry |
| `/rank` (`/xp`, `/level`) | **New name** for yesterday's `/arcade` |
| `/email to <Name>` | v1 on `determined-turing-izvxip` (12-09), unchanged |
| `/basics` | M1–M3 |
| Calendar alerts | v2 (dispatch alerts) |

**Recommendation (repeat):** freeze one spec file name and one command name per feature before any merge.
Three renames in three days means anything integrating against these commands has nothing stable to target.

## 3. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

**Solution (unchanged, reconfirmed):** it is the **user-lifecycle funnel**, and it is the LOG → COMPRESS loop applied to the business.

1. **Coffee**: one small daily ritual, logged.
2. **Widget**: the ritual appears as a widget in LOT Computer (39 widget modules).
3. **Subscription**: the habit becomes Usership (digital), then Basic Essentials (physical refills: *self-care, delivered*).
4. **Design System**: the member lives inside one consistent LOT® Design System.
5. **Style**: COSMO® Style is that system worn as personal style, and carried into robots.
6. **Community**: cohorts of people with the same patterns (`CohortConnectWidget`).

**Today's evidence:** the SQUARE device's front face in `hardware/docs/01-PLAN.md` literally reads **"Coffee time."**, and its one button writes that screen to the Log. The hardware is step 1 → step 2 in physical form. The Usership 12 spec's Twelve Seals carry step 3 (twelve compressed months → LOT® AI).

**LOT® Robot Persons™:** still **0 mentions** in master or any of today's 14 branches. The nearest capability is unchanged: a COSMO® unit bound to one verified LOT profile (`LOT_ROBOTICS_COSMO.md`: no verified profile, no activation), fed weekly by the Story API. QI·46 voice pairs (0/70) would be the voice of a Robot Person, and that work is blocked on human input. **Recommendation:** add `docs/corporate/LOT_ROBOT_PERSONS.md` as the source of truth for the trademarked term.

## 4. Flags for current projects & integrations

1. 🔴 **QIE `dayMs` P0 is unmerged, day 19.** Production pattern recognition, `getOptimalWidget()` routing and QIE reveals are frozen. At least three branches carry the same one-line fix. Merge one (`charming-albattani-dr6rc5` is the most complete) today.
2. 🔴 **Weekly Rebuild & Self-Assembly Sync has failed 4 runs in a row** (11-16, 11-23, 11-30, 12-07). No branch pushed since 12-09 touches it; the next run is ~12-14.
3. 🟠 **Merge conflicts building up.** Widget health, Astrology v2, Calendar and LCE all edit `System.tsx`, `Logs.tsx` or `intentionEngine.ts`. Each daily routine restarts from `master`, so fixes keep dropping out.
4. 🟠 **Chat endpoint has no plan/role gate.** Any signed-in user can use chat. Matters for Usership pricing.
5. 🟠 **Badge counts disagree.** 697 in source by grep vs. 843 / 905 in codexes, and two different "v34" codexes. Public badge claims need one number.
6. 🟡 **2026-12-31 milestone in 21 days**: 100 annualized users (FMCG Plan 2027). Nothing in the repo tracks it. Usership 12 notes there is no Usership start date to count from.
7. 🟡 **Hardware name churn** (5th name). Pick one before PCBWay/EVT orders and any device API contract.
8. 🟡 **QI·46 idle loop day 12**: the routine itself recommends merging `w0tye5`, retiring `cms7wb`, or going weekly.
9. 🟡 **Open PRs:** #93 (Calendar, 135 days) and #97 (Wiki v88, 47 days). Both are stale against the work on newer branches.
10. ⚪ **Story API** (`/api/story/*`, the robot/vehicle integration point): no change on master, so no breaking risk today. LCE v1 changes what `/story` reads, which will change story content once merged.

---
*Next run: diff against this file. Once the three domains are allowlisted, add website content hashes for change detection.*
