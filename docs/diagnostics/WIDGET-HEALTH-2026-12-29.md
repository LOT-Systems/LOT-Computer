# LOT® Widget Health: 2026-12-29

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-70i3ws`.
Contains the 12-27 branch (`odjwif`), the 12-28 branch (`bbzgom`) and section 3. Merge this one; it replaces both.

## 1. Needs you

1. **Merge this branch.** On master, the System tab still crashes for a user with stored signals ("dayMs is not defined", reproduced today), and any logged-in user can edit or delete another user's note (reproduced in the 12-25 report). This routine starts from master each day, so until something is merged it keeps finding the same faults.
2. **Decisions still open** (details in the 12-25 to 12-28 reports):
   - whether to switch on the other 46 scheduled jobs, one of which emails customers;
   - who may use `/admin-api`, and whether the `admin` tag should work;
   - a month-by-month widget plan, if widgets should unlock by month (section 4).
3. **Weekly rebuild** failed again on 12-28: DigitalOcean rejects the token stored in GitHub. Replace `DIGITALOCEAN_ACCESS_TOKEN`.

Production was not checked: this environment has no access to it.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. No AI key, live weather, phone, sound check or real data.

| Check | master | This branch |
|---|---|---|
| System tab, paid user with 500 signals | whole app replaced by error page | opens, 70 labels |
| System tab, new paid user / free user | not run | opens, 64 / 10 labels |
| `app.js` minified / gzip | 730 / 185 KB | 535 / 134 KB |
| Client / server type errors | 104 (12-28 report) / not run | 87 / 0 |

On this branch:

- No failed API call on any of the three System tab loads. A full scroll makes 54 requests of all types (paid) or 29 (free).
- Median click to paint: 1 to 26 ms on Users online, Astrology, Mirror and Breathe; slowest single click 35 ms.
- Script time: about 4 ms per second idle, 5 to 7 ms with Breathe on.
- Log, Sync, Settings, Status, API, About and a public Portrait open without a crash or failed call.
- Log API 12 of 12, settings and badges 4 of 4, two accounts on one browser 7 of 7, SITREP 5 of 5 (new).

## 3. Changed today

**Two lines of fixes joined.** The 12-28 run started from master and did not include the 12-22 to 12-27 fixes; 20 files conflicted. Each conflict was settled by hand. From 12-28 this keeps the daily SITREP, the single live connection, the signal recording hook and the corrected confidence percentage. Showing the Cohort or Care widget still records no mood signal, as decided on 12-27.

**Mirror works.** The server sent a header that blocked the camera on every page, so Mirror could never show a picture. The header now allows the camera for this site only, and the browser still asks the user. Tested with a simulated camera.

**Usage across the platform.** `GET /admin-api/widget-usage?days=30` now also returns `clicks`: total clicks and number of users per widget control, added up from the daily SITREPs. Admins only. There is still no screen for it.

**One SITREP per day.** Two open tabs could each file the same day. A browser lock now prevents it. On two devices, each files its own.

**No lost signals on a failed save.** The server answers "ok" even when storing signals fails. The browser now keeps those signals and sends them again.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Six repeatable tests in `scripts/tests`, plus the engine benchmark |
| LOT® AI | Memory requests carry the user's state. AI replies not tested |
| System tab, Portrait | Both open |
| Quantum Intent Engine | Runs with 500 signals, no crash |
| Memory, Story | Memory widget appears. AI questions and stories not tested |
| Context in the Log, military style | One SITREP a day: DTG, position, weather, users online, activity |
| Monk lifestyle, transparency | One quiet entry a day, full personal export. Users cannot yet see which logs an AI answer used |
| 15-month reveal | Monthly Pulse covers 15 months. Widgets unlock by tag, not by month |
| Loading speed, lag | See section 2 |
| Usage log | Per user in the Log, platform totals for admins |

## 5. Still open

1. 92 broken server imports, all from the jobs left off and one public test endpoint.
2. `GET /api/logs/cleanup-now` deletes empty notes on a plain page visit. It should be a button.
3. `TRUST_PROXY_HOPS=1` must be set if exactly one proxy fronts the server; otherwise all visitors share one limit of 100 requests per minute.
4. The build does not check types. That is how the `dayMs` crash shipped.
5. Badge ids `quarter_drop` and `elixir_found` are each defined twice; the later one wins.
6. Clicks that bypass the shared `Block` control, such as game and calculator keys, are not counted.

## 6. Repeat the tests

Each script's header shows how to run it. Use a local database only. The limit of 100 requests per minute is per server process, so run tests in parallel against servers on separate ports.
