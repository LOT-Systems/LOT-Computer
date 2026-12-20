# Button lag & rendering investigation — 2026-12-20

**Type:** scheduled investigation. Read-only: no code was changed.
**Branches checked:**
- `master` @ [`9f2b88c`](https://github.com/LOT-Systems/LOT-Computer/commit/9f2b88c044d6b0414f21e80713f2466947c64a87) (last commit 2026-11-17)
- `claude/quantum-engine-widgets-RgFfC` @ [`b1a0e26`](https://github.com/LOT-Systems/LOT-Computer/commit/b1a0e2608) (2026-12-19). This is the live dev line: **162 commits ahead of master, 0 behind.**

---

## TL;DR

1. **The cause is known, and the fixes are already written. They have never been merged.** Since 2026-11-17 this routine has written the same fixes again and again on about 155 `claude/brave-rubin-*` branches. None was opened as a PR, and none reached `master` or `quantum-engine-widgets-RgFfC`. Yesterday's report (`brave-rubin-9c806a`) missed the top crash entirely.
2. **`master` still crashes inside `analyzeIntentions()` on every run** (`dayMs` is undefined). RgFfC fixed this in [`17d9e71`](https://github.com/LOT-Systems/LOT-Computer/commit/17d9e71b7).
3. **RgFfC still has a crash in a widget that renders on every intention-engine write**, plus 4 render-phase store writes and a 1-second timer that writes to the store.

---

## 1. Confirmed defects (verified by reading the code)

### D1 — `analyzeIntentions()` throws `ReferenceError: dayMs` (master only)
- [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332): `signals.filter(s => now - s.timestamp < dayMs)`. Inside `analyzeIntentions()` (starts at L258), `dayMs` is never declared. The only declarations are inside `computeUserIndex` (L3543) and another function (L4620). It came in with QIE v112 (P147).
- The throw happens **before** `lastAnalysis` is written, so the 5-minute cooldown never takes effect. Every call runs all ~146 patterns that come before P147 and then throws.
- Call sites with no `try` around them: `System.tsx:268` (mount/logs effect), `SystemProgressWidget.tsx:1555` (mount), `:1629` (the **Generate report** button), `intentionEngine.ts:3667` (`getOptimalWidget`), and `startBackgroundQOSMonitor` (`:5126/5130`).
- **What users see:** System fails to render or hits its error boundary, the report button does nothing, and every System open pays for a full pattern scan.
- **Fix:** already on RgFfC ([`17d9e71`](https://github.com/LOT-Systems/LOT-Computer/commit/17d9e71b7)). It reaches master when RgFfC is merged.

### D2 — `UserMetricsWidget` calls `classifyPhysiologicalCohort()` with no arguments (master **and** RgFfC)
- [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98): `useMemo(() => classifyPhysiologicalCohort(), [engineState.signals])`. The function takes `(signals, userState, recognizedPatterns)` and runs `signals.filter(...)` right away. That throws a `TypeError` every time the memo recomputes, which is every time signals change.
- This is a regression from [#95 / `9364aba`](https://github.com/LOT-Systems/LOT-Computer/pull/95). It brings down the whole CQGS Dashboard error boundary, including the SystemProgress controls.
- **Fix already written:** [`828953b`](https://github.com/LOT-Systems/LOT-Computer/commit/828953b44) on `brave-rubin-h2um0r` / `ern64k` / `roipc0`, also ported as [`61dd335`](https://github.com/LOT-Systems/LOT-Computer/commit/61dd33539) on `brave-rubin-wwk2b2`. **Neither was merged into RgFfC.**

### D3 — `recordSignal()` called during render (RgFfC + master)
Each call writes the `intentionEngine` atom during render, which re-renders all ~7 System subscriber widgets before the first paint. This is the same class of bug that #88 and #94 fixed.
- [`CohortConnectWidget.tsx:44`](https://github.com/LOT-Systems/LOT-Computer/blob/b1a0e2608/src/client/components/CohortConnectWidget.tsx#L44)
- [`MicroImageWidget.tsx:248`](https://github.com/LOT-Systems/LOT-Computer/blob/b1a0e2608/src/client/components/MicroImageWidget.tsx#L248)
- `GoalJourneyWidget.tsx:48`, `InterventionsWidget.tsx:38`, `EnergyCapacitor.tsx:51` (same pattern: a ref-guarded call in the render body)
- **Fix already written:** [`fe53496`](https://github.com/LOT-Systems/LOT-Computer/commit/fe53496ee) and [`58b5241`](https://github.com/LOT-Systems/LOT-Computer/commit/58b5241b1). Both are unmerged.

### D4 — `QuantumRandomWidget` writes to the store from inside a `setState` updater, on a 1-second timer
- [`QuantumRandomWidget.tsx:38-52`](https://github.com/LOT-Systems/LOT-Computer/blob/b1a0e2608/src/client/components/QuantumRandomWidget.tsx#L38-L52): inside `setRemaining(prev => …)` it calls `setNumber`, `setCountdown` **and** `recordSignal(...)`. That is an impure updater; StrictMode runs updaters twice.
- There are two of these hooks, with countdowns as short as 1 s. While System is open they cause repeated subscriber fan-out with no user input. Each write copies, filters and possibly sorts up to 1000 signals and schedules a persist.
- The writes also flood the 1000-signal buffer with `quantum_random` noise, pushing real signals out.
- **Not fixed on any branch.**

### D5 — Analysis and sync triggers keyed on `length % N` stay true once the buffer is full
- [`intentionEngine.ts:239,247`](https://github.com/LOT-Systems/LOT-Computer/blob/b1a0e2608/src/client/stores/intentionEngine.ts#L239): once `MAX_SIGNALS` is reached, `length` stays at 1000, so `% 5 === 0` is always true. Analysis and sync then fire whenever the cooldown allows, instead of every N signals.
- **Fix already written:** in [`fe53496`](https://github.com/LOT-Systems/LOT-Computer/commit/fe53496ee) (since-last counters). Unmerged.

## 2. Suspected (not yet verified at runtime)

| # | Suspect | Where |
|---|---|---|
| S1 | System now **remounts on every tab switch** (`unmountWhenInactive`, `b46f1ac`). The mount runs `recomputeAssembly()` (no cooldown), `analyzeIntentions()` and `startBackgroundQOSMonitor` synchronously, about 118 ms per #95. That counts as a Long Task on every tap of the System nav button. | `app.tsx:187`, `SystemProgressWidget.tsx:1553-1573` |
| S2 | `updateEvolutionState` rewrites 20+ root CSS variables on every mount, even when nothing changed. `body` transitions `letter-spacing`/`line-height`, so the whole document can re-lay out for 400 ms. | `evolution.ts:97-133`, `index.css:59-72` |
| S3 | `will-change: opacity` on every `.grid-fill-hover::before` keeps ~90 compositor layers alive all the time (mobile PWA). | `index.css:107-121` |
| S4 | `Logs.tsx`: the mouse-idle flag lives in React state, so the first mousemove after 2 s re-renders up to 500 rows. Fixed in `828953b`, unmerged. | `Logs.tsx` |
| S5 | `useBreathe` re-renders System and NoteEditor about 10×/s. Fixed in `fe53496`, unmerged. | `useBreathe` |

The `Button` component itself is clean. Its store subscriptions are split per kind, so it is **not a suspect.**

## 3. Missing evidence
- There are no GitHub issues with user lag reports (the tracker holds only PRs).
- No runtime telemetry is collected (no Long Tasks or INP data).
- The headless perf harness mentioned in #95 was never committed.
- The `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md` cited by #94 exists only on unmerged `brave-rubin-*` branches.

## 4. Next steps (in priority order)
1. **Merge, don't rediscover.** Open **one** PR into `claude/quantum-engine-widgets-RgFfC` that cherry-picks `61dd335` (or `828953b`) and `fe53496`, then fixes D4. That clears D2–D5, S4 and S5.
2. **Get RgFfC to master** (162 commits, including the D1 fix), or cherry-pick `17d9e71` onto master now if production deploys from master.
3. **D4:** take `recordSignal` out of the updater and out of the timer entirely, or throttle it to one call per N minutes. Gate the ticker on `useActiveViewport` / `isRouteActive('system')`.
4. **S1:** add a cooldown to `recomputeAssembly`, and move mount work into `deferHeavy`/`requestIdleCallback`. Then profile 5 rapid Log↔System switches with 1000 seeded signals, and commit the harness under `scripts/perf/`.
5. **Telemetry:** add a sampled, admin-only `PerformanceObserver('longtask' | 'event')` reporter so the next lag report comes with data.
6. **Routine hygiene:** this routine has left about 155 unmerged `brave-rubin-*` branches holding duplicate reports and fixes. Either let it open or update a single PR, or have it push to one fixed branch. Then prune the old branches.

---
*Generated by the scheduled Claude Code routine "Button lag investigation". D1–D5 were confirmed by reading the code on the branches above. S1–S5 have not been profiled.*
