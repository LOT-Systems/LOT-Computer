# Button Lag & Rendering — Investigation

## Update 2026-12-14 (scheduled run, branch `claude/brave-rubin-wwk2b2`)

**New finding: the fixes are on the wrong base.** Every earlier run branched from `master` (`9f2b88c`, unchanged
since 2026-11-17). Active development happens on
[`claude/quantum-engine-widgets-RgFfC`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/quantum-engine-widgets-RgFfC),
which is now **146 commits ahead of master** (QIE v157, Badge Codex v51). That branch still has **every bug** fixed on
`brave-rubin-ern64k`. When it merges to master, those bugs will come back, or the merge will conflict.

**This branch is `RgFfC` plus the full set of `ern64k` fixes, ported over.** Merge it into `RgFfC`, or merge it
directly. 11 of 12 files applied cleanly. `intentionEngine.ts` had one conflict caused only by moved code: the
`startBackgroundQOSMonitor` change was re-applied by hand where the function now lives (~L7392).

### Re-verified on `RgFfC` tip (before the port)
| Check | `RgFfC` tip | This branch |
|---|---|---|
| `dayMs` ReferenceError in `analyzeIntentions()` (`intentionEngine.ts:3332`, TS2304) | **live** | fixed |
| `UserMetricsWidget.tsx:98` `classifyPhysiologicalCohort()` with no args (TS2554 + 2× TS2339), which crashes the Dashboard boundary | **live** | fixed |
| Render-phase `recordSignal()` in Cohort, Interventions, GoalJourney, Chakra, EnergyCapacitor and MicroImage | **live** (6 sites) | deferred |
| `useBreathe` 10 Hz re-render, modulo triggers at the 1000 cap, synchronous QOS scan on System open, Logs idle re-render, cohort rescan | **live** | fixed |
| `tsc --noEmit` total errors | 393 | 389 (only the 4 crash-class errors removed, none added) |
| `tsc` crash-class errors (TS2304/2552/2554/2448) in `src/client` | 2 | **0** |

### New blocker: `RgFfC` does not build
`yarn client:js:build` fails on the `RgFfC` tip with **6 esbuild errors**. All of them are duplicate declarations in
the badge files, added by the Badge Codex v49–v51 commits (`20d850c69`, `be874a5fa`, `53d42ce97`):
- `src/client/utils/easter-eggs.ts`: `checkLeetHour` is declared at L2533 and L3186 (the two bodies are identical).
  `checkLiminalHour` is declared at L231 (05:55) and L4743 (03:00–04:00). **These have different semantics, so a
  product decision is needed.**
- `src/client/utils/badges.ts`: `arcadeComplete` and `dreamComplete` are each declared twice.

The port causes no change: there are 6 errors both before and after, and none are in files this branch touches. They
were **not fixed here** because the `liminal_hour` rule is a product choice and the badge files are outside the
button-lag scope. Until they are fixed, `RgFfC` cannot be deployed at all. This is the same failure as before: the
client build does no type checking, so duplicate symbols and missing names reach the branch tip.

### Branch hygiene
- There are now 149 `claude/brave-rubin-*` branches, and none is merged. `ern64k` (master-based) and this branch
  (`RgFfC`-based) hold the same fixes. **Merge one, based on which line ships.**
- `claude/charming-albattani-lif3ff` (cap on the QuantumRandom signal flood) is still unmerged into either line.

### Recommended action
1. **Decide which branch is the release line.** If it is `RgFfC`, merge this branch into it. If it is master, merge
   `ern64k`.
2. Fix the 4 duplicate badge symbols, which are blocking the `RgFfC` build. Choose one `liminal_hour` rule.
3. Add `tsc --noEmit`, filtered to TS2304/TS2552/TS2554/TS2451/TS2323, to the benchmark gate. Every crash in this
   saga, and today's build break, belongs to that class.
4. After deploy, pull `window.__LOT_PERF__.getEntries()` from a device that lags. Then work the remaining open items
   (store-level `recordSignal` batching, chunking `analyzeIntentions`, memoizing Log rows).

---

## Update 2026-12-13 (scheduled run, branch `claude/brave-rubin-ern64k`)

**This branch merges the two diverged lines of earlier runs and adds 3 more fixes.** It contains
`claude/brave-rubin-h2um0r` (Dec 10 and Dec 11 runs: Dashboard crash, Logs idle re-render, MicroImage, cohort scan,
QOS monitor), plus the `dayMs` fix from `claude/brave-rubin-dbrabl` (Dec 12 run, cherry-picked as `4d5176ac4`).
**Merge this one branch.** All other `brave-rubin-*` branches (148 on origin) can be deleted.

### What changed since the last run
- **Master is unchanged** at `9f2b88c` (2026-11-17). There are no new issues, and no PRs about buttons or perf.
  The open PRs are still #93 (calendar) and #97 (wiki).
- **Two crashes are still live on master.** Both are fixed on this branch:
  1. `analyzeIntentions()` throws `ReferenceError: dayMs is not defined` (P147, `intentionEngine.ts`, since QIE v112
     `1846b80`). The throw happens before `lastAnalysis` is written, so the 5-minute cooldown **never engages**. Every
     run does the full scan and then throws, and the throw in the `System.tsx` effect trips `AppErrorBoundary`.
     **This is the most likely cause of the current lag on phones.** See
     `BUTTON-LAG-RENDERING-DIAGNOSTIC-2026-12-12.md` for measurements.
  2. `UserMetricsWidget` calls `classifyPhysiologicalCohort()` with no arguments, which takes down the Dashboard
     error boundary (from the 12-10 run).
- **Related work on another line:** `claude/charming-albattani-lif3ff` (Widget Health, 2026-12-13) caps
  `QuantumRandomWidget`'s ambient QIE signals from about 320 per hour to 1 per hour. Each of those signals was a
  `recordSignal` → `intentionEngine.set` fan-out. It also stops the Intentions widget from flickering on each SSE tick.
  It touches a different hunk of `QuantumEngineWidgets.tsx` and should merge cleanly next to this branch.

### Fixed in this run
| # | Where | Cause | Fix |
|---|---|---|---|
| 6 | `CohortConnectWidget.tsx:45`, `InterventionsWidget.tsx:38`, `GoalJourneyWidget.tsx:48`, `ChakraErgonomicsWidget.tsx:65`, `EnergyCapacitor.tsx:51` | `recordSignal()` (a synchronous `intentionEngine.set`) ran in the render body. Each System tab open re-rendered every engine subscriber before paint. This was open item 4 | Each call is now wrapped in `queueMicrotask`, which runs after the render pass. The metadata is captured in render, and the `useRef` once-guard stays the same. No hooks were added, so the early `return null`s are still safe |
| 7 | `src/client/utils/breathe.ts` `useBreathe` | `setState({...})` built a new object every 100 ms, so `System` and the Logs `NoteEditor` re-rendered 10 times a second while `/breathe` was on | A functional update keeps the previous object when phase, count and display are unchanged. Re-renders drop to about 1 per second |
| 8 | `intentionEngine.ts` `recordSignal` | `length % 5 === 0` and `length % SYNC_INTERVAL === 0` are always true once the buffer is at `MAX_SIGNALS` = 1000, so every tracked click scheduled an analysis and a sync check | Module-level counters (`signalsSinceAnalysis`, `signalsSinceSync`) now trigger every 5 and every 10 signals, still behind the cooldowns |

**Verification.** `tsc --noEmit`: 100 errors before this run's changes and 100 after, with no new errors. These are
the existing errors; the Dec 10 and Dec 12 fixes had already removed 4 from master's 104.
`yarn client:js:build` (production): green. No live browser profiling: the app needs a DB and auth.

### Still open (renumbered)
1. **`recordSignal` click-tick fan-out.** The `set` itself is still synchronous on clicks, and it re-renders every
   full-atom `useStore(intentionEngine)` subscriber. Next step: `computed` slices per widget, or batch the `set`
   behind a microtask buffer in the store.
2. **`analyzeIntentions()` is one long task** (about 151 patterns: roughly 10 ms on a desktop, an estimated
   40–150 ms on phones). Chunk it with `scheduler.yield()`, or move it to a Web Worker.
3. **Synchronous QIE work in effects:** `System.tsx` (~L266) and `SystemProgressWidget.tsx` mount effect. Wrap these
   in `deferHeavy` and `try` so a QIE bug can't take down the tab again.
4. **Log rows:** about 500 rows render inline with fresh closures, and `NoteEditor` has no `React.memo`.
5. **CSS:** `will-change: opacity` on every `.grid-fill-hover::before` gives each button its own compositor layer.
6. **Build gate:** the client build does no type checking. Both live crashes were plain TS errors (TS2304 and TS2554)
   that `tsc` reports. Add `tsc --noEmit`, scoped to `TS2304|TS2552|TS2554` at first, to the benchmark gate.

### Recommended action
1. **Merge `claude/brave-rubin-ern64k`.** That clears both production crashes and 8 render-path fixes.
2. Merge `claude/charming-albattani-lif3ff` (signal flood).
3. Delete the stale `brave-rubin-*` branches. Each unmerged run makes the next one start over.
4. After the deploy, pull `window.__LOT_PERF__.getEntries()` from a device that lags, before doing open items 1–2.

---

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
