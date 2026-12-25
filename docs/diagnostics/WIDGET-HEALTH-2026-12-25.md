# LOT® Widget Health: 2026-12-25

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-rwjcv4`.
Merges the runs of 12-22, 12-23 and 12-24. Merge this one; it replaces all three.

## 1. Needs you

1. **Merge this branch.** Master has two serious faults, both reproduced today and both fixed here:
   - The System tab crashes ("dayMs is not defined") for a user with stored Quantum Intent signals.
   - Any logged-in user can edit or delete another user's note if they have its id.
2. **Decide who may use `/admin-api`.** Any Usership member can list other members with email, phone, address and Stripe customer id. Confirmed today with a non-admin test account. A code comment says Usership access is intended, so it was not changed. The same access covers other members' AI summaries, log cleanup and running migrations (read in code).
3. **Decide whether the `admin` tag should work.** Tags are stored in lowercase, but the admin check looks for `Admin`, so the tag grants nothing. Only emails in `ADMIN_EMAILS` count as admin. Fixing it would give admin rights to everyone holding the tag, so check that list first.

Production was not checked: this environment has no access to it. If it runs master, it has these faults.

## 2. Why this repeats

This routine runs almost daily, each time from master, on its own branch. None of the recent branches were merged, so each run finds the same faults. The 12-23 and 12-24 runs also split: 12-24 had the note fix but not the crash, privacy and rate-limit work of 12-23. This branch holds both.

## 3. Test results

Local Postgres, production build, headless Chromium, synthetic users. Not tested on a phone, by ear, with a live AI engine, or on real data.

| Check | Master | This branch |
|---|---|---|
| System tab, paid user, 500 signals | whole tab crashes | loads, 72 labels |
| System tab, new paid user, no signals | not run | loads, 63 labels |
| System tab, free user, 500 signals | not run | loads, 13 labels |
| Another user edits / deletes a note | both succeed | both refused (404) |
| Two accounts on one browser | not run | 7 of 7 pass |
| Log API test | 1 of 9 pass | 9 of 9 pass |
| `app.js` minified / gzip | 730 / 185 KB | 535 / 134 KB |
| Client type errors | 104 | 93, none new |

Most of master's log API failures are features it does not have yet; two are the note fault.

On this branch:

- Median click to paint: 1 to 29 ms on Users online, Astrology, Mirror and Breathe. Several browsers ran at once, so treat these as upper estimates.
- Breathe adds 1 to 3 ms of script per second.
- No failed API calls or broken widgets on the three System tab loads.
- Log, Settings, Sync, Portrait, About and Status opened without a crash.
- A paid System tab load makes about 63 requests against a limit of 100 per minute.

## 4. What changed today

- Combined the two lines of work and removed code that both had added.
- **Number widget:** it no longer records signals. It ticks by itself, so those were not user activity.
- **New test:** `scripts/tests/log-api.cjs` covers note ownership, filtered reads, export and the usage counts.

The fixes carried over are described in the 12-22 and 12-23 reports in this folder and in `docs/LOT-SR-20261224-WIDGET-HEALTH.md`.

## 5. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Three repeatable tests in `scripts/tests` |
| LOT® AI, Quantum Intent Engine, Memory | Memory requests carry the user's state. AI replies not tested. |
| Story | Reads real notes, answers and self-care. Code only, not run. |
| System tab, Portrait | Both load |
| Context in the Log | Weather, time and users online are saved with each entry. No single military-format line yet. |
| Monk lifestyle, transparency | Users can export their full log. They cannot see which entries an AI answer used. |
| 15-month reveal | Monthly Pulse text covers months 1 to 15. Widgets are unlocked by tag, not by month. |
| Speed and lag | Section 3 |
| Usage log | `GET /admin-api/widget-usage?days=30`, tested today. Admins only; no screen yet. |

## 6. Still open

1. `TRUST_PROXY_HOPS=1` must be set if exactly one proxy fronts the server. Otherwise all visitors share one rate limit.
2. The Mirror camera is blocked by the server's own security header.
3. `POST /api/logs` accepts any event name.
4. Cohort Connect and Interventions record a `mood` signal just by being shown.
5. Whether to show the board block (including total invested) on public profiles. See the 12-23 report.
6. Duplicate signal rows from the old sync fault are probably in the database. Not touched.
