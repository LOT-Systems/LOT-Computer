# Button lag and rendering: investigation, 2027-01-02

**Tested:** `master` @ `9f2b88c` and [`claude/charming-albattani-f4pwjn`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-f4pwjn) @ `9406ecc7` (fix branch pushed this morning).
No application code was changed. This commit adds this report and two patch files. It follows the [01-01 report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/brave-rubin-h01bpk/docs/diagnostics/BUTTON-LAG-INVESTIGATION-2027-01-01.md).

## Summary

1. **`master` is still broken, and unchanged since 2026-11-17.** For Usership users the app crashes, or the tab buttons change the URL while the screen stays on System.
2. **The fix is ready; it only needs merging.** [`button-lag-small-fix.patch`](./button-lag-small-fix.patch) changes 9 files and passed every test below again today.
3. **The new branch `f4pwjn` also fixes the crash and the tabs,** but misses causes E and F below. [`button-lag-f4pwjn-addon.patch`](./button-lag-f4pwjn-addon.patch) adds both.
4. **The fix branches now compete.** `f4pwjn` and yesterday's `764fhk` conflict with each other in 24 files. Merge only one of them.

## Test results

Production client builds, headless Chromium, synthetic Usership user, 500 logs, mocked API (most other endpoints return 404).

### Do the tabs open?

390 px wide. Load System, scroll, then click Log, Settings, System. Each cell covers four runs: logs answered at once, after 0.1 s, after 1.5 s, and with a 404.

| Build | 1000 stored signals | No stored signals |
|---|---|---|
| `master` | **App crash** in all 4: "dayMs is not defined" | **Tabs dead** in all 4; Dashboard, Biofield Engine and Community groups crash |
| `master` + small patch | Work | Work |
| `f4pwjn` | Work | Work |
| `f4pwjn` + add-on | Work | Work |

### Does a resting mouse lose the click? (cause F)

1280 px wide, on Log, pointer resting on Settings before the click.

| Build | After 0.3 s | After 2.6 s |
|---|---|---|
| `master` + small patch | Opens | Opens |
| `f4pwjn` | Opens | **Ignored** |
| `f4pwjn` + add-on | Opens | Opens |

`master` cannot be tested here because it crashes first.

### Time to open a tab

Click to next frame, median of 7 clicks, 4x CPU slowdown, 1000 signals, two runs per build, two builds at a time.

| Build | Open System | Open Log |
|---|---|---|
| `master` + small patch | 240, 239 ms | 166, 167 ms |
| `f4pwjn` | 430, 444 ms | 176, 169 ms |
| `f4pwjn` + add-on | 233, 197 ms | 170, 178 ms |

Compare builds within this table only. The figures do not predict real phones.

### Server types

`master` and `f4pwjn` + add-on: 0 errors each.

## Causes

Links point to `master`.

| # | Cause | Effect | `f4pwjn` |
|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()`: [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed |
| B | Endless update loop. `data: logs = []` creates a new array on each render, which triggers another store write: [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments: [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Fixed |
| D | Hooks run after an early return: [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | Fixed |
| E | Every widget using `useLogContext()` re-reads all logs each time System opens: [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | **Present**; add-on fixes it |
| F | On Log, the nav fades and stops taking clicks after 2 seconds without mouse movement, even under the pointer: [`Logs.tsx:147-166`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L147-L166) | Ignored clicks, desktop only | **Present**; add-on fixes it |

CSS is an unlikely cause: the button hover effect only fades opacity ([`index.css`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/index.css#L100-L125)). It was not profiled.

## Issues, PRs and metrics

- **Issues:** the repository has none, so there are no user reports of lag on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97). Neither is about lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. No collected data exists to read.

## Next steps

1. **Apply the small patch to `master` and deploy.** From the repository root, with this branch's copy of the file:
   `git apply docs/diagnostics/button-lag-small-fix.patch`
   This changes yesterday's advice, which was to merge `764fhk` first. The large branches wait for review while users get the broken version, and a new one appears each day.
2. Sign in as a Usership user and click Log, Settings, System.
3. **Then pick one larger branch.** It will need its overlap with the small patch resolved.

   | | `f4pwjn` | `764fhk` |
   |---|---|---|
   | Size against `master` | 43 files | 91 files |
   | Extra fixes | Lost and duplicated signals, Breathe redraws, smaller bundle ([report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-f4pwjn/docs/LOT-SR-20270102-02.md)) | Note ownership, phone layout, per-widget crash isolation ([report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-764fhk/docs/diagnostics/WIDGET-HEALTH-2027-01-01.md)) |
   | Still missing | E, F, note ownership | E, F |

4. **Fix the note ownership hole.** [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1589-L1606) lets a logged-in user who has a note's id edit or delete someone else's note. It is open on `master` and `f4pwjn`, and the small patch does not close it.
5. **Pause this daily routine until a fix is merged.** It keeps finding the same faults.

**Needs deeper investigation:** which version production runs (not checked today; earlier runs found lot-systems.com blocked from this environment), timing on a real phone, and real server response times. `quantum-engine-widgets-RgFfC` was not tested today.
