# SESSION REPORT — USERSHIP 12-MONTH EVOLUTION
## Date: 2026-11-28 · Branch: claude/elegant-mendel-c4gnai
### Session Type: Product design · Usership Year One → LOT® AI

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  Usership 12-Month Evolution · Memory Compression Delivery       ║
║  November 28, 2026 · Scheduled run                               ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

## 1. TASK

Outline the month-to-month evolution of the paid Usership UI, from the
barebone first day to LOT® AI at month 12, using `/u/machiavelli` as the
evolved reference. Focus: tangible monthly delivery of the compressed
Memory story, driven by journal entries, Log thoughts, morning check-ins
and self-care clicks. Widgets, affirmations, badges.

## 2. FRAMEWORK COMPLIANCE

| Step | Status |
|---|---|
| 1 · Scan repository | Done. HEAD `9f2b88c`, `src/` client/server/shared scanned for Usership, Memory Story, monthly summary, profile, demo account. |
| 2 · Read the .MDs | 381 `.md` files indexed. Read in full: README, docs/README, INTERFACE_EVOLUTION, LOT-AI-PRODUCT-BRIEF, MEMORY-ENGINE-COMPRESSION-ARCHITECTURE, LOT-STYLE-GUIDE (core), LOT-DOCTRINE (core), SR-20261117 Codex v33. Badge codices, wiki, assembly and benchmark logs indexed and grepped for Usership / month / story terms, not read line by line. |
| 3 · Push with detailed .MD | `docs/corporate/LOT-USERSHIP-12-MONTH-EVOLUTION.md` + this report. |
| 4 · 12-month Memory tangibility | Section 4 of the spec: 6-layer compression stack (Raw → Story → Week → Chapter → Volume → Book). |

## 3. DELIVERABLE SUMMARY

- **Two clocks:** tenure unlocks the month (guaranteed for paying operators);
  the four signals set its density (Trace · Steady · Dense · Luminous).
- **Twelve chapters in four volumes:** Signal · Portrait · Ritual · Voice.
  M1 Signal, M2 Pattern, M3 Rhythm, M4 Archetype, M5 Values, M6 Mirror,
  M7 Cohort, M8 Strength, M9 Ritual, M10 Voice (Operator RFI), M11 Threshold,
  M12 LOT® AI (Book of Year One + epigraph).
- **Widgets:** Usership Pulse (3-state label cycle), Months Unlocked `N / 12`,
  Last Month chapter insight, Self-care guide clause.
- **Profile unlock map:** every `/u/machiavelli` block assigned an unlock month.
- **Usership Seal family:** 12 monthly + 4 volume + 1 book seal, density
  modifiers, 4 secret seals.
- **Visual curve:** evolution CSS vars pinned to a monthly floor.

## 4. GAPS FOUND (NOT FIXED THIS SESSION)

1. `MonthlyPulseWidget` and `boardTenureMonths` count from `joinedAt`, not from Usership start.
2. Pulse dismissal stored in `localStorage` only — not device-portable, invisible to server.
3. `metadata.lastMemoryStory` is overwritten, so there is no chapter history and no threads between months.
4. Monthly email fires on the calendar 1st, not on each operator's anniversary.

## 5. BUILD

Docs-only session. No source files changed, so no build or typecheck was run.

## 6. NEXT

P1 (Usership clock + gap fixes) → P3 (Pulse + Months Unlocked widgets) → P2 (chapter compressor).
