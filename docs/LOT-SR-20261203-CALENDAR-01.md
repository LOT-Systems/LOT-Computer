```
╔══════════════════════════════════════════════════════════════════════╗
║                  LOT SYSTEMS — TERMINAL SESSION REPORT               ║
╠══════════════════════════════════════════════════════════════════════╣
║  ID       : LOT-SR-20261203-CALENDAR-01                              ║
║  DATE     : 2026-12-03                                               ║
║  CLASS    : ENGINEERING · CALENDAR WIDGET                            ║
║  MODE     : SCHEDULED TASK (UNATTENDED)                              ║
║  BRANCH   : claude/dreamy-babbage-f5rfpg                             ║
║  STATUS   : GREEN                                                    ║
╚══════════════════════════════════════════════════════════════════════╝
```

## INTAKE

```
INPUT    : Continue the Calendar widget. Keep the minimalist UI. Make it a
           reliable widget that tracks time and logs into Log, with
           military-grade event notifications. Push a full .MD report.
CLASS    : ENGINEERING
ROUTE    : src/client (widget + alert monitor + engine), src/server (log allowlist),
           docs/ (this report)
```

## ORIENT — STATE AT START

```
CalendarWidget.tsx : 281 lines. Date-only entries (note/task/call) stored as
                     calendar_entry logs. No time of day, no status, no alerts.
Alerts             : none.
Log renderer       : CAL: showed type + raw date only.
Tests              : none for calendar.
```

### Defects found in the existing widget

```
D-1  Month grid overflow. getMonthWeeks() built the month with
     dayjs().year(y).month(m) — on the 29th/30th/31st this rolls into the
     next month (31 JAN → .month(1) → 03 MAR). Grid showed the wrong month
     on those days.                                              → FIXED
D-2  No way to complete or remove an entry. Past tasks lingered forever;
     System "Next:" counted closed work.                         → FIXED
D-3  Enter key could double-submit while the POST was in flight. → FIXED
D-4  Long date labels used whitespace-nowrap → horizontal scroll at
     phone width (measured 462px at a 390px viewport).           → FIXED
```

## BUILD

### 1 · Calendar engine — `src/client/utils/calendar.ts` (NEW, pure)

```
Append-only model on top of Log — no schema change, no migration:
  calendar_entry   { date, time?, text, entryType }      creates an entry (id = log.id)
  calendar_update  { refId, action: done|drop|restore }  status, last write wins
  calendar_alert   { refId, key, stage, dtg, ... }       alert ledger (dedupe)

buildEntries()    fold the log stream → entries with status, sorted (all-day first)
upcoming()        active, today onward
overdue()         active task/call whose day passed (notes never go overdue)
nextEntry()       nearest timed entry ahead, else nearest all-day from tomorrow
dueAlerts()       alerts due now and not yet fired
parseTimeInput()  lenient 24h input: 9 · 930 · 0930 · 9:30 · 7.45 → HH:mm
formatCountdown() T-02:14:05 · T-3D 04:10 · T+00:05:12
formatDTG()       date-time group, local: 031430L DEC 26 · all-day 03----L DEC 26
getMonthGrid()    ISO-week grid from day 1 — fixes D-1
```

### 2 · Alert doctrine

```
STAGE   TRIGGER                                   TOAST LABEL
T-15    timed entry, 0 < start-now ≤ 15 min       CAL // T-15
T-0     timed entry, start reached, ≤ 30 min late CAL // T-0 · EXECUTE (pulsing ■)
D-0     all-day entry, its day, from 08:00 local  CAL // D-DAY

Fire-once guarantee — key = <entryId>:<stage>, checked against:
  1. calendar_alert ledger in Log (survives devices + reloads)
  2. localStorage mirror lot.calendar.fired (claimed BEFORE the POST, so a
     second tab or tick cannot double-fire)
  3. in-memory session set
Closed (done/dropped) entries never alert. No alerts before the Log has loaded.
Opening the app late fires only the stage that is due now — no T-15 + T-0 pair.
```

### 3 · Alert monitor — `src/client/components/CalendarAlerts.tsx` (NEW)

```
Mounted once at the app root (app.tsx), so alerts fire on every tab — the
System tab unmounts when inactive, so the widget alone could not carry this.
Check cadence: every 15 s + on tab focus + whenever the Log changes.

Toast (top-right desktop, full-width with 16px gutters on phone, max 3):
  ┌──────────────────────────────────────────┐
  │ ■ CAL // T-15                T-00:09:59  │
  │ CALL · Sync with K.                      │
  │ DTG 031400L DEC 26                [ACK]  │
  └──────────────────────────────────────────┘
Live countdown in the card. [ACK] stows it; auto-stows after 5 min.

"Alerts: Silent | Armed" toggle in the widget (default Silent):
  Armed → requests browser Notification permission from the click, plays a
  quiet square-wave chirp (2 pulses pre-alert, 3 pulses on T-0), and sends a
  system notification when the tab is in the background.
  The in-app toast and the Log record fire either way.
```

### 4 · Widget — `src/client/components/CalendarWidget.tsx`

```
Layout unchanged: Add date → month grid → Note / Task / Call → list.
+ Optional HH:MM field next to the text field (invalid time is struck through
  and blocks Add).
+ Countdown line under "Add date": T-02:14:05 · <next entry>  (all-day: T-2D).
  Ticks in its own component, so the widget re-renders once a minute, not
  once a second.
+ Tap any entry → Done · Drop (closed entries → Restore). Closed entries show
  struck through on their day and leave the upcoming list. Optimistic.
+ OVERDUE · <date> rows for open past tasks/calls, above the upcoming list.
+ Upcoming rows show time: Friday, December 4, 2026 · 15:30
+ Day markers count only active entries.
```

### 5 · Log + wiring

```
api.ts        GET /logs allowlist += calendar_update, calendar_alert
              moduleMap += calendar_update → calendar
Logs.tsx      CAL:      type · text · DTG
              CAL-UPD:  DONE / DROPPED / RESTORED · type · text      (new)
              CAL-ALRT: ■ T-15 / T-0 · EXECUTE / D-DAY · text · DTG  (new)
System.tsx    "Next:" uses the engine (skips done/dropped) and shows time
package.json  test:calendar
```

## VERIFY

```
CHECK                                              RESULT
tsc --noEmit (whole project)                       104 errors before · 104 after · 0 NEW
yarn client:build                                  PASS
yarn server:build                                  PASS
yarn test:calendar (engine, 19 cases)              19/19 PASS
Browser run — Chromium, real bundle, mocked /api/logs,
fake clock at 03 DEC 2026 13:50 America/New_York:  21/21 PASS
  · T-15 + D-0 fire on load and are written to Log
  · reload → zero re-fires, zero toasts
  · clock → 14:00:20 → T-0 · EXECUTE fires and is logged; ACK clears it
  · Done → calendar_update logged, row leaves the list
  · Drop on an overdue task clears it
  · 25:00 blocks Add; 1530 saves as 15:30 on the selected date
  · 390px viewport: toast inside the gutters, no horizontal scroll
  · zero console errors
```

## FILES

```
NEW  src/client/utils/calendar.ts
NEW  src/client/components/CalendarAlerts.tsx
NEW  scripts/tests/test-calendar.ts
NEW  docs/LOT-SR-20261203-CALENDAR-01.md
MOD  src/client/components/CalendarWidget.tsx
MOD  src/client/components/Logs.tsx
MOD  src/client/components/System.tsx
MOD  src/client/entries/app.tsx
MOD  src/server/routes/api.ts
MOD  package.json
```

## LIMITS — KNOWN, NOT HIDDEN

```
L-1  No push service. Alerts need an open LOT tab (foreground or background).
     A closed browser fires the due stage the next time LOT opens, within
     the 30-minute T-0 grace window; after that the entry just shows in the list.
L-2  Times are device-local. An entry made at 14:00 in New York alerts at 14:00
     wherever the device is set — no time-zone stamp is stored yet.
L-3  Two devices open at the same second can both log one alert. The Log
     ledger converges on the next refetch.
L-4  No edit-in-place for entry text or time. The workaround is Drop + re-add.
L-5  Pre-existing, outside the calendar: PUT /api/logs/:id loads the log with
     findByPk and never checks the owner, so any signed-in user who knows a
     note's id can overwrite or delete it. Recommend scoping it with
     findOne({ where: { id, userId: req.user.id } }). Not changed this session.
```

## NEXT SESSION — QUEUE

```
Q-1  Store tz offset with timed entries (L-2).
Q-2  Edit entry text and time (L-4).
Q-3  Server-side Web Push from a scheduled job, so alerts fire with no tab open (L-1).
Q-4  Repeating entries (daily / weekly / monthly).
Q-5  Weekly calendar adherence in the Log: done vs dropped vs overdue.
```

```
══════════════════════════════════════════════════════════════════════
 END OF REPORT · LOT-SR-20261203-CALENDAR-01 · STATUS GREEN
══════════════════════════════════════════════════════════════════════
```
