# LOT Self-Assembly Session Report
## 2026-12-29 | Astrology Widget v12: Midnight Clock

**Branch:** `claude/practical-curie-lmexgo`
**Base:** `claude/practical-curie-i90eu5` (`a574d23`), which holds v2 to v11 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v11 `2026-12-15` to `2026-12-28` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` still has a dashboard crash.** `analyzeIntentions()` throws `dayMs is not defined` once the browser has stored a signal. Reproduced again today by running `master`'s own code. The fix is commit `9ae89ef`, one line, included here; it can be cherry-picked alone. Whether the live site runs this version was not checked.
2. **Merge this branch, not the others.** It contains v2 to v12. No astrology work has reached `master` since v1 in July.
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.
4. **Next run, two traps:** `.gitignore` contains `server/`, so new files under `src/server/` need `git add -f`. Install with `npm ci --legacy-peer-deps`; without the lockfile, `server:build` fails on newer packages. `test:astrology:db` also needs any `JWT_SECRET` set.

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
| Zone for the snapshot (v12) | `getLastEntryTimeZone()` in `src/server/utils/logs.ts` | Zone on the user's latest own entry, used when the profile has none |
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

## PART 2: WHAT CHANGED IN v12

**Gap left by v11.** The daily `SYS:` entry is written by a server job at 00:00 UTC, with no browser to name a zone. For someone who never set a city, that one line still showed the server's hour and day, next to entries stamped in their own time.

**Fix.** The job now uses the zone saved on the user's latest own entry (v11 stamps it there).

Example, no saved zone, latest entry written in Tokyo, job at 00:00 UTC:

| | `SYS:` entry |
|---|---|
| v11 | Rat, no local date, no zone |
| v12 | Snake, 09:00 local date, `Asia/Tokyo` |

**Rules**
- A saved profile zone always wins.
- Earlier snapshots are not used as evidence of where someone is; only their other entries are.
- With no zone anywhere, none is claimed, as before.
- The zone is not written to the profile.
- Cost: one extra query per active user without a saved zone, once a day.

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
| Lunar Echo: today's entries, last same phase | v3, v7, v8 | Line 3 |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, tap on phones | v6, v8, v9 | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8, v10 | Logs `SYS:` |
| Live reading shared by widgets | v10 | Dashboard, Logs, Quantum Sign |
| Entries match the dashboard with no city set | v11 | Logs, line 3 |
| Daily snapshot does too | **v12** | Logs `SYS:` |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      78 ok, exit 0
test:astrology:db   19 ok, exit 0 (6 new), against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the count recorded for v11
```

- The new checks run the real snapshot job: latest entry's zone used, an older entry and an earlier snapshot ignored, saved zone wins, no zone claimed when none is known, profile unchanged.
- **Not tested:** a browser (no client code changed in v12), the live site, or real user data.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- Someone with no saved zone and no entry since v11 still gets a `SYS:` line in server time.
- If they travel, the `SYS:` line keeps the old zone until they save something in the new place.
- Entries already saved without a zone cannot be corrected: where they were written is unknown.
- After changing city, the new zone is looked up in the background, so the first dashboard load may still show the old one.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
