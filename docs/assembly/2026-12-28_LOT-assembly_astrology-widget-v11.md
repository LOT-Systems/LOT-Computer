# LOT Self-Assembly Session Report
## 2026-12-28 | Astrology Widget v11: Device Clock

**Branch:** `claude/practical-curie-i90eu5`
**Base:** `claude/practical-curie-k7wdty` (`45c2d23`), which holds v2 to v10 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v10 `2026-12-15` to `2026-12-27` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` still has a dashboard crash.** `analyzeIntentions()` throws `dayMs is not defined` once the browser has stored a signal. Reproduced again today by running `master`'s own code. The fix is commit `9ae89ef`, one line, included here; it can be cherry-picked alone. Whether the live site runs this version was not checked.
2. **Merge this branch, not the others.** It contains v2 to v11. No astrology work has reached `master` since v1 in July.
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.
4. **Next run, two traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps`; without the lockfile, `server:build` fails on newer packages.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the user's time zone and from the conditions under which their own Logs entries were saved.

**Which clock is used:** the profile time zone, set from the city in Settings. If there is none, the browser's zone.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| Live reading | `src/client/hooks/useAmbientSky.ts` | One clock for the dashboard, Logs and Quantum Sign |
| Device zone, sent (v11) | `src/client/utils/time-zone.ts` | `X-Time-Zone` header on API requests that save entries or read the rhythm |
| Device zone, used (v11) | `src/server/utils/time-zone.ts`, session hook in `src/server/index.ts` | Checks the header, holds it for that request, falls back to it |
| Personal rhythm | `src/server/utils/astrology-rhythm.ts` | Reads the user's history (up to 20,000 entries), returns one `AstroRhythm` |
| Endpoint | `GET /api/astrology/rhythm` in `src/server/routes/api.ts` | Signed-in user only |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, daily snapshot | `src/server/scheduled-jobs.ts` | Writes the `SYS:` entry with the same context |
| Logs, read | `src/client/components/Logs.tsx` | Sky label on entries; `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widgets | `CosmicUpdateWidget.tsx`, `QuantumSignWidget.tsx` | Moon motif and caption; `Now:` line |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 profile time zone ──(if none)── browser zone, X-Time-Zone
          │                            │
          └──────────┬─────────────────┘
                     ├─► useAmbientSky() ─► dashboard, Logs "echo", Quantum Sign, QIE daily signal
                     └─► getLogContext() stamps astro* ─► logs table
                                                            │
        dashboard ◄── GET /api/astrology/rhythm ◄───────────┤
        Logs labels ◄── /api/logs (latest 500 rows) ◄───────┘
```

---

## PART 2: WHAT CHANGED IN v11

**Fault in v10.** Someone who never set a city has no saved time zone. Their dashboard used the browser's time, but their entries were stamped in the server's time, with no local date. The entry and the dashboard disagreed, and "your hour" and "today's entries" were counted on the wrong clock.

**Fix.** The browser names its zone with each request, and the server uses it when the profile has none.

Example, browser in Tokyo at 10:05, server in UTC, no saved zone:

| | Dashboard | Entry saved at that moment |
|---|---|---|
| v10 | Snake | Ox, no local date, no zone |
| v11 | Snake | Snake, `2026-12-28 10:05:52`, `Asia/Tokyo` |

**Rules**
- A saved profile zone always wins, so nothing changes for users who set a city.
- The device zone is never saved to the profile. It is saved on the entry, in the `timeZone` field that already existed.
- A header that is not a real zone name is ignored.

**Side effect:** AI questions, recipes and stories read the same context, so for these users they now also get the local date instead of the server's.

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, v6 | Line 1 |
| Zodiac hour, profile zone, else device zone | original, v10, **v11** | Line 1, Logs, Quantum Sign |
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
| `ASTRO:` line, `· echo` | v1 to v5, v8, v10 | Logs `SYS:` |
| Live reading shared by widgets | v10 | Dashboard, Logs, Quantum Sign |
| Entries match the dashboard with no city set | **v11** | Logs, line 3 |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      78 ok, exit 0 (5 new)
test:astrology:db   13 ok, exit 0, against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the count recorded for v10
```

- **Real built server, throwaway Postgres, real session lookup:** the example above; an invalid zone name is ignored; a New York profile with a Tokyo browser is stamped in New York time; both profiles were unchanged afterwards.
- **Browser (Chromium set to Tokyo, same server):** the dashboard shows Snake, `/api/logs` and `/api/astrology/rhythm` carry the header, no page errors.
- **Not tested:** saving an entry by typing in the browser (entries were posted to the API directly), the live site, or real user data.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- The daily snapshot runs without a browser, so for users with no saved zone its `SYS:` line is still in server time.
- Entries already saved without a zone cannot be corrected: where they were written is unknown.
- After changing city, the new zone is looked up in the background, so the first dashboard load may still show the old one.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
