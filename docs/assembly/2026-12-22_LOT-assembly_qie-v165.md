# LOT Self-Assembly Session Report
## QIE v165 — THE RATION ARC (L46-RATION)
**Date:** 2026-12-22 · **Branch:** claude/quantum-engine-widgets-RgFfC · **FM:** v165 · **Day:** 1215+

Full report: `docs/LOT-SR-20261222-QIE-v165.md`

| Item | Detail |
|------|--------|
| Patterns | P235 ration-check (RATIONCHK) · P236 reserve-floor (RESERVE) · P237 supply-continuity (SUPPLYCONT) |
| Archetype | Arch102 Ration Keeper (depleted/low) |
| Job | J99 daily-ration-pulse 19:00 UTC → ration_check |
| Audit | 0 orphan log events · 0 unwired jobs · 0 unlabelled patterns · 269 mapped dep nodes |
| Fix | intention_decay_notice was written and rendered but missing from API displayableEvents; fixed, audit now checks it |
| Cohorts | depleted energy covered by 5 of 102 archetype definitions (was 4); high 97, moderate 92 |
| Totals | 237 patterns · 102 archetypes · 99 jobs · FM v165 |
