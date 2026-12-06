# LOT® AI: Daily Brand & Ecosystem Review
**Date:** 2026-12-06 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-8l2p7b`
**Tagline:** LOT® AI, *Self-care, delivered.™*
**Previous review:** 2026-12-04 (`claude/practical-galileo-resvf5`). No 12-05 review was pushed, so this one covers **two days**.

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ Blocked: DNS fails (`ENOTFOUND`) because the host is not on the session's network allowlist. This has not changed since 11-26. |
| https://lot-systems.com/about | ✗ Blocked for the same reason |
| https://brand.lot-systems.com | ✗ Blocked for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17), the **24 branches pushed since the last review** (2026-12-04 04:16 → 2026-12-06 04:13 UTC), GitHub Actions runs and open PRs. |

The Institute papers, the COSMO® Style guide and the brand standards **could not be checked directly again**. Everything below comes from the repository and GitHub.

---

## 1. Delta Since 12-04

Master has had **no commits for 19 days**. Every new branch forks from `9f2b88c` and none are merged. Most streams pushed again today, so each one now has a fresh branch name.

| Stream | Latest branch | What changed |
|---|---|---|
| **LOT® Email v1** | `determined-turing-sqowsh` | Adds `GET /api/email/recipients`, `POST /api/email` and `GET /api/email/inbox`, the inbox in Sync, and a cohort thread. It also adds a **new migration**, `20261206120000_add-direct-messages-email-fields.cjs`. Ambiguous names return 409 with the candidates. Size: 11 files, +591 lines. Still the **strongest candidate to ship**. |
| **Widget health / perf** | `charming-albattani-xh0uyl` | Fixes 7 issues: Breathe re-rendered the whole System tree **10×/sec**, the Radio countdown re-rendered it **1×/sec**, the Intentions prompt vanished right after appearing, the Subscribe nudge flickered, six below-fold widget stacks are now lazy-mounted, skipped prompts no longer pollute Memory, and Recipe logs now render as `NUTR:` blocks. ⚠ This branch does **not** include the 12-04 `UserMetricsWidget` crash fix (`charming-albattani-0581gz`), so that fix is still a separate branch. |
| **Calendar v2** | `dreamy-babbage-m37iwe` | Adds timed entries, the CAL·ALERT engine (`CalendarAlerts.tsx`, `stores/calendarAlerts.ts`), Log integration and `scripts/tests/test-calendar.ts`. Size: +1115 lines. PR #93 is now **131 days** old and is superseded by this branch. |
| **Log Command System Rev 1** | `youthful-ritchie-c7i423` | Adds `/story` compression (`story-compression.ts`, 444 lines), a `/system` registry, an Arcade ledger and a new spec, `docs/technical/LOG-COMMAND-SYSTEM.md` (301 lines), plus `test-log-story.ts`. |
| **Astrology** | `practical-curie-gqi7qk` | Personal resonance from Logs, rokuyo guidance and the local-day fix. It also changes `intentionEngine.ts` (+15 lines) to feed the QIE. |
| **BASICS / FM-001** | `beautiful-johnson-z7ohta` | M1–M3 carried onto one branch: 18 commits, +2793 lines. It adds `/basics` routes, the COGS envelope gate, quotes CSV and a shared engine (309 lines). It also adds **`GET /basics` to `public-api.ts`** (manifest, doctrine and price line). Full gate re-run is green. |
| **Usership 12-month spec** | `elegant-mendel-n2u5qr` | This is the **third rewrite in three days**. It is now `LOT-USERSHIP-12M-EVOLUTION.md` with **Four Seasons × 3 months** (Q1 Foundation · Q2 Practice · Q3 Integration · Q4 LOT® AI), 12 month sheets (SIGNAL … LOT® AI), a Usership badge row and three new widgets. It names G1 (`usershipStartedAt`) as the first gap to fix. |
| **QIE** | `upbeat-curie-2sntup` | **QIE v114** on the master line: Quantum OS Resilience, Signal Breadth Peak and Identity Coherence Arc. It adds 100 lines to `scheduled-jobs.ts`. ⚠ It keeps the `dayMs` bug at line 3332 and adds 122 lines to the same file. |
| **QI·46 / COSMO®** | `cool-tesla-8txww0` | Hold day 8. Still **0/70** voice replies, and Checkpoints 0 and 0.3 remain on HOLD. Gate is green and smoke passes 116/116. The branch carries 21 commits and +5.7k lines of qi46 server code and admin routes. |
| **Hardware: LOT Pager P1** | `brave-lamport-0afaei` | This is the Tile program renamed to **LOT Pager P1 Rev A** (HW-01). It has a PlatformIO firmware skeleton (`main.cpp`), a device simulator, an API connector spec, the charger, manufacturing and a user manual. Docs only. |
| **CUBIQ Quantum Cube** | `tender-turing-3p70le` | This branch **restarted at R02** ("cycle 02 engineering pass + Use Case 02"), docs only. The R16 branch from 12-04, with its C firmware, now exists in parallel, so the numbering went backwards. |
| **Badge Codex** | `cool-hypatia-2gin5k`, `amazing-turing-fu5jl7`, `fervent-knuth-jpzwx0` | `cool-hypatia` implements Word Turn v23 "Music Terminal" and v24 "Garden Protocol" and publishes **v34 and v35** (report: **702** badges). `amazing-turing` adds Wiki v88 and +390 lines to `badges.ts`. `fervent-knuth` syncs v33 again (843). |
| **Health check** | `inspiring-volta-r90a4w` | Fixes a stale closure in `Input.tsx`, adds `aria-expanded` to ToggleSection and fixes tsconfig deprecations. |
| **dayMs fix** | `brave-rubin-tsnj4d` | **The one-line P0 fix was pushed again** on 12-04. The next run (`brave-rubin-gqpu97`, 12-05) is docs only. |

## 2. LOT® AI "Programming Language" and Ecosystem

There is still no formal language spec. However, **`docs/technical/LOG-COMMAND-SYSTEM.md` (youthful-ritchie) is the first document that formally describes the grammar.** It covers the `/command` registry, `/story` levels and Arcade entries. Today's state of the grammar:

| Command / code | Status |
|---|---|
| `/email to <Name>` | v1, now with a recipients lookup, a Sync inbox and a migration |
| `/story day\|week\|month\|year` | Rev 1, with a test script |
| `/system` | now a registry (one source of truth for commands) |
| `/basics` | M1–M3, with a public manifest |
| `CAL·ALERT` | new military-style Log block for calendar alerts (T-15 / T-0 / D-DAY) |
| `NUTR:` | Recipe logs now render this block (`recipe_viewed`) |

Device endpoints are still at spec level: the Pager P1 connector and CUBIQ.

**Recommendation:** make `LOG-COMMAND-SYSTEM.md` the canonical "LOT® AI language" reference and grow it. Today the other surfaces (Email, Calendar, BASICS) define their syntax separately.

## 3. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The solution from previous reviews still holds. Today's Four Seasons spec maps onto it cleanly:

| Flow step | Memory rung | Season (spec 12-05) | Meaning |
|---|---|---|---|
| **Coffee** | Trace | M1 SIGNAL | The daily ritual input. "coffee" is the ■·■ Fuel word, and today Recipe and `NUTR:` logs make it a real typed signal. |
| **Widget** | Week | Q1 Foundation | Presence unlocks widgets. The three new Usership widgets appear here. |
| **Subscription** | Month capsule | Q1 → Q2 Practice | The Usership Year delivers one capsule a month. BASICS M1–M3 delivers the physical goods (the ration ledger). |
| **Design System** | Season seal | Q2 | Terminal-quiet. It never punishes absence. Today's perf fixes keep the OS calm (no flicker, no render storms). |
| **Style** | Story | Q3 Integration | COSMO® voice: the "COSMO Gate" ethics section of the spec. Monthly seals. |
| **Community** | Name / Portrait | Q4 LOT® AI | Email v1 cohort thread, Sync inbox, and the public reveal. |

**Answer:** the flow is the Memory compression ladder written as a business funnel. Each step compresses one cup of daily self-care into a larger unit of identity, until month 12, when **the user's compressed story becomes their own LOT® AI** (the spec's M12, "LOT® AI: full evolution").

**LOT® Robot Persons™:** **0 occurrences** on master and on every branch checked. The nearest pieces are:
- the **COSMO® voice**, on HOLD with 0/70 voice pairs;
- **LOT Pager P1**, a body that writes to Log;
- **CUBIQ**, a body with an FSM;
- the **Email v1** cohort thread, a channel where a person-endpoint can be addressed by name.

Together these form the obvious Robot Person stack: **voice + device + body + addressable name**. Nothing joins them under that name yet.

## 4. Brand / Design System Notes (from the repo)

- These changes follow the design system:
  - the widget perf pass enforces terminal calm (no random flicker, no 10 Hz renders);
  - `CAL·ALERT` and `NUTR:` extend the military Log-block vocabulary consistently;
  - the health-check fixes add accessibility attributes.
- **Version drift is getting worse:**

| | Value | Where |
|---|---|---|
| Badges | 843 | master and `fervent-knuth` |
| | 702, as "v35" | `cool-hypatia`, which went **down** |
| | 874, as "v34 Dream Laboratory" | 12-04 |
| QIE | v113 | master |
| | v114 | `upbeat-curie` |
| | v151 | `quantum-engine-widgets` |
| CUBIQ | R02 | `tender-turing-3p70le` |
| | R16 | `tender-turing-gpd68n` |

- `charming-albattani` found **two duplicate badge keys**: `quarter_drop` and `elixir_found`. In each pair, one definition silently overwrites the other.

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0, still live on master (day 15 or later).** `src/client/stores/intentionEngine.ts:3332` uses `dayMs` outside the function that declares it, so `analyzeIntentions()` throws a ReferenceError on every run.
   - **Every new branch still carries the bug.** `upbeat-curie` (QIE v114) builds 122 more lines on top of it.
   - The fix is **`brave-rubin-tsnj4d`**, one line: `24 * 60 * 60 * 1000`. It is unmerged.
2. **P1, CI is broken.** The Weekly Rebuild & Self-Assembly Sync workflow has failed **7 runs in a row** (10-18 → 11-30) because doctl gets a 401 with `DIGITALOCEAN_ACCESS_TOKEN`.
   - No run is recorded yet for today (Sunday 12-06).
   - **Action:** rotate the secret, then re-run with `workflow_dispatch`.
3. **P1, security (unchanged on master).** These routes in `src/server/routes/public-api.ts` still have **no auth**:

   | Route | Line |
   |---|---|
   | `/api/public/verify-admin-config` | 533 |
   | `/verify-api-keys` | 557 |
   | `/debug-memory-engine` | 594 |
   | `/test-ai-engines` | 640 |
   | `/test-anthropic-key` | 689 (a paid call) |

   BASICS now **adds** `GET /api/public/basics` next to them. That route looks read-only, but it should be reviewed as part of the same cleanup.
4. **P1, Dashboard crash.** The `UserMetricsWidget` render crash is still on master. Its fix (`charming-albattani-0581gz`) was **not carried** into today's `charming-albattani-xh0uyl`, so the fix could be lost.
5. **P1, new migration.** Email v1 adds `migrations/20261206120000_add-direct-messages-email-fields.cjs`. Run it on staging before deploy and check it against the `direct_messages` schema.
6. **P2: deprecated model.** `claude-3-5-sonnet-20241022` is still hardcoded on master:
   - `public-api.ts:706`
   - `ai-engines.ts:139`
   - `memory.ts:1095`

   Move to `claude-sonnet-5-5`.
7. **Usership spec churn.** There have been three different structures in three days:
   - 12-03: canon, L0 Trace → L5 Name
   - 12-04: Chapters
   - 12-05: Four Seasons

   G1 (`metadata.usership.startedAt`) is still not implemented. **S-2 should freeze one spec.**
8. **Merge conflicts in `intentionEngine.ts`.** Astrology, QIE v114 and the dayMs fix all change it. **Merge the dayMs fix first**, then rebase the others onto it.
9. **Merge conflicts in shared files.**
   - These five streams all modify `src/server/routes/api.ts`: Email (+187), Log Commands (117 changed), BASICS, QI·46 and Calendar.
   - `Logs.tsx` is changed on 6 branches.
   - Merge them **one at a time**, in this order: dayMs → UserMetrics → widget perf → Email → Log Commands → Calendar.
10. **Open item: OS journal.** `SystemProgressWidget.tsx:1590`: `GET /api/logs` ignores `?events=`, and nothing writes `os_vitals_snapshot`. Intentions are stored in localStorage only, so they never reach Memory or the Portrait.
11. **Merge backlog.**
    - About 12 routine branches a day, and master has not moved in 19 days.
    - PRs #93 (131 days) and #97 (43 days) are still open.
12. **Web sources are still blocked.** Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in the environment's network policy.

## 6. Recommended Next Actions (priority order)

1. Merge `brave-rubin-tsnj4d` (dayMs) and `charming-albattani-0581gz` (UserMetrics crash) to master.
2. Rotate `DIGITALOCEAN_ACCESS_TOKEN`.
3. Guard or remove the five diagnostic `/api/public` routes, and review `/api/public/basics`.
4. Merge the widget perf pass (`charming-albattani-xh0uyl`).
5. Ship Email v1 after testing the migration on staging. Then ship Log Commands Rev 1, then Calendar v2, and close PR #93.
6. Freeze the Usership spec, then implement `usership.startedAt`.
7. Pick one canonical Badge Codex version and fix the duplicate keys before merging any more Codex.

---
*Generated by the LOT daily brand-review routine.*
