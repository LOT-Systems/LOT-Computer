# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-17 · **Run:** scheduled routine "LOT® AI documentation review"
**Branch:** `claude/practical-galileo-vj27xn` · **Base:** `origin/master` @ `9f2b88c` (unchanged since 2026-11-17)
**Window covered:** every pushed branch, 2026-12-16 04:16 UTC → 2026-12-17 04:06 UTC (17 branch heads moved)
**Previous review:** `docs/reviews/LOT-AI-DOC-REVIEW-2026-12-16.md` on `claude/practical-galileo-g8rqb4` (not merged)

*LOT® AI — Self-care, delivered.™*

---

## 0. Source coverage

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **NOT REACHED**: the proxy refuses the host (HTTP 403, "network settings don't allow this host") |
| https://lot-systems.com/about | **NOT REACHED**: same reason |
| https://brand.lot-systems.com | **NOT REACHED**: same reason |
| Repository: master + every branch pushed in the window | Reviewed |

This is the **third run in a row** blocked from the web nodes. Until `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` are added to this environment's allowed network domains (claude.ai/code → environment settings → network access), steps 1–2 of this routine can only use the repository.

---

## 1. Root cause behind most open flags (NEW)

**Every scheduled routine starts from `master`, and `master` hasn't moved in 30 days.** So a routine that can't find yesterday's unmerged branch rebuilds the same work from scratch:

- **Remote branch count: 2,242.** Each routine family has 128–167 heads (`brave-lamport` 167, `inspiring-volta` 166, `determined-turing` 161, `cool-tesla` 159, `beautiful-johnson` 158, …).
- Basics `39dec6` found this itself: firings on 12-11, 12-12, 12-15 and 12-16 each **re-forked Month 1** (~700 lines) because they never saw the M1–M3 chain.
- Today, the same thing happened to Badge v33/v34, Wiki v88, the Usership spec and the Log Command System (see §3).
- Open PRs: only **#93** (calendar, an older build) and **#97** (Wiki v88 / Codex v32, dated 2026-10-24). Both are now superseded by newer branches.

**Fix:** merge one head per routine into master, or point each routine at its own long-lived branch. Then prune the stale heads. Otherwise every flag below comes back tomorrow.

---

## 2. Flags affecting current projects or integrations

### FLAG A (HIGH, RESOLVED ON BRANCH): LOT-01 device API connector
`claude/brave-lamport-gd8maa` (`23ecae0`) commits `src/server/routes/device-api.ts`, adds 7 connector unit checks, and replaces the firmware's `setInsecure()` with pinned root CAs (FW-SEC-01). Merging this head no longer breaks the server. **Supersedes `brave-lamport-9u4xx1`. Do not merge that one.**

### FLAG B (HIGH, NEW): `.gitignore` silently drops new server files on every branch
`master:.gitignore` line 50 is `server/`, and line 77 is `server.ts`. `git check-ignore` confirms any **new** file under `src/server/` is ignored. Files already tracked keep working, which is why nobody noticed. This is exactly how `device-api.ts` went missing. `gd8maa` fixes it locally with `!src/server/`. **That one-line fix belongs on master now**, before another routine loses a new route or service.
*Checked today:* in the 7 most active branches, no relative import points at a missing file. So it hasn't bitten anywhere else yet.

### FLAG C (HIGH, CORRECTION): The documented badge totals don't match the code
Count of badge objects in `src/client/utils/badges.ts`:

| Ref | Badges in code | What the docs claim |
|---|---|---|
| `master` | **≈ 635** | Codex v33 report: "812 → 843" |
| `cool-hypatia-tv2o89` (12-15) | ≈ 697 | "812 → 874" |
| `cool-hypatia-864qba` (12-16) | ≈ 697 | "635 → 697" ✔ matches the code |
| `quantum-engine-widgets-RgFfC` | ≈ 1,224 | "1,432" (v52) |

- `864qba`'s "635 → 697" is the first total that matches the code. The 812/843/874 figures in master's v33 report and in yesterday's review are **inflated by about 177**.
- `tv2o89` and `864qba` contain the **same** v23 Arcane Terminal + v24 work (both have `arcane_signal`). They're duplicates, so merge one.
- Codex **v34 now has three different titles**: "Dream Laboratory" (`tv2o89`), "**Dream Machine**" (`864qba`) and "Roguelite Codex" (`RgFfC`). There's also a second numbering, "engine v23/v24", that runs alongside "codex v33/v34". Pick one scheme.

### FLAG D (MEDIUM): Two incompatible lineages (carried over)
`RgFfC` moved to **QIE v161 "The COSMO Gate Arc" (L42-COSGATE)**: P223–P225 (COSMOGAT, QETHLOCK, UNISERVF), Arch98 "Ethical Sovereign", J95 daily pulse at 15:00 UTC, FM v161, Wiki v144. It's now **154 commits ahead of master**. `upbeat-curie-hr0uso` points at the same commit. **Six branches** now carry a `docs/wiki/LOT-WIKI-v88.md`: `fervent-knuth-ae7pa6`, `-wr0zsy`, `amazing-turing-vli4qy`, `upbeat-curie-gi8qbf`, `upbeat-curie-hr0uso` and `RgFfC`. They don't all have the same content.

### FLAG E (MEDIUM, IMPROVED): LOT® Mail
`determined-turing-opdcun` builds **on top of** `mz0ras`, so it isn't a fourth fork. It adds v1.1: a Sync ● unread signal, shared read state, a receipt-scoped body, a mail-only daily limit and parser tests (15 files, +787). **Merge `opdcun`, then close `mz0ras` and `7du3kl`.**

### FLAG F (LOW): Report-ID collisions settled down
Today's reports use per-routine suffixes (`-MAIL`, `-CAL-01`, `-LOG-SYSTEM`, `-USERSHIP-12M`, `-QIE-v161`, `-WIKI-v144`). Only `cool-tesla` (12-16-01) and `beautiful-johnson` (12-17-01) use bare `-01`, and they don't collide. Yesterday's `20261215-01` triple collision is still on the old branches.

### FLAG G (LOW): Subscription milestone in 14 days
FMCG Phase 1 target: **100 active annualized users by 2026-12-31**. There's still no tracking. Basics is **code complete for M1–M3** (USD 100/mo, worst all-in 35.85 ≤ 40.00, margin ≥ 64.1 % *estimated*, 0/23 supplier quotes). It isn't deployed, and no ration has shipped. Price canon is still unresolved: `About.tsx` lists $399 Essentials / $99 Basics, but the envelope uses $100.

---

## 3. What's new in the LOT® AI ecosystem (last 24 h)

| Area | Change | Branch | State |
|---|---|---|---|
| **QIE v161: COSMO Gate Arc** | P223–P225, Arch98, J95; "the highest state made useful" | `RgFfC` | Pushed |
| **Log Command System (2nd build)** | `logCommands.ts` registry is the single source for `/system`; `/story [day\|week\|month\|year]` builds a deterministic digest → Together AI, falls back to the digest if the vendor fails; **fixes `/story` reading the wrong event names** (`note`, `answer`, `self_care`); server logs use user id instead of email; 16 tests | `youthful-ritchie-ccm824` | Green; supersedes `-16904p` |
| **Usership 12-Month spec (2nd write)** | 4 Acts × 3 Chapters, monthly seals, Memory compression ladder (Month Line › Season › Year Portrait), Months Unlocked widget, 15 `usership_seal` badges, `/u/user` reveal schedule | `elegant-mendel-cttael` | Spec only |
| **Widget health 12-17** | `/api/me` now returns `joinedAt`, so **MonthlyPulseWidget can compute the usership month** (this partly unblocks the `usershipSince` need from yesterday); Dashboard crash fix; hooks order fixed; QIE signal throttled to 1 per 10 min | `charming-albattani-5mu42z` | Fixes |
| **Calendar widget v2** | Pure engine, HHMM time, DTG clock, T-15/T-0/DAY alerts with FLASH/IMMEDIATE/PRIORITY banners, `calendar_update`/`calendar_alert` Log events | `dreamy-babbage-ys7qfz` | Green; supersedes PR #93 |
| **Astrology v4** | Lunar countdown, Lunar Mood from check-in Logs, moon-age stamp, 3 P-ASTRO lunar patterns. Built on v3 (verified as an ancestor) | `practical-curie-hbbjsr` | Pushed |
| **LOT® Mail v1.1** | See FLAG E | `determined-turing-opdcun` | Green, unmerged |
| **Basics M1–M3 consolidated** | Every gate green; 4 duplicate M1 forks marked superseded | `beautiful-johnson-39dec6` | Code complete |
| **LOT-01 Session 02** | Connector restored, CA pinning, state capsule merging 20 runs | `brave-lamport-gd8maa` | See FLAG A |
| **Health check 12-16** | ToggleSection uses a grid-row transition; `localStorage` reads wrapped in try/catch (private browsing crash); admin page uses `textContent` instead of `innerHTML` | `inspiring-volta-86lfzs` | Fixes |
| **CUBIQ R25** | "The weave is the aim law" (F209–F213), Use Case 25 "The Bonsai Bench" | `tender-turing-kwbjgv` | Docs + code |
| **QI·46 hold**, day 19 | Still 0/70 voice replies; HOLD | `cool-tesla-my8q4m` | Hold |
| **Button lag investigation** | Notes | `brave-rubin-x1jxm3` | Docs |

**Design System / COSMO® Style:** no change to `docs/technical/LOT-STYLE-GUIDE.md`. Today adds new UI vocabulary: the Calendar's FLASH/IMMEDIATE/PRIORITY banner tiers, the Basics `.lb-*` tokens (from yesterday) and the ToggleSection grid transition. All three should be written into the style guide before other modules copy them.

**LOT® AI programming language / LOT® Robot Persons™:** neither term appears in any branch. If they're defined, it's only on the web nodes this run can't reach.

---

## 4. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

| Step | As of 12-16 | **What moved on 12-17** |
|---|---|---|
| **Coffee** | LOT-01 reference note "Coffee time!" → Copy → Log | The pager now has a **real, CA-pinned path to the server**, so the coffee note can actually arrive |
| **Widget** | Calendar alerts, Astrology v3 | Calendar v2 T-minus ticker, Astrology v4 Lunar Mood, MonthlyPulse fixed |
| **Subscription** | Twelve Chapters spec; Basics M1 | `joinedAt` on `/api/me` gives a **real tenure clock**; Basics M1–M3 code complete |
| **Design System** | `.lb-*` tokens | Banner priority tiers; grid-row disclosure |
| **Style** | 316L steel pager face | No change |
| **Community** | Mail v1 | Mail v1.1: the unread ● in Sync makes the community visible at a glance |

**Solution (refined):** read the chain as a **compression ladder**. Each step folds the previous one into something smaller and longer-lasting: a *coffee* moment becomes a Log line on a *widget*. A month of lines becomes a Chapter in the *subscription* (and today's Usership spec names the ladder directly: Month Line › Season › Year Portrait). The rules for rendering it are the *design system*, and the way it feels is the *style*. The record of many people sharing it is the *community*. **LOT® Robot Persons™** are the last rung: a body that carries one person's Year Portrait. LOT-01, now actually connected, is rung zero. It carries a single note.

**Blocking the whole chain:** none of the six links is on master, which is the root cause in §1.

---

## 5. Recommended next actions (priority order)

1. **Add `!src/server/` to master's `.gitignore`** (FLAG B). It's a one-line fix that prevents silent file loss.
2. **Merge one head per routine to master:** `brave-lamport-gd8maa`, `determined-turing-opdcun`, `beautiful-johnson-39dec6`, `youthful-ritchie-ccm824`, `dreamy-babbage-ys7qfz` (close PR #93), `charming-albattani-5mu42z`, `inspiring-volta-86lfzs`. Build after each merge (they share `api.ts` and `Logs.tsx`).
3. **Decide master vs `RgFfC`**, then pick one badge numbering scheme and one v34 title. Restate badge totals from the code (≈ 635 on master) (FLAGS C, D).
4. **Point the routines at persistent branches**, then prune about 2,000 stale `claude/*` heads.
5. Allow the three `lot-systems.com` hosts so this review can read the first node.

---
*Generated by the scheduled documentation review · LOT Systems Corporation*
