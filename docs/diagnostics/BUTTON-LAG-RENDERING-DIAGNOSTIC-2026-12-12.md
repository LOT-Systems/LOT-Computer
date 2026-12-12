# Button Lag & Rendering — Diagnostic · 2026-12-12

Scheduled investigation of the button-lag / rendering issue. Scope: recent commits, PRs and issues; code paths in
`src/client`; a measurement of the Quantum Intent Engine (QIE) hot functions.

## TL;DR

| # | Severity | Finding | Status |
|---|----------|---------|--------|
| 1 | **Critical** | `analyzeIntentions()` throws `ReferenceError: dayMs is not defined` on every run since QIE v112 ([`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80), 2026-08-03). That breaks the System tab and disables the 5-minute analysis cooldown. | **Fixed on this branch** (one line) |
| 2 | High | The client build (esbuild) does no type checking, so the bug above shipped even though `tsc` flags it (TS2304). | Open: add a `tsc --noEmit` gate |
| 3 | Medium | `useBreathe()` sets a new state object every 100 ms, so the whole `System` component, or Logs' `NoteEditor`, re-renders 10×/s while `/breathe` is on. | Open: easy fix |
| 4 | Medium | Heavy synchronous QIE work runs in effects on mount and on every `logs` change (`System.tsx`, `SystemProgressWidget.tsx`). | Open |
| 5 | Low | At the 1000-signal cap, `length % 5 === 0` and `length % 10 === 0` are always true, so every `recordSignal()` schedules analysis and a sync check. | Open: only harmless while the cooldowns work |

No GitHub issues exist for this; all prior work is in PRs (below). There's no production telemetry: `utils/perf.ts`
logs slow interactions only to the browser console.

---

## 1. Critical: `dayMs` ReferenceError in `analyzeIntentions()`

`src/client/stores/intentionEngine.ts:3332` (Pattern 147, *quantum-presence-field*):

```ts
const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // dayMs is not in scope
```

`dayMs` is only declared inside `computeUserIndex()` (`:3543`) and another later function (`:4620`), not inside
`analyzeIntentions()` (`:258–3467`). The line came in with
[`1846b80` BENCHMARK: SELF-ASSEMBLY — QIE v112 P146–P148](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80).

**Effects (whenever there is at least one stored signal):**

1. **The 5-minute cooldown never takes effect.** The throw happens near the end of the scan (P147 of ~148), *before*
   `intentionEngine.set({ lastAnalysis: now, ... })`. `lastAnalysis` stays at 0, so every call runs the full scan again
   and throws again.
2. **The System tab breaks.** `System.tsx:268` calls `analyzeIntentions()` in a `useEffect` with no `try`. React 18
   passes effect errors to the nearest boundary, which is `AppErrorBoundary` (`entries/app.tsx:35`). It shows
   "Something went wrong. dayMs is not defined". `SystemProgressWidget.tsx:1555` (mount effect) has the same problem.
3. **Every button that records a signal schedules a full scan.** `recordSignal()` → `deferHeavy(analyzeIntentions)`
   (idle callback, 2 s timeout). Because of the cooldown failure and finding #5, this happens on **every** signal once a
   user has 1000 signals. Each run throws an uncaught error into the console.
4. Callers that wrap it in `try` (`MemoryWidget.tsx:274`, `Logs.tsx:3975`) hide the error but pay the full cost every time.

**Measured** (Node 22 / V8, cloud container CPU, 1000 seeded signals, harness bundled with esbuild from
`src/client/stores`):

| | Before fix | After fix |
|---|---|---|
| `analyzeIntentions()` result | throws `dayMs is not defined` | ok |
| `lastAnalysis` after call | `0` (cooldown never set) | `Date.now()` |
| Scan cost per call | ~9–15 ms (spent, then thrown away) | ~9–12 ms, then **~0 ms** for 5 min |
| `recomputeAssembly()` | ~3–4 ms | ~3–4 ms |
| `recordSignal()` sync path | ~0.5–0.7 ms | ~0.7 ms |

Mobile CPUs are usually 4–10× slower than this, so expect about 40–150 ms per scan on phones. That is enough to miss
the 200 ms INP budget when it lands next to a click.

**Fix applied:** inline the constant (`24 * 60 * 60 * 1000`). After the fix, a `tsc` run over `src/client` reports no
remaining TS2304/TS2552 (undefined identifier) errors.

## 2. High: no type-check gate on the client build

`package.json` → `client:js:build` = `esr ./scripts/build/client.build.ts` (esbuild only strips types). `server:build`
runs `tsc`, but the client never does. The `dayMs` bug is a plain TS2304 that `tsc` would have stopped.
**Next:** add `tsc --noEmit -p <client tsconfig>` (scoped to `TS2304|TS2552` at first if the full error backlog is too
large; a quick run shows many pre-existing type errors) to the benchmark green gate.

## 3. Medium: `useBreathe` re-renders at 10 Hz

`src/client/utils/breathe.ts:101–112`: `setState({ phase, count, display })` runs every 100 ms and creates a new object
each time, so React always re-renders, even though `display` only changes about once a second.

- `System.tsx:132`: re-renders the whole 1071-line `System` component and its children while `/breathe` is on.
- `Logs.tsx:3711` (`NoteEditor`): re-renders the log input 10×/s while the user is typing.

**Fix:** `setState(prev => prev.display === display ? prev : { phase, count, display })`.

## 4. Medium: synchronous QIE work in effects

- `System.tsx:266–270`: `analyzeIntentions()` + `recomputeAssembly()` + `getUserState()` on every `logs` change.
- `SystemProgressWidget.tsx:1553–1556`: `recomputeAssembly()` + `analyzeIntentions()` +
  `getEnrichedPhysiologicalReport()` on mount.

Both run right after commit on the main thread, so a click on the System tab can feel stuck. Once #1 is fixed the
cooldown limits the repeat cost. **Next:** wrap these calls in `deferHeavy` / `requestIdleCallback` and in `try`, so a
QIE bug can't take down the tab again.

## 5. Low: modulo triggers at the signal cap

`recordSignal()` (`intentionEngine.ts:236–249`) uses `recentSignals.length % 5 === 0` and `% SYNC_INTERVAL === 0`. With
`MAX_SIGNALS = 1000`, the length stays at 1000, so both conditions are true on every signal. Only the cooldowns limit
the work, and #1 broke one of them. **Next:** use a count of signals since the last analysis/sync instead of the total
length.

---

## Prior work (context)

Earlier fixes in this series. All are still in place, and none caused the current regression:

- [`863b333`](https://github.com/LOT-Systems/LOT-Computer/commit/863b333) capped the logs query and
  backed off stats polling. `b219cc3` moved quantum-state writes out of `useMemo`.
- [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) `ee88f4c` paused System background work off-tab.
- [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) `6e5007a` removed a render-phase atom write and off-tab churn.
- `b46f1ac` unmounts the System tab when it's inactive (`TabPanel unmountWhenInactive`).
- [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) `be3e8fa` fixed two residual button-lag paths
  (MemoryWidget render-phase write; SystemProgressWidget click handler). It cites
  `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which was never committed.
- [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) `9364aba` memoized SignalStreamWidget sorting and
  UserMetricsWidget index.

`Button.tsx` itself is clean: only `primary` / `secondary-rounded` subscribe to one store each, and the
`.grid-fill-hover` effect is an opacity-only transition on a `will-change` pseudo-element.

## Needs deeper investigation

1. **Confirm in production** that the System tab shows "dayMs is not defined" (or that console errors appear) on
   builds after 2026-08-03. Then confirm the fix clears it.
2. **Profile on a real mobile device** (Chrome DevTools Performance with 4× CPU throttle, a 1000-signal account): measure
   INP for Log submit, check-in buttons, and the tab switch to System after the fix.
3. **Logs.tsx (4506 lines)** has only 8 `useMemo`/`useCallback`. Profile how much it re-renders per keystroke and per
   `logById` update.
4. **Telemetry:** send `utils/perf.ts` slow-interaction records (`getInteractions()`) to the server so lag reports come
   with data instead of anecdotes.
5. `.evolved-blur` (`filter: blur(...)`) and the theme-animation `<style>` injection in `stores/evolution.ts`: check
   which elements use them. Animated `filter` is expensive on low-end GPUs.
