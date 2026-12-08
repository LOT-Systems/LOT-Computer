# Button Lag & Rendering — Investigation · 2026-12-08

Scheduled investigation. No code changed in this commit; it only adds this report.
Investigated at `master` @ `9f2b88c`. The open branch `claude/quantum-engine-widgets-RgFfC` has the same code.

---

## TL;DR

**Root cause found and confirmed in a test harness: `analyzeIntentions()` crashes with `ReferenceError: dayMs is not defined` every time it runs, and has since 2026-08-03.**

- **Where:** `src/client/stores/intentionEngine.ts:3332`, in the P147 *quantum-presence-field* block:
  ```ts
  const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // dayMs is not in scope
  ```
- **What's wrong:** `dayMs` is only declared inside two other functions (`:3543`, `:4620`). It is never declared inside `analyzeIntentions()`.
- **When it started:** commit `1846b80` (*"BENCHMARK: SELF-ASSEMBLY — QIE v112 P146–P148"*, 2026-08-03). It reached `master` through PR #96.
- **Why the build didn't catch it:** `yarn build` runs `tsc` only on the server (`tsconfig.server.json`). The client is bundled with esbuild, which does not type-check. `tsc` would have reported *"Cannot find name 'dayMs'"*.
- **When it fires:** only when the user has at least one signal from the last 7 days. With an empty array, `filter` never calls the callback.

### Effects

1. **The 5-minute cooldown never takes effect.** `lastAnalysis` is set only at the end of the function (`:3448`), and the crash at `:3332` happens before that. Every call therefore runs about 3,000 lines and ~300 `.filter()` passes over up to 1,000 signals, then throws. All the July perf work (PRs #85, #88, #94, #95) assumed the cooldown made repeat calls free. It doesn't.
2. **The System tab can crash during render.** `System.tsx:377` runs `React.useMemo(() => getOptimalWidget(), [logs])`, and `getOptimalWidget()` calls `analyzeIntentions()`. The error is thrown during render, and nothing catches it until `AppErrorBoundary` (`entries/app.tsx:35`). That boundary shows *"Something went wrong. dayMs is not defined"*. `PatternRecognitionWidget.tsx:78` and the effect at `System.tsx:268` have the same problem: neither has a try/catch.
3. **Buttons that seem dead or slow.** `SystemProgressWidget` → *Generate Report* (`handleGenerateReport`, `:1621`) defers `build()` with `setTimeout`. `build()` calls `analyzeIntentions()` first, so it throws before `setReport` runs. The click looks like it did nothing. Users experience this as lag or a broken button.
4. **Stale pattern data in the UI.** `recognizedPatterns`, `userState` and `userIndex` are only written at the end of a successful analysis. Since Aug 3 they haven't updated, so the QIE widgets, Pattern Recognition, cohort/phase rows and directives show frozen data.
5. **Wasted main-thread time in the background.** `recordSignal` calls `deferHeavy(analyzeIntentions)` every 5 signals. `startBackgroundQOSMonitor` calls it on mount and on an interval. Each of these runs the full scan and throws an uncaught error into the console.

### Harness measurements

Method: `intentionEngine.ts` bundled with esbuild and run in Node 22 with 1,000 synthetic signals. Times are from a server CPU; expect roughly 4–10× slower on a mid-range phone.

| Scenario | Per call | `lastAnalysis` updated? | Result |
|---|---|---|---|
| Current code, 1,000 signals | 9–17 ms, **every call** | ❌ stays 0 | `ReferenceError: dayMs is not defined` |
| `dayMs` defined (fixed), 1,000 signals | ~6 ms on the first call; later calls are ~0 ms (cooldown) | ✅ | 39 patterns |
| `dayMs` defined, 500 / 200 signals | 4.0 / 2.6 ms | ✅ | 37 / 35 patterns |
| Current code, 0 signals | — | — | no error |

`computeUserIndex()` costs 0.1–0.2 ms, so its 7 repeat calls inside one analysis are not the bottleneck.

---

## Recommended fix (one line, P0)

```diff
--- a/src/client/stores/intentionEngine.ts
+++ b/src/client/stores/intentionEngine.ts
@@ -3331,3 +3331,3 @@
-  const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)
+  const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
```

The patched code was checked in the harness: no error, `lastAnalysis` is set, and the cooldown works again.

### Guard-rails so this can't recur (P1)

- Add a client type-check to the build gate, for example `"client:typecheck": "tsc --noEmit -p tsconfig.json"`, and run it in `build` / the Benchmark green-gate. Today an undeclared identifier can ship.
- Wrap analysis calls made during render so one bad pattern block can't take down the whole app. In `getOptimalWidget()`: `try { patterns = analyzeIntentions() } catch (e) { console.error(e); patterns = intentionEngine.get().recognizedPatterns }`.
- Optionally, wrap each pattern block (or groups of them) in `try/catch` inside `analyzeIntentions`. Then a mistake in one of 151 blocks can't stop the rest or stop `lastAnalysis` from being set.

---

## Other suspected contributors (secondary)

Fix the P0 bug first, because it multiplies every item below.

| # | Location | Issue | Severity |
|---|---|---|---|
| S1 | `System.tsx:377` | `getOptimalWidget()` → `analyzeIntentions()` runs inside `useMemo`. That writes to the atom **during render**, the same anti-pattern fixed in `b219cc3`, `6e5007a` and `be3e8fa`. It was missed in the System tab itself. Move it to a `useEffect` + `useState`, as at `System.tsx:265–270`. | Medium |
| S2 | `System.tsx:267–270` | `analyzeIntentions()` + `recomputeAssembly()` run synchronously in an effect on **every `logs` change**. A widget button that writes a log refetches `logs`, and this heavy task then blocks the next input. Wrap it in `requestIdleCallback` (`deferHeavy`). | Medium |
| S3 | `System.tsx:280` | `getUserIndex()` is memoized on `logs` but only reads the atom. It is cheap, but it reads a stale value because of the P0 bug. | Low |
| S4 | `Logs.tsx:3975` | The `/qos` trigger runs `analyzeIntentions()` synchronously in the submit handler. It is wrapped in try/catch, but today it still runs the full scan on every submit. | Low |
| S5 | `QuantumEngineWidgets.tsx:379`, `System.tsx:695` | `getCircadianPhase()` is called during render without memoization. It is trivial (one `Date`), so no action is needed. | None |
| S6 | CSS | Only 4 uses of `transition-all` / `backdrop-blur` / `will-change` in `components/`. No evidence that CSS animation causes the lag. | None |

---

## Evidence reviewed

**Earlier button-lag and perf work, all merged:**
- #85 `ee88f4c` — pause System background work off-tab
- #87 `d922509` — remove duplicate `SystemProgressWidget` mount
- #88 `6e5007a` — stop render-phase atom write + off-tab churn
- `b46f1ac` — unmount the System tab when inactive
- #94 `be3e8fa` — MemoryWidget render-phase write + Generate Report deferral
- #95 `9364aba` — memoize `SignalStreamWidget` / `UserMetricsWidget`
- Earlier: `b219cc3`, `863b333`, `bd9ef2a` (Planner buttons frozen / AudioContext)

**Regression window:** all four new pattern batches (v110–v113: P140–P151, `+537` lines in `intentionEngine.ts`) landed after the last perf pass on 2026-07-28. P147 in v112 introduced the bug.

**Issues and open PRs:**
- The repo has no GitHub issues about lag; every tracker item is a PR.
- Open PRs #93 (calendar) and #97 (wiki v88) do not touch `intentionEngine.ts`, so neither fixes this.

**Performance data:**
- No profiling data or metrics are committed.
- At runtime there is `window.__LOT_WIDGET_PERF__`, which `WidgetErrorBoundary` fills with mount timings. It is not collected anywhere.

**Missing doc:** `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md` is cited by `be3e8fa` but was never committed.

---

## Next steps

1. **Fix (P0):** apply the one-line fix above, ship it, then check in the live app that the System tab renders for a user with signals and that *Generate Report* responds.
2. **Live repro (pending):** not done in this run, because there are no `node_modules` or DB in this container. The harness repro is conclusive for the exception. What still needs to be seen is the exact user-visible effect in production, since the effect could not be reproduced end-to-end here: the full-app error screen vs. silent stale data.
3. **Build gate (P1):** add a client `tsc --noEmit`. Then run it once over the client to find any other undeclared identifiers that got through the same way.
4. **Resilience (P1):** add try/catch around `analyzeIntentions()` in `getOptimalWidget()`, and per pattern block.
5. **S1 / S2 (P2):** move the remaining render-phase and synchronous analysis calls in `System.tsx` into deferred effects.
6. **Measurement (P2):** send `__LOT_WIDGET_PERF__` and a `PerformanceObserver('longtask')` sample to `/api/logs`, so future lag reports come with real numbers.
