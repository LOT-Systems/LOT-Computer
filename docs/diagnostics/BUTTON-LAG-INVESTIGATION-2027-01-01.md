# Button lag and rendering: investigation, 2027-01-01

**Tested:** `master` @ `9f2b88c`, [`claude/charming-albattani-764fhk`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-764fhk) @ `d13c50ae` (fix branch pushed this morning), and [`claude/quantum-engine-widgets-RgFfC`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/quantum-engine-widgets-RgFfC) @ `ed31954d` (daily feature work).
No application code was changed. This commit adds this report and two patch files. It follows the [12-31 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-dqkj7k/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2026-12-31.md).

## Summary

1. **`master` is still broken, and unchanged since 2026-11-17.** For Usership users the app crashes, or the tab buttons change the URL while the screen stays on System.
2. **The best fix is now `764fhk`.** It fixes the crash and the tabs, closes the note ownership hole, and merges into `master` without conflicts. It has no pull request.
3. **It misses two lag causes (E and F below).** [`button-lag-764fhk-addon.patch`](./button-lag-764fhk-addon.patch) fixes both in 2 files. With it, System opens in about half the time.
4. **New: cause F now has a tested fix.** F is the nav button on Log that ignores a click after the mouse has rested on it for 2 seconds.

## Test results

Production client builds, headless Chromium, synthetic Usership user, 500 logs, mocked API (other endpoints return 404).

### Do the tabs open?

390 px wide. Load System, scroll, then click Log, Settings, System. Each cell covers four runs: logs answered at once, after 0.1 s, after 1.5 s, and with a 404.

| Build | 1000 stored signals | No stored signals |
|---|---|---|
| `master` | **App crash** in all 4: "dayMs is not defined" | **Tabs dead** in all 4; Dashboard and Biofield Engine groups crash |
| `master` + small patch | Work | Work |
| `764fhk` | Work | Work |
| `764fhk` + add-on patch | Work | Work |
| `quantum-engine-widgets` + small patch | Work | Work |

`quantum-engine-widgets` was not run without the patch today. Yesterday its tabs were dead, and its one commit since then changes no application code.

### Does a resting mouse lose the click? (cause F)

1280 px wide, on Log, pointer resting on Settings before the click.

| Build | After 0.3 s | After 2.6 s |
|---|---|---|
| `764fhk` | Opens | **Ignored** |
| `764fhk` + add-on patch | Opens | Opens |
| `master` + small patch | Opens | Opens |
| `quantum-engine-widgets` + small patch | Opens | Opens |

The nav still fades when the pointer rests elsewhere on the page.

### Time to open a tab

Click to next frame, median of 7 clicks, 4x CPU slowdown, 1000 signals, two builds at a time.

| Build | Open System | Open Log |
|---|---|---|
| `764fhk` (2 runs) | 317, 322 ms | 145, 153 ms |
| `764fhk` + add-on patch (2 runs) | 161, 165 ms | 151, 157 ms |
| `master` + small patch | 222 ms | 161 ms |
| `quantum-engine-widgets` + small patch | 243 ms | 170 ms |

Compare builds within this table only. The figures do not predict real phones.

### Other checks

- Server type errors: `master` 0, `764fhk` + add-on 0, `quantum-engine-widgets` 39 (its `yarn build` would fail).
- `yarn test:widgets` on `764fhk` + add-on: 10 of 10.

## Causes

Links point to `master`.

| # | Cause | Effect | `764fhk` |
|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()`: [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed |
| B | Endless update loop. `data: logs = []` creates a new array on each render, which triggers another store write: [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments: [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Fixed |
| D | Hooks run after an early return: [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | Fixed |
| E | Every widget using `useLogContext()` re-reads all logs each time System opens: [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | **Present**; add-on fixes it |
| F | On Log, the nav fades and stops taking clicks after 2 seconds without mouse movement, even under the pointer: [`Logs.tsx:147-166`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L147-L166) | Ignored clicks, desktop only | **Present**; add-on fixes it |

[`button-lag-small-fix.patch`](./button-lag-small-fix.patch) fixes A to F on `master` in 9 files. It is the 12-31 version plus the fix for F.

CSS is an unlikely cause: the button hover effect only fades opacity ([`index.css`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/index.css#L100-L125)). It was not profiled.

## Issues, PRs and metrics

- **Issues:** none are open, and there are no user reports of lag on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. No collected data exists to read.

## Next steps

1. **Review and merge `764fhk`, then apply the add-on.** It changes 91 files, including server code; its own report is [`WIDGET-HEALTH-2027-01-01.md`](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-764fhk/docs/diagnostics/WIDGET-HEALTH-2027-01-01.md). From the repository root, with this branch's copy of the file:
   `git apply docs/diagnostics/button-lag-764fhk-addon.patch`
2. **If that is too much to review now, apply the small patch to `master` instead:**
   `git apply docs/diagnostics/button-lag-small-fix.patch`
   It does not close the note ownership hole: [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1589-L1606) lets a logged-in user who has a note's id edit or delete someone else's note. Use one route, not both.
3. Deploy, sign in as a Usership user, and click Log, Settings, System.
4. **Before merging `quantum-engine-widgets`,** fix its 39 server type errors. It conflicts with `764fhk` in `intentionEngine.ts` and `server/routes/api.ts`.
5. **Pause this daily routine until a fix is merged.** It has run since 2026-06-27 and keeps finding the same faults.

**Needs deeper investigation:** which version production runs (this environment's network settings block lot-systems.com), timing on a real phone, and real server response times.
