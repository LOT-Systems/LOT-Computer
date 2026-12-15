# Button Lag & Rendering Investigation — 2026-12-15

**Type:** Scheduled diagnostic ("Button lag investigation" routine)
**Scope:** Button components, System tab render path, signal bus, CSS
**Method:** Reading the code plus git, PR and issue history. The app was **not** run or profiled this pass: no `node_modules` and no DB in the sandbox.
**Status:** Earlier fixes covered tab-switch churn. **One structural cause is still in the code, and it matches the symptom:** System re-renders cascade into ~40 widgets that are not memoized.

---

## 1. History: what has already been fixed

| Date | Commit / PR | Fix |
|---|---|---|
| 2026-07-04 | `bd9ef2a` | Planner buttons froze. A new `AudioContext` was made on every click and hit the browser's limit. Now one context is shared. |
| 2026-07-18 | `863b333` | `/api/logs` had no limit. Added `LIMIT 500` and backed off stats polling. |
| 2026-07-18 | `b219cc3` | `System.tsx`: `analyzeIntentions` and `recomputeAssembly` wrote to atoms inside `useMemo`. Moved them to `useEffect`. |
| 2026-07-19 | `ee88f4c` / [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) | Added `isRouteActive()` gating. `recordSignal` persist and analysis now run deferred (idle callback / coalesced). |
| 2026-07-19 | `6e5007a` / [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) | `PatternRecognitionWidget` wrote to an atom during render. Three intervals were not gated. |
| 2026-07-25 | `b46f1ac` | System tab now unmounts when it is not the active tab (`TabPanel unmountWhenInactive`). |
| 2026-07-28 | `be3e8fa` / [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) | `MemoryWidget` wrote to an atom during render. `SystemProgressWidget` report click ran synchronously. |
| 2026-07-28 | `9364aba` / [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) | Memoized the signal sort in `SignalStreamWidget` and the index work in `UserMetricsWidget`. |

There are no open GitHub issues about lag. The repo uses PRs only, with no issue tracker activity. Open PRs [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar toast) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) were checked. #93's new 30s poll is already gated on `document.hidden` and `isRouteActive('system')`, so neither PR adds a lag risk.

**Gap:** commit `be3e8fa` says it applies `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but that file is **not in the repo**. It was never committed, so its findings are lost.

**No performance data exists in the repo.** There is no web-vitals/INP telemetry, no saved profiles and no RUM. The only measurement on record is in the `9364aba` commit message: System mount takes about 118 ms in a headless harness with 1000 signals and 500 logs.

---

## 2. Suspected causes, ranked

### S1 (HIGH): Every System re-render re-renders ~40 widgets that are not memoized

- `System` is `React.memo` (`src/client/components/System.tsx:104`). But it subscribes to **~20 stores** (lines 105–129), runs `useLogs()`, and holds **~10 `useState` toggles** (lines 131–151, 197, 266).
- It renders ~40 child widgets **with no props**: `<TimeWidget />`, `<PlannerWidget />`, `<QuantumStateWidget />` and so on (lines 444–1061).
- **Only 1 of 39 `*Widget.tsx` files uses `React.memo`.** So any change to System state re-renders the whole widget tree **synchronously, before the browser paints the click**. That includes widgets that do their own non-trivial work in render.
- Buttons that trigger this right away:
  - Temperature unit `:450`, sunset `:457/:646`, Mirror `:476/:778`, Breathe `:509/:813`, shared emotion `:589`.
  - **Sound/Radio `:490–501`** causes **three** full cascades per click: `setIsSoundToggling(true)`, then a store set, then `setIsSoundToggling(false)` 300 ms later.
- Re-renders that happen without a click: SSE `users_online` / `users_total` / `live_message` events (`src/client/entries/app.tsx:106–114`, server `src/server/routes/api.ts:337–364`). These fire whenever *any* user's online status changes. Weather refreshes and `useLogs` refetches also trigger it.
- **Why the earlier passes missed it:** they made individual widgets cheaper (memoized their internal work) and gated work off-tab. Nobody cut the parent-to-child cascade *on* the System tab.
- **Fix:** wrap each prop-less widget export in `React.memo`. Since they take no props, memo isolates them completely and only their own `useStore` / state changes re-render them. This is low risk and mechanical. If needed, also split System's toggle rows (Sound, Mirror, Breathe, Sunset, Temp) into small components that own their state.

### S2 (MEDIUM): `recordSignal` still notifies all subscribers synchronously inside the click

- `src/client/stores/intentionEngine.ts:199–253`. Persisting and analysis are deferred, but `intentionEngine.set()` itself runs during the click. It notifies all 7 `useStore(intentionEngine)` widgets (QuantumState, PatternRecognition, SystemPulse, QuantumEngineWidgets, UserMetrics, AIFeedback, SignalStream).
- It also copies and filters up to 1000 signals on every call (`[...state.signals, newSignal]` followed by `.filter`).
- **Small logic bug:** once the 1000-signal cap is reached, `recentSignals.length % 5 === 0` and `% SYNC_INTERVAL === 0` are **always true**. Every click then tries analysis and sync, and only the 5-minute cooldowns stop them. It doesn't add much cost now, but the "every 5th / 10th signal" logic is silently broken for heavy users. A monotonic counter would fix it.
- **Fix:** run `intentionEngine.set` inside `startTransition`, or defer it with `queueMicrotask` / `requestAnimationFrame`, so the button paints first.

### S3 (LOW–MEDIUM): CSS layer and transition cost

- `.grid-fill-hover::before` sets `will-change: opacity` on **every** element that uses it (`src/client/index.css:107–121`). That includes every secondary, primary-dark and secondary-rounded `Button` and `GhostButton`. Each one gets its own compositor layer even when nobody hovers it. On mobile, or in widget-heavy System views, this raises GPU memory use and compositing time.
  - **Fix:** remove `will-change`. An opacity transition gets promoted to a layer on demand anyway.
- `body` transitions `letter-spacing` and `line-height` over 400 ms (`index.css:69–71`). When `interfaceEvolution` updates `--evolution-*` variables (`src/client/utils/interfaceEvolution.ts:422`), the **whole document re-lays-out on every frame for 400 ms**. If that runs right after a click, it shows up as jank.
  - **Fix:** transition only `color`, or check how often evolution writes these variables.

### S4 (LOW): Sound on click

- `plannerWidget.ts` was fixed (`bd9ef2a`). There are still **four other separate `AudioContext` singletons**: `utils/sound.ts:342`, `sovietGameSounds.ts:17`, `sovietKeyboard.ts:33`, `sovietChime.ts:35`. On iOS Safari, resuming a suspended context inside a click handler can add delay.
  - **Fix:** use one shared context.

---

## 3. Next steps

1. **Measure before fixing.** Reuse the headless-Chromium harness from `9364aba`: 1000 signals and 500 logs. Record a Performance trace of clicking the System **Sound** and **Mirror** toggles. Expect a long task covering the whole widget tree (S1).
2. **Apply S1.** Wrap the prop-less widgets in `React.memo` and re-measure. This is the change most likely to have a visible effect.
3. **Add INP telemetry**, for example a `web-vitals` `onINP` report to `/api/logs` or the console behind a flag. Lag reports are anecdotal today, with no field data.
4. Apply S3: drop `will-change` and narrow the `body` transitions.
5. Fix the S2 modulo bug and optionally wrap the signal `set` in a transition.
6. Recover or re-create `BUTTON-LAG-RENDERING-DIAGNOSTIC.md` (referenced by `be3e8fa`), or update the commit trail to point here.
7. **Still needs deeper investigation:** buttons on the **Log** and **Sync** tabs. Those tabs stay mounted with `display:none` and were not profiled. Also the `Logs.tsx:195` page-level click listener and the `useMouseActivity` mousemove hook (`src/client/utils/hooks.ts:126`).

---
*Generated by scheduled routine "Button lag investigation". This was a code-reading analysis only. Nothing was changed in the app code.*
