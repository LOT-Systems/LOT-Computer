# Button Lag & Rendering Investigation — 2026-12-07

Scheduled investigation of the button lag and rendering problems. Scope: commits and PRs
since the last perf pass (PR #94 `be3e8fa`, PR #95 `9364aba`, 2026-07-28) through `master` @ `9f2b88c`.

## TL;DR

**The main finding is a crash, not a slowdown.** Since QIE v112 (`1846b80`, 2026-08-03),
`analyzeIntentions()` throws `ReferenceError: dayMs is not defined` for any user with at least
one signal in the last 7 days.

- `src/client/stores/intentionEngine.ts:3332` (P147 *quantum-presence-field*):
  `signals.filter(s => now - s.timestamp < dayMs)`. `dayMs` is not declared in
  `analyzeIntentions()`. It only exists as a local in `computeUserIndex()` (`:3543`) and at `:4620`.
- Reproduced in Node against the HEAD source. One `recordSignal('mood','calm')` followed by
  `getOptimalWidget()` → `THROWS: dayMs is not defined`. `lastAnalysis` stays `0`.

### Why this shows up as "rendering problems"

`System.tsx:377` calls `getOptimalWidget()` (which calls `analyzeIntentions()`) **inside a `useMemo`
during render**. System has no widget-level boundary around it, so the error reaches
`AppErrorBoundary` (`src/client/entries/app.tsx:35`). The whole app is then replaced by
*"Something went wrong. dayMs is not defined"*. `PatternRecognitionWidget.tsx:78` has the same
render-path call.

### Why this shows up as "button lag"

- The throw happens **before** `lastAnalysis: now` is written (`intentionEngine.ts:3448`).
  So the 5-minute cooldown (`:263`) never kicks in.
- Every call runs the full ~147-pattern scan, which costs ~7 ms at 1000 signals and ~20 ms at
  3000 (see bench below), and then throws.
- Call sites that catch the error never see a cached result, so they always pay the full scan:
  - `MemoryWidget.tsx:274`
  - `Logs.tsx:3975`
- Call sites that don't catch it lose the error as an uncaught exception, and the rest of
  their work is skipped:
  - `SystemProgressWidget.tsx:1555` (mount effect)
  - `SystemProgressWidget.tsx:1629` (*Generate report*): the button looks like it does nothing.
    Its deferred build throws before `setReport`.
  - `System.tsx:268` (effect)
  - the deferred `recordSignal` path (`intentionEngine.ts:242`)
- The **Retry** button on the error screen re-renders System, which throws again. That also
  feels like a dead or laggy button.

### Why it was not caught

The client build (`client:js:build`, esbuild) does not type-check. `tsc` would report
`Cannot find name 'dayMs'`. Only `server:build` runs `tsc`.

## Fix (not applied in this run: investigation only)

```ts
// intentionEngine.ts:3332
const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
```

Or use the existing `dayAgo` (`:271`): `signals.filter(s => s.timestamp > dayAgo)`.

## Micro-benchmark: `analyzeIntentions()` with the cooldown bypassed (Node, median of 15)

| signals | pre-#94 (`be3e8fa~1`) | post-#95 (`9364aba`) | HEAD (`9f2b88c`) | HEAD + `dayMs` fix |
|---|---|---|---|---|
| 200  | 2.5 ms  | 2.1–2.4 ms | **throws** | 2.0 ms  |
| 1000 | 9.7 ms  | 5.8–6.5 ms | **throws** | 7.5 ms  |
| 3000 | 16.1 ms | 16–19 ms   | **throws** | 20.9 ms |

Once the variable is fixed, P140–P151 add only about 10% to the scan cost. That is not a
regression on its own, as long as the cooldown works again.

## Other findings (secondary)

1. **Render-phase store write remains in `System.tsx:377`.**
   - `useMemo(() => getOptimalWidget(), [logs])` writes the `intentionEngine` atom during render
     whenever the cooldown has expired.
   - This is the same doctrine violation that #88/#94 removed from other widgets. It should
     move into the existing `useEffect` at `:267` and read `recognizedPatterns` afterwards.
2. **`SESSION_REPORTS` shape drift** (`SystemProgressWidget.tsx:60`).
   - The v112, v113 and wiki-v87 entries use `{version, title}` instead of `{session}`.
   - The renderer (`:1874`) prints `report.session`, so those three rows show an empty header.
   - This is also a type error that only `tsc` would flag.
3. **`getCircadianPhase()` is called uncached in the render path.**
   - Locations: `System.tsx:695` and `QuantumEngineWidgets.tsx:379`.
   - It is cheap, but it is recomputed on every render. Low priority.
4. **The previously-fixed paths still hold.** These were not re-broken:
   - `MemoryWidget` effect (#94)
   - `SystemProgressWidget` deferred click (#94)
   - `SignalStream`/`UserMetrics` memoization (#95)
   - System unmount-when-inactive (`app.tsx:162`)

## Related history

- PR #85, #88 — tab-switch freeze, render-phase atom writes (`ee88f4c`, `6e5007a`)
- PR #94 — `be3e8fa` residual button-lag paths (references `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which is **not present** in the repo)
- PR #95 — `9364aba` memoize System subscriber widgets
- `1846b80` — QIE v112, introduced the `dayMs` reference
- Open: PR #93 (calendar toast, touches `System.tsx`/`Logs.tsx`), PR #97 (docs/assembly)
- No GitHub issues filed; no profiling or user-report data exists in the repo beyond the docs above.

## Next steps

1. **Ship the one-line `dayMs` fix** and confirm in prod:
   - System renders.
   - *Generate report* responds.
   - `lastAnalysis` advances.
2. **Add a client type-check gate**, e.g. `tsc --noEmit -p tsconfig.json`, in `build` / benchmark preflight.
   It would have blocked this and the `SESSION_REPORTS` drift.
3. **Wrap `<System />` (or its `getOptimalWidget` path) in `WidgetErrorBoundary`.**
   One bad pattern should degrade a widget, not blank the app.
4. **Make `analyzeIntentions()` fail-safe.** Wrap each pattern block, or the whole scan, so one
   throwing detector still records `lastAnalysis` and the patterns found so far.
5. **Move `getOptimalWidget()` out of render** in `System.tsx:377` (finding 1).
6. **Deeper investigation**, once the crash is gone:
   - Profile real devices with a Chromium performance trace of System-tab button presses.
   - Check whether any lag remains. Candidates: `recomputeAssembly()`, `getEnrichedPhysiologicalReport()`,
     and the 1170-line badge evaluation added in `utils/badges.ts`.
