# Button lag and rendering: investigation, 2026-12-25

**Tested:** `master` @ `9f2b88c`, `claude/quantum-engine-widgets-RgFfC` @ `db41762`, `claude/charming-albattani-rwjcv4` @ `99c991a`.
This file is the only change. Production could not be checked from here.

## Summary

1. **The buttons are broken on `master`, not just slow.** For Usership users the app either crashes or the tab buttons do nothing. `master` has not changed since 2026-11-17.
2. **The fix is ready but not merged:** [`charming-albattani-rwjcv4`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-rwjcv4), pushed today. It contains `k2mx4n`, the branch recommended yesterday, plus later fixes. It has no conflicts with `master`.
3. **New: the main cause of the remaining lag is measured.** One log calculation is repeated by many widgets each time System opens. Sharing the result cut the opening time by about 30% in a trial.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API. Each run loads System, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals | Server type check |
|---|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail | passes |
| `quantum-engine-widgets` | **Tabs dead**; 2 groups fail | **Tabs dead**; 3 groups fail | **39 errors** |
| **`rwjcv4`** | **Tabs work, nothing fails** | **Tabs work, nothing fails** | passes |

"Tabs dead" means the URL changes but the screen stays on System.

## Causes

| # | Cause | Location on `master` | Effect | Fixed in `rwjcv4` |
|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Yes |
| B | Endless update loop: `data: logs = []` creates a new array on each render, which triggers another store write | [`usePunctuationContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts) | Dead tabs; Community group fails (React error 185) | Yes |
| C | `classifyPhysiologicalCohort()` is called without its arguments | [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Yes |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx), [`QuantumStateWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx) | Biofield Engine group fails for new users | Yes |
| E | `useLogContext()` recalculates from all logs in every widget that uses it, and System is rebuilt on each visit ([`b46f1ac`](https://github.com/LOT-Systems/LOT-Computer/commit/b46f1ac)) | [`useLogContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts) | Slow opening of System | **No** |
| F | On Log, the nav is disabled after 2 s without mouse movement | [`Logs.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L150-L166) | Deliberate, but a click can be ignored | No |

Fixing A alone is not enough. `quantum-engine-widgets` no longer shows that crash, and its tabs are still dead.

B's link to the dead tabs comes from the [12-24 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-4r0ix4/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2026-12-24.md), where fixing only B's two files made the tabs work. That step was not repeated today. The symptoms were.

### Remaining lag (cause E)

`useLogContext` took 83 ms of about 146 ms of React render time in one profile of opening System on `rwjcv4`, without CPU slowdown.

The trial kept one shared result per log list, refreshed each minute. Median of 5 clicks per run, click to next frame, 4x CPU slowdown:

| Build | Open System, each run | Open Log, each run |
|---|---|---|
| `rwjcv4` | 929, 1098, 914 ms | 429, 474, 456 ms |
| `rwjcv4` + shared `useLogContext` | 635, 690 ms | 426, 599 ms |

- The trial change was not committed.
- These are higher than yesterday's figures because the test script differs. `k2mx4n` measured 907 and 978 ms in today's script, so `rwjcv4` is not slower.
- Opening Log did not improve. In the profile most of its script time was the scroll to top in [`app.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/entries/app.tsx), which forces the page to lay out the log list.
- CSS animation was not profiled. The button hover effect only fades opacity, which is normally cheap.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar, has conflicts) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither fixes lag. `rwjcv4` has no PR.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.
- **Weekly rebuild:** the last four runs failed, most recently on [12-21](https://github.com/LOT-Systems/LOT-Computer/actions/runs/50699473785).

## Next steps

1. **Merge `charming-albattani-rwjcv4` into `master`.** It changes 51 files, including server code and access checks. Read [its report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-rwjcv4/docs/diagnostics/WIDGET-HEALTH-2026-12-25.md) first, including the `TRUST_PROXY_HOPS` setting.
2. After the deploy, sign in as a Usership user and click Log, Settings, System.
3. Then share the `useLogContext` result between widgets (cause E).
4. Do not merge `quantum-engine-widgets` as it is. Fix its 39 errors, all in `src/server/scheduled-jobs.ts`, and merge `rwjcv4` into it. One file conflicts: `intentionEngine.ts`.
5. Pause this daily routine until the fix is merged. It has reported the same `dayMs` crash since November, each time on a new unmerged branch.

**Needs deeper investigation:** which version production runs, timing on a real phone, real server response times, and the layout cost of long log lists.
