# SESSION REPORT — CALENDAR WIDGET · ALERT NET v1
## Date: 2026-12-07 · Branch: claude/dreamy-babbage-jhuwhq
### Session Type: Scheduled · Feature hardening — Calendar widget

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  CALENDAR · ALERT NET v1                                         ║
║  December 7, 2026 · scheduled run (unattended)                   ║
║  STATUS: GREEN · client build OK · server tsc 0 errors · 10/10   ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. MISSION

Continue the Calendar widget on its existing foundation. Keep the minimalist UI.
Target: a reliable Calendar that tracks time, logs into the Log, and raises
military-grade event notifications.

## 2. BASE STATE (ENTERING)

`src/client/components/CalendarWidget.tsx` (281 lines):

- Month grid + Note / Task / Call entry, written as `calendar_entry` logs.
- Date only. No time of day, no alerts, no way to close an entry.
- Read entries from `/api/logs`, which is capped at **500 rows**. An entry
  scheduled weeks ahead could drop out of the widget once newer logs pushed it
  past the cap. **This was the main reliability defect.**
- `dayjs(entry.date)` parsing plus no status: finished items stayed "upcoming" forever.

## 3. WHAT SHIPPED

### 3.1 Core logic — `src/client/utils/calendar.ts` (new, pure)

| Function | Role |
|---|---|
| `foldEntries(logs)` | Builds entries from the Log. The latest `calendar_status` wins. Double-submits within 10 s are collapsed. Invalid dates are dropped. |
| `getUpcoming / getOverdue` | Open entries from today onward. Overdue covers open tasks and calls from earlier days (notes are never overdue). |
| `getMonthWeeks` | Monday-first grid built from a fixed day-1 anchor. Trailing weeks that fall wholly in the next month are trimmed. |
| `getDueAlerts` | The alert scheduler (rules in 3.3). |
| `formatDTG` | Military date-time group, local zone: `081430L DEC 26`. |
| `formatCountdown` | `T-1D 04H` · `T-00:45` · `T+01:15` · `TODAY` · `T-3D` |
| `priorityOf` | CALL → FLASH · TASK → IMMEDIATE · NOTE → ROUTINE |

Date and time are parsed as local wall-clock time through `new Date(y, m, d, hh, mm)`, so there is no UTC drift.

### 3.2 Log integration (server, `src/server/routes/api.ts`)

| Endpoint | Purpose |
|---|---|
| `GET /api/calendar` | Dedicated feed with `calendar_entry`, `calendar_status` and `calendar_alert` only (up to 3000 rows). It does not depend on the 500-row `/logs` window. |
| `POST /api/calendar/:entryId/done\|cancelled\|open` | Writes `calendar_status`, for example `[CAL] COMPLETE · TASK · …`. Checks that the entry belongs to the caller. |
| `POST /api/calendar/:entryId/alert` `{stage}` | Writes `calendar_alert`, for example `[CAL] ALERT T-15 · CALL · …`. **Idempotent** per entry and stage, so several devices produce one Log line. |

- `calendar_status` and `calendar_alert` were added to the displayable Log events.
  `Logs.tsx` renders them as `CAL:` blocks with the DTG.
- The `calendar_entry` Log block now shows the type, the DTG and the entry text.
- The schedule log line format is now `[SCHEDULE] CALL · Investor sync · 081430L DEC 26`.

### 3.3 Alert Net — `src/client/components/CalendarAlerts.tsx` (new)

It is mounted once at the app root, so it keeps watching on every tab. The System tab unmounts when it is inactive, so the widget alone could not do this.

| Entry | Alert stages |
|---|---|
| Timed | **T-15** inside [due−15m, due) · **T-0** inside [due, due+6h] |
| All-day | **T-0** at 0900 local, on that day only |
| Opened late | Only T-0 fires, never both at once. Alerts older than 6 h are dropped. |

- Ticks every 20 s, and again when the tab becomes visible.
- **Dedupe has three layers:** an in-memory ref, `localStorage` (`lot.calendar.delivered`, last 400 keys), and the server-side `calendar_alert` log.
- **Frame:** bordered grid panel, top-right (full width on phones), 4 px accent bar on the left, uppercase tracked monospace numerals.
  - Header: `CAL ALERT · FLASH` and `T-15` or `ON TIME`.
  - Body: a live countdown ticking every second, then the DTG and `HRS`.
  - Actions: `[ ACK ]` and `[ COMPLETE ]`.
- **FLASH and IMMEDIATE at T-0:** the accent bar blinks. Respects `prefers-reduced-motion`.
- **Stack and lifecycle:** at most 3 alerts on screen, with a `+N QUEUED` line for the rest. An alert closes itself if its entry is closed on another device.
- **Sound:** 2–3 square-wave pips at 1320 Hz, only if the user's existing **Time Chime** setting is on.
- **Background:** if the tab is hidden and permission was granted, a system notification is sent.

### 3.4 Widget — `CalendarWidget.tsx` (same minimal look)

- **Time field:** optional `HH:MM` next to the text input. Empty means all-day. Max 200 characters. `Esc` cancels.
- **Upcoming list:** rows show `Tue, Dec 8 14:30 … text`. Tapping a row shows
  `CALL · T-1D 04H · 1430 HRS` with **Done / Cancel** (notes show **Clear**).
- **Overdue section:** an `Overdue · N` header above the list, showing the last 5 overdue entries.
- **Grid:** days with open entries are brighter and carry a `·`. Closed entries show struck through under the selected date.
- **Alerts toggle:** `Alerts: On / Off`. Persisted with `isCalendarAlertsArmed`; turning it on asks for notification permission.
- **Errors:** a failed save shows `Not saved. Retry.` and keeps the typed text. Before, the text was cleared even when the save failed.
- **Clock:** countdowns re-render on the minute boundary.
- **System "Next:" line:** now uses the folded feed, so closed entries are excluded and the time is shown.

### 3.5 Security fix (pre-existing, found in review)

`PUT /api/logs/:id` looked up the log with `findByPk` and **did not check
ownership**, so any signed-in user could change another user's `note` text if they knew its id.
It is now scoped with `findOne({ where: { id, userId: req.user.id } })`.

## 4. VERIFICATION

| Check | Result |
|---|---|
| `yarn client:build` | ✅ Client build completed |
| `tsc -p tsconfig.server.json --noEmit` | ✅ 0 errors |
| `tsc -p tsconfig.json --noEmit` (client) | ✅ No new errors. The count went from 107 to 104 pre-existing errors because the old widget's errors are gone. The rest are in `badges.ts`, `Logs.tsx` and `app.tsx`, none in the calendar files. |
| `scripts/test-calendar.ts` | ✅ 10/10 passing, run in both `America/Los_Angeles` and `Asia/Tokyo` |

The tests cover the month grid for all 24 months of 2026–2027, the date and time validators, folding (status, reopen, dedupe, sort), the T-15, T-0, stale and all-day alert windows, dedupe against the Log, DTG and countdown formatting, and the upcoming and overdue lists.

Run them with: `npx tsx --tsconfig tsconfig.json scripts/test-calendar.ts`

**Not verified this session:** the full app was not run against a live database, and no screenshots of the widget or alert were taken. The next session should do a visual pass on a staging account.

## 5. FILES

```
NEW  src/client/utils/calendar.ts             core logic (pure)
NEW  src/client/components/CalendarAlerts.tsx global alert net
NEW  scripts/test-calendar.ts                 logic checks
MOD  src/client/components/CalendarWidget.tsx time, status, overdue, alerts toggle
MOD  src/client/components/Logs.tsx           CAL: status/alert renderers
MOD  src/client/components/System.tsx         "Next:" uses folded feed
MOD  src/client/entries/app.tsx               mount <CalendarAlerts/>
MOD  src/client/queries.ts                    useCalendarLogs, useCalendarAction
MOD  src/client/stores/state.ts               isCalendarAlertsArmed
MOD  src/client/index.css                     .cal-alert frame + flash
MOD  src/server/routes/api.ts                 /calendar feed + actions, PUT ownership fix
```

## 6. BACKLOG — NEXT SESSION

1. Visual QA of the widget and the alert frame across themes (light, dark, custom, mirror) and at phone width.
2. Recurring entries (daily, weekly) stored as a `recurrence` field in metadata, expanded inside `foldEntries`.
3. Server-side delivery (push or email) for alerts while no tab is open. Today alerts need an open tab.
4. Edit an entry (reschedule) by writing `calendar_status` with `status: 'moved'` plus the new date and time.
5. An `.ics` export of open entries.
6. Snooze from the alert (`[ +10 ]`).

---
*Scheduled session · unattended · pushed to `claude/dreamy-babbage-jhuwhq`*
