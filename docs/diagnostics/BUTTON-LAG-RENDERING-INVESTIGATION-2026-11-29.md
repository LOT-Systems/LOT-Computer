# Button Lag & Rendering Problems — Investigation · 2026-11-29

**Status:** Root cause found. One-line fix on branch `claude/brave-rubin-am47fr`, not yet merged to `master`.
**Scope:** client (`src/client`), commits since the last perf pass (PR #95, 2026-07-28), open PRs #93 and #97. The repo has no GitHub issues.

---

## 1. Summary

`analyzeIntentions()` in `src/client/stores/intentionEngine.ts` has thrown
**`ReferenceError: dayMs is not defined`** on every call since commit
[`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80c) (QIE v112, P146–P148, 2026-08-03).
That commit reached `master` through PR [#96](https://github.com/LOT-Systems/LOT-Computer/pull/96).

The faulty line is the P147 (quantum-presence-field) block:

```ts
// intentionEngine.ts:3332 (before fix)
const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // dayMs is not in scope
```

`dayMs` is declared only inside `computeUserIndex()` (line 3543) and one other function. It is not declared in `analyzeIntentions()`.
The client is built with esbuild, which strips types without checking them, so the `TS2304: Cannot find name 'dayMs'` error never stopped the build.

Reproduced in a Node harness that bundles `intentionEngine.ts` with 1000 synthetic signals.
Before the fix it threw the ReferenceError on every run. After the fix it completes: 38–42 patterns, about 7 ms median on a desktop CPU.

## 2. Why this shows up as button lag and broken rendering

1. **The 5-minute cooldown never takes effect.** `lastAnalysis: now` is written only at the end of the scan (`intentionEngine.ts:3448`), after the throw. Every call therefore re-runs about 146 pattern blocks (around 190 full-array scans over up to 1000 signals) and then throws. The cooldown was supposed to make repeat calls almost free. Instead, each one costs about 7 ms on a desktop, and probably 3–5× more on mobile.
2. **Many callers, several on the interaction or render path:**
   - `System.tsx:377`: `useMemo(() => getOptimalWidget(), [logs])` runs **during render**. The throw propagates out of `<System/>`.
   - `System.tsx:268`: `useEffect` on `[logs]`.
   - `PatternRecognitionWidget.tsx:78`: `useMemo(getOptimalWidget)`.
   - `SystemProgressWidget.tsx:1555, 1629` (the report button), `MemoryWidget.tsx:274`, `Logs.tsx:3975` (`/qos`).
   - `recordSignal()` → `deferHeavy(analyzeIntentions)` on every 5th signal. Every widget button records signals, so this throws asynchronously from `requestIdleCallback`.
   - `startBackgroundQOSMonitor()`, every 30 minutes.
3. **No error boundary wraps `<System/>`.** `src/client/entries/app.tsx:188` renders it directly. Only the child widgets have a `WidgetErrorBoundary`. In React 18 an uncaught render error unmounts the root, which matches "rendering problems": a blank or partial System tab, or the tab dropping out after a click.
4. **Patterns are frozen.** `recognizedPatterns`, `userState` and `userIndex` are never updated after the throw. Pattern-driven widgets show stale data from before 2026-08-03, which can look like a button "did nothing".

## 3. Prior work (context)

| Ref | What it fixed |
|---|---|
| [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) `ee88f4c` | Paused System background work off-tab |
| [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) `6e5007a` | Render-phase atom write and off-tab churn |
| `b46f1ac` | Unmounts the System tab when inactive |
| [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) `be3e8fa` | MemoryWidget render-phase `analyzeIntentions`; deferred the SystemProgressWidget click handler |
| [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) `9364aba` | Memoized SignalStreamWidget sort and UserMetricsWidget index |

All of those fixes assume the `analyzeIntentions()` cooldown works. The v112 regression undid that assumption.
Note: `be3e8fa` cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but that file was never committed.

Open PRs [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki/docs) do not touch this code.

## 4. Fix applied (branch `claude/brave-rubin-am47fr`)

The fix declares `const dayMs = 24 * 60 * 60 * 1000` at the top of `analyzeIntentions()`.
After the change, `tsc` reports no remaining `TS2304` (unresolved name) errors in `intentionEngine.ts`, and the harness scan completes.

## 5. Next steps

1. **Merge the fix to master and deploy.** Then confirm in production that the System tab renders and `lastAnalysis` advances (`localStorage` → intention engine state).
2. **Add a type-check gate to the client build**, e.g. `tsc --noEmit -p tsconfig.json` in `client:build` or in the benchmark green gate. That would have caught this. Other non-fatal type errors remain in the same file: lines 2223/2240 (`'active'` timing), 4075 (`'ecosystem'` source), 4857, 5017 and 5228.
3. **Wrap `<System/>` (and each TabPanel) in an error boundary** so a single store error cannot blank the app.
4. **Take `getOptimalWidget()` out of render** (`System.tsx:377`). It calls `analyzeIntentions()`, which writes the atom, and that is the same render-phase write doctrine #88 and #94 fixed elsewhere. It should read `recognizedPatterns`, and the analysis should run in an effect.
5. **Make analysis fail-safe.** Wrap each pattern block (or the whole scan) in try/catch, and set `lastAnalysis` even on failure. A bug in one pattern should not disable the cooldown.

### Needs deeper investigation (not confirmed as causes)
- **Scan growth.** `analyzeIntentions` is a single function of about 3,200 lines with about 190 full-array passes. It grows by 3 patterns per QIE release. Pre-bucketing signals by source and time window once per scan would cut the cost roughly linearly.
- **`Logs.tsx` (4,506 lines).** Each log entry runs through a chain of 150+ `else if (log.event === …)`. A lookup map of renderers and memoized `LogContainer` rows should be profiled with a large log list.
- **`SystemProgressWidget.tsx` (2,513 lines)** holds the session-history data inline. Check whether it re-renders on intentionEngine writes.
- **CSS.** `index.css` animates `letter-spacing` and `line-height` over 400 ms (`--evolution-transition-speed`), which triggers layout on every frame. Worth a Performance-panel trace on a low-end phone.
- **15 component `setInterval`s.** Check that each one pauses when the tab is hidden or off-tab.
