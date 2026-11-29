# SESSION REPORT — USERSHIP 12-MONTH ORBIT v1
## Date: 2026-11-29 · Branch: claude/elegant-mendel-yduuv8
### Session Type: Product Design — Usership month-to-month evolution (scheduled run)

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  USERSHIP · 12-MONTH ORBIT · DAY 1 → LOT® AI                    ║
║  November 29, 2026 · Authorized: S-2 // VADIK MARMELADOV        ║
╚══════════════════════════════════════════════════════════════════╝
```

## 1. TASK
Design the month-to-month evolution of the paid Usership tier, from a barebone
Day 1 interface to LOT® AI at Month 12, using `/u/machiavelli` as the
12-month evolved reference. Focus: tangible monthly delivery of the compressed
Memory story; journal entries, morning check-ins and self-care clicks as the
main evolution inputs; monthly affirmations, Usership widgets, badges.

## 2. FRAMEWORK COMPLIANCE
```
1) Scan repository         DONE   git state, src/ widgets, server routes, jobs
2) Read .MDs               DONE   381 .md files indexed; read in depth: docs/README,
                                  LOT-SR-20261117-CODEX-v33, LOT-DOCTRINE, LOT-MANIFEST,
                                  LOT-FEATURE-INVENTORY-2026 (§03, §05, §15, §16),
                                  BADGE_LEVEL_DESIGN. Others grep-scanned for
                                  usership / evolution / 12-month (no prior 12-month doc).
3) Push detailed .MD       DONE   this report + design doc
4) 12-month Memory focus   DONE   Compression Ladder L0→L4 (§04 of design doc)
```
Note: live `lot-systems.com/u/machiavelli` was not reachable from this sandbox
(proxy 403). The demo account was read from source instead:
`src/server/routes/public-api.ts:747` (hardcoded payload).

## 3. DELIVERABLE
`docs/corporate/LOT-USERSHIP-12-MONTH-EVOLUTION.md` — contents:
- 5 orbit rules (never regress · tenure opens / practice furnishes · one room per month …)
- 4 evolution currencies: LOG 35% · CHECK-IN 25% (morning ×1.5) · CARE 25% · MEMORY 15%
- Month Density Score + Seal grades ○ OPEN / ◐ KEPT / ● SEALED / ◉ RADIANT
- Memory Compression Ladder: Day → Week → MONTH CAPSULE → QUARTER CHAPTER → YEAR PORTRAIT,
  with Capsule schema, 6 writing rules, and a worked example (4,812 → 97 words)
- 12 months in 4 quarters (Foundation · Reflection · Recall · Authorship):
  BOOT · SIGNAL · RHYTHM · PORTRAIT · CADENCE · MERIDIAN · ECHO · DEPTH ·
  INTEGRATION · SIGNATURE · LEGACY · LOT® AI — each with unlock, capsule, affirmation, /u/ delta
- Usership widgets: Orbit ("Months unlocked 3/12"), Memory Capsule, Month Toast,
  Echo, Story Thread, Portrait
- Orbit Codex: 17 badges (12 month · 4 chapter · 1 secret boss)
- Machiavelli field-by-field unlock map (which month each demo field appears)
- Four-frame UI evolution (Day 1 · M3 · M6 · M12), edge cases, data model, API, job
- 6 code gaps found (G1–G6) and a 6-phase ship plan

## 4. CODE FINDINGS (no code changed this session)
```
G1  MonthlyPulseWidget counts months from joinedAt, not Usership start
G2  Month toast dismissal is localStorage-only (re-fires per device)
G3  Month messages static, not personal
G4  Memory Story has no per-period compression / history
G5  Machiavelli demo has no Orbit/Capsule data
G6  No usership_* events in displayableEvents
```

## 5. BUILD STATE
Docs-only session. No source files modified → build unaffected.

## 6. NEXT
P1: `metadata.usership.startedAt` + OrbitWidget "Months unlocked n/12" + fix G1/G2.
