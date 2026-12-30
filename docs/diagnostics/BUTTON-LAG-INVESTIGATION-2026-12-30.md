# Button lag and rendering: investigation, 2026-12-30

**Tested:** `master` @ `9f2b88c`, [`claude/quantum-engine-widgets-RgFfC`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/quantum-engine-widgets-RgFfC) @ `af1995b9` (the branch receiving daily feature work), and [`claude/charming-albattani-70i3ws`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-70i3ws) @ `8274c73f` (the large fix branch).
Production could not be checked from here. No application code was changed; this commit adds this report and a copy of the patch.

## Summary

1. **`master` is still broken, not just slow.** For Usership users the app crashes, or the tab buttons change the URL but not the screen. `master` has not changed since 2026-11-17.
2. **The active feature branch has dead tabs too.** It fixed the crash but not the tab freeze. Its server code also has 39 type errors, so `yarn build`, and the Docker build that runs it, would fail.
3. **New today: the same small patch fixes the tabs on both branches.** It passed every tab test below.
4. **Recommended: apply [`button-lag-small-fix.patch`](./button-lag-small-fix.patch) to `master`.** This changes yesterday's advice to merge `70i3ws`. The patch is 8 client files against 70 files that these investigations have not fully reviewed, and it works on the active branch as well.
5. **Separate security hole on `master`:** [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1590-L1599) does not check who owns a note. A logged-in user who has a note's id can edit or delete it. The patch does not fix this; step 2 below does.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals |
|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail |
| `master` + small patch | Tabs work, nothing fails | Tabs work, nothing fails |
| `quantum-engine-widgets` | **Tabs dead**; 2 widget groups fail | **Tabs dead**; 3 widget groups fail |
| `quantum-engine-widgets` + small patch | Tabs work, nothing fails | Tabs work, nothing fails |
| `70i3ws` | Tabs work, nothing fails | Tabs work, nothing fails |

Server type errors: `quantum-engine-widgets` 39, with or without the patch; `70i3ws` 0.

### Time to open a tab

Median of 7 clicks per run, click to next frame, 4x CPU slowdown, 1000 signals, two runs per build, two builds at a time.

| Build | Open System | Open Log |
|---|---|---|
| `master` + small patch | 256, 332 ms | 214, 210 ms |
| `quantum-engine-widgets` + small patch | 305, 301 ms | 219, 223 ms |
| `70i3ws` | 365, 418 ms | 189, 222 ms |

Unpatched `master` and `quantum-engine-widgets` have no figures because their tabs do not work. Compare builds within this table only; the figures do not predict real phones.

## Causes

Links point to `master`. A to E were reproduced in this series of runs; F was measured.

| # | Cause | Effect | `quantum-engine-widgets` | `70i3ws` |
|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()`: [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed | Fixed |
| B | Endless update loop. `data: logs = []` creates a new array on each render, which triggers another store write: [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs; Community group fails | **Present** | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments: [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | **Present** | Fixed |
| D | Hooks run after an early return: [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | **Present** | Fixed |
| E | An error reply from the server is stored as deployment data: [`SystemProgressWidget.tsx:1646`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1646) | Dashboard group fails when that request fails | **Present** | Fixed |
| F | Every widget using `useLogContext()` re-reads all logs each time System opens: [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | **Present** | **Present** |
| G | On Log, the nav is disabled after 2 s without mouse movement: [`Logs.tsx:147`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L147-L166) | Deliberate, but a click can be ignored | Not checked | Not checked |

The small patch fixes A to F. B's link to the dead tabs comes from the [12-24 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-4r0ix4/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2026-12-24.md), where fixing only B made the tabs work.

**Why client builds stay green:** esbuild does not check types. CSS is an unlikely cause, since the button hover effect only fades opacity, but it was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.

## Next steps

1. **Apply the small patch to `master`.** From the repository root, with this branch's copy of the file:
   `git apply docs/diagnostics/button-lag-small-fix.patch`
2. **Close the note ownership hole.** In `PUT /logs/:id`, replace `findByPk(req.params.id)` with `findOne({ where: { id: req.params.id, userId: req.user.id } })`. `70i3ws` already does this. Not tested here.
3. After the deploy, sign in as a Usership user and click Log, Settings, System.
4. **Apply the same patch to `quantum-engine-widgets`** with `git apply --3way` (cause A is already fixed there, so 7 files change). Fix its server type errors before merging it.
5. Review `70i3ws` afterwards for its other fixes. After step 1 it will conflict with `master` in 4 files. The patched `master` and patched `quantum-engine-widgets` merge without conflicts.
6. Pause this daily routine until a fix is merged. It keeps finding the same faults.

**Needs deeper investigation:** which version production runs, timing on a real phone, and real server response times.
