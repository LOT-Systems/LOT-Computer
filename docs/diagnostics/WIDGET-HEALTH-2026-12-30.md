# LOT® Widget Health: 2026-12-30

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-thnjjb`.
Contains the 12-29 branch (`70i3ws`), which holds the 12-22 to 12-28 fixes, plus section 3. Merge this one; it replaces them.

## 1. Needs you

1. **Merge this branch.** On master, the System tab opens once for a paid user and is replaced by an error page on the next visit ("dayMs is not defined"). Reproduced today in both attempts, with no prepared browser data. 140 earlier branches of this routine are also unmerged, so each run starts again from the broken version.
2. **Direct messages will start working when you merge.** The button on a Portrait led to a 404 page. Now any signed-in user can message anyone whose Portrait they can open. There is no way to block a sender and no unread notice. If that is too open, remove the button before merging.
3. **Run the database migration** `20261227120000_add-direct-messages-table` if production has no `direct_messages` table. Messages need it.
4. Still open from earlier reports: switching on the other scheduled jobs (one emails customers), who may use `/admin-api`, a month-by-month widget plan, and the DigitalOcean token for the weekly rebuild (reported failing on 12-28, not rechecked).

Production was not checked: this environment has no access to it.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. No AI key, live weather, phone or sound check.

| Check | master | 12-29 branch | This branch |
|---|---|---|---|
| System tab, first visit, 1.6 Mbit/s | 8.1 s | 7.0 s | 2.2 s |
| System tab, second visit | error page | 0.8 s | 0.5 s |
| Scripts and styles, first visit | 1,436 KB | 1,241 KB | 295 KB |
| Client type errors | not run | 87 | 0 |

Times are from two runs each, within 0.1 s of each other. They were measured against the app server directly. If a proxy or CDN already compresses scripts in production, the real gain is smaller.

On this branch:

- System tab: 66 widget labels (paid) and 10 (free), no crash, no failed API call.
- Click to paint on Users online, Astrology, Mirror and Breathe: median 1 to 24 ms, slowest about 33 ms.
- Log, Sync, Settings, Status, API, About, `/us` and a public Portrait open with no script error or failed call.
- Log API 12 of 12, settings and badges 4 of 4, two accounts on one browser 7 of 7, SITREP 5 of 5, new live test 11 of 11.
- Broken server imports: still 92 (section 5).

## 3. Changed today

**Loading speed.** The build now writes compressed copies of scripts and styles, and the server sends them. Shared script files with a hash in their name are kept by the browser for good; `app.js` and the stylesheet are still rechecked on each load, so a deploy shows up at once.

**Direct messages.** Three faults: the page address returned 404, the server never passed new messages to the live connection, and switching threads kept the old thread on screen. Messages now appear for both people at once and for nobody else (tested with a third account).

**Quantum Intent Engine.** Two patterns, "intent to action gap" and "recovery initiation", used a timing value the ranking did not know. Their score became "not a number", which could hide the right widget suggestion. Both now rank as "soon".

**Note cleanup.** Opening `/api/logs/cleanup-now` deleted empty notes at once, so any link could trigger it. It now leads to a page with a button. That button never worked before, because the page's own script was blocked.

**Smaller fixes**

- The API page can be reloaded; it returned 404.
- Three entries in the System Progress session list had no title.
- Badge ids `quarter_drop` and `elixir_found` were defined twice. The unused first copies are gone; the badges users see do not change.
- An empty log entry could throw an error in the Log editor.
- `AwarenessDashboard` would have crashed on its Values view. It is not shown anywhere today.

**Type check.** `yarn typecheck` checks client and server, and both pass. It is not part of the deploy build. Adding it would have stopped the `dayMs` crash from shipping.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Seven repeatable tests in `scripts/tests`, plus the engine benchmark |
| LOT® AI | Memory requests carry the user's state. AI replies not tested |
| System tab, Portrait | Both open. The Portrait message button works |
| Quantum Intent Engine | Full analysis takes 5 to 6 ms with 500 signals |
| Memory, Story | Memory widget appears. AI questions and stories not tested |
| Context in the Log, military style | One SITREP a day: time, position, weather, users online, activity |
| Monk lifestyle, transparency | One quiet entry a day, full personal export. Users cannot yet see which logs an AI answer used |
| 15-month reveal | Monthly Pulse covers 15 months. Widgets unlock by tag, not by month |
| Loading speed, lag | See section 2 |
| Usage log | Per user in the Log; platform totals for admins at `/admin-api/widget-usage` |

## 5. Still open

1. 92 broken server imports, from scheduled jobs that are switched off and one public test endpoint.
2. `TRUST_PROXY_HOPS=1` must be set if exactly one proxy fronts the server; otherwise all visitors share one limit of 100 requests per minute.
3. Clicks that bypass the shared `Block` control, such as game and calculator keys, are not counted.

## 6. Repeat the tests

Each script's header shows how to run it. Use a local database only. The rate limit is per server process, so run tests in parallel against servers on separate ports.
