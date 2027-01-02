# LOT Self-Assembly Session Report
## 2027-01-02 | Astrology Widget v16: New City

**Branch:** `claude/practical-curie-qc6cjj`
**Base:** `claude/practical-curie-844ia1` (`6acf551`), which holds v2 to v15 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v15 `2026-12-15` to `2027-01-01` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **Nothing since v1 (July) has reached `master`.** Merge this one branch: it contains v2 to v16. The other `claude/practical-curie-*` branches are mostly separate rebuilds of v2, because each run starts from `master`. They were not compared line by line.
2. **`master` has three dashboard bugs fixed here** (found in v6, v12/v13 and v15). Whether the live site runs this version was not checked.

| Bug on `master` | Who | Fix |
|---|---|---|
| Log and the other tabs do not open from the dashboard until a reload | The paid layout (Usership, R&D) | `445edf9` |
| Dashboard crash, `dayMs is not defined`, once the browser has stored a signal | Everyone | `9ae89ef` |
| Quantum State, Patterns, Feedback, Signal Bus and Integrity disappear when the third signal arrives | Where those widgets are shown | `6acf551` |

3. **Expect conflicts with the Widget Health branches** (`claude/charming-albattani-*`). See Part 4.
4. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged. The clone is shallow and holds only `master`, so fetch `claude/practical-curie-*` first.
5. **Next run, traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps`: a plain install ignores the locked versions. `test:astrology:db` needs a `*_test` database and any `JWT_SECRET`. The server rate-limits a browser test after a few page loads; restart it between runs. Breakpoints are `phone`, `tablet`, `desktop`; `sm:` does nothing.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the user's time zone and from the conditions under which their own Logs entries were saved.

**Which clock is used:** the profile time zone, set from the city in Settings. If there is none, the browser's zone.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| Live reading | `src/client/hooks/useAmbientSky.ts` | One clock for the dashboard, Logs and Quantum Sign |
| City to zone | `src/server/utils/profile-time-zone.ts` (v16) | Sets the profile zone when Settings are saved |
| Device zone | `src/client/utils/time-zone.ts`, `src/server/utils/time-zone.ts` | `X-Time-Zone` header, used when the profile has no zone |
| Personal rhythm | `src/server/utils/astrology-rhythm.ts`, `GET /api/astrology/rhythm` | Reads the user's history (up to 20,000 entries), returns one `AstroRhythm` |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Dashboard to Logs | `logToReveal`, `openedLog` in `src/client/stores/state.ts` | The entry to scroll to and light up; the entry itself when it is older than the loaded rows |
| One entry | `GET /api/logs/:id` in `src/server/routes/api.ts` | Signed-in user's own entries only |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry with the same context |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries; `ASTRO:` line on `SYS:` entries; opens the linked entry |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, one more if the zone changes (v16), plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx`, `SignalStreamWidget.tsx` | Moon motif and caption; `Now:` line; the day's signal in words |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 Settings: city ─► profile time zone ─┐
                                      ▼
 Logs entry saved ─► getLogContext() stamps astro* ─► logs table
        ▲                                                │
        │ tap "… last logged"            GET /api/astrology/rhythm
        │                                                │
        └──────────── dashboard Astrology block ◄────────┘
                              │
                              └─► one signal a day ─► QIE ─► directives, Cosmic Update, Signal Bus
```

---

## PART 2: WHAT CHANGED IN v16

Saving a new city used to answer first and look up the time zone afterwards. The dashboard that opened next had already read the old zone.

| After moving New York → Tokyo | v15 | v16 |
|---|---|---|
| Dashboard right after saving | Dog · Butsumetsu (11/24), New York | Snake · Taian (11/25), Tokyo |
| The `CFG:` entry for the move in Logs | City Tokyo, sky and zone of New York | City, sky and zone of Tokyo |

1. **The zone is found before the page reloads.** Only when the city or country changed, and for at most 2.5 seconds. A slower lookup finishes in the background, and open tabs are told to refresh.
2. **The `CFG:` entry is written after the lookup,** so its sky matches its city.
3. **One lookup fewer.** The city search is expected to return the time zone with the coordinates. GeoNames, which needs `GEONAMES_USERNAME`, is now only the fallback.
4. **Failures are handled.** The lookup stops after 8 seconds. If it fails, someone who has moved falls back to the device zone; someone who has not keeps their zone. A late answer cannot overwrite a city saved after it.
5. **The daily signal follows the move.** If the zone changes within the same day, a new `ambient_reading` is recorded, so hour-based patterns use the hour on screen.

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, v6 | Line 1 |
| Zodiac hour, profile zone, else device zone | original, v10, v11 | Line 1, Logs, Quantum Sign |
| Rokuyo and lunar date, lunisolar | original, v5 | Line 1, Logs, Quantum Sign |
| Moon phase and %, true moon | v1, v5 | Line 1, Logs, Quantum Sign |
| Countdown to full or new moon | v4, v6 | Line 1, Quantum Sign |
| Reading moves with a new city at once | **v16** | Line 1, Logs, QIE |
| Favored / neutral / caution window | v2 | Line 2, `SYS:`, Psychology face |
| Most-logged rokuyo and days until the next | v2, v3, v7, v8 | Line 2 |
| Lunar Echo: today's entries | v3, v7, v8 | Line 3 |
| Lunar Echo: same phase, previous moon | v3, v13 | Line 3 |
| Open that entry in Logs, at any age | v13, v14 | Line 3 → Logs |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, tap on phones | v6, v8, v9 | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8, v10 | Logs `SYS:` |
| Entries and daily snapshot match the dashboard with no city set | v11, v12 | Logs |
| Daily signal | v1 to v7, v16 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| The day's signal in words | v15 | Signal Bus |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      93 ok, exit 0 (4 new)
test:astrology:db   26 ok, exit 0 (6 new), against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same count as v15
```

- **Browser (Chromium), v15 and v16 built servers side by side:** the table in Part 2 is what each one showed and stored. The save took about 0.4 s with a stubbed 0.35 s lookup.
- **The city lookup was stubbed.** This environment cannot reach Open-Meteo or GeoNames. That Open-Meteo's answer includes `timezone` was not confirmed; if it does not, GeoNames is used as before.
- **Not tested:** the Settings form itself (the browser posted to its endpoint), the live site, real user data, a real phone, a zone change within one day beyond the unit test.
- **Widget Health conflicts:** a trial merge with the newest one, `claude/charming-albattani-764fhk`, conflicts in eight files: `ContextualPromptsWidget.tsx`, `Logs.tsx`, `SignalStreamWidget.tsx`, `System.tsx`, `usePunctuationContext.ts`, `intentionEngine.ts`, `server/utils/logs.ts`, `shared/types/index.ts`. Merge one, then resolve the other.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- `UserMetricsWidget.tsx` calls `classifyPhysiologicalCohort()` without its three arguments, so it always fails. Not fixed here.
- `/api/community-emotion` still answers 500 against the test database: column `emotionalState` does not exist. `/api/stats/badges` did so in v14 and was not rechecked. Not fixed here.
- Someone with no saved zone and no entry since v11 still gets a `SYS:` line in server time.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
