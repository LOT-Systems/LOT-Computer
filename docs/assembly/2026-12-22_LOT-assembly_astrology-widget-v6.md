# LOT Self-Assembly Session Report
## 2026-12-22 | Astrology Widget v6: Own Hand · Dashboard Crash Fix

**Branch:** `claude/practical-curie-iktk1q`
**Base:** `claude/practical-curie-ajkwo4` (`9fad60d`), which holds v2 to v5 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 `2026-12-15`, v3 `2026-12-16`, v4 `2026-12-17`, v5 `2026-12-21` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

### 1. `master` crashes the dashboard for returning users

QIE v112 (2026-08-03) added Pattern 147, which uses a variable, `dayMs`, that is not declared in `analyzeIntentions()`. The line only runs once a signal is stored in the browser, so a first visit works and the **next page load shows "Something went wrong. dayMs is not defined"** instead of the System page.

- Reproduced in Chromium on a clean build of `master` with a mocked API: first load fine, reload crashes.
- Fixed in one line, in its own commit, `fix(qie): dashboard crash for returning users`. Cherry-picked onto `master`, the reload renders normally.
- While the error is there, no QIE pattern updates either. The astrology patterns added in v3 and v4 could never fire.

It was not checked whether the live site is running this version of `master`.

### 2. This routine has been rebuilding the same feature

Every run starts from `master`, and nothing since v1 (PR #92, July) has been merged. The remote holds more than 130 unmerged astrology commits on `practical-curie-*` branches, most of them a separate "v2". v2 to v6 is the one continuous chain.

**This branch contains v2 to v6 and is the one to merge.** Until it is merged, the next run should start from it, not from `master`. The other branches can be closed.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart. No birth data is asked for or stored. Personalization comes only from the user's time zone and from the conditions stamped on their own Logs entries.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by both client and server |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. The pro block cycles Astrology → Psychology → My Journey → Biofield |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, read | `src/client/components/Logs.tsx` | Hover label on every entry, `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, `getLatestAstrologyReading()`, P-ASTRO patterns |
| Other widget | `src/client/components/CosmicUpdateWidget.tsx` | Uses the moon phase as an image motif and in captions |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |
| Tests | `scripts/tests/test-astrology.ts` | `npm run test:astrology`, 54 checks |

```
 shared/utils/astrology.ts
   ├─► server getLogContext() ─► Log.context.astro* ─┐
   └─► System.tsx reading (profile timeZone)         │
         ▲  affinity · hour · echo · mood · journey  │
         └───────────── /api/logs ◄──────────────────┤
         └─► QIE signal ─► P-ASTRO ─► intentions, selfcare, journal
                        └► CosmicUpdateWidget        └─► Logs.tsx hover + ASTRO:
```

Facts about Logs that affect this widget:

- `/api/logs` returns the **latest 500 rows**. The v5 report said there is no limit. That was wrong.
- The first row is usually an **empty draft note** the server creates for the next entry. Its `createdAt` is when the draft was opened, not when the user wrote.
- A note gets its stamp the first time text is saved, and keeps it when edited later.
- Rows mix the user's entries with system events (snapshots, jobs, badges, logins).
- Production entries since July carry **v1 stamps**: a flat-cycle rokuyo and no `astroDayKey`, but a local `context.date`.

---

## PART 2: WHAT CHANGED IN v6

### Fixed

| Problem | Fix |
|---|---|
| Dashboard crash, QIE never analyzing (above) | One line, own commit. A test now runs the real engine |
| "full today" on the evening **before** the full moon ("today" meant "within 24h") | Counts calendar dates in the user's time zone. Dec 22 evening in Los Angeles now reads "full tomorrow" |
| Zodiac sign changed on a fixed date | Uses the Sun's true position. Capricorn began 2026-12-21 20:50 UTC, not on "Dec 22" |
| System events counted as the user's habits | `isPersonalEntry()` keeps only what the user made. Applies to affinity, echo, journey and hour |
| The empty draft counted as "1 this moon" and extended the streak | Same filter |
| v1 stamps were not converted to the corrected rokuyo calendar and could not be dated | Both now use `context.date`, so entries since July count properly |
| Lunar month totals looked complete at the 500-row limit | Shown as a minimum, e.g. "5+ moons logged" |
| `getLatestAstrologyReading()` could return an old reading once the bus was full and re-sorted | Picks by timestamp |
| `· echo` markers in Logs stayed on the reading from page load | Re-read on each Logs fetch |

### Added

1. **The sky on every Logs entry.** Hovering an entry shows, under the weather, `Taian · Snake hr · Waxing Gibbous`. Before, only `SYS:` entries showed it. Desktop only, like the weather label.
2. **Your hour.** The zodiac hour the user's own entries cluster in: `your hour is Snake 9–11`, or `this is your hour (31%)` while it is open. Needs 6 stamped entries.
3. **`astro-personal-hour` pattern.** When that hour is open and nothing was written in 24 hours, the QIE passively suggests the journal.
4. **About page** now describes the lunisolar rokuyo, true Sun sign, countdown and "Your Rhythm".

What the block looks like now (test data):

```
Astrology:  Capricorn • Rooster • Taian (11/13) • Waxing Gibbous (96%, full in 2d)
            Favored — Auspicious all day • you log most on Sensho • next Sensho in 2d
            Logs: last Waxing Gibbous logged Dec 18 • your hour is Snake 9–11
```

---

## PART 3: FEATURES BREAKDOWN

| Feature | Since | Shown in |
|---|---|---|
| Sun sign, true ingress | original, **v6** | Line 1 |
| Zodiac hour, profile time zone | original, v2 | Line 1, Logs |
| Rokuyo, lunisolar | original, v5 | Line 1, Logs |
| Lunar date with leap months | v5 | Line 1, `SYS:` |
| Moon phase and %, true moon | v1, v5 | Line 1, Logs |
| Countdown to full or new moon, calendar days | v4, **v6** | Line 1 |
| Favored / neutral / caution window and hint | v2 | Line 2, `SYS:`, Psychology face |
| Most-logged rokuyo and days until the next | v2, v3, **v6 own entries** | Line 2 |
| Lunar Echo: today's entries, last same phase | v3, **v6 own entries** | Line 3 |
| Your hour | **v6** | Line 3, QIE |
| Lunar Mood from check-ins | v4 | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, **v6 own entries** | My Journey face |
| Sky label on every entry | **v6** | Logs hover |
| `ASTRO:` line, moon day, `· echo` | v1 to v5 | Logs `SYS:` |
| Daily signal to the QIE | v1 to **v6** | Signal bus |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip | v3, v4 (**first able to run in v6**) | Directives |
| Pattern: personal-hour | **v6** | Directives |
| Cosmic Update moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
npm run test:astrology   54/54 ok
npm run client:build     exit 0
npm run server:build     exit 0
tsc --noEmit             103 errors, all older than this session (104 before; the dayMs error is gone)
Chromium, mocked API     v6: dashboard renders on first load and reload; Logs hover checked
                         master: crashes on reload; master + the one-line fix: renders
```

- Two older checks expected the "within 24h" countdown and were corrected to calendar days.
- Leap months match the known Japanese calendar for 2020, 2023, 2025 and 2028.
- Not tested: a real database, the live site, or a real user's Logs.
- Install with `npm ci --legacy-peer-deps`. Ignoring the lockfile pulls newer types and breaks the server build.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge this branch.** Further passes have little value until then.
- The 500-row limit bounds every personal number. For busy accounts, system events use up much of it. A small server endpoint that aggregates only the user's own entries is the best next feature.
- The hover label is not reachable on touch devices.
- Rokuyo can be a day off in rare cases where a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
