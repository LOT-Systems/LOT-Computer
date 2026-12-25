# LOT Self-Assembly Session Report
## 2026-12-25 | Astrology Widget v9: Sky in Hand

**Branch:** `claude/practical-curie-46r4xa`
**Base:** `claude/practical-curie-9s1u5k` (`b904f9f`), which holds v2 to v8 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 to v8 `2026-12-15` to `2026-12-24` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` has a dashboard crash.** `analyzeIntentions()` uses an undeclared `dayMs` and throws once a signal is stored in the browser. Reproduced on `master` again this session. The fix is commit `9ae89ef`, one line, included in this branch; it can also be cherry-picked alone. Whether the live site runs this version was not checked.
2. **Merge this branch, not the others.** It contains v2 to v9. No astrology work has reached `master` since v1 in July. The other `practical-curie-*` branches (more than 130) are mostly separate rebuilds of "v2".
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the profile time zone and from the conditions under which the user's own Logs entries were saved.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| Personal rhythm | `src/server/utils/astrology-rhythm.ts` | Reads the user's history (up to 20,000 entries), returns one `AstroRhythm` |
| Endpoint | `GET /api/astrology/rhythm` in `src/server/routes/api.ts` | Signed-in user only |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, read | `src/client/components/Logs.tsx` `EntryStamp` (v9) | Sky label on entries; `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widget | `src/client/components/CosmicUpdateWidget.tsx` | Moon phase as image motif and caption |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 a Logs entry is saved ─► getLogContext() stamps astro* ─► logs table
                                                             │
 restoreSky() fills in the sky of older entries on read ─────┤
              full history ◄─────────────────────────────────┤
              GET /api/astrology/rhythm                      │ latest 500 rows
                       ▼                                     ▼
   System.tsx: server rhythm if it matches today,        /api/logs ─► Logs: EntryStamp, SYS: line
   else built from the loaded rows
      ├─► Astrology, Psychology and My Journey faces
      └─► QIE daily signal ─► P-ASTRO patterns, Cosmic Update
```

---

## PART 2: WHAT CHANGED IN v9

**The problem.** The dashboard tells users which day, hour and moon they write under, but on a phone they could not see that on the entries themselves. The sky label appeared only on hover, and was switched off entirely on screens under 640 px.

**The change.** On a small screen, tapping an entry's date opens its weather, place and sky underneath. Tapping again closes it. Hover on larger screens works as before.

- The label existed as two copies, one for notes and one for every other entry. Both now use one component, `EntryStamp`.
- An entry with a city but no weather used to read " – Los Angeles". The stray dash is gone.
- The About page mentions the tap.
- No server, database or calculation changes.

**Limit.** Nothing on screen hints that the date can be tapped; only the About page says so. The tap has no keyboard equivalent.

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, v6 | Line 1 |
| Zodiac hour, profile time zone | original, v2 | Line 1, Logs |
| Rokuyo and lunar date, lunisolar | original, v5 | Line 1, Logs |
| Moon phase and %, true moon | v1, v5 | Line 1, Logs |
| Countdown to full or new moon | v4, v6 | Line 1 |
| Favored / neutral / caution window | v2 | Line 2, `SYS:`, Psychology face |
| Most-logged rokuyo and days until the next | v2, v3, v7, v8 | Line 2 |
| Lunar Echo: today's entries, last same phase | v3, v7, v8 | Line 3 |
| Your hour | v6, v7, v8 | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, v8 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries: hover, **tap on phones (v9)** | v6, v8, **v9** | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, v8 | Logs `SYS:` |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
test:astrology      69 ok, exit 0
test:astrology:db   exit 0, against a throwaway Postgres 16
client:build        exit 0
server:build        exit 0
tsc --noEmit        103 errors, the same ones as the v8 base
```

- **Browser (Chromium, built client, mocked API):** at 375 px with touch, the label is hidden, opens readable on tap and closes on the next tap, for a note and for a check-in, with no sideways scroll. At 1280 px, hover still shows it. `SYS:` entries print the sky once. No page errors.
- **Not tested:** a real phone, the HTTP route behind a real login, the live site, or real user data.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.
- The rhythm endpoint reads up to 20,000 entries per request (644 ms measured in v8). If very large accounts appear, cache it per user and day.

---

*LOT Self-Assembly Engine — automated session*
