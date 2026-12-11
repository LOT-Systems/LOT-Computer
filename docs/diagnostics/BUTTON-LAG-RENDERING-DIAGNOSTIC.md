# Button Lag & Rendering — Investigation

## Update 2026-12-11 (scheduled run, branch `claude/brave-rubin-h2um0r`)

This branch **fast-forwards `claude/brave-rubin-roipc0`** (yesterday's fixes) and adds only this
update. It is a superset of that branch. Merge either branch, not both.

- **Master is unchanged:** it is still at `9f2b88c` (2026-11-17). There are no new commits, PRs or issues
  about buttons or perf. The tracker has 0 issues. The only open PRs are #93 (calendar) and #97 (wiki).
- **The Dashboard crash is still live on master:** `src/client/components/UserMetricsWidget.tsx:98`
  calls `classifyPhysiologicalCohort()` with no arguments. Fix #1 below fixes it.
- **Branch sprawl is growing.** There are now **145 `claude/brave-rubin-*` branches** on origin, and none is merged.
  This is the main reason the investigation keeps repeating.
- **Re-verified open item 4:** five widgets call `recordSignal()` during render. That is a synchronous
  `intentionEngine.set` at `src/client/stores/intentionEngine.ts:226`, and each one fans out to every subscriber on
  each System tab open, because System unmounts when inactive (`b46f1ac`):
  - `src/client/components/CohortConnectWidget.tsx:45`
  - `src/client/components/InterventionsWidget.tsx:38` (after early returns)
  - `src/client/components/GoalJourneyWidget.tsx:48` (after early returns)
  - `src/client/components/ChakraErgonomicsWidget.tsx:65`
  - `src/client/components/EnergyCapacitor.tsx:51` (after early returns)

  These are not fixed here. Three of them sit after early `return null`s, so moving the calls into
  `useEffect` means moving the hook above the returns, gated on data. That needs a browser check.
  The other alternative is a single change in the store: make `recordSignal` defer its `set` with
  `queueMicrotask`. That fixes all five at once, and also the click-tick fan-out (open item 1).

**Recommended action, in order:** (1) merge this branch; (2) delete the other `brave-rubin-*` branches;
(3) change `recordSignal` to defer its store write; (4) pull a `window.__LOT_PERF__.getEntries()` dump
from a device that lags, so the next fix is based on measurement.

---

## 2026-12-10 — Investigation + Fixes

Scheduled investigation, branch `claude/brave-rubin-roipc0`, base `master` @ `9f2b88c`
(master unchanged since 2026-11-17). **This run ships code fixes instead of docs only.**

## TL;DR

- **Root problem with the process:** about 20 earlier runs of this task (2026-08-29 → 2026-12-05)
  each wrote this file to its own `claude/brave-rubin-*` branch. None was merged, so every run
  rediscovered the same bugs. This branch bundles the fixes from all of them. **Merge it, then
  delete the old `brave-rubin-*` branches.**
- **A real crash is still live on master.** `UserMetricsWidget` calls
  `classifyPhysiologicalCohort()` with no arguments. It throws on every render and takes down
  the whole `"Dashboard"` error boundary: UserMetrics, CorrelatedIndexes, SystemProgress
  (including the **Generate report** button) and SystemPulse. Regression from `9364aba` / PR #95,
  first flagged 2026-08-31 on `brave-rubin-0465n5`, never merged. Each System mount also pays
  for React's retry render plus the error logging.
- No issues exist in the GitHub tracker, and there is no field telemetry. Every finding comes
  from reading the code and running the typecheck and build, not from profiling.

## Fixed on this branch

| # | Where | Cause | Fix |
|---|---|---|---|
| 1 | `src/client/components/UserMetricsWidget.tsx:98` | `classifyPhysiologicalCohort()` called with 0 of 3 args, then reads `.label` / `.dominant`, which don't exist on the type | Pass `(signals, getUserState(), patterns)` and read `.archetype` / `.dominantModule`. Clears the 3 TS errors that showed the crash (TS2554, TS2339 ×2) |
| 2 | `src/client/components/Logs.tsx` (`onMouseActivityChange`, `NoteEditor`) | `setIsMouseActive` re-rendered the whole log list (up to 500 rows) on the first `mousemove` after every 2s pause, exactly as the pointer heads for a button | Idle flag is now a `data-mouse-idle` attribute on the container, styled with CSS (`.lot-idle-hide` in `src/client/index.css`). No React re-render |
| 3 | `src/client/components/MicroImageWidget.tsx:247` | `recordSignal()` (an atom write) ran in the render body, cascading re-renders of every `intentionEngine` subscriber before first paint | Moved into `useEffect`. Cherry-picked from unmerged `58b5241b1` |
| 4 | `src/client/components/QuantumEngineWidgets.tsx:375` | Cohort view re-ran a scan over up to 1000 signals inline on every engine write (every tracked click) | Reuses one memoized `liveCohort` |
| 5 | `src/client/stores/intentionEngine.ts` `startBackgroundQOSMonitor` | Because System unmounts when inactive (`b46f1ac`), a full synchronous `analyzeIntentions()` ran on **every** System tab open, landing on the first click. The 30-min interval also ran while the browser tab was hidden | Initial run goes through `deferHeavy` (requestIdleCallback). The interval skips ticks while `document.hidden` |

**Verification.**
- `tsc --noEmit`: 104 errors on master → 101 on this branch. The 3 removed are all
  UserMetricsWidget errors, and the fix adds no new ones. The other 101 errors were already there.
- `client.build.ts -prod`: green. `postcss`: green, and the new rule is present in
  `dist/client/css/index.css`.
- No live browser profiling: the app needs a DB and auth.

## Fix history already on master

`bd9ef2a` (AudioContext per click) · `863b333` / `b219cc3` (uncapped logs, writes in `useMemo`) ·
[#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) (off-tab intervals, deferred `recordSignal`) ·
[#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) (write during render in PatternRecognition) ·
`b46f1ac` (System unmounts when inactive) ·
[#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) (MemoryWidget, sync Generate report) ·
[#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) (memoized SignalStream / UserMetrics, which introduced fix #1's crash).

Every one of these is the same bug shape: a store write or heavy work in the render phase or
on the click tick, fanned out to every `useStore(intentionEngine)` subscriber.

## Still open: needs deeper investigation

1. **`recordSignal` fan-out** (`intentionEngine.ts` ~L199). Every tracked click copies and
   filters up to 1000 signals, then calls `intentionEngine.set` synchronously, which
   re-renders every full-atom subscriber. Move to `computed` slices, or defer the `set` off
   the click tick.
2. **`analyzeIntentions()`**: about 151 patterns in one long task. Even when it starts at idle
   time, it blocks input once it is running. Chunk it with `scheduler.yield()` or move it to a
   Web Worker.
3. **Log rows**: rows still render inline in a ~3400-line `pastLogIds.map`, with a fresh
   `onChangeLog(id)` closure each render and no `React.memo` on `NoteEditor`. Typing in the
   primary note still re-renders the whole list whenever `logById` changes.
4. **Other render-phase `recordSignal` calls** flagged 2026-08-31, still to re-verify:
   CohortConnectWidget, InterventionsWidget, GoalJourneyWidget, ChakraErgonomicsWidget,
   EnergyCapacitor.
5. **CSS**: `will-change: opacity` on every `.grid-fill-hover::before` creates one compositor
   layer per button. Check the Layers panel on a dense screen.
6. **Build hygiene**: esbuild warns about duplicate object keys in `src/client/utils/badges.ts`
   (e.g. `elixir_found` at L4825); the later entry silently overrides the earlier one. There
   are also 101 TS errors, and the client build does not typecheck, which is how fix #1 shipped.
   Add `tsc --noEmit` (or at least `--noEmit` scoped to `src/client`) to the build gate.

## Next steps

1. Review and merge `claude/brave-rubin-roipc0`. Delete the stale `claude/brave-rubin-*`
   diagnostic branches.
2. **Measure:** `src/client/utils/perf.ts` already collects INP and long-animation-frame entries
   in `window.__LOT_PERF__.getEntries()`. Grab a dump from a device that shows lag, noting the
   tab and the button, or send it to the server log.
3. Commit the headless-Chromium harness from #95 (1000 signals + 500 logs) under `scripts/`, with a
   "rest 2s → move → click" scenario on Log and a "open System → click" scenario.
4. Then work items 1–3 above, in that order.
