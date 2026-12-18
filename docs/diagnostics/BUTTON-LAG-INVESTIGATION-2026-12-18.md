# Button lag and rendering: investigation, 2026-12-18

**Run by:** the scheduled routine "Button lag investigation"
**Code checked:** `master` @ `9f2b88c` (2026-11-17)
**Method:** I read the code and the git history. I did not run a live profile in this pass.
**Status:** 3 new suspects found, none fixed yet. Nothing in the code was changed.

---

## 1. Summary

July 2026 saw a long run of perf fixes (PRs #85, #88, #94, #95, and b46f1ac). Together they removed the
**System-tab** churn: atom writes during render, intervals that kept running on hidden tabs,
unmemoized subscriber widgets, and System staying mounted when off-tab. No issue has been filed
since then, and no client commit since 2026-07-28 says it touches lag.

Three code paths still cost a lot and the July passes never reached them. The biggest one is on the
**Log tab**, where those passes did not look:

| # | Suspect | Where | Effect on the user | Confidence |
|---|---------|-------|--------------------|------------|
| A | Every saved log re-renders when the mouse goes idle or starts moving again | `Logs.tsx` | Moving toward a button after 2s still → a frame of up to 500 entries rendered at once → the first click feels stuck | **High** |
| B | `syncToServer()` writes back a state snapshot taken before its `await` | `intentionEngine.ts` | Signals recorded while a sync is in flight are dropped, and a stale state set causes an extra re-render of every subscriber | **High** (bug), Medium (lag) |
| C | The `% 5` and `% 10` gates are always true once signals reach the 1000 cap | `intentionEngine.ts` | Heavy users trigger the 151-pattern analysis and a server sync on the first click after each 5-min cooldown, with a sort of ~1000 items on *every* click | Medium |

---

## 2. History: what was already fixed

| Commit / PR | Date | Fix |
|---|---|---|
| [bd9ef2a](https://github.com/LOT-Systems/LOT-Computer/commit/bd9ef2a) | 07-04 | Planner buttons froze because each click created a new `AudioContext`. Now one shared context is reused. All other audio utils (`sound.ts`, `soviet*.ts`) already share one too. |
| [863b333](https://github.com/LOT-Systems/LOT-Computer/commit/863b333) | 07-18 | `GET /api/logs` capped at 500 rows. Stats polling backed off to 120s. |
| [b219cc3](https://github.com/LOT-Systems/LOT-Computer/commit/b219cc3) | 07-18 | `System.tsx`: `analyzeIntentions` / `recomputeAssembly` moved out of `useMemo` and into `useEffect`. |
| [ee88f4c](https://github.com/LOT-Systems/LOT-Computer/commit/ee88f4c) / [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) | 07-19 | Added `isRouteActive()` gating. `recordSignal` now coalesces its persist and runs analysis with `requestIdleCallback`. |
| [6e5007a](https://github.com/LOT-Systems/LOT-Computer/commit/6e5007a) / [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) | 07-19 | `PatternRecognitionWidget` wrote an atom during render. Three System intervals that ran ungated now check the route. |
| [b46f1ac](https://github.com/LOT-Systems/LOT-Computer/commit/b46f1ac) | 07-25 | System unmounts when inactive (`TabPanel unmountWhenInactive`). |
| [be3e8fa](https://github.com/LOT-Systems/LOT-Computer/commit/be3e8fa) / [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) | 07-28 | `MemoryWidget` wrote an atom during render. `SystemProgressWidget` report click was synchronous. |
| [9364aba](https://github.com/LOT-Systems/LOT-Computer/commit/9364aba) / [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) | 07-28 | `SignalStreamWidget` sort and `UserMetricsWidget` index are now memoized. |

Notes:
- The message for be3e8fa cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`. **That file was never
  committed.** It is not in any branch or in history, so the original agent diagnostic is lost.
- Since 07-28, client changes have been additions only: QIE v110–v113 (+12 patterns, 139→151),
  new Logs handlers (PHYARC/QEMERG/SIGEWEB/CIRC-LK/DIMSAT/QIDCRYST/SIG-CASC/QPFIELD/IDLOCK/QPCRYST/TOTCOH/RECINTEL),
  badges, and the astrology tick in `System.tsx` (15-min interval; acceptable because System unmounts off-tab).
  None of them looks like a regression. But each pattern added makes `analyzeIntentions()` a little slower, and
  each handler added makes the Logs render branch longer.
- Open PR [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar toast) adds
  `CalendarEventToast.tsx`. **Check its timers before merging**, because it mounts app-wide.

---

## 3. Findings

### A. The Log tab re-renders everything when the mouse goes idle or starts moving (high confidence)

- [`src/client/components/Logs.tsx:54`](../../src/client/components/Logs.tsx): `const [isMouseActive, setIsMouseActive] = useState(true)` lives in the **top-level** `Logs` component.
- [`Logs.tsx:147-170`](../../src/client/components/Logs.tsx) together with [`utils/hooks.ts:115`](../../src/client/utils/hooks.ts) (`useMouseInactivity(2000, …)`) flips
  that state on the **first mousemove after 2s of stillness** and again **after 2s with no movement**.
- Each flip re-renders the **whole list**. [`Logs.tsx:222`](../../src/client/components/Logs.tsx) runs `pastLogIds.map(...)` over up to
  **500 entries** (the server cap). The render is a single ~3,400-line `if/else` chain on `log.event`, written inline.
  - `LogContainer` ([`Logs.tsx:4438`](../../src/client/components/Logs.tsx)) is **not** `React.memo`. It runs `dayjs(...).format()` for every entry.
  - `NoteEditor` ([`Logs.tsx:3655`](../../src/client/components/Logs.tsx)) is **not** `React.memo`. Each plain log also receives a **new**
    `onChange={onChangeLog(id)}` closure on every render ([`Logs.tsx:3646`](../../src/client/components/Logs.tsx)), so adding memo alone would not help.
- `isMouseActive` is only used by `NoteEditor` to fade the timestamp (`Logs.tsx:4198`). One cosmetic opacity
  change therefore costs a render of the full list.
- Timing: the user stops, reads, then moves the mouse to a button. That first movement triggers the full re-render,
  so it competes with the click. This matches the reported symptom: buttons lag and the first click feels stuck.
- The same full re-render happens on each `refetchLogs()`, which runs 7s after saving the primary log,
  because `logById` / `logIds` get completely new objects.
- Desktop only (`isTouchDevice` returns early), and only while the route is `logs`.

**Fix direction:**
1. Move the idle state out of `Logs`. Toggle a `data-idle` attribute or class on `#page` and style the
   fade with CSS (`[data-idle] .log-ts { opacity:0 }`), so it needs no React render at all.
2. Pull the per-entry `if/else` into `const LogEntry = React.memo(({ log, dateFormat, onChange }) => …)`
   and pass a stable `onChangeLog` that takes `(id, text)`.
3. Optional: window or virtualize the list (render the first ~50, load more on scroll).

### B. `syncToServer()` overwrites state with a stale snapshot (high confidence bug)

[`src/client/stores/intentionEngine.ts:3712-3767`](../../src/client/stores/intentionEngine.ts):

```ts
const state = intentionEngine.get()          // snapshot taken here
...
const response = await fetch('/api/quantum-intent/sync', …)
...
intentionEngine.set({ ...state, lastSyncedTimestamp: now })   // written back after the await
```

- Any `recordSignal()` or `analyzeIntentions()` that finishes while the fetch is in flight is **overwritten**.
  The new signals and the new `recognizedPatterns` revert to their old values.
- The revert is itself a fresh `set`, so all 7 System subscriber widgets re-render again, and they may show
  older data. That looks like a "rendering glitch" or a count jumping backwards.
- The signals that were dropped have timestamps later than `lastSyncedTimestamp`. They will never reach the server.
- `forceSyncToServer()` ([`:3771`](../../src/client/stores/intentionEngine.ts)) has the same problem.

**Fix:** `intentionEngine.set({ ...intentionEngine.get(), lastSyncedTimestamp: now })`. Read the store again after the `await`.
Better still, use `setKey` if `intentionEngine` becomes a `map` store.

### C. The 1000-signal cap makes the gates always true, and adds a sort on every click (medium)

[`intentionEngine.ts:199-253`](../../src/client/stores/intentionEngine.ts) (`recordSignal`):

- `MAX_SIGNALS = 1000`. Once a user reaches the cap, `recentSignals.length` stays at 1000.
  - `1000 % 5 === 0` and `1000 % 10 === 0` are **always** true, so the "every 5th / every 10th" throttle is gone.
    The only limits left are the 5-min cooldowns. So the first click after each cooldown queues the
    **151-pattern** `analyzeIntentions()` and starts `syncToServer()`.
    `syncToServer` runs a filter and `JSON.stringify` synchronously before its first `await`.
  - While over the cap, **every** click spreads the array (`[...state.signals, newSignal]`), filters it, then does
    `sort(...).slice(0, 1000)` over 1001 items. The sort is not needed because new signals are always appended:
    `slice(-MAX_SIGNALS)` does the same job. The sort also flips the array to newest-first, while appends go at
    the end, so the array order ends up mixed.
- `recordSignal` still calls `intentionEngine.set` **synchronously inside the click handler**. On the System tab
  that re-renders every `useStore(intentionEngine)` subscriber
  (QuantumState, SystemPulse, QuantumEngineWidgets, UserMetrics, AIFeedback, SignalStream, PatternRecognition)
  before the click can paint. The July memo work made each of those renders cheaper, but the fan-out is still there.
- `analyzeIntentions()` runs from `requestIdleCallback` with `timeout: 2000`. On a busy main thread the timeout
  forces it to run as one long task (151 patterns × `filter` over up to 1000 signals, plus `computeUserIndex`). If
  the user clicks during that task, the click waits.

**Fix direction:** use a monotonically increasing `signalCounter` for the 5/10 gates, not `length`. Replace the
sort with `slice(-MAX_SIGNALS)`. Consider splitting `signals` into its own atom, separate from
`recognizedPatterns` and `userState`, so a signal write does not re-render pattern-only subscribers. Consider
chunking `analyzeIntentions` (yield via `scheduler.yield()` / `setTimeout` every ~25 patterns).

### Ruled out or low priority

- **AudioContext per click:** fixed in bd9ef2a, and every other audio util already uses a shared context.
- **React root:** `createRoot` (React 18), so automatic batching is on.
- **Off-tab System churn:** System unmounts when inactive (b46f1ac). The new astrology interval in `System.tsx` is harmless.
- **CSS:** `Button` uses `transition-all`, and every log row has `transition-opacity` + `group-hover`. These are cheap
  compared with A, but `transition-all` on primary buttons can animate layout properties. Switching to
  `transition-colors` costs nothing.

---

## 4. Next steps

1. **Profile A to confirm it (about 15 min).** Use headless Chromium with an account seeded with 500 logs on `/logs`.
   Wait 2.5s, move the mouse, then record a performance trace. Expect one long task (>50 ms) on each idle↔active flip.
   The July harness (seeded with 1000 signals + 500 logs, see 9364aba) can be reused.
2. **Fix B now.** It is a one-line data-loss bug, separate from the perf question.
3. **Fix A** with the CSS idle flag plus a memoized `LogEntry`, then measure again.
4. **Fix C** with the counter-based gates and slicing in place of sorting, then measure INP on System widget
   buttons for a user at the 1000-signal cap.
5. **Add field data.** No INP/long-task telemetry exists today. A small `PerformanceObserver('event')` that logs
   interactions over 200 ms to an existing log/metrics endpoint would show where real users actually feel lag.
6. **Recover or retire** the missing `BUTTON-LAG-RENDERING-DIAGNOSTIC.md` reference in be3e8fa. This file now
   takes its place as the diagnostic of record.
7. **Review PR #93** (`CalendarEventToast`, mounted app-wide) for ungated intervals before it merges.

---
_Generated by Claude Code (scheduled routine)._
