# LOT Session Report — 2026-12-24
## Daily Wiki Scan · Wiki v153 · QIE v166 · Every badge class and cohort layer explained

**Report ID:** LOT-SR-20261224-WIKI-v153
**Branch:** claude/quantum-engine-widgets-RgFfC
**Type:** Daily Wiki Maintenance · Scheduled routine "Wiki"
**Day:** 1217+ · **COSMO®:** Day 909

## SUMMARY
Scanned 12-23 06:10 → 12-24 06:10 UTC: 19 commits, 14 branches. Wiki v153 produced. Rendered wiki (`public/wiki.html`) carries §52–§54. Web nodes (lot-systems.com/about and the two sister nodes) not read from this environment; tenth consecutive run. Repository sources only.
The checkout began on a stale branch again (master line, wiki v87). Switched to the target before writing.

## DELTA v152 → v153
| Item | v152 | v153 |
|---|---|---|
| QIE | v165 | v166 (P238, Arch103, J100, Log-Widget Bridge) |
| Field Manual (About.tsx) | v165 | v165. Behind QIE (F22) |
| Patterns · Archetypes · Jobs | 237 · 102 · 99 | 238 · 103 · 100 |
| Badges, target line | 1,556 claimed · 1,352 in code | 1,587 claimed · 1,383 in code (Solstice v57, +31) |
| Sections | 51 | 54 |

## SHIPPED
- `docs/wiki/LOT-WIKI-v153.md` — TOC §52–§54. Delta block. §28 snapshot rewritten. §4, §6, §11, §14 headers synchronized.
  - §52 Log-Widget Bridge: P238, Arch103, J100, LOGBRIDGE:, honest notes.
  - §53 Field Intake 12-24: landed work, branch streams, graded findings, merge order with conflict table, puzzle read one step further, flags F1–F22.
  - §54 Glossary VI: 16 new terms. §54.1 every badge class explained with counts from code (1,383), Solstice contents, known limits. §54.2 cohort layers (physiological, behavioral, watch trio, bridge). §54.3 language rule.
- `public/wiki.html` — nav, headers, change log, §52–§54. Div balance 148/148, pre balance 89/89.
- Interface: already square, flat, no shadow, no gradient. No style change made. Purity kept by content: plain duty words.

## FINDINGS (from the 12-24 AI doc review and branch reports)
- CRITICAL (new): background jobs cannot run from master code. 48 of 50 functions in the scheduled-jobs file load data through a wrong path (`log.js.js`). Do not apply the one-line fix alone: it starts everything, including email to real members. S-2 decision (F20).
- CRITICAL: System tab crash on master (`dayMs`). Merge `charming-albattani-q0a9ym`. Newer `9m2yr4` is a rebuild and lacks part of that work.
- CRITICAL: weekly rebuild red, DigitalOcean token. Next run Sunday 12-27 21:00 UTC.
- HIGH: Ctrl+Enter within 7 s deletes the entry just saved (fixed on `youthful-ritchie-o926gv`). Memory Story freezes near 100 answers. Repository public with 78 restricted documents. No crisis-language check outside unmerged QI·46. 56 dependency vulnerabilities.
- MEDIUM: Log cleanup deletes real notes that contain "log record". LOT-01 definition phase ends 12-31. Offering date in the Field Manual (2027-01-25). Basics price $399 vs $100.
- NEW on target: server type check shows 39 errors before and after v166 (F21). Field Manual counters not synced to v166 (F22).
- PATTERN: about 160 branches per routine since June, none merged. Start from the newest branch of the line.

## NOT DONE
- No product code changed. Branch work is reported, not merged. Merging needs S-2 approval.
- Web nodes unreadable. Wiki text drawn from the repository only.
- Field Manual (About.tsx) not synced to v166. Product code, left for the engine routine.
- Badge lines (target and master) not reconciled; the 204 gap between codex and code still unexplained.
- Not verified here: live site, production database, the claims of each branch report. Findings are marked as reported.

## OPEN FLAGS
F1 deploy stalled (token) · F3 re-fork drift · F4 web nodes · F5 QIE lineages · F6 Basics leak check · F9 lag on master · F10 Mail design · F11 log event intake · F12 badge keys · F13 note ownership · F14 signal isolation · F15 price drift · F16 repository visibility · F17 crisis-language check · F18 proxy hop setting · F19 two codexes numbered v34 · F20 background jobs path · F21 server type errors · F22 FM counters.

## NEXT
1. Decide repository visibility. Replace `DIGITALOCEAN_ACCESS_TOKEN` before Sunday.
2. Merge `charming-albattani-q0a9ym`, then `youthful-ritchie-o926gv` (keep owner check).
3. Decide which background jobs run and who receives email. Then fix the path.
4. Sync Field Manual to QIE v166.
5. Allow lot-systems.com, institute. and brand. for the routine.
