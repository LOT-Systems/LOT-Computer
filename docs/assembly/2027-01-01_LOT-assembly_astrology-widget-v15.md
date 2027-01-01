# LOT Self-Assembly Session Report
## 2027-01-01 | Astrology Widget v15: Signal Sky

**Branch:** `claude/practical-curie-844ia1`
**Base:** `claude/practical-curie-f5j1xq` (`d7fe63c`), which holds v2 to v14 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v14 `2026-12-15` to `2026-12-31` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **Nothing since v1 (July) has reached `master`.** 142 `claude/practical-curie-*` branches are unmerged. Many are separate rebuilds of v2, because each run starts from `master`. Merge this one branch: it contains v2 to v15. The other branches outside this chain were not compared line by line.
2. **`master` has three dashboard bugs fixed here.** Whether the live site runs this version was not checked.

| Bug on `master` | Who | Fix |
|---|---|---|
| Log and the other tabs do not open from the dashboard until a reload | The paid layout (Usership, R&D) | `445edf9` |
| Dashboard crash, `dayMs is not defined`, once the browser has stored a signal | Everyone | `9ae89ef` |
| Quantum State, Patterns, Feedback, Signal Bus and Integrity disappear when the third signal arrives | Where those widgets are shown | this commit |

3. **Expect conflicts with the Widget Health branch** (`claude/charming-albattani-thnjjb`). A trial merge conflicts in seven files: `ContextualPromptsWidget.tsx`, `Logs.tsx`, `System.tsx`, `usePunctuationContext.ts`, `intentionEngine.ts`, `server/utils/logs.ts`, `shared/types/index.ts`. Merge one, then resolve the other.
4. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.
5. **Next run, traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps`: a plain install ignores the locked versions and breaks `server:build`. Run `npx -y tsx --version` once before running the two test scripts in parallel. `test:astrology:db` needs a `*_test` database and any `JWT_SECRET`. Breakpoints are `phone`, `tablet`, `desktop`; `sm:` does nothing.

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
| Dashboard to Logs | `logToReveal`, `openedLog` in `src/client/stores/state.ts` | The entry to scroll to and light up; the entry itself when it is older than the loaded rows |
| One entry | `GET /api/logs/:id` in `src/server/routes/api.ts` | Signed-in user's own entries only |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry with the same context |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries; `ASTRO:` line on `SYS:` entries; opens the linked entry |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx`, `SignalStreamWidget.tsx` (v15) | Moon motif and caption; `Now:` line; the day's signal in words |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 Logs entry saved ─► getLogContext() stamps astro* ─► logs table
        ▲                                                │
        │ tap "… last logged"            GET /api/astrology/rhythm
        │                                                │
        └──────────── dashboard Astrology block ◄────────┘
                              │
                              └─► one signal a day ─► QIE ─► directives, Cosmic Update, Signal Bus
```

---

## PART 2: WHAT CHANGED IN v15

**1. The Signal Bus no longer crashes.** It called two hooks after an early return, so React stopped it (error 310) when the third signal arrived. It shares an error boundary with four other widgets, so all five disappeared. The return now comes after the hooks, the same change as on the Widget Health branch, so this file merges cleanly.

**2. The Signal Bus shows the sky.** The daily astrology signal used to read "Ambient reading". It now shows what was recorded:

| | Row |
|---|---|
| Before | Astrology · Ambient reading |
| v15 | Astrology · Taian, Full Moon 99%, your day |

"your day" appears when the day's rokuyo is the one you log most under, from your Logs history. The zodiac hour is left out, because the signal is recorded once a day and its hour soon passes. On phones the reading has its own line.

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
| Open that entry in Logs, at any age | v13, v14 | Line 3 → Logs |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, tap on phones | v6, v8, v9 | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8, v10 | Logs `SYS:` |
| Entries and daily snapshot match the dashboard with no city set | v11, v12 | Logs |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| The day's signal in words | **v15** | Signal Bus |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      89 ok, exit 0 (4 new)
test:astrology:db   20 ok, exit 0, against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same count as v14
```

- **Browser (Chromium, the widget mounted alone with empty API answers), 1280 px and 375 px:** going from two signals to three, the old widget fails with error 310 and the new one shows the row.
- **Not tested:** the full dashboard, the live site, real user data, a real phone.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- `UserMetricsWidget.tsx` calls `classifyPhysiologicalCohort()` without its three arguments, so it always fails. Fixed on the Widget Health branch, not here.
- `/api/stats/badges` and `/api/community-emotion` answered 500 in the v14 run. Not fixed here.
- Someone with no saved zone and no entry since v11 still gets a `SYS:` line in server time.
- After changing city, the first dashboard load may still show the old zone.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
