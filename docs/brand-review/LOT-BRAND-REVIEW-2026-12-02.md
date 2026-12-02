# LOT® AI — Daily Brand & Ecosystem Review
**Date:** 2026-12-02 · **Run:** scheduled routine · **Branch:** `claude/practical-galileo-9glqgg`
**Tagline:** LOT® AI — *Self-care, delivered.™*
**Previous review:** 2026-12-01 (`claude/practical-galileo-augsrd`)

---

## 0. Source Access Status

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | ✗ BLOCKED. DNS ENOTFOUND, and the proxy returns CONNECT 403. The host is not on the network allowlist. |
| https://lot-systems.com/about | ✗ BLOCKED for the same reason |
| https://brand.lot-systems.com | ✗ BLOCKED for the same reason |
| Repository `LOT-Systems/LOT-Computer` | ✓ Reviewed master (`9f2b88c`, 2026-11-17) **and all 1,915 non-review remote branches** |

---

## 1. ⚠ CORRECTION TO PRIOR REVIEWS

The reviews from 11-26 through 12-01 said there was **"no change since 11-17"** and "no new non-routine branches". **That was wrong.**
They only looked at master. Since 11-17, about **12 parallel daily routines** have been pushing green work to their own branches,
and **none of that work has been merged to master**. The real delta is in §2.

## 2. What Has Shipped to Branches (none of it is on master)

| Stream | Latest branch | State as of 12-02 |
|---|---|---|
| **LOT® Email v1** (new feature) | `determined-turing-y7x21y` | Typing `/email to <Name>.` in Log sends mail. Mail shows in Sync, a ● unread signal appears on the Sync tab, and Cohort hands off to a private thread. Green: tsc, build and smoke 7/7. |
| **Usership Year spec**: *The Twelve Seals* | `elegant-mendel-122sui` | Paid tier at $99 for 12 months, with 12 monthly Seals that compress into one Story. *"That Story **is** LOT® AI."* Presence Score weights: Log 0.35, Memory 0.25, Morning check-in 0.20, Self-care 0.20. |
| **Story Compression Engine v1** | `youthful-ritchie-4ovnfx` | `/story [day\|week\|month\|year]`, the `/system` command registry, and Arcade XP. |
| **LOT·CAL Calendar** | `dreamy-babbage-5i09wn` | Timed entries, T-minus alerts, a log-ledger engine and `/api/calendar`. |
| **BASICS / LOT-FM-001** | `beautiful-johnson-c7pety` (+17) | The OPEN TAB ration ledger (23 items), `/basics`, and an S-2 operator queue. Month 2 exit smoke passes. |
| **Astrology v2** | `practical-curie-3gr7lg` | A timezone-aware reading, a rokuyo local-midnight fix, and Logs resonance feeding QIE. |
| **Widget health** | `charming-albattani-1zrj1v` | A QIE sync race fix and a lazy-loaded SystemProgressWidget (eager JS cut 12.9%). Error boundaries added. |
| **QIE v114**, *The Dream Laboratory* | `quantum-engine-widgets-RgFfC` (+121) | P152–P154, Arch52, J49, FM v114. One branch also claims QIE v137 (`upbeat-curie-wcgxnd`). |
| **QI·46 / COSMO®** | `cool-tesla-6cyebn` (+17) | Day 4 of the hold. Checkpoint 0 and 0.3 are still on HOLD with 0/70 voice replies. The COSMO® audit trail and the admin read-out are built. |
| **CUBIQ Quantum Cube v.0** | `tender-turing-6m3364` | R15. ServerClock is now in code at `src/shared/cubiq/server-clock.ts`. Use Case 15. |
| **Hardware: LOT Pager / LOT·01** | `brave-lamport-zv0ud6` | SQUARE-01 has a plan, BOM, ESP32-S3 firmware and a LOT API connector. |
| **Badge Codex** | `cool-hypatia-jbqiun` | v34 *The Dream Laboratory* (874). Other branches claim v35 (905) and v48 (1308). |

## 3. LOT® AI "Programming Language" and Ecosystem

There is still no formal language spec in the repo. The closest working "language" is now the **Log command grammar**:
- `/email to <Name>.`
- `/story <horizon>`
- `/system`
- `/arcade`

QIE `PREFIX:` codes and Word Turns sit underneath it. In this ecosystem, LOT® AI is defined as **the compressed Story**: Log, then Seal, then Story.

## 4. Flow Puzzle: Coffee → Widget → Subscription → Design System → Style → Community

The Usership spec makes the flow concrete:
1. **Coffee:** a morning ritual is logged. "coffee" is the ■·■ *Fuel Protocol* badge word, and it is also the Memory input.
2. **Widget:** each month unlocks *exactly one* new widget (axiom A4).
3. **Subscription:** the Usership Year at $99 per 12 months, plus BASICS/FM-001 for physical goods.
4. **Design System:** terminal-quiet UI with "never punish absence" (A3). Nothing is red, and there is no streak-shaming.
5. **Style:** the monthly Seal and affirmation, which is the only place the product says "you".
6. **Community:** Cohort becomes an email thread (LOT® Email v1).

In short, the solution is **ritual → interface → recurring delivery → system → identity → network**. As of 12-02, every step has working code on some branch.

**LOT® Robot Persons™:** the term does not appear on master or on any active branch. The closest capability is the COSMO® audit trail and screens in QI·46. That is admin-only, its text is still on HOLD, and it has 0/70 voice pairs.

## 5. 🚩 Flags Affecting Current Projects and Integrations

1. **P0: live crash on master.** `src/client/stores/intentionEngine.ts:3332` uses `dayMs` inside `analyzeIntentions()`, where it is never declared.
   - Every call throws, so the QIE cooldown never advances and System render fails through `getOptimalWidget()`.
   - The one-line fix was written independently on **at least 6 branches** between 11-21 and 12-01 (`brave-rubin-*`, `charming-albattani-*`). None were merged.
   - Today's new branches still contain the bug.
2. **Deprecated Anthropic model on master.** `ai-engines.ts:139`, `memory.ts:1095` and `public-api.ts:706` still use `claude-3-5-sonnet-20241022`.
   - The upgrade to `claude-sonnet-5-5` exists only on `inspiring-volta-4ay13w`.
   - This is a risk to Memory, Story and the public API if that model is retired.
3. **Merge backlog.** Master has had no commits for 15 days. About 12 routines produce a new branch every day, and there are 1,915 non-review branches.
   - Many of them edit `intentionEngine.ts` and `System.tsx` in parallel, so the merge-conflict risk grows every day.
4. **Badge and QIE version drift.** Badge counts disagree:
   - master declares 843, but the v33 code is missing;
   - branches declare 874, 905 and 1308.

   QIE versions also disagree: master is on v113, while branches are on v114 or v137. The About page and the wiki cannot be trusted until one line is chosen.
5. **Positioning check.** The Usership spec ($99 per year) and the FMCG plan ($399 per month) sit side by side. Confirm that they are separate tiers.
6. **Web sources blocked.** This is unchanged. Allowlist `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com`.

## 6. Recommended Next Actions
1. Merge the one-line `dayMs` fix (`brave-rubin-1dfq0n`, `30d0cfb`) to master today.
2. Merge the Claude 5 model upgrade (`inspiring-volta-4ay13w`) after checking the account tier.
3. Run "Ship" on the BEST iteration of each stream, starting with Email v1, the widget health fixes and Usership.
4. Pick one canonical Badge/QIE line.
5. Allowlist the brand domains.

---
*Generated by the LOT daily brand-review routine.*
