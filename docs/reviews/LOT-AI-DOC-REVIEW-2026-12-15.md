# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-15 · **Run:** scheduled routine "LOT® AI documentation review"
**Branch:** `claude/practical-galileo-slwz1b` · **Base commit:** `9f2b88c` (master)

*LOT® AI — Self-care, delivered.™*

---

## 0. Source coverage

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **NOT REACHED**: the host is not on this cloud session's network allowlist |
| https://lot-systems.com/about | **NOT REACHED**: same reason |
| https://brand.lot-systems.com | **NOT REACHED**: same reason |
| Repository `docs/`, `src/` | Reviewed |

**Action needed:** add `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com` to the environment's allowed network domains (claude.ai/code → environment settings). Until then, this review only covers what is in the repository. Nothing below reflects the live websites.

---

## 1. What changed since the last activity

Since 2026-08-05 there has been **one commit** on master:

- `9f2b88c` (2026-11-17): **Badge Codex v33, "THE ARCANE TERMINAL"**, 812 → 843 badges (+31, alchemy/magic vocabulary).
  Files: `docs/LOT-SR-20261117-CODEX-v33.md`, `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v33.md`.

Nothing else has changed in the LOT® AI product brief (v1.0, June 2026), the style guide, the COSMO® robotics paper (May 2026), or the FMCG subscription plan.

---

## 2. Flags affecting current projects or integrations

### FLAG 1 (HIGH): Badge Codex v33 is documented but was never implemented
The v33 session report says `badges.ts` grew to 8,560 lines (+411) and `easter-eggs.ts` to 2,793 lines (+76), and that `docs/LOT_BADGE_CODEX_v33.pdf` was produced. That is not what the repository shows:

| Claim | Actual |
|---|---|
| `src/client/utils/badges.ts` 8,560 lines | **8,149 lines** |
| `src/client/utils/easter-eggs.ts` 2,793 lines | **2,717 lines** |
| `arcane_signal`, `long_spell`, `paracelsus_key`, `emerald_tablet`… in code | **0 occurrences** |
| `docs/LOT_BADGE_CODEX_v33.pdf` | **missing** |
| Latest RPG badges in code | still v32 (`twenty_two_engines_arc`, `twenty_two_registers`) |

The commit touched only the two `.md` files. In the live app, users still have 812 badges, not 843. **Recommendation:** either implement v33 in `badges.ts`/`easter-eggs.ts` on a branch, or mark the codex as "SPEC, NOT SHIPPED".

### FLAG 2 (MEDIUM): Mistakes inside the v33 report
- The "Badge Engine Progression" table labels the engines v17–v23, but the codex versions are v27–v33 (v23 is the Word Turn engine number, not the codex number).
- "WIKI: v87 (last full scan)" sits under a header that says LOT-WIKI-v88. No `LOT-WIKI-v88.md` exists. The newest wiki is `docs/wiki/LOT-WIKI-v87.md`.

### FLAG 3 (MEDIUM): The Story API in the docs doesn't match the code
`docs/corporate/LOT-AI-PRODUCT-BRIEF.md` documents these endpoints:
`GET /api/story/latest`, `GET /api/story/:week_id`, `POST /api/story/:week_id/export`.
The code has `GET /memory/story` (`src/server/routes/api.ts:2610`) and a client call to `POST /api/story` (`src/client/queries.ts:914`). No `/latest`, `/:week_id` or `/export` routes exist. Any robot, vehicle or dashboard integration built from the brief will fail.

### FLAG 4 (MEDIUM): The 2026 subscription milestone deadline is 16 days away
`LOT_FMCG_SUBSCRIPTION_PLAN_2027.md`, Phase 1: **100 active annualized users by 2026-12-31** (90 digital at $1,188/yr, 10 physical at $4,788/yr). The repository has no tracking of this target. The pricing is consistent: Usership is $99/mo in the product brief and $1,188/yr in the plan.

### FLAG 5 (LOW): Names in the review brief that the repository doesn't use
- **"LOT® AI programming language"**: no document in the repo describes LOT® AI as a programming language. The product brief defines it as "the public product face of the Quantum Intent Engine", a behavioral intelligence layer. If a language spec exists, it lives only on the web nodes this run couldn't reach.
- **"LOT® Robot Persons™"**: this term appears nowhere in the repo. The closest material is the COSMO® Robotics paper (`docs/corporate/LOT_ROBOTICS_COSMO.md`, "soul transfer"; a unit without a verified LOT profile does not activate) and the "LOT® Humanoid Robot" Story API recipient in the product brief.
- The brief's internal-to-public mapping table is out of date: it lists P1–P86+ and Arch1–Arch29+, while the system state is **P1–P151 and 51 archetypes** (QIE v113).

---

## 3. LOT® AI ecosystem: current state (from the repo)

```
QIE PATTERNS   151 (P1–P151, QIE v113)     ARCHETYPES   51
FIELD MANUAL   v113                         WIKI         v87
BADGES (doc)   843 (Codex v33)              BADGES (code) 812 (v32)
WORD TURNS     v23 doc / v22 code           COSMO®       869+ days (as of 2026-11-17)
```

- **Core mechanic:** LOG → OBSERVE → COMPRESS → ASK → COMPRESS AGAIN. One question at a time, no unprompted notifications.
- **Tiers:** R&D $15/mo · Usership $99/mo · Legacy $3,564/3y · Admin $11,000/9y. The 2027 plan adds Basic Essentials (physical FMCG) at $399/mo, plus $99/mo modules (Basics, Kids, Home).
- **Design system** (`docs/technical/LOT-STYLE-GUIDE.md`): opacity hierarchy, clickable label cycling, context-aware widgets, privacy split (client-side, encrypted server-side, never stored). Unchanged since mid-2026.
- **Pending roadmap** (from the v33 report): LOT-WIKI-v88 sync, QIE v114 (P152–P154, Arch52, J49), Badge Engine v34 "THE DREAM LABORATORY".

---

## 4. The puzzle: Coffee → Widget → Subscription → Design System → Style → Community

This reading is reconstructed from the repository only. The web nodes could not be checked.

| Step | What it is in LOT | Where it lives |
|---|---|---|
| **Coffee** | The smallest everyday ritual and the first data point. "Tea vs coffee" is the canonical **Week 1 surface signal**, and typing "coffee" unlocks the **■·■ Fuel Protocol** badge | `api.ts:2334` (Tea/Coffee/Water options), `About.tsx:1174`, `:2072`; Memory Engine `beverage` category |
| **Widget** | The ritual shows up as a context-aware widget question: right time, one question | `docs/technical/WIDGETS.md`, style guide §"Context-Aware Widget Philosophy" |
| **Subscription** | Repeated rituals turn into Usership ($99/mo), and in 2027 into a physical refill subscription (Basic Essentials) that literally delivers the essentials | Product brief "Paid Tiers", FMCG Plan 2027 |
| **Design System** | Subscribed users live inside the LOT Design System: widgets, labels, opacity, timing | `LOT-STYLE-GUIDE.md`, `brand.lot-systems.com` |
| **Style** | The COSMO® Style layer: the brand expression and the robotic embodiment carrying the user's behavioral signature | `LOT_ROBOTICS_COSMO.md` |
| **Community** | Individual signal folds into collective Sync, without sharing private logs | Product brief "Community Sync & LOT® Email" |

**Solution:** this is the LOT® AI compression loop applied to the business. A single cup of coffee (one logged moment) is compressed into a widget question, then into a subscription habit, then into a system, a style, and finally a community. In one line: *"Self-care, delivered."* starts as a sip and ends as a society. Robot Persons sit at the Style/Community boundary: a COSMO® unit is the community's physical carrier of one person's verified behavioral record.

**Change since the last review:** none in the repo. No step of this flow was touched in the past 4 months.

---

## 5. Recommended next actions

1. Allow the three `lot-systems.com` hosts in the environment so future runs can read the first node.
2. Fix FLAG 1: ship the v33 code, or label the codex "unshipped".
3. Fix FLAG 3: align the Story API in the brief with `/memory/story`, or implement the documented routes.
4. Bump the product brief's mapping table to P1–P151 and Arch1–Arch51.
5. Decide where the 100-user / 2026-12-31 milestone is tracked.

---
*Generated by the scheduled documentation review · LOT Systems Corporation*
