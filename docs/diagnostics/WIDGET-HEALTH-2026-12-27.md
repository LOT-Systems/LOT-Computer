# LOT® Widget Health: 2026-12-27

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-odjwif`.
Contains all of yesterday's branch (`751g3k`) plus section 3. Merge this one; it replaces the earlier ones.

## 1. Needs you

1. **Merge this branch.** Nothing from the recent runs of this routine has reached master. Master still has the System tab crash and still lets any logged-in user edit or delete another user's note (reproduced in the 12-25 report).
2. **Check that direct messages work in production.** No migration in the repository creates their table. A database built from the repository answers 500 on every direct message. Production may have the table from an older setup. The migration added today creates it if missing and does nothing if it exists. It runs at the next deploy.
3. **Still waiting for a decision** (details in the 12-25 and 12-26 reports):
   - whether to switch on the other 46 scheduled jobs, one of which emails customers;
   - the DigitalOcean token in GitHub, reported as rejected on 12-26 and not rechecked today;
   - who may use `/admin-api`, and whether the `admin` tag should work.

Production was not checked: this environment has no access to it.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. No AI key, phone, sound check or real data.

| Check | Yesterday's branch | This branch |
|---|---|---|
| Cleanup keeps a real note containing "log record" | note deleted | note kept |
| Direct messages, database built from migrations | 500 | 200 |
| API and page requests, paid System tab load | 39 | 33 |
| Log API test, 12 checks (3 new) | 9 pass | 12 pass |
| `app.js` minified / gzip | 534 / 134 KB | 534 / 134 KB |
| Client / server type errors | 87 / 0 | 87 / 0 |

On this branch:

- System tab loads without a crash or failed call: paid user (78 labels), free user (10).
- Median click to paint: 1 to 27 ms on Users online, Astrology, Mirror and Breathe. Speed of these controls did not change from yesterday.
- Breathe adds 1 to 2 ms of script per second.
- Two accounts on one browser: 7 of 7 pass. Overlapping saves: 0 of 48 lost.

## 3. Fixed today

**Cleanup deleted real notes.** Two cleanup endpoints removed any recent note containing "log record" or "will be deleted"; one also matched "type here". They now remove empty notes only. The button on the cleanup page called an address that does not exist; its address is corrected (the button itself was not clicked in a test).

**Clicks and views counted as moods.** Seeing the Care or Cohort widget, opening a cohort member, and accepting or skipping a prompt were all saved as `mood` signals. The Quantum Intent Engine could therefore read skipped prompts as check-ins.
- Cohort clicks are now `cohort` signals, which the social patterns already look for.
- Prompt clicks are now `qos` signals.
- Showing the Care or Cohort widget records nothing, so those views no longer appear in the usage counts.
- Old signals leave the engine after 7 days. This change was checked by reading the code and by the build, not by a browser test.

**One stats request instead of seven.** `GET /api/stats/all` serves the community, growth, wellness, pattern, badge and engine widgets together. If one section fails, only its widget is hidden. The single addresses still work.

**Direct messages table.** Migration `20261227120000`, see section 1.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Log API test extended with cleanup, stats and direct messages |
| LOT® AI | Memory requests carry the user's state. AI replies not tested |
| System tab, Portrait | System tab loads. Portrait last opened in the 12-26 run |
| Quantum Intent Engine | Mood data now comes from check-ins, plus the "Check in" button in Pattern Insights and the engine's own mood event |
| Memory, Story | Unchanged today |
| Context posted to the Log | Each entry carries weather, time and users online in its SYS block. No separate situation report |
| Monk lifestyle, transparency | Full personal export exists. Users cannot yet see which logs an AI answer used |
| 15-month reveal | Monthly Pulse text covers 15 months. Widgets are gated by tag, not by month; a month-by-month plan is needed from you |
| Loading speed and lag | 6 fewer requests per load |
| Usage log | `GET /admin-api/widget-usage?days=30`. No screen for it yet |

## 5. Still open

1. `GET /api/logs/cleanup-now` deletes on a plain page visit. It is now limited to empty notes, but should be a button.
2. 92 broken server imports remain, all from the jobs left off and one public test endpoint.
3. Badge ids `quarter_drop` and `elixir_found` are each defined twice; the later one wins.
4. The Mirror camera is blocked by the server's own security header.
5. `TRUST_PROXY_HOPS=1` must be set if exactly one proxy fronts the server; otherwise all visitors share one rate limit.

## 6. Repeat the tests

Scripts are in `scripts/tests`; each file's header shows how to run it. Use a local database only. `log-api.cjs` and `server-imports.cjs` need no browser. Do not run two copies of `log-api.cjs` for the same user at once: they delete each other's notes.
