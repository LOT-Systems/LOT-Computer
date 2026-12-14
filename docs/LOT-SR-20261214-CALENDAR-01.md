```
╔══════════════════════════════════════════════════════════════════════╗
║                  LOT SYSTEMS — TERMINAL SESSION REPORT               ║
╠══════════════════════════════════════════════════════════════════════╣
║  ID       : LOT-SR-20261214-CALENDAR-01                              ║
║  DATE     : 2026-12-14                                               ║
║  CLASS    : ENGINEERING                                              ║
║  MODULE   : CALENDAR WIDGET · SESSION 01                             ║
║  TRIGGER  : Scheduled routine "Calendar"                             ║
║  STATUS   : GREEN                                                    ║
╚══════════════════════════════════════════════════════════════════════╝
```

## INTAKE

```
INPUT    : "Continue the Calendar widget. Keep minimalist UI. Reliable calendar
           that tracks time and logs into Log with military-grade event
           notifications. Push a full .MD report after each session."
ACTION   : Harden data path · add time-of-day · add alert engine · add status
           (done / cancel) · Log renderers · tests
BRANCH   : claude/dreamy-babbage-itb242
```

## ORIENT — FOUNDATION FOUND

```
CalendarWidget.tsx   281 lines · month grid · note/task/call · upcoming list
Storage              calendar_entry logs via POST /api/logs
Read path            GET /api/logs (LIMIT 500)
```

### Defects in the foundation

```
D1  RELIABILITY  Entries read from /api/logs, capped at 500 rows. A heavy
                 logger loses future entries once 500 newer logs exist.
D2  RELIABILITY  No server-side validation; malformed date/text accepted.
D3  TIME         Date only. No time of day, no countdown.
D4  LIFECYCLE    No way to complete or cancel an entry; it stays "upcoming"
                 until the date passes.
D5  NOTIFY       No notifications of any kind.
D6  LOG UI       calendar_entry log card showed type + date, not the text.
D7  KEYS         React keys by index — list reorders could mis-attach state.
```

## BUILD

### Data model — append-only, lives entirely in the Log

```
EVENT             METADATA                                       MEANING
calendar_entry    { date, time?, text, entryType }               create (id = log id)
calendar_status   { entryId, status: open|done|cancelled }       latest wins
calendar_alert    { entryId, stage, dtg, date, time, text, ... } alert fired (dedupe)
```

No migration needed. Old entries (no `time`) still load as all-day entries.

### Alert doctrine

```
STAGE   FIRES                              GRACE (fires if tab opens late)
T-15    15 min before a timed entry        until T-0
T-0     at the entry time                  60 min
DAY     08:00 local, all-day entries       12 h
```

- Only the latest due stage fires, so opening the app late never double-alerts.
- Stale alerts outside the grace window are dropped, not fired.
- Done / cancelled entries never alert.
- Dedupe has three layers: server ledger (`calendar_alert` logs), localStorage
  (works across tabs), and in-session memory.
- The scan waits for the ledger to load before firing, so a cold start cannot
  log the same alert twice.

### Notification surfaces

```
1  IN-APP BANNER  (always)   bordered block, pulsing square, stage, Zulu DTG,
                             live T-minus countdown, ACK / DONE
2  LOG RECORD     (always)   calendar_alert → "CAL-ALRT:" card in Log
3  TONE           (armed)    3 square-wave pips (880/880/1320 Hz), ~0.5 s
4  SYSTEM NOTICE  (armed)    browser Notification, tag = entry:stage
```

"Alerts off / Alerts armed" toggle next to *Add date*. Arming asks for browser
notification permission once. Off by default, in line with the About page
doctrine ("No push. No interruption.") — the user opts in.

Example alert line written to the Log:

```
[ALERT T-15] CALL: Dentist · 14:30 · 152230Z DEC 26
```

### Files

```
NEW  src/client/utils/calendar.ts       Pure engine: fold ledger, alert schedule,
                                        time parser, DTG, countdown
NEW  src/server/utils/calendar.ts       validateCalendarLog() — boundary checks
NEW  scripts/tests/test-calendar.ts     10 tests (engine + validation)
MOD  src/server/routes/api.ts           GET /api/calendar (full ledger, 5000 cap)
                                        POST /api/logs validates calendar_* events
                                        /api/logs whitelist += calendar_status, calendar_alert
MOD  src/client/queries.ts              useCalendar() — 60 s stale, 5 min refetch, refetch on focus
MOD  src/client/components/CalendarWidget.tsx
                                        time input (9 / 930 / 9:30 / 21.05), NEXT countdown,
                                        alert banners, Done / Cancel, armed toggle,
                                        Esc to close form, dot marker on days with entries,
                                        stable keys, error message if a save fails
MOD  src/client/components/Logs.tsx     CAL: shows text + time; new CAL-ALRT: and status cards
MOD  src/client/components/System.tsx   "Next:" uses the same engine (skips done/cancelled, shows time)
MOD  package.json                       yarn test:calendar
```

### Defect closure

```
D1  CLOSED  /api/calendar reads the whole ledger; falls back to /api/logs if it fails
D2  CLOSED  validateCalendarLog rejects bad date/time/type/status/stage
D3  CLOSED  optional HH:MM + live T-minus countdown
D4  CLOSED  Done / Cancel via calendar_status, optimistic with rollback
D5  CLOSED  4-surface alert system (above)
D6  CLOSED  Log cards show text, time, stage, DTG
D7  CLOSED  keys by entry id
```

## CHECKS

```
CHECK                                   RESULT
Engine + validation tests               10/10 PASS  · TZ America/Los_Angeles
                                        10/10 PASS  · TZ Asia/Tokyo
                                        10/10 PASS  · TZ UTC
tsc --noEmit (client)                   104 errors before = 104 after · 0 new
yarn server:build                       PASS
yarn client:build                       PASS (pre-existing duplicate-key warnings in badges.ts)
Browser render                          NOT RUN — needs a live DB + auth session
```

## KNOWN LIMITS / NEXT SESSION

```
L1  Alerts fire only while the System tab (where the widget lives) is open.
    Next: move the scan into an app-level hook so it runs on every tab, and/or
    add a server scheduled job that writes missed alerts into the Log.
L2  No edit / reschedule. Next: calendar_entry supersede (new entry + status
    "moved" pointing to it).
L3  No recurring entries (daily / weekly). Next: an rrule-lite field on the entry.
L4  Reopen exists in the ledger model ("open") but has no button yet.
L5  Times are device-local. An entry made in one time zone fires at the same
    wall-clock time in another. DTG (Zulu) is shown so the absolute time is visible.
L6  Browser render not verified this session. Next: a Playwright check against
    a dev server with a seeded user.
```

## LEXICON

```
LEDGER    the append-only set of calendar_* logs; the single source of truth
STAGE     an alert step: T-15, T-0, DAY
GRACE     how long after a stage is due it may still fire
DTG       date-time group, DDHHMMZ MON YY, always Zulu
ARMED     user opted in to tone + system notifications
```
