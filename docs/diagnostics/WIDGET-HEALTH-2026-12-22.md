# LOT® Widget Health: 2026-12-22

Base: master `9f2b88c` (2026-11-17). Branch: `claude/charming-albattani-k2mx4n`.

## 1. Bottom line

- **Master crashes the System tab.** Any user with stored Quantum Intent signals gets "Something went wrong · dayMs is not defined". Reproduced in Chromium for a paid and a free test user. The bug came in with QIE v112 (`1846b80`, August).
- **The fix has existed for weeks but never reached master.** The last 30 branches from this routine (Nov 19 to Dec 21) were not merged, so each run found the same bugs again.
- **This branch combines those fixes and was tested as a whole.** Merge this one.
- **Do not merge these 14 older branches.** They lazy-load widgets without the build setting that makes `import()` work, so System Progress (in some, Architect too) fails in the browser. Confirmed live on `abxfq4`; the other 13 have the same pattern in code:
  `8i4k57 abxfq4 ddb78c ypwjvg dxk9bj dr6rc5 eldsrv 1zrj1v 118wsp ayrvlj 5yeb8g ql4hko ord6up bdmcek`

Whether production is crashing is **unknown**: this environment cannot reach lot-systems.com. If production runs current master, it is affected.

## 2. Test results

Local Postgres 16, production build, headless Chromium, synthetic users. Not measured on a phone or against real data.

| Check | Master | This branch |
|---|---|---|
| System tab, paid user, 500 signals | whole tab crashes | loads, 74 widget labels |
| System tab, free user, 500 signals | whole tab crashes | loads, 13 widget labels |
| System tab, new paid user, no signals | 4 widget groups fail (Bioethics, Community, Biofield Engine, Dashboard) | not run in this state |
| `/api/stats/badges`, `/api/community-emotion` | 500 | 200 |
| `app.js` minified / gzip | 730 KB / 185 KB | 533 KB / 133 KB |
| Script time while Breathe runs | 19.8 ms per second | 4.5 ms per second |
| Mood/energy state sent to LOT® AI Memory request | never sent | sent (`qe`, `qc`, `qa`, `qn`) |
| Client type errors | 104 | 93, none new |
| Server type errors | 0 | 0 |

Median click to paint on this branch was 2 to 26 ms across the four controls tested. Log, Settings, Sync, Portrait, About and Status opened without a crash. Sounds were changed but not tested by ear.

## 3. What changed

**Crashes**
- `intentionEngine.ts`: undefined `dayMs`. `System.tsx` now also survives a faulty pattern.
- `EvolutionWidget`, `SignalStreamWidget`, `QuantumStateWidget`: hooks ran after an early return.
- `usePunctuationContext`: endless update loop that broke the Community group.
- `UserMetricsWidget`: cohort classifier called without arguments.
- `SystemProgressWidget`: error responses were treated as data.

**Wiring and data**
- Signal sync no longer loses signals recorded during an upload, re-uploads a week of signals on each page load, or runs two uploads at once.
- `/api/me` returns `joinedAt`, so the Monthly Pulse can appear. It never could before.
- Every log now records **users online** next to weather, time and astrology. The SYS log block shows it as `NET: n ONLINE`.
- Recipes are logged as `recipe_viewed`, not as a personal note.
- Story reads real notes, answers and self-care. It was filtering on event names nothing writes.
- Self-care now counts toward energy, achievements, interventions and stats. The code looked for the wrong event name.
- Quantum Engine CARE value was always blank.

**Speed and lag**
- System Progress and Architect load only when scrolled near. `build.config.ts` now keeps native `import()`.
- Breathe no longer re-renders the whole tab.
- The Number widget pauses off-tab and sends at most one signal per 10 minutes (about 320 per hour before).
- Intentions and Subscribe no longer flicker. A double tap on a Memory answer sends one answer.
- Sound starts without waiting for a server call. Game keys no longer fire while typing.
- 4xx errors are not retried, stats are cached for 60 seconds, and JS/CSS files no longer count toward the 100 requests per minute limit.

**Visible to users after merge:** energy readings will rise for people who log self-care (37 to 100 for the synthetic user, who logs it often), and the Monthly Pulse will start appearing.

## 4. Status against the routine's program

| Item | Status |
|---|---|
| LOT® AI | Memory receives the user's state again. |
| System tab | Loads and renders. |
| Portrait | Loads. It shows server-derived profile data, no direct widget data. |
| Quantum Intent Engine, Memory, Story | Repaired as listed above. |
| Context in the Log | Weather, time and users online are now all recorded. There is still no one-line military format shared by all widgets. |
| Monk lifestyle, transparency | Users cannot see which of their logs an AI output used. Not built. |
| 15-month reveal | Not built. Widgets are gated by tag, not by month, and the Monthly Pulse text stops at month 12. |
| Usage log across the platform | Signals and events are stored, but there is no per-widget usage report. No production data was available here. |

## 5. Open issues, not changed

1. **Mirror camera is blocked.** The server's Permissions-Policy header does not allow the camera, and Chromium reported "camera is not allowed in this document". Fixing it means loosening a security header, so it needs the owner's decision.
2. **Signals are not separated by account.** They stay in the browser after logout, so on a shared device one user's signals can be uploaded to another user's account.
3. `POST /api/logs` accepts any event name, so users can write entries such as `badge_unlock` to their own log.
4. The OS Journal view requests events the server does not filter for, so it shows unrelated rows.
5. Skipped prompts are stored as personal notes.
6. The API page lists `/api/export/all-logs`, which does not exist on master.
7. Two badge keys are defined twice (`quarter_drop`, `elixir_found`), so the later definition replaces the earlier one.

## 6. Repeat the test

`scripts/tests/widget-health-lag.cjs` loads the System tab as a test user, scrolls it, and exits 1 on any widget crash or server error. `scripts/tests/qie-bench.ts` times the signal engine. Use a local database only, because the page writes logs.
