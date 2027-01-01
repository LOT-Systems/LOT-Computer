# LOT® Widget Health: 2027-01-01

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-764fhk`.
Contains the 12-29 branch (`70i3ws`, which holds 12-22 to 12-28), the 12-31 fixes it lacked (`81dvli`), and section 3. Merge this one; it replaces both.

## 1. Needs you

1. **Merge this branch.** Master has not changed since 17 November and still contains the line that crashes the System tab for users with stored signals (`dayMs`). It also still lets a signed-in user edit another user's note (reproduced in the 12-25 report). This routine starts from master each day, so it keeps finding the same faults until something is merged.
2. **Decisions still open** from earlier reports:
   - whether to switch on the other 46 scheduled jobs, one of which emails customers;
   - who may use `/admin-api`, and whether the `admin` tag should work;
   - whether widgets should unlock month by month (section 4).
3. **`TRUST_PROXY_HOPS`** must be set to `1` if exactly one proxy fronts the server. Otherwise all visitors share one limit of 100 requests a minute, and one full System tab visit uses about 30.

Production was not checked: this environment has no access to it.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. No AI key, live weather, real phone, sound check or real data.

| Check | 12-29 branch | This branch |
|---|---|---|
| System tab at 390 px: sideways overflow | 134 px | 0 |
| Settings at 390 px | 161 px | 0 |
| Portrait at 390 px | 9 px | 0 |
| Week shown on 1 January, System / Portrait | 53 / 1 | 53 / 53 |
| Reloading the API tab | goes to System | stays on API |
| Client / server type errors | 87 / 0 | 84 / 0 |
| `app.js` minified / gzip | 535 / 134 KB | 538 / 135 KB |

On this branch:

- Phone test 8 of 8, for a paid and a free user. Widget and engine test 10 of 10.
- Log API 12 of 12, settings and badges 4 of 4, two accounts on one browser 7 of 7, SITREP 5 of 5. These ran before the last change, which only affected cell widths.
- System tab: no crash and no failed call, 72 labels (paid, 500 signals) or 13 (free).
- Median click to paint: 2 to 29 ms on Users online, Astrology, Mirror and Breathe; slowest 31 ms. Script time about 2 ms per second idle, 6 with Breathe on. **Speed is unchanged from 12-29**, within noise.

## 3. Changed today

**New faults found and fixed**

- **Phone layout.** One long line widened the whole page, because the shared page column could not shrink. Fixed once in `Layout` and `Block`, so it covers every tab. Progress rows wrap.
- **Week number.** Portrait counted weeks differently from System. Both now use the ISO week. The weekly job would also have written "Week 53, 2027"; it now uses 2026.
- **API tab.** Refreshing or bookmarking it landed on System.
- **Paused game** still moved and played sounds on arrow keys.

**Brought over from 12-31**

- Each widget in the stacks has its own error boundary, so one failure no longer hides its neighbours.
- A fault in an Intent Engine pattern keeps the previous patterns instead of crashing.
- Showing the Energy, Chakra, Goal or Image widget counts once per 30 minutes, not on every visit.
- Old Number widget ticks are dropped from stored signals.
- Plans and self-care are saved with the details the Log displays. Older entries show their text. Checked in code only.
- The hourly chime no longer repeats when you return to System within the same minute. Checked in code only.

Not brought over: the 12-31 usage log. The 12-29 SITREP does the same job and already guards against duplicates.

**Tests added:** `yarn test:widgets` (no server needed) and `scripts/tests/phone-width.cjs`.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Eight repeatable tests in `scripts/tests`, plus the engine benchmark |
| LOT® AI | Memory requests carry the user's state. AI replies not tested |
| System tab, Portrait | Both open and fit a phone |
| Quantum Intent Engine | Runs with 1,000 signals from all sources |
| Memory, Story | Memory widget appears. AI questions and stories not tested |
| Context in the Log, military style | One SITREP per finished day: time, weather, users online, activity |
| Monk lifestyle, transparency | One quiet entry a day, full personal export. Users cannot yet see which logs an AI answer used |
| 15-month reveal | Monthly Pulse shown at months 5 and 14. Widgets unlock by tag, not by month |
| Loading speed, lag | See section 2 |
| Usage log | Per user in the Log; totals for admins at `/admin-api/widget-usage` |

## 5. Still open

1. 92 broken server imports, all from the jobs left off and one public test endpoint.
2. `GET /api/logs/cleanup-now` deletes empty notes on a plain page visit. It should be a button.
3. The build does not check types, which is how the `dayMs` crash shipped. Run `yarn test:widgets` before each deploy; it catches that kind of error.
4. Badge ids `quarter_drop` and `elixir_found` are each defined twice; the later one wins.
5. Game and calculator keys are not counted in the usage log.
6. Past 100 requests a minute, a page load shows raw JSON instead of the app.
