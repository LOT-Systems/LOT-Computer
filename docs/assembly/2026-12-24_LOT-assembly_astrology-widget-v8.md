# LOT Self-Assembly Session Report
## 2026-12-24 | Astrology Widget v8: Restored Sky

**Branch:** `claude/practical-curie-9s1u5k`
**Base:** `claude/practical-curie-d87k04` (`77072b2`), which holds v2 to v7 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 `2026-12-15`, v3 `2026-12-16`, v4 `2026-12-17`, v5 `2026-12-21`, v6 `2026-12-22`, v7 `2026-12-23` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` still has a dashboard crash.** `analyzeIntentions()` uses an undeclared `dayMs` and throws once a signal is stored in the browser. It was reproduced on `master` (`9f2b88c`) this session. The fix is commit `9ae89ef`, one line, included in this branch; it can also be cherry-picked alone. Whether the live site runs this version was not checked.
2. **Merge this branch, not the others.** It contains v2 to v8. No astrology work has reached `master` since v1 in July. The other `practical-curie-*` branches (more than 130) are mostly separate rebuilds of "v2".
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
| Logs, read | `src/client/components/Logs.tsx` | Hover label on entries, `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widget | `src/client/components/CosmicUpdateWidget.tsx` | Moon phase as image motif and caption |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 a Logs entry is saved ─► getLogContext() stamps astro* ─► logs table
                                                             │
 restoreSky() (v8) fills in the sky of older entries on read ┤
              full history ◄─────────────────────────────────┤
              GET /api/astrology/rhythm                      │ latest 500 rows
                       ▼                                     ▼
   System.tsx: server rhythm if it matches today,        /api/logs ─► Logs hover, SYS: line
   else built from the loaded rows
      ├─► Astrology, Psychology and My Journey faces
      └─► QIE daily signal ─► P-ASTRO patterns, Cosmic Update
```

---

## PART 2: WHAT CHANGED IN v8

**The problem.** The sky stamp dates from July 2026. Entries saved before it counted towards moons logged, but not towards the user's day, hour, moon or mood, and had no sky label in Logs.

**The fix.** Those entries already hold the local time and time zone they were saved in (`context.date`, `context.timeZone`). `restoreSky()` works out the sky from the two.

- It runs on read. Nothing is written to the database, and there is no migration.
- An entry that already has a stamp is never changed.
- The rhythm, the Logs hover label and the `SYS:` line all use it.
- `createdAt` is deliberately not used. For a note it is when the empty draft was opened, which can be hours before anything was written.
- Entries with no saved time or zone, an unknown zone or an impossible date stay unlabelled. The server saves a local time only when the profile has a time zone.
- Time zone formatters are now cached.

**What users may notice.** Their most-logged day, hour and moon can shift, because more of their history now counts.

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
| Most-logged rokuyo and days until the next | v2, v3, v7, **v8 older entries** | Line 2 |
| Lunar Echo: today's entries, last same phase | v3, v7, **v8 older entries** | Line 3 |
| Your hour | v6, v7, **v8 older entries** | Line 3, QIE |
| Lunar Mood from check-ins | v4, v7, **v8 older entries** | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, v7 | My Journey face |
| Sky label on entries (hover) | v6, **v8 older entries** | Logs |
| `ASTRO:` line, `· echo` | v1 to v5, **v8 older entries** | Logs `SYS:` |
| Daily signal | v1 to v7 | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
npm run test:astrology      69 ok, exit 0
npm run test:astrology:db   13 ok, exit 0, against a throwaway Postgres 16
npm run client:build        exit 0
npm run server:build        exit 0
tsc --noEmit                103 errors, the same count as the v7 base
```

- **Accuracy:** the restored sky equals the live stamp at 480 moments over two years in each of five time zones (2,400 in all, no differences).
- **Speed:** 20,000 unstamped entries, the most one request reads, took 644 ms. That blocks the server while it runs. Typical accounts are far smaller.
- **Browser (Chromium, built client, mocked API, only unstamped entries):** the personal lines, hover labels and `SYS:` line all appear, with no page errors. The rhythm endpoint was mocked as failing, so this covers the fallback path; the server path is covered by the database test.
- **Not tested:** the HTTP route behind a real login, the live site, or real user data. How many real entries lack a stamp but have a saved time is unknown.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- The Logs hover label cannot be reached on touch devices.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.
- If very large accounts appear, cache the rhythm per user and day.

---

*LOT Self-Assembly Engine — automated session*
