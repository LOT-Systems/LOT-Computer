# LOT Self-Assembly Session Report
## 2026-12-30 | Astrology Widget v13: Last Moon

**Branch:** `claude/practical-curie-dmoujp`
**Base:** `claude/practical-curie-lmexgo` (`b4dca42`), which holds v2 to v12 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v12 `2026-12-15` to `2026-12-29` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` has two dashboard bugs, both fixed on this branch.** Each fix is a separate small commit that can be cherry-picked alone. Whether the live site runs this version was not checked.

| Bug on `master` | Who | Fix |
|---|---|---|
| **New today.** From the dashboard, Log and the other tabs do not open: the address changes, the dashboard stays. Reloading on the new address works. | The paid layout (Usership, R&D). Tested with a Usership account. | `445edf9` |
| Dashboard crash, `dayMs is not defined`, once the browser has stored a signal. Reproduced by earlier sessions; the line is still there. | Everyone | `9ae89ef` |

2. **Merge this branch, not the others.** It contains v2 to v13. No astrology work has reached `master` since v1 in July.
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.
4. **Next run, traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps`. `test:astrology:db` needs a `*_test` database and any `JWT_SECRET`. In browser tests, use an account with the `usership` tag: the free layout does not load the widgets that caused bug 1.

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
| Dashboard to Logs (v13) | `logToReveal` in `src/client/stores/state.ts` | The entry Logs should scroll to and light up |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry with the same context |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries; `ASTRO:` line on `SYS:` entries; opens the linked entry |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx` | Moon motif and caption; `Now:` line |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 Logs entry saved ─► getLogContext() stamps astro* ─► logs table
        ▲                                                │
        │ tap "last … logged" (v13)      GET /api/astrology/rhythm
        │                                                │
        └──────────── dashboard Astrology block ◄────────┘
                              │
                              └─► one signal a day ─► QIE ─► directives, Cosmic Update
```

---

## PART 2: WHAT CHANGED IN v13

**1. "Last" now means the previous moon.** A moon phase lasts up to a week, so "last Waning Gibbous logged" usually named yesterday. It now skips the current run of the phase and names the previous time it came round. The count of past entries under the phase follows the same rule, on the dashboard and in the daily signal.

Example, Dec 30, entries on Dec 29 and Nov 30, both under a Waning Gibbous:

| | Line |
|---|---|
| v12 | last Waning Gibbous logged Dec 29 |
| v13 | last Waning Gibbous logged Nov 30 |

The rule: two days with the same phase name under 14 days apart are the same run. Checked against the computed sky for every day of 2024 to 2029.

**2. That date opens the entry.** Tapping it goes to Logs, scrolls to the entry and lights it for four seconds. If several match, the newest that day opens.
- Logs loads the latest 500 rows. If the entry is older than those, the text stays plain, with no link.
- Opening Logs any other way works as before.

**3. Navigation fix** (`445edf9`, `src/client/hooks/usePunctuationContext.ts`). While Logs were loading, this hook got a new empty list on every render and wrote to its store in a loop. React stopped the loop with an error thrown inside the store library, whose shared queue then never ran again, so page changes stopped reaching the screen.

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
| Lunar Echo: same phase, previous moon | v3, **v13** | Line 3 |
| Open that entry in Logs | **v13** | Line 3 → Logs |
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
test:astrology      85 ok, exit 0 (7 new)
test:astrology:db   19 ok, exit 0, against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same count as v12
```

- **One older check was edited.** It tests how v1 stamps are dated, but expected yesterday's entry to count as "last". Its "today" moved to the next moon.
- **Browser (Chromium, built client, mocked API, Usership account), 1280 px and 375 px touch:** the link opens the right entry on the first and later visits, the light goes out, and a plain visit to Logs stays at the top.
- **Navigation bug, same browser and mock:** `master` stuck in 3 of 3 runs, this branch fine in 3 of 3. There is no automated test for it in the repository.
- **Not tested:** the live site, real user data, a real phone, an R&D account.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- **Two more widget crashes seen, not fixed.** Each is caught by its own error boundary, so only that part of the dashboard is lost:
  - `SignalStreamWidget.tsx` calls hooks after an early return, so it fails when the third signal arrives (React error 310).
  - `UserMetricsWidget.tsx` calls `classifyPhysiologicalCohort()` without its three arguments, so it always fails.
- Entries older than the latest 500 rows cannot be opened from the block.
- Someone with no saved zone and no entry since v11 still gets a `SYS:` line in server time.
- After changing city, the new zone is looked up in the background, so the first dashboard load may still show the old one.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
