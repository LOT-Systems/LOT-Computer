# LOT® AI: Daily Brand & Ecosystem Review
**Date:** 2026-12-03 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-68vc6e`
**Tagline:** LOT® AI, *Self-care, delivered.™*
**Previous review:** 2026-12-02 (`claude/practical-galileo-9glqgg`)

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ Blocked. curl returns `000`, because the host is not on the network allowlist. This is unchanged since 11-26. |
| https://lot-systems.com/about | ✗ Blocked for the same reason |
| https://brand.lot-systems.com | ✗ Blocked for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17). Also reviewed the **15 branches pushed since the last review** (2026-12-02 04:00 UTC → 2026-12-03 04:12 UTC). |

None of the brand sites could be reached, so **the brand standards and the COSMO® Style guide could not be checked directly again today**. All findings below come from the repository.

---

## 1. Delta Since 12-02

Master has had **no commits for 16 days**. Every new piece of work is on an unmerged branch.

| Stream | New branch | What changed |
|---|---|---|
| **Usership Year One canon** | `elegant-mendel-2p2pb0` | **Biggest product change.** 124 brainstorm runs are consolidated into **one** spec (`docs/usership/USERSHIP-12M-CANON.md`). It defines the Memory ladder L0 Trace → L1 Week → **L2 Chapter (new)** → L3 Volume → L4 Story → L5 Name. It also lists code gaps G1–G5 (see §5). It asks S-2 to approve the canon and change the routine to "build tranche T1→T3". |
| **LOT® Email v1** | `determined-turing-2g6aa2` | Another run of the same feature: `/email to <name>` in Log, a Mail inbox in Sync, and Cohort Email. It adds 176 lines in `api.ts`. |
| **Widget health** | `charming-albattani-sw0eys` | Fixes a breathe re-render storm, the subscribe flicker and orphaned QIE signals. |
| **Astrology v2** | `practical-curie-i5148y` | Adds a Logs resonance personal rhythm line, which gives QIE a richer signal. |
| **BASICS / LOT-FM-001** | `beautiful-johnson-49enj0` | Rebuilds **M1** from master: ration ledger, load engine, COGS envelope gate, and a `/api/public` addition. ⚠ This branch has M1 only, while yesterday's `c7pety` carried M1–M3. The streams are diverging. |
| **LOT·CAL Calendar** | `dreamy-babbage-192qhr` | Timed entries, an alert engine (T-15/T-0/DAY) and a Log ledger. PR #93 (calendar) has been open for **127 days**. |
| **Story Compression / Log grammar** | `youthful-ritchie-387156` | `/story day\|week\|month\|year`, a registry-driven `/system` and Arcade levels. |
| **QI·46 / COSMO®** | `cool-tesla-je4id9` | Hold day 5. There are still **0/70** voice replies, and Checkpoint 0 and 0.3 are on HOLD. Gate is green and smoke passes 116/116. |
| **CUBIQ Quantum Cube** | `tender-turing-mp8c0m` | Dev cycle 02: a physics audit, split actuation, a firmware + `/sync` bridge spec, and Use Case 02. This numbering is a restart, since yesterday's branch was R15. |
| **Hardware: LOT Pager** | `brave-lamport-3tzhhh` | Adds `/api/device/v1` and `/api/devices`, a `device` model and Copy → Log (HW-02). **This is a new server API surface.** |
| **QIE / Wiki** | `quantum-engine-widgets-RgFfC` | LOT-WIKI-v129 · **QIE v150** · FM v150 · P199–P202 · Arch87 · J84. That is up from v114 yesterday. The changes are docs only. |
| **Badge Codex** | `fervent-knuth-jqxa26`, `cool-hypatia-melbvc` | `fervent-knuth` re-assembles **v33 into code** (812→843, plus About and SystemProgressWidget). `cool-hypatia` publishes a **different v34**, "THE DREAM CODEX", that counts 635→697. |
| **Health check** | `inspiring-volta-q9frl2` | Audit only (see §5, flags 2 and 3). |
| **Perf investigation** | `brave-rubin-3sj8mz` | Button lag is traced to badge and word-turn checks that run synchronously in click and save handlers (see §5, flag 4). |

## 2. LOT® AI "Programming Language" and Ecosystem

There is still **no formal language spec** in the repo. In practice, the language is the **Log command grammar**:

| Command | Branch |
|---|---|
| `/email to <Name>` | `determined-turing` |
| `/story <horizon>` | `youthful-ritchie` |
| `/system` | `youthful-ritchie` |
| `/arcade` | `youthful-ritchie` |
| `/basics` | `beautiful-johnson` |

Underneath that grammar sit QIE `PREFIX:` codes and Word Turns. The Usership canon makes the definition of LOT® AI precise: it is the **compressed Memory Story, climbing L0→L5, where Month 12 yields a "Name"**. The canon uses `/u/machiavelli` as its reference.

The ecosystem also gained a **device layer** today (the LOT Pager device API).

## 3. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The solution from 12-02 still holds. Today's canon tightens it:

1. **Coffee, the ritual input.** A morning log or check-in is an L0 *Trace*, and "coffee" is the ■·■ Fuel Protocol word.
2. **Widget, the interface.** Time unlocks one widget a month, and presence fills it. The canon locks in "time unlocks, presence fills".
3. **Subscription, the recurring delivery.** The Usership Year ($99 for 12 months) turns each month into an L2 *Chapter*. BASICS/FM-001 delivers the physical goods.
4. **Design System, the system.** It is terminal-quiet and never punishes absence. Delivery stays inside the OS rather than going out by push or email.
5. **Style, the identity.** COSMO® voice and the monthly Seal. L5 *Name* is the identity endpoint.
6. **Community, the network.** Cohort Email and Sync, plus the public Year One block from canon G4.

**Answer:** Coffee → Widget → Subscription → Design System → Style → Community is **Trace → Week → Chapter → Volume → Story → Name**. In other words, it is the Memory compression ladder written as a business flow. Each step of the funnel is one more level of compression of the same self-care data.

**LOT® Robot Persons™:** the term appears **nowhere** on master or on any of the 15 new branches (grep returns 0 hits). The nearest capabilities are:
- the COSMO® persona and voice, which is on HOLD with 0/70 voice pairs;
- the new LOT Pager device API, which is the first non-human "person" endpoint.

## 4. Brand / Design System Notes (from the repo)

- The Usership canon keeps the established rules: "never punish absence", no red, no streak-shaming, and "you" used only in the Seal or affirmation.
- The **badge/QIE version drift is getting worse**. It now affects the About page and the wiki.

| | Value | Where |
|---|---|---|
| Badges | 843 (declared) | master |
| | 843 (implemented) | `fervent-knuth` |
| | 697, as "v34" | `cool-hypatia` |
| | 874, 905, 1308 | earlier branches |
| QIE | v113 | master |
| | v150 | `quantum-engine-widgets` |

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0, still live on master, day 12 or later.** `src/client/stores/intentionEngine.ts:3332` uses `dayMs` inside `analyzeIntentions()`, but `dayMs` is only declared at lines 3543 and 4620, inside *other* functions.
   - Every call throws a ReferenceError, which breaks the QIE cooldown and the `getOptimalWidget()` path.
   - **All 15 branches pushed since 12-02 still have the bug.** The fix (`brave-rubin-1dfq0n`, `30d0cfb`) is still unmerged.
   - ⚠ Today's health check (`inspiring-volta-q9frl2`) says "no P0/P1 incidents". **That is wrong.** It missed this bug.
2. **P1, security (new today, verified on master).** `src/server/routes/public-api.ts` serves four diagnostic routes under `/api/public` (registered in `src/server/index.ts:223`) **with no auth**:
   - `/verify-admin-config` (line 533) returns the ADMIN_EMAILS list, including the owner's address.
   - `/verify-api-keys` (line 557) returns masked key prefixes and suffixes.
   - `/debug-memory-engine` (line 594) has no auth either.
   - `/test-anthropic-key` (line 689) lets **anyone trigger a paid Anthropic call**.

   **Recommendation:** add an admin guard to these routes or delete them.
3. **P2: deprecated model.** `claude-3-5-sonnet-20241022` is still hardcoded in 3 places on master and on all 15 new branches. The upgrade exists only on `inspiring-volta-4ay13w`. If that model is retired, Memory, Story and the public API break.
4. **Perf: button lag gets worse with every Badge Codex.**
   - `detectWordTurns()` makes 272 `hasBadge()` calls, and each one re-parses `localStorage` (843 ids). It runs synchronously in the Memory click handler and on every journal save.
   - Measured cost is about 38–52 ms per call at 4× CPU throttle.
   - Merging `fervent-knuth` (v33 into code) or any larger Codex makes this worse.
   - **Fix it before shipping more badges:** cache the earned-badge Set and move the check off the click path.
5. **Usership bug G1.** `MonthlyPulseWidget` counts months from `joinedAt` instead of from the Usership start date. A user who upgrades sees "Month N" on day one. Fix this before the Usership Year launches.
6. **New API surfaces need review before merge.**
   - `/api/device/v1` and `/api/devices` from the Pager branch.
   - The BASICS `public-api.ts` additions.

   Both touch the same `index.ts` and `api.ts` that Email v1 changes, so merge conflicts are likely.
7. **Merge backlog.**
   - About 12 routines create a new branch every day, and the routine has already run 124+ times (counting the `elegant-mendel` branches alone).
   - PRs #93 (127 days) and #97 (39 days) are stale.
   - The canon's request to switch the routines from brainstorming to building tranches is the right lever.
8. **Web sources are still blocked.** Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` in the environment network policy.

## 6. Recommended Next Actions (priority order)

1. Merge the one-line `dayMs` fix to master.
2. Guard or delete the four `/api/public` diagnostic routes.
3. Upgrade the Claude model to a current model. `claude-sonnet-5-5` is the current Sonnet.
4. Approve or redline the Usership canon (`elegant-mendel-2p2pb0`), and fix G1.
5. Land the badge-check perf fix before any Codex merge, then choose one canonical Badge/QIE line.
6. Run "Ship" on the best iteration of Email v1, the widget health fixes and Calendar. Close or refresh PR #93.

---
*Generated by the LOT daily brand-review routine.*
