# Button Lag & Rendering Diagnostic — 2026-12-04

Scheduled investigation of button lag and rendering problems on `master` (HEAD `9f2b88c`).

## TL;DR

**Since QIE v112 (commit `1846b80`, 2026-08-03), `analyzeIntentions()` throws `ReferenceError: dayMs is not defined` every time it runs for any user who has at least one signal.**

- Location: `src/client/stores/intentionEngine.ts:3332` (Pattern 147, quantum-presence-field)
  ```ts
  const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)  // dayMs isn't in scope here
  ```
  The only `dayMs` declarations are local to other functions (`:3543`, `:4620`).
- Reproduced in Node: I bundled `intentionEngine.ts` at HEAD with esbuild and ran it on 200, 500 and 1000 synthetic signals. It throws every time. The pre-v110 version (`9364aba`) and HEAD with the one-line fix both run cleanly.
- **Why it slipped through:** the client is bundled by esbuild, which strips types without type-checking. Only the server build runs `tsc`, so the client has no type-check gate.

## Why this causes lag and rendering problems

1. **The 5-minute cooldown never takes effect.** `lastAnalysis` is only written at the end of `analyzeIntentions()` (`:3448`), and the throw happens before that line. `lastAnalysis` also isn't saved to localStorage, so it starts at 0 on every page load. Every call therefore runs the full scan of about 150 patterns and then throws. The scan takes about 6 ms in Node with 1000 signals, and probably several times that on mobile. The earlier fixes (`be3e8fa`, `9364aba`, `6e5007a`, `ee88f4c`) all assumed the cooldown would make repeat calls nearly free. That is no longer true.
2. **The throw happens during render.** `System.tsx:377` runs `useMemo(() => getOptimalWidget(), [logs])`, and `getOptimalWidget()` calls `analyzeIntentions()` (`intentionEngine.ts:3667`). A throw there propagates to `AppErrorBoundary` (`entries/app.tsx:35`), which shows "Something went wrong. dayMs is not defined". `PatternRecognitionWidget.tsx:78` uses the same call path.
3. **Unhandled throws in effects and handlers:**
   - `System.tsx:268`: `analyzeIntentions()` runs in a `useEffect` with no try/catch, so `recomputeAssembly()` and `setQuantumState()` never run.
   - `SystemProgressWidget.tsx:1555` (mount effect): same problem, so `setReport(...)` never runs.
   - `SystemProgressWidget.tsx:1629` (the "Generate report" button): `build()` throws before `setReport`. **The button appears to do nothing.** Users experience this as a lagging or dead button.
   - `intentionEngine.ts:243`: `deferHeavy(() => analyzeIntentions())` throws in an idle callback every 5th signal.
   - `Logs.tsx:3975` and `MemoryWidget.tsx:274` wrap the call in try/catch, so they don't crash. They still pay the full scan cost on every call.
4. **Stale data:** `recognizedPatterns`, `userState` and `userIndex` are never written. Every widget that reads them (Pattern Recognition, QEW, cohort, Signal Stream, Integrity) shows data from before Aug 3, or nothing for newer state.

## Measurements (Node 22, synthetic signals, 15 runs, median)

| Build | 200 signals | 500 signals | 1000 signals | Result |
|---|---|---|---|---|
| `9364aba` (last perf fix, pre-v110) | 1.7 ms | 3.1 ms | 5.1 ms | OK |
| HEAD `9f2b88c` | — | — | — | **throws ReferenceError** |
| HEAD + `dayMs` fix | 2.8 ms | 3.4 ms | 5.9 ms | OK |

With the fix, the scan cost is close to what it was before. The new patterns P140–P151 don't make the scan meaningfully slower. The regression is the crash plus the cooldown being bypassed.

## Related history

| Ref | What |
|---|---|
| `1846b80` | QIE v112 (P146–P148): **introduced the bug** |
| PR #94 / `be3e8fa` | Earlier button-lag fixes: MemoryWidget render-phase write, deferred SystemProgress click handler |
| PR #95 / `9364aba` | Memoized SignalStream sort and UserMetrics index |
| PR #88 / `6e5007a`, PR #85 / `ee88f4c`, `b46f1ac` | Render-phase atom write, pausing System work while off-tab, unmounting the System tab when inactive |
| `b219cc3`, `863b333` | Earlier widget-lag passes |
| `bd9ef2a` | Planner buttons frozen (AudioContext) |

- There are no open GitHub issues about lag. The repo uses PRs only.
- `be3e8fa` cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but that file was never committed.
- No profiling data is checked in. `src/client/utils/perf.ts` (`initPerfObserver`) logs slow interactions (>50 ms) in the browser console only.

## Fix (on branch `claude/brave-rubin-tsnj4d`, not merged)

```diff
- const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)
+ const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
```

## Next steps

1. **Ship the one-line fix to master.** This is the highest priority.
2. **Add a client type-check gate.** Add `tsc --noEmit -p tsconfig.json` to `client:build` or to CI. It would have caught this bug at build time.
3. **Make `analyzeIntentions()` safe to call:**
   - Set `lastAnalysis` before the scan, or in a `finally`, so the cooldown holds even if the scan throws.
   - Wrap each pattern block, or the whole scan, in a try/catch that logs the error, so one bad pattern can't take down the engine.
4. **Remove the render-phase call:** `System.tsx:377` still calls `getOptimalWidget()` inside `useMemo`, which writes the atom during render. This is the same anti-pattern PR #88 fixed elsewhere. Make it read-only: sort the existing `recognizedPatterns` and don't trigger analysis.
5. **Needs deeper investigation:**
   - Re-profile on a real mid-range phone after the fix, using the perf observer output, to confirm the remaining interaction latency is under 200 ms.
   - Check render cost of the large static arrays inside `SystemProgressWidget.tsx` (2.5k lines) and `About.tsx`.
   - Check whether `badges.ts` and `easter-eggs.ts` (8k + 2.7k lines, grown +1.5k in `91e3648`) evaluate anything heavy at import or on click.
