# Button Lag & Rendering — Investigation · 2026-12-21

**Trigger:** scheduled routine "Button lag investigation"
**Scope:** `master` @ `9f2b88c` (last client code change: `91e3648`, 2026-08-05)
**Status:** 🔴 **Root-cause candidate found.** `analyzeIntentions()` throws on every full scan, and because of where it throws, its 5-minute cooldown never kicks in.

---

## TL;DR

1. **`src/client/stores/intentionEngine.ts:3332`**, the Pattern 147 block added in `1846b80` (2026-08-03, "QIE v112 P146–P148"), uses `dayMs`, but `analyzeIntentions()` never defines it. (It is only defined in other functions, at lines 3543 and 4620.)
   ```ts
   const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // ReferenceError: dayMs is not defined
   ```
   The client is bundled by esbuild with **no type-check** (`client:js:build`). Only the server goes through `tsc`, so this shipped.
2. The throw happens **before** `intentionEngine.set({ …, lastAnalysis: now })` at line 3443. So `lastAnalysis` stays `0` forever, and the 5-minute cooldown never engages. **Every call runs the full ~147-pattern scan and then throws.**
3. Effects (going by the code; not yet checked in production):
   - **Button lag:** once a user reaches the `MAX_SIGNALS` cap (1000), `recentSignals.length % 5 === 0` is always true. So **every widget button press** (`recordSignal`) queues a full `analyzeIntentions()` scan through `requestIdleCallback`, and each scan throws an uncaught error. Before the bug, the cooldown limited this to one scan every 5 minutes.
   - **Rendering / crash:** `System.tsx:268` calls `analyzeIntentions()` inside a `useEffect` on the System component itself. That component has no `WidgetErrorBoundary` around it, so the error reaches `AppErrorBoundary` (`entries/app.tsx`). For any user with intention signals in localStorage, **opening the System tab (the default route) can show "Something went wrong. dayMs is not defined".** `SystemProgressWidget` (mount effect, line 1555) and `startBackgroundQOSMonitor()` also throw. Their errors land in the "Dashboard" widget boundary.
   - `getOptimalWidget()` calls it too, so every caller pays the full scan.

### Measured (Node 22, desktop CPU, 1000 seeded signals; expect roughly 4–6× slower on mid-range mobile)

| Call | As shipped | With `dayMs` fixed |
|---|---|---|
| `analyzeIntentions()` first call | 18 ms (throws) | 21 ms |
| `analyzeIntentions()` repeat calls | **5.6–10.7 ms every call (throws)** | **0.0 ms (cooldown hit)** |
| `lastAnalysis` after calls | `0` | set |
| `getOptimalWidget()` | 6.1–8.4 ms | 0.0–0.1 ms |
| `recomputeAssembly()` | 2.4–6.9 ms | same |
| `recordSignal()` sync part | 0.4–18 ms (sort at cap) | same |

Harness: esbuild bundle of the real `stores/intentionEngine.ts` + `stores/selfAssembly.ts`, localStorage stubbed and seeded with 1000 signals across 14 sources over 6 days. The fixed column patched only line 3332.

### Fix (one line, verified in the harness)
```diff
- const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)
+ const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
```

---

## History of related work (all merged)

| PR / commit | Date | What it fixed |
|---|---|---|
| `bd9ef2a` | 07-04 | Planner buttons frozen: reuse AudioContext |
| `863b333` | 07-18 | Cap logs query, back off stats polling |
| `b219cc3` | 07-18 | Move quantum-state writes out of `useMemo` |
| #85 `ee88f4c` | 07-19 | Pause System background work off-tab |
| #88 `6e5007a` | 07-19 | Stop render-phase atom write + off-tab churn |
| `b46f1ac` | 07-25 | Unmount System tab when inactive |
| #94 `be3e8fa` | 07-28 | MemoryWidget render-phase write; defer `handleGenerateReport` (from `BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which is referenced in that commit but not in the repo) |
| #95 `9364aba` | 07-28 | Memoize SignalStreamWidget / UserMetricsWidget |
| **`1846b80`** | **08-03** | **Introduced the `dayMs` regression (this report)** |

The July perf passes all rely on the `analyzeIntentions()` cooldown to keep it cheap. The regression quietly undoes that work.

There are no open GitHub issues about lag. Every item in the tracker is a PR. Open PRs: #93 (calendar), #97 (wiki/badges). Neither touches this code.

---

## Other contributing factors (secondary, not yet fixed)

1. **`System.tsx:266–270`.** A `useEffect([logs])` runs `analyzeIntentions()` + `recomputeAssembly()` synchronously on every `logs` refetch. Since `b46f1ac`, System remounts on every tab switch, so this runs on every switch to System as well. `SystemProgressWidget` also runs `recomputeAssembly()` + `analyzeIntentions()` + `getEnrichedPhysiologicalReport()` in its mount effect (line 1553), so the work is done twice per mount.
2. **`lastAnalysis` is not persisted** (initial state is `0`). The first call after each page load is always a full scan, run synchronously on the mount path.
3. **The `syncToServer()` stale-state overwrite** (`intentionEngine.ts` ~3756). After the `await fetch`, it writes `{ ...state, lastSyncedTimestamp }` using the `state` captured *before* the request. This drops any signals recorded during the fetch, and triggers one more full-atom write that re-renders all 7 `useStore(intentionEngine)` subscribers. If sync fails (offline / 5xx), `lastSyncedTimestamp` never advances. At the 1000 cap, `length % 10 === 0` is always true, so every press can re-POST up to 1000 signals.
4. **Count-based triggers stop working at the cap.** In `recordSignal`, `% 5` and `% SYNC_INTERVAL` assume the array grows. Once it is pinned at `MAX_SIGNALS`, they fire on every call. A counter or a time-based check would fix this.
5. **Whole-atom subscription.** 7 widgets use `useStore(intentionEngine)` (QuantumState, PatternRecognition, SystemPulse, QuantumEngineWidgets, UserMetrics, AIFeedback, SignalStream). Every `recordSignal` re-renders all of them. Selector-style `computed` stores (signals / patterns / userState) would narrow this.
6. **CSS: not a factor.** `Button.tsx` uses `transition-all` only on the primary variant, and other variants transition `background-color` only. No heavy animations were found on button paths.

---

## Recommended next steps (in priority order)

1. **Ship the one-line `dayMs` fix** and deploy. Then confirm in production that the System tab no longer shows the AppErrorBoundary, and that the console has no `dayMs is not defined` errors.
2. **Add a client type-check gate:** `tsc --noEmit -p tsconfig.json` in `build` / CI. That gate would have caught this at commit time. The QIE files grow by about 100+ lines per "self-assembly" cycle, so this risk will come back.
3. Wrap `analyzeIntentions()` callers on mount and render paths (`System.tsx:268`, `SystemProgressWidget.tsx:1555`, `startBackgroundQOSMonitor`) in `try/catch`, or make the function always write `lastAnalysis` in a `finally`. A single bad pattern then can't crash the app or disable the cooldown.
4. Fix the `syncToServer()` stale-state write: re-read `intentionEngine.get()` after the await, and back off on failure.
5. Replace the `length % N` triggers in `recordSignal` with a counter or a time check.
6. Deeper profiling still to do: a headless-Chromium trace with CPU 4× throttling, clicking widget buttons with 1000 signals, before and after fix 1. Also persist `lastAnalysis` and remove the duplicate System/SystemProgress mount work.
