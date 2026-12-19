<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOT-SR-20261219 · USERSHIP 12-MONTH EVOLUTION · SESSION REPORT

```
SESSION     LOT-SR-20261219-USERSHIP-12M
ROUTINE     LOT® AI — Digital UX (scheduled)
OPERATOR    S-2
DATE        2026-12-19 22:03 UTC
BRANCH      claude/elegant-mendel-mduxn2
TYPE        DESIGN SPEC · docs only · no runtime code changed
OUTPUT      docs/corporate/LOT-AI-USERSHIP-12-MONTH-EVOLUTION.md
```

## 1. Framework compliance

| Step | Directive | Result |
|---|---|---|
| 1 | Scan repository | DONE: `src/client/components` (70+ widgets), `stores/evolution.ts`, `server/utils/memory.ts`, `monthly-summary.ts`, `scheduled-jobs.ts`, `public-api.ts` (Machiavelli demo) |
| 2 | Read the .MDs | DONE (relevant set): README, docs/README, INTERFACE_EVOLUTION, MEMORY-ENGINE-COMPRESSION-ARCHITECTURE, LOT-STYLE-GUIDE, LOT-AI-PRODUCT-BRIEF, WIDGETS, BADGE_LEVEL_DESIGN, Badge Codex v33 SR, assembly v53. The 381-file corpus was filtered by keyword (usership, month, memory, badge, evolution). The ~200 QIE/wiki ledger files were indexed, not read in full. |
| 3 | Push with detailed .MD | DONE: spec plus this report |
| 4 | Focus: 12-month tangibility of compressed Memory story | DONE: §4 Memory compression ladder is the spine of the spec |

## 2. Note on the live demo

`lot-systems.com` is **blocked by this session's network policy** (proxy 403), so the live page `/u/machiavelli` could not be fetched. The end-state was taken from the **source of truth** for the demo payload: `src/server/routes/public-api.ts:745–920` (archetype *The Strategist*, coreValues, patternStrength, correlatedIndexes, boardProfile, weatherStation, wallet). Each Machiavelli field is mapped to the month it unlocks.

## 3. Key findings (gaps the spec closes)

1. **No barebone start.** `System.tsx:403` gives every Usership member the full pro layout on Day 1, so there is nothing left to unlock.
2. **Wrong clock.** `MonthlyPulseWidget` counts from `joinedAt` (account creation), not the date Usership started. No `usershipSince` field exists anywhere.
3. **Memory has no history.** `metadata.lastMemoryStory` is overwritten each time, so no monthly chapters can be compressed into a year.
4. **The monthly story is email-only.** `generateMonthlySummary()` already builds a narrative and a memoryStory on calendar days 1–3, but the UI never shows them.
5. **Dismissal state is in localStorage.** The monthly reveal can repeat or be lost across devices.

## 4. What the spec defines

- **Doctrine:** Time opens the door · Deposits furnish the room · Memory writes the chapter.
- **Four deposits:** J journal · L Log thoughts · C morning check-ins · S self-care, with a 12-month target ramp (year: 150 / 380 / 210 / 286).
- **Chapter Seals:** Trace `·` · Steady `○` · Full `●` · Radiant `◉`. No month can fail.
- **Four acts:** Arrival · Self-Knowledge · Integration · Authorship.
- **12 named months:** Signal · Rhythm · Pattern · Voice · Body · Mirror · Cohort · Depth · Archetype · Resonance · Legacy · LOT® AI. Each has unlocks, a memory delivery, an affirmation, a badge, its Machiavelli field and a mockup.
- **Memory ladder:** 1 sentence → 2 → paragraph → +quote → +body → half-year portrait → +cohort → +indexes → archetype → +guidance → yearbook → Year: 1 paragraph · 1 sentence · 1 word.
- **New widgets:** `UsershipWidget` (Months unlocked N/12, seals, next unlock), `MonthlyMemoryWidget` (anniversary reveal), Memory label views `Chapter N:` / `Story:` / `Year:`.
- **Badge Codex v34 proposal "The Twelve":** +16 badges (843 → 859).
- **Density by tenure:** breathe → calm → compact → instrument.
- **10-step engineering plan** with grandfathering for existing members.
- **Tangibility test:** See · Read · Hear · Own · Feel, required every month.

## 5. Next session (recommended)

1. Build step 1 + 2 + 5: `usershipSince`, deposit counter, `GET /api/usership/evolution`.
2. Build `UsershipWidget` behind a flag, replacing `MonthlyPulseWidget`.
3. Prototype chapter generation for Month 1–3 on a test account; check the length budget and that every claim traces back to a log.
4. Decide with S-2: tenure-gated layout for **new** Usership members only, or for everyone.

```
STATUS      GREEN (docs only: no build impact)
```

*S-2: VADIK MARMELADOV · brand.lot-systems.com*
