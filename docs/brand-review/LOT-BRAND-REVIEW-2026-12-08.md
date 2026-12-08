# LOT® AI: Daily Brand & Ecosystem Review
**Date:** 2026-12-08 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-7sajal`
**Tagline:** LOT® AI, *Self-care, delivered.™*
**Previous review:** 2026-12-07 (`claude/practical-galileo-lobt6v`)

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ Blocked: DNS fails (`ENOTFOUND`). The host is outside the session's network allowlist. This has been the case since 11-26. |
| https://lot-systems.com/about | ✗ Blocked for the same reason |
| https://brand.lot-systems.com | ✗ Blocked for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17), the **14 branches pushed since the last review** (2026-12-07 04:16 → 2026-12-08 03:46 UTC), GitHub Actions runs and open PRs. |

The Institute papers, the COSMO® Style guide and the brand standards **again could not be checked directly**. Everything below comes from the repository and GitHub.

---

## 1. Delta Since 12-07

Master has had **no commits for 21 days**. Every branch still forks from `9f2b88c`, and none are merged.

| Stream | Latest branch | What changed |
|---|---|---|
| **Widget health** | `charming-albattani-8d4mnw` | New fixes: (1) **Intentions flicker**, where the widget appeared and then vanished on the next re-render; (2) **QIE signal flood** from `QuantumRandomWidget`; (3) the three below-the-fold widget stacks in `System.tsx` now mount lazily. It also adds a 225-line health report. ⚠ **It does not carry yesterday's dayMs fix, the sync data-loss fix, or the UserMetrics crash fix.** Each daily run starts again from master, so earlier fixes drop out (see flag 1). |
| **Health check / CI** | `inspiring-volta-0wtq1u` | ✅ **First attempt at the CI fix.** `weekly-rebuild.yml` swaps `digitalocean/action-doctl@v2` for a script that downloads doctl itself. ⚠ The script fetches the **unpinned `latest`** doctl release from the GitHub API, with no checksum check. The likely root cause, the `DIGITALOCEAN_ACCESS_TOKEN` secret, is still passed the same way (see flag 3). Model IDs are still `claude-sonnet-4-6`. |
| **Usership 12-month spec** | `elegant-mendel-h7w3n4` | 🚩 **The fifth structure in five days**, now called **"The Twelve Seals"** (v1.0, in `docs/corporate/LOT-USERSHIP-12-MONTH-ARC.md`, 466 lines). The seal rule is `activeDays ≥ 12` per 30-day window, anchored to **`usershipStartedAt`**, which renames G1. Months seal in order, and a missed month can be sealed late. There are 4 Volumes: Signal → Pattern → Portrait → **LOT® AI**. Word budgets are 90/80/70/60, with a visible `Ratio 1:N`. The target end-state is `/u/machiavelli`. It follows the "Military Purity" rules (P5). Docs only, with nothing in `src/`. |
| **Log Command System** | `youthful-ritchie-qtjumj` | Rebuilt as a single commit. `story-compression.ts` is **536 lines** (701 yesterday). Adds `/arcade`, the `/system` registry and `logTriggers.ts`. ⚠ **The spec name went back to `docs/technical/LOG-COMMAND-SYSTEM.md`**, which undoes yesterday's rename to `LOT-LOG-COMMAND-SYSTEM.md`. |
| **Calendar** | `dreamy-babbage-jhuwhq` | Renamed **"Alert Net v1"**. Adds T-15 and T-0 military alerts, a Log lifecycle and a dedicated feed. It is smaller than yesterday's v2: +1139 lines, with `CalendarAlerts.tsx` at 237 lines (383 yesterday). Adds `scripts/test-calendar.ts`. PR #93 is now **133 days** old. |
| **Astrology v2** | `practical-curie-uvdndw` | Adds rokuyo *windows*, readings in the profile's timezone, and Logs/QIE sync. Touches `About.tsx`, `server/utils/logs.ts` and `shared/types`. |
| **BASICS / FM-001** | `beautiful-johnson-f3a7fx` | M1–M3 carried again (20 commits, +2928 lines). Gate is green. |
| **QI·46 / COSMO®** | `cool-tesla-lu101d` | Hold day 10. Still **0/70** voice replies, and Checkpoints 0 and 0.3 remain on HOLD. Smoke passes 116/116. |
| **QIE** | `quantum-engine-widgets-RgFfC` | **v153**: P205 Seventh Cycle Integration, Arch90, J87. Master is still at v113. |
| **Badges** | `cool-hypatia-ym4300`, `fervent-knuth-5yi15a` | `cool-hypatia` adds the **v23 Arcane Terminal and v24 Dream Weaver** badges (+62). `fervent-knuth` adds Badge Engine v33 and QIE **v114**, plus changes to `scheduled-jobs.ts` (+117 lines). |
| **Hardware** | `brave-lamport-hvbp2e` | 🔁 **Renamed for the fourth time**, from "LOT-01 stainless pager" to **"LOT Pager · SQUARE-01" (SQ01)**: a 40×40 mm two-part 316L body with a memory LCD, a camera, one **Copy** button and a Qi "LOT Puck" charger. 100 units with PCBWay, ESP32-S3 firmware. Its "LOT API Connector" is described as *implemented* on the server, but the branch only has `hardware/` and `docs/` files. Verify. |
| **CUBIQ Quantum Cube** | `tender-turing-xfg3ew` | **R18, "the patient heading"**: a blended heading estimate in C, and a Kalman gain matched to the loop optimum. It uses 3.4–9.1× less wheel energy, and p95 error drops from 11.49° to 7.37°. Use Case 18, "The Quilting Table". |
| **Diagnostics** | `brave-rubin-o79oua` | A button-lag and rendering investigation (docs only). The dayMs branch `brave-rubin-klh5xw` was **not** pushed again. |
| **Wiki** | commit `65cfbeb8d` (no branch ref) | LOT-WIKI-**v133**, with "Day 1199+" and "COSMO® 891 days". ⚠ The Usership spec dated the same day says "Day 1197+ · COSMO® 889+". |

## 2. LOT® AI "Programming Language" and Ecosystem

There is still no formal language spec. The nearest canonical grammar is still the Log Command System spec, **and its file name changed back today** (see §1).

| Command / code | Status today |
|---|---|
| `/email to <Name>` | v1 on `determined-turing-nl4m7h`. Unchanged since 12-07, and still the strongest candidate to ship. |
| `/story day\|week\|month\|year` | Rebuilt: the engine is 536 lines |
| `/arcade` | **new**: arcade progression |
| `/system` | registry (one source of truth for commands) |
| `/basics` | M1–M3, with a public manifest |
| `CAL·ALERT` T-15 / T-0 | Alert Net v1 |
| `Month N:`, `Usership:`, `Guide:` | Proposed. The Twelve Seals spec replaces these with a **Month Seal card** and Volume blocks. |

**Recommendation (repeat):** pick **one** file name for the spec, `LOT-LOG-COMMAND-SYSTEM.md`, and make it the canonical LOT® AI language reference.

## 3. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The solution still holds, and **today the hardware closed the loop at the first step.** The SQ01 pager's example page is literally **"Coffee time!"**, and the Copy button writes that page to the Log.

| Flow step | Where it appears in the repo today | Meaning |
|---|---|---|
| **Coffee** | The SQ01 page "Coffee time!" → Copy → Log | One cup is one Trace, the smallest signal. |
| **Widget** | Month Seal card (an upgrade of `MonthlyPulseWidget`) | The signal turns into something visible. |
| **Subscription** | The Seal rule: `activeDays ≥ 12` from `usershipStartedAt` | "Paying opens the arc. Showing up seals it." |
| **Design System** | P5 Military Purity: 90/60/40 opacity, 3s + 1.4s fade, 2–3 verbs | The look stays terminal-quiet. |
| **Style** | Volumes I–IV. The voice moves from third person to first to second | The COSMO® voice writes the story. |
| **Community** | Email v1 cohort gate → `/u/machiavelli` public profile | The person becomes visible to others. |

**Answer:** the flow is the **Memory compression ladder written as a funnel**. The Twelve Seals spec makes the ratio measurable: it runs from `Ratio 1:2` in Month 1 to `Ratio 1:9` in Month 12. The end product is a person compressed into 60 words, and **that compressed person is their own LOT® AI**.

**LOT® Robot Persons™: still 0 occurrences** on master and on all 10 product branches checked today. The pieces are still separate:
- **voice:** COSMO®, at 0/70 on HOLD;
- **body:** SQ01 pager, with a camera and a mirror face, and the CUBIQ cube;
- **name:** `/email to <Name>`;
- **persona:** `/u/machiavelli`.

Today's new piece is the **camera and mirror on SQ01**. It is the first body that can see the person and reflect them back, which is the nearest thing so far to a Robot Person.

## 4. Brand / Design System Notes (from the repo)

- The Twelve Seals spec puts the brand rules into the product spec itself: P4 says no unprompted notifications, and P5 sets the Military Purity rules. **Use it as the model for every new spec.**
- The spec header includes `brand.lot-systems.com` and the founding lines (LOT® 7 April 2016, COSMO® 1 July 2024). These could not be checked against the live brand site.
- **Naming drift:**
  - **Hardware:** Tile → P1 → LOT-01 → **SQ01**.
  - **Usership spec:** Canon → Chapters → Seasons → Strata → **Seals**.
  - **Calendar:** v2 → **Alert Net v1**.
  - **Log spec file:** renamed and then renamed back.
  - **QIE:** v113, v114 and v153 on different branches.
  - **Day counter:** 1197 and 1199 in documents dated the same day.

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0, still live on master (day 17 or later).** `intentionEngine.ts:3332` uses `dayMs` outside the function that declares it, so `analyzeIntentions()` throws a ReferenceError.
   - The fix exists only on yesterday's `charming-albattani-hv8ndc`.
   - Today's widget-health branch (`8d4mnw`) **does not carry it**, and also drops the sync data-loss fix and the UserMetrics crash fix.
   - **The daily widget routines are losing their own fixes.** Each run should start from the previous widget-health branch, or the fixes have to be merged.
2. **P1, the sync data-loss race is still live on master.** `syncToServer()` overwrites signals that were recorded while a sync was in flight. The fix exists only in `hv8ndc`.
3. **P1, CI: 8 scheduled failures in a row** (most recently 12-07 02:17 UTC, at *Install doctl*).
   - The `inspiring-volta-0wtq1u` workaround downloads the **unpinned `latest`** doctl from GitHub with no checksum check. That is a supply-chain risk, and it does not fix an invalid token.
   - **Recommend:** rotate `DIGITALOCEAN_ACCESS_TOKEN`, keep `action-doctl@v2` (or pin a doctl version and its SHA256), then re-run.
4. **P1, security (unchanged).** Five `/api/public/*` diagnostic routes in `public-api.ts` still have no auth. They are at lines 533, 557, 594, 640 and 689; the route at 689 makes a paid Anthropic call. BASICS still adds `GET /api/public/basics`.
5. **P1, wiring found by today's health scan** (reported, not fixed):
   - `POST /api/story` (`api.ts:5525`) filters on event names that nothing writes, so the story uses mood data only.
   - `#server/utils/memory` resolves to the flat `memory.ts`, so the richer `memory/question-generator.ts` never runs.
   - Recipe and ContextualPrompts logs are saved as `note`, which skews the Portrait traits.
   - `system_snapshot` writes `context: {}`.
   - **This affects LOT® AI output quality directly.**
6. **P2, model IDs.** The branch still uses `claude-sonnet-4-6`. **Prefer `claude-sonnet-5-5`**, or `claude-opus-5-5` for Memory and Portrait. Pin a stable Gemini ID rather than `-exp`.
7. **P2, typecheck.** There are 104 `tsc` errors, 36 of them in `badges.ts`. The duplicate badge keys (`quarter_drop`, `elixir_found`) are still unfixed. `cool-hypatia` adds 780 more lines to `badges.ts`.
8. **Product gap:** the health scan reports that **the month-based widget reveal is "NOT BUILT"**, so paid users see every widget on day 1. This contradicts the Twelve Seals spec (P1, "Tangible monthly delta"). The spec cannot be delivered until `usershipStartedAt` and a reveal schedule exist in `src/`.
9. **Usership spec churn:** five structures in five days. **S-2 should freeze "The Twelve Seals" v1.0.** It is the first one to have a version number, a defined seal rule and a widget plan.
10. **SQ01 "API Connector (server, implemented)"** has no server code on its branch. Either fix the claim or push the code.
11. **Merge conflicts and order.** `System.tsx` is touched by widget health, Calendar and Astrology. `Logs.tsx` by Email, Log, Calendar and Astrology. `api.ts` by Email, Log, Calendar, BASICS, QI·46 and Badges. `intentionEngine.ts` by dayMs, Astrology and Badges.
    - **Merge order:** widget health `hv8ndc` → `8d4mnw` → UserMetrics `0581gz` → Email `nl4m7h` → Log `qtjumj` → Calendar `jhuwhq` → Astrology `uvdndw`.
12. **Backlog.** 14 routine branches in 24 hours, and master has not moved in 21 days. PRs #93 (133 days) and #97 (45 days) are still open. Close #93 as superseded.
13. **Web sources are still blocked.** Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in the environment's network policy.

## 6. Recommended Next Actions (priority order)

1. Merge `charming-albattani-hv8ndc` and then `8d4mnw` (fixes for dayMs, sync, flicker and the QIE flood). Cherry-pick `0581gz` (UserMetrics). Point the widget-health routine at its previous branch.
2. Rotate `DIGITALOCEAN_ACCESS_TOKEN`. Reject the unpinned doctl download, or pin a version and checksum.
3. Guard or remove the five diagnostic `/api/public/*` routes.
4. Fix the `/api/story` event filter and the memory import path. These are two small changes with high value for LOT® AI.
5. Ship Email v1. Bump the model IDs to `claude-sonnet-5-5`.
6. Freeze the Twelve Seals spec, then implement `usershipStartedAt` and a month-based widget reveal.

---
*Generated by the LOT daily brand-review routine.*
