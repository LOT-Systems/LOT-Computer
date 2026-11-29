# LOT-SR-20261129-CALENDAR-01 · Calendar Widget — Time Tracking + Alert Engine

```
SESSION      LOT-SR-20261129-CALENDAR-01
DATE         2026-11-29 (scheduled run, autonomous)
BRANCH       claude/dreamy-babbage-vmb03w
SCOPE        src/client/components/CalendarWidget.tsx + core, server, Log, System
STATUS       GREEN — client build OK · server tsc 0 errors · 38/38 unit checks
UI POSTURE   Minimalist preserved — no new colors, no new chrome, text + 1px rules only
```

---

## 1 · Objective

Turn the Calendar widget foundation into a reliable instrument that:

1. **Tracks time** — entries carry an optional 24h time; every entry shows a live countdown.
2. **Logs into Log** — every lifecycle event (schedule · alert · done · scrub · reopen) is a Log record.
3. **Notifies** — military-styled alerts in-widget, plus optional OS notifications.

---

## 2 · Findings on intake (foundation audit)

| # | Severity | Finding | Resolution |
|---|----------|---------|------------|
| F1 | **HIGH** | Entries were derived from `/api/logs`, which returns only the **latest 500** logs. An entry created weeks ago for a future date silently disappears from the schedule once enough logs accumulate. | New `GET /api/calendar` endpoint returns the full calendar stream (no 500-row window). |
| F2 | **HIGH** | Month grid built with `dayjs().year(y).month(m)` — on the 29th–31st this overflows (e.g. Jan 31 → "February" renders March). | Grid now anchored on `new Date(year, month, 1)`. Regression-tested. |
| F3 | MED | Entry text cleared before the save resolved — a failed POST lost the user's input silently. | Text cleared only on success; failure shows `NOT SAVED · RETRY`. |
| F4 | MED | No way to complete or remove an entry; past tasks vanished instead of surfacing as overdue. | Done / Scrub / Reopen lifecycle; open tasks/calls surface as `OVERDUE` (14-day window). |
| F5 | LOW | System "Next:" block read the same 500-window and ignored status. | Now reads `/api/calendar` through the shared core; shows time. |
| F6 | LOW | Log handler for `calendar_entry` showed only type + raw date. | Full military card: designator, type, status, text, DTG. |

---

## 3 · Architecture

Event-sourced over the existing `Log` table — **no migration, no schema change**, fully backward compatible with existing `calendar_entry` records.

```
calendar_entry   creation        metadata { date, time?, text, entryType }   entry ID = log ID
calendar_done    status change   metadata { entryId, ..., reopen? }          reopen = done{reopen:true}
calendar_cancel  status change   metadata { entryId, ... }
calendar_alert   alert fired     metadata { entryId, kind, dtg, ... }        idempotency record
```

Fold rule: latest status event per `entryId` wins. Legacy entries (no `time`) are treated as all-day.

### Files

| File | Change |
|------|--------|
| `src/client/utils/calendar.ts` | **NEW.** Pure core: validation, time normalisation, month grid, log→entry fold, countdown, DTG, designators, alert scheduler, boundary timer. Takes `now` explicitly → deterministic. |
| `src/client/components/CalendarWidget.tsx` | Rewritten on the core. Time input, agenda with countdown, per-date list with actions, alert banners, OS-notification toggle. |
| `src/server/routes/api.ts` | `GET /api/calendar`; `calendar_done/cancel/alert` added to the `/logs` displayable whitelist. |
| `src/client/queries.ts` | `useCalendarLogs()` (refetch on focus, 60s stale). |
| `src/client/components/Logs.tsx` | Unified military handler: `CAL:` · `CAL-ALERT:` · `CAL-DONE:` · `CAL-SCRUB:` · `CAL-REOPEN:`. |
| `src/client/components/System.tsx` | "Next:" synced to calendar core (status-aware, shows time). |
| `scripts/tests/test-calendar.ts` + `npm run test:calendar` | 38 deterministic checks. |

---

## 4 · Alert engine (doctrine)

| Kind | Applies to | Fires in window | Banner |
|------|------------|-----------------|--------|
| `T-15` | timed entries | `[t − 15m, t)` | `CALL IN 15 MIN` |
| `T-0`  | timed entries | `[t, t + 60m]` | `CALL · EXECUTE` |
| `DAY`  | all-day entries | on the date, from 08:00 local | `TASK · TODAY` |

- **Bounded windows** — reopening the app after a long absence does not unleash a backlog of stale alarms.
- **Fire-once, everywhere** — fired set = `calendar_alert` logs (server, cross-device) ∪ localStorage ∪ in-memory. The engine refuses to fire before the server fired-set has loaded. OS notifications use `tag = key` for cross-tab dedupe.
- **Precise timing** — the clock wakes at the next minute **or** the next T-15/T-0 boundary, whichever is first, and re-ticks on `visibilitychange` (background tabs throttle timers).
- **Banners are derived state** — `f(entries, now, ACKs)`: they survive reloads, advance T-15 → T-0 automatically, and clear when the entry is closed on any device. ACK persists per device.
- **OS notifications** — opt-in via `Alerts: On/Off` (permission requested on the click gesture). `requireInteraction` for T-15/T-0.

### Visual grammar

```
┌──────────────────────────────────────────────┐
│ ▲ CAL-01A7 · T-15                        ACK │   ▲ pulses
│ CALL IN 15 MIN                               │
│ Call with Ops desk          300001J NOV 26   │   DTG, J = local time
│ Mark done                                    │
└──────────────────────────────────────────────┘
Thursday, November 26, 2026        Renew domain OVERDUE
Sunday, November 29, 2026 23:59    Radio check  T-00:07
Saturday, December 5, 2026         Kuzya vet visit  T-6D
```

Countdown vocabulary: `T-6D` · `T-04:12` · `NOW` · `T+00:05` · `TODAY` · `OVERDUE` · `DONE` · `SCRUB`.

---

## 5 · Verification

| Gate | Result |
|------|--------|
| `npm run test:calendar` | **38 passed · 0 failed** (time parsing, grid overflow regression, fold/status, countdown, DTG, scheduler windows, stale-alert suppression, boundary timer) |
| `npm run client:js:build` | **Client build completed** |
| `tsc -p tsconfig.server.json` | **0 errors** |
| `tsc -p tsconfig.json` (client) | 104 errors — **identical to baseline**, all pre-existing (badges.ts, Logs.tsx legacy lines); **0 in calendar files** |
| Browser harness (Playwright, mock API) | Alert fires on load → logged once · new timed entry → T-15 alert + `calendar_entry` log · fresh browser reload → **no re-fire** (server dedupe), banners restored · ACK persists across reload · Mark done → `calendar_done` logged, banner cleared · 390px phone layout uses short dates |

---

## 6 · Open items / next session

1. **Background delivery** — alerts fire only while a LOT tab is open. Next step: a Service Worker + server-side scheduled job (`scheduled-jobs.ts`) emitting Web Push at T-15/T-0 so alerts land with the app closed.
2. **Edit entry** — today it is scrub + re-add. An in-place edit (`calendar_edit` event folding over text/time) fits the event-sourced model.
3. **Recurrence** — daily/weekly entries (`repeat` in metadata, expanded in the fold).
4. **Audible cue** — optional, off by default; deliberately omitted to keep the instrument quiet.
5. Pre-existing client TS debt (104 errors, not calendar-related) remains untouched.

---

```
END OF REPORT · LOT-SR-20261129-CALENDAR-01 · GREEN
```
