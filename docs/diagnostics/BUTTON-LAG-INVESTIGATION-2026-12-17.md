# Button Lag & Rendering — Investigation · 2026-12-17

This was a scheduled investigation run. It was a static review of `master` @ `9f2b88c`. No browser profile was taken, and `node_modules` is absent in the run container, so `tsc` was not run.

Repo: https://github.com/LOT-Systems/LOT-Computer

---

## 1. Summary

`master` has **not changed since the 2026-12-16 run** (last commit 9f2b88c, 2026-11-17). Every lag cause found in the last week is **still live on master**. The fixes for them are spread across **unmerged `claude/*` branches** and no PR is open for any of them. This run also confirms the **top cause** in source: `analyzeIntentions()` throws before it records its cooldown, so the "5-min cooldown" never engages.

| # | Severity | Finding | Where (master) | Fix exists on |
|---|----------|---------|----------------|---------------|
| 0 | **Critical** | `dayMs` is undefined inside `analyzeIntentions()`, so the function throws `ReferenceError` at P147. That happens *before* `lastAnalysis: now` is written, so the cooldown never starts. Every call (System mount ×2, `logs` change, Generate Report, `getOptimalWidget`, every 5th signal, the 30-min QOS tick) runs the full ~146-pattern scan over up to 1000 signals and then throws. | `src/client/stores/intentionEngine.ts:3332` (only other `dayMs` decls are in other functions: 3543, 4620); cooldown write at `:3448` | `claude/brave-rubin-ern64k` (4d5176a / fe53496) |
| 1 | **High** | Dashboard crash: `classifyPhysiologicalCohort()` is called with **no args**, so `signals.filter` throws a TypeError and the whole Dashboard widget group is hidden behind its error boundary. | `src/client/components/UserMetricsWidget.tsx:98` → `intentionEngine.ts:4520-4527` | `claude/charming-albattani-5mu42z` (ea9ad98), `claude/charming-albattani-ddb78c` (1846e83) |
| 2 | **High** | `QuantumRandomWidget` calls `recordSignal` inside a `setState` updater on a random 1–72 s timer, ×2 hooks. That is ~320 store writes/h, each re-rendering ~7 engine subscribers, and it fills the 1000-signal cap in about 3 h. | `src/client/components/QuantumRandomWidget.tsx:39-50` | `charming-albattani-5mu42z` (throttle to 1/10 min + pause when hidden). The call is **still inside the updater**, see §3 |
| 3 | **High** | Modulo triggers degenerate at the cap. Once the buffer holds 1000 signals, `length % 5` and `length % 10` are always 0, so every tap sorts 1000 items and schedules analysis and sync. Combined with #0, every one of those analyses runs in full. | `intentionEngine.ts:219-252` | `brave-rubin-ern64k` (counter-based triggers) |
| 4 | Medium | Synchronous `analyzeIntentions()` on System mount, from two places. With #0 these are never cache hits. | `SystemProgressWidget.tsx:1553-1556`, `intentionEngine.ts:5126` | `brave-rubin-ern64k` (`deferHeavy` + `document.hidden` gate) |
| 5 | Medium | `will-change: opacity` on `::before` of every `.grid-fill-hover` gives one compositor layer per button. | `src/client/index.css:120` | **None.** Still present on every branch checked |
| 6 | Low | Logs mouse-idle toggle re-renders the whole log list through React state. | `Logs.tsx` | `brave-rubin-ern64k` (data-attribute + CSS) |

**How #0, #2 and #3 interact:** ambient quantum ticks (#2) fill the buffer. At the cap (#3), every tracked button tap schedules an analysis. Because the analysis throws before setting its cooldown (#0), each of those runs is a full scan, a 1000-signal sort and a store write. All of that lands in idle callbacks right after the tap, which shows up as the "tap → beat → response" lag.

---

## 2. Corrections to the 2026-12-16 report

- **Perf telemetry exists.** `src/client/utils/perf.ts` (`initPerfObserver`, wired in `src/client/entries/app.tsx:32`) logs `event` entries over 200 ms and long animation frames over 50 ms to the console. It does not persist or report them anywhere, so user-side lag still leaves no trace.
- The 12-16 report missed finding #0 entirely. It treated the cooldown as working.

---

## 3. Branch / PR state

- Open PRs: #93 (calendar toast, not perf) and #97 (wiki/badges). **No open PR carries any lag fix.**
- No GitHub issues have been filed about lag.
- Unmerged fix branches (all diverged from master, none merged):
  - `claude/brave-rubin-ern64k`: fe53496, 4d5176a, 828953b. It fixes #0, #3, #4 and #6, defers 5 render-phase `recordSignal` writes (CohortConnect, EnergyCapacitor, GoalJourney, Interventions, MicroImage) and stops the 10 Hz `breathe` re-render. **It is the best base to land first: small, src-only, ~106/−42 lines.**
  - `claude/charming-albattani-5mu42z`: ea9ad98 (2026-12-17). It fixes #1, partly fixes #2, moves ChakraErgonomics `recordSignal` out of render, and fixes the hooks-order bugs in QuantumState and SignalStream.
  - `claude/charming-albattani-ddb78c`: 1846e83 + 488505a. It has an alternate #1 fix, a shared AudioContext and Memory "undefined".
  - `claude/brave-rubin-wwk2b2`: 61dd335. It ports the fixes onto a large QIE v157 branch (+26k lines), which makes it hard to review. Not recommended as the merge vehicle.
- Residual issue in ea9ad98: `recordSignal` still runs inside the `setRemaining` updater. The updater is now throttled, but it is still impure (it double-fires in StrictMode, and React may run it during render). Move the call to a `useEffect` keyed on `number`.

---

## 4. Next steps

1. **Merge `claude/brave-rubin-ern64k` → master** (fixes #0, #3, #4, #6). This is the single highest-impact action. Then cherry-pick `ea9ad98` from `charming-albattani-5mu42z` (fixes #1, #2).
2. **Remove `will-change: opacity`** at `index.css:120` (#5). One line, not yet fixed anywhere.
3. **Add a guard:** wrap `analyzeIntentions` pattern blocks so one bad pattern can't skip the `lastAnalysis` write (for example, set the cooldown at the top, or use `try/finally`). Add `tsc --noEmit` to CI, since both #0 and #1 are plain type errors that a typecheck would have caught.
4. **Verify:** seed 1000 signals, open System for 5 min, and count long tasks over 50 ms using the existing `perf.ts` observer, before and after step 1.
5. **Deeper investigation (not done):** profile the Logs tab on a real device (iOS PWA; `Logs.tsx` is ~4.5k lines, check virtualization), measure the cost of the analysis scan at 1000 signals, and review the #93 toast for new intervals before it merges.
