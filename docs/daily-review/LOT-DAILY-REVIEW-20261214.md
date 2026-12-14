# LOT® AI: Daily Documentation & Brand Review
**Date:** 2026-12-14 · **Run:** scheduled (automated) · **Branch:** `claude/practical-galileo-4lir0g`
**Previous review:** 2026-12-13 (`claude/practical-galileo-ckijbm`). A copy of it is included in this folder so the series stays together.
*LOT® AI: Self-care, delivered.™*

---

## 0. Run status (read first)

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ **BLOCKED** (DNS `ENOTFOUND`). The host is outside this session's network allowlist. |
| https://lot-systems.com/about | ✗ **BLOCKED** (same reason) |
| https://brand.lot-systems.com | ✗ **BLOCKED** (same reason) |
| Repository `LOT-Systems/LOT-Computer` | ✓ Read `master` (`9f2b88c`), **the 14 branches pushed between 12-13 04:16 and 12-14 04:10 UTC**, the open PRs and the Actions runs |

**Action needed (open since 11-26, day 19):** add `lot-systems.com`, `institute.lot-systems.com` and
`brand.lot-systems.com` to this environment's allowed network domains (claude.ai/code → environment settings →
network access; docs: https://code.claude.com/docs/en/claude-code-on-the-web). Until then, the Institute papers,
the COSMO® Style guide and the brand standards cannot be reviewed. Everything below comes from the repository.

---

## 1. Delta since 12-13

`master` is still `9f2b88c` (2026-11-17), so **27 days have passed without a merge**. No new PRs were opened.

| Stream | Branch | Change | Verdict |
|---|---|---|---|
| **Perf / button lag** | `brave-rubin-ern64k` | Combines the two button-lag lines (`h2um0r` and `dbrabl`). **It carries the `dayMs` fix.** It moves 5 render-phase `recordSignal` writes to after render (`queueMicrotask`), stops `useBreathe` from re-rendering 10×/s, and replaces the `length % N` triggers, which were always true once `MAX_SIGNALS` was reached, with since-last counters. tsc 100→100; the build is green. | 🟢 **This is now the merge candidate for P0.** Of the 14 branches, it is still the **only** one with the `dayMs` fix. |
| **Health** | `inspiring-volta-xhe286` | 🟢 **It upgrades `digitalocean/action-doctl@v2 → @v3`**, which is the likely fix for Weekly Rebuild (Flag 3). It also fixes the `Select` placeholder class (`text-text-disabled` → `text-acc/40`, so it follows the design system) and adds `ignoreDeprecations` to the tsconfig. | 🔴 Restarted from master: **the removal of the debug routes (`/u/test-route-works`, `/api/diagnostic`) and the Memory-Engine check fix from `fo0p8c` are lost.** Both routes are still on this branch at `src/server/server.ts:153,170`. |
| **Widget health** | `charming-albattani-h5gcq2` | It repeats the `joinedAt` and CARE (`selfCare`) fixes, adds `micro_game` to the signal source union, and wraps TimeWidget and QuantumRandom in `WidgetErrorBoundary`. | 🔴 Restarted from master: **yesterday's P0 fix for the QuantumRandom signal flood (`lif3ff`) is lost**, and it still lacks the `dayMs` fix. |
| **Email v1** | `determined-turing-knhfx9` | 🟢 Continues `07az88` and keeps the `.gitignore` `/server/` fix. Adds migration `20261214120000`: a nullable `lot_emails.source` column, so letters sent from a Cohort card carry "via Cohort · 82% match". The harness passes 18/18 on PG16. | 🟢 Good continuity. This is the first link from **Community into a LOT® AI command** (see §3). |
| **Log entry system** | `youthful-ritchie-yob1x7` | **This is a fresh rewrite, not a continuation.** New file names: `story-compression.ts` (yesterday: `logCompression.ts`), `log-arcade.ts` with `GET /api/log-arcade`, and the `LOG_COMMANDS` registry in `logTriggers.ts` (yesterday: `COMMANDS`). The spec is now `docs/technical/LOT-AI-LOG-ENTRY-SYSTEM.md`; yesterday it was `LOG-ENTRY-SYSTEM.md`. There is a 16-check `yarn test:lot-ai` and a deterministic fallback for when the AI vendor is down. `/sil` is now wired. | 🔁 `/context`/`/now` and the `/rank` + aliases decision from yesterday **are gone**. `/arcade` is the command again. The journal fix (reading `note`) was re-derived independently. |
| **Calendar** | `dreamy-babbage-u3vmd2` | **"Calendar v2"**: event-sourced engine, Done/Void, CAL-ALERT toast (FLASH/PRIORITY/ROUTINE), `npm run test:calendar` (13 checks). | 🔁 **A version regression.** Yesterday's line (`uqi73i`) was at **v4**. |
| **Astrology** | `practical-curie-e3qkhw` | v2: one shared `getAstrologyReading(now, timeZone)` engine for the dashboard and Logs, and the dashboard now follows the profile `timeZone`. Fixes the moon skew in Logs. | Restarted again. It still edits `Logs.tsx` and `intentionEngine.ts`. |
| **Usership 12** | `elegant-mendel-flmr2g` | New `LOT-SR-20261213-USERSHIP-12M.md`. **"The month is earned, not elapsed."** Months M0 BOOT → M1 SIGNAL → … → M11 THRESHOLD → **M12 "LOT® AI"**. Also a memory **compression ladder** (L2 chapter → L3 volume → L4 memoir), `UsershipMonthsWidget` ("Months unlocked: 3/12"), and +21 Year One badges, stored in `User.metadata` JSONB with no migration. | 🔁 This is the **seventh framing** of Usership, but the most concrete yet. It defines LOT® AI as **what a member becomes after Year One** (§2). |
| **BASICS** | `beautiful-johnson-84pio7` | M1–M3 carried forward again (24 commits, gate green). It has the `/server/` fix. | 🟢 Stable. |
| **QI·46** | `cool-tesla-lok8rk` | Hold day 16: **0/70 voice replies**. It **rejoined the real chain from `12hjv1`** and recorded `orersh` (yesterday's Node 0 restart) as fork **F24**. The root cause: "the first node isn't on master." | 🟢 Self-diagnosed. Yesterday's `orersh` `qi46.ts` is a duplicate; the chain has its own `qi46*.ts` engine. |
| **QIE / Wiki** | `quantum-engine-widgets-RgFfC` | **Wiki v139 / QIE v157** "The Collective Resonance Arc" (P211–P213, Arch94, J91), Badge v52, Day 1205+. | 🚩 Still a separate line (Flag 4). |
| **Badges / QIE (master line)** | `fervent-knuth-ewwrd7` | Codex v33 (fifth re-push) plus **QIE v114 P152–P154, J49**. `About.tsx` FM v113→v114 with **Day 1251+**. | 🚩 There are now **three day counters**: master 1072+, RgFfC 1205+, ewwrd7 1251+. |
| **Hardware** | `brave-lamport-9nkffo` | 🟢 **LOT·PAGER S2 continues S1 instead of renaming it.** Adds `pager-pulse.ts`, which sends an autonomous **"Coffee time!"** line in the 07–10 slot plus BME688 air lines; `PUT /api/device/pulse`; a per-device 429 token bucket; and a 60 s Copy de-dup. Firmware gets word-wrap plus a host test, an LEDC fix and an opt-in camera. The charger is 316L non-magnetic. | 🟢 The name held for 2 days. `/api/device/*` now exists **in code**, not only in docs. |
| **CUBIQ** | `tender-turing-0y70tg` | **R23**: the WALK driver (`cubiq_walk.h`) and F192–F200, Use Case 23 "The Watchmaker's Mat". | 🟢 **The fork is resolved.** It continues `ttw9z8` (R22), and the "Cycle 02" line was not continued. |

## 2. The LOT® AI "programming language" and ecosystem

There is still no formal language spec. Today the grammar **restarted**: `LOG_COMMANDS` (`yob1x7`) replaces yesterday's `COMMANDS`.

| Command / surface | State today | Change vs 12-13 |
|---|---|---|
| `/story day\|week\|month\|year` | Story Compression Engine: context metadata (°C, humidity, city, sky, moon), peaks, 2σ spikes, themes, **recursive chapters from earlier stories**, and an offline fallback | New implementation |
| `/arcade` (+ `GET /api/log-arcade`) | XP, level, rank, streak; "presence over volume" (3 scored entries per day) | Replaces `/rank`/`/xp` |
| `/context`, `/now` | **Missing** from today's branch | Lost |
| `/system` | Generated from `LOG_COMMANDS` | Same idea, new registry |
| `/sil` | Wired (it was parsed but never handled) | New |
| `/email to <Name>.` | v1 plus `source` context from Cohort | Progressing |
| `/api/device/pulse` | Real route (LOT·PAGER S2) | Docs → code |
| CAL-DONE / CAL-VOID / CAL-ALERT | Calendar log blocks | New on v2 |

**Ecosystem definition (new and important):** the Usership 12M report names **month 12 "LOT® AI"**, and its
compression ladder (entries → `/story` chapters → volumes → memoir) is the same engine as `/story`. So
**LOT® AI = the year of compressed self-records that the system can speak from.** The Log grammar is how
that memory is written, and `/story` is how it is read.

**Recommendation (repeat, now urgent):** freeze **one** registry file (`logTriggers.ts` `LOG_COMMANDS` is the
most complete) and one spec path (`docs/technical/LOT-AI-LOG-ENTRY-SYSTEM.md`), and tell the Log routine to
continue that branch. Two days produced two incompatible grammars.

## 3. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

**Solution (reconfirmed, with new evidence on every edge):** this is the **user-lifecycle funnel**, the LOG → COMPRESS loop applied to the business.

| Step | Meaning | New evidence today |
|---|---|---|
| **Coffee** | One small daily ritual, logged | ☕ **Literally in code now:** `pager-pulse.ts` sends `"Coffee time!"` (07–10 slot) from the device. The ritual starts on hardware. |
| **→ Widget** | The ritual becomes a widget | Widget health adds error boundaries. The signal-flood fix was lost (Flag 6). |
| **→ Subscription** | Usership 12 → BASICS ration | "**The month is earned, not elapsed**": the subscription advances on presence, not on billing time. `UsershipMonthsWidget` is the visible proof. |
| **→ Design System** | One LOT® Design System | The health branch fixes a non-token class (`text-text-disabled`) back to the system token `text-acc/40`. |
| **→ Style** | COSMO® Style worn by the person and carried into robots/hardware | LOT·PAGER S2: 316L steel, word-wrapped 6×10 type. COSMO® day count on Wiki is 897. *(brand.lot-systems.com not reachable)* |
| **→ Community** | Cohorts | **Email `source = cohort:82`**: a Cohort match now opens a letter, and the letter records where it came from. This is the first time Community feeds back into the Log. |

The loop closes: **Community → Email → Log → `/story` → Month 12 "LOT® AI"**.

**LOT® Robot Persons™:** still **0 mentions** on master and on all 14 new branches. Correction to yesterday's report:
the persona building blocks (calibration vector, 7 humanoid registers, COSMO® gate with crisis fallback) should be
read from the **real QI·46 chain** (`cool-tesla-lok8rk`, files `qi46.ts`, `qi46-readout.ts`, `qi46-surface.ts`),
not from `orersh`, which the chain itself now calls fork F24. Today's Email `source` field and LOT·PAGER's
autonomous Pulse are two more parts: **a persona that starts a contact** ("Coffee time!") and **knows why it
writes** (via Cohort). **Recommendation (repeat):** create `docs/corporate/LOT_ROBOT_PERSONS.md` covering QI·46
registers → COSMO® gate → Story API → `/api/device/pulse`.

## 4. Flags for current projects and integrations

1. 🔴 **QIE `dayMs` P0: day 23 on master.** `intentionEngine.ts` still contains `daySignals147 = signals.filter(s => now - s.timestamp < dayMs)` on master and on **13 of 14** new branches. It is fixed **only on `brave-rubin-ern64k`**. **Merge `ern64k`**; it also contains the render-phase perf fixes.
2. 🔴 **`.gitignore` drops new `src/server/` files.** The `/server/` fix is on 4 branches (`knhfx9`, `07az88`, `84pio7`, `lok8rk`) and missing on 10. Branches whose new server files are at risk once they reach master: **`yob1x7`** (`api.ts` edits are fine, but check for new server files), **`9nkffo`** (`src/server/utils/pager-pulse.ts` is new, so check that it is actually tracked), and Calendar. Land the one-line fix first.
3. 🟠 **Weekly Rebuild: 12 failures (09-20 → 12-07).** The 12-14 run has **not started as of 04:13 UTC**. **A fix now exists:** `inspiring-volta-xhe286` upgrades `action-doctl` v2 → v3. It is not on master, so the next scheduled run will fail again unless it is merged. The DO token is not verified.
4. 🟠 **Three version lines and three day counters.** master: FM v113 / Day 1072+. `ewwrd7`: FM v114 / QIE v114 / Day 1251+. RgFfC: FM/QIE v157 / Wiki v139 / Day 1205+. About-page numbers will jump or regress depending on which merges first.
5. 🟠 **Routines that restart from master lose fixed work (5 today):** health (debug-route removal lost), widget health (flood P0 lost), Log system (`/context` and the registry rewritten), Calendar (v4 → v2), Astrology. **Routines that continued did well:** Email, BASICS, QI·46, LOT·PAGER, CUBIQ. QI·46 named the cause: *work that isn't on master can't be found by a run that starts from master.* Merging is the fix.
6. 🟠 **Data quality:** the QuantumRandom signal flood (about 320 signals/hour pushing real signals out of the 1,000-entry buffer) is fixed only on `lif3ff`, which is now orphaned. QIE production patterns are still polluted.
7. 🟡 **Security:** `/u/test-route-works` and `/api/diagnostic` (which leak the commit hash and server state) are live on master and on today's health branch. Port the removal from `fo0p8c`. The chat endpoint still has no plan or role gate.
8. 🟡 **New API surface:** `PUT /api/device/pulse` has a token bucket, but **review its device auth before any merge**. `POST /api/email` now accepts `source`, which the server whitelists to `cohort[:0-100]`. ✓
9. 🟡 **Merge conflict hotspots:** `Logs.tsx` (Log system, Astrology, Calendar, Email), `System.tsx` (widget health, Astrology), `intentionEngine.ts` (perf, widget health, Astrology, `ewwrd7`), `api.ts` (Log system, Email, Calendar).
10. 🟡 **The 2026-12-31 milestone is 17 days away** (100 annualized users, FMCG Plan 2027). Usership 12M now has a build plan with no migration, so it is the fastest path to a visible subscription.
11. ⚪ **Story API behavior change:** both Log system rewrites make `/api/story` read `note` entries, so robot and vehicle consumers will get **more** data after the merge. `/story` output is now also stored in metadata, and chapters recurse.
12. ⚪ **Open PRs:** #93 (Calendar, 139 days, superseded) and #97 (Wiki v88, 51 days, superseded). Consider closing both.

## 5. Suggested merge order
1. `.gitignore` `/server/` (one line, from `knhfx9`) → 2. **`brave-rubin-ern64k`** (`dayMs` + perf) → 3. `inspiring-volta-xhe286` (doctl v3, **before the next weekly run**) plus a port of the `fo0p8c` debug-route removal → 4. `lif3ff` flood fix + `h5gcq2` boundaries → 5. decide the canonical version line → 6. QI·46 `lok8rk` (removes the fork cause) → 7. features: Email `knhfx9`, BASICS `84pio7`, Log system, Calendar, Astrology, PAGER.

---
*Next run: diff against this file. Track: dayMs on master? doctl v3 merged / 12-14 weekly result? Log registry stable for 2 days? Domains allowlisted?*
