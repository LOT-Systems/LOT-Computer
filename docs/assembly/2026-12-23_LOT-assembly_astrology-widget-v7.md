# LOT Self-Assembly Session Report
## 2026-12-23 | Astrology Widget v7: Whole Memory

**Branch:** `claude/practical-curie-d87k04`
**Base:** `claude/practical-curie-iktk1q` (`ad2c526`), which holds v2 to v6 on top of `master` (`9f2b88c`)
**Previous passes:** v1 `2026-07-27`, v2 `2026-12-15`, v3 `2026-12-16`, v4 `2026-12-17`, v5 `2026-12-21`, v6 `2026-12-22` (all in `docs/assembly/`)
**Session type:** Automated / Scheduled (routine "The Astrology Widget")

---

## READ FIRST

1. **`master` still has the dashboard crash found in v6.** `analyzeIntentions()` uses an undeclared `dayMs`, so the System page fails with "dayMs is not defined" once a signal is stored in the browser (the second visit). The fix is commit `9ae89ef`. It is one line, is included in this branch, and cherry-picks onto `master` alone. Whether the live site runs this version of `master` was not checked.
2. **Merge this branch, not the others.** It contains v2 to v7. No astrology work has reached `master` since v1 in July, and there are 134 `practical-curie-*` branches, mostly separate rebuilds of "v2".
3. **Next run: start from the newest branch in this chain, not from `master`,** unless it has been merged.

---

## PART 1: UNDERSTANDING

The block shows **ambient conditions**: today's sky and calendar, the same for everyone in a time zone. It is not a natal chart, and no birth data is asked for or stored. Personalization comes only from the profile time zone and from the conditions stamped on the user's own Logs entries.

| Layer | Location | Role |
|---|---|---|
| Math | `src/shared/utils/astrology.ts` | Pure functions, used by client and server |
| **Personal rhythm** | `src/server/utils/astrology-rhythm.ts` | **New.** Reads the user's full history, returns one `AstroRhythm` |
| **Endpoint** | `GET /api/astrology/rhythm` in `src/server/routes/api.ts` | **New.** Signed-in user only |
| Dashboard | `src/client/components/System.tsx` | Compact and "pro" layouts. Pro cycles Astrology → Psychology → My Journey → Biofield |
| Logs, write | `src/server/utils/logs.ts` `getLogContext()` | Stamps `astro*` fields on each entry's `context` (JSONB, no migration) |
| Logs, read | `src/client/components/Logs.tsx` | Hover label on every entry, `ASTRO:` line on `SYS:` entries |
| Signal bus | `src/client/stores/intentionEngine.ts` | One `ambient_reading` a day, plus the P-ASTRO patterns |
| Other widget | `src/client/components/CosmicUpdateWidget.tsx` | Moon phase as image motif and caption |
| In-app docs | `src/client/components/About.tsx` | "Astrology Widget" section |

```
 a Logs entry is saved ─► getLogContext() stamps astro* ─► logs table
                                                             │
              full history, own entries only ◄───────────────┤
              GET /api/astrology/rhythm                      │ latest 500 rows
                       │                                     ▼
                       ▼                                 /api/logs
   System.tsx: server rhythm if it matches today, else built from loaded rows
      ├─► Astrology, Psychology and My Journey faces
      └─► QIE daily signal ─► P-ASTRO patterns, Cosmic Update
```

---

## PART 2: WHAT CHANGED IN v7

**The problem.** `/api/logs` returns the latest 500 rows, and system events count towards that. On a busy account the user's own entries fall out of the window. Their day, hour and moon then disappear or describe only the last few days.

**The fix.**

- The server reads up to 20,000 of the user's own entries and runs the same functions the dashboard uses.
- It fetches the stamps, not the writing. Of each entry's text, only the first non-blank character is read, to skip blank drafts.
- If the user hides activity logs, only notes are counted, as in `/api/logs`.
- The dashboard asks again when Logs are refetched and when the day or moon phase changes.
- If the endpoint fails, or its answer is for another day, the dashboard falls back to the loaded rows, as in v6.
- The daily QIE signal waits for this answer, so patterns use full-history values.
- "5+ moons logged" loses its "+" when everything was counted.
- Dates from an earlier year now show the year ("last Full Moon logged Nov 5, 2025").

**About page corrected.** It said Shakku is risky at noon and Tomobiki is lucky at midday. Tradition, and the widget's own logic, say the reverse for both.

**Repository trap.** `.gitignore` line 50 (`server/`) also matches `src/server/`. New files there are ignored without a warning and need `git add -f`.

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
| Most-logged rokuyo and days until the next | v2, v3, **v7 full history** | Line 2 |
| Lunar Echo: today's entries, last same phase | v3, **v7 full history** | Line 3 |
| Your hour | v6, **v7 full history** | Line 3, QIE |
| Lunar Mood from check-ins | v4, **v7 full history** | Line 3, Psychology face |
| Lunation Journey: moons logged, streak | v5, **v7 full history** | My Journey face |
| Sky label on every entry (hover) | v6 | Logs |
| `ASTRO:` line, moon day, `· echo` | v1 to v5 | Logs `SYS:` |
| Daily signal | v1 to **v7** | QIE |
| Patterns: favored-window, caution-rest, new-moon-intention, full-moon-review, lunar-mood-dip, personal-hour | v3 to v6 | Directives |
| Moon motif | v4 | Cosmic Update |
| Natal chart | never, by design | — |

---

## PART 4: VERIFICATION

```
npm run test:astrology      57/57 ok (54 before)
npm run test:astrology:db   11/11 ok, new, against a throwaway Postgres 16
npm run client:build        exit 0
npm run server:build        exit 0
tsc --noEmit                103 errors, the same count as before this session
```

- **Database test:** 20 old notes under 700 newer system rows, plus blank drafts and another user's note. It checks that the notes are found and the rest is excluded, and covers the entry cap, the hidden-activity setting and an empty account.
- **Browser (Chromium, built client, mocked API):** 499 system rows and no personal entries loaded. With the endpoint up, the personal lines appear. With it returning 500, the block falls back. Both survive a reload with no page errors.
- **Not tested:** the HTTP route behind a real login, the live site, real user data, or response time on a very large account.

The database test needs `DB_*` and the server's other required variables, and refuses any database whose name does not end in `_test`.

---

## KNOWN LIMITS / NEXT PASSES

- **Merge first.** Further passes have little value until this lands.
- Entries from before July 2026 carry no sky stamp. They count towards moons logged, but not towards day, hour or mood. They could be computed from `createdAt`.
- The Logs hover label cannot be reached on touch devices.
- Rokuyo can be a day off when a new moon falls within minutes of midnight in Japan.

---

*LOT Self-Assembly Engine — automated session*
