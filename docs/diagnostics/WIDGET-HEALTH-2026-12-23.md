# LOT® Widget Health: 2026-12-23

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-q0a9ym`.
Contains all of yesterday's branch (`k2mx4n`) plus the changes in section 3.

## 1. Needs you

1. **Merge this branch. Master still crashes the System tab** ("dayMs is not defined") for any user with stored Quantum Intent signals. Reproduced again today. It replaces yesterday's `k2mx4n`; the 14 older branches listed in the 2026-12-22 report should still not be merged.
2. **Set `TRUST_PROXY_HOPS=1` on the server if exactly one proxy sits in front of it.** The rate limit is 100 requests per minute per visitor, but behind a proxy the server sees every visitor as the same one, so the whole platform shares that limit. One paid System tab load makes about 60 requests. The repository's Caddy and App Platform configs both put a proxy in front. Too high a number would let visitors dodge the limit, so the default is unchanged until you set it.
3. **Decide whether the board block belongs on public profiles.** For Usership members, the Portrait is coded to show total invested, energy state and activity counts publicly. Two broken database queries have kept it hidden. I did not repair them, because that would publish this data.

Production was not checked: this environment has no access to it.

## 2. Test results

Local Postgres, production build, headless Chromium, synthetic users. Not tested on a phone, by ear, or on real data.

| Check | Master | This branch |
|---|---|---|
| System tab, paid user, 500 signals | whole tab crashes | loads, 68 widget labels |
| System tab, new paid user, no signals | not rerun | loads, 59 widget labels |
| System tab, free user, 500 signals | not rerun | loads, 10 widget labels |
| `app.js` minified | 730 KB | 535 KB (134 KB gzip) |
| Client / server type errors | 104 / 0 | 93 / 0, none new |

On this branch:

- Median click to paint was 1 to 36 ms on the four controls tested (Users online, Astrology, Mirror, Breathe).
- Breathe adds no measurable load for the paid users and about 3 ms of script per second for the free user.
- No failed API calls on any of the three System tab loads.
- Log, Settings, Sync, Portrait, About and Status opened without a crash.

Shared-browser test, account A then B then A: yesterday's branch fails 4 of 7 checks, this branch passes all 7.

## 3. New today

**Privacy: accounts on a shared browser.** Signals, intention, badges and other widget data stayed in the browser after logout. The next account saw them, and the code could upload the previous person's signals as its own (the upload was not observed in the test). Each account's data is now set aside when another logs in and restored when it returns. Tabs left open reload.

**Rate limit no longer looks like a logout.** If the profile request was rate limited or the server was starting, a logged-in user was sent to `/login`, which reloaded everything and used up more of the limit. Now only a real "not logged in" answer does that; anything else waits and retries.

**Monthly Pulse covers 15 months.** It stopped at 12. Months 13 to 15 have new lines, please check the wording:
- 13: "Thirteen months. The second year begins quietly."
- 14: "Fourteen months. Fewer signals, clearer ones."
- 15: "Fifteen months. The interface is fully revealed. The practice is yours."

**Usage log for all widgets.** `GET /admin-api/widget-usage?days=30`, admins only, returns counts and number of users per widget signal and per log event. It uses data already stored, with no text or user ids. Widgets that record no signal do not appear.

**Transparency.** `/api/export/all-logs` was listed on the API page but did not exist. It now returns the user's own full log as CSV.

**Wiring**
- OS Journal showed unrelated log rows. It now shows the daily cohort records. Nothing writes the vitals snapshots it also promises.
- Skipping a prompt was saved as the user's own note, which the AI Story could quote. It is now a separate event, hidden from the Log.
- The Portrait's assembly phase query used a wrong table name and always failed. Fixed. As designed, the QR code is now hidden for members with very little activity.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| Wiring, storage, testing | Two repeatable browser tests, section 6. |
| LOT® AI, System tab | Memory requests carry the user's state. System tab loads. |
| Portrait | Loads. Phase repaired; board block waits for your decision. |
| Quantum Intent Engine, Memory, Story | Work on this branch. The engine is what crashes on master. |
| Context posted to the Log | Weather, time and users online are recorded on logs posted through the app. No shared one-line military format yet. |
| Monk lifestyle, transparency | Full export added. Users still cannot see which logs an AI answer used. |
| 15-month reveal | Pulse text covers 15 months. Widgets themselves are still gated by tag, not by month. |
| Loading speed and lag | See section 2. The next gain is fewer API calls per System tab load. |
| Usage log | Endpoint added; no screen for it yet. |

## 5. Still open

1. About 60 requests per System tab load means roughly two loads a minute reach the limit even for one visitor. After that, the page itself is refused.
2. The Mirror camera is blocked by the server's own security header. Allowing it is the owner's decision.
3. `POST /api/logs` accepts any event name, so users can write entries such as `badge_unlock` to their own log.
4. Most `/admin-api` routes are open to every Usership member, not only admins.
5. Badge keys `quarter_drop` and `elixir_found` are each defined twice; the later definition wins.

## 6. Repeat the tests

Use a local database only, because the pages write logs.

- `scripts/tests/widget-health-lag.cjs`: loads and scrolls the System tab, exits 1 on a widget crash or server error.
- `scripts/tests/account-isolation.cjs`: the shared-browser test (new).
