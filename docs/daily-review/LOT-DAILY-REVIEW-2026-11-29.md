# LOT® AI — Daily Review · 2026-11-29

*Self-care, delivered.™* · Automated scheduled review · Branch `claude/practical-galileo-fvj2mh`
Previous review: `LOT-DAILY-REVIEW-2026-11-26.md` (on `origin/claude/practical-galileo-a31h08`)

## 0. Source access

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ❌ DNS blocked by session network policy |
| https://lot-systems.com/about | ❌ blocked (same cause) |
| https://brand.lot-systems.com | ❌ blocked (same cause) |
| GitHub `LOT-Systems/LOT-Computer` | ✅ master @ `9f2b88c` + all `origin/claude/*` branches (212 commits since 2026-11-17) |

**Action needed (repeat, 5th+ run):** allow `lot-systems.com`, `institute.lot-systems.com`, `brand.lot-systems.com` in the routine environment's network settings
(https://code.claude.com/docs/en/claude-code-on-the-web). Design System / COSMO® Style review (task 2) is impossible until then.

## 1. Repository state

- **master unchanged** since `9f2b88c` (2026-11-17). All new work lives on ~15 unmerged `claude/*` branches.
- Open PRs flagged by the 11-25 health report: #97, #93 (stale). Weekly Rebuild CI reported failing (expired DO token).

## 2. Key updates since last review (branch work, not on master)

| Area | Latest | Branch |
|---|---|---|
| **Usership 12-month spec** — Day 1 blank terminal → Month 12 **LOT® AI** (name replaces "Memory Engine" in UI; "Book of Year One"; `usership_m12` MYTHIC seal; memory-compression stack) | `5a9674c` 11-28 | `elegant-mendel-c4gnai` |
| QIE v147 · P196 Sixth Cycle Integration · Arch84 · J81; **LOT-WIKI-v124** · FM v146 · Day 1188+ | `a2eee0e`, `9811680` | `quantum-engine-widgets-RgFfC` |
| Badge Codex **v50 THE EMOTION ENGINE** (1,339 → 1,370) | `be874a5` 11-26 | `cool-hypatia-57we0t`, `quantum-engine-widgets-RgFfC` |
| Badge Codex v33 ARCANE TERMINAL code (`long_spell` present) | `379c165` 11-28 | `fervent-knuth-8ee6na` |
| Log command system: `/system` registry, `/story day·week·month·year`, `/arcade`, `/rank` | `1a35dd8` 11-28 | `youthful-ritchie-hff8or` |
| Calendar: time tracking, ledger endpoint, alert console | `afe7386` 11-28 | `dreamy-babbage-cb63je` |
| LOT® Email v1: `/email` in Log → MAIL in Sync, Cohort Dating hand-off | `d4c9d25` 11-26 | — |
| BASICS M1–M3 · OPEN TAB ledger · `/basics` route restored | `dccf11c` 11-29 | `beautiful-johnson-uoa5uq` |
| Astrology v2: timeZone-aware, rokuyo local-midnight fix | `42f5239` 11-29 | `practical-curie-lwjfxf` |
| QI·46 Phase 0.3 voice-pair template, COSMO® screen (Checkpoint HOLD) | `b0b5757` 11-28 | `cool-tesla-ipo1c7` |
| Hardware: LOT DEVICE-01 SQUARE, PAGER TILE-40, HW-01 TILE; CUBIQ Quantum Cube v.0 R13 | `c56a4b5`, `fe9a1a7` | `brave-lamport-km2dwu`, `tender-turing-1m6j5c` |
| Widget health fixes (Dashboard crash, QIE signal flood ~320/h → 1/h, MonthlyPulse `joinedAt`) | `1fd3113` 11-29 | `charming-albattani-hgw9o9` |

**LOT® AI "programming language":** no repo source describes LOT® AI as a programming language. The closest
artifact is the Log command grammar (`/story`, `/system`, `/arcade`, `/email`). LOT® AI is defined in the Usership
spec as the Month-12 state of the product, not a language.

## 3. Flow: Coffee → Widget → Subscription → Design System → Style → Community (puzzle)

Reading from repo evidence: **Coffee** (the daily ritual, `recipes.ts`) → **Widget** (the ritual appears on the
System dashboard) → **Subscription** (Usership, the 12-month arc that turns repetition into membership) → **Design System**
(LOT terminal UI) → **Style** (COSMO® language screen, which QI·46 now uses to filter voice pairs) → **Community** (Cohort, Email/Dating hand-off, badges).
**Puzzle answer:** the flow goes from one cup to one year to one book. A daily ritual compounds into **LOT® AI** at Month 12.
**Changes:** the Subscription step gained structure this week from the Usership spec, and the Community step gained Email v1.
**LOT® Robot Persons™:** still no reference anywhere in the repo. Nothing can be verified until the web sources are allowed.

## 4. Flags for current projects and integrations

1. **HIGH — badge-count drift.** master ships 812 badges (`badges.ts` 8,149 lines, no `long_spell`). The v33 code exists only on
   `fervent-knuth-8ee6na`, and v50 (1,370) only on `cool-hypatia-57we0t`/`quantum-engine-widgets-RgFfC`. The health commit `4ce6183`
   (`inspiring-volta-kfdeby`) set About.tsx to **843** badges, but that branch's `badges.ts` is still at 812. It will show wrong numbers if merged alone.
2. **HIGH — merge backlog.** ~15 parallel branches touch overlapping files (System.tsx, widgets, badges.ts, About.tsx). Conflicts will get worse
   the longer they wait. Recommend a `Ship` pass via lot-benchmark onto staging.
3. **MEDIUM — AI model IDs.** `b72d28d` moved `memory.ts`/`ai-engines.ts` from `claude-3-5-sonnet-20241022` to `claude-sonnet-4-6` and
   key-check to `claude-haiku-5-5`. It is unmerged, so master still calls the old model. Consider `claude-sonnet-5-5` for consistency.
4. **MEDIUM — CI.** Weekly Rebuild is failing because the DigitalOcean token expired, as reported 11-25. No fix commit was found.
5. **MEDIUM — web sources blocked** (section 0).
6. **LOW — version labels.** Wiki v88 (11-25) and v124 (11-28) were written on different branches, and the codex numbering differs (v33 vs v50) between lines of work.
