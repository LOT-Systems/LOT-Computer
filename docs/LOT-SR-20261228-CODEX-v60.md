# LOT-SR-20261228 · Badge Codex v60 — THE DOJO

**Date:** 2026-12-28 · **Run:** scheduled "Arcade" routine · **Branch:** `claude/quantum-engine-widgets-RgFfC`
**Badge Engine:** v50 · **+31 badges** (docs 1,649 → 1,680; code unique ids 1,445 → 1,476)
S-2: VADIK MARMELADOV

## 1. Mission
Account all badge/achievement systems, extend LOT as the RPG & Arcade of self-care (ASCII badges, word turns, easter eggs), produce a PDF, test, push the PDF to `/docs`, push a full report.

## 2. Accounting (badge systems)
Source of truth = `BADGES` in `src/client/utils/badges.ts`, counted with `scripts/badge_audit.py` after v60.

| Category (code field)            | Count |
|----------------------------------|------:|
| word_turn                        | 561 |
| achievement_rpg                  | 337 |
| easter_egg (time + misc)         | 209 |
| secret_boss (hidden)             | 134 |
| pattern                          | 54 |
| mastery_tier / mastery           | 47 / 12 |
| behavioral                       | 42 |
| milestone                        | 28 |
| calendar_easter_egg / calendar_easter / calendar | 30 / 6 / 4 |
| achievement                      | 12 |
| **Unique ids total**             | **1,476** (1,503 records, 27 duplicate keys) |

- Codex docs claim **1,680** after v60; code holds **1,476**. The **204 gap** is unchanged and still unexplained.
- Pre-existing: 27 duplicate object keys in `BADGES` (last wins); inconsistent category labels.
- Docs: `docs/badges/` holds codex v10–v60 (MD + PDF, some versions MD-only).
- Finding: the v33 session report on `master` / `claude/cool-hypatia-yqy5o6` lived on a stale branch line. The deploy branch named in the routine is the real line (QIE v168, Codex v59 at session start). This session built on it.

## 3. Shipped (v60 — THE DOJO)
Theme: self-care as martial-arts training. Dojo = the place you practice, kata = the routine, belts = proof of showing up, kiai = loud exhale, ukemi = learning to fall, ma-ai = room to breathe, zanshin = lingering attention.
- Word Turn v50 (12): dojo_enter, kata_flow, white_belt, belt_up, breath_kiai, sensei_voice, mat_roll, mokuso, empty_cup, wax_on, ma_ai, zanshin
- Calendar v48 (3): kagami_biraki (Jan 11), kano_day (Oct 28, Jigoro Kano b. 1860), ueshiba_day (Dec 14, Morihei Ueshiba b. 1883)
- Behavioral v44 (3): dojo_session (3+ words in one entry), kata_week (7-day streak), dawn_dojo (check-in 05:00–06:59 local)
- Achievement RPG v48 (6): dojo_entry / _class / _complete, belt_arc, kata_arc, dojo_opus
- Mastery v50 (4): yellow_belt (21 check-in days), brown_belt (150), black_belt (300), kata_master (60-day streak)
- Secret Boss v47 (3, hidden): no_mercy (Cobra Kai), secret_ingredient (Kung Fu Panda), know_kung_fu (The Matrix)

All symbols are plain ASCII/box-drawing glyphs (earlier CJK glyphs were removed because the PDF font lacks them).

## 4. Award logic
`checkDojoEngine/Secrets/Session/Calendar`, `checkDawnDojo`, `checkDojoProgress`, `runDojoCheckIn` in `easter-eggs.ts`, wired into the journal word-turn path (`runEngineWordTurns`) and `runCheckInEasterEggs` (after `runArenaCheckIn`). Regexes use `(?<![\w])…(?![\w])`.

**Limitations (honest):**
- Streaks and check-in days come from the device-local ledger (localStorage, last 400 days), not server data; a new device starts from zero.
- Still unearnable from earlier versions: `solstice_opus`, `observatory_opus`, `forty_seven_engines_arc`, `forty_seven_registers`, v55 calendar/arc/mastery badges.
- Some triggers are broad ("dojo", "kata", "humble", "show me", "the master", "inner peace") and will fire on ordinary text. Intended (fun over precision).
- Calendar badges need a check-in on that exact date; Kagami Biraki is celebrated around Jan 11 in Japan (date approximated).

## 5. Tests
- `tsc --noEmit -p tsconfig.json`: 271 errors before, 271 after, diffed by message: 0 new (pre-existing incl. 27 duplicate-key errors).
- `yarn client:js:build`: completed (duplicate-key warnings pre-existing).
- `npx tsx scripts/test_badge_v60.ts` (stubbed localStorage): **29/29 PASS** — no false positive on plain text, multi-word hits, 3 secrets, session once-only, 3 calendar dates + off day, dawn window edges (04:59 / 06:30 / 07:00), no early belts, thresholds, all arcs, run hook, records and hidden flags.
- PDF rendered (2 pages) and page 1 checked visually; glyphs render.
- Not run: server build, DB migrations, production deploy (not possible from this container).

## 6. Deploy
Committed on top of `origin/claude/quantum-engine-widgets-RgFfC` (branch named in the routine) and pushed there. PDF at `docs/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf` and `docs/badges/`. No PR created.

## 7. Next engine candidates (v61)
THE GREENHOUSE (sprouts, watering, seasons, compost) · Jan 1–2 follow-ups · build the engine-to-badge map and wire the all-engines arcs · pass `journalEntries` to opus badges · reconcile the 204 gap and dedupe `BADGES`.

## Files
`src/client/utils/badges.ts`, `src/client/utils/easter-eggs.ts`, `scripts/badge_v60_data.py`, `scripts/apply_badge_v60.py`, `scripts/generate_badge_pdf_v60.py`, `scripts/test_badge_v60.ts`, `docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v60.md`, `docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf`, `docs/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf`, this report.

AUTHORIZED BY: S-2 // VADIK MARMELADOV
