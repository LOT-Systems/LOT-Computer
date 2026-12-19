# Button lag & rendering investigation — 2026-12-19

**Type:** read-only investigation, run on a schedule. No code changed.
**Base commit:** [`9f2b88c`](https://github.com/LOT-Systems/LOT-Computer/commit/9f2b88c044d6b0414f21e80713f2466947c64a87)
**Status:** no open issue or new report of button lag found. The causes below are suspected from reading the code. None has been profiled yet.

---

## 1. Background: what was already fixed

Since July, 8 perf PRs have targeted button lag and tab-switch freezes. All are merged:

| PR / commit | Fix |
|---|---|
| [`863b333`](https://github.com/LOT-Systems/LOT-Computer/commit/863b333) | Capped the logs query and slowed stats polling |
| [`b219cc3`](https://github.com/LOT-Systems/LOT-Computer/commit/b219cc3) | Moved quantum-state writes out of `useMemo` |
| [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) `ee88f4c` | Paused System background work while on another tab |
| [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) `6e5007a` | Stopped an atom write during render (tab-switch stall) |
| `b46f1ac` | **System tab now fully unmounts when inactive** (`TabPanel unmountWhenInactive`) |
| [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) `be3e8fa` | `MemoryWidget` atom write moved from render to an effect; deferred the `SystemProgressWidget` report click |
| [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) `9364aba` | Memoized the signal sort and user-index work in `SignalStreamWidget` / `UserMetricsWidget` |
| `bd9ef2a` | Planner buttons froze: now reuses one AudioContext |

**Gaps in the record:**
- PR #94's commit message cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`. That file was **never committed**, on any branch.
- The GitHub issue tracker holds only PRs, so there are no user-filed lag reports to triage.
- PR #95 mentions a headless harness (1000 signals, 500 logs, about 118 ms to mount System). The harness itself is not in the repo.
- No runtime perf metrics are collected (no Long Tasks or INP telemetry).

Open PRs that touch UI: [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar toast) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (assembly/docs). Neither has been reviewed for perf here.

---

## 2. Suspected causes (ranked)

### S1 — System mount work now runs on *every* tab switch (likely, high impact)

`b46f1ac` made System unmount when it is inactive. The goal was to stop background churn. The catch: every visit to System now **mounts it from scratch**, so mount-only work that used to run once per session now runs each time someone taps the System nav button:

- [`SystemProgressWidget.tsx:1553-1567`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1553-L1567): synchronous `recomputeAssembly()` + `analyzeIntentions()` + `getEnrichedPhysiologicalReport()` inside a mount effect. `recomputeAssembly` ([`selfAssembly.ts:419`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/selfAssembly.ts#L419)) has **no cooldown**: it classifies up to 1000 signals and writes the `selfAssembly` atom.
- [`SystemProgressWidget.tsx:1570-1573`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1570-L1573) → [`startBackgroundQOSMonitor`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L5120-L5137): runs `analyzeIntentions()` + `captureQOSSnapshot()` synchronously on every mount.
- `/api/user-profile` fetch, pulse fetch, and the `useEvolutionSync` effect (S3) also run again.
- The 2,513-line `SystemProgressWidget` and the other subscriber widgets go through a full mount each time.

PR #95 measured about 118 ms for the "one-time" mount. After `b46f1ac`, that cost is paid on every switch. Anything over 50 ms is a Long Task and shows up as a nav button that does nothing for a moment.

### S2 — `QuantumRandomWidget` writes to the intention engine on a timer (likely, medium impact)

[`QuantumRandomWidget.tsx:27-52`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumRandomWidget.tsx#L27-L52): two independent countdowns (`useQuantumNumber()` × 2). Each one calls `recordSignal('calculator', 'quantum_random', …)` whenever it reaches zero. Countdowns are drawn from `[1, 2, 3, 5, …]` seconds, so a write can happen as often as **every 1 s**.

Each `recordSignal` call ([`intentionEngine.ts:199-244`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L199-L244)):
- copies the signal array and filters it. Once the 1000 cap is reached, it also **sorts and slices** on every call.
- calls `intentionEngine.set(...)`, which re-renders all **7 subscribers** (`QuantumStateWidget`, `PatternRecognitionWidget`, `SystemPulseWidget`, `QuantumEngineWidgets`, `UserMetricsWidget`, `AIFeedbackWidget`, `SignalStreamWidget`).
- schedules a persist (`JSON.stringify` of up to 1000 objects) and possibly an analysis or a server sync.

So while System is open, it re-renders itself every few seconds with no user input. If a tap lands during one of these renders, the button feels sluggish. The widget is mounted directly at [`System.tsx:617`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/System.tsx#L617). It is not behind `LazyMount` or the viewport gate, and nothing checks `document.hidden`.

The same writes also **fill the signal buffer with noise**: thousands of `quantum_random` entries a day push real journal, planner and self-care signals out of the 1000-signal window. That skews the QIE analysis as well.

### S3 — Evolution CSS variables rewritten at the root, with text transitions on `body` (plausible, medium impact)

- [`useEvolutionSync.ts:37-84`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useEvolutionSync.ts#L37-L84) (mounted in `System.tsx:315`) calls `updateEvolutionState`. It runs again on every System mount (S1) and on every narrative refetch.
- [`evolution.ts:97-133`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/evolution.ts#L97-L133) writes more than 20 custom properties to `document.documentElement.style`, sets `data-density`, and rewrites the `<style id="theme-evolution-animations">` text. It does this every time, even when the values have not changed. Each write marks styles for the whole document dirty.
- [`index.css:59-72`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/index.css#L59-L72): `body` has `transition: letter-spacing, line-height 400ms`. If the evolved values differ from the `:root` defaults (`-0.02em`, `1.4`), the **whole document re-lays out on every frame for 400 ms**. That jank lands right as System appears.

### S4 — `will-change: opacity` on every hover pseudo-element (plausible, mainly mobile)

[`index.css:107-121`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/index.css#L107-L121): `.grid-fill-hover::before { will-change: opacity }`. Every secondary or primary button and every `GhostButton` with a click handler or link gets this class (about 74 `<Button>`/`<GhostButton>` call sites plus 18 direct uses). Each one gets its own compositor layer all the time, not just on hover. On low-memory phones (the PWA), this can cause layer thrash and blank or late paints. That would look like "buttons render late" more than slow handlers.

### S5 — Minor

- `PrimaryBtn` uses `transition-all` in the light theme ([`Button.tsx:77`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/ui/Button.tsx#L77)). It is cheap, but it animates more than background color.
- `startBackgroundQOSMonitor`'s interval does not check `document.hidden`. Since System unmounts off-tab this is mostly harmless, but it still runs while the browser tab is hidden.
- The `Button` component itself is clean: the store subscriptions are split per kind and the secondary kind has none. **It is not a suspect.**

---

## 3. Recommended next steps

1. **Profile before fixing.** Record a Chrome Performance trace of 5 rapid Log↔System switches and of taps inside System. Seed the account with 1000 signals, the same way as #95. Record Long Tasks and INP. Commit the harness this time, e.g. `scripts/perf/system-tab-switch.mjs`.
2. **S1:** pick one of these:
   - (a) Add a cooldown or memo to `recomputeAssembly` and move the mount work into `requestIdleCallback` / `deferHeavy` so the first paint isn't blocked.
   - (b) Go back to keeping System mounted, but freeze subscribers while inactive (e.g. a `useStoreWhenActive` hook that skips updates while the route is inactive). That keeps the fix from `b46f1ac` without the cost of remounting.
3. **S2:** stop calling `recordSignal` from `QuantumRandomWidget`, or throttle it to one call per N minutes. Gate the 1 s ticker behind `useActiveViewport`, as `MicroGameWidget` already is.
4. **S3:** in `updateEvolutionState`, skip the DOM writes when the computed props equal the last applied set (shallow compare). Consider removing `letter-spacing`/`line-height` from the `body` transition.
5. **S4:** remove `will-change: opacity` from `.grid-fill-hover::before`. The 180 ms opacity transition doesn't need it.
6. **Telemetry:** add a small `PerformanceObserver('longtask'|'event')` reporter, sampled and admin-only, so the next lag report comes with data.
7. **Docs:** commit the missing `BUTTON-LAG-RENDERING-DIAGNOSTIC.md` if a copy exists, or mark the #94 reference as dangling.

---

*Generated by a scheduled Claude Code routine ("Button lag investigation"). Findings are based on reading the code and have not been verified at runtime.*
