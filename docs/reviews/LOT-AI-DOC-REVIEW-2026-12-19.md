# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-19 · **Run:** scheduled routine "LOT® AI documentation review"
**Branch:** `claude/practical-galileo-nd6y95` · **Base:** `origin/master` @ `9f2b88c` (unchanged since 2026-11-17, now 32 days)
**Window covered:** every pushed branch, 2026-12-18 04:07 UTC → 2026-12-19 04:08 UTC (13 branch heads moved, not counting this routine)
**Previous reviews:** carried into this branch as `docs/reviews/LOT-AI-DOC-REVIEW-2026-12-17.md` and `-2026-12-18.md`. This review series now has one cumulative home.

*LOT® AI — Self-care, delivered.™*

---

## 0. Source coverage

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **NOT REACHED**: proxy HTTP 403, "network settings don't allow this host" |
| https://lot-systems.com/about | **NOT REACHED**: same reason |
| https://brand.lot-systems.com | **NOT REACHED**: same reason |
| Repository: master, all 13 branches pushed in the window, GitHub Actions history, tags | Reviewed |

This is the **fifth run in a row** blocked from the web nodes. Today the health check (`inspiring-volta-h69apz`) and self-assembly (`fervent-knuth-4rs6jm`) routines were blocked by the same rule. Self-assembly **HELD** because of it. One setting fixes all three: allow `lot-systems.com` and `*.lot-systems.com` in claude.ai/code → environment → network access.

---

## 1. Status of yesterday's critical issues

| ID | Issue | Status on master today | Fix available |
|---|---|---|---|
| **CRIT-1** | Weekly Rebuild fails at `Install doctl` (`digitalocean/action-doctl@v2`, `.github/workflows/weekly-rebuild.yml:27`). Production last redeployed **2026-09-13** | **STILL OPEN.** The last run (12-14) failed. **The next scheduled run (12-20/21) will fail too** unless the fix lands first | `claude/inspiring-volta-xze2h0` (one line: `@v2` → `@v3`) |
| **CRIT-2** | `analyzeIntentions()` throws `ReferenceError: dayMs` (`intentionEngine.ts:3332`, P147) for every user with QIE signals | **STILL OPEN** | Now on **three** branches: `charming-albattani-ksousc`, `brave-rubin-ern64k`, and today's `charming-albattani-abxfq4` (uses `dayAgo`) |

**Today's health check doesn't mention CRIT-1.** `inspiring-volta-h69apz` forked from master. It says "No prior health-check report in repo… This is the baseline", so it lost yesterday's finding *and* yesterday's fix. Today's **button-lag report** (`brave-rubin-7nznku`) has 0 mentions of `dayMs`, even though yesterday's (`8wzvfj`) ranked it the #1 lag cause. **Findings are now disappearing between runs**, not just code.

---

## 2. Root cause: re-forking continues (10 of 13)

| Routine | Today's head | Built on yesterday's head? | Effect |
|---|---|---|---|
| LOT-01 hardware | `brave-lamport-vh62z2` | ✅ on `o50qlv` | **Session 04:** first green firmware compile in CI |
| QI·46 | `cool-tesla-h1qqji` | ✅ on `vstrof` | Day 21, still HOLD |
| CUBIQ | `tender-turing-5d7scj` | ✅ on `4u4udw` | R27 |
| Widget health | `charming-albattani-abxfq4` | ❌ | Re-fixes CRIT-2 a **third** time. Also new, real fixes (§4) |
| Health check | `inspiring-volta-h69apz` | ❌ | **Lost CRIT-1** |
| Button lag | `brave-rubin-7nznku` | ❌ | Lost CRIT-2 ranking. Adds 3 new suspects |
| Astrology | `practical-curie-dn1g0k` | ❌ | Again treats July v1 as previous. **A second, different `getRokuyo` fix** (§3 FLAG E) |
| Basics | `beautiful-johnson-q0ku0y` | ❌ | **Third Month 1 build** (`39dec6` → `lvr2v1` → `q0ku0y`) |
| Calendar | `dreamy-babbage-hcg14x` | ❌ | Third calendar rebuild (`ys7qfz`, `inzb8v`, `hcg14x`) |
| Log Story engine | `youthful-ritchie-47f03e` | ❌ | **Fourth build** of Story Compression Engine v1 |
| Usership 12M spec | `elegant-mendel-uua67i` | ❌ | **Fourth write** (586 lines) |
| QIE upgrade | `upbeat-curie-hebkzh` | ❌ | **Another QIE v114** with a third meaning for P152 (§3 FLAG C) |
| Self-assembly | `fervent-knuth-4rs6jm` | ❌ | **HELD**: no live signal, wrong base. Its audit reaches the same conclusion as this review |

The remote has **2,270 branches** (up 14 since yesterday). Open PRs are still only #93 and #97. The "LOT® Mail" routine didn't push in this window. Its newest head is still yesterday's regressed `0a1v4t`, and the earlier `opdcun` is the one to merge.

*Note:* this review routine re-forks from master too. Today's branch carries the earlier reviews forward so the series stays in one place.

---

## 3. Flags affecting current projects or integrations

### FLAG A (CRITICAL): CRIT-1 and CRIT-2 are still open. See §1. The CRIT-1 deadline is the 12-20/21 cron.

### FLAG B (HIGH, NEW): Basics M1 likely ships internal COGS to the public bundle
`beautiful-johnson-q0ku0y` moved the ration table into **`src/shared/constants/ration.ts`**. That file holds per-item `estCogs` and `cogsCeilingUsd: 40`, and its header says *"estCogs MUST NOT leave the server on public surfaces."* But the public client entry (`src/client/entries/basics.tsx` → `Basics.tsx:24-27`) imports `getPublicLedger` **from that same module**. `getPublicLedger` maps over the full table, so tree-shaking can't remove `estCogs`. The literal COGS values almost certainly end up in the public `/basics` JS bundle. (The `.gitignore` `server/` trap from yesterday's FLAG B is avoided this way, but this leaks the data instead.) **Fix:** keep `estCogs` in a server-only module (needs the `!src/server/` `.gitignore` fix from `brave-lamport-gd8maa`), or generate the public ledger at build time. **Verify:** grep the built `basics.js` for `estCogs`.

### FLAG C (HIGH, WORSE): Three QIE lineages, and false "branch merged" claims
`upbeat-curie-hebkzh` ships **QIE v114 / P152 "sustained-depletion-drift" / Arch52 "Depletion Watch Operator"**. That makes **three different meanings** for P152/Arch52/v114:

| Lineage | P152 | Arch52 |
|---|---|---|
| `RgFfC` (now past v161) | Presence Momentum Arc | — |
| `upbeat-curie-eunj5d` (12-17) | convergent-peak-arc | Quantum Presence Architect |
| `upbeat-curie-hebkzh` (12-18) | sustained-depletion-drift | Depletion Watch Operator |

Its report also says the target branch `quantum-engine-widgets-RgFfC` is **"merged, absent on remote"**. **That's false:** RgFfC exists and was pushed 12-18 10:14 UTC (Badge Engine v55). The same report says "Bootstrap tag created", but **no `benchmark-*` tag exists** on the remote. Session reports shouldn't be trusted until these are corrected. **Decide on a canonical QIE lineage before running the QIE routine again.**

### FLAG D (HIGH): Badge totals are still inflated
| Ref | `id:` entries in `badges.ts` | Claimed |
|---|---|---|
| `master` | **635** | 812 → 843 |
| `RgFfC` (v55 "The Laboratory") | **1,348** | 1,494 → 1,525 |

The +31 per codex is correct (1,317 → 1,348). The base is still inflated by about **177**.

### FLAG E (MEDIUM, NEW): Two incompatible `getRokuyo` fixes
- `practical-curie-4fbfgo` (12-18): replaces the flat 6-day cycle with **true lunisolar rokuyo** (Meeus new moons).
- `practical-curie-dn1g0k` (12-19): keeps the flat cycle and only moves the rollover from **UTC to local midnight**. It also adds a profile `timeZone` field, which touches `user.ts` and `types/index.ts`, the same files `abxfq4` edits for `joinedAt`.

These conflict, and only `4fbfgo` is astronomically correct. Merge `hbbjsr` (v3/v4), then `4fbfgo`, then cherry-pick only the local-midnight and profile-tz parts of `dn1g0k`.

### FLAG F (MEDIUM): Duplicate session-report IDs, again
`LOT-SR-20261218-01` is used three times: `youthful-ritchie-47f03e` (`docs/`), `cool-tesla-h1qqji` and `upbeat-curie-hebkzh` (both `docs/benchmark/`). **The last two collide on the same path.** Use per-routine suffixes like `-CALENDAR-01` (which `dreamy-babbage` already does).

### FLAG G (MEDIUM): 58 dependency vulnerabilities (from today's health check)
3 critical (vite, cross-spawn, shell-quote: dev/build only) and 35 high. Runtime highs: **fastify plugins, axios 0.27, zod <4.6.6**. Also: `@anthropic-ai/sdk` is pinned at **0.32.1** (latest 1.22). That matters for any LOT® AI integration that calls Claude: plan the SDK upgrade and the model ID bump to the Claude 5 family together.

### FLAG H (LOW): Subscription milestone in 12 days
Target: 100 active annualized users by 2026-12-31. Nothing new is deployed (CRIT-1). The price canon is still split: `ration.ts` uses **$100/mo** with a **$40** COGS ceiling, `About.tsx` uses $99/$399.

---

## 4. What's new in the LOT® AI ecosystem (last 24 h)

| Area | Change | Branch | State |
|---|---|---|---|
| **LOT-01 Session 04** | **First green firmware compile in CI** (pinned libs, Sharp lib_deps fix, EXT1 ANY_LOW, `-Wall`). Rev A netlist + ERC. **TPS62840 3V3 power fix**. Host checks use yarn | `brave-lamport-vh62z2` | CI ✅ (2 green runs after 1 red) |
| **Widget health 12-19** | CRIT-2 fix; **`UserMetricsWidget` crash** (`classifyPhysiologicalCohort()` called with no args took down the whole Dashboard boundary); MonthlyPulse `joinedAt`; CARE `selfCare` typo; **SystemProgressWidget lazy-split, −184 KB first-load JS**; shared `useLogContext` cache across 15 widgets; `micro_game` source type | `charming-albattani-abxfq4` | Build green, client tsc 104 → 95, server 0 |
| **Button lag 12-18** | New suspects: (A) Logs re-renders up to 500 entries on mouse idle/move; (B) `syncToServer()` writes back a pre-`await` snapshot, so in-flight signals are **lost**; (C) the `% 5` / `% 10` gates are always true at the 1000-signal cap | `brave-rubin-7nznku` | Docs only. (B) is a data-loss bug |
| **Health check baseline** | 58 vulns; stale majors (React 19, TS 7, zod 4, Anthropic SDK 1.x); a11y gap (only 2 files use `aria-`/`alt`); self-host fonts instead of `rsms.me` | `inspiring-volta-h69apz` | Docs |
| **Calendar** | T-minus clock, Log-sourced lifecycle, `T-15` IMMEDIATE/PRIORITY alerts, tests | `dreamy-babbage-hcg14x` | Third rebuild |
| **Astrology v2** | Profile-timeZone reading, Logs resonance, rokuyo local-midnight | `practical-curie-dn1g0k` | Conflicts (FLAG E) |
| **Basics M1 OPEN TAB** | `LOT-FM-001` 23-item ration register, public `/basics`, `ration-check.ts` envelope gate, desktop/phone screenshots | `beautiful-johnson-q0ku0y` | COGS leak risk (FLAG B) |
| **Log `/system` + `/story`** | Command registry, Story Compression Engine v1, `LOT-LOG-COMMAND-SYSTEM.md` | `youthful-ritchie-47f03e` | Fourth build. Pick one |
| **Usership 12M** | Seals + Memory compression ladder | `elegant-mendel-uua67i` | Spec, fourth write |
| **QIE v114 (again)** | P152 depletion drift, `DRIFT:` log handler | `upbeat-curie-hebkzh` | FLAG C |
| **Badge Engine v55: The Laboratory** | +31 badges, wires v39–v45 engines, build fixes | `RgFfC` | FLAG D |
| **CUBIQ R27** | F220–F224: the walk tail is a position-estimate error; ToF σ 5 → 2.5 mm removes most failures; `fixedAimSideForTof()`, D134; Use Case 27 "The Listening Desk" | `tender-turing-5d7scj` | Docs |
| **QI·46** day 21 | 0/70 voice replies, HOLD, smoke 116/116 | `cool-tesla-h1qqji` | Hold |
| **Self-assembly** | HELD. Proposes a Phase 0 gate: no widget signal + wrong base → audit only | `fervent-knuth-4rs6jm` | Recommend adopting it |

**Design System / COSMO® Style:** `docs/technical/LOT-STYLE-GUIDE.md` is unchanged on every branch. New vocabulary to add to the guide:
- The **Basics mono-bold ledger** now ships a font stack (`LiberationMono-Bold` → `ui-monospace`). It's the second build to do so, so codify it.
- **Calendar alert precedence** (`IMMEDIATE` / `PRIORITY`, `T-15`) extends yesterday's CAL//ALERT tier.
- The health check's a11y and `theme-color` dark variant findings belong in the style guide's accessibility section.

**LOT® AI programming language / LOT® Robot Persons™:** neither term appears in any branch, in today's window or before. If they're defined anywhere, it's on the web nodes this run can't reach.

---

## 5. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

| Step | As of 12-18 | **What moved on 12-19** |
|---|---|---|
| **Coffee** | "Coffee time!" test note to a paired LOT-01 | LOT-01 **firmware compiles green in CI**, and the 3V3 rail is fixed. The device that pours the first notification can now be built from source |
| **Widget** | Rokuyo corrected, QIE crash fixed on a branch | **UserMetrics crash** found and fixed. Widgets load **184 KB lighter** |
| **Subscription** | Basics OPEN TAB public | Ration register formalized as `LOT-FM-001 REV A` with an envelope gate, but the COGS may be exposed (FLAG B) |
| **Design System** | Mono-bold ledger tokens, QR card | Alert precedence tiers |
| **Style** | Rev A pin map | Rev A **netlist + ERC**: the physical style is now electrically checked |
| **Community** | Mail v1 (a regression) | Nothing new. Self-assembly asks to *"open the Log. Say it in your own words."* |

**Solution (refined):** yesterday's "compression ladder" still holds. A *coffee* moment becomes a Log line on a *widget*. Lines become Chapters in a *subscription*. The *design system* is the rules and *style* is the feel. The *community* is shared records. **LOT® Robot Persons™** are the top rung: one person's Year Portrait in a body. Today the self-assembly routine named the missing piece. **The ladder only climbs when it's fed the person's own words.** Every rung above Coffee is growing from engineering logs rather than user Log entries ("No live journal entries available"). So the puzzle's answer is also its instruction: the flow starts with a real person's coffee and a real Log line, not with a new badge codex. Order of operations: **CI (CRIT-1) → crash (CRIT-2) → one head per routine → the live network allowance, so routines can read the Log.**

---

## 6. Recommended next actions (priority order)

1. **Before the 12-20/21 cron:** land the doctl v3 fix (`inspiring-volta-xze2h0`) and dispatch "Weekly Rebuild" manually.
2. **Land a CRIT-2 fix.** `charming-albattani-abxfq4` is the most complete: it also fixes the UserMetrics crash and the −184 KB split.
3. **Gate Basics before merging:** move `estCogs` out of `src/shared/` and add `!src/server/` to `.gitignore` (FLAG B).
4. **Freeze QIE and badge routines** until a canonical lineage is chosen. Correct `hebkzh`'s "RgFfC merged/absent" and "bootstrap tag" claims.
5. **Merge one head per routine:** LOT-01 `vh62z2`, Mail `opdcun`, Basics (pick one of `39dec6`/`q0ku0y` after FLAG B), Calendar (pick one of 3), Story (pick one of 4), Astrology `hbbjsr` + `4fbfgo` + parts of `dn1g0k`.
6. **Give routines persistent branches** and per-routine SR IDs, and adopt self-assembly's Phase 0 gate. Then prune about 2,000 stale `claude/*` heads.
7. **Allow `lot-systems.com` and its subdomains** in the network settings. This unblocks this review, the health check and self-assembly.
8. Plan the dependency upgrade (FLAG G), starting with `@anthropic-ai/sdk` and the fastify/axios/zod runtime highs.

---
*Generated by the scheduled documentation review · LOT Systems Corporation*
