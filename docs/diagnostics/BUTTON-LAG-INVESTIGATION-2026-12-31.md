# Button lag and rendering: investigation, 2026-12-31

**Tested:** `master` @ `9f2b88c`, [`claude/quantum-engine-widgets-RgFfC`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/quantum-engine-widgets-RgFfC) @ `fb468036` (daily feature work), and [`claude/charming-albattani-81dvli`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-81dvli) @ `fbf85e81` (a new fix branch from this morning).
No application code was changed. This commit adds this report and two patch files. It follows the [12-30 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-tst0d5/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2026-12-30.md).

## Summary

1. **`master` is still broken, and unchanged since 2026-11-17.** For Usership users the app crashes, or the tab buttons change the URL but not the screen. The active feature branch has the same dead tabs.
2. **The fix is ready and still not merged.** [`button-lag-small-fix.patch`](./button-lag-small-fix.patch) (8 client files) passed the tab tests again on both branches.
3. **New: `81dvli` also fixes the crash and the tabs**, and closes the note ownership hole (see Next steps). It changes 44 files and adds a daily usage entry to each user's Log, so it needs a proper review.
4. **New: a second cause of ignored clicks is confirmed.** On Log, a nav button ignores a click if the mouse has rested on it for more than 2 seconds. Neither fix covers this.

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals |
|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead** |
| `master` + small patch | Tabs work | Tabs work |
| `quantum-engine-widgets` | **Tabs dead** | **Tabs dead** |
| `quantum-engine-widgets` + small patch | Tabs work | Tabs work |
| `81dvli` | Tabs work | Tabs work |
| `81dvli` + log cache patch | Tabs work | Tabs work |

No widget group crashed in the runs marked "Tabs work". In the "Tabs dead" runs, the Dashboard group and at least one other crashed.

Server type errors: `master` 0, `81dvli` 0, `quantum-engine-widgets` 39 (its `yarn build` would fail). The new `yarn test:widgets` on `81dvli` passes 11 of 11.

### Time to open a tab

Click to next frame, median of 7 clicks, 4x CPU slowdown, 1000 signals, two runs per build, two builds at a time.

| Build | Open System | Open Log |
|---|---|---|
| `master` + small patch | 261, 269 ms | 221, 196 ms |
| `quantum-engine-widgets` + small patch | 283, 292 ms | 227, 240 ms |
| `81dvli` | 216, 232 ms | 203, 230 ms |
| `81dvli` + log cache patch | 119, 147 ms | 221, 204 ms |

`81dvli` loads its lower widgets up to 5 seconds later, so its System figure leaves out part of the work. Compare builds within this table only; the figures do not predict real phones.

## Causes

Links point to `master`.

| # | Cause | Effect | Small patch | `81dvli` |
|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()`: [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed | Fixed |
| B | Endless update loop. `data: logs = []` creates a new array on each render, which triggers another store write: [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs | Fixed | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments: [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Fixed | Fixed |
| D | Hooks run after an early return: [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | Fixed | Fixed |
| E | Every widget using `useLogContext()` re-reads all logs each time System opens: [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | Fixed | **Present**; fixed by [`button-lag-log-cache.patch`](./button-lag-log-cache.patch) |
| F | On Log, the nav fades out and stops taking clicks after 2 seconds without mouse movement: [`Logs.tsx:147-166`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L147-L166) | Ignored clicks, desktop only | **Present** | **Present** |

**F, tested on both fixed builds:** with the mouse resting on Settings, a click after 0.3 seconds opened Settings; a click after 2.6 seconds did nothing. The fade is deliberate. A small fix is to skip it while the pointer is over the nav.

CSS is an unlikely cause, since the button hover effect only fades opacity ([`index.css`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/index.css#L100-L125)). It was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97). Neither is about lag. No PR carries any of these fixes.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. `81dvli` would add slow responses to a daily Log entry.

## Next steps

1. **Apply the small patch to `master` and deploy.** From the repository root, with this branch's copy of the file:
   `git apply docs/diagnostics/button-lag-small-fix.patch`
2. **Close the note ownership hole at the same time.** [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1590-L1599) lets a logged-in user who has a note's id edit or delete someone else's note. Replace `findByPk(req.params.id)` with `findOne({ where: { id: req.params.id, userId: req.user.id } })`. Not tested against a database.
3. Sign in as a Usership user and click Log, Settings, System.
4. **If you prefer one larger merge, review and merge `81dvli` instead of steps 1 and 2**, then apply the log cache patch. Pick one route: after step 1, `81dvli` conflicts with `master` in 6 files.
5. Fix F, and the 39 server type errors on `quantum-engine-widgets`. Either route merges with that branch without text conflicts; the merged result was not built.
6. Pause this daily routine until a fix is merged. It keeps finding the same faults.

**Needs deeper investigation:** which version production runs (this environment's network settings block lot-systems.com), timing on a real phone, and real server response times.
