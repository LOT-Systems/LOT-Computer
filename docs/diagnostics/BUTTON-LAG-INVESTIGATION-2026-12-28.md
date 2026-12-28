# Button lag and rendering: investigation, 2026-12-28

**Tested:** `master` @ `9f2b88c`, `claude/charming-albattani-bbzgom` @ `99526271` (pushed today), and `master` plus the small patch.
Production could not be checked from here. No application code was changed; this commit adds this report and a copy of the patch.

## Summary

1. **`master` is still broken, not just slow.** For Usership users the app crashes, or the tab buttons change the URL but not the screen. `master` has not changed since 2026-11-17.
2. **The cause is known. What is missing is a merge.** A branch first fixed the crash on 2026-08-09, and 159 branches now hold a report on this lag. None of it is on `master`.
3. **Recommended: apply [`button-lag-small-fix.patch`](./button-lag-small-fix.patch) to `master`.** It changes 8 client files, still applies cleanly, and passed every check below again today.
4. **Security, separate from lag:** on `master`, [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1589) does not check who owns a note. A logged-in user who has a note's id can edit or delete it. The patch does not fix this, and neither does today's branch `bbzgom`.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals | Type errors, client / server |
|---|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail | 104 / 0 |
| `master` + small patch | Tabs work, nothing fails | Tabs work, nothing fails | 100 / 0 |
| `bbzgom` | Tabs work, nothing fails | Tabs work, nothing fails | 90 / 0 |
| `bbzgom` + cause F fix | Tabs work, nothing fails | Tabs work, nothing fails | not run |

### Time to open a tab

Median of 7 clicks per run, click to next frame, 4x CPU slowdown, 1000 signals, two runs per build.

| Build | Open System | Open Log |
|---|---|---|
| `bbzgom` | 443, 400 ms | 203, 204 ms |
| `bbzgom` + cause F fix | 297, 251 ms | 220, 205 ms |
| `master` + small patch | 303, 310 ms | 212, 208 ms |

`master` has no figures because its tabs do not work. Compare builds within this table only; the figures are not comparable with other days or real phones.

## Causes

| # | Cause | Location on `master` | Effect | Small patch | `bbzgom` |
|---|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed | Fixed |
| B | Endless update loop: `data: logs = []` creates a new array on each render, which triggers another store write | [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs; Community group fails | Fixed | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments | [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Fixed | Fixed |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | Fixed | Fixed |
| E | An error reply from the server is stored as deployment data | [`SystemProgressWidget.tsx:1646`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1646) | Dashboard group fails when that request fails | Fixed | Fixed |
| F | Every widget using `useLogContext()` re-reads all logs each time System opens | [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | Fixed | **No** |
| G | On Log, the nav is disabled while the mouse is idle | [`Logs.tsx:150`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L150-L166) | Deliberate, but a click can be ignored | No | No |

**Why builds stay green:** the client build uses esbuild, which does not check types. `tsc` reports A and C directly.

CSS is an unlikely cause: the button hover effect only fades opacity. It was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.

## Next steps

1. **Apply the small patch to `master`.** With this branch's copy of the file, from the repository root:
   `git apply docs/diagnostics/button-lag-small-fix.patch`
2. After the deploy, sign in as a Usership user and click Log, Settings, System.
3. **Fix note ownership.** In `PUT /logs/:id`, replace `findByPk(req.params.id)` with `findOne({ where: { id: req.params.id, userId: req.user.id } })`. [`odjwif`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-odjwif) already does this. It was not tested here.
4. **Then choose one larger fix branch, not both.** `bbzgom` (today) and `odjwif` (12-27) were built separately and conflict with each other in many files. `bbzgom` is smaller: 32 files against 59. Expect conflicts with the small patch too.
5. Pause this daily routine until a fix is merged. It keeps finding the same faults.
6. Later, clear the client type errors and make `tsc` a build step.

**Needs deeper investigation:** which version production runs, timing on a real phone, and real server response times.
