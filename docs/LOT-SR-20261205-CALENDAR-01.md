# SESSION REPORT — CALENDAR WIDGET v2 · ALERT ENGINE
## Date: 2026-12-05 · Branch: claude/dreamy-babbage-m37iwe
### Session Type: Scheduled · Feature hardening — Calendar widget

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  CALENDAR v2 · TIMED ENTRIES · CAL·ALERT ENGINE                  ║
║  December 5, 2026 · Scheduled run (unattended)                   ║
║  STATUS: GREEN — build ✓  types ✓ (0 new)  tests 27/27 ✓         ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. MISSION

> Continue the Calendar widget independently. Keep the minimalist UI. Make it a reliable
> calendar that tracks time and logs into Log, with military-grade event notifications.

**Base state:** `CalendarWidget.tsx` (281 lines): month grid, date-only Note/Task/Call entries
stored as `calendar_entry` logs, upcoming list. No times, no status, no notifications. A month-overflow bug
in the grid.

---

## 2. WHAT SHIPPED

| # | Capability | Detail |
|---|------------|--------|
| 1 | **Timed entries** | Optional `HH:MM` (24h) per entry. Validated; can't schedule a time that has already passed today. Entries with no time are all-day. |
| 2 | **CAL·ALERT engine** | Mounted once at app root (`app.tsx`), so alerts fire on any tab. Checks every 15s and on focus/visibility. |
| 3 | **Alert schedule** | Timed: `T-15` (15 min before) and `T-0` (at start, can still fire up to 30 min late). All-day: `DAY` at 08:00 local. App opened late: only the latest phase fires. Never fires after the grace window. |
| 4 | **Military banner** | Fixed top bar, inverted (`bg-acc text-bac`), uppercase/tracking: `■ CAL·ALERT T-0 1430L T+00:31`, type and text, `+N Q` queue count, **Done** / **Ack** (Esc = Ack). Blinking `■` for T-0, steady `□` for T-15/DAY. Stays on screen until acknowledged. |
| 5 | **Alerts On/Off** | Per-device toggle in the widget. On = two-tone square-wave chirp (three pips at T-0) plus an OS notification (asks permission on click). Off = banner only. |
| 6 | **Logged into Log** | Every fired alert and every status change is written as a `calendar_alert` log. Rendered in Logs as `CAL·ALR:` / `CAL·ST:` blocks. `calendar_entry` blocks now show text and `1430L`/`ALL-DAY`. |
| 7 | **Entry status** | Click an entry → `Done` / `Cancel`. Status is stored as an event (latest wins). Closed entries drop out of Upcoming and alerts; they show `✓` / struck through on their date. |
| 8 | **Countdown** | When the next timed entry is within 24h: `T-13:59  1430L · Dmitry — node0 cutover`. Ticks every second only inside the last hour, every 30s otherwise. |
| 9 | **Grid fix** | `getMonthGrid()` builds dates from parts. The old `dayjs().year(y).month(m)` overflowed on the 29th–31st (e.g. on Jan 31, "February" rendered as March). Dates that have entries show `·`. |

### Screens (harness render, mocked logs)

| DAY alert + queue | T-0 alert | Widget open |
|---|---|---|
| ![](assets/calendar/alert-day.png) | ![](assets/calendar/alert-t0.png) | ![](assets/calendar/widget-open.png) |

---

## 3. DATA MODEL — EVENT-SOURCED, NO MIGRATION

```
calendar_entry   metadata { date:'YYYY-MM-DD', text, entryType:'note'|'task'|'call', time:'HH:mm'|null }
calendar_alert   metadata { entryId, phase, date, time, entryType, text }
                 phase ∈ T-15 | T-0 | DAY        → alert fired
                 phase ∈ DONE | CANCEL           → status change (latest createdAt wins)
```

**Dedupe (no double alerts or double logs), three layers:**
1. Server: `calendar_alert` logs in `/api/logs`. Works across devices.
2. `localStorage` ledger `lot:calendar:fired` (last 300 keys). Works across tabs.
3. In-memory set. Covers the gap while a POST is in flight, and private mode where storage is blocked.

The engine does nothing until `/api/logs` has loaded, so a cold start never re-fires alerts the server already holds.
New logs go straight into the react-query cache, with no refetch. `/api/logs` has no LIMIT, so avoiding refetches matters.

Old entries (date-only, no `time`) load unchanged as all-day entries.

---

## 4. FILES

| File | Change |
|------|--------|
| `src/client/utils/calendar.ts` | **NEW**: pure core: parse/fold, schedule, countdown, `1430L` format, month grid |
| `src/client/stores/calendarAlerts.ts` | **NEW**: alert queue, armed pref, fired ledger, chirp, OS notify |
| `src/client/components/CalendarAlerts.tsx` | **NEW**: engine hook + banner + shared `useCalendarActions()` |
| `src/client/components/CalendarWidget.tsx` | Rewritten on the core: time input, status, countdown, alerts toggle, error states |
| `src/client/entries/app.tsx` | Mount `<CalendarAlerts/>` at the root, inside an error boundary |
| `src/client/components/Logs.tsx` | `calendar_alert` renderer; richer `calendar_entry` |
| `src/server/routes/api.ts` | `calendar_alert` added to displayable events; **ownership check on `PUT /logs/:id`** |
| `scripts/tests/test-calendar.ts` | **NEW**: 27 logic tests (`yarn test:calendar`) |

---

## 5. SECURITY FINDING (FIXED)

`PUT /api/logs/:id` loaded the log by primary key with **no `userId` check**. Any logged-in user
who knew a note's id could overwrite it, or delete it by sending empty text. It now returns 404 unless
`log.userId === req.user.id`. One-line fix, no behaviour change for the owner.

---

## 6. VERIFICATION

```
yarn build                         EXIT 0   (client + server)
tsc --noEmit (client)              104 errors before · 104 after · 0 new
yarn test:calendar                 27 passed, 0 failed
  TZ=America/Los_Angeles           27/27
  TZ=Asia/Kolkata                  27/27
  TZ=Pacific/Auckland              27/27
Playwright harness (clock pinned to 2026-12-05 14:16 local, /api/logs mocked)
  → DAY alert + T-15 queued        ✓  POST [CAL·ALERT] DAY · TASK · ALL-DAY · Groceries
                                   ✓  POST [CAL·ALERT] T-15 · CALL · 1430L · Dmitry — node0 cutover
  → fast-forward 14:30 → T-0       ✓  POST [CAL·ALERT] T-0 · CALL · 1430L · …
  → Done from banner               ✓  POST [CAL·DONE] CALL · 2026-12-05 1430L · …
  → add timed call Dec 9 10:00     ✓  POST [SCHEDULE] call: Investor sync (… 10:00)
  → page errors                    0 (one unrelated DNS miss from the harness host)
```

Not verified: a live run against the production DB/SSE stack, and OS notifications on iOS Safari
(those need a service worker or an installed PWA; the in-app banner still works there).

---

## 7. KNOWN LIMITS / NEXT SESSION

1. **Background alerts:** alerts fire only while a LOT tab is open. Background browsers slow timers to about once a minute, so alerts can arrive up to ~60s late. Next step: server-side job + Web Push (service worker), or an email/SMS fallback for `T-15`.
2. **Edit / reschedule:** entries can't be edited yet, only Done/Cancel and re-add. Proposal: `RESCHEDULE` phase carrying a new `date`/`time` (the event model already allows it).
3. **Recurring entries** (daily/weekly), e.g. `metadata.repeat`.
4. **Configurable lead time** (5/15/60 min) per entry.
5. Timezone travel: times are local wall-clock. A 14:30 entry fires at 14:30 wherever the device is. That is fine for most use; store an `tz` hint if needed.
6. `/api/logs` returns all logs with no LIMIT. A small `/api/calendar` endpoint would scale better as history grows.

---

```
END OF REPORT · LOT-SR-20261205-CALENDAR-01 · GREEN
```
