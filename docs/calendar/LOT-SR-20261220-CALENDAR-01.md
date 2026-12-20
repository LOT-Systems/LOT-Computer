# SESSION REPORT — CALENDAR WIDGET v2 · TIME TRACKING + ALERT NET
## Date: 2026-12-20 · Branch: `claude/dreamy-babbage-5o0zzn`
### Session Type: Scheduled routine "Calendar" · Session 01

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  CALENDAR v2 · TIME TRACKING · ALERT NET · LOG INTEGRATION       ║
║  DTG 202344J DEC 26 · STATUS: GREEN                              ║
║  Authorized: S-2 // routine trigger (unattended)                 ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. MISSION

> Make a reliable Calendar widget that tracks time and logs into Log with
> stylish military-grade event notifications. Keep the minimalist UI.

**Entering state:** `CalendarWidget.tsx` (281 lines): month grid, date-only
Note/Task/Call entries written as `calendar_entry` logs, upcoming list derived
from `/api/logs`. No times, no alerts, no way to complete or cancel an entry.

---

## 2. RELIABILITY FINDINGS (fixed this session)

| # | Finding | Impact | Fix |
|---|---------|--------|-----|
| R1 | Widget read entries from `/api/logs`, which is capped at **500 rows** | Active users would silently lose older future entries from the calendar | New `GET /api/calendar` feed: only calendar events, up to 5000 rows, independent of the Log window |
| R2 | Entries could never be completed or cancelled | Stale entries stayed in "upcoming" forever | Append-only `calendar_status` events (`done` / `cancelled`), latest wins |
| R3 | No validation of `metadata.date` | Malformed dates (`2026-02-30`) rendered as "Invalid Date" | `isValidDate` / `isValidTime` guards in the fold; bad rows are dropped/sanitised |
| R4 | `System.tsx` "Next:" line ignored state | Would show cancelled items | Now uses the same fold (`buildEntries` + `upcomingEntries`) |
| R5 | Month grid built with `dayjs().year().month()` chain; 5 or 6 rows | Layout jump between months | `monthGrid()` built from native local dates, always 6×7 |
| R6 | Narrow screens (<480px): grid and rows overflowed (pre-existing) | Horizontal scroll on phones | Compact grid with letter header row, short dates, wrapping form |

---

## 3. WHAT SHIPPED

### 3.1 Time tracking
- Optional **time field** (`HH:mm`, native time input) on every entry.
- Timed entries sort chronologically inside their day; all-day entries lead.
- **Live countdown** under the next timed entry: `T-00:09:52`, `T-3D 04H`.
  Ticks every 1s only when the target is <24h away, otherwise every 30s,
  and pauses while the tab is hidden.
- Timed entries stay in "upcoming" for a 30-min grace window after T-0.

### 3.2 Alert net — military message precedence
| Precedence | Phase | Trigger | Behaviour | Logged |
|---|---|---|---|---|
| **FLASH** | `T-0` | Event time (≤30 min late still fires) | Blinking marker, solid border, stays until **ACK**, vibrate, `requireInteraction` system notification | ✅ `calendar_alert` |
| **IMMEDIATE** | `T-15` | 15 min before | Countdown to T-0, auto-dismiss 20s | — (ephemeral) |
| **ROUTINE** | `DAY` | All-day entry, on the day | "DAY BRIEF", auto-dismiss 20s | ✅ `calendar_alert` |

- Each alert card shows precedence, **DTG** (date-time group, `211430J DEC 26`,
  NATO "J" = local), `TYPE // text`, countdown, and **DONE** / **ACK**.
- If the app opens late, only the highest phase fires (no stale T-15 before T-0).
- **App-wide:** `CalendarAlerts` is mounted at the app root next to
  `ConnectionStatus`, so alerts fire on every tab, not only System.
- **Dedup, two layers:** localStorage claim (same device, cross-tab; written
  *before* side effects) + `calendar_alert` logs (cross-device). Scheduler
  never runs before the feed has loaded.
- **Background alerts:** browser Notification only when the tab is hidden and
  permission is granted. Widget offers a one-line "Arm background alerts"
  when a timed entry exists; if blocked it says in-app alerts stay active.

### 3.3 Log integration
New events, registered in `/api/logs` displayable list and rendered in Logs:
- `calendar_entry` — now shows the text and `date time`.
- `calendar_status` — `DONE` / `CANCELLED` with the entry line.
- `calendar_alert` — `ALERT:` block: precedence, phase, `TYPE // text`, `DTG …`.

Log text lines (plain, greppable):
```
[SCHEDULE] task: Review report (Tuesday, December 22, 2026 09:15)
[ALERT] FLASH · T-0 · CALL: Dentist @ 14:30
[ALERT] ROUTINE · DAY BRIEF · TASK: Ship Calendar v2
[STATUS] call: Dentist — DONE
```

### 3.4 Minimalist UI preserved
Same Block, same `<— Month —>` header, same `M21` letter-day grid, same
Note/Task/Call selector. Additions are one time input, a grey countdown line,
and Done/Cancel revealed only when a row is tapped.

---

## 4. FILES

| File | Change |
|---|---|
| `src/client/utils/calendar.ts` | **NEW** — pure core: fold, validation, upcoming/next, `dueAlerts`, DTG, countdown, month grid |
| `src/client/components/CalendarAlerts.tsx` | **NEW** — app-wide alert host + scheduler |
| `src/client/components/CalendarWidget.tsx` | Rewritten on the core: time, countdown, Done/Cancel, phone layout |
| `src/client/components/Logs.tsx` | Renderers for `calendar_status`, `calendar_alert`; richer `calendar_entry` |
| `src/client/components/System.tsx` | "Next:" uses the fold, shows time |
| `src/client/entries/app.tsx` | Mounts `<CalendarAlerts />` |
| `src/client/queries.ts` | `useCalendar()` → `/api/calendar` (60s stale, 5-min refetch) |
| `src/server/routes/api.ts` | `GET /api/calendar`; new events in displayable list |
| `scripts/tests/test-calendar-core.ts` | **NEW** — 43 deterministic checks |
| `docs/calendar/*.png` | Screenshots from this session |

No DB migration: everything rides on the existing `logs` table (append-only).
Legacy `calendar_entry` rows (no `time`) remain valid as all-day entries.

---

## 5. VERIFICATION — ALL GREEN

```
CHECK                                   RESULT
─────────────────────────────────────── ─────────────────────────────
Core logic (43 checks) TZ=UTC           PASS 43 / FAIL 0
  … TZ=America/Los_Angeles              PASS 43 / FAIL 0
  … TZ=Asia/Tokyo                       PASS 43 / FAIL 0
  … TZ=Australia/Lord_Howe (30-min DST) PASS 43 / FAIL 0
Client tsc vs baseline                  0 new errors (104 pre-existing, untouched)
Server tsc                              0 errors
Client production build                 completed
Browser harness (Playwright, mocked API, fake clock 14:30:05)
  FLASH T-0 fired + logged              ✅ [ALERT] FLASH · T-0 · CALL: Dentist @ 14:30
  ROUTINE DAY fired + logged            ✅
  IMMEDIATE T-15 fired, not logged      ✅
  DONE → calendar_status                ✅ refId a, done
  ACK dismiss, no re-fire on next tick  ✅ 0 alerts left
  Add timed entry                       ✅ metadata.time = 09:15
  Row Cancel → calendar_status          ✅ cancelled
  390px phone width, no overflow        ✅
```

Screenshots: `20261220-alerts.png`, `20261220-widget-desktop.png`,
`20261220-widget-phone.png` (this folder).

Not verified here: a live run against Postgres (no DB in this sandbox), and
real OS-level notifications (headless Chromium denies permission).

---

## 6. KNOWN LIMITS / NEXT SESSION QUEUE

1. **Alerts need an open tab.** There's no service worker or Web Push, so a
   closed browser gets nothing. Next step: a Web Push subscription + a
   server-side scheduled job that sends T-15/T-0 from `scheduled-jobs.ts`.
2. **Edit / reschedule** an entry (today: cancel + re-add). Could be a
   `calendar_status` with `status: 'scheduled'` plus new `date/time` (the fold
   already accepts `scheduled`).
3. **Recurrence** (daily / weekly) for routines.
4. **Lead-time setting** (T-15 fixed today; T-5 / T-30 / T-60 options).
5. Optional **audio cue** for FLASH, gated on the existing `isSoundOn` store.
6. Server-side validation of `calendar_*` metadata in `POST /api/logs`.

---

```
END OF REPORT // CALENDAR-01 // BUILD GREEN // AWAITING NEXT TASKING
```
