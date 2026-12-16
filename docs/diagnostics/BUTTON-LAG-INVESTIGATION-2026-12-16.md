# Button Lag & Rendering — Investigation · 2026-12-16

Scheduled investigation run. Scope: button responsiveness and render performance in the client (`src/client`). Static code review against `master` @ `9f2b88c`. I did not profile in a browser during this run.

Repo: https://github.com/LOT-Systems/LOT-Computer

---

## 1. Summary

The July 2026 perf passes (PRs #85, #88, #94, #95) fixed the main tab-switch freeze and the click-path stalls they identified. The code still has one **new top suspect** they missed, one **logic bug that gets worse over time**, and a few smaller rendering costs:

| # | Severity | Finding | File |
|---|----------|---------|------|
| A | **High** | `QuantumRandomWidget` writes to the `intentionEngine` store from inside a `setState` updater, on a 1–72 s random timer, ×2 hooks. This is a render-phase store write that re-renders all 7 engine subscribers. It also fills the signal buffer with `calculator` noise. | `src/client/components/QuantumRandomWidget.tsx:39-50` |
| B | **High** | Once signals reach `MAX_SIGNALS = 1000`, `length % 5 === 0` and `length % 10 === 0` are **always true**. After that, every `recordSignal` sorts 1000 items and tries to analyze and sync, limited only by the 5-min cooldowns. | `src/client/stores/intentionEngine.ts:213-252` |
| C | Medium | `will-change: opacity` sits on `::before` of **every** `.grid-fill-hover` element, which covers every Button and GhostButton. That promotes one compositor layer per button, and pages with many buttons pay for it in memory and raster time, especially on mobile and PWA. | `src/client/index.css:102-121` |
| D | Medium | `analyzeIntentions()` (151 patterns, ~236 filter passes over up to 1000 signals) runs **synchronously on System mount**, twice: once from the `SystemProgressWidget` mount effect and once from `startBackgroundQOSMonitor()`. Since b46f1ac unmounts System off-tab, this cost lands on every switch back to System whenever the 5-min cooldown has expired. | `SystemProgressWidget.tsx:1553-1556`, `intentionEngine.ts:5126` |
| E | Low | `classifyPhysiologicalCohort(...)` runs unmemoized inside JSX on every engine write while the cohort view is open. | `src/client/components/QuantumEngineWidgets.tsx:373-376` |
| F | Trend | `intentionEngine.ts` has grown to 6,503 lines and ~151 patterns (P140–P151 were added after the July fixes, in bc4ef7b, 457f0be, 1846b80 and d7f076e). The scan cost of each analysis grows with every QIE release. | `src/client/stores/intentionEngine.ts:258-3470` |

A and B make each other worse. A creates ~5 signals/min while the System tab is open, which fills the 1000-signal buffer in about 3 hours. B then turns every later signal, including real button taps, into a sort plus a full store write plus an attempt to analyze and sync.

---

## 2. History reviewed

The earlier perf work this builds on (all merged):

- #85 / ee88f4c: pause System background work off-tab (tab-switch freeze)
- #87 / d922509: remove duplicate SystemProgressWidget mount
- #88 / 6e5007a: stop render-phase atom write + off-tab churn
- b46f1ac: unmount System tab when inactive
- #94 / be3e8fa: MemoryWidget render-phase `analyzeIntentions`; Generate Report click handler deferred
- #95 / 9364aba: memoize SignalStreamWidget sort, UserMetricsWidget index/cohort
- Earlier: b219cc3 (quantum writes out of useMemo), 863b333 (cap logs query), bd9ef2a (Planner AudioContext reuse)

Notes:
- be3e8fa cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but that file was **never committed**. This document takes its place.
- There are no GitHub issues filed about lag. All the evidence comes from PR and commit messages.
- Open PRs #93 (calendar time tracking and toast) and #97 (wiki/badges) were not reviewed in depth. #93 adds a due-event toast and should be checked for a new polling interval before it merges.

---

## 3. Details

### A. QuantumRandomWidget: render-phase store writes on a timer

```tsx
// QuantumRandomWidget.tsx:39
setRemaining((prev) => {
  if (prev <= 1) {
    ...
    setNumber(next); setCountdown(nextCountdown)
    recordSignal('calculator', 'quantum_random', {...})   // ← side effect in updater
    return nextCountdown
  }
  return prev - 1
})
```

- State updaters must be pure. React may run them during render, and runs them twice in StrictMode. `recordSignal` calls `intentionEngine.set(...)`, which is the same "render-phase atom write" pattern that #88 and #94 removed elsewhere.
- Rate: the mean countdown is 270/12 ≈ 22.5 s, and there are two hooks (`a`, `b`), so about 5.3 writes/min (~320/h) with no user input at all. Each write re-renders QuantumStateWidget, PatternRecognitionWidget, SystemPulseWidget, QuantumEngineWidgets, UserMetricsWidget, AIFeedbackWidget and SignalStreamWidget.
- The widget also re-renders itself every second, ×2 intervals. That alone is cheap.
- **Likely symptom:** random hitches while the System tab is open, and a tap that falls on a write feels delayed.

**Fix:** move `recordSignal` out of the updater and into a `useEffect` keyed on `number`, or into the interval callback after reading state through a ref. Consider not recording `quantum_random` as an intention signal at all, because it is ambient noise and not user intent. Gate the timer with `isRouteActive('system')` / `document.hidden` like the other System widgets.

### B. Modulo triggers degenerate at the signal cap

```ts
// intentionEngine.ts:219-249
if (recentSignals.length > MAX_SIGNALS) recentSignals = recentSignals.sort(...).slice(0, MAX_SIGNALS)
const shouldAnalyze = recentSignals.length % 5 === 0 && cooldown
const shouldSync    = recentSignals.length % SYNC_INTERVAL === 0 && cooldown
```

When the buffer is full, `length` is permanently 1000, so both conditions pass on **every** signal. Each `recordSignal` (including every button tap that records one) then does all of the following:
1. copies, filters and sorts about 1000 objects, synchronously inside the click handler;
2. writes the store, which re-renders all subscribers;
3. queues `analyzeIntentions` (deferred) and `syncToServer` every 5 min. This part is bounded, but the bound is the cooldown rather than the intended "every N signals".

**Fix:** keep a monotonic `signalsSinceLastAnalysis` / `signalsSinceLastSync` counter instead of using `length %`. Because signals are appended in time order, replace the sort with `slice(-MAX_SIGNALS)`.

### C. Per-button compositor layers

`.grid-fill-hover::before { will-change: opacity; }` applies to every primary, secondary and ghost button. A long Logs list or the System tab with dozens of widgets ends up with dozens to hundreds of promoted layers. Promoting layers ahead of time like this is a known cause of slow paints, high GPU memory and janky hover/press on low-end mobile.

**Fix:** remove `will-change`. A 180 ms opacity transition doesn't need it. If it is really needed, apply it only on `:hover` / `:focus-visible`.

### D. Synchronous analysis on System mount

On mount, `SystemProgressWidget` runs `recomputeAssembly()`, then `analyzeIntentions()`, then `getEnrichedPhysiologicalReport()` synchronously in a `useEffect`. `startBackgroundQOSMonitor()` then runs `analyzeIntentions()` and `captureQOSSnapshot()` again. The second analysis call hits the cooldown, but `captureQOSSnapshot` does not. All of this blocks the first frames after the user taps the System tab.

**Fix:** wrap these in the existing `deferHeavy()` helper (requestIdleCallback). Consider exporting it from `intentionEngine.ts` for reuse.

### E. Unmemoized cohort classification in JSX

`QuantumEngineWidgets.tsx:375` calls `classifyPhysiologicalCohort(engineState.signals, …)` inline. The same value is already partly computed in the `cohortDirective` memo (line ~201). Memoize it on `[engineState.signals, engineState.recognizedPatterns]` and reuse it.

---

## 4. Next steps

1. **Fix A + B first.** They are small and local, they are the highest-probability causes, and they reinforce each other. Verify with the existing headless-Chromium harness from #95 (seed 1000 signals, leave System open 5 min, count long tasks over 50 ms).
2. **Fix C.** It is a one-line CSS change. Compare Chrome DevTools Layers panel counts on Logs and System before and after.
3. **Defer D** with `deferHeavy`.
4. **Measure instead of guessing:** add a dev-only `PerformanceObserver({ type: 'longtask' })` and a `'event'` timing observer (INP) that logs to the console, so future reports carry numbers. There is currently **no perf telemetry** in the repo.
5. **Deeper investigation, not done this run:**
   - Real-device profile (iOS Safari PWA) of the Logs tab. `Logs.tsx` is 4,506 lines and gained ~370 lines of event renderers in P140–P151. Check whether the log list is virtualized.
   - Cost of `analyzeIntentions` at 1000 signals now that it has 151 patterns. Consider a precomputed per-source index so each pattern doesn't rescan the signal array.
   - Review open PR #93 for new intervals or toasts before merging.
   - `TimeWidget` (1 s) and `Clock` intervals are cheap but run on every tab. Confirm they don't fan out store writes.
