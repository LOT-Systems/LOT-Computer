# LOT® AI — Daily Documentation & Brand Review
**Date:** 2026-12-09 · **Run:** scheduled (automated) · **Branch:** `claude/practical-galileo-w6k1rq`
*LOT® AI — Self-care, delivered.™*

---

## 0. Run status — READ FIRST

| Source | Status |
|---|---|
| https://institute.lot-systems.com (first node) | **BLOCKED** — proxy 403 / DNS not resolvable from this cloud session |
| https://lot-systems.com/about | **BLOCKED** — same |
| https://brand.lot-systems.com | **BLOCKED** — same |
| Repository `LOT-Systems/LOT-Computer` | Read OK |

**Action needed:** add `lot-systems.com`, `institute.lot-systems.com` and `brand.lot-systems.com`
to this environment's allowed network domains (claude.ai/code → environment settings → network
access; see https://code.claude.com/docs/en/claude-code-on-the-web). Until then, this review
covers the repository only and cannot detect changes published on the websites.

---

## 1. Repository state

- Latest commit on `master`: `9f2b88c` — *LOT-SR-20261117 · Badge Codex v33 THE ARCANE TERMINAL · 812→843 badges* (2026-11-17).
- **No commits for 22 days** (2026-11-17 → 2026-12-09).
- Current documented versions: LOT-WIKI-v88 (per SR-20261117; latest file in `docs/wiki/` is v87),
  Badge Codex v33 (843 badges), QIE / FM v113.
- This is the first daily review file; no prior review to diff against.

## 2. Papers & resources in repo (current canon)

| Doc | Key point |
|---|---|
| `docs/corporate/LOT-AI-PRODUCT-BRIEF.md` (v1.0, Jun 2026) | LOT® AI = public face of the Quantum Intent Engine. Core loop **LOG → OBSERVE → COMPRESS → ASK → COMPRESS AGAIN**. Weekly Story-Report exported via `GET /api/story/latest`, `/api/story/:week_id` to Humanoid Robot, Vehicle, Dashboard. |
| `docs/corporate/LOT_ROBOTICS_COSMO.md` (May 2026) | COSMO® robotics line (founded 1 Jul 2024). Robot carries the owner's behavioral profile (52 patterns, 16 archetypes); **no verified LOT profile → no activation**. |
| `docs/corporate/LOT_FMCG_SUBSCRIPTION_PLAN_2027.md` | Usership $1,188/yr digital; Basic Essentials $4,788/yr physical; $99/mo add-ons. **Milestone: 100 annualized users by 2026-12-31.** |
| `docs/corporate/LOT_DESIGN_LAB_SUMMER_2026.md` | Design Lab commission — "Future Design — 4D UI". |
| `docs/LOT-SR-20261117-CODEX-v33.md` | Latest session report: badge engine positions LOT as "RPG & Arcade of self-care". |

## 3. LOT® AI "programming language" & ecosystem

- The repository does **not** document a LOT® AI programming language. LOT® AI is described as a
  product/intelligence layer (QIE), not a language. If a language spec exists, it lives on the
  websites (unreachable) — please confirm or add it to `docs/`.
- No new features since 2026-11-17. Most recent change: +31 badges (alchemy/magic vocabulary).

## 4. The puzzle — Coffee → Widget → Subscription → Design System → Style → Community

My reading, using what the repo contains:

| Step | Meaning in LOT® | Repo evidence |
|---|---|---|
| **Coffee** | The daily self-care ritual: a small, logged moment | LOG step of the compression loop; recipe/ritual suggestions (`src/server/utils/memory/recipe-suggestions.ts`) |
| **Widget** | The ritual shows up as a widget in LOT Computer | 30+ widgets in `src/client/components/*Widget.tsx` |
| **Subscription** | The habit becomes Usership (digital) → Basic Essentials (physical refills: "self-care, delivered") | FMCG Plan 2027 |
| **Design System** | Members live inside one consistent LOT® Design System | brand.lot-systems.com (unreachable), Benchmark Color System doc |
| **Style** | COSMO® Style: the design system shown as personal style, and carried into robots | LOT_ROBOTICS_COSMO.md |
| **Community** | Cohorts of people with shared patterns | `CohortConnectWidget`, `cohort-chat-catalyst.ts` |

**Answer:** it is the **user-lifecycle funnel**. A cup of coffee (one logged moment) becomes a
widget, then a habit, then a paid delivery, then an identity (design + style), then a community.
Each step compresses the one before it, just as the LOG → ASK loop does. It is the product's own
mechanic applied to the business.

**LOT® Robot Persons™:** the term does not appear anywhere in the repository. The closest
capability is a COSMO® unit as a "robot person": it is bound to one verified human profile and
anchored weekly by the Story API. No change detected. **Recommendation:** add a canonical doc
(e.g. `docs/corporate/LOT_ROBOT_PERSONS.md`) so the trademarked term has a source of truth.

## 5. Flags for current projects & integrations

1. **Network allowlist missing.** The daily brand/website review cannot run as intended (see §0).
2. **2026-12-31 milestone in 22 days.** The FMCG plan targets 100 annualized users. Nothing in the
   repo tracks progress toward it.
3. **Repo inactive for 22 days.** The wiki file for v88 is referenced but not present (`docs/wiki/` stops at v87).
4. **Terminology gaps.** "LOT® AI programming language" and "Robot Persons™" are not defined in the
   repo. Any integration (Story API consumers, robotics) has no spec to code against.
5. **Story API contract** (`/api/story/*`) is the only documented robot/vehicle integration point.
   No changes, so no breaking risk today.

---
*Next run: diff against this file. Once the domains are allowlisted, add website content hashes for change detection.*
