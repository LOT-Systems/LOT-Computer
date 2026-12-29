# Button lag and rendering: investigation, 2026-12-29

**Tested:** `master` @ `9f2b88c`, `master` plus the small patch, and [`claude/charming-albattani-70i3ws`](https://github.com/LOT-Systems/LOT-Computer/tree/claude/charming-albattani-70i3ws) @ `8274c73f5` (pushed today).
Production could not be checked from here. No application code was changed; this commit adds this report and a copy of the patch.

## Summary

1. **`master` is still broken, not just slow.** For Usership users the app crashes, or the tab buttons change the URL but not the screen. `master` has not changed since 2026-11-17.
2. **New today: one branch now holds the fixes.** `70i3ws` joins the two competing fix branches (`odjwif` and `bbzgom`), merges into `master` without conflicts, and passed the tab tests below.
3. **Recommended: review and merge `70i3ws`**, then add the one-file speed fix it lacks (cause F). It is a large change: 70 files, including server code and one database migration. I tested its tab buttons and server types, and did not review every file.
4. **It also closes a security hole.** On `master`, [`PUT /logs/:id`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/routes/api.ts#L1589) does not check who owns a note, so a logged-in user who has a note's id can edit or delete it. `70i3ws` adds the check (confirmed by reading the code).

## Test results

Production client builds, headless Chromium, 390 px wide, synthetic Usership user, 500 logs, mocked API (most endpoints return 404). Each run loads System, scrolls it, then clicks Log, Settings, System.

| Build | 1000 stored signals | No stored signals | Type errors, client / server |
|---|---|---|---|
| `master` | **App crash:** "dayMs is not defined" | **Tabs dead**; 3 widget groups fail | 104 / not run |
| `master` + small patch | Tabs work, nothing fails | Tabs work, nothing fails | not run |
| `70i3ws` | Tabs work, nothing fails | Tabs work, nothing fails | 87 / 0 |
| `70i3ws` + cause F fix | Tabs work, nothing fails | Tabs work, nothing fails | not run |

### Time to open a tab

Median of 7 clicks per run, click to next frame, 4x CPU slowdown, 1000 signals, two runs per build.

| Build | Open System | Open Log |
|---|---|---|
| `70i3ws` | 420, 422 ms | 228, 233 ms |
| `70i3ws` + cause F fix | 236, 231 ms | 199, 236 ms |
| `master` + small patch | 258, 249 ms | 245, 231 ms |

`master` has no figures because its tabs do not work. Compare builds within this table only; two builds ran at a time, and the figures do not predict real phones.

## Causes

A to F were reproduced or measured in this series of runs. H is from reading the code.

| # | Cause | Location on `master` | Effect | Small patch | `70i3ws` |
|---|---|---|---|---|---|
| A | `dayMs` is not defined in `analyzeIntentions()` | [`intentionEngine.ts:3332`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/stores/intentionEngine.ts#L3332), from [`1846b80`](https://github.com/LOT-Systems/LOT-Computer/commit/1846b80) | App crash | Fixed | Fixed |
| B | Endless update loop: `data: logs = []` creates a new array on each render, which triggers another store write | [`usePunctuationContext.ts:31`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/usePunctuationContext.ts#L31) | Dead tabs; Community group fails | Fixed | Fixed |
| C | `classifyPhysiologicalCohort()` is called without its arguments | [`UserMetricsWidget.tsx:98`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/UserMetricsWidget.tsx#L98) | Dashboard group fails | Fixed | Fixed |
| D | Hooks run after an early return | [`SignalStreamWidget.tsx:39`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SignalStreamWidget.tsx#L39), [`QuantumStateWidget.tsx:45`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/QuantumStateWidget.tsx#L45) | Biofield Engine group fails for new users | Fixed | Fixed |
| E | An error reply from the server is stored as deployment data | [`SystemProgressWidget.tsx:1646`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/SystemProgressWidget.tsx#L1646) | Dashboard group fails when that request fails | Fixed | Fixed |
| F | Every widget using `useLogContext()` re-reads all logs each time System opens | [`useLogContext.ts:23`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/hooks/useLogContext.ts#L23) | Slow opening of System | Fixed | **No** |
| G | On Log, the nav is disabled while the mouse is idle | [`Logs.tsx:147`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/components/Logs.tsx#L147-L166) | Deliberate, but a click can be ignored | No | Not checked |
| H | The limit of 100 requests per minute counts script files too, and the server does not trust proxy headers, so behind a proxy all visitors would share one limit | [`src/server/index.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/server/index.ts#L59) | Suspected: widgets fail or stall when requests are refused | No | Partly: script files exempt; sharing ends only when `TRUST_PROXY_HOPS` is set |

**Why builds stay green:** the client build uses esbuild, which does not check types. `tsc` reports A and C directly.

CSS is an unlikely cause: the button hover effect only fades opacity. It was not profiled.

## Issues, PRs and metrics

- **Issues:** none exist, so there are no user reports on GitHub.
- **Open PRs:** [#93](https://github.com/LOT-Systems/LOT-Computer/pull/93) (calendar) and [#97](https://github.com/LOT-Systems/LOT-Computer/pull/97) (wiki and badges). Neither is about lag, and `70i3ws` has no PR yet.
- **Earlier lag fixes, merged:** [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85), [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88), [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94), [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95).
- **Metrics:** [`perf.ts`](https://github.com/LOT-Systems/LOT-Computer/blob/9f2b88c/src/client/utils/perf.ts) records slow clicks only in the user's own browser. Nothing is collected centrally.
- **Weekly rebuild:** it has failed every week since 2026-09-20. In the [latest run](https://github.com/LOT-Systems/LOT-Computer/actions/runs/52196609629) DigitalOcean rejected the token stored in GitHub. Whether normal deploys from `master` still work was not checked.

## Next steps

1. **Open a PR from `claude/charming-albattani-70i3ws` to `master`, review it and merge.**
2. **Add the cause F fix** on top, from the repository root, with this branch's copy of the patch:
   `git apply --include='*useLogContext.ts' docs/diagnostics/button-lag-small-fix.patch`
3. **Set `TRUST_PROXY_HOPS`** in production to the exact number of proxies in front of the server. Too high a number lets clients dodge the limit.
4. After the deploy, sign in as a Usership user and click Log, Settings, System.
5. Replace the DigitalOcean token in the GitHub secrets.
6. Pause this daily routine until a fix is merged. It keeps finding the same faults.

**If 70 files is too much to review now,** apply the whole [small patch](./button-lag-small-fix.patch) to `master` instead (`git apply docs/diagnostics/button-lag-small-fix.patch`, 8 client files). It fixes A to F but not the note ownership hole, and `70i3ws` would then conflict with it in 4 files.

`claude/quantum-engine-widgets-RgFfC` is a separate active branch, 183 commits ahead of `master`. It conflicts with `70i3ws` in at least one file, so merge one and update the other.

**Needs deeper investigation:** which version production runs, timing on a real phone, real server response times, and how often requests are refused by the limit.
