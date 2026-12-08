# SESSION REPORT — CALENDAR WIDGET · SESSION 01
## Date: 2026-12-08 · Branch: claude/dreamy-babbage-46ybym
### Session Type: Scheduled autonomous run — Calendar widget: time tracking, Log integration, alerts

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  CALENDAR // SESSION 01 · TIME · LOG · ALERTS                   ║
║  December 8, 2026 · Scheduled run (unattended)                  ║
║  STATUS: GREEN — build ✓ · types ✓ (0 new) · tests 11/11 ✓      ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. SITREP

| Item | State |
|---|---|
| Build (`yarn build`, client + server) | **GREEN** |
| TypeScript (`tsc --noEmit`) | **0 new errors** (repo baseline unchanged; pre-existing errors in Logs/app/badges untouched) |
| Calendar engine tests (`yarn test:calendar`) | **11/11 PASS** in UTC, America/Los_Angeles, Asia/Tokyo, Pacific/Kiritimati |
| Live run against a database | **NOT DONE**: no Postgres in the session container. Server routes compiled and the module resolves, but they have not been exercised end-to-end |
| Visual check | Alert banner rendered with the production CSS at 900px and 390px; a wrapping bug at phone width was found and fixed |

---

## 2. STATE AT START OF SESSION

The `CalendarWidget` had:

- a month grid, date selection, Note / Task / Call entry, and an upcoming list
- entries stored as `calendar_entry` logs with `{ date, text, entryType }`

**Gaps found:**

1. **No time.** Entries were date-only, so nothing could be tracked against the clock.
2. **No alerts or notifications.**
3. **Entries could not be closed.** There was no done or remove action, so the upcoming list only grew.
4. **Entries could be silently dropped.** The widget read from `/api/logs`, which is capped at 500 rows. Once a user had 500 newer logs, a far-future entry fell out of that window and vanished from the calendar.
5. **No server validation** of calendar metadata. A malformed client could write garbage dates.
6. `System` "Next:" duplicated the filtering logic, and would keep showing finished entries.

---

## 3. WHAT SHIPPED

### 3.1 Calendar engine: `src/shared/utils/calendar.ts` (new, pure, shared client and server)

Append-only model. Everything lives in Log; nothing is mutated or deleted:

| Event | Metadata | Meaning |
|---|---|---|
| `calendar_entry` | `{ date, time?, text, entryType }` | Entry. Its log id is the entry id. |
| `calendar_status` | `{ entryId, status: done \| cancelled \| active }` | Status change. Latest one wins. |
| `calendar_alert` | `{ key, entryId, stage, dtg, late, … }` | An alert that fired. Recorded once per key. |

- `buildCalendarState(logs)` folds the logs into the current entries plus the set of alert keys that already fired. Ordering is by `createdAt`, so the order logs arrive in doesn't matter.
- `computeDueAlerts(entries, fired, now)` is a pure, deterministic alert scheduler.
- `parseCalendarTime` accepts loose input such as `9`, `930`, `9:30`, `21.05` and `9h15`.
- `sanitizeCalendarEntryMetadata` is the server-side validator.
- `formatDTG` gives a military date-time group (`081430J DEC 26`; zone **J / "Juliet"** = local time). `formatCountdown` gives `T-00:15:00`, `T+00:02:11` or `T-3D 04:00`.

### 3.2 Alert doctrine

| Precedence | Stage | Fires | Expires | Applies to |
|---|---|---|---|---|
| **ROUTINE** | `OPS DAY` | 09:00 local on the day | midnight | all-day task or call |
| **PRIORITY** | `PREP` | T-15 min | T-0 | timed task or call |
| **FLASH** | `EXECUTE` | T-0 | T+6 h | timed task or call |

Rules:

- **Notes never alert.** Done or removed entries never alert.
- **Missed PREP collapses into EXECUTE.** If the app was closed through T-15, only one banner fires, flagged `· LATE`.
- **Stale alerts never fire.** If you come back more than 6 hours after the due time, no banner appears.
- **Each alert fires once, guarded at three levels:**
  1. an in-memory set in the tab;
  2. `localStorage`, shared across tabs, with a 3-day TTL and every access wrapped in try/catch;
  3. the server: `POST /api/logs` with a `calendar_alert` key that already exists returns the existing row instead of creating a new one, so devices can't double-log.
- **Offline-safe.** If writing the alert to Log fails, it stays queued and is retried every 10 seconds and when the browser comes back `online`.

### 3.3 Notification UI: `src/client/components/CalendarAlerts.tsx` (new)

Mounted once at the app root (`entries/app.tsx`), so alerts fire on any tab, not only on System. The banner is minimal and uses the existing `bg-bac` / `text-acc` tokens, so it follows every theme:

```
┌──────────────────────────────────────────┐
│ ■ FLASH // EXECUTE          081430J DEC 26│
│ CALL — Call HQ @ 14:30                    │
│ T+00:00:12                     ACK   DONE │
└──────────────────────────────────────────┘
```

- **Border weight by precedence:** FLASH uses the full accent border and a pulsing marker; PRIORITY and ROUTINE use a 30% border.
- **Live countdown** updates every second, but only while a banner is on screen.
- **ACK** dismisses the banner. **DONE** writes `calendar_status: done`.
- **At most 3 stacked banners.** A newer stage for the same entry replaces the older banner, and banners for entries closed on another device disappear.
- **Sound** plays only when the user has sound on (`stores.isSoundOn`): a square-wave pip at 1046 Hz, 3 pips for FLASH, 2 for PRIORITY, 1 for ROUTINE.
- **System notification** is used only when the tab is hidden and permission was granted. Permission is requested from a user gesture: the first time someone adds a timed task or call.
- **Fault isolation.** A silent error boundary means an alert-layer crash renders nothing instead of taking down the app shell.

### 3.4 Widget: `CalendarWidget.tsx`

The layout and minimalist look are unchanged. Additions:

- An optional **HH:MM** time field next to the entry text, with inline validation ("Time format: HH:MM").
- The upcoming list shows the time, dimmed. The next timed entry shows a **T-minus countdown** when it is within 24 h. The countdown ticks every second in the last hour and every 30 seconds otherwise, and pauses while the tab is hidden.
- **Tap a row to show controls:** Done (tasks and calls), Remove, and Restore for closed entries. Closed entries appear struck through on the selected-date list.
- **Save reliability:** the button shows a pending state and blocks double submits. On error the text is kept and "Not saved. Retry." is shown.
- Grid dots and the "today" marker follow the active entries only, and the date rolls over at midnight without a reload.
- When the calendar can't load, the widget shows "Calendar offline." instead of a misleading "No upcoming dates."

### 3.5 Server: `src/server/routes/api.ts`

- **`GET /api/calendar`** (new) returns the full calendar state: entry, status and alert logs, up to 5000 rows. It is independent of the 500-row `/logs` window, which fixes gap #4. The client re-polls every 5 minutes and on window focus, so an entry created on another device arms its alerts here.
- **`POST /api/logs` validation:**
  - `calendar_entry`: metadata is sanitised (real calendar date, `HH:mm` time, text capped at 280 characters, entry type checked against an allowlist).
  - `calendar_status`: the target entry must exist **and belong to the requesting user**.
  - `calendar_alert`: idempotent per key, as described in 3.2.
- `calendar_status` and `calendar_alert` are added to the displayable Log events.

### 3.6 Log rendering: `Logs.tsx`

- `CAL:` entry blocks now show the text and time.
- New `CAL-ALERT:` block, for example `FLASH // EXECUTE`, with the type, text, DTG and `· LATE` when it applies.
- New `CAL:` status block: `DONE`, `SCRUBBED` or `RESTORED`.

### 3.7 System "Next:" line

Now uses the shared engine, so done or removed entries no longer surface there. It also shows the time.

---

## 4. FILES

| File | Change |
|---|---|
| `src/shared/utils/calendar.ts` | **new**: engine |
| `src/client/utils/calendar.ts` | **new**: `useCalendar()` hook and local fired-key store |
| `src/client/components/CalendarAlerts.tsx` | **new**: dispatcher and banner |
| `scripts/tests/test-calendar.ts` | **new**: 11 tests (`yarn test:calendar`) |
| `src/client/components/CalendarWidget.tsx` | time, controls, countdown, reliability |
| `src/client/components/Logs.tsx` | alert and status renderers |
| `src/client/components/System.tsx` | "Next:" uses the engine |
| `src/client/entries/app.tsx` | mounts `<CalendarAlerts />` |
| `src/client/queries.ts` | `useCalendarLogs` |
| `src/server/routes/api.ts` | `/calendar` route, validation, displayable events |
| `package.json` | `test:calendar` script |

---

## 5. VERIFICATION LOG

```
yarn build                     → Client build completed · server tsc OK · exit 0
tsc --noEmit (diff vs base)    → 0 new errors
yarn test:calendar  (×4 TZ)    → 11 passed, 0 failed
node import('#shared/utils/calendar') from dist → OK
Playwright banner render 900px / 390px → OK (after nowrap fix)
```

**Defect caught by the tests and fixed this session:** `parseCalendarTime('abc')` returned `00:00`, because no digits parsed to zero. It now returns `null`, and the input is checked against a strict pattern first.

---

## 6. KNOWN LIMITS / RISKS

1. **No end-to-end run.** The `/api/calendar` route, the JSONB `metadata.key` idempotency lookup and the ownership check compiled but were not run against Postgres. The JSONB query uses Sequelize's nested JSON `where`, which Postgres supports. **First thing to check on staging:** create a timed call 16 minutes out and watch PREP then EXECUTE, each logged exactly once.
2. **Alerts need an open app.** They fire while any LOT tab is open, or the next time one is opened, within the grace window. There is no server push or e-mail when no tab is open.
3. **Times are device-local wall clock.** An entry made at 14:00 in one timezone fires at 14:00 local on a device in another timezone.
4. Background tabs are timer-throttled by browsers, so alerts in a hidden tab can arrive up to about 1 minute late. Banners carry the real DTG.

---

## 7. NEXT SESSION: PROPOSED

1. **Server-side alert job** in `scheduled-jobs.ts`: write `calendar_alert` for due entries even with no tab open, and optionally send an e-mail or SSE push. The pure engine is already shared, so the job can reuse `computeDueAlerts`.
2. **Repeat rules** (daily / weekdays / weekly) as `metadata.repeat`, expanded within the engine.
3. **Time-tracking ledger:** when an entry is marked Done, log its actual duration (from EXECUTE to DONE), plus a weekly "time on target" summary line.
4. **Edit an entry** (re-time or re-word) as a `calendar_status`-style `calendar_edit` event, keeping the model append-only.
5. A keyboard path in the grid (arrow keys and Enter) for fast entry.

---

```
END OF REPORT — CALENDAR // SESSION 01 — GREEN
```
