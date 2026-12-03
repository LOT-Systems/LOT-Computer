# Button Lag & Rendering Problems — Investigation

**Date:** 2026-12-03 · **Scope:** `src/client` on `master` @ `9f2b88c` · **Type:** scheduled diagnostic (no code changed)

## TL;DR

The most likely root cause is a **runtime crash in the Quantum Intention Engine** that came in with QIE v112 (commit `1846b80`, 2026-08-03):

```ts
// src/client/stores/intentionEngine.ts:3332  (inside analyzeIntentions)
const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)   // dayMs is not defined in this scope
```

`dayMs` is only declared in *other* functions (`computeUserIndex` L3543, L4620). Inside `analyzeIntentions()` it doesn't exist, so the code throws
`ReferenceError: dayMs is not defined` every time it runs past the cooldown check.

Why this explains **both** symptoms:

| Effect | Mechanism |
|---|---|
| **Cooldown never kicks in → repeated heavy work** | `lastAnalysis` is only written at the end of `analyzeIntentions()` (L3448), and the throw at L3332 happens before that. `lastAnalysis` stays `0`, so the 5-min cooldown (L263) never takes effect. Every caller re-runs ~3,000 lines of pattern detection (P1–P146), then throws. |
| **Button lag** | `recordSignal()` (L199), which every widget button calls, schedules `analyzeIntentions()` whenever `signals.length % 5 === 0`. That is **always** true once the store hits the `MAX_SIGNALS = 1000` cap. With the cooldown broken, every button press queues a full scan plus a thrown error on the idle callback. |
| **Rendering problems / blank System tab** | `System.tsx:377` calls `getOptimalWidget()` → `analyzeIntentions()` **during render** (`useMemo`). The nearest boundary above it is the root `AppErrorBoundary` (`entries/app.tsx:35`), so the throw likely swaps the whole app for "Something went wrong. dayMs is not defined". `System.tsx:268` (effect), `PatternRecognitionWidget.tsx:78`, `SystemProgressWidget.tsx:1555`, `startBackgroundQOSMonitor()` and `checkPlannerWidget()` → `shouldShowWidget()` hit the same path. |

**Proposed fix (one line, not applied):** add `const dayMs = 24 * 60 * 60 * 1000` just before L3332, or use the literal inline.

## Evidence

1. **Reproduced in Node.** I bundled `intentionEngine.ts` with esbuild, seeded 1,000 signals over 7 days and called `analyzeIntentions()`:
   ```
   ReferenceError: dayMs is not defined
       at Module.analyzeIntentions (out.mjs:2535)   // = intentionEngine.ts:3332
   ```
2. **Type checker.** Running `tsc --noEmit` on the file reports exactly one unresolved name: `TS2304: Cannot find name 'dayMs'` at (3332,65).
3. **Why the build didn't catch it.** `client:build` uses esbuild, which strips types without checking them, and no `tsc --noEmit` step covers `src/client`. Only `server:build` runs `tsc`.
4. **Cost with the bug patched.** The full 151-pattern scan takes about **7 ms median, 25 ms max** on desktop Node with 1,000 signals. Expect roughly 4–6× that on mid-range mobile (about 30–150 ms), which is a dropped frame or a visible stall per call. While the cooldown is broken, that cost is paid on every call.

## Secondary findings (contributors, lower severity)

| # | Location | Issue | Impact |
|---|---|---|---|
| S1 | `intentionEngine.ts:237-249` | At the 1,000-signal cap, `length % 5 === 0` and `length % 10 === 0` are always true, so **every** `recordSignal` asks for analysis and a server sync. The intent was "every 5th / 10th signal". | Extra work per click, gated only by the cooldowns (one of which is broken; see above). |
| S2 | `intentionEngine.ts:3712-3760` `syncToServer()` | `lastSyncedTimestamp` is only set **after** the fetch resolves, with no in-flight guard and no failure backoff. At the cap, each click while a sync is pending (or while the server is failing) runs another `JSON.stringify` of up to 1,000 signals and sends another POST. In the Node bench (server unreachable), 20 clicks produced 20+ POSTs. | Main-thread stringify per click, plus network churn. |
| S3 | `intentionEngine.ts` `syncToServer()` success path | `intentionEngine.set({ ...state, lastSyncedTimestamp: now })` writes back the `state` captured **before** the `await`, so any signals recorded during the request are dropped. | Data loss, plus an extra cascade of re-renders for subscribers. |
| S4 | `Logs.tsx:221-3650` | The past-log list is a single ~3,400-line inline `if/else` chain (about 150 event branches) inside `Logs`. `NoteEditor` isn't memoized and gets a new `onChangeLog(id)` closure every render. Any change to `logById` (autosave every 7 s, mutations) or `isMouseActive` (toggles after 2 s of mouse idle on the Logs route) re-evaluates every entry. | Logs-tab jank that grows with log count; it worsens with each "military handler" added. |
| S5 | `SystemProgressWidget.tsx:60` vs the entries for v112, v113 and wiki-v87 | The type is `{ date, session, assembled }`, but the new entries use `version` and `title` and have no `session`. `report.session` (L1874) renders empty for those three rows. | Cosmetic rendering bug. Also invisible to the build because the client isn't type-checked. |

## Timeline of related work

- [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) `ee88f4c`: pause System background work off-tab (tab-switch freeze)
- [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) `6e5007a`: stop render-phase atom write and off-tab churn
- `b46f1ac`: unmount the System tab when inactive
- [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) `be3e8fa`: two residual button-lag paths (MemoryWidget render-phase write; SystemProgressWidget sync click handler). The commit cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but **that file was never committed**.
- [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) `9364aba`: memoize SignalStreamWidget and UserMetricsWidget
- **`1846b80` (2026-08-03, QIE v112): introduces the `dayMs` ReferenceError ← regression**
- `d7f076e` (QIE v113): P149–P151 added after the broken line (they never run while it throws)
- No GitHub issues are filed for lag. Open PRs [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar toast) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (docs) don't touch these paths.

The perf passes in July (#85–#95) fixed render-phase writes and off-tab churn. The regression since then comes from the self-assembly sessions adding pattern blocks to `analyzeIntentions()` with no type-check gate on the client.

## Next steps (priority order)

1. **Hotfix `dayMs`** at `intentionEngine.ts:3332`. Then check in a browser that the System tab renders and that `lastAnalysis` becomes non-zero after the first scan.
2. **Add a client type-check gate:** `tsc --noEmit -p tsconfig.json` in `build` and in the benchmark green gate. This would have caught the bug and S5.
3. **Guard `analyzeIntentions()`:** set `lastAnalysis` up front (or use `try/finally`), so one failing pattern can't disable the cooldown. Wrap each pattern block, or the whole scan, so a single bad pattern can't take down render.
4. **Fix the cap modulo (S1):** use a counter of signals since the last analysis or sync instead of `length % N`.
5. **Harden `syncToServer()` (S2/S3):** add an in-flight flag and a backoff on failure, and write `lastSyncedTimestamp` by re-reading `intentionEngine.get()` after the `await`.
6. **Take render-path calls out of `getOptimalWidget()`:** `System.tsx:377` should read `recognizedPatterns` instead of triggering a scan, as `PatternRecognitionWidget` already half-does.
7. **Deeper investigation, needs a browser profile:** Logs list (S4). Extract a memoized `LogEntry` component keyed on the `log` object, pass a stable `onChange`, and consider virtualizing. Profile with React DevTools on an account with 500+ logs.
8. **Real-device profiling:** no profiling data or user-facing perf telemetry exists in the repo. Record a Chrome Performance trace on mobile for button taps in the System, Logs and Planner widgets once fixes 1–3 land, and check whether any long tasks over 50 ms remain.

## Not verified

- I didn't run an in-browser repro of the System-tab error screen (the full client build needs `yarn install`). The Node repro and the code path are unambiguous, but please confirm in production.
- I can't tell from the repo which commit production is running.
