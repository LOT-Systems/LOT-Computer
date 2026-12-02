# Button Lag & Rendering — Investigation 2026-12-02

Automated investigation run (scheduled routine). No code changed; findings and next steps only.

## TL;DR

The July perf passes (PRs #85, #88, #94, #95) fixed the intentionEngine and System-tab paths, and nothing merged since then has brought those back. The largest lag source that remains is **badge and easter-egg checking that runs synchronously in click and save handlers**. Its cost grows with every Badge Codex release. Codex v32 (+93) and v33 (+31) have shipped since the last perf pass, so the system now has 843 badges and 272 word-turn regexes.

| # | Suspect | Where | Severity |
|---|---------|-------|----------|
| 1 | `detectWordTurns()` calls `hasBadge()` once for each of the 272 word turns. Each call re-reads and re-splits `localStorage.earned_badges` (843 ids). It runs **synchronously inside the Memory answer button's click handler** | `src/client/components/MemoryWidget.tsx:131-135` → `src/client/utils/easter-eggs.ts:1493-1507` → `src/client/utils/badges.ts:7177-7208` | **High** (measured) |
| 2 | Same O(word-turns × badges) scan in `runJournalEasterEggs()` on **every debounced journal save** while the user types | `src/client/components/Logs.tsx:3831` → `src/client/utils/easter-eggs.ts:1891` | **High** for typing jank |
| 3 | The Logs list renders every past entry through an inline chain of about 151 `log.event === …` branches, with no memoized per-entry component. Any Logs state change (e.g. `isMouseActive` flipping after 2 s of mouse idle) re-renders the whole list | `src/client/components/Logs.tsx:54, 214-3650` | Medium |
| 4 | `recordSignal()` calls `intentionEngine.set()` synchronously (a filter over ≤1000 signals), which notifies 7 `useStore(intentionEngine)` subscribers in the same tick | `src/client/stores/intentionEngine.ts:199-253` | Low–Medium (mitigated where callers wrap it in `setTimeout`, not everywhere) |
| 5 | `getCircadianPhase()` is called unmemoized during render (added in v111) | `System.tsx` Biofield table, `QuantumEngineWidgets.tsx` cohort view | Low (cheap, noted for hygiene) |

CSS and button primitives were checked and are **not** a cause. `Button.tsx` subscribes to a single store per variant. `.grid-fill-hover` animates `opacity` only, which the compositor handles. The single `transition-all` is on the light-theme primary button and is harmless.

## Evidence

### Measured: badge-check cost (headless Chromium, 4× CPU throttle ≈ mid-range phone)

Synthetic `earned_badges` with 843 ids:

| Work | Time per call |
|------|---------------|
| 272 × `hasBadge()` (word-turn loop only, regex time excluded) | **~38 ms** |
| 425 × `hasBadge()` (word turns + the other `hasBadge` sites in easter-eggs.ts) | **~52 ms** |
| `JSON.stringify` of 1000 signals (persist path, for comparison) | ~0.9 ms |

The Memory click handler calls `setClickedButtonIndex()` and then runs `runMemoryAnswerEasterEggs()` before it returns. React cannot paint the pressed or cascade-fade state until the handler finishes, so the user sees the button respond late. The cost grows as **(word turns) × (earned badges)**, so each Codex release makes it worse. Codex v32 alone added 93 badges and about a dozen word turns (commit `91e3648`).

### History (context)

- `863b333`, `b219cc3` (2026-07-18): widget lag, logs query cap, quantum writes moved out of `useMemo`
- `ee88f4c` / PR #85, `6e5007a` / PR #88 (2026-07-19): System background work paused off-tab
- `b46f1ac` (2026-07-25): System tab unmounts when inactive
- `be3e8fa` / PR #94 (2026-07-28): MemoryWidget render-phase `analyzeIntentions()` write; SystemProgressWidget click deferral
- `9364aba` / PR #95 (2026-07-28): SignalStreamWidget / UserMetricsWidget memoization
- `bd9ef2a` (2026-07-04): Planner buttons frozen (AudioContext reuse)

Since #95, the client changes were the QIE v110–v113 pattern additions, the astrology re-tick (15-min interval, paused off-tab, records a signal once a day), the v32/v33 badge codices, and about 369 new lines of Logs handlers. None of them brings back the issues fixed in July. They do enlarge suspects #1–#3.

### Gaps found

- Commit `be3e8fa` cites `docs/diagnostics/BUTTON-LAG-RENDERING-DIAGNOSTIC.md`, but that file was **never committed** (it is in no branch's history).
- The repo has no GitHub issues and no in-repo performance metrics, RUM/INP telemetry or profiling traces. The only evidence is commit messages and ad-hoc headless-Chromium runs.
- Open PR #93 (calendar toast) adds a polling interval. It correctly skips work when `document.hidden` is set or another route is active, so it is not a concern.

## Recommended fixes (in priority order)

1. **Cache earned badges in memory.** Parse `earned_badges` once into a module-level `Set`, update it in `saveEarnedBadges`/`awardBadge`/`hydrateBadgesFromServer`, and re-read it on the `storage` event for multi-tab use. `hasBadge` becomes O(1), which cuts about 38–52 ms to well under 1 ms. This is a one-file change in `badges.ts`.
2. **Move easter-egg checks off the click path.** In `MemoryWidget.onAnswer`, run `runMemoryAnswerEasterEggs` inside the existing `setTimeout(…, 0)` block, or in `requestIdleCallback`. Do the same for `runJournalEasterEggs` in `NoteEditor`.
3. **Pre-filter word turns.** Skip turns whose badge is already earned before testing the regex. Better still, combine them into one alternation regex and map matches back to badges.
4. **Logs list:** extract the per-entry event chain into a `React.memo`'d `LogEntry({ log, dateFormat })`, keyed by id. A lookup table from event to renderer would also replace the linear 151-branch scan. `isMouseActive` should only reach `NoteEditor`.
5. Wrap the remaining synchronous `recordSignal` callers that run in click handlers the same way MemoryWidget already does. A simpler alternative is to defer the `intentionEngine.set` inside `recordSignal` itself.

## Areas that need deeper investigation

- **Real-device INP numbers:** add a lightweight `PerformanceObserver({ type: 'event' })` that logs interactions over 100 ms, with the target selector, into the existing log/telemetry path. Without it, which buttons users mean by "lag" is unconfirmed.
- **React Profiler pass** on the Logs tab with a long history (500+ entries), measuring commit time when the mouse goes idle or wakes.
- Audit the other `hasBadge`/`awardBadge` call sites (153 in easter-eggs.ts). Time-based checks (`checkNightOwl`, etc.) may run on intervals or mount.
- Re-create or recover the missing `BUTTON-LAG-RENDERING-DIAGNOSTIC.md` so the July doctrine is on record.
- Add a size/perf budget to the Benchmark green gate, e.g. fail if `hasBadge` × word-turn cost exceeds N ms in the headless harness. Each Codex expansion then gets caught automatically.
