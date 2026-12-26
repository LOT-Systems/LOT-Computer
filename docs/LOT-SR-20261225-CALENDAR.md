```
LOT SYSTEMS — SESSION REPORT
ID      : LOT-SR-20261225-CALENDAR
DATE    : 2026-12-25
CLASS   : ENGINEERING
SUBJECT : Calendar — timed alerts, time tracking, Log records
BRANCH  : claude/dreamy-babbage-s4nm9w
STATUS  : GREEN on branch. Not merged, not deployed.
```

## 1. Result

The Calendar now takes a time, alerts when the event is due, tracks time against an
entry, and writes each step to the Log.

| Moment | On screen | In the Log |
|---|---|---|
| Entry added | Listed, with a countdown on the next timed entry (`T-00:14`) | `CAL:` |
| 10 minutes before | `STANDBY · CALL  T-00:09:59` | none |
| Event time | `EXECUTE · CALL  T+00:00:00`, stays until ACK or START | `ALERT:` on time or late |
| Start, then Stop | `REC 00:12:41` | `TRACK:` start, stop, duration |
| Cancel | Entry removed | `ABORT:` |

How to use it: Add date, pick a day, Note / Task / Call, set a time (optional), Add.
Tap a listed entry for Start and Cancel.

- Entries without a time alert at 09:00 on their day.
- Alerts appear on every tab of the app, not only System.
- A short tone plays if the hourly chime is enabled in Settings.
- If LOT is open in a background tab, a system notification is sent as well. The
  browser asks for permission the first time a timed entry is added.

## 2. Reliability faults fixed in the Calendar

| Fault | Fix |
|---|---|
| Entries vanished once 500 newer Log records existed, or when activity logs were hidden | Calendar reads its own endpoint, `GET /api/calendar` |
| A failed save cleared the typed text without a message | Text is kept; "Not saved. Try again." |
| "Today" went stale after midnight | Runs off a live clock |
| The Log showed an entry's type and date but not its text | Text and time added |
| On phones the month grid ran off screen and "Note / Task / Call" was out of reach | Grid uses the full width; the link sits below it |

Each alert, stop, and cancel is recorded once, even with several tabs or devices open.
An alert that cannot reach the server is retried every 30 seconds. An alert arriving
while a note is being typed in the Log does not disturb the note.

## 3. Crashes fixed outside the Calendar

These existed before this session. On a test Usership account they crashed widgets and
stopped the whole page updating, so tabs no longer switched and the Calendar froze.

| File | Fault |
|---|---|
| `intentionEngine.ts` | Undefined `dayMs` in Pattern 147 crashed the whole System page |
| `UserMetricsWidget.tsx` | Classifier called without arguments; the Dashboard group always crashed |
| `SignalStreamWidget.tsx`, `EvolutionWidget.tsx` | Hook placed after an early return |
| `usePunctuationContext.ts` | Endless update loop while logs were loading |

## 4. Verification

Run against the built server, a temporary Postgres database, and Chromium.

| Check | Result |
|---|---|
| Alert timing logic (`yarn test:calendar`) | 11/11; also run in Tokyo and New York time zones |
| API: validation, ownership, 12 simultaneous alerts, tracking, 600 newer logs | 8/8 |
| Browser: failed save, standby, alert over Log, retry, reload, track, Log records | 7/7, no page errors |
| 390px-wide screen: add and cancel an entry | Pass |
| Types | Server clean. Client: no new errors, two old ones removed |

Only the timing logic tests are in the repository. The API and browser checks were
one-off scripts. Not tested: the system notification, the alert tone, and real phones.

## 5. Limits

- Alerts need LOT open, in a tab or as an installed app. If it was closed at the event
  time, the alert shows as LATE on the next open, for up to 24 hours. Alerts with the app
  fully closed would need web push: a server-side sender and stored device subscriptions.
- No recurring events and no editing. To change an entry, cancel it and add it again.
- Times are local wall-clock time: a 14:30 entry fires at 14:30 wherever the device is.
- The Calendar widget is still shown only on the R&D and Usership layout.

## 6. Open items

1. **Security.** `PUT /api/logs/:id` does not check who owns the note. Confirmed on the
   test server: one user changed another user's note. The note's ID is needed. Not
   changed here because it is outside the Calendar. The fix is one ownership condition in
   `src/server/routes/api.ts`.
2. The System page is still wider than a phone screen because of other widgets.
3. Decide whether alerts should work with the app closed (web push).

## 7. Files

```
NEW  src/shared/utils/calendar.ts            timing rules, shared by server and client
NEW  src/server/routes/calendar.ts           list, create, alert, ack, start, stop, cancel
NEW  src/client/hooks/useCalendar.ts         data access
NEW  src/client/components/CalendarAlerts.tsx
NEW  scripts/tests/test-calendar.ts
MOD  CalendarWidget, Logs, System, About, app.tsx, queries, sovietChime, api.ts, sw.js
```

No database migration is needed. Existing entries keep working.
