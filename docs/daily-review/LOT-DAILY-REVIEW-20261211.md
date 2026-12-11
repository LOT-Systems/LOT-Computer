# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-11 · **Run:** scheduled (automated) · **Branch:** `claude/practical-galileo-3qqige`
**Previous review:** 2026-12-10 (`claude/practical-galileo-gz5v3i`)
*LOT® AI — Self-care, delivered.™*

---

## 0. Run status — READ FIRST

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ **BLOCKED**: proxy 403 / DNS `ENOTFOUND`. The host is outside this session's network allowlist. |
| https://lot-systems.com/about | ✗ **BLOCKED**: same reason |
| https://brand.lot-systems.com | ✗ **BLOCKED**: same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Read `master` (`9f2b88c`), the **14 branches pushed since the last review** (2026-12-10 04:16 → 2026-12-11 03:46 UTC), open PRs and Actions runs |

**Action needed (repeat, since 11-26):** add `lot-systems.com`, `institute.lot-systems.com` and
`brand.lot-systems.com` to this environment's allowed network domains (claude.ai/code → environment
settings → network access; docs: https://code.claude.com/docs/en/claude-code-on-the-web).
Until then this review **cannot see the Institute papers, the COSMO® Style guide or the brand standards**.
Everything below comes from the repository only.

---

## 1. Delta since 12-10

`master` is still `9f2b88c` (2026-11-17): **24 days without a merge**. All 14 new branches fork from it, and none are merged.

| Stream | Branch | What changed |
|---|---|---|
| **Widget health** | `charming-albattani-dxk9bj` | New scan (green build). Adds the missing `GET /api/export/all-logs` CSV route (it was a 404 listed on the API page), fixes self-care event names in 6 server reads, fixes the Intentions/Subscribe flicker (visibility was written during render), and lazy-loads SystemProgress/Architect. `app.js` 716 → 532 KB (−26 %). 🔴 **It does not carry yesterday's `dayMs` fix** (see Flag 1). Open decisions: per-widget usage telemetry, the Portrait being public by default, and **12 of 14 evolution unlock flags never read**. |
| **Perf** | `brave-rubin-roipc0` | Dashboard crash fixed, plus 4 button-lag render paths (Logs, MicroImage, QuantumEngineWidgets, UserMetrics). |
| **UI health** | `inspiring-volta-grhnwm` | Small fixes to Clock, Input and ToggleSection, plus a report. Still does not touch the failing Weekly Rebuild. |
| **Log / LOT® AI grammar** | `youthful-ritchie-tkivo1` | Spec is now `docs/technical/LOG-ENTRY-SYSTEM.md`, the **fourth file name in four days**. The commit title says "Arcade" again (yesterday it was renamed `/rank`). Adds doctrine and ledger entries. |
| **Email** | `determined-turing-jzqese` | LOT® Email v1 re-pushed: `/email to Name.` composes in the Log and delivers in Sync, plus email from Cohort Connect. |
| **Usership 12** | `elegant-mendel-izng6d` | 🔁 Structure renamed again: **"Twelve Chapters"** with a Memory Compression Ladder L0→L4 and a Year Book. Yesterday's report said "The Twelve Seals is kept." New spec file: `docs/technical/USERSHIP_12_MONTH_EVOLUTION.md` (693 lines, DRAFT). |
| **Calendar** | `dreamy-babbage-q6edsx` | Now **v3**: amend/reschedule (`calendar_edit`), alert dedup that is aware of revisions, SNOOZE +10 (+1622 lines). PR #93 is now **136 days** old. |
| **Astrology v2** | `practical-curie-nwu1vf` | Anchors to the home time zone, adds Logs resonance, fixes rokuyo and moon. Edits `System.tsx`, `Logs.tsx`, `intentionEngine.ts`, `user.ts`. |
| **BASICS / FM-001** | `beautiful-johnson-on7nwc` | **Restarted** from master as a single commit: *M1 D01 "OPEN TAB": BASIC (RATION) ledger, read-only* (+908 lines, with screenshots). The M1–M3 work carried until yesterday (`vnqu7v`) is not on this branch. |
| **QI·46 / COSMO®** | `cool-tesla-eqlg19` | Hold **day 13**. Still **0/70** voice replies, and Checkpoints 0 and 0.3 are still on HOLD. No new fork today. Gate green, smoke 116/116. |
| **QIE** | `upbeat-curie-ryljd2` vs `quantum-engine-widgets-RgFfC` | 🚩 **Version fork.** `upbeat-curie` ships **QIE v114 "Temporal Sovereignty", P152–P154, Arch52, J49** from master, but `RgFfC` already used those numbers on its way to **v155** (it also pushed **LOT-WIKI-v136**, "COSMO® 894 days"). The `upbeat-curie` report also says its branch is `RgFfC` and its status is "DEPLOYED", which is not true. |
| **Badges** | `cool-hypatia-kflerp`, `fervent-knuth-0uxo95` | Both re-pushed. `kflerp` implements Codex **v33 + v34** (+770 lines in `badges.ts`). `0uxo95` labels v33 as **"Badge Engine v23"** (812→843). The widget scan finds **2 duplicate badge IDs** (`elixir_found`, `quarter_drop`), so the later definition silently replaces the earlier one. |
| **Hardware** | `brave-lamport-czb7co` | 🔁 **Sixth naming**: now **LS-01 "LOT Square"**, in a new folder `docs/hardware/lot-square/` (yesterday it was `hardware/docs/`). The spec has 8 discipline docs, a BOM, PDF manuals, a firmware skeleton and a `/api/device/v1/*` API with per-device tokens. One **Copy** button. The plan is EVT 5 → DVT 15 → PVT 100 at PCBWay. |
| **CUBIQ Quantum Cube** | `tender-turing-dez50w` | **R21 "the stride in the state machine"**: FSM v0.6, F176–F182, Use Case 21 "The Balcony Table". A latent issue: an 8 mm stride flies 52.7 ms, which is under the HOP time, so the F148 turn floor must change before WALK. |

## 2. LOT® AI "programming language" & ecosystem

The repo still has no formal language spec. The Log command set is the nearest thing to a grammar:

| Command / surface | Status today |
|---|---|
| `/story day\|week\|month\|year` | LCE: now reads `note` entries. Spec file renamed again. |
| `/system` | Command registry |
| `/rank` ↔ `/arcade` | **Naming is unresolved.** `/rank` on 12-10, "Arcade" again in today's commit. |
| `/email to <Name>.` | v1 (`jzqese`) |
| `calendar_edit` | **New** log type (Calendar v3) |
| `/api/device/v1/*` | **New** proposed device API (LOT Square). It is in docs only and not in `src/`. |
| `/api/export/all-logs` | **New** CSV export (`dxk9bj`) |

**Recommendation (repeat, stronger):** freeze one spec file name and one command name per feature before any merge.
Four file names in four days, and command names that flip from day to day, leave integrators nothing stable to build against.

## 3. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

**Solution (unchanged, reconfirmed):** this is the **user-lifecycle funnel**: the LOG → COMPRESS loop applied to the business.

1. **Coffee**: one small daily ritual, logged.
2. **Widget**: the ritual shows up as a widget in LOT Computer (52 widget components per today's scan).
3. **Subscription**: the habit becomes Usership (digital), then BASICS (the physical RATION ledger: *self-care, delivered*).
4. **Design System**: the member lives inside one consistent LOT® Design System.
5. **Style**: COSMO® Style is that system worn as personal style and carried into robots and hardware.
6. **Community**: cohorts of people with the same patterns (`CohortConnectWidget`, which can now send email).

**Today's evidence:**
- **LOT Square:** the server schedules "**10:00 Coffee time.**", the device fires it from its RTC, and **Copy** writes it back to the Log. That is Coffee → Widget in hardware.
- **BASICS M1 D01:** the RATION ledger ("OPEN TAB") is the first visible screen of the physical subscription (step 3).
- **Email v1:** Cohort Connect → email (step 6).

**LOT® Robot Persons™:** still **0 mentions** on master or on any of today's 14 branches. The nearest capability is unchanged. A COSMO® unit is bound to one verified LOT profile (`LOT_ROBOTICS_COSMO.md`) and fed by the Story API. QI·46 voice pairs (0/70, day 13) would give a Robot Person its voice. The LOT Square device API (per-device tokens and pairing) is the first concrete pattern for binding a *thing* to a profile, and it could be reused for robots. **Recommendation (repeat):** add `docs/corporate/LOT_ROBOT_PERSONS.md` as the single source of truth for the trademarked term.

## 4. Flags for current projects & integrations

1. 🔴 **QIE `dayMs` P0 is unmerged, day 20, and today's fix was dropped.** On master, `analyzeIntentions()` (`src/client/stores/intentionEngine.ts:3332`) reads `dayMs`, but `dayMs` is declared only inside other functions (lines 3543 and 4620). So every full scan throws a ReferenceError, and pattern recognition and `getOptimalWidget()` are frozen. Today's widget scan (`dxk9bj`) restarted from master and **does not carry the fix** from `dr6rc5` or `brave-rubin-o4cf5n`. Merge a one-line fix to master today; otherwise each daily routine keeps losing it.
2. 🔴 **Correction to earlier reviews: Weekly Rebuild & Self-Assembly Sync has failed 12 runs in a row** (09-20 → 12-07), not 4. The failing step is **`Install doctl`** in the job "Trigger DO App Platform Rebuild", so the DigitalOcean rebuild never gets triggered. The next run is ~12-14. Check the doctl install action version and pin, and the DO token secret.
3. 🟠 **Version and ID collisions.** QIE v114 / P152–P154 now exist twice with different content (`upbeat-curie` vs `RgFfC`). **Three branches each wrote a different `LOT-SR-20261210-01`** (`elegant-mendel`, `upbeat-curie`, `youthful-ritchie`). Badges have 2 duplicate IDs and two names for v33 (Codex v33 vs "Badge Engine v23"). Any merge will hit conflicts or silently overwrite.
4. 🟠 **Merge conflicts building up.** Widget health, Perf, Astrology, Calendar, LCE, Email and QIE v114 all edit `Logs.tsx`, `System.tsx` or `intentionEngine.ts`.
5. 🟠 **Work carried forward is being lost.** BASICS restarted from M1 D01 (the M1–M3 work is on older branches), and the widget fixes dropped `dayMs`. The routines need a long-lived integration branch, or a merge.
6. 🟠 **Privacy and consent:** the Portrait is public by default with no explicit consent, and the proposed per-widget telemetry adds data collection. Both need a product decision before the Usership launch.
7. 🟡 **Chat endpoint still has no plan/role gate** (reported 12-10, unchanged).
8. 🟡 **The 2026-12-31 milestone is in 20 days:** 100 annualized users (FMCG Plan 2027). Nothing tracks it, and there is still no Usership start date.
9. 🟡 **Hardware naming:** 6 names so far, now LS-01 "LOT Square". Lock it before PCBWay EVT orders and before the `/api/device/v1` contract.
10. 🟡 **Evolution unlocks:** 12 of 14 flags in `interfaceEvolution.ts` are never read. Usership 12 "Twelve Chapters" depends on these unlocks being real.
11. 🟡 **Open PRs:** #93 (Calendar, 136 days, now superseded by v3 on `q6edsx`) and #97 (Wiki v88, 48 days, superseded by Wiki v136).
12. ⚪ **Story API** (`/api/story/*`, the robot and vehicle integration point): no change on master, so no breaking risk today.

---
*Next run: diff against this file. Once the three domains are allowlisted, add website content hashes for change detection.*
