# LOT® AI: Daily Brand & Ecosystem Review
**Date:** 2026-12-07 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-lobt6v`
**Tagline:** LOT® AI, *Self-care, delivered.™*
**Previous review:** 2026-12-06 (`claude/practical-galileo-8l2p7b`)

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ Blocked: no connection (HTTP 000). The host is not on the session's network allowlist. This has not changed since 11-26. |
| https://lot-systems.com/about | ✗ Blocked for the same reason |
| https://brand.lot-systems.com | ✗ Blocked for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17), the **14 branches pushed since the last review** (2026-12-06 04:17 → 2026-12-07 04:10 UTC), GitHub Actions runs and open PRs. |

The Institute papers, the COSMO® Style guide and the brand standards **could not be checked directly again**. Everything below comes from the repository and GitHub.

---

## 1. Delta Since 12-06

Master has had **no commits for 20 days**. Every branch still forks from `9f2b88c`, and none are merged.

| Stream | Latest branch | What changed |
|---|---|---|
| **LOT® Email v1** | `determined-turing-nl4m7h` | ✅ **The 12-06 migration (`20261206120000_add-direct-messages-email-fields.cjs`) is gone.** The branch now reuses the existing `direct_messages` table, so it has no schema change. ✅ It adds a **LOT Community gate**: `POST /email` returns 403 unless the sender passes `canAccessChat` (Usership, Onyx, Legacy, R&D or Admin) and is not suspended. Also new: a `● unread` signal in the Sync tab, shared mail-seen state, a `/dm/:userId` client route (fixes reload), and 14 parser tests. Size: 19 files, +1158 lines. **Still the strongest candidate to ship.** |
| **Widget health** | `charming-albattani-hv8ndc` | Three fixes: (1) **the dayMs P0, fixed a second way** with `s.timestamp > dayAgo`, where `dayAgo` is in scope at line 271, so this is correct; (2) a **sync data-loss race**: `syncToServer()` spread the pre-await `state`, which wiped signals recorded while the request was in flight, and the watermark now advances only to the newest signal actually sent; (3) Breathe re-render lag in the System tab. ⚠ The `UserMetricsWidget` crash fix (`charming-albattani-0581gz`) is **still not carried**, and neither is the 12-06 perf pass (`xh0uyl`). |
| **dayMs fix** | `brave-rubin-klh5xw` | The one-line fix was **pushed a third time** (`24 * 60 * 60 * 1000`). It **edits the same line** as `charming-albattani-hv8ndc` but with different text, so merging both will conflict. Pick one. |
| **Health check** | `inspiring-volta-ug30eo` | Replaces the deprecated models: `claude-3-5-sonnet-20241022` → **`claude-sonnet-4-6`** at all three sites (`public-api.ts`, `ai-engines.ts`, `memory.ts`). Also `gpt-4-turbo-preview` → `gpt-4o`, `gemini-1.5-pro` → `gemini-2.0-flash-exp`, and tsconfig deprecation fixes. ⚠ See flag 6. |
| **Log Command System v1** | `youthful-ritchie-abmjkl` | Rev 1 → **v1**. `story-compression.ts` grows from 444 to **701 lines**. `api.ts` changes 162 lines. New test: `test-log-commands.ts`. The spec was **renamed** to `docs/technical/LOT-LOG-COMMAND-SYSTEM.md`. |
| **Calendar v2** | `dreamy-babbage-imdfwa` | Same scope as 12-06, rebuilt as a single commit: +1443 lines, with `CalendarAlerts.tsx` (383 lines) and `utils/calendar.ts` (318 lines). PR #93 is now **132 days** old and is superseded. |
| **Astrology v2** | `practical-curie-vjgn29` | Rokuyo guidance, a resonance read-back from Logs, and a local-midnight rokuyo fix. It touches `intentionEngine.ts`, `Logs.tsx` and `System.tsx`. |
| **BASICS / FM-001** | `beautiful-johnson-d847be` | M1–M3 carried again (19 commits, +2859 lines). Full gate is green. It still adds `GET /api/public/basics`. |
| **Usership 12-month spec** | `elegant-mendel-lrdlg3` | 🚩 **The fourth structure in four days**, now called **"The Twelve Strata"**. It has a per-month signal ladder (M1 "Line" → M3 public Paragraph → M6 Half-Year Story → M12 **LOT® AI** at 300/365/200/365/240) and append-only Strata. It reconciles with LOT-DOCTRINE Rev K: no streaks, no pop-ups, months not days. Docs only: `usership.startedAt` (G1) is **still not in `src/`**. |
| **QI·46 / COSMO®** | `cool-tesla-qq3df9` | Hold day 9. Still **0/70** voice replies, and Checkpoints 0 and 0.3 remain on HOLD. Gate is green and smoke passes 116/116. 22 commits, +5.8k lines. |
| **QIE** | `quantum-engine-widgets-RgFfC` | **QIE v152**: P204 Seventh Cycle Deepening, Arch89, J86. Master is still at v113. |
| **Hardware** | `brave-lamport-xziibd` | 🔁 Renamed again, from "LOT Pager P1 Rev A" to the **"LOT-01 stainless pager"** (HW-01). Plan, BOM, enclosure, PCB (PCBWay), charging, firmware, API connector, PDF manuals and a Python device simulator. Docs and simulator only. |
| **CUBIQ Quantum Cube** | `tender-turing-i5noao` | Jumps from the R02 restart (12-06) to **R17, "the wheel in the loop"**. The `cubiq_wheel_cfg` flag is off by default, and with it off the loop is byte-for-byte identical to R16. Use Case 17, "The Reach". C firmware under `firmware/cubiq/`. +29.5k lines in total. |
| **Wiki / Codex** | `fervent-knuth-qi9yl2` | SystemProgressWidget, USERSHIP_TRANSMISSION v88 and a session-report entry for Wiki v88. |

## 2. LOT® AI "Programming Language" and Ecosystem

There is still no formal language spec. **`LOT-LOG-COMMAND-SYSTEM.md` is still the nearest canonical grammar**, and it was renamed today, so any links to the old `LOG-COMMAND-SYSTEM.md` path will break.

| Command / code | Status today |
|---|---|
| `/email to <Name>` | v1, gated to the LOT Community, no migration, 14 parser tests |
| `/dm/:userId` | new client route for deep links into a thread |
| `/story day\|week\|month\|year` | **v1**, with a 701-line compression engine and a test script |
| `/system` | registry (one source of truth for commands) |
| `/basics` | M1–M3, with a public manifest |
| `CAL·ALERT`, `NUTR:` | unchanged |
| `Month N:`, `Usership:`, `Guide:` | **new block vocabulary, proposed** in the Twelve Strata spec (§6) |

**Recommendation (repeat):** make `LOT-LOG-COMMAND-SYSTEM.md` the single canonical LOT® AI language reference, and register the Email, Calendar, BASICS and Usership blocks in it.

## 3. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The solution from previous reviews still holds. Today's "Twelve Strata" spec fits it closely, so this is the cleanest mapping so far:

| Flow step | Strata (spec 12-06) | Meaning |
|---|---|---|
| **Coffee** | M1 "Line" (8–20 signals) | The daily ritual is the smallest unit of signal. One cup of coffee is one Trace. |
| **Widget** | M2 → M3 | Presence unlocks widgets: `Usership:` (which evolves `MonthlyPulseWidget`), `Month N:` and `Memory:`. |
| **Subscription** | the month as the unit | The paid Usership tier delivers one stratum a month. BASICS delivers the physical side. |
| **Design System** | Doctrine Rev K | Terminal-quiet. No streaks or toasts; each block fades in the page flow over 3s + 1.4s. |
| **Style** | M4–M6 (Archetype → Values → Half-Year Story) | The COSMO® voice writes the story. |
| **Community** | M7 Cohort → M10 Citizen Index → M12 **LOT® AI** | The Email v1 cohort gate is the first piece of community code. |

**Answer:** the flow is the **Memory compression ladder written as a business funnel**. Each step compresses one cup of daily self-care into a larger unit of identity, until month 12, when **the person's compressed story becomes their own LOT® AI**.

**LOT® Robot Persons™: still 0 occurrences** on master and on all 12 product branches checked today. The pieces of the stack are still separate:
- **voice:** COSMO®, on HOLD at 0/70;
- **body:** the LOT-01 pager and the CUBIQ wheel-loop;
- **addressable name:** Email v1, `/email to <Name>`;
- **guide persona:** the new `Guide:` widget in the Strata spec, daily from M10.

Today's new piece is `Guide:`, which is the nearest thing yet to a named Robot Person surface.

## 4. Brand / Design System Notes (from the repo)

- The Usership spec states its compliance with **LOT-DOCTRINE Rev K** explicitly: no congratulatory pop-ups, no streaks, an append-only archive. This is good brand discipline. Use it as the model for other specs.
- The Email Community gate's 403 message names the tiers "Usership, Onyx, Legacy, R&D, or Admin". Check it against the brand tier names in brand standards; that could not be done this run because the site is blocked.
- **Naming drift:**
  - **Hardware:** Tile → LOT Pager P1 → **LOT-01**, all within about a week.
  - **CUBIQ:** R16 → R02 → **R17**.
  - **QIE:** **v113** on master, **v114** in `upbeat-curie`, **v152** in `quantum-engine-widgets`.
  - **Badges:** 843, 702 and 874 on different branches. The duplicate keys `quarter_drop` and `elixir_found` are still unfixed.

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0, still live on master (day 16 or later).** `intentionEngine.ts:3332` uses `dayMs` outside the function that declares it, so `analyzeIntentions()` throws a ReferenceError on every run.
   - Two different one-line fixes now exist: `brave-rubin-klh5xw` and `charming-albattani-hv8ndc`. They **conflict** because they edit the same line.
   - **Recommend `charming-albattani-hv8ndc`.** It reuses the in-scope `dayAgo` and also fixes the sync data-loss race.
2. **P1, a new data-loss bug was found.** `syncToServer()` overwrote the store with stale state after `await`, so Quantum Intent signals recorded during a sync were lost.
   - This is fixed **only** in `charming-albattani-hv8ndc`.
   - It is live on master and affects Memory and Portrait inputs.
3. **P1, CI is broken: 8 runs in a row.** Today's 02:17 UTC scheduled run of "Weekly Rebuild & Self-Assembly Sync" failed at the *Install doctl* step, the same `DIGITALOCEAN_ACCESS_TOKEN` problem.
   - **Action:** rotate the secret, then re-run with `workflow_dispatch`.
4. **P1, security (unchanged on master).** These routes in `src/server/routes/public-api.ts` still have **no auth**:

   | Route | Line |
   |---|---|
   | `/api/public/verify-admin-config` | 533 |
   | `/verify-api-keys` | 557 |
   | `/debug-memory-engine` | 594 |
   | `/test-ai-engines` | 640 |
   | `/test-anthropic-key` | 689 (a paid call) |

   BASICS still adds `GET /api/public/basics`; review it as part of the same cleanup.
5. **P1, Dashboard crash.** The `UserMetricsWidget` fix (`charming-albattani-0581gz`, 12-04) has now been **dropped from two later widget-health runs** in a row. Cherry-pick it by hand.
6. **P2, model IDs.** `inspiring-volta-ug30eo` moves the deprecated `claude-3-5-sonnet-20241022` to `claude-sonnet-4-6`.
   - That is better, but it is not the current generation. **Prefer `claude-sonnet-5-5`**, or `claude-opus-5-5` for Memory and Portrait quality.
   - `gemini-2.0-flash-exp` is an *experimental* ID that can disappear. Pin a stable ID instead.
7. ✅ **Resolved: Email migration risk.** Email v1 no longer ships a migration, so the 12-06 flag 5 is closed. The new 403 gate changes behaviour for non-member accounts; QA it with a non-member test user.
8. **Usership spec churn (getting worse).** There have been four structures in four days: Canon → Chapters → Four Seasons → **Twelve Strata**.
   - G1 (`usership.startedAt`) is still not implemented.
   - **S-2 should freeze the Twelve Strata version.** It is the most complete and the only one reconciled with the Doctrine.
9. **Doc rename.** `LOG-COMMAND-SYSTEM.md` is now `LOT-LOG-COMMAND-SYSTEM.md`. Update any wiki or manifest links to it.
10. **Merge conflicts.**
    - Shared files: `intentionEngine.ts` (widget health, dayMs, Astrology); `Logs.tsx` (Email, Log Commands, Calendar, Astrology); `System.tsx` (widget health, Calendar, Astrology); `api.ts` (Email, Log Commands, Calendar, BASICS, QI·46).
    - **Merge order:** widget health `hv8ndc` (which includes the dayMs fix) → UserMetrics `0581gz` → widget perf `xh0uyl` → Email `nl4m7h` → Log Commands `abmjkl` → Calendar `imdfwa` → Astrology `vjgn29`.
11. **Merge backlog.**
    - 14 routine branches in 24 hours, and master has not moved in 20 days.
    - PRs #93 (132 days) and #97 (44 days) are still open. Close #93 as superseded.
12. **Web sources are still blocked.** Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in the environment's network policy, so that steps 1–2 of this routine can actually run.

## 6. Recommended Next Actions (priority order)

1. Merge `charming-albattani-hv8ndc` (dayMs P0 and the sync data-loss fix), then cherry-pick `charming-albattani-0581gz` (UserMetrics). Close `brave-rubin-*`.
2. Rotate `DIGITALOCEAN_ACCESS_TOKEN` and re-run the weekly rebuild.
3. Guard or remove the five diagnostic `/api/public/*` routes.
4. Ship Email v1 (`determined-turing-nl4m7h`), which now has no migration. Test the 403 gate with a non-member account.
5. Merge the model-ID update, but bump it to `claude-sonnet-5-5` first.
6. Freeze the Usership spec as "The Twelve Strata", then implement `usership.startedAt`.
7. Then merge Log Commands v1 and Calendar v2, and close PR #93.

---
*Generated by the LOT daily brand-review routine.*
