# Button Lag & Rendering — Diagnostic · 2026-11-30

Scheduled investigation. Static code review only: `node_modules` is not installed in this
container, so I did not run a profiler or a headless-Chromium repro this time. Every finding
below cites code. None of them is backed by a measurement from this run.

## TL;DR

The perf passes in July (#85, #88, #94, #95) fixed most of the button-lag paths. One
**render-phase store write is still in `System.tsx`**, and it undoes the fix in the
`useEffect` just above it. The Logs tab also has a growing **O(logs × 151 branches)** render
cost. Two smaller **rendering bugs** are in the Session-logs panel.

| # | Severity | Area | Finding |
|---|----------|------|---------|
| 1 | **High** | `System.tsx:377` | `useMemo(() => getOptimalWidget(), [logs])` runs `analyzeIntentions()` during render, which writes the store |
| 2 | Medium | `PatternRecognitionWidget.tsx:78` | Same render-phase call. It is memoized, so it is narrower, but it can still write during render |
| 3 | Medium | `Logs.tsx:222–3660` | Each past log goes through an inline if/else chain of about 151 `log.event ===` checks. `LogContainer` is not memoized, so every Logs re-render repeats this for every log |
| 4 | Low (visible bug) | `SystemProgressWidget.tsx:1874` | Three `SESSION_REPORTS` entries (v112, v113, wiki-v87) use `version`/`title` and have no `session` field, so their headings render blank |
| 5 | Low (React warning) | `SystemProgressWidget.tsx:1872` | `key={report.date}` while 21 dates repeat, which gives duplicate React keys and risks reconciliation glitches |

There are no open GitHub issues. No user reports or profiling data exist beyond the
commit history below.

---

## 1. Render-phase atom write still in `System.tsx` (most likely cause)

```tsx
// src/client/components/System.tsx:263-270  — correct (after paint)
React.useEffect(() => {
  analyzeIntentions()
  recomputeAssembly()
  setQuantumState(getUserState())
}, [logs])

// src/client/components/System.tsx:377 — still render-phase
const optimalWidget = React.useMemo(() => getOptimalWidget(), [logs])
```

`getOptimalWidget()` (`stores/intentionEngine.ts:3666`) calls `analyzeIntentions()`. Once its
5-minute cooldown has expired, that function runs the full 151-pattern scan
(`intentionEngine.ts:258–3440`) and then calls `intentionEngine.set(...)` (`:3443`).

React runs `useMemo` **during render**, before effects. When `logs` changes (every log save,
every like, etc.) after the cooldown:

1. The 151-pattern scan runs synchronously inside System's render.
2. The atom write during render queues re-renders for every `intentionEngine` subscriber
   (SignalStream, UserMetrics, PatternRecognition, QuantumEngineWidgets, and others).
3. The effect at :268 then finds the cooldown fresh and does nothing. **The fix from
   `b219cc3` / `6e5007a` is bypassed.**

This is the same doctrine violation fixed in MemoryWidget in `be3e8fa` (#94). This call site
was missed. Users see a long task right after clicking a button that creates a log (Memory
answer, mood check-in, planner, and so on). That is the "click, beat, then it happens"
symptom.

**Fix:** compute `optimalWidget` in the existing `useEffect` and keep it in `useState`. The
alternative is to derive it with a pure helper over `intentionEngine.get().recognizedPatterns`
(sort by confidence × timing weight, which is what `getOptimalWidget` does after analysis),
with no call to `analyzeIntentions()`.

## 2. `PatternRecognitionWidget.tsx:78`

```tsx
const optimal = React.useMemo(() => getOptimalWidget(), [patterns])
```

The comment on this line says it fixes the per-render write. It does reduce how often the call
runs, but `getOptimalWidget()` can still write the store during render on a cooldown miss,
for example on first mount or when `patterns` changes after 5 minutes or more. **Fix:** use
the same pure "rank existing patterns" helper as in #1.

> Recommended: add `rankPatterns(patterns)` to `intentionEngine.ts` as a pure, read-only
> function, and turn `getOptimalWidget()` into `rankPatterns(analyzeIntentions())`. Components
> then call only `rankPatterns`. This closes the whole class of bug.

## 3. Logs render cost grows with every QIE version

- `src/client/components/Logs.tsx` is 4,506 lines. About 3,400 of them (`:222–3660`) are one
  inline `pastLogIds.map(...)` with **151 `log.event ===` branches**. Each QIE version appends
  more: v110–v113 added roughly 370 lines in `git diff 9364aba HEAD`.
- Logs re-render on:
  - `isMouseActive` toggles (`useMouseInactivity(2000, …)` at `:168`, which flips every
    move/idle cycle on the Logs route)
  - every `logById` update (autosave)
- `LogContainer` (`:4438`) is a plain `React.FC`, not `React.memo`. Each re-render runs the
  linear branch walk for every past log and rebuilds every entry's subtree.

**Fix options, cheapest first:**
- Move the per-log body into `const PastLog = React.memo(({ log, dateFormat }) => …)` so an
  unchanged log skips work.
- Replace the if/else chain with a `Record<event, renderer>` lookup map: O(1) dispatch, and
  easier for the assembly sessions to extend.
- Stop passing `isMouseActive` through state that re-renders the whole list. Only
  `NoteEditor` needs it.

## 4. Blank headings in the Session-logs panel (rendering bug)

`SESSION_REPORTS` is typed `{ date; session; assembled }[]` (`SystemProgressWidget.tsx:60`).
The entries for **v112 (2026-08-03), v113 (2026-08-04) and wiki-v87 (2026-08-05)** use
`version` and `title` and have no `session`. `{report.session}` at `:1874` renders empty.
TypeScript would flag this, but the client is built with esbuild and no typecheck, so the
error shipped silently.

**Fix:** rename `title` to `session` in those three entries, and/or add `tsc --noEmit` for
`src/client` to the green-build gate.

## 5. Duplicate React keys

`SESSION_REPORTS.map(report => <div key={report.date}>)`. 21 dates repeat, for example
2026-07-27 and 2026-07-26. **Fix:** `key={`${report.date}-${i}`}` or a unique version id.

---

## Ruled out / healthy

- **`ui/Button.tsx`** is lean. Each variant subscribes to only one store, or none.
  `grid-fill-hover` is an opacity toggle on a `::before` with no layout or paint-heavy
  animation. No `backdrop-blur`. Only 2 `transition-all` uses, both trivial.
- **`recordSignal`** defers persistence and analysis (`schedulePersist`, `deferHeavy`).
- **`handleGenerateReport`** is already deferred (#94).
- **`checkAndAwardBadges`** is async (fetch) and runs once on mount.
- **System astrology tick** (#92) is 15 min, paused while the tab is hidden, and its signal
  is written in an effect.
- **`getCircadianPhase()`** in render is O(1).

## History (context)

| Commit / PR | Fix |
|---|---|
| `863b333` | cap logs query, back off stats polling |
| `b219cc3` | move quantum state writes out of useMemo (System) |
| `ee88f4c` · [#85](https://github.com/LOT-Systems/LOT-Computer/pull/85) | pause System background work off-tab |
| `6e5007a` · [#88](https://github.com/LOT-Systems/LOT-Computer/pull/88) | stop render-phase atom write + off-tab churn |
| `b46f1ac` | unmount System tab when inactive |
| `be3e8fa` · [#94](https://github.com/LOT-Systems/LOT-Computer/pull/94) | MemoryWidget render-phase write; defer report click |
| `9364aba` · [#95](https://github.com/LOT-Systems/LOT-Computer/pull/95) | memoize SignalStream / UserMetrics |

Since #95, the only client changes have come from feature and assembly sessions (v110–v113,
Badge v31–v33). None of them were perf-reviewed. The earlier diagnostic,
`docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, is cited by `be3e8fa` but was never
committed.

## Next steps

1. **Fix #1** (one-line move into the existing effect). It is the most likely live
   button-lag cause.
2. Add pure `rankPatterns()` and use it in #1 and #2.
3. Fix #4 and #5 (data and key fixes, trivial).
4. Measure: re-run the 1,000-signal / 500-log headless-Chromium harness from #95 and record
   long tasks for (a) Memory answer click, (b) Logs tab idle mouse toggle, (c) typing in the
   primary log.
5. Refactor the Logs renderer (#3) if step 4 shows more than 50 ms per render on the Logs tab.
6. Add `tsc --noEmit` for client code to the green-build gate, so shape drift like #4 fails CI.
7. Add a lint rule or grep check in the benchmark: no `analyzeIntentions` / `getOptimalWidget`
   / `shouldShowWidget` inside `useMemo` or the render body.
