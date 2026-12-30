# LOT-SR-20261230 · Badge Codex v61 — THE GREENHOUSE

**Date:** 2026-12-30 · **Run:** scheduled "Arcade" routine · **Branch:** `claude/quantum-engine-widgets-RgFfC`
**Badge Engine:** v51 · **+31 badges** (docs 1,680 → 1,711; code unique ids 1,476 → 1,507)
S-2: VADIK MARMELADOV

## 1. Mission
Account all badge/achievement systems, extend LOT as the RPG & Arcade of self-care (ASCII badges, word turns, easter eggs), produce a PDF, test, push the PDF to `/docs`, push a full report.

## 2. Accounting (badge systems)
Source of truth = `BADGES` in `src/client/utils/badges.ts`, counted with `scripts/badge_audit.py` after v61.

| Category (code field)            | Count |
|----------------------------------|------:|
| word_turn                        | 573 |
| achievement_rpg                  | 343 |
| easter_egg (time + misc)         | 209 |
| secret_boss (hidden)             | 137 |
| pattern                          | 54 |
| mastery_tier / mastery           | 51 / 12 |
| behavioral                       | 45 |
| calendar_easter_egg (+ legacy calendar labels) | 33 (+10) |
| milestone                        | 28 |
| achievement                      | 12 |
| **Unique ids total**             | **1,507** (1,534 records, 27 duplicate keys) |

- Codex docs claim **1,711** after v61; code holds **1,507**. The **204 gap** is unchanged and unexplained.
- Pre-existing: 27 duplicate object keys in `BADGES` (last wins); inconsistent category labels.
- Branch note: the session started on `claude/cool-hypatia-zjrdrn`, which was 187 commits behind the deploy branch (Codex v33 vs v60). Work was rebuilt on `origin/claude/quantum-engine-widgets-RgFfC`, the real line.

## 3. Shipped (v61 — THE GREENHOUSE)
Theme: self-care as tending a greenhouse. Sow = begin, water = routine, prune = let go, repot = outgrow, dormancy = rest, harvest = reward.
- Word Turn v51 (12): greenhouse_enter, seed_tray, sprout_up, watering_can, green_thumb, photosynth, compost_turn, prune_back, repot_it, slow_bloom, dormancy, first_harvest
- Calendar v49 (3): burbank_day (Mar 7, Luther Burbank b. 1849), may_day_grow (May 1), world_env_day (Jun 5)
- Behavioral v45 (3): greenhouse_session (3+ words in one entry), grow_fortnight (14-day streak), golden_hour_grow (check-in 16:00–17:59 local)
- Achievement RPG v49 (6): greenhouse_entry / _class / _complete, seasons_arc, tended_arc, greenhouse_opus
- Mastery v51 (4): sapling_tier (30 check-in days), young_tree (120), old_oak (365), evergreen_90 (90-day streak)
- Secret Boss v48 (3, hidden): audrey_two (Little Shop of Horrors), i_am_groot, mars_botanist (The Martian)

All symbols are plain ASCII/box-drawing/DejaVu glyphs; none use `{}` (it breaks `badge_audit.py`).

## 4. Award logic
`checkGreenhouseEngine/Secrets/Session/Calendar`, `checkGoldenHourGrow`, `checkGreenhouseProgress`, `runGreenhouseCheckIn` in `easter-eggs.ts`, wired into the journal word-turn path (`runEngineWordTurns`) and `runCheckInEasterEggs` (after `runDojoCheckIn`). Regexes use `(?<![\w])…(?![\w])`.

**Limitations (honest):**
- Streaks and check-in days come from the device-local ledger (localStorage, last 400 days), not server data; a new device starts from zero. `old_oak` (365) fits inside the 400-day window but leaves little slack.
- Some triggers are broad ("greenhouse", "my plants", "fern", "bloom", "harvest", "trim the", "botanist", "groot") and will fire on ordinary text. Intended (fun over precision).
- Calendar badges need a check-in on that exact date.
- Earlier-version badges still unearnable: `solstice_opus`, `observatory_opus`, `forty_seven_engines_arc`, `forty_seven_registers`, v55 calendar/arc/mastery badges.

## 5. Tests
- `npx tsx scripts/test_badge_v61.ts` (stubbed localStorage): **33/33 PASS** — no false positives on plain text, inflections (sowed/pruned/composted), no match on "I drank water" or "rebloomed budget", 3 secrets, session once-only, 3 calendar dates + off day, golden-hour edges (15:59 / 17:30 / 18:00), tier thresholds, all arcs, run hook, records and hidden flags, Dojo engine still works.
- `npx tsx scripts/test_badge_v60.ts`: 29/29 PASS (no regression).
- Two bugs caught and fixed by the harness before commit: `sowed` and `composted` not matching.
- `tsc --noEmit`: **not meaningful** here. `node_modules` is absent in this container, so only 13 environment errors (missing @types) appear, identical before and after. Both edited files transpile and run under tsx. Client bundle build not run.
- PDF rendered (2 pages), both pages checked visually; glyphs render.
- Not run: server build, DB migrations, production deploy (not possible from this container).

## 6. Deploy
Committed and pushed to `claude/quantum-engine-widgets-RgFfC` (the branch named in the routine). PDF at `docs/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf` and `docs/badges/`. No PR created.

## 7. Next engine candidates (v62)
THE LIGHTHOUSE / THE TAVERN (rest stops, quests) · Jan 1–2 follow-ups · build the engine-to-badge map and wire the all-engines arcs · pass `journalEntries` to opus badges · reconcile the 204 gap and dedupe `BADGES` · run a real `yarn install` + full tsc/build in CI.

## Files
`src/client/utils/badges.ts`, `src/client/utils/easter-eggs.ts`, `scripts/badge_v61_data.py`, `scripts/apply_badge_v61.py`, `scripts/generate_badge_pdf_v61.py`, `scripts/test_badge_v61.ts`, `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v61.md`, `docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf`, `docs/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf`, this report.

AUTHORIZED BY: S-2 // VADIK MARMELADOV
