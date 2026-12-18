# LOT-SR-20261218-CALENDAR-01 · Calendar Widget — Time Tracking, Log Ledger, Military Alerts

```
┌──────────────────────────────────────────────────────────────────────┐
│ SESSION     LOT-SR-20261218-CALENDAR-01                              │
│ DTG         182344J DEC 26                                           │
│ MODE        Scheduled routine "Calendar" · autonomous                │
│ BRANCH      claude/dreamy-babbage-hcg14x                             │
│ STATUS      GREEN — tests 14/14 · build exit 0 · 0 new TS errors     │
└──────────────────────────────────────────────────────────────────────┘
```

## 1 · Objective

Make the Calendar widget reliable. It should track time, write to the Log, and raise military-style event alerts. The minimalist UI stays as it was.

## 2 · Starting state (foundation audit)

| Area | Before |
|---|---|
| Entries | `calendar_entry` logs with `{date, text, entryType}`. No time of day. |
| Lifecycle | None. An entry could not be marked done or cancelled, and past tasks disappeared silently. |
| Time tracking | None. |
| Alerts | None. |
| Log view | `CAL:` block showed only the type and date. The entry text was missing. |
| System "Next:" | Read the raw logs. Closed entries would still show up there. |
| Mobile | Upcoming rows used `whitespace-nowrap` and overflowed at phone width. |

## 3 · Architecture: the Log is the source of truth (event-sourced)

| Event | Written when | Metadata |
|---|---|---|
| `calendar_entry` | entry created | `date`, `time` (HH:mm or null), `text`, `entryType` |
| `calendar_status` | Done / Cancel / reopen | `entryId` (= entry log id), `status`, `date`, `entryType`, `text` |
| `calendar_alert` | an alert fires | `alertKey`, `entryId`, `phase`, `precedence`, `serial`, `dtg`, `entryType`, `date`, `time`, `text` |

- **Entry id is the log id.** Legacy entries need no migration and keep working.
- The latest `calendar_status` for an entry wins, ordered by `createdAt`.
- Fired `calendar_alert` logs form a **dedupe ledger**, so an alert never fires twice across reloads or devices. A `localStorage` lock also stops two open tabs from logging the same alert twice.
- No schema or migration change. On the server, the only change adds `calendar_status` and `calendar_alert` to the `/api/logs` displayable whitelist.

## 4 · Delivered

### 4.1 Calendar engine: `src/client/utils/calendar.ts` (new, pure, `now` injected)
- `deriveEntries`: folds the Log into calendar state and rejects malformed entries.
- `parseEntryInput`: `"14:30 Call Anna"` becomes time + text, and `9.05` is also accepted. Nothing new was added to the UI for this.
- `getUpcoming`: open entries from today onward, plus **overdue open tasks**, which used to vanish.
- `getNextTimed`, `formatCountdown`: the **T-minus clock** (`T-02:14:09`, or `T-3D 04:10:00` beyond 24h).
- `alertsForEntry`, `getDueAlerts`, `msUntilNextAlert`: the alert schedule, described in 4.2.
- `formatDTG`: military date-time group in local time, e.g. `181430J DEC 26`. The `J` (Juliet) suffix marks local time.
- `alertSerial`: a stable 4-digit serial for each alert (`CAL-ALERT 9126`).

### 4.2 Alert doctrine

| Phase | Trigger | Precedence |
|---|---|---|
| `T-15` | 15 min before a timed entry | `IMMEDIATE` for calls, `PRIORITY` otherwise |
| `T-0` (H-HOUR) | start time | `FLASH` (label pulses) |
| `DAY` (DAY OF) | 09:00 local on an all-day entry's date | `ROUTINE` |

- **30-min grace window.** An alert still fires if the page opens late, but stale alerts from long ago are never replayed.
- **Phase collapse.** If T-15 and T-0 are both due, only the latest fires, and an earlier phase is suppressed once a later one has fired.
- Closed entries (done or cancelled) never alert.
- **Scheduler.** It re-arms a precise timeout for the next trigger, capped at a 20 s scan, and rescans when the tab becomes visible again.
- **Delivery.** Each alert produces three things:
  - an in-widget banner;
  - a `calendar_alert` Log entry;
  - an OS notification, but only if the user grants permission through the quiet **"Enable system alerts"** link. That link appears only while timed entries exist.
- **Persistence.** A banner stays up until **ACK**. Unacknowledged alerts from the last 2 hours come back after a reload. Task alerts also offer **DONE**.

```
│ IMMEDIATE  CAL-ALERT 9126  182345J DEC 26
│ T-15 MIN · CALL · 00:00
│ Call with Anna
│ ACK
```

![Calendar alert banner](assets/calendar/calendar-alert-20261218.png)

### 4.3 Widget: `src/client/components/CalendarWidget.tsx`
- The same layout and type scale, the same `Add date` → grid → `Note / Task / Call` flow, and the same `text-acc/*` opacity language.
- A T-minus clock to the next timed entry sits right-aligned in the header row. It ticks every second only while there is a target; otherwise it ticks every 30 s.
- Upcoming rows show the time and an `OVERDUE ·` marker. Clicking a row shows `TYPE  DONE  CANCEL`.
- Status changes show immediately and roll back if the request fails.
- Grid days that have open entries get a `·` marker.
- `Esc` closes the input, and the placeholder hints at the time prefix (`14:30 …`).
- Phone width: the content column gets `min-w-0`, and rows wrap below `sm`, so there is no horizontal overflow (checked at 390 px).

### 4.4 Log view: `src/client/components/Logs.tsx`
- `CAL:` (entry) now shows the type, the **text**, and the date · time.
- `CAL:` (status) shows DONE, CANCELLED or REOPENED, with the type and text.
- `CAL-ALERT:` shows precedence and serial, then phase · type · time, then the text, then `DTG …`.

### 4.5 System dashboard: `src/client/components/System.tsx`
- The `Next:` block now uses `deriveEntries`, so it skips done and cancelled entries and shows the time when there is one.

## 5 · Verification

| Check | Result |
|---|---|
| `yarn test:calendar` (new, `scripts/tests/test-calendar.ts`) | **14/14 passed**: derivation, status folding, upcoming/overdue, T-15/T-0/DAY timing, dedupe, phase collapse, closed-entry silence, re-arm timing, input parsing, countdown/DTG formats |
| `tsc --noEmit` (client) | 104 errors before, 104 after. All are pre-existing (mostly `badges.ts`), **0 new** |
| `yarn build` (client + server) | exit 0 |
| Headless browser harness (mocked queries) | Alert fired **once** and was written to the Log. ACK cleared the banner. DONE wrote `calendar_status` and removed the row. No page errors. |

## 6 · Files

```
M  src/client/components/CalendarWidget.tsx   rewrite on the existing UI
A  src/client/utils/calendar.ts               engine (pure)
A  scripts/tests/test-calendar.ts             14 checks
M  src/client/components/Logs.tsx             CAL / CAL-ALERT renderers
M  src/client/components/System.tsx           Next: uses engine
M  src/server/routes/api.ts                   whitelist calendar_status, calendar_alert
M  package.json                               test:calendar script
A  docs/assets/calendar/calendar-alert-20261218.png
A  docs/LOT-SR-20261218-CALENDAR-01.md
```

## 7 · Known limits / next session queue

1. **Alerts run in the client.** They fire only while the System page (where the widget is mounted) is open in some tab. Next step: a server job in `scheduled-jobs.ts` that writes `calendar_alert` for T-0 using the user's timezone, plus email/push delivery, so alerts reach the user with the app closed. The dedupe ledger is already shared, so client and server would not double-fire.
2. **No in-widget editing or rescheduling of an entry.** Today that means cancel and re-add. Option: a `calendar_reschedule` event with the same folding approach.
3. **No recurrence** (daily/weekly). The engine is built so recurrence can expand virtual occurrences inside `deriveEntries`.
4. **Time tracking is countdown only.** Logging elapsed time for an active event (H-hour → DONE) would make the Log a timesheet.
5. **Timezone.** Times are stored as local wall-clock time. Travelling across zones shifts alerts to the new local time, which is intended, but should be documented in the UI.
6. The `/api/logs` payload is unbounded. The calendar reads the whole Log, which is fine at today's scale.

---
*LOT Systems · Calendar track · session 01*
