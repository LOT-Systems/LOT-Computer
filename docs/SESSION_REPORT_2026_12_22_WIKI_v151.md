# LOT Session Report — 2026-12-22
## Daily Wiki Scan · Wiki v151 · FM v164 · Badge Codex v56

**Report ID:** LOT-SR-20261222-WIKI-v151
**Branch:** claude/quantum-engine-widgets-RgFfC
**Type:** Daily Wiki Maintenance · Scheduled routine "Wiki"
**Day:** 1215+ · **COSMO®:** Day 907

## SUMMARY
Scanned 12-21 06:10 → 12-22 06:10 UTC: 28 commits, 15 branches. Wiki v151 produced. Rendered wiki (`public/wiki.html`) carries §46–§48. Web nodes (lot-systems.com/about) refused by the agent proxy (403) — eighth consecutive run. Repository sources only.
The checkout began on a stale branch again (v87 line). Switched to the target before writing.

## DELTA v150 → v151
| Item | v150 | v151 |
|---|---|---|
| Field Manual / QIE | v163 | v164 (P232–P234, Arch101, J98, L45-MUSTER) |
| Patterns · Archetypes · Jobs | 231 · 100 · 97 | 234 · 101 · 98 |
| Dep nodes (audited) | 263 | 266 |
| Badges | 1,525 claimed · 1,321 in code | 1,556 claimed · 1,352 in code |
| Sections | 45 | 48 |

## SHIPPED
- `docs/wiki/LOT-WIKI-v151.md` — TOC §46–§48. Delta block. §28 snapshot rewritten to v164. §4, §11, §14 headers synchronized.
  - §46 Muster Arc (patterns, archetype, job, audit table, gate).
  - §47 Field Intake 12-22: landed work · 12 branch streams · graded review findings · merge order · flags F1–F15 · interface rules.
  - §48 Glossary IV, with §48.1 badge classes in full (counts sum to 1,352, rarity bands, hidden-class rules, claimed-vs-code gap) and §48.2 cohorts in full (physiological, behavioral, watch pair, chain detection).
- `public/wiki.html` — nav, headers, change log, §46–§48. Div balance 136/136, pre balance 63/63.

## FINDINGS (from the 12-22 AI doc review and branch reports)
- CRITICAL: master crashes the System tab for returning users (`dayMs`). Last good production build (09-13) already contained it. Production state unconfirmed.
- CRITICAL: weekly rebuild failed 14 runs in a row since 09-20. Latest cause: DigitalOcean token rejected (401). Replaces the doctl version theory.
- HIGH: no owner check on `PUT /logs/:id` on master. Fix on `youthful-ritchie-gqlcvn`.
- HIGH: stored signals not keyed by account (shared device risk). No fix yet.
- HIGH: 37 production dependency vulnerabilities, 1 critical.
- MEDIUM: price drift (Usership $50 vs $99; Basics $399 vs $100). Public-offering target date in the Field Manual to confirm or remove.
- Badge count: codex 1,556 vs code 1,352. Gap of 204 still unexplained. 27 duplicate keys.
- Mail has two designs on two branches (`lot_emails` and `direct_messages`). Pick one.

## NOT DONE
- No product code changed. Branch work is reported, not merged. Merging needs S-2 approval.
- Web nodes unreadable. `institute.` and `brand.` nodes also blocked.
- DigitalOcean token not replaced (needs repository secret access).
- 27 duplicate badge keys not removed.
- Interface refinement limited to doctrine (§47.6): the rendered wiki was not restyled this run.

## OPEN FLAGS
F1 deploy stalled (token) · F3 re-fork drift · F4 web nodes · F5 QIE lineages · F6 Basics leak check · F9 lag on master · F10 Mail retention and design · F11 log event intake · F12 badge keys · F13 note ownership · F14 signal isolation · F15 price drift.

## NEXT
1. Replace `DIGITALOCEAN_ACCESS_TOKEN`.
2. Merge `charming-albattani-k2mx4n` (or cherry-pick `9ae89ef6f`) to clear the crash; then the owner check.
3. Decide prices and the Mail design.
4. Allow lot-systems.com, institute.lot-systems.com, brand.lot-systems.com for the routine.
5. Generate codex badge totals from code.
