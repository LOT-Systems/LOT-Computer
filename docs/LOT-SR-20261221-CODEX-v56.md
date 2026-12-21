# LOT-SR-20261221 · Badge Codex v56 — THE OBSERVATORY

**Date:** 2026-12-21 · **Run:** scheduled "Arcade" routine · **Branch:** `claude/quantum-engine-widgets-RgFfC`
**Badge Engine:** v46 · **+31 badges** (docs 1,525 → 1,556; code unique ids 1,321 → 1,352)

## 1. Mission
Account all badge/achievement systems, extend LOT as the RPG & Arcade of self-care (ASCII badges, word turns, easter eggs), produce PDF, test, deploy, push a full report.

## 2. Accounting (badge systems)
Source of truth = `BADGES` in `src/client/utils/badges.ts`, loaded and counted at runtime after v56.

| Category (code field)            | Count |
|----------------------------------|------:|
| word_turn                        | 513 |
| achievement_rpg                  | 313 |
| easter_egg (time + misc)         | 209 |
| secret_boss (hidden)             | 122 |
| pattern                          | 54 |
| mastery_tier / mastery           | 31 / 12 |
| behavioral                       | 30 |
| milestone                        | 28 |
| calendar_easter_egg / calendar_easter / calendar | 18 / 6 / 4 |
| achievement                      | 12 |
| **Unique ids total**             | **1,352** |

Rarity: common 85 · uncommon 301 · rare 424 · epic 223 · legendary 219 · mythic 54 · cosmic 46.

- Codex docs claim **1,556** after v56; code holds **1,352**. The **204 gap** is unchanged and unexplained (earlier doc tallies counted ids never merged to code). Recommend generating codex totals from `badges.ts`.
- Pre-existing: 27 duplicate object keys in `BADGES` (last wins). Category labels are inconsistent (`calendar`, `calendar_easter`, `calendar_easter_egg`; `mastery`, `mastery_tier`; `achievement`, `achievement_rpg`).
- Docs: `docs/badges/` holds codex v10–v56 (MD + PDF).

## 3. Shipped (v56 — THE OBSERVATORY)
Theme: self-care as stargazing — orbit = daily loop, eclipse = boss that passes, supernova = bonus stage.
- Word Turn v46 (12): star_gaze, telescope_aim, orbit_locked, eclipse_pass, nebula_cloud, light_year, moon_phase, zenith_reach, comet_pass, supernova_burst, dark_matter, signal_received
- Calendar v44 (3): galileo_day (Feb 15), sagan_day (Nov 9), hubble_day (Nov 20)
- Behavioral v40 (3): observatory_session (3+ words), eagle_landed (8:17 AM/PM), mercury_orbit (88-day streak)
- Achievement RPG v44 (6): observatory_entry / _class / _complete, cosmic_survey_arc, forty_six_engines_arc, observatory_opus
- Mastery v46 (4): lunar_month (30d streak), venus_year (225d), halley_return (1,826d), forty_six_registers [COSMIC]
- Secret Boss v43 (3, hidden): pale_blue_dot, golden_record, event_horizon

## 4. Open items from v55 closed this run
1. `ocean_wave` (not a BadgeType) removed from two arc lists -> that type error is gone.
2. `pi_minute` (v55) had no caller; now invoked from `runObservatoryCheckIn()` on every check-in.
3. v55 calendar/arc/mastery badges still have no award logic (only v56's do). Not done this run.

## 5. New award logic (not just definitions)
`checkObservatoryProgress()` awards the v56 arcs and masteries; `runObservatoryCheckIn()` is hooked into `runCheckInEasterEggs`; `runEngineWordTurns()` runs the new word/secret/session checks.
**Limitation:** streak and account-age come from a device-local ledger (localStorage), not server data; clearing storage or switching device resets them. `journalEntries` for `observatory_opus` must be passed by a caller; nothing passes it yet, so that badge is currently not earnable in the app.

## 6. Tests
- `tsc --strict` on `badges.ts` + `easter-eggs.ts`: **0 new errors**; remaining = the 27 pre-existing TS1117 duplicate keys. (Full project build not run: no `node_modules` in this container.)
- Node harness (compiled output, stubbed localStorage): **28/28 pass** — 12 word triggers, no false positive on plain text, 3 secrets, session, eagle_landed (20:17), 3 calendar dates, masteries, end-to-end `runJournalEasterEggs` -> observatory_complete / class / entry, cosmic_survey_arc, observatory_opus.
- PDF rendered (2 pages), visually checked; all glyphs present in the embedded font.

## 6b. Deploy
Pushed to `claude/quantum-engine-widgets-RgFfC` (and mirrored to `claude/cool-hypatia-4qwpw1`). No server/production deploy was performed from this container.

## 7. Next engine candidates (v57)
THE ARENA (bout/champion/training; Brené Brown Nov 18, Bruce Lee Nov 27, Ali Jan 17) · THE LIBRARY OF BABEL (Borges Aug 24, Le Guin Oct 21) · wire v55 arcs/masteries; reconcile the 204 gap; dedupe `BADGES`.

## Files
`src/client/utils/badges.ts`, `src/client/utils/easter-eggs.ts`, `scripts/badge_v56_data.py`, `scripts/apply_badge_v56.py`, `scripts/generate_badge_pdf_v56.py`, `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v56.md`, `docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v56.pdf`, `docs/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v56.pdf`, this report.
