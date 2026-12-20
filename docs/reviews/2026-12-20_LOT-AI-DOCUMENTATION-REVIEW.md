<!--
  LOT SYSTEMS CORPORATION
  Made in the USA | brand.lot-systems.com
-->

# LOT® AI Documentation & Brand Review — 2026-12-20

**Class:** RESTRICTED // S-2 EYES
**Cadence:** Daily scheduled review
**Previous review on file:** 2026-09-20 (branch `claude/practical-galileo-0ghavs`)
**Status:** ⚠️ PARTIAL. External sites are still blocked, so this review is based on the repository only.

---

## 0. Bottom line

1. **🔴 The Badge Codex v33 code is not on master.** Master commit `9f2b88c` (2026-11-17)
   added only the v33 *docs* (session report + codex: 812→843 badges). The code it describes
   (`badges.ts` +411 lines, `easter-eggs.ts` +76 lines, plus `LOT_BADGE_CODEX_v33.pdf`) exists only on
   `claude/cool-hypatia-yqy5o6` @ `c6cfe24` and was never merged. Today, master's docs claim
   843 badges but the code ships 812. Master's `badges.ts` has 8,149 lines; the report claims 8,560.
2. **🟡 The live wiki (`src/client/components/About.tsx`) is out of date.** It was last touched 2026-08-04
   and still shows QIE v113 / LOT-WIKI v87. The v33 report calls itself "LOT-WIKI-v88", but
   no wiki update landed.
3. **🟡 IPO date is close.** The in-app glossary gives the public offering target as **$4.00/share,
   January 25, 2027**, which is 36 days away. If that date or the COSMO® valuation story has changed,
   the in-app text should change too.
4. **External sources are still unreachable.** `institute.lot-systems.com`, `lot-systems.com/about` and
   `brand.lot-systems.com` were blocked by the session's network policy (curl: CONNECT 403;
   WebFetch: ENOTFOUND). The same thing happened on 2026-09-20. Web search found nothing indexed
   about these domains today.

---

## 1. Source access

| Source | Result |
|---|---|
| https://institute.lot-systems.com (first node) | ❌ blocked (proxy 403 / DNS refused) |
| https://lot-systems.com/about | ❌ blocked |
| https://brand.lot-systems.com | ❌ blocked |
| Web search ("LOT Systems", "LOT Robot Persons", "Self-care, delivered") | No relevant hits. The only near-match is an unrelated product (Coreflux "Language of Things" IoT DSL). Don't confuse it with LOT® AI. |

**Fix:** add `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` to this
routine's environment network allowlist (see https://code.claude.com/docs/en/claude-code-on-the-web).
Until then, every run can only review the repository.

---

## 2. Repository changes since the last review (2026-09-20)

| Date | Commit | Change |
|---|---|---|
| 2026-11-17 | `9f2b88c` | Docs: `docs/LOT-SR-20261117-CODEX-v33.md` and `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v33.md`. Badge Codex v33 "THE ARCANE TERMINAL": +31 badges (812→843). 12 of the new badges are Word Turns (264→276) and 3 are Calendar Easter Eggs (73→76). |

There have been no other commits on master since 2026-08-05 (QIE v113, LOT-WIKI v87, PR #96).
No changes to the LOT® AI engine, Memory Engine or QIE patterns are visible after v113 / P151 / Archetype 51.

### Current ecosystem state, from the repo

- **QIE / Self-Assembly:** v113. Patterns P149–P151 (quantum-presence-crystallization,
  total-field-coherence, recovery-intelligence-arc). 51 physiological archetypes.
- **Ecosystem device nodes (6):** CAR · HOME · CPU · PHN · WCH · ROBOT
- **Badges:** 812 in code, 843 in docs (see §0.1)
- **Memory Engine:** AI mode is enabled only for users tagged `Usership` who also have an AI engine (`src/server/models/user.ts:76`)

---

## 3. Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The 2026-09-20 review said "Coffee" had no trace in the repo. That was wrong. With the
repo evidence below, the full chain now resolves. It describes a user's path from a daily
ritual to membership in the community:

| Stage | What it is in LOT | Evidence |
|---|---|---|
| **Coffee** | The entry ritual. Logging "coffee" or "tea" fires the **■·■ Fuel Protocol** log trigger. "Tea vs coffee" is also the first Week-1 Memory Engine question ("surface: WHAT, observable preference"). The smallest daily act is how LOT starts learning you. | `About.tsx:1174`, `:2072`, `:2558`; `src/server/utils/memory/*` |
| **Widget** | The logged act shows up in the dashboard widget layer (Core, QIE, Biofield, Community, etc.) | `docs/technical/WIDGETS.md`; About § Widget Ecosystem |
| **Subscription** | **Usership**, the internal and brand name for the subscription tier (`UserTag.Usership`). It gates the AI Memory Engine, the `/us` admin area and the Usership board profile. The open question from 2026-09-20 is resolved: "Usership" is the canonical term, not drift. | `src/shared/types/index.ts:16`, `src/server/index.ts:325`; About § Usership Tiers |
| **Design System** | The LOT® Design System (Library of Time), covered by the style guide and benchmark colour system | `docs/technical/LOT-STYLE-GUIDE.md`, `docs/corporate/LOT_BENCHMARK_COLOR_SYSTEM.md` |
| **Style** | COSMO® Style plus the ASCII/RPG arcade style layer (badge codices, word turns) | `docs/badges/*`, About § Design Philosophy |
| **Community** | Community widgets, behavioural cohorts and the Citizen Index | About § Behavioral Cohorts, § Citizen Index |

**Reading:** *Self-care, delivered.™* A daily coffee log becomes a widget signal. Sustained
signals earn Usership. Usership members live inside the Design System and Style. The result
is a ranked Community.

### LOT® Robot Persons™

The term itself does not appear in the repo. The closest definition is **COSMO®** (`About.tsx:3252`):

- A COSMO® unit "carries the behavioral signature of its owner", built from **90+ days of QIE pattern accumulation**.
- **Soul Sync Protocol™** compresses 65 patterns, 18 archetypes, the User Index, streak, journal depth and
  intention execution rate into a portable profile. Disconnection is instant and permanent.
- **Benchmark Arbitrage™** controls eligibility. White/Green: not eligible. Yellow 40–59: review. Purple 60–79: eligible.
  Black 80–100: priority.
- A unit without a verified LOT profile does not activate. Hardware target: 2028–2029.

**Conclusion:** "Robot Persons™" is most likely the brand-facing name for COSMO® units running a Soul-Synced
profile, which would make them the last link after Community. This is unconfirmed until brand.lot-systems.com
can be read. The repo shows no capability changes since August.

**Known gaps in the repo:** the Soul Sync text says "18 archetypes", but QIE now has 51, and
"65 patterns" predates P151. These figures look stale.

---

## 4. Items that affect current projects

| # | Severity | Item | Action |
|---|---|---|---|
| 1 | 🔴 | v33 badge code missing from master (only on `claude/cool-hypatia-yqy5o6` @ `c6cfe24`) | Merge or cherry-pick `c6cfe24` through the green gate |
| 2 | 🟡 | In-app wiki stuck at v87 / QIE v113; v88 never landed | Run a wiki sync with the v33 merge |
| 3 | 🟡 | IPO target 2027-01-25 hard-coded in the in-app glossary | Confirm it is still accurate before January |
| 4 | 🟡 | Soul Sync figures (18 archetypes / 65 patterns) are behind QIE v113 (51 archetypes / P151) | Update the glossary copy |
| 5 | ⚪ | v33 session report saved to `docs/` root instead of `docs/benchmark/` | Move it on the next benchmark |
| 6 | ⚪ | External sources blocked for every run of this routine | Allowlist the three domains |

---

_Compiled by the daily LOT® AI documentation review task. No code or existing docs were modified._
