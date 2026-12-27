# LOT Self-Assembly Session Report
## 2026-12-27 | Astrology Widget v10: One Clock

**Branch:** `claude/practical-curie-k7wdty`
**Base:** `claude/practical-curie-46r4xa` (`893fc54`), which holds v2 to v9 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v9 `2026-12-15` to `2026-12-25` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` still has a dashboard crash.** `analyzeIntentions()` uses an undeclared `dayMs` and throws once a signal is stored in the browser. Earlier sessions reproduced it; `master` has not changed since. The fix is commit `9ae89ef`, one line, included in this branch; it can also be cherry-picked alone. Whether the live site runs this version was not checked.
2. **Merge this branch, not the others.** It contains v2 to v10. No astrology work has reached `master` since v1 in July.
3. **`claude/practical-curie-c3p58a` (2026-12-26) is a separate "v2" built from `master`.** It found real faults that v9 still had. Those are fixed here, so it does not need merging. Its tap-to-open detail panel was not carried over.
4. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the profile time zone and from the conditions under which the user's own Logs entries were saved.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| Live reading (v10) | `src/client/hooks/useAmbientSky.ts` | One clock for the dashboard, Logs and Quantum Sign |
| Profile time zone (v10) | `src/server/models/user.ts` `useProfileView()` | Sends `timeZone` in `GET /api/me`, to the signed-in user only |
| Personal rhythm | `src/server/utils/astrology-rhythm.ts` | Reads the user's history (up to 20,000 entries), returns one `AstroRhythm` |
| Endpoint | `GET /api/astrology/rhythm` in `src/server/routes/api.ts` | Signed-in user only |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry, with the same context since v10 |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries (`EntryStamp`); `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx` | Moon motif and caption; `Now:` line |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 Settings: city ─► profile time zone ─► GET /api/me ─► useAmbientSky()
                          │                              ├─► dashboard block ─► QIE daily signal
                          │                              ├─► Logs "echo" mark
                          ▼                              └─► Quantum Sign "Now:"
 entry or daily snapshot saved ─► getLogContext() stamps astro* ─► logs table
                                                                     │
        dashboard ◄── GET /api/astrology/rhythm (full history) ◄─────┤
        Logs labels and SYS: line ◄── /api/logs (latest 500 rows) ◄──┘
```

---

## PART 2: WHAT CHANGED IN v10

| Fault in v9 | Effect | Fix |
|---|---|---|
| `GET /api/me` never sent `timeZone` | The dashboard always used device time, although v2 to v9 documented the profile zone. Logs entries used the profile zone, so the two could disagree | The field is sent |
| The daily snapshot job saved an empty context | It is the only writer of `SYS:` entries, so their `ASTRO:`, `POS:`, `TMP:` and `HUM:` lines never appeared | The job saves the normal log context |
| The reading refreshed every 15 minutes, never on returning to the tab | Up to 15 minutes late after an hour or day change, longer after a hidden tab | Checked every minute and on return; re-renders only when something changed |
| Saving Settings erased the saved time zone when the zone lookup came back empty | New entries lost their local time and were stamped in server time | The saved zone is kept unless the city or country changed |

**New:** Quantum Sign's patches view shows the live sky: `Now: Horse • Taian • Waning Gibbous (new in 12d)`.

**Example.** Device in New York, profile city Tokyo, 27 December, 10:50 in Tokyo. v9 showed Dog, Butsumetsu, "Caution". v10 shows Snake, Taian, "Favored", which is what an entry saved at that moment is stamped with.

**What users may notice.** Someone away from their saved city now sees that city's day and hour until they change it in Settings. Snapshots already saved with an empty context stay without a sky line; nothing is written back.

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, v6 | Line 1 |
| Zodiac hour, profile time zone | original, **v10** in the browser | Line 1, Logs, Quantum Sign |
| Rokuyo and lunar date, lunisolar | original, v5 | Line 1, Logs, Quantum Sign |
| Moon phase and %, true moon | v1, v5 | Line 1, Logs, Quantum Sign |
| Countdown to full or new moon | v4, v6 | Line 1, Quantum Sign |
| Favored / neutral / caution window | v2 | Line 2, `SYS:`, Psychology face |
| Most-logged rokuyo and days until the next | v2, v3, v7, v8 | Line 2 |
| Lunar Echo: today's entries, last same phase | v3, v7, v8 | Line 3 |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, tap on phones | v6, v8, v9 | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8, **first visible in v10** | Logs `SYS:` |
| Live reading shared by widgets | **v10** | Dashboard, Logs, Quantum Sign |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      73 ok, exit 0
test:astrology:db   exit 0, against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same ones as the v9 base
```

- **Real API routes and the real snapshot job, throwaway Postgres, sign-in stubbed:** `/api/me` returns the zone (v9: missing). The snapshot row carries sky, city and zone (v9: `{}`). An empty zone lookup keeps the zone; moving replaces it; moving with an empty lookup clears it. Outside lookups were stubbed.
- **Browser (Chromium, built client, mocked API), v9 and v10 side by side:** the example above; v10 follows the hour change within 11 minutes of simulated time and v9 does not; the `Now:` line and `ASTRO:` line appear in v10. No page errors.
- **Not tested:** the return-to-tab refresh in a browser, a real login, the live site, or real user data.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- A user with no saved time zone sees device time on the dashboard, but their entries are stamped in server time. Sending the browser's zone with the entry would fix it.
- After changing city, the new zone is looked up in the background, so the first dashboard load may still show the old one.
- The snapshot job now makes one weather-cache lookup per active user (up to 2,000).
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
