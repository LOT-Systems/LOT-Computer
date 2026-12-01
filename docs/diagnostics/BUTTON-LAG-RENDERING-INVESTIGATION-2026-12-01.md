# Button Lag & Rendering Investigation — 2026-12-01

Scheduled routine run. Base commit: [`9f2b88c`](https://github.com/LOT-Systems/LOT-Computer/commit/9f2b88c044d6b0414f21e80713f2466947c64a87) (master HEAD).
Permalinks below are pinned to that commit (`B` = `https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87`).

## TL;DR

**Root cause found: a crash regression, not a slow handler.** QIE v112 (commit
[`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80), Pattern 147) references
`dayMs`, which is never defined inside `analyzeIntentions()`. It is declared only in other
functions further down the file.

```ts
// src/client/stores/intentionEngine.ts:3332
const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // ReferenceError
```

- [`intentionEngine.ts#L3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L3332)
- `tsc` confirms it: `intentionEngine.ts(3332,65): error TS2304: Cannot find name 'dayMs'.` It is the only unresolved name in the touched client files.
- **Why it shipped:** `client:build` runs esbuild only (`run-p client:css:build client:js:build`). esbuild strips types and never type-checks, so the "green build" gate can't catch this. Only `server:build` runs `tsc`.

### Effect at runtime (any user with ≥1 signal in the store)

1. **`analyzeIntentions()` throws on every call.** It throws after it has already run the
   ~146 pattern detectors before P147, so the user pays the full cost and gets nothing back.
2. **The 5-minute cooldown never engages.** `lastAnalysis` is written only by the final
   `intentionEngine.set(...)` at [`#L3443`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L3443),
   which is never reached. Each caller re-runs the full scan every time. This is the opposite
   of what the July perf passes (#85, #88, #94, #95) assumed ("no-op within its 5-min cooldown").
3. **Render-phase crash of the System tab.** [`System.tsx#L377`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/System.tsx#L377)
   calls `useMemo(() => getOptimalWidget(), [logs])`, and `getOptimalWidget()` calls
   `analyzeIntentions()` ([`#L3667`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L3667)).
   The throw during render bubbles up to `AppErrorBoundary` ([`app.tsx#L35`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/entries/app.tsx#L35)),
   which shows *"Something went wrong. dayMs is not defined"*. System is mounted with
   `unmountWhenInactive`, so the crash repeats every time the user goes back to the System tab
   or presses Retry. The same throw also hits `PatternRecognitionWidget` ([`#L78`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/PatternRecognitionWidget.tsx#L78)).
4. **Effects and handlers abort part-way:**
   - The System `useEffect([logs])` ([`#L267-271`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/System.tsx#L267)) never reaches `recomputeAssembly()` / `setQuantumState()`, so the quantum state stays stale.
   - `startBackgroundQOSMonitor()` ([`intentionEngine.ts#L5126`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L5126)) throws before it calls `setInterval`, so the 30-minute QOS snapshots never start.
   - The **Generate Report button** (`handleGenerateReport`, [`SystemProgressWidget.tsx#L1621`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/SystemProgressWidget.tsx#L1621)) runs the full scan, then throws in a timer. The click "does nothing" after a delay, which looks exactly like button lag.
   - The mount effect at [`SystemProgressWidget.tsx#L1555`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/SystemProgressWidget.tsx#L1555) throws before `setReport` and before its interval is registered.
   - `recordSignal → deferHeavy(analyzeIntentions)` ([`#L243`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L243)) throws an uncaught error in an idle callback, roughly every 5th signal.
   - Only `MemoryWidget` and `Logs.tsx:3975` wrap the call in `try/catch`.

### Measured (Node 22, bundled `intentionEngine.ts`, synthetic 7-day signal set)

| signals | `analyzeIntentions()` as shipped | with `dayMs` fixed | cooldown honoured after? |
|---|---|---|---|
| 100  | 2.0 ms → **throws** | 2.3 ms | shipped: no (`lastAnalysis=0`) · fixed: yes |
| 500  | 6.5 ms → **throws** | 7.4 ms | shipped: no · fixed: yes |
| 1000 | 11.5 ms → **throws** | 13.8 ms | shipped: no · fixed: yes |

These numbers are from a desktop CPU. Expect roughly 4–6× slower on mid-range phones, so 50–80 ms per
scan. With the cooldown broken, that cost lands on every caller (render, effects, clicks, idle
callbacks) instead of once every 5 minutes.

## Fix applied on this branch

`claude/brave-rubin-1dfq0n` has a separate one-line commit: `dayMs` → `24 * 60 * 60 * 1000` at
`intentionEngine.ts:3332`. I checked it against the bundled module: the scan completes, the state
is written and `lastAnalysis` updates. It has **not** been exercised in a browser yet (see next steps).

## Timeline (button lag / rendering history)

| Date | Ref | Change |
|---|---|---|
| Jul 07 | `bd9ef2a` | Planner buttons frozen: reuse AudioContext |
| Jul 18 | `863b333`, `b219cc3` | Cap logs query; move quantum writes out of `useMemo` |
| Jul 19 | #85 `ee88f4c`, #88 `6e5007a` | Pause System work off-tab; stop render-phase atom write |
| Jul 27 | `b46f1ac` | Unmount System tab when inactive |
| Jul 28 | #94 `be3e8fa` | MemoryWidget effect + deferred Generate Report click (refs `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which **was never committed**) |
| Jul 28 | #95 `9364aba` | Memoize SignalStream sort + UserMetrics |
| **Aug 03** | **`1846b80` (QIE v112)** | **P147 adds `dayMs` reference → ReferenceError (regression)** |
| Aug 03–05 | `d7f076e` (v113), #96 | P149–P151 added *after* the throw point, so they have never executed in production |

## Secondary / contributing causes (lower confidence)

1. **`getOptimalWidget()` called during render** ([`System.tsx#L377`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/System.tsx#L377), [`PatternRecognitionWidget.tsx#L78`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/PatternRecognitionWidget.tsx#L78)).
   Even once fixed, a cooldown miss runs the full scan **and writes the atom during render**.
   That is the render-phase-write pattern #88 removed elsewhere. Recommend a pure
   `selectOptimalWidget(patterns)` that reads `recognizedPatterns` and leaves analysis to effects.
2. **Synchronous atom write on every widget button press.** `recordSignal` ([`#L226`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/intentionEngine.ts#L226)) copies and filters up to 1000 signals, then calls `intentionEngine.set`.
   That re-renders all 7 `useStore(intentionEngine)` subscribers (QuantumState, PatternRecognition, SystemPulse, QuantumEngineWidgets, UserMetrics, AIFeedback, SignalStream) in the same tick as the click.
   Candidates: batch signal writes via `deferHeavy`, or split `signals` into its own atom so pattern-only subscribers don't re-render.
3. **Evolution CSS rewrite on every System mount.** `useEvolutionSync` → `updateEvolutionState` ([`stores/evolution.ts#L97-136`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/stores/evolution.ts#L97)) sets about 15 CSS variables on `<html>`, replaces the `<style id="theme-evolution-animations">` text, and sets `$evolutionState` to a new object.
   It does this unconditionally, including when nothing changed. Because System unmounts off-tab, every tab switch forces a full-document style recalc.
   `body` transitions `letter-spacing` / `line-height` ([`index.css#L69`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/index.css#L69)), so any real change causes **400 ms of per-frame full-page relayout**. Recommend a diff before `setProperty`, and dropping layout properties from the body transition.
4. **`will-change: opacity` on every `.grid-fill-hover::before`** ([`index.css#L120`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/index.css#L120)). Every Button and GhostButton gets a permanent compositor layer. On button-dense screens (System, Logs) that means GPU memory pressure and slower first hover on low-end devices. Recommend applying it only on `:hover`, or removing it (a 180 ms opacity fade doesn't need it).
5. **`GhostButton` drops `props.className`** ([`ui/Button.tsx#L138-160`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c044d6b0414f21e80713f2466947c64a87/src/client/components/ui/Button.tsx#L138)). `{...props}` is spread first and then overwritten by `className={cn(...)}`, so caller styling is silently lost. This is a rendering correctness bug, not a performance one.

## Next steps

1. **Ship the one-line fix** (on this branch) to master and verify in a browser with a populated
   signal store. Confirm that the System tab renders, that `lastAnalysis` advances, and that
   Generate Report updates.
2. **Add `tsc --noEmit` for the client to the build/benchmark gate** (for example
   `"client:typecheck": "tsc --noEmit -p tsconfig.json"`, run before `client:js:build`). That would
   have blocked this at commit time.
3. Make `getOptimalWidget` pure and stop calling `analyzeIntentions()` from render (secondary #1).
4. Wrap the remaining `analyzeIntentions()` call sites (System effect, SystemProgressWidget mount
   effect and click, `startBackgroundQOSMonitor`, `deferHeavy`) in `try/catch` so a single bad
   pattern degrades one widget instead of the whole app.
5. Deeper profiling still needed, ideally in a real browser on a throttled mobile CPU profile:
   - the per-click render cost of the 7 intentionEngine subscribers (secondary #2);
   - the evolution CSS recalc on tab switch (secondary #3).
   The lost `BUTTON-LAG-RENDERING-DIAGNOSTIC.md` from the July 28 session should be recovered or
   rewritten so the doctrine lives in the repo.
6. No user reports, profiling traces or perf metrics exist in the repo or in GitHub issues. Only PR
   history is available. Consider adding a lightweight `PerformanceObserver('longtask')` beacon so
   regressions like this show up in data, not just anecdotes.
