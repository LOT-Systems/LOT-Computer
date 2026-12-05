# Button Lag & Rendering — Investigation (2026-12-05)

Scheduled investigation. This was a static review of code and git/PR history. No live
profiling was done, and no field performance data or user reports exist (the GitHub
issue tracker has 0 issues). Base: `master` @ `9f2b88c`.

## TL;DR

1. **The fixes from earlier scheduled runs never reached `master`.** At least 10 earlier
   runs of this task (2026-09-19 → 2026-11-05) each wrote this file to its own
   `claude/brave-rubin-*` branch. None of those branches was opened as a PR or merged.
   That includes one real code fix (`58b5241b1`, MicroImageWidget). The same findings get
   rediscovered every run.
2. **Two known render-path bugs are still live on `master`** (details in findings A and B below).
3. **New finding (C):** the Log tab re-renders its whole list, up to 500 entries, every
   time the mouse starts moving after a 2-second pause. That is exactly when the user is
   moving toward a button. This is a strong candidate for the "click, then a beat" lag on
   the Log tab.
4. No client code that affects performance has changed since PR #95 (2026-07-28). Since
   then, client commits have only added features: QIE v110–v113, badges, Logs renderers
   and the astrology tick.

## Fix history (merged to master)

| Date | Ref | Cause → fix |
|---|---|---|
| 2026-07-04 | `bd9ef2a` | Planner buttons froze because each click created a new `AudioContext` → reuse one shared context |
| 2026-07-18 | `863b333`, `b219cc3` | Uncapped logs query + aggressive polling; quantum writes inside `useMemo` |
| 2026-07-19 | [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) `ee88f4c` | Off-tab System intervals → `isRouteActive()`; `recordSignal` persist/analysis deferred |
| 2026-07-19 | [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) `6e5007a` | Atom write during render in PatternRecognitionWidget; 3 intervals ran without an active-tab check |
| 2026-07-25 | `b46f1ac` | System tab unmounts when inactive |
| 2026-07-28 | [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) `be3e8fa` | MemoryWidget wrote the atom during render; SystemProgressWidget click handler ran sync |
| 2026-07-28 | [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) `9364aba` | SignalStream sort / UserMetrics index → `useMemo` |

### Unmerged diagnostic branches (action needed)

| Branch | Commit | Content |
|---|---|---|
| `claude/brave-rubin-hjxfx5` | `58b5241b1` | **Code fix**: MicroImageWidget render-phase `recordSignal` → `useEffect` |
| `claude/brave-rubin-uga70x` | `ad20cd19a` | Found QuantumEngineWidgets unmemoized cohort scan (finding B) |
| `brave-rubin-41bqaw`, `-tnfrx9`, `-co9r0f`, `-25bpb0`, `-gbsrwq`, `-5uc9kn`, `-4kkspx`, `-5b4vkt` | various | Docs only (same diagnosis, repeated) |

## Findings on current master

### A. MicroImageWidget writes the store during render (known, unfixed)
`src/client/components/MicroImageWidget.tsx:247-258` calls `recordSignal()` in the
component body. A ref guard limits it to one call per mount. It is still a write to the
`intentionEngine` atom during render, so it triggers a re-render of every subscriber
before the first paint on each System mount. Earlier passes fixed this exact pattern in
three other places. **Fix:** cherry-pick `58b5241b1`, which wraps the call in `useEffect`.

### B. QuantumEngineWidgets runs an unmemoized cohort scan in render (known, unfixed)
`src/client/components/QuantumEngineWidgets.tsx:375` calls
`classifyPhysiologicalCohort(engineState.signals, …)` inline in JSX. The same call is
already memoized at line 203. While the QOS block is on the "cohort" view, this scan
over up to 1000 signals runs on every `intentionEngine` write (every tracked click).
**Fix:** extend the line-203 memo to return the full result, and read
`.archetype`/`.energyBand` from it.

### C. Log tab re-renders the whole list on mouse activity (new)
- `src/client/utils/hooks.ts:115-144` (`useMouseInactivity`) fires `callback(true)` on the first
  `mousemove` after a pause, and `callback(false)` after 2 seconds without movement.
- `src/client/components/Logs.tsx:147-166` turns that into `setIsMouseActive(...)` on the 4,506-line
  `Logs` component.
- `Logs.tsx:222-3642` renders every past log inline in one large `pastLogIds.map` with a long
  `if/else` chain. Up to 500 logs are loaded (`/api/logs LIMIT 500`). The rows are not
  memoized child components. Every past `NoteEditor` (`Logs.tsx:3644`, not wrapped in
  `React.memo`) receives `isMouseActive` and a fresh `onChangeLog(id)` closure, so all of
  them re-render.
- The only thing that uses `isMouseActive` is one `sm:opacity-0` class (`Logs.tsx:4198`). The nav
  is already toggled directly through `classList`.
- **Effect:** the user rests, then moves the mouse toward a button. That first `mousemove`
  starts a synchronous re-render of the full list, and the click lands during that long
  task. Each 2-second pause triggers another full re-render. Long-time users with many
  logs are hit hardest.
- **Fix:** keep `isMouseActive` out of React state. Toggle a class or data attribute on the
  container through a ref, and target it in CSS (`[data-idle] .note-meta { opacity:0 }`).
  Separately, move each log row into a `React.memo` component with a stable `onChange`.

### D. Lower-priority / unverified
- `recordSignal` (`src/client/stores/intentionEngine.ts:199-230`) copies and filters up to
  1000 signals and calls `intentionEngine.set` synchronously in every click handler that
  tracks a signal. This re-renders every subscriber of the full atom, and 7 component
  files call `useStore(intentionEngine)`. Better: keyed or `computed` slices, or deferring
  the `set` off the click tick.
- `analyzeIntentions()` is one long synchronous task, 6,503 lines in the file and about
  151 patterns now. Calls go through `requestIdleCallback`, but once a run starts it
  still blocks input. Options: chunk it with `scheduler.yield()` or move it to a Worker.
- CSS: every button has `will-change: opacity` on `.grid-fill-hover::before`
  (`src/client/index.css`), so dense screens get many compositor layers. There are also
  4 `transition-all` uses. Probably minor; check in the Layers panel.
- Audio: all 5 `AudioContext` call sites now use a single shared instance, so this
  earlier root cause is not present.
- Intervals: 14 component files use `setInterval` and only 5 use `isRouteActive`. The
  System astrology tick (15 min) is properly gated.

## Suspected causes, ranked
1. **Log tab:** full-list re-render on mouse activity (C). New, high confidence in the mechanism, not measured.
2. **System tab:** unmemoized cohort scan (B) plus the write during render on mount (A). Known, unfixed.
3. **App-wide:** `intentionEngine` fan-out from `recordSignal` in click handlers (D).

## Next steps
1. **Merge or close the old diagnostic branches.** Cherry-pick `58b5241b1` into master. Delete
   the 10 docs-only `brave-rubin-*` branches, or open one PR for them. While nothing
   merges, each run of this task repeats the previous one.
2. Apply fix B (a few lines) and fix C (move `isMouseActive` to a ref/CSS toggle). Both are low risk.
3. **Measure:** `src/client/utils/perf.ts` already records INP and long animation frames
   in `window.__LOT_PERF__.getEntries()`. Get a dump from a device that shows lag, with
   the tab and button named, or send these entries to the server log.
4. Commit the headless-Chromium harness used for #95 (1000 signals + 500 logs) under
   `scripts/`. Add a "rest 2s → move → click" scenario for the Log tab.
5. Re-profile after open PR [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93)
   (calendar poller) lands.

## Confidence
Code locations and branch status were checked against `master` @ `9f2b88c`. The mechanisms
in A–C were confirmed by reading the code. Their impact in production has not been
measured.
