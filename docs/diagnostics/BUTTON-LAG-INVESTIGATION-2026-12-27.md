# Button lag and rendering: investigation, 2026-12-27

**Tested:** `master` @ `9f2b88c`, `claude/quantum-engine-widgets-RgFfC` @ `7b05d7c`, `claude/charming-albattani-odjwif` (pushed today).
Production could not be checked from here. No application code was changed; this commit adds this report and a patch file.

## Summary

1. **The buttons are still broken on `master`, not just slow.** For Usership users the app either crashes or the tab buttons do nothing. `master` has not changed since 2026-11-17.
2. **New: a small fix is ready.** [`button-lag-small-fix.patch`](./button-lag-small-fix.patch) changes 8 client files (+49, -19). In this test it stops the crash, brings the tabs back, clears every widget failure and halves the time to open System.
3. **The full fix is [`charming-albattani-odjwif`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-odjwif).** It replaces `751g3k` from yesterday's report, changes 59 files and merges into `master` without conflicts. It has no PR.
4. **Security, separate from lag:** on `master`, [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1589) never checks who owns the note. A logged-in user who has a note's id can edit or delete it. The full fix covers this; the small patch does not.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals |
|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail |
| `quantum-engine-widgets` | **Tabs dead**; 2 groups fail | **Tabs dead**; 3 groups fail |
| `odjwif` (full fix) | Tabs work, nothing fails | Tabs work, nothing fails |
| **`master` + small patch** | **Tabs work, nothing fails** | **Tabs work, nothing fails** |

"Tabs dead" means the URL changes but the screen stays on System.

Type check: `odjwif` has 0 server errors and `quantum-engine-widgets` has 39. The small patch does not touch the server, and cuts client errors from 104 to 100.

### Time to open a tab

Median of 5 clicks per run, click to next frame, 4x CPU slowdown, 1000 signals, three runs per build.

| Build | Open System | Open Log |
|---|---|---|
| `odjwif` | 472, 428, 452 ms | 224, 211, 223 ms |
| `master` + small patch | 202, 263, 223 ms | 223, 224, 229 ms |

- `master` has no figures because its tabs do not work.
- The first two small-patch runs were made before the fix for cause E was added; Dashboard was failing in them. The third is the final patch.
- Use these to compare builds only. Real phones were not tested.

## Causes

| # | Cause | Location on `master` | Effect | Fixed in |
|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | both |
| B | Endless update loop: `data: logs = []` creates a new array on each render, which triggers another store write | [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs; Community group fails | both |
| C | `classifyPhysiologicalCohort()` is called without its arguments | [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | both |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | both |
| E | An error reply from the server is stored as deployment data | [`SystemProgressWidget.tsx:1646`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1646) | Dashboard group fails whenever that request fails | both |
| F | Every widget using `useLogContext()` re-reads all logs each time System opens | [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | **small patch only** |
| G | On Log, the nav is disabled while the mouse is idle | [`Logs.tsx:150`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L150-L166) | Deliberate, but a click can be ignored | neither |

A and B must be fixed together. `quantum-engine-widgets` no longer shows crash A, and its tabs are still dead.
The button hover effect only fades opacity, which is normally cheap. CSS was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.

## Next steps

1. **Apply the small patch to `master` now.** It is quick to review and touches no server code. From the repository root:
   `git apply docs/diagnostics/button-lag-small-fix.patch`
2. After the deploy, sign in as a Usership user and click Log, Settings, System.
3. **Then review and merge `odjwif`** for the note ownership check and its other fixes. Read [its report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-odjwif/docs/diagnostics/WIDGET-HEALTH-2026-12-27.md) first. Expect conflicts in the files both change. Keep `odjwif`'s side there, and keep the patch's `useLogContext.ts`.
4. Do not merge `quantum-engine-widgets` as it is. Fix its 39 errors, all in `src/server/scheduled-jobs.ts`, and bring in fixes B to F.
5. Pause this daily routine until a fix is merged. It keeps finding the same faults.

**Needs deeper investigation:** which version production runs, timing on a real phone, and real server response times.
