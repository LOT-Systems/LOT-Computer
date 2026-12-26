# LOT® Widget Health: 2026-12-26

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-751g3k`.
Contains all of yesterday's branch (`rwjcv4`) plus section 3. Merge this one; it replaces the earlier ones.

## 1. Needs you

1. **Merge this branch.** Master still has the System tab crash and lets any logged-in user edit or delete another user's note (both described in the 12-25 report). Today adds the faults in section 3.
2. **Decide whether to switch on the other 46 scheduled jobs.** None of the 48 jobs can run in the built server: they import `log.js`, which resolves to `log.js.js`. I repaired two (weekly AI Story, weekly cohort) and left the rest off, because they start acting on real users as soon as they work:
   - the monthly job **emails customers**;
   - about 15 others add entries to users' Logs, several of them daily. Ten of these also need a second fix (`Number(userId)` on a UUID).
3. **Replace the DigitalOcean token in GitHub** (`DIGITALOCEAN_ACCESS_TOKEN`). The weekly rebuild rejected it on 12-21 ("Unable to use supplied token"). Every weekly run listed since 10-12 failed; I read the log of the latest one only.
4. **Still open from 12-25:** who may use `/admin-api`, and whether the `admin` tag should work.

Production was not checked: this environment has no access to it. If it runs this repository's build, it has these faults.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. No AI key, phone, sound check or real data.

| Check | Yesterday's branch | This branch |
|---|---|---|
| Overlapping saves to one account | 38 of 48 lost | 0 of 48 lost |
| Badge other than day 7, 30 or 100 | dropped | stored |
| Weekly AI Story job | fails | 4 of 4 active users written |
| Weekly cohort job | fails | 4 of 5 users written, 1 skipped (no activity) |
| `/qi`, `/assembly`, `/prayer`, `/story` | fail before reaching the AI | reach the AI engine step |
| API and page requests, paid System tab load | 50 | 41 |
| `app.js` minified / gzip | 535 / 134 KB | 534 / 134 KB |
| Client / server type errors | 93 / 0 | 87 / 0 |

On this branch:

- System tab loads without a crash or failed call for a paid user (80 labels), a new paid user (63) and a free user (13).
- Median click to paint: 1 to 28 ms on Users online, Astrology, Mirror and Breathe. Several browsers ran at once, so treat these as upper estimates.
- Breathe adds about 1 ms of script per second at most.
- Two accounts on one browser: 7 of 7 pass. Log API: 9 of 9 pass.
- Log, Settings, Sync, Status, About and a public Portrait opened without a crash.

## 3. Fixed today

**Settings that erased each other.** Theme, privacy, sound, badges, Story and engine state share one record. Each save wrote the whole record back from an old copy. A visitor opening a Portrait could start an AI Story, and when it finished it could undo a privacy change the owner had made meanwhile. Each save now writes only its own part. (The Story case was found by reading the code; the test covers privacy, theme, sound and badges.)

**Badges.** The server accepted 3 badge ids out of more than 800 and silently dropped the rest, so they lived in one browser only. All are now stored, and badges missing on the server are uploaded at the next visit. Only streak milestones are written to the Log.

**LOT® AI commands.** `/qi`, `/assembly`, `/prayer` and `/story` showed their offline text on every use, because of the same import fault as the jobs. With no AI key here, a real answer was not seen.

**Story and Portrait data.** The weekly Story and the weekly cohort now reach the Log and the user's profile data.

**Fewer requests per load.** Six badge uploads became one, three profile-analysis calls became one, and the Dashboard reuses data already loaded. The theme is saved only when it changes, not on every visit.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Two new tests, section 6. |
| LOT® AI, System tab, Portrait | Commands reconnected, System tab loads, Portrait opens. |
| Quantum Intent Engine, Memory, Story | Work on this branch. Weekly Story repaired. |
| Context posted to the Log | Each Log entry shows weather, time and users online in its SYS block. No separate situation report is posted. |
| Monk lifestyle, transparency | Full personal export exists. Users cannot yet see which logs an AI answer used. |
| 15-month reveal | Monthly Pulse text covers 15 months. Widgets are still gated by tag, not by month. |
| Loading speed and lag | 9 fewer requests per load. |
| Usage log | `GET /admin-api/widget-usage?days=30`. No screen for it yet. |

## 5. Still open

1. A paid load still makes 41 requests against a limit of 100 per minute. Combining the seven `/api/stats/*` calls is the next step.
2. The public endpoint `/api/public/test-ai-engines` has the same import fault. Left off, because it would show the AI setup to anyone.
3. Badge ids `quarter_drop` and `elixir_found` are each defined twice; the later one wins.
4. The Mirror camera is blocked by the server's own security header.

## 6. Repeat the tests

- `scripts/tests/server-imports.cjs` (new): lists imports the built server cannot resolve. It reports 92 today, all from the jobs and the endpoint above, and exits 1 until they are fixed.
- `scripts/tests/metadata-merge.cjs` (new): overlapping saves and badge storage. Local database only.
- The three tests from the 12-25 report still apply.
