# LOT Session Report — 2026-12-28
## Daily Wiki Scan · Wiki v156 · QIE v168 · Badge v59

**Report ID:** LOT-SR-20261228-WIKI-v156
**Branch:** claude/quantum-engine-widgets-RgFfC
**Type:** Daily Wiki Maintenance · Scheduled routine "Wiki"
**Day:** 1221+ · **COSMO®:** Day 913

## SUMMARY
The checkout began on a stale branch (`amazing-turing-yfx0jt`, wiki v87 line). Switched to the target (v155) before writing. Scanned all remote branches; 21 commits since the last wiki pass (12-27 06:15 UTC). Read in full: the 12-28 AI documentation review, LOT-SR-20261228-01 and -02. Others read by commit subject. Web nodes (lot-systems.com/about) answered HTTP 403 again: this environment's network settings block them. Repository sources only.

## DELTA v155 → v156
| Item | v155 | v156 |
|---|---|---|
| QIE / Field Manual | v168 | v168 (no engine change on target) |
| Patterns · Archetypes · Jobs | 240 · 105 · 102 | unchanged |
| Badges in code | 1,445 | 1,445 (no badge code changed) |
| Sections | 60 | 63 |
| Day · COSMO® | 1220+ · 912 | 1221+ · 913 |

## SHIPPED
- `docs/wiki/LOT-WIKI-v156.md` — §61 Widget Health Run (six crash faults, SITREP, data repairs, open decisions). §62 Field Intake 12-28 (twelve areas, flags F35–F40, merge order, puzzle). §63 Glossary IX (22 terms, badge classes, cohorts, language rule). Header, delta, §28 snapshot synced.
- `public/wiki.html` — nav, banner, footer, change log, §61–§63. §14 label corrected to Badge v59. Div balance 166/166, pre 125/125. 63 sections, no script errors.
- Interface: square, flat, no shadow, no gradient. No style change; no branch touched a stylesheet.

## FINDINGS (as reported unless stated)
- CRITICAL: System tab crash probably live for members (F35). Last four rebuilds deployed 98971f2.
- CRITICAL: weekly rebuild failed 15 times in a row, DigitalOcean 401 (F1).
- HIGH: `bbzgom` lets a member change another's note (F36). Do not merge in place of `odjwif`.
- MEDIUM: migrations not run by `app.yaml` (F37). Badge v33 "843" is documents only (F38). Duplicate P152 on `upbeat-curie-3xdx9b` (F39). Two routines wrongly report the target branch gone (F40).
- Carried: F29 (Benchmark counts entries and days) and F30–F34.

## NOT DONE
- No product code changed. Nothing merged; merging needs S-2 approval.
- Web nodes unread. Branch claims not re-run. Server type errors on the target (39) not re-run.
- Counts for badge classes carried from v155; no badge code changed.
- The 204 badge gap remains unexplained.

## OPEN FLAGS
F1 F3–F6 F9–F21 F23–F27 F29–F37 F39 F40 (F28 closed; F38 stated above).

## NEXT
1. Merge `odjwif`, then `8myslq` (`-X theirs`). Replace `DIGITALOCEAN_ACCESS_TOKEN`. Run the rebuild and `yarn migrations:up`.
2. Test as a Usership member: Log, Settings, System.
3. Decide F29. Confirm or remove the Jan 25, 2027 offering date.
4. Allow lot-systems.com, institute. and brand. for this routine.
