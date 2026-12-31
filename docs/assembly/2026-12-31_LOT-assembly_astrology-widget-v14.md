# LOT Self-Assembly Session Report
## 2026-12-31 | Astrology Widget v14: Any Moon

**Branch:** `claude/practical-curie-f5j1xq`
**Base:** `claude/practical-curie-dmoujp` (`ed4bb18`), which holds v2 to v13 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v13 `2026-12-15` to `2026-12-30` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` has two dashboard bugs, both fixed on this branch.** Each fix is a separate small commit that can be cherry-picked alone. Whether the live site runs this version was not checked.

| Bug on `master` | Who | Fix |
|---|---|---|
| From the dashboard, Log and the other tabs do not open: the address changes, the dashboard stays. Reloading on the new address works. | The paid layout (Usership, R&D). Tested with a Usership account. | `445edf9` |
| Dashboard crash, `dayMs is not defined`, once the browser has stored a signal. Reproduced by earlier sessions. `master` has not changed since. | Everyone | `9ae89ef` |

2. **Merge this branch, not the others.** It contains v2 to v14. No astrology work has reached `master` since v1 in July.
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.
4. **Next run, traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps` or `yarn install --frozen-lockfile`. `test:astrology:db` needs a `*_test` database and any `JWT_SECRET`. In browser tests, use an account with the `usership` tag: the free layout does not load the widgets that caused bug 1. One dashboard load makes over 20 API requests, more with retries, and the server allows 100 requests a minute per IP, so leave a minute between browser runs.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the user's time zone and from the conditions under which their own Logs entries were saved.

**Which clock is used:** the profile time zone, set from the city in Settings. If there is none, the browser's zone.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| Live reading | `src/client/hooks/useAmbientSky.ts` | One clock for the dashboard, Logs and Quantum Sign |
| Device zone | `src/client/utils/time-zone.ts`, `src/server/utils/time-zone.ts` | `X-Time-Zone` header, used when the profile has no zone |
| Personal rhythm | `src/server/utils/astrology-rhythm.ts`, `GET /api/astrology/rhythm` | Reads the user's history (up to 20,000 entries), returns one `AstroRhythm` |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Dashboard to Logs | `logToReveal`, `openedLog` (v14) in `src/client/stores/state.ts` | The entry to scroll to and light up; the entry itself when it is older than the loaded rows |
| One entry (v14) | `GET /api/logs/:id` in `src/server/routes/api.ts` | Signed-in user's own entries only |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry with the same context |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries; `ASTRO:` line on `SYS:` entries; opens the linked entry |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx` | Moon motif and caption; `Now:` line |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 Logs entry saved ─► getLogContext() stamps astro* ─► logs table
        ▲                                                │
        │ tap "… last logged"            GET /api/astrology/rhythm
        │                                                │
        └──────────── dashboard Astrology block ◄────────┘
                              │
                              └─► one signal a day ─► QIE ─► directives, Cosmic Update
```

---

## PART 2: WHAT CHANGED IN v14

**Gap left by v13.** The dashboard names the last time you wrote under this moon, and tapping the date opens that entry in Logs. Logs loads only the latest 500 rows, and system rows fill that quickly, so for a busy account the date could be plain text.

**1. The date always opens its entry.** The rhythm answer, which reads the full history, now names the entry itself (`echo.lastPhaseLogId`). If Logs does not hold it, the browser fetches that one entry and lists it after the loaded rows, where it scrolls into view and lights up.

- It can be edited or deleted like any other. The change survives the next reload of the list.
- Entries between it and the loaded rows are not shown. Its date shows the gap.
- If it was deleted meanwhile or the request fails, Logs opens at the top.

**2. New endpoint, `GET /api/logs/:id`.** Returns one entry, only to its owner, and only events a person creates. With activity hidden in Settings, notes only, as in `/api/logs`. Anything else is a 404.

**3. Clearer label.** "last Last Quarter logged Dec 2" now reads "Last Quarter last logged Dec 2".

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, v6 | Line 1 |
| Zodiac hour, profile zone, else device zone | original, v10, v11 | Line 1, Logs, Quantum Sign |
| Rokuyo and lunar date, lunisolar | original, v5 | Line 1, Logs, Quantum Sign |
| Moon phase and %, true moon | v1, v5 | Line 1, Logs, Quantum Sign |
| Countdown to full or new moon | v4, v6 | Line 1, Quantum Sign |
| Favored / neutral / caution window | v2 | Line 2, `SYS:`, Psychology face |
| Most-logged rokuyo and days until the next | v2, v3, v7, v8 | Line 2 |
| Lunar Echo: today's entries | v3, v7, v8 | Line 3 |
| Lunar Echo: same phase, previous moon | v3, v13 | Line 3 |
| Open that entry in Logs, at any age | v13, **v14** | Line 3 → Logs |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, tap on phones | v6, v8, v9 | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8, v10 | Logs `SYS:` |
| Entries and daily snapshot match the dashboard with no city set | v11, v12 | Logs |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      85 ok, exit 0
test:astrology:db   20 ok, exit 0 (1 new), against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same count as v13
```

- **Existing checks edited.** The four checks for v13's `findEchoEntry()` now test `lastPhaseLogId`, which replaced it.
- **Endpoint, real built server:** own old entry and own check-in open; another user's entry, a system row, a malformed id and a hidden check-in are 404; signed out is 401.
- **Browser (Chromium, same server, Usership account, entry outside the 499 loaded rows):** at 1280 px and 375 px touch the entry opens in view and lit. At 1280 px, an edit to it survives a list reload and a deleted one stays gone.
- **Not tested:** the live site, real user data, a real phone, an R&D account.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- **Two server errors seen in the browser run, not fixed.** Both routes answer 500, in code v14 did not touch:
  - `/api/stats/badges`: `user is not associated to log`.
  - `/api/community-emotion`: it queries a column `emotionalState` that does not exist in the test database.
- **Two widget crashes seen in v13, not fixed here.** Branch `claude/charming-albattani-thnjjb` (Widget Health) changes both files; its fixes were not tested here. Each is caught by its own error boundary, so only that part of the dashboard is lost:
  - `SignalStreamWidget.tsx` calls hooks after an early return, so it fails when the third signal arrives (React error 310).
  - `UserMetricsWidget.tsx` calls `classifyPhysiologicalCohort()` without its three arguments, so it always fails.
- Someone with no saved zone and no entry since v11 still gets a `SYS:` line in server time.
- After changing city, the new zone is looked up in the background, so the first dashboard load may still show the old one.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
