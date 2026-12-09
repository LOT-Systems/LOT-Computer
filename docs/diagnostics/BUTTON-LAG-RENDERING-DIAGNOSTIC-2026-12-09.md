# Button Lag & Rendering Diagnostic — 2026-12-09

Scheduled investigation of the recurring "buttons lag / rendering problems" report.
Scope: `master` @ `9f2b88c` (2026-11-17). Branch for this report + fix: `claude/brave-rubin-o4cf5n`.

## TL;DR

| # | Severity | Finding | Location |
|---|----------|---------|----------|
| 1 | **CRITICAL** | `analyzeIntentions()` throws `ReferenceError: dayMs is not defined` on every non-cached run. The 5-minute cooldown is never armed, so every caller redoes the full ~146-pattern scan and then throws. | `src/client/stores/intentionEngine.ts:3332` (added in `1846b80`, QIE v112, 2026-08-03) |
| 2 | HIGH | The same throw happens **during render**: `System.tsx:377` and `PatternRecognitionWidget.tsx:78` call `getOptimalWidget()` (which calls `analyzeIntentions()`) inside `useMemo`. Neither call sits inside a `WidgetErrorBoundary`, so the error reaches `AppErrorBoundary`. | `src/client/components/System.tsx:377`, `src/client/components/PatternRecognitionWidget.tsx:78` |
| 3 | MEDIUM | Mounting the System tab runs a burst of synchronous heavy work. Since `b46f1ac` unmounts System off-tab, this happens on every tab switch. | `System.tsx:267-271`, `SystemProgressWidget.tsx:1553-1566`, `intentionEngine.ts:5122-5131` |
| 4 | MEDIUM | `getOptimalWidget()` in `useMemo` is a render-phase atom write. This is the same anti-pattern that #88 and #94 removed elsewhere, and these two call sites were missed. | same as #2 |
| 5 | PROCESS | The client build (`client:js:build`, esbuild) never typechecks, so a plain `TS2304` shipped to `master` and has gone unnoticed for 4 months. | `package.json:38` |

**Fix for #1 is included on this branch** (one line: `dayMs` → `24 * 60 * 60 * 1000`).
It has not been merged and needs review. #2 to #5 are recommendations only.

---

## 1. Root cause: `dayMs` ReferenceError in P147 (Quantum Presence Field)

```ts
// intentionEngine.ts:3330-3333 (master)
const hasPresenceP142 = patterns.some(p => p.pattern === 'adaptive-signal-web')
const hasPresenceP137 = patterns.some(p => p.pattern === 'quantum-coherence-peak')
const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // ← dayMs not in scope
```

`dayMs` is declared only inside *other* functions (`intentionEngine.ts:3543`, `:4620`). Inside
`analyzeIntentions()` (lines 258–3467) it is undeclared. This line runs on every analysis
pass (no conditional guard), so every cache-miss call throws.

The bug came from `1846b80` "BENCHMARK: SELF-ASSEMBLY — QIE v112 P146–P148 Arch50 J47" (2026-08-03).
It landed on `master` via PR #96, which merged on 2026-08-05.

Typecheck confirmation (`tsc --noEmit` on the store alone):

```
tc_orig.ts(3332,65): error TS2304: Cannot find name 'dayMs'.
tc_fixed.ts: (no undeclared-name errors)
```

### Why this shows up as lag, not only as an error

`analyzeIntentions()` sets `lastAnalysis` (the 5-min cooldown stamp) at the **end** of the
function. Because it throws at P147, the end is never reached:

- `lastAnalysis` is never updated, so the cooldown never engages.
- Every caller pays the full scan (P1–P146, ~297 `.filter()` passes over up to 1000 signals) and then throws.
- `recognizedPatterns` is never written either, so pattern-driven UI (PatternRecognitionWidget, QIE widgets, `getOptimalWidget`) has shown **stale data since 2026-08-03**.

Callers that now pay the full cost on every call instead of once per 5 minutes:

| Caller | Context | Thread impact |
|--------|---------|---------------|
| `recordSignal()` → `deferHeavy(analyzeIntentions)` | every 5th signal, i.e. widget button presses | idle callback; uncaught error |
| `System.tsx:268` `useEffect([logs])` | every logs change | sync, post-paint |
| `System.tsx:377` `useMemo(getOptimalWidget, [logs])` | **render** | sync, blocks paint, throws in render |
| `PatternRecognitionWidget.tsx:78` `useMemo(getOptimalWidget, [patterns])` | **render** on mount | sync, throws in render |
| `SystemProgressWidget.tsx:1555` mount effect | every System mount | sync |
| `SystemProgressWidget.tsx:1629` Generate Report click | click (deferred by #94) | sync, macrotask |
| `MemoryWidget.tsx:274` effect | every new Memory question | sync, post-paint |
| `startBackgroundQOSMonitor()` | System mount + every 30 min | sync |
| `Logs.tsx:3975` `/qos` trigger | log submit | sync, inside submit handler |

### Measured (Node 22 harness, 1000 seeded signals, Xeon 2.1 GHz)

| Build | 20 consecutive `analyzeIntentions()` calls | median/call | throws | cooldown armed |
|-------|------|------|------|------|
| master (bug) | **205 ms total** | 8.8 ms | 20 / 20 | no |
| patched | **26 ms total** | 0.0 ms (cached) | 0 / 20 | yes |

First (uncached) call: ~26–30 ms on this server CPU. Mid-range phones are typically several
times slower (an estimate, not measured here), so expect roughly 100 ms+ per call on mobile.
With the bug, a single logs change or tab switch can trigger 4–6 such calls back to back.

Harness source: session scratchpad (`bench2.ts`, `bench3.ts`). It bundles the real store with
esbuild and stubs `localStorage`.

## 2. Render-phase throw path

`System.tsx:377`:

```ts
const optimalWidget = React.useMemo(() => getOptimalWidget(), [logs])
```

This runs during render, outside any `WidgetErrorBoundary`. `System.tsx` wraps only Memory,
Game and Subscribe. A throw here propagates to `AppErrorBoundary` (`entries/app.tsx:35`).
**Not yet verified in a real browser.** See next steps. Whatever the visible symptom
(error screen, blank System tab, or a remount loop), this is the most likely source of the
reported "rendering problems".

## 3. System-tab mount burst

On each mount of the System tab (every switch to it since `b46f1ac`), these run synchronously in
the same commit:

| Work | Measured (patched) |
|------|------|
| `System` effect: `analyzeIntentions()` + `recomputeAssembly()` | ~30 ms + ~10 ms |
| `SystemProgressWidget` mount: `recomputeAssembly()` + `analyzeIntentions()` + `getEnrichedPhysiologicalReport()` | ~5 ms + (cached) + ~2 ms |
| `startBackgroundQOSMonitor()`: `analyzeIntentions()` + `captureQOSSnapshot()` | (cached) + <1 ms |

After the fix, the cooldown collapses the repeated scans, so only the first one is paid.
`recomputeAssembly()` still runs twice per mount.

## 4. Remaining render-phase atom writes

PRs #88 and #94 moved `analyzeIntentions()` out of `useMemo` in System and MemoryWidget.
Two call sites still write the atom during render through `getOptimalWidget()`:

- `System.tsx:377`: `useMemo(() => getOptimalWidget(), [logs])`
- `PatternRecognitionWidget.tsx:78`: `useMemo(() => getOptimalWidget(), [patterns])`. The comment above it says this is safe, but the memo still runs on mount, and on a cooldown miss it writes the atom mid-render.

## 5. Process gap: no client typecheck

`client:js:build` uses esbuild, which strips types without checking them. `server:build` runs
`tsc` only against `tsconfig.server.json`. Nothing in the build gate would have caught `TS2304`.

---

## Related history

- #85 `ee88f4c`: pause System background work off-tab
- #88 `6e5007a`: stop render-phase atom write + off-tab churn
- `b46f1ac`: unmount System tab when inactive
- `b219cc3`, `863b333`: earlier widget-lag passes
- #94 `be3e8fa`: two residual button-lag paths (MemoryWidget, SystemProgressWidget). Its commit message cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which was never committed.
- #95 `9364aba`: memoize SignalStreamWidget / UserMetricsWidget
- **`1846b80` (2026-08-03): introduced the `dayMs` regression, one week after the perf passes above.** It reverses most of their benefit, because the cooldown they relied on stopped working.
- Open PR #93 (calendar toast) adds a `setInterval` poller mounted from System. It is low risk, but re-check it after merging.

## Next steps

1. **Review and merge the one-line fix** on `claude/brave-rubin-o4cf5n`.
2. **Browser-verify**: build the client, open the System tab with a seeded engine (≥500 signals), and confirm (a) no `ReferenceError` in the console, (b) `AppErrorBoundary` does not trip, (c) the 5-min cooldown holds across tab switches. Profile clicks on Memory / Planner / Generate Report.
3. **Move `getOptimalWidget()` out of render**: compute it in a `useEffect` into state, or split it into a pure `pickOptimalWidget(patterns)` that reads `recognizedPatterns` without calling `analyzeIntentions()`.
4. **Wrap `analyzeIntentions()` body in try/finally** so that `lastAnalysis` is always stamped. A future pattern bug would then degrade to one bad scan per 5 minutes, not to a scan on every call.
5. **Add `tsc --noEmit -p tsconfig.json` to the build / benchmark gate** so client `TS2304`-class errors cannot ship.
6. **Longer term**: `analyzeIntentions()` is ~3200 lines and ~297 linear passes. Pre-bucketing signals once by source and time window (24h / 7d) would cut the scan cost by roughly an order of magnitude. It could also move to a Web Worker.
