# LOT® AI: Daily Documentation & Brand Review
**Date:** 2026-12-13 · **Run:** scheduled (automated) · **Branch:** `claude/practical-galileo-ckijbm`
**Previous review:** 2026-12-11 (`claude/practical-galileo-3qqige`). **No review was pushed on 2026-12-12**, so this report covers two days.
*LOT® AI: Self-care, delivered.™*

---

## 0. Run status (read first)

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ **BLOCKED** (DNS `ENOTFOUND`). The host is outside this session's network allowlist. |
| https://lot-systems.com/about | ✗ **BLOCKED** (same reason) |
| https://brand.lot-systems.com | ✗ **BLOCKED** (same reason) |
| Repository `LOT-Systems/LOT-Computer` | ✓ Read `master` (`9f2b88c`), **all 32 branches pushed between 12-11 04:16 and 12-13 04:12 UTC**, the open PRs and the Actions runs |

**Action needed (open since 11-26):** add `lot-systems.com`, `institute.lot-systems.com` and
`brand.lot-systems.com` to the allowed network domains for this environment (claude.ai/code → environment
settings → network access; docs: https://code.claude.com/docs/en/claude-code-on-the-web). Until then
this review cannot see the Institute papers, the COSMO® Style guide or the brand standards.

---

## 1. Delta since 12-11

`master` is still `9f2b88c` from 2026-11-17, so **26 days have passed without a merge**. No PR has been opened for any of the 32 new branches.

| Stream | Latest branch | What changed |
|---|---|---|
| **Email v1** | `determined-turing-07az88` | 🟢 **Important discovery.** The previous BEST branch (`6a5qz3`) did not build from a fresh clone, because `src/server/models/lot-email.ts` was never committed. The cause is the master `.gitignore` rule `server/` (line 50), which also matches `src/server/`. This branch changes the rule to `/server/`, restores the model and the migration `20261211120000_add-lot-emails.cjs`, adds a Sent box, and passes 12/12 route checks. See Flag 2. |
| **Widget health** | `charming-albattani-lif3ff` | Four fixes. **P0:** `QuantumRandomWidget` wrote about 320 QIE signals per hour, even with the tab hidden. That flooded the 1,000-entry ring buffer and pushed out real journal and mood signals. **P1:** `MonthlyPulseWidget` never rendered because `/api/me` had no `joinedAt`. **P1:** Intentions flickered. **P2:** the CARE dimension read the key `selfcare` instead of `selfCare`. The month reveal now runs 15 months instead of 12. 🔴 **This branch still does not carry the `dayMs` fix** (Flag 1). |
| **Perf / QIE** | `brave-rubin-dbrabl` | 🟢 The `dayMs` ReferenceError fix was pushed **again**. This is the only branch out of 32 that has it. |
| **Health check** | `inspiring-volta-fo0p8c` | 🟢 `checkMemory()` reported the Memory Engine as an error on deployments that use only Together AI. Debug routes `/u/test-route-works` and `/api/diagnostic` are removed; they exposed the commit hash and server state. 🔴 Weekly Rebuild is still not touched. |
| **Log grammar** | `youthful-ritchie-xszr7a` | **Log Entry System Rev 1.0.** `/story [day\|week\|month\|year]` (new file `logCompression.ts`). **New `/context` (alias `/now`)** gives a snapshot of time, place, weather, sun, moon, zodiac and rokuyo. `/rank`, with aliases `/xp` and `/arcade`, caps XP at 60 per day. `/system` is now built from the `COMMANDS` registry. **Fixes:** `/api/story` returned *zero* journal entries because it did not include `note`, and `/qi <query>` never fired. The spec stays `docs/technical/LOG-ENTRY-SYSTEM.md`: **the file name was stable for 2 days.** |
| **Usership 12** | `elegant-mendel-wm57yj` | New report `LOT-SR-20261212-USERSHIP-12M.md`: **Q1 Rhythm / Q2 Portrait / Q3 Practice / Q4**, with months I "Threshold" through XII, four presence signals, a monthly presence quota and a tenure badge track. This is the **sixth framing** (earlier ones were Twelve Seals and Twelve Chapters). |
| **Calendar** | `dreamy-babbage-uqi73i` | **v4**: MISSED alerts, an Overdue section and a cross-tab fire lock. Adds a `/api/calendar` feed (on `r2nxht`). PR #93 is now **138 days** old and superseded. |
| **Astrology v2** | `practical-curie-fjumi4` | Logs-driven resonance, a fix so rokuyo uses the local day, and a fix for the server moon phase. Edits `Logs.tsx`, `System.tsx` and `intentionEngine.ts` again. |
| **BASICS / FM-001** | `beautiful-johnson-hho6a9` | 🟢 **M1–M3 carried forward again** (23 commits, full gate green). The 12-11 restart is undone. `cykcfu` adds the public `/basics` page, a 23-line ration ledger and an envelope gate. |
| **QI·46 / COSMO®** | `cool-tesla-orersh` | 🔁 **Restarted from master** as "Node 0 / Phase 0". `src/server/utils/qi46.ts` adds a Calibration Vector built from consented signals, 7 humanoid registers, a Layer-5 **COSMO® gate with crisis fallback**, a 15/15 self-test, and a corpus inventory of 376 docs (~1.0M tokens). Gate 0 is on HOLD. Hold-session day 14 (`12hjv1`) still had **0/70 voice replies**. |
| **QIE** | `upbeat-curie-96wajk` = `quantum-engine-widgets-RgFfC` | 🚩 **The fork was "resolved" by merging, not by renumbering.** RgFfC (v156, P208–P210, Wiki v137, Badge Engine v52 with 1,432 badges) was merged into upbeat-curie, and **QIE v114 (P152–P154) now sits on top of v156** on one branch: 143 commits, +194k lines. RgFfC was moved to the same commit. |
| **Wiki / FM** | `amazing-turing-m2mbs7` | 🚩 Built from master: **Wiki v88 / FM v115** with Day 1202+ and 843 badges. RgFfC shows **Wiki v137** and 1,432 badges. Two version lines now disagree on every number. |
| **Badges** | `fervent-knuth-ceqke1` | Codex v33 "Arcane Terminal" was pushed again (+29 types, 812→843). This is the fourth re-push. |
| **Hardware** | `brave-lamport-a6wbkf` | 🔁 **Seventh name: "LOT·PAGER"**, a 40×40×5 mm steel device with an always-on screen, a camera, a **Copy** button and a wireless puck. It lives in yet another folder, `docs/hardware/LOT-PAGER-*`. LS-01 "LOT Square" from 12-10 is dropped. |
| **CUBIQ** | `tender-turing-5au9mp` vs `ttw9z8` | 🔁 **Two lines.** `ttw9z8` is at **R22** (FSM v0.7, F185–F190, Use Case 22). `5au9mp` restarted from master as **"Cycle 02"** with Use Case 02, version 0.2, a power budget and a signal bridge, and it does not reference R1–R22. |

## 2. The LOT® AI "programming language" and ecosystem

The repo still has no formal language spec. The Log command registry (`COMMANDS` in `youthful-ritchie-xszr7a`) is now the **closest thing to a canonical grammar**, which is progress:

| Command / surface | Status |
|---|---|
| `/story day\|week\|month\|year` | Rev 1.0. It now reads `note` (journal) entries, so the AI receives real data for the first time. |
| `/context`, `/now` | **NEW**: a snapshot of the current moment |
| `/rank`, `/xp`, `/arcade` | **Naming resolved**: `/rank` is the command and the other two are aliases ✓ |
| `/system` | Built from the registry |
| `/qi <query>` | Fixed (debounced argument path) |
| `/email to <Name>.` | v1. The `07az88` branch is the first that actually builds from a clean checkout. |
| `calendar_edit`, `/api/calendar` | Calendar v3/v4 |
| `/api/device/*` | Now proposed by LOT·PAGER. Before that it was proposed for LOT Square. It exists in docs only. |

**Recommendation:** take the `COMMANDS` registry as the source of truth for the LOT® AI grammar and generate the docs from it.

## 3. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

**Solution (unchanged and reconfirmed):** this is the **user-lifecycle funnel**, the LOG → COMPRESS loop applied to the business.

1. **Coffee**: one small daily ritual is logged.
2. **Widget**: the ritual appears as a widget. Today's scan counts 39 widget modules, all mounted from `System.tsx`.
3. **Subscription**: Usership 12 (digital) leads to BASICS (the physical RATION ledger, now with a public `/basics` page). This step is where *self-care is delivered*.
4. **Design System**: the member lives inside one LOT® Design System.
5. **Style**: COSMO® Style is that system worn by the person and carried into robots and hardware.
6. **Community**: cohorts (`CohortConnectWidget` now sends LOT® Email).

**Evidence from the last two days:**
- **Widget → Subscription:** `MonthlyPulseWidget`, the month-to-month reveal that *is* the subscription's visible progress, **had never rendered** until `lif3ff`. Every Usership 12 design depends on this one widget working.
- **Coffee → Widget, in hardware:** LOT·PAGER keeps the same "Copy writes back to the Log" pattern.
- **Subscription:** the BASICS public `/basics` page and its envelope gate are the first public screen of the physical subscription.

**LOT® Robot Persons™:** still **0 mentions** on master and on all 32 new branches. The closest capability **moved forward today**. `qi46.ts` now has the building blocks of a robot persona: a calibration vector from consented user signals, 7 humanoid registers (grace, poetry, love, hug, being there, being cool, masculine), a system-prompt composer and a COSMO® safety gate with crisis fallback. Together with the COSMO® unit bound to one LOT profile (`LOT_ROBOTICS_COSMO.md`) and the Story API, this is a Robot Person stack in everything but name. **Recommendation (repeat):** create `docs/corporate/LOT_ROBOT_PERSONS.md` and link QI·46 registers → COSMO® gate → Story API.

## 4. Flags for current projects and integrations

1. 🔴 **The QIE `dayMs` P0 is still on master (day 22).** `src/client/stores/intentionEngine.ts:3332` (in `analyzeIntentions()`) reads `dayMs`, which is declared only inside other functions, so every full scan throws. The fix exists **only on `brave-rubin-dbrabl`**. The other routines restart from master and leave the bug in place: widget health, astrology, email, BASICS and health check all still contain it. The merged QIE line (`upbeat-curie-96wajk`) still contains it too. **Merge `da671c14a` to master.**
2. 🔴 **NEW: `.gitignore` drops new server files.** On master, line 50 `server/` matches `src/server/`, and line 77 `server.ts` matches any file named server.ts. Any **new** file under `src/server/` is ignored silently. `git check-ignore src/server/models/new-file.ts` confirms it. Email v1 was broken by this, and other "green locally, red after merge" iterations probably were too. The fix is on `07az88` (`/server/`). Land it before any other merge, then check every branch that claims new server files: QI·46 `qi46.ts`, Calendar, Log System, Email.
3. 🔴 **Weekly Rebuild & Self-Assembly Sync: 12 failures in a row** (09-20 → 12-07, step `Install doctl`). The next run is about 12-14 and will fail too unless doctl and the DO token are fixed.
4. 🟠 **Two canonical version lines.** The master lineage (Wiki v88, FM v115, Badge Codex v33, 843 badges) and the RgFfC lineage (Wiki v137, QIE v156, Badge Engine v52, 1,432 badges) are both moving. QIE v114 now sits on top of v156 in a single branch. Decide which line is canonical before any merge; otherwise the About/FM numbers will regress.
5. 🟠 **Routines keep restarting and losing work.** CUBIQ has R22 and "Cycle 02" as parallel lines, QI·46 restarted at "Node 0", and the widget and astrology routines drop the `dayMs` fix. BASICS recovered its work by carrying it forward. Give each routine one long-lived branch, or merge.
6. 🟠 **Merge conflicts are building up:** widget health, astrology, calendar, Log System and email all edit `Logs.tsx`, `System.tsx` or `intentionEngine.ts`.
7. 🟠 **Data quality:** the QuantumRandom signal flood (fixed only on `lif3ff`) means that **QIE pattern data in production is polluted**. Expect bad recommendations until the fix ships.
8. 🟡 **Security:** debug routes that leak the commit hash are live on master (the fix is on `fo0p8c`). The chat endpoint still has no plan or role gate.
9. 🟡 **The 2026-12-31 milestone is 18 days away:** 100 annualized users (FMCG Plan 2027). Nothing tracks it, and Usership has no start date.
10. 🟡 **Hardware naming:** this is the seventh name, LOT·PAGER. Lock the name and the `/api/device` contract before any PCBWay order.
11. 🟡 **Open PRs:** #93 (Calendar, 138 days, superseded by v4) and #97 (Wiki v88, 50 days, superseded by both Wiki lines).
12. ⚪ **Story API** (`/api/story/*`): master is unchanged. Note that the Log System branch changes how `/api/story` filters journal events (it adds `note`). Robot and vehicle consumers will receive **more** data after the merge, which is a behavior change.

## 5. Suggested merge order (to stop the drift)
1. `.gitignore` fix (`07az88`, one line) → 2. `dayMs` fix (`dbrabl`, one line) → 3. health check (`fo0p8c`) → 4. widget health (`lif3ff`) → 5. a decision on which version line is canonical → 6. the feature branches (Email, Log System, Calendar v4, Astrology, BASICS).

---
*Next run: diff against this file. Once the three domains are allowlisted, add website content hashes for change detection.*
