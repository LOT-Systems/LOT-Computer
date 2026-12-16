# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-16 · **Run:** scheduled routine "LOT® AI documentation review"
**Branch:** `claude/practical-galileo-g8rqb4` · **Base:** `origin/master` @ `9f2b88c` (unchanged since 2026-11-17)
**Window covered:** all pushed branches, 2026-12-15 04:00 UTC → 2026-12-16 04:13 UTC (21 commits, 17 branches)

*LOT® AI — Self-care, delivered.™*

---

## 0. Source coverage

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **NOT REACHED**: proxy refuses the host (HTTP 403); WebFetch can't resolve it |
| https://lot-systems.com/about | **NOT REACHED**: same reason |
| https://brand.lot-systems.com | **NOT REACHED**: same reason |
| Repository: master + every branch pushed in the window | Reviewed |

This is the second run in a row that couldn't reach the web nodes. **Action:** add `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` to this environment's allowed network domains (claude.ai/code → environment settings → network access).

---

## 1. Correction to yesterday's review (2026-12-15)

Yesterday's review only read `master`, so it reported "one commit since August". **That was wrong.** `master` is stale. The real product line is on feature branches:

| Lineage | QIE | Patterns / Arch / Jobs | Field Manual | Wiki | Badge Codex | `badges.ts` |
|---|---|---|---|---|---|---|
| `origin/master` | v113 | 151 / 51 / 48 | v113 | v87 | v33 (doc only) | 8,149 lines |
| `claude/quantum-engine-widgets-RgFfC` (151 commits ahead of master, 0 behind) | **v160** | **222 / 97 / 94** | **v160** | **v143** | **v52** | 15,552 lines |

- **FLAG 1 (yesterday), "v33 never implemented":** that was true on master only. Today it has been implemented on master's lineage by `claude/cool-hypatia-tv2o89` (see FLAG A).
- **FLAG 3 (yesterday), Story API:** partly wrong. `POST /api/story` **does** exist (`src/server/routes/api.ts:5487` on master). What is still true: the brief's `GET /api/story/latest`, `/:week_id` and `/:week_id/export` don't exist.

---

## 2. Flags affecting current projects or integrations

### FLAG A (HIGH): Two incompatible version lines are both moving
- `cool-hypatia-tv2o89` built **Badge v33 "Arcane Terminal" + v34 "Dream Laboratory"** on master (812 → 874).
- `RgFfC` already has **its own** Codex v33 and v34. Its v34 is titled **"THE ROGUELITE CODEX"**, it doesn't contain `arcane_signal`, `emerald_tablet` or `paracelsus_key`, and that branch is already at v52 with 1,432 badges.
- `fervent-knuth-ae7pa6` wrote `LOT-WIKI-v88` (FM sync v113) on master, while `RgFfC` already has wikis v88 through **v143** (FM v159/v160).

**Effect:** merging either line into the other will conflict in `badges.ts`, `easter-eggs.ts`, `docs/badges/*v33*`/`*v34*` and `docs/wiki/LOT-WIKI-v88.md`. The same version numbers mean different things depending on the branch. **Decide which lineage is canonical, then stop the scheduled routines that build on the other one.** Recommendation: since `RgFfC` is strictly ahead of master, either merge `RgFfC` → master first, or retire it.

### FLAG B (HIGH): LOT-01 hardware branch would break the server if merged
`claude/brave-lamport-9u4xx1` (`af1f655`) adds `import { deviceRoutes, deviceOwnerRoutes } from './routes/device-api.js'` to `src/server/server.ts` and registers `/api/device/v1` and `/api/devices`. **The file `src/server/routes/device-api.ts` was never committed.** `docs/hardware/00-README.md` and `05-LOT-API-CONNECTOR.md` say the connector is "live in this repo". It isn't. The server build or boot fails after merge, and the firmware (`hardware/lot-01/firmware`) has no endpoint to talk to.

### FLAG C (MEDIUM): LOT® Mail v1 was built twice
- `claude/determined-turing-7du3kl` (`c3ec71c`, 2026-12-15 04:11)
- `claude/determined-turing-mz0ras` (`b5d07db`, 2026-12-16 04:12)

Both versions change `api.ts` (+183 / +176), `Logs.tsx`, `Sync.tsx`, `queries.ts` and `lotMail.ts`. Merge **one** of them. The 12-16 one adds private SSE and the Cohort thread, so it looks like the newer one. Both say "DEPLOY PENDING MERGE → master".

### FLAG D (MEDIUM): Three different documents share one report ID
`LOT-SR-20261215-01` is used by:
1. `docs/benchmark/LOT-SR-20261215-01.md` on `cool-tesla-jg3l9e` (QI·46 hold day 18)
2. `docs/benchmark/LOT-SR-20261215-01.md` on `elegant-mendel-dqsz55` (Usership Twelve Chapters), **same path**
3. `docs/LOT-SR-20261215-01.md` on `youthful-ritchie-16904p` (Log Command System)

(1) and (2) will conflict on merge, and both add a row to `docs/benchmark/LOT-LEDGER.md`. The ledger needs a per-routine suffix (as `-MAIL`, `-BASICS-01` and `-QIE-v160` already have).

### FLAG E (MEDIUM): `Logs.tsx`, `api.ts` and `intentionEngine.ts` are being edited by many branches at once
In the last 24 hours, `src/client/components/Logs.tsx` was touched by 6 branches (QIE v160, Story, Calendar, Astrology v3, Mail, LOT-01) and `src/server/routes/api.ts` by 6. Expect hard merges. Merge them in a fixed order with a build after each one.

### FLAG F (LOW): Subscription milestone is now 15 days away
FMCG Plan Phase 1 target: **100 active annualized users by 2026-12-31**. There is still no tracking. **Basics M1** (`beautiful-johnson-c0lx3j`) is the first physical-subscription code. It is built but **not deployed** and has 0/23 supplier quotes, so physical subscribers can't count toward this year's target.

### Still open from yesterday
- Product brief mapping table still says P1–P86+ / Arch1–Arch29+.
- "LOT® AI programming language" and "LOT® Robot Persons™": neither appears in any branch (searched the 60 most recently updated branches). If they're defined, it's only on the web nodes.

---

## 3. What's new in the LOT® AI ecosystem (last 24 h)

| Area | What happened | Branch | State |
|---|---|---|---|
| **QIE v160: Quantum Mind Arc (L41-QMIND)** | P220–P222, Arch97, J94, FM v160, 315+ dependency-map nodes | `quantum-engine-widgets-RgFfC` | Pushed |
| **Wiki v143 / COSMO® Day 900** milestone; `public/wiki.html` published | | `RgFfC` | Pushed |
| **Log Command System** | `/system` lists every command; `/story` now compresses by **day/week/month/year** (`src/shared/utils/storyCompression.ts`); `/arcade` rank; 28/28 checks | `youthful-ritchie-16904p` | Green |
| **Usership 12-Month Evolution, "The Twelve Chapters"** | Spec v1: each month brings 1 chapter + 1 affirmation + 1 badge + 1 unlock; a tenure clock **and** a signal clock; `usership_m1…m12` codex; Volume I at Month 12 | `elegant-mendel-dqsz55` | **Spec, not built** (needs a `usershipSince` field) |
| **LOT® Mail v1** | `/email to <Name>` in Log; inbox in Sync; Cohort thread | `determined-turing-*` (×2) | Green, unmerged |
| **Basics M1: LOT-FM-001 "Open Tab"** | 23-line load, 12-issue cycle, public `/basics`, COGS kept server-side, worst issue USD 38.65 / 40, margin 61.35 % | `beautiful-johnson-c0lx3j` | Green, not deployed |
| **LOT-01 hardware pager** | 40×40×5 mm stainless steel, ESP32-S3, always-on screen + Copy button, `lotctl`, 100-unit run, PDF manuals | `brave-lamport-9u4xx1` | **Broken import** (FLAG B) |
| **Calendar** | Time tracking, Log-backed status, alerts | `dreamy-babbage-942117` | Green |
| **Astrology v3** | Rokuyo forecast, Lunar Echo, P-ASTRO QIE patterns | `practical-curie-0gc8d1` | Pushed |
| **CUBIQ Quantum Cube v0 R24** | Runway cone / side clearance, `src/shared/cubiq/walk-apron.ts` | `tender-turing-eeksqc` | Docs + code |
| **Widget Health 12-15 / 12-16** | Dashboard crash, Memory "undefined", humidity null, shared AudioContext | `charming-albattani-ddb78c` | Fixes |
| **Health check / button lag** | focus-visible, TS deprecations; lag investigation | `inspiring-volta-jolvm0`, `brave-rubin-xicpno` | Fixes / notes |
| **QI·46 hold**, day 18 | 0/70 voice replies, Checkpoint 0 + 0.3 HOLD, smoke 116/116 | `cool-tesla-jg3l9e` | Hold |

**Design System / COSMO® Style:** no change to `docs/technical/LOT-STYLE-GUIDE.md`. Basics adds a new terminal token set `.lb-*` in `src/client/index.css` (mono bold, white ground / black ink, 2 px rules, square corners, inversion-only headers). It should be written into the style guide before other modules copy it.

---

## 4. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

Today's branches fill in each step with something you can actually build:

| Step | Yesterday (reconstructed) | **Today (built or specced)** |
|---|---|---|
| **Coffee** | "Tea vs coffee" Week-1 signal; Fuel Protocol badge | **LOT-01's reference message is literally "Coffee time!"**: the site sends a calm note, the pager buzzes, you press **Copy**, and it's written to Log (`device_copy`) |
| **Widget** | Context-aware widget question | Calendar alerts, Astrology v3 and Widget Health fixes. The pager is a widget you can hold |
| **Subscription** | Usership $99/mo; FMCG 2027 | **Twelve Chapters** makes each paid month tangible. **Basics M1** is the physical refill ledger ("Self-care, delivered.", taken literally) |
| **Design System** | Style guide | New `.lb-*` terminal tokens; layout density `breathable → instrument` is reused as the monthly unlock |
| **Style** | COSMO® brand layer | The pager's mirror-polished 316L steel face is the first COSMO® Style object you can buy |
| **Community** | Sync | **LOT® Mail v1**: `/email to <Name>` from Log into Sync and the Cohort thread |

**Solution (updated):** the chain is one moment of self-care compressed upward, and as of today **every link has code or a spec on some branch**. A *coffee* note reaches the LOT-01 *widget*. Copying it into Log builds tenure for the *subscription* (one Chapter a month, one Basics issue a month). That runs in a terminal *design system* and a steel/COSMO® *style*, and it reaches the *community* through Mail and Sync. The **LOT® Robot Persons™** sit at the end: per the COSMO® robotics paper, a unit is the physical carrier of one person's verified LOT record, and the record is exactly the compressed Volume I that the Twelve Chapters produces at Month 12. LOT-01 is the first, smallest "robot person": it carries the note, not yet the person.

**Change since yesterday:** Coffee, Subscription and Community all moved. None of it is merged.

---

## 5. Recommended next actions (priority order)

1. **Pick the canonical lineage** (master vs `RgFfC`) and pause the routines writing to the other one (FLAG A).
2. **Commit `src/server/routes/device-api.ts`** on `brave-lamport-9u4xx1` before any merge (FLAG B).
3. **Merge one LOT® Mail branch** and close the other (FLAG C).
4. **Rename the colliding `LOT-SR-20261215-01` reports** (FLAG D).
5. Allow the three `lot-systems.com` hosts so this review can read the first node.
6. Add `usershipSince` to the user model, which unblocks the Twelve Chapters.

---
*Generated by the scheduled documentation review · LOT Systems Corporation*
