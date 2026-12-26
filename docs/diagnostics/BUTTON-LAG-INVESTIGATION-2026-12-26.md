# Button lag and rendering: investigation, 2026-12-26

**Tested:** `master` @ `9f2b88c`, `claude/quantum-engine-widgets-RgFfC` @ `1d3da3f`, `claude/charming-albattani-751g3k` @ `883038c`.
This file is the only change. Production could not be checked from here.

## Summary

1. **The buttons are still broken on `master`, not just slow.** For Usership users the app either crashes or the tab buttons do nothing. `master` has not changed since 2026-11-17.
2. **The fix is still not merged, and there is a newer version of it:** [`charming-albattani-751g3k`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-751g3k), pushed today. It contains yesterday's `rwjcv4`, passes the tests below and has no conflicts with `master`. It has no PR.
3. **New: a small patch nearly halves the remaining lag.** Opening System fell from about 517 ms to about 277 ms on a slowed CPU. The patch is at the end of this file.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals | Server type errors |
|---|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail | 0 |
| `quantum-engine-widgets` | **Tabs dead**; 2 groups fail | **Tabs dead**; 3 groups fail | **39** |
| **`751g3k`** | **Tabs work, nothing fails** | **Tabs work, nothing fails** | 0 |
| `master` + fix B only | not run | Tabs work; 2 groups still fail | not run |

"Tabs dead" means the URL changes but the screen stays on System. The last row confirms that cause B is what kills the tabs.

## Causes

| # | Cause | Location on `master` | Effect | Fixed in `751g3k` |
|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Yes |
| B | Endless update loop: `data: logs = []` creates a new array on each render, which triggers another store write | [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs; Community group fails (React error 185) | Yes |
| C | `classifyPhysiologicalCohort()` is called without its arguments | [`UserMetricsWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Yes |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx), [`QuantumStateWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx) | Biofield Engine group fails for new users | Yes |
| E | `useLogContext()` recalculates from all logs in every widget that uses it, and System is rebuilt on each visit ([`b46f1ac`](https://github.com/LOT-Systems/LOT-Computer/commit/b46f1ac)) | [`useLogContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts) | Slow opening of System | **No**, patch below |
| F | On Log, the nav is hidden and disabled when the mouse is idle | [`Logs.tsx:150`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L150-L166) | Deliberate, but a click can be ignored | No |

C and D were diagnosed in the [12-25 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-1wi870/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2026-12-25.md); today only their symptoms were reproduced.

### Remaining lag (cause E)

Median of 7 clicks per run, click to next frame, 4x CPU slowdown, two runs per build:

| Build | Open System | Open Log |
|---|---|---|
| `751g3k` | 516, 518 ms | 184, 177 ms |
| `751g3k` + patch | 284, 270 ms | 192, 182 ms |

Use these to compare builds only. The test script and machine differ from yesterday's, so the figures do not compare across days, and real phones were not tested. The button hover effect only fades opacity, which is normally cheap; CSS was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar, has conflicts) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.

## Next steps

1. **Merge `charming-albattani-751g3k` into `master`.** It changes 57 files, including server code and access checks, so read [its report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-751g3k/docs/diagnostics/WIDGET-HEALTH-2026-12-26.md) first.
2. After the deploy, sign in as a Usership user and click Log, Settings, System.
3. Apply the patch below for the remaining lag.
4. Do not merge `quantum-engine-widgets` as it is. Fix its 39 errors, all in `src/server/scheduled-jobs.ts`, and merge `751g3k` into it. One file conflicts: `intentionEngine.ts`.
5. Pause this daily routine until the fix is merged. It keeps finding the same faults.

**Needs deeper investigation:** which version production runs, timing on a real phone, and real server response times.

## Patch for cause E

Applies to `751g3k`. All widgets share one result per log list, refreshed at most once a minute. It adds no type errors. Not committed to any branch.

```diff
diff --git a/src/client/hooks/useLogContext.ts b/src/client/hooks/useLogContext.ts
index 494a041f9..b3806810d 100644
--- a/src/client/hooks/useLogContext.ts
+++ b/src/client/hooks/useLogContext.ts
@@ -21,9 +21,17 @@ import type { Log } from '#shared/types'
  * and session-aware biofeedback from the log history.
  */
 export function useLogContext() {
-  const { data: logs = [] } = useLogs()
-
-  return React.useMemo(() => {
+  const { data: logs = EMPTY } = useLogs()
+  return React.useMemo(() => shared(logs), [logs])
+}
+const EMPTY: Log[] = []
+let cache: { logs: Log[]; minute: number; value: ReturnType<typeof compute> } | null = null
+function shared(logs: Log[]) {
+  const minute = Math.floor(Date.now() / 60000)
+  if (!cache || cache.logs !== logs || cache.minute !== minute) cache = { logs, minute, value: compute(logs) }
+  return cache.value
+}
+function compute(logs: Log[]) {
     const now = dayjs()
     const currentHour = now.hour()
 
@@ -356,7 +364,6 @@ export function useLogContext() {
       engagementLevel,
       getContextualDirective,
     }
-  }, [logs])
 }
 
 function formatTimeAgo(time: dayjs.Dayjs): string {
```
