# LOT® AI: Daily Brand & Ecosystem Review
**Date:** 2026-12-04 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-resvf5`
**Tagline:** LOT® AI, *Self-care, delivered.™*
**Previous review:** 2026-12-03 (`claude/practical-galileo-68vc6e`)

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ Blocked: DNS fails (`ENOTFOUND`) because the host is not on the session's network allowlist. Unchanged since 11-26. |
| https://lot-systems.com/about | ✗ Blocked for the same reason |
| https://brand.lot-systems.com | ✗ Blocked for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17), the **15 branches pushed since the last review** (2026-12-03 04:17 → 2026-12-04 04:09 UTC), GitHub Actions runs and open PRs. |

The brand standards, the COSMO® Style guide and the Institute papers **could not be checked directly again today**. Everything below comes from the repository and GitHub.

---

## 1. Delta Since 12-03

Master has had **no commits for 17 days**. All 15 new branches fork from `9f2b88c` and none are merged.

| Stream | Branch | What changed |
|---|---|---|
| **Usership 12-month spec** | `elegant-mendel-46o9hm` | Adds a **new** spec, `docs/usership/LOT-USERSHIP-12-MONTH-EVOLUTION.md`: 12 months in 4 Chapters (Arrival · Depth · Connection · LOT® AI), new `Months: N/12` and `Capsule:` widgets, 17 Seal badges and Job 49 "Month Seal". ⚠ **It does not build on yesterday's canon** (`USERSHIP-12M-CANON.md`, L0 Trace → L5 Name). Its ladder is different: Raw → Week Story → Month Capsule → Chapter → Year Portrait. That makes two competing specs (see flag 6). |
| **Widget health** | `charming-albattani-0581gz` | **Fixes a real crash.** `UserMetricsWidget` called `classifyPhysiologicalCohort()` with no arguments, which threw during render and took down the Dashboard error boundary. It also adds `joinedAt` to `/api/me`, fixes the QuantumEngineWidgets CARE row (`dimensions.selfcare` was undefined) and adds a `micro_game` signal type. |
| **LOT® Email v1** | `determined-turing-4st3zr` | Consolidates the earlier attempts onto one run (y7x21y). Adds `POST /api/email` and `GET /api/email/inbox`, `MailInbox.tsx`, a `/dm` reload fix and **14 parser tests**. This is the strongest candidate to ship. |
| **Calendar** | `dreamy-babbage-f5rfpg` | Timed entries, Done/Drop actions, T-15/T-0/D-DAY alerts logged to Log, and a test script. PR #93 (calendar) is now **129 days** old. |
| **Story Compression Engine SCE-1** | `youthful-ritchie-ipoo4n` | `/story [day\|week\|month\|year]` backed by a 573-line `story-compression.ts`, plus a grouped `/system`. Changes 170 lines of `api.ts`. |
| **Astrology v2** | `practical-curie-j6jt7o` | Reads in the user's time zone, fixes the rokuyo local-midnight bug, and adds Logs resonance fields to the QIE astrology signal. |
| **BASICS M1 / LOT-FM-001** | `beautiful-johnson-lc1dnt` | "OPEN TAB": a public 23-item ration ledger, a doctrine page, a price line and the COGS envelope gate (`src/server/basics/cogs.ts`). It is still M1 only. |
| **QI·46 / COSMO®** | `cool-tesla-2n0fwz` | Hold day 6. Still **0/70** voice replies, and Checkpoints 0 and 0.3 remain on HOLD. Gate is green and smoke passes 116/116. |
| **Hardware: LOT Tile** | `brave-lamport-e1s1ko` | Phase 0 docs for a 40×40×5 mm 316L pager: BOM, PCBWay plan, firmware skeleton, Node simulator and the `/api/device/v1` connector spec (Copy → Log `device_copy`). The changes are docs and simulator only, with no server code. |
| **CUBIQ Quantum Cube** | `tender-turing-gpd68n` | R16 "the turn in the air": FSM v0.5 with a reaction-wheel turn-hop, Y1–Y6 invariants, sign correction F137, and Use Case 16. The branch now carries about **28k lines**, including real C firmware (`firmware/cubiq/*.c`). |
| **QIE / Wiki** | `quantum-engine-widgets-RgFfC` | **QIE v151**: P203 Seventh Cycle Resonance · Arch88 · J85. The branch is now 126 commits and about 180k lines ahead of master. |
| **Badge Codex** | `fervent-knuth-pnoyss`, `cool-hypatia-nwbctk` | `fervent-knuth` re-assembles v33 into code again (812→843). `cool-hypatia` publishes v34 again, now titled **"THE DREAM LABORATORY" (843→874)**. Yesterday's v34 was "THE DREAM CODEX" with 635→697. |
| **Health check** | `inspiring-volta-bbph2b` | Small UI fixes (ToggleSection easing, retry button, `aria-live` on ConnectionStatus). It also reports the CI failure, which this review verified (flag 2). |
| **Perf investigation** | `brave-rubin-fohgwf` | Docs only. It documents the `dayMs` ReferenceError again **but does not contain the fix**. |

## 2. LOT® AI "Programming Language" and Ecosystem

There is still **no formal language spec**. In practice, the language remains the **Log command grammar** plus QIE `PREFIX:` codes and Word Turns. Today's state of the grammar:

| Command | Status |
|---|---|
| `/email to <Name>` | v1 consolidated, with 14 parser tests (`determined-turing-4st3zr`) |
| `/dm` | reload bug fixed (same branch) |
| `/story day\|week\|month\|year` | SCE-1 engine (`youthful-ritchie-ipoo4n`) |
| `/system` | now grouped (`youthful-ritchie`, `dreamy-babbage`) |
| `/basics` | OPEN TAB public ledger (`beautiful-johnson`) |

The new ecosystem surfaces are the **LOT Tile** device connector (`/api/device/v1`, spec only) and **CUBIQ firmware in C**. Both describe *devices* that speak to LOT® as non-human endpoints.

## 3. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The solution still holds, and today's Usership spec adds a second layer that fits it:

| Flow step | Memory rung (canon 12-03) | Chapter (spec 12-04) | Meaning |
|---|---|---|---|
| **Coffee** | L0 Trace | n/a | The daily ritual input: a morning log or check-in. "coffee" is the ■·■ Fuel word. |
| **Widget** | L1 Week | Ch. 1 *Arrival* | Time unlocks a widget each month (`Months: N/12`), and presence fills it. |
| **Subscription** | L2 Chapter / Month Capsule | Ch. 1–2 | The Usership Year ($99 for 12 months) delivers one capsule a month. BASICS/FM-001 delivers the physical goods. |
| **Design System** | L3 Volume | Ch. 2 *Depth* | Terminal-quiet. It never punishes absence, and delivery stays inside the OS. |
| **Style** | L4 Story | Ch. 3 *Connection* | COSMO® voice and the monthly Seal badges (17 Mayan-numbered Seals). |
| **Community** | L5 Name / Year Portrait | Ch. 4 *LOT® AI* | Cohort Email, Sync and the public `/u/` reveal. |

**Answer:** the flow is the Memory compression ladder written as a business funnel. Each step compresses the same self-care data one level further. Coffee (a trace) becomes a Name (an identity in the community). Today's spec renames the last stage "LOT® AI" itself: **after 12 months, the user's compressed story *is* their LOT® AI.**

**LOT® Robot Persons™:** still **0 occurrences** on master and on all 15 new branches. The nearest capabilities are:
- the **COSMO® persona and voice**, on HOLD with 0/70 voice pairs;
- **LOT Tile**, a device endpoint that writes to Log;
- **CUBIQ**, a physical cube with an FSM and firmware.

Together, these three are the closest thing in the repo to a "Robot Person", meaning a persona with a voice, a device and a body. Nothing ties them together under that name yet.

## 4. Brand / Design System Notes (from the repo)

- The UI fixes on `inspiring-volta` follow the design system: they use the `GhostButton` component instead of inline styles, smooth the easing, and add accessibility attributes.
- The Usership spec keeps the established rules: "never punish absence", Quiet months are an open question, and no streak-shaming.
- **Version drift is still getting worse:**

| | Value | Where |
|---|---|---|
| Badges | 843 (declared) | master |
| | 843 (implemented) | `fervent-knuth` |
| | 874, as "v34 Dream Laboratory" | `cool-hypatia` |
| | 697, as "v34 Dream Codex" | yesterday's `cool-hypatia` run |
| QIE | v113 | master |
| | v151 | `quantum-engine-widgets` |

- The `cool-hypatia` and `inspiring-volta` commits carry an outdated model attribution (Sonnet 4.6) in their trailers. Other routines use the current one.

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0, still live on master, day 13 or later.** `src/client/stores/intentionEngine.ts:3332`, inside `analyzeIntentions()` (which starts at line 258), uses `dayMs`. That name is only declared inside `computeUserIndex()` (line 3543) and one other function (line 4620).
   - Every call throws a ReferenceError, which breaks the QIE cooldown and `getOptimalWidget()`.
   - **All 15 new branches still carry the bug.** Today's `brave-rubin` run only documents it again.
   - The fix (`brave-rubin-1dfq0n` @ `30d0cfb`) is one line and is still unmerged.
2. **P1, CI is broken (verified today).** The **Weekly Rebuild & Self-Assembly Sync** workflow has **failed for 7 runs in a row** (the latest was 2026-11-30). The failing step is "Install doctl", which logs `Validating token... ✗ Error: Unable to use supplied token to access API, status 401`.
   - The secret `DIGITALOCEAN_ACCESS_TOKEN` is expired or revoked, so the DO App Platform rebuild has not run since at least 10-18.
   - **Action:** rotate the token in the repo secrets, then re-run the workflow with `workflow_dispatch`.
3. **P1, security (unchanged, re-verified on master).** These routes in `src/server/routes/public-api.ts` still have **no auth**:

   | Route | Line | Exposure |
   |---|---|---|
   | `/api/public/verify-admin-config` | 533 | the admin email list |
   | `/api/public/verify-api-keys` | 557 | masked API keys |
   | `/api/public/debug-memory-engine` | 594 | memory engine internals |
   | `/api/public/test-ai-engines` | 640 | AI engines on demand |
   | `/api/public/test-anthropic-key` | 689 | a **paid** Anthropic call for anyone |

   None of the 15 branches fixes this.
4. **P1, Dashboard crash (fix available).** On master, `UserMetricsWidget` throws during render and takes the Dashboard error boundary down with it. The fix is in `charming-albattani-0581gz`. It is a small change and should merge first.
5. **P2: deprecated model.** `claude-3-5-sonnet-20241022` is still hardcoded in 3 files on master and on all 15 branches. Move to `claude-sonnet-5-5`.
6. **Usership spec fork.** There are now two Usership specs on two `elegant-mendel` branches:
   - the 12-03 canon (`USERSHIP-12M-CANON.md`);
   - the 12-04 evolution spec (`LOT-USERSHIP-12-MONTH-EVOLUTION.md`).

   They use **different ladder names**. Bug G1 (Month N counted from signup) is still open: `charming-albattani` only exposes `joinedAt`, while both specs require `metadata.usership.startedAt`. **S-2 should pick one spec before the Usership Year launches.**
7. **Merge conflicts ahead.** Email v1 (+152 lines), SCE-1 (170 lines changed) and BASICS all modify `src/server/routes/api.ts`, `src/server/index.ts` and `Logs.tsx`. Merge them **one at a time**.
8. **New API surfaces need an auth review before merge:**
   - `POST /api/email` and `GET /api/email/inbox` (Email v1);
   - the BASICS public ledger;
   - `/api/device/v1` (Tile, spec only for now).
9. **Badge perf (unchanged).** `detectWordTurns()` re-parses `localStorage` for every `hasBadge()` call, and each Codex merge (v33 / v34) makes button lag worse. Cache the earned-badge Set first.
10. **Merge backlog.**
    - 15 routine branches a day, and master has not moved in 17 days.
    - PRs #93 (129 days) and #97 (41 days) are still open.
    - `quantum-engine-widgets` is 126 commits ahead, which is effectively unmergeable as a single PR.
11. **Web sources are still blocked.** Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in the environment's network policy so this review can read the Institute papers and the brand site.

## 6. Recommended Next Actions (priority order)

1. Merge the one-line `dayMs` fix and the `UserMetricsWidget` crash fix to master.
2. Rotate `DIGITALOCEAN_ACCESS_TOKEN` so the weekly rebuild works again.
3. Guard or delete the five `/api/public` diagnostic routes.
4. Upgrade the hardcoded Claude model.
5. Choose one Usership spec (canon or evolution), then implement `usership.startedAt` (G1).
6. Ship Email v1 (`determined-turing-4st3zr`), then SCE-1, then Calendar, rebasing between each. Close or refresh PR #93.
7. Freeze Badge Codex merges until the `hasBadge` cache lands, and choose one canonical v34.

---
*Generated by the LOT daily brand-review routine.*
