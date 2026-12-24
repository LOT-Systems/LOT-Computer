# Button lag and rendering: investigation, 2026-12-24

**Tested:** `master` @ `9f2b88c`, `claude/quantum-engine-widgets-RgFfC` @ `0025f27`, `claude/charming-albattani-k2mx4n` @ `d48a2ed`.
This file is the only change. Production could not be checked from here.

## Summary

1. **On `master`, paid users get either a crashed app or dead tab buttons.** Both bugs are reproduced, and `master` has not changed since 2026-11-17.
2. **A working fix exists but is not merged:** [`charming-albattani-k2mx4n`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-k2mx4n). It merges into `master` without conflicts, its server build passes, and all tabs worked in this test.
3. **New: the active branch `quantum-engine-widgets-RgFfC` cannot replace it.** Its tab buttons are still dead, and its server build fails with 39 type errors. `yarn build` stops on those, so a deploy of that branch should fail too.

## Test results

Production client builds in headless Chromium, 390 px wide, with a synthetic Usership user, 500 logs and a mocked API. Each run loads System, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals | Server build |
|---|---|---|---|
| `master` | **App replaced by "Something went wrong"** | **Tabs dead**; 3 widget groups fail | passes |
| `quantum-engine-widgets` | **Tabs dead**; 2 groups fail | **Tabs dead**; 3 groups fail | **fails, 39 errors** |
| `quantum-engine-widgets` + the two punctuation files from `k2mx4n` | Tabs work; Dashboard fails | Tabs work; Dashboard and Biofield Engine fail | not run; server code unchanged |
| **`k2mx4n`** | **Tabs work, nothing fails** | **Tabs work, nothing fails** | passes |
| `quantum-engine-widgets` merged with `k2mx4n` | Tabs work, nothing fails | Tabs work, nothing fails | fails, same 39 errors (type check) |

"Tabs dead" means the URL changes but the screen stays on System.

### Speed once the tabs work

Click to next frame at 4x CPU slowdown, 1000 signals. Median of 5 clicks, one run per build.

| Build | Open System | Open Log, first time | Open Log, median |
|---|---|---|---|
| `quantum-engine-widgets` + punctuation files | 555 ms | 498 ms | 103 ms |
| `k2mx4n` | 311 ms | 481 ms | 101 ms |
| Both branches merged | 319 ms | 490 ms | 100 ms |

`master` has no figures because its tabs do not work.

## Causes

| # | Cause | Location | Effect |
|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash |
| B | Endless update loop: `data: logs = []` makes a new array on each render, and the effect then writes the store every time | [`usePunctuationContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts), [`punctuationContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/punctuationContext.ts) | Dead tabs. React throws inside a nanostores listener, the shared queue is never cleared, and later store updates (including the router) are not delivered |
| C | `classifyPhysiologicalCohort()` is called without its 3 arguments | [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx), [`QuantumStateWidget.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx) | Biofield Engine group fails for new users |
| E | System is rebuilt on every visit ([`b46f1ac`](https://github.com/LOT-Systems/LOT-Computer/commit/b46f1ac)), and 16 files each reference `useLogContext()` | [`app.tsx`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/entries/app.tsx), [`useLogContext.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts) | Suspected main cause of the remaining delay opening System |
| F | On Log, the nav is switched off while the mouse is idle | [`Logs.tsx:150-166`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L150-L166) | Deliberate, but a click can be ignored |

**Fixing A alone is not enough:** `quantum-engine-widgets` already has that fix, and its tabs are dead because of B.
CSS animation was not profiled today; the 12-22 and 12-23 reports found no significant cost.

### Server build errors on `quantum-engine-widgets`

All 39 are in `src/server/scheduled-jobs.ts`: 36 undefined names (`fastify`, `Op`, `results`) and 3 wrong types.
The first is line 1748, `results.push(...)`, added in [`f6f1812`](https://github.com/LOT-Systems/LOT-Computer/commit/f6f1812) on 2026-10-30. The affected jobs would also throw if they ran. `master` does not have these errors.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports there.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar, has conflicts) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither fixes lag.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** `src/client/utils/perf.ts` records slow clicks only in the user's own browser. Nothing is collected centrally.
- **Weekly rebuild:** the last 10 runs failed. The 12-23 report traced the [latest](https://github.com/LOT-Systems/LOT-Computer/actions/runs/50699473785) to a rejected DigitalOcean token.

## Next steps

1. **Merge `charming-albattani-k2mx4n` into `master`.** It changes 36 files, including server code, so read [its report](https://github.com/LOT-Systems/LOT-Computer/blob/claude/charming-albattani-k2mx4n/docs/diagnostics/WIDGET-HEALTH-2026-12-22.md) first.
2. After the deploy, sign in as a Usership user and click Log, Settings, System.
3. Before merging `quantum-engine-widgets`, fix its 39 server errors and merge `k2mx4n` into it. There is one conflict, the `dayMs` line; either side works.
4. Make the client build fail on undefined names (TS2304) and wrong argument counts (TS2554). On `master` those two rules flag only A and C.
5. Then compute `useLogContext` once and share it, and measure again.
6. Pause or change this daily routine until the fix is merged. It has reported the `dayMs` crash repeatedly since late November.

**Still unknown:** what production is running, timing on a real phone, and real server response times.
