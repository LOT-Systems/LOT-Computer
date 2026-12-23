# Button lag and rendering problems: investigation, 2026-12-23

**Commit examined:** `9f2b88c` (`master`). No application code was changed; this file is the only change.

## Summary

1. **`master` has a crash that replaces the whole app with "Something went wrong."**
   `analyzeIntentions()` uses a variable, `dayMs`, that does not exist in that function.
   Opening System with any stored signal from the last 7 days triggers it. One-line fix.
2. **Three more bugs make groups of System widgets disappear.** Each is a small fix.
3. **The remaining lag is mostly the cost of opening System**: about 390 ms of blocked main
   thread on every visit (4x CPU throttle). The largest single app cost is `useLogContext()`,
   which 15 components each compute separately.

**Not known:** whether production is running this code. The sandbox could not reach
lot-systems.com. `master` has contained the crash since PR #96 merged on 2026-08-05.

## Rendering failures

| # | Problem | Location | Effect | Status |
|---|---|---|---|---|
| R1 | `dayMs` is undefined (Pattern 147) | `src/client/stores/intentionEngine.ts:3332` | Whole app shows the error page | Reproduced on unmodified `master` |
| R2 | `classifyPhysiologicalCohort()` called without its 3 required arguments | `src/client/components/UserMetricsWidget.tsx:98` | Dashboard group vanishes: metrics, indexes, progress, pulse | Reproduced |
| R3 | Endless update loop while logs load | `src/client/hooks/usePunctuationContext.ts:31-38`, `src/client/stores/punctuationContext.ts:124-131` | Community group vanishes | Reproduced |
| R4 | `useMemo` called after an early `return null` | `SignalStreamWidget.tsx:39,45,83`; `QuantumStateWidget.tsx:45,94-111` | Biofield group vanishes when a new user's first signals arrive | Reproduced for SignalStream; same defect read in QuantumState |

R2-R4 affect the full (Usership / R&D) System layout. R1 runs before the layout is chosen, so
it is not limited to those accounts.

**R1.** Introduced in `1846b80` (QIE v112, 2026-08-03), merged in
[PR #96](https://github.com/LOT-Systems/LOT-Computer/pull/96). `System.tsx:377` calls
`getOptimalWidget()` during render, outside the per-widget error boundaries, so the error takes
down the app. System also records a daily astrology signal, so having no signals is not a
lasting escape. The build before `1846b80` does not hit this crash, and the fix below restores
System in a scratch build. Because the scan throws before saving `lastAnalysis`, its 5-minute
cooldown also never starts.

```diff
-  const daySignals147 = signals.filter(s => now - s.timestamp < dayMs)
+  const daySignals147 = signals.filter(s => now - s.timestamp < 24 * 60 * 60 * 1000)
```

TypeScript reports this (`TS2304: Cannot find name 'dayMs'`) and R2, but `yarn build` bundles
the client with esbuild, which does not type-check. A full `tsc` run currently prints 128 lines
of output, so these errors are easy to miss.

**R2.** Since `9364aba` ([PR #95](https://github.com/LOT-Systems/LOT-Computer/pull/95)) the call
runs on mount; before that it ran once OS status had loaded. Fix: pass `engineState.signals`,
`engineState.userState` and `engineState.recognizedPatterns`.

**R3.** `data: logs = []` creates a new array each render, which re-runs an effect that always
writes to the store when there is no text. Fix: use one constant empty array, and skip
unchanged writes in the store.

**R4.** Fix: move the `useMemo` calls above the early returns.

## Lag: measurements

Production client build in headless Chromium, 4x CPU throttle, mocked API, 500 logs and 999
signals. Single runs, so treat these as approximate. R1-R3 were patched in the scratch build,
because System cannot be measured while it crashes. `SystemProgressWidget` still failed on the
mock's empty API replies, so real System costs are probably somewhat higher.

| Action | Result |
|---|---|
| Open System (3 visits) | 404, 386, 394 ms blocked, every visit |
| Open Log, first time | 564 ms blocked (longest task 511 ms) |
| Open Log again | about 205 ms blocked |
| On Log, mouse stops or moves again | 60-82 ms blocked; about 300 note editors re-render |
| Same, with 100 logs | No long task; 60 editors re-render |
| Breathe on, 5 s | 55 System renders, against 3 when idle; one 57 ms task |

## Lag: suspected causes, by impact

**L1. System rebuilds completely on every visit.** `app.tsx:187` unmounts it when inactive
(`b46f1ac`). That stopped the earlier background-work freeze, but each visit now pays the full
mount. In a development-build profile, `useLogContext()` accounted for about 199 ms, against
529 ms for synchronous rendering overall. It is memoized per component, so 15 components repeat
the same date-heavy pass over the logs. *Fix:* compute it once and share it; then lazy-mount
groups below the fold with the existing `LazyMount`.

**L2. Mouse idle re-renders the whole Log list.** `Logs.tsx:158,161` toggles state that is
passed to every `NoteEditor`, though only the primary editor uses it. *Fix:* pass it only to the
primary editor, wrap `NoteEditor` in `React.memo`, and keep `onChange` stable (`Logs.tsx:3646`).

**L3. Nav buttons are switched off after 2 s without mouse movement on Log.** This is
deliberate (`Logs.tsx:147-168`), but a click made before the mouse moves is ignored, which can
feel like lag. *Fix:* fade the nav without `pointer-events-none`.

**L4. Breathe re-renders all of System about 10 times a second** (`System.tsx:132`,
`breathe.ts:112`). Clicks stayed responsive in this test. *Fix:* move it into its own component.

**L5. Store writes during render remain.** `System.tsx:377`, `MicroImageWidget.tsx:249` (React
warns about this one) and `CohortConnectWidget.tsx:45`. This is the pattern earlier fixes
removed elsewhere. *Fix:* move them into effects.

**CSS** looks low-risk: button hover animates only opacity. It was reviewed, not profiled.

**Related, by reading only:** `syncToServer()` writes back state captured before its network
request (`intentionEngine.ts:3756`), so signals recorded during the request can be lost.

## History and existing data

- **Issues:** the repository has none, so there are no user reports there.
- **Earlier fixes:** `bd9ef2a`, `89da563`, `863b333`, `b219cc3`, `ee88f4c`, `6e5007a`,
  `b46f1ac`, `be3e8fa`, `9364aba`; PRs
  [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85),
  [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88),
  [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94),
  [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Missing file:** `be3e8fa` cites `BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, which was never committed.
- **Field metrics:** `src/client/utils/perf.ts` records slow interactions only in the user's own
  browser (`window.__LOT_PERF__.getEntries()`). Nothing is sent to the server.
- **Weekly rebuild:** the last 8 runs failed. The
  [latest](https://github.com/LOT-Systems/LOT-Computer/actions/runs/50699473785) failed because
  DigitalOcean rejected the access token.

## Next steps

1. Check whether production shows the R1 error, then ship R1.
2. Fix R2-R4.
3. Make the client build fail on undefined names (`TS2304`) and missing arguments (`TS2554`).
4. Fix L1 and L2, then repeat the measurements.
5. Replace the `DIGITALOCEAN_ACCESS_TOKEN` repository secret.

**Needs deeper investigation:** real-device timings (especially phones), the cost of opening Log
with 500 entries (list virtualization), and server response times, which were mocked here.
