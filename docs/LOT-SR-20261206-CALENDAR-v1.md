# SESSION REPORT — CALENDAR WIDGET v1 · TIME-TRACKED ENTRIES + ALERT ENGINE
## Date: 2026-12-06 · Branch: claude/dreamy-babbage-imdfwa
### Session Type: Scheduled autonomous session · Calendar widget hardening

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  CALENDAR v1 · TIME · ALERTS · LOG                               ║
║  December 6, 2026 · Status: GREEN                                ║
║  Authorized: S-2 // scheduled task                               ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. MISSION

> Continue the Calendar widget on its own. Keep the minimalist UI. Make it a reliable
> Calendar widget that tracks time and writes to Log, with military-style event
> notifications. Push a full .MD report after each session.

**Base state entering session:** `CalendarWidget.tsx` (281 lines): date-only entries
(note / task / call) stored as `calendar_entry` logs. No time of day, no notifications,
no way to complete or cancel an entry. Month grid had a date-overflow bug.

**This is session 1 of the Calendar track.** No earlier Calendar reports existed.

---

## 2. SITREP — WHAT SHIPPED

| # | Capability | Status |
|---|------------|--------|
| 1 | Optional **time of day** per entry (24h; loose input such as `930`, `21:15`, `9pm`) | ✅ |
| 2 | **Alert engine** mounted at the app root, so it works on every tab | ✅ |
| 3 | Military-style **dispatch cards**: precedence, reference code, countdown, time group | ✅ |
| 4 | Every fired alert is **written to the Log** (`calendar_alert`) | ✅ |
| 5 | **Done / Scrub / Reopen** per entry, written to the Log (`calendar_status`) | ✅ |
| 6 | **Fires exactly once**: dedupe against the Log (other devices) and a local ledger (this device) | ✅ |
| 7 | **Un-ACKed alerts survive a reload** | ✅ |
| 8 | System notification when the tab is hidden (asks permission once, only on a timed entry) | ✅ |
| 9 | Audio cue (square-wave pips) that plays **only if Sound is on** | ✅ |
| 10 | Log tab renders `CAL:`, `CAL-ALRT:` and `CAL-STAT:` blocks | ✅ |
| 11 | System "Next:" block shows the time and skips completed or scrubbed entries | ✅ |
| 12 | 21 unit tests (`npm run test:calendar`), passing in UTC, IST (+5:30) and PST | ✅ |

---

## 3. ALERT DOCTRINE

### 3.1 Alert slots

| Entry kind | Slot | Fires at | Precedence |
|------------|------|----------|------------|
| Timed | `T-15` | 15 min before | **PRIORITY** |
| Timed | `T-0` | at the time | **FLASH** (or **IMMEDIATE** if late) |
| All day | `DAY` | 09:00 local on the date | **ROUTINE** (or late) |

### 3.2 Rules of engagement

```
R1  Only OPEN entries alert. Done / scrubbed entries are silent and their cards drop.
R2  Each slot fires once. Key = <entryId>:<stage>.
R3  T-0 supersedes T-15: if both are due (device was asleep), only T-0 fires.
R4  STALE > 6h: missed slots older than 6h are skipped. No 3am backlog storm on wake.
R5  LATE > 2 min: an event slot (T-0 / DAY) fired more than 2 min after its time is
    marked LATE. A T-15 pre-alert is never LATE.
R6  No back-dated alerts: a slot before the entry's creation time never fires
    (logging "0900 standup" at 10:00 does not raise a LATE alert).
R7  Scheduler: setTimeout to the next slot (capped at 60s), and re-arm on
    visibilitychange / focus so a sleeping tab catches up the moment it wakes.
```

### 3.3 Dispatch card (on screen, bottom-right; full width on phones)

```
┌──────────────────────────────────────┐
│ ■ FLASH                    CAL-408C  │   ← precedence blinks 3× (reduced-motion safe)
│ TASK  Ship calendar                  │
│ T+00:01 · 2352 · 062352Z DEC 26      │   ← live countdown · 24h time · time group
│ ACK   DONE                           │
└──────────────────────────────────────┘
```

- Up to 3 cards stacked; extra cards show as `+N QUEUED`.
- `ACK` dismisses the card. `DONE` (tasks and calls) closes the entry and writes it to the Log.
- **Time group (DTG):** `DDHHMM<zone> MON YY`. The zone is the NATO letter for the local UTC
  offset (Z = UTC, R = UTC−5, A–M east / N–Y west, J skipped). Offsets that are not whole
  hours (e.g. India +5:30) use `J` (local time).
- **Reference code:** `CAL-XXXX`, a stable hash of the entry id, shared by the widget,
  the card and the Log.

### 3.4 Log lines

```
[SCHEDULE] task: Night watch (Sunday, December 6, 2026 2345)           ← calendar_entry
[PRIORITY] CAL-8DA3 CALL · Briefing with K · T-15 · 070003Z DEC 26     ← calendar_alert
[FLASH] CAL-408C TASK · Ship calendar · T-0 · 062352Z DEC 26           ← calendar_alert
[COMPLETE] CAL-8DA3 CALL · Briefing with K                             ← calendar_status
```

`calendar_alert` metadata: `entryId, stage, precedence, late, date, time, text, entryType,
ref, scheduledAt, firedAt`. `calendar_status` metadata: `entryId, status, date, time,
entryType, text`.

---

## 4. ARCHITECTURE

```
            ┌───────────────── /api/logs (shared react-query cache) ─────────────────┐
            │  calendar_entry   calendar_status   calendar_alert                     │
            └───────┬─────────────────┬──────────────────┬───────────────────────────┘
                    │ parseEntries()  │ latest wins      │ firedKeysFromLogs()
                    ▼                 ▼                  ▼
  src/client/utils/calendar.ts   ── pure core: no React, no dayjs, fully unit tested
                    │
       ┌────────────┴──────────────┐
       ▼                           ▼
  CalendarWidget.tsx          CalendarAlerts.tsx  (mounted once in entries/app.tsx)
  grid · add · rows ·          scheduler · ledger · pending · dispatch cards ·
  Done/Scrub/Reopen            system notification · audio
```

- **Append-only.** Nothing is edited or deleted. A status change is a new log; the latest
  one wins. This matches the existing Log model, and `PUT /logs/:id` only edits `note`.
- **No full refetch.** New logs are added to the cached `/api/logs` list with
  `setQueryData` (the endpoint has no LIMIT, so refetching after every write was costly).
- **Backward compatible.** Older entries without `time` parse as all-day; unknown types
  fall back to `note`; malformed rows are dropped instead of crashing the widget.
- **Server change:** one line. `calendar_alert` and `calendar_status` were added to the
  `/logs` displayable-events allow-list so alerts sync across devices and show in the Log.

### Files

| File | Change |
|------|--------|
| `src/client/utils/calendar.ts` | **NEW** · 318 lines · pure core (parse, slots, due, restore, DTG, countdown, refs) |
| `src/client/components/CalendarAlerts.tsx` | **NEW** · 383 lines · alert engine, dispatch cards, shared hooks |
| `src/client/components/CalendarWidget.tsx` | Rewritten on the same layout · time input, rows, actions, bug fixes |
| `src/client/components/Logs.tsx` | `CAL:` gains text/time/ref · new `CAL-ALRT:` and `CAL-STAT:` renderers |
| `src/client/components/System.tsx` | "Next:" block uses `parseEntries`, shows time, skips closed entries |
| `src/client/entries/app.tsx` | Mounts `<CalendarAlerts />` |
| `src/server/routes/api.ts` | +2 displayable events |
| `scripts/tests/test-calendar.ts` | **NEW** · 21 tests |
| `package.json` | `test:calendar` script |

---

## 5. BUGS FIXED (pre-existing)

| ID | Bug | Fix |
|----|-----|-----|
| B1 | `getMonthWeeks` built months with `dayjs().year(y).month(m)`, which overflows on the 29th–31st (Jan 31 → "February" renders March) | Build from `new Date(year, month, 1)` |
| B2 | `viewMonth` kept the day of the month, so month navigation could be off on the 31st | `viewMonth` is pinned to `startOf('month')` |
| B3 | No guard against double submit | `isLoading` guard plus disabled Add button |
| B4 | Every add refetched the whole unlimited `/api/logs` | `setQueryData` append |
| B5 | System "Next:" showed entries that were already done | Filters to open entries |
| B6 | On phones the widget overflowed to the right (date and text clipped) | Calendar-only `contentClassName="min-w-0"`, rows wrap, short date on phones, grid scrolls if needed |

Found and fixed during verification this session:

| ID | Issue | Fix |
|----|-------|-----|
| V1 | Adding an entry for a time that had already passed fired an IMMEDIATE LATE alert at once | Rule R6 (slots before creation are dropped) |
| V2 | Reloading before ACK silently lost the card | Pending keys persisted (`lot_calendar_pending_v1`) and restored |
| V3 | A T-15 shown 5 min late was labelled LATE although 10 min still remained | T-15 is never LATE; the card shows a live countdown |
| V4 | An expanded row opened in both the date view and the upcoming list | Separate expansion keys per list |

---

## 6. VERIFICATION

```
CHECK                                   RESULT
─────────────────────────────────────── ──────────────────────────────
npm run test:calendar                    21 passed
  TZ=Asia/Kolkata (+5:30)                21 passed
  TZ=America/Los_Angeles                 21 passed
tsc --noEmit (client) vs. baseline       0 new errors (104 pre-existing, unchanged)
tsc --noEmit (server)                    0 errors
npm run client:build                     Client build completed
npm run server:build                     OK
Chromium harness (Playwright)            0 page / console errors
```

**Browser harness:** the real `CalendarWidget` and `CalendarAlerts` were bundled with
esbuild, with `/api/logs` stubbed. Scenarios checked:

1. On load, T-15 (PRIORITY) and T-0 (FLASH) fired once each and were logged as `calendar_alert`.
2. After a reload: **0** new posts (ledger dedupe) and **2** cards restored (pending persistence).
3. `DONE` wrote `calendar_status: done` and the card dropped.
4. Time `25` was rejected with an inline hint and nothing was posted. `2345` was accepted as `23:45`.
5. Adding a back-dated timed entry raised **no** alert (V1 regression check).
6. Layout checked at 900px and at 390px (phone).

---

## 7. KNOWN LIMITS / NEXT SESSION BACKLOG

| Pri | Item |
|-----|------|
| P1 | **Server-side alerts.** Alerts fire only while a LOT tab is open somewhere. A scheduled job (`scheduled-jobs.ts`) could write `calendar_alert` server-side and push via SSE, or Web Push through the service worker, for true closed-app delivery. |
| P1 | **Two tabs, same device:** the localStorage claim is check-then-set, so two tabs ticking in the same millisecond could both fire. Use `BroadcastChannel` or `navigator.locks` for a single-leader election. |
| P2 | **Write retry:** if the `calendar_alert` POST fails, the local ledger still marks it fired, so other devices may fire it again. Add a retry queue. |
| P2 | **Snooze** (`+10`) on dispatch cards, as a `calendar_status: snoozed` event with `until`. |
| P2 | **Recurring entries** (daily / weekly / monthly), e.g. a weekly call. |
| P3 | Edit an entry's text or time (today: scrub and re-add). |
| P3 | The grid's Sunday column scrolls horizontally on phones ≤ 390px wide. |
| P3 | `/api/logs` has no LIMIT. Calendar logs older than 1 year could be pruned from the parse. |

---

## 8. LEXICON (new terms)

| Term | Meaning |
|------|---------|
| **Slot** | A moment an entry can alert: `T-15`, `T-0`, `DAY` |
| **Dispatch** | An on-screen alert card |
| **ACK** | Acknowledge: dismiss the card; the entry stays open |
| **Scrub** | Cancel an entry (`calendar_status: cancelled`) |
| **DTG** | Date-Time Group, `DDHHMMZ MON YY` |
| **Ledger** | Local record of fired keys (`lot_calendar_fired_v1`, last 500) |
| **Pending** | On-screen un-ACKed keys (`lot_calendar_pending_v1`, last 50) |

---

```
END OF REPORT · CALENDAR v1 · STATUS GREEN · NEXT: SERVER-SIDE DELIVERY (P1)
```
