# Button lag and rendering: investigation, 2026-12-22

Scope: `master` @ `9f2b88c`. Method: production client build in headless Chromium with synthetic users and a mocked API. Production itself could not be reached from this environment, so its state is unverified.

## 1. Bottom line

Paid users hit two separate bugs on master. Both must be fixed.

| # | Bug | What the user sees | Who |
|---|---|---|---|
| A | `dayMs` is undefined in `analyzeIntentions()` | System tab replaced by "Something went wrong. dayMs is not defined" | Any user with at least 1 stored signal |
| B | **New:** an update loop in `usePunctuationContext` jams the shared store queue | **Tab buttons stop working.** The URL changes, the screen does not. Only a reload clears it | Usership users with no stored signals; everyone on Usership once A alone is fixed |

**Fix available:** branch [`claude/charming-albattani-k2mx4n`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-k2mx4n) fixes both and merges into master without conflicts. In this test all tabs worked and no widget failed.

**Do not ship the one-line `dayMs` fix alone.** Earlier reports from this routine recommended that. It removes the crash and exposes the dead buttons.

## 2. Test results

Each run loads System, then clicks Log, Settings, System.

| Build | User | System tab loads | Tabs switch | Failed widget groups |
|---|---|---|---|---|
| master | Usership, 1 or 1000 signals | **No, crashes** | n/a | whole tab |
| master | Usership, 0 signals (3 runs) | Yes | **No** | Community, Biofield Engine, Dashboard |
| master | free, 0 signals | Yes | Yes | none |
| master + `dayMs` fix | Usership, 1000 signals | Yes | **No** | Community, Dashboard |
| master + `dayMs` fix | free, 1000 signals | Yes | Yes | none |
| master + `dayMs` + punctuation fix | Usership, 1000 signals | Yes | Yes | Dashboard |
| `quantum-engine-widgets-RgFfC` | Usership, 0 or 1000 signals | Yes | **No** | Community, Dashboard (plus Biofield Engine at 0) |
| **`charming-albattani-k2mx4n`** | Usership and free, 1000 signals | Yes | **Yes** | **none** |

The third-to-last row isolates the cause: adding only the punctuation fix brings the buttons back.

## 3. Causes

### A. `dayMs` ReferenceError
[`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), added in [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) (2026-08-03). [`System.tsx:377`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/System.tsx#L377) calls it during render, so the error takes down the tab.

It also stops the 5-minute analysis cooldown from starting. That was previously reported as the lag cause, but on System the crash comes first, so the cooldown can only matter on other tabs.

### B. Update loop jams every store
1. [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) uses `const { data: logs = [] }`. While logs load, every render makes a new `[]`, so the effect runs again.
2. With no logs, `updatePunctuationFromLogs()` always writes a new object to the store. That re-renders, which makes another `[]`, until React stops it with error #185 (maximum update depth).
3. React throws inside a nanostores listener. nanostores 0.9.5 keeps one `listenerQueue` for **all** stores and only empties it at the end of a successful run (`nanostores/atom/index.js`). After the throw it is never emptied, so later updates to any plain store, including the router, are not delivered.

The hook is used by `CohortConnectWidget` and `MicroImageWidget`. The widget error boundary hides the crash as a small "Failed to load", which is why this was missed.

Step 3 also means that **any** widget that throws from a store update can freeze the whole app.

### C. Remaining lag after the fix
Measured at 4x CPU slowdown, 390 px wide, 500 logs, 1000 signals. Median of 9, time from click to next paint:

| Action | master + A + B | `k2mx4n` |
|---|---|---|
| Switch to System | 1056 ms | 771 to 813 ms |
| Switch to Log | 305 ms | 360 to 482 ms |
| Mirror button | 118 ms | 103 to 105 ms |

Runs vary by several hundred ms, so treat the two columns as similar. Main costs in the profile:
- `scrollTo` in `TabPanels` (`app.tsx`) forces a full layout: about 1.0 to 1.9 s over 4 round trips.
- Date parsing: [`useLogContext`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts) re-parses all logs in each of the 15 components that call it, every time System opens.

No CSS animation cost was found on the button paths.

Breathe re-rendered the whole tab 10 times a second. `k2mx4n` cuts its script time from 206 to 22 ms per second.

## 4. Issues and PRs

- No GitHub issues exist. Open PRs are [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges); neither is a lag fix.
- Earlier lag fixes, all merged: [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- The `dayMs` fix has been written on many branches since 2026-11-22 and never merged. `master` has not changed since 2026-11-17.
- `perf.ts` only logs slow interactions to the browser console. No field data is collected.

## 5. Next steps

1. Review and merge `claude/charming-albattani-k2mx4n`. It is broad (36 files, including server changes), so read its report, `docs/diagnostics/WIDGET-HEALTH-2026-12-22.md`, first. If a smaller change is preferred, take these three together: the `dayMs` line, `usePunctuationContext.ts` and `punctuationContext.ts`. The Dashboard group stays broken with that option.
2. After deploy, sign in as a Usership user and click Log, Settings, System.
3. `quantum-engine-widgets-RgFfC` still has bug B. Bring the fix over before merging it. It conflicts with `k2mx4n` in one place, the `dayMs` line; either side is correct.
4. Fail the build on undefined names (`tsc` error TS2304) in client code. The client build has no type check, and on master this rule flags exactly one client line: bug A. All 104 existing client type errors do not need fixing first.
5. Then reduce tab-switch time: compute `useLogContext` once and share it, and skip `scrollTo` when already at the top.
6. Still to check: whether production runs this commit, and timing on a real phone.
