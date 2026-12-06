# Button Lag & Rendering — Investigation (2026-12-06)

This was a scheduled investigation. Base: `master` @ `9f2b88c` (2026-11-17). There was no
field telemetry. The GitHub tracker has **0 issues**. The only reports are commit messages
and earlier diagnostic runs. One bug was **reproduced at runtime**, in Node with esbuild and
the real `intentionEngine.ts`. The other findings come from reading the code.

## TL;DR

1. **Root cause still on master: `analyzeIntentions()` throws on every run.**
   `src/client/stores/intentionEngine.ts:3332` (P147, added in v112 `1846b80`, 2026-08-03)
   uses `dayMs`. That variable only exists inside `computeUserIndex()` (line 3543).
   - Reproduced: `ReferenceError: dayMs is not defined`. `lastAnalysis` stays `0`.
   - **Fixed on this branch** with one line. After the fix the same harness passes and
     `lastAnalysis` is set.
2. **Process failure: fixes never reach master.** There are 141 `claude/brave-rubin-*`
   branches. The 2026-11-29 run (`885e543cf`) and the 2026-12-04 run (`b321db6ca`) each
   fixed this exact bug on a side branch. Neither was merged. The 2026-12-05 run missed it
   completely. Each daily run rediscovers the same bugs.
3. Three more lag paths are still live: findings A, B and C below. They are unchanged from
   earlier runs.

## 1. The `dayMs` ReferenceError: why it causes lag and broken rendering

`analyzeIntentions()` only sets `lastAnalysis: now` at the end (line 3448), after the P147
block. The throw happens before that line, so:

| Effect | Mechanism | Where |
|---|---|---|
| **The 5-minute cooldown never engages** | `lastAnalysis` is never updated, so every call does the full scan of P1 through P146 (about 3,000 lines of filters over up to 1000 signals) and then throws | `intentionEngine.ts:263`, `:3448` |
| **System tab crashes** | `getOptimalWidget()` → `analyzeIntentions()` runs inside a render-phase `useMemo`, outside any `WidgetErrorBoundary`. The error reaches the root `AppErrorBoundary`, which shows "Something went wrong · dayMs is not defined" | `System.tsx:377`, `app.tsx:35` |
| **PatternRecognitionWidget throws during render** | Same path, through `useMemo(() => getOptimalWidget(), [patterns])` | `PatternRecognitionWidget.tsx:78` |
| **"Generate report" button does nothing** | `build()` calls `analyzeIntentions()` first, so the report state is never set | `SystemProgressWidget.tsx:1628` |
| **Long tasks on every click** | Every 5th `recordSignal` schedules `deferHeavy(analyzeIntentions)`. Because the cooldown never engages, each of these runs the full scan and throws an uncaught error in an idle callback | `intentionEngine.ts:243` |
| **`recognizedPatterns` stuck** | The patterns are never written, so pattern-driven UI stays stale or empty | — |

The trigger is any user with at least one signal. For them, every System mount and every
`logs` change runs the full scan and throws.

**Fix (this branch):** line 3332 now uses `24 * 60 * 60 * 1000` instead of `dayMs`. This is
the same change as the unmerged `b321db6ca`.

**Why it shipped:** `client:build` uses esbuild, which does not type-check. `tsc` would
flag `Cannot find name 'dayMs'`. Add `tsc --noEmit -p tsconfig.json` to the build or CI.

## 2. Other live lag paths (verified present on master)

### A. MicroImageWidget writes the store during render
`src/client/components/MicroImageWidget.tsx:247-258` calls `recordSignal()` in the
component body. It runs once per mount, guarded by a ref, but it is still an atom write
during render, so every `intentionEngine` subscriber re-renders before first paint.
**Fix:** wrap the call in `useEffect`. The commit `58b5241b1` already does this and is
unmerged.

### B. QuantumEngineWidgets runs the cohort scan in render without memoization
`src/client/components/QuantumEngineWidgets.tsx:374` calls
`classifyPhysiologicalCohort(engineState.signals, …)` inline in JSX in the "cohort" view.
It re-runs on every `intentionEngine` write, which happens on every tracked click.
**Fix:** reuse the memoized result at line ~203.

### C. Log tab re-renders the whole list on mouse activity
`useMouseInactivity` (`src/client/utils/hooks.ts:115`) calls
`setIsMouseActive(true/false)` in `Logs.tsx:54`. It fires on the first mouse move after a
2-second pause, and again after each 2-second idle. Every call re-renders the whole
`pastLogIds.map` in `Logs.tsx:222-3642`:
- up to 500 entries
- a branch chain of about 150 `if/else` cases
- rows that are not memoized
- an unmemoized `NoteEditor` that receives `isMouseActive` (line 3647)

The only consumer of `isMouseActive` is one `sm:opacity-0` class at line 4198. This bites
exactly when the user moves toward a button.
**Fix:** toggle a data attribute on the container through a ref and style it in CSS. Then
split each row into a `React.memo` component.

### D. Lower priority
- `recordSignal` calls `intentionEngine.set` synchronously in click handlers. This
  re-renders every subscriber of the whole atom. Consider `computed` slices.
- `analyzeIntentions` is one long task with about 151 patterns. Consider
  `scheduler.yield()` chunking or a Web Worker.
- Every button gets `will-change: opacity` through `.grid-fill-hover::before` in
  `src/client/index.css`. This is a minor compositor-layer cost.

## 3. History of what was fixed on master

| Date | Ref | Fix |
|---|---|---|
| 07-04 | `bd9ef2a` | Planner: a new `AudioContext` on every click → one shared context |
| 07-18 | `863b333`, `b219cc3` | Logs query capped at `LIMIT 500`, polling backed off; atom writes moved out of `useMemo` |
| 07-19 | [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) | Off-tab intervals gated; `recordSignal` work deferred; render-phase write in PatternRecognition removed |
| 07-25 | `b46f1ac` | System tab unmounts when inactive |
| 07-28 | [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) | MemoryWidget render write removed; SystemProgress click deferred; heavy widget work memoized |
| 08-03 | `1846b80` (v112) | **Regression:** introduced the P147 `dayMs` ReferenceError |

## 4. Next steps

1. **Merge this branch, or cherry-pick the one-line fix, to master now.** It removes the
   System crash, restores the analysis cooldown, and fixes "Generate report".
2. Cherry-pick `58b5241b1` (fix A). Apply fix B (a few lines) and fix C (move mouse-idle
   state to a ref plus a CSS toggle).
3. Add `tsc --noEmit` to `client:build` or CI so undeclared identifiers fail the build.
4. Clean up the 141 `claude/brave-rubin-*` branches. Then either change this scheduled task
   to open a PR, or stop the daily runs until the open findings are merged.
5. Measure: get a dump of `window.__LOT_PERF__.getEntries()` (INP and long animation
   frames, from `src/client/utils/perf.ts`) from a device that shows lag, after step 1
   ships.

## Repro harness (for reference)
The harness bundles `src/client/stores/intentionEngine.ts` with esbuild for Node, using
aliases `#client` → `src/client`. It then seeds 40 signals across 8 sources, sets
`lastAnalysis: 0`, and calls `analyzeIntentions()`.
- Before the fix: `ReferenceError: dayMs is not defined`, and `lastAnalysis` stays 0.
- After the fix: the call completes and `lastAnalysis` is set.
