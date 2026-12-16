# SESSION REPORT: USERSHIP 12-MONTH EVOLUTION
## Date: 2026-12-16 · Branch: claude/elegant-mendel-cttael
### Session Type: Product Design / UX Brainstorm (routine "LOT® AI — Digital UX")

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                        ║
║  Usership · 12-Month Evolution · Memory Compression Story        ║
║  December 16, 2026                                               ║
║  Authorized: S-2 // VADIK MARMELADOV                             ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 1. Task

Design the month-to-month evolution of the paid Usership tier: from a barebone
Day-1 UI to **LOT® AI** at Month 12, with `/u/machiavelli` as the evolved
reference. Drivers are journal entries / Log thoughts, morning check-ins and
self-care clicks. The AI should celebrate each month with an affirmation, a
compressed Memory and a badge. Candidate widgets: a monthly congratulation, a
Memory paragraph insight, and "Months unlocked: 3/12".

Framework: (1) scan repo, (2) read .MDs, (3) push a detailed .MD,
(4) focus on 12-month tangibility of compressed Memory delivery.

## 2. Scan & read

| Step | Result |
|---|---|
| Repo scan | 381 `.md` files, 64 client components, HEAD `9f2b88c` (Codex v33) |
| Docs read (relevant) | `README.md`, `docs/README.md`, `technical/INTERFACE_EVOLUTION.md`, `technical/LOT-STYLE-GUIDE.md`, `technical/MEMORY-ENGINE-COMPRESSION-ARCHITECTURE.md` (§1–2, §8–9), `technical/WIDGETS.md` (index), `LOT-SR-20261117-CODEX-v33.md` |
| Code read | `MonthlyPulseWidget.tsx`, `stores/evolution.ts`, `utils/interfaceEvolution.ts` (density + milestones), `memory/story-generator.ts`, `PublicProfile.tsx` (block map), `public-api.ts` (Machiavelli payload), `shared/types` (Usership, boardProfile), `badges.ts` (month badges) |
| Demo account | `lot-systems.com` **unreachable from sandbox** (network policy 403). End-state modelled from the hardcoded demo payload `public-api.ts:747`, which is what the live page serves |

Not every one of the 381 `.md` files was read in full. The badge codex PDFs and
wiki versions v55–v87 were skimmed by grep for "usership" only.

### Key findings
- A 12-month frame **already exists in embryo**: `MonthlyPulseWidget` shows
  `Month N:` + `N / 12 months` with 12 messages. Its state is **localStorage
  only**, keyed to `joinedAt` (not Usership start), and it carries **no Memory
  content**.
- The Memory engine caches one story (`lastMemoryStory`) and has **no time-sliced
  compression**, so there is no monthly or seasonal memory yet.
- Interface density already has 5 levels, a natural fit for 12 months.
- `/u/machiavelli` carries the `Legacy` tag, which can serve as the Month-12 reward.

## 3. Deliverable

**`docs/technical/USERSHIP-12-MONTH-EVOLUTION.md`** contains:

- §2 Four signals (¶ journal, ◇ memory, ○ check-in, + self-care) with Held / Sealed / Luminous month tiers, plus a standard-path cumulative curve
- §3–4 Story arc: **4 Acts × 3 Chapters**, Signal `·` → Legacy `●`; per-month card (screen, unlock, density, AI self-care focus, Memory form, seal, /u/user)
- §5 **Memory compression ladder**: Month Line → Season Paragraph (M3/6/9) → Portrait Draft (M10–11) → Year Portrait (M12), with a visible `X signals → Y words` stat (58→20 at M1, 1,350→~100 at M12)
- §6 Widgets: **Month Seal** (evolved Pulse), **Months unlocked: N/12**, Last-month Memory view, affirmation line, Log month dividers
- §7 15 `usership_seal` badges (843 → 858 when shipped)
- §8 Data model (`user.metadata.usership`, no migration) + monthly seal job
- §9 `/u/user` block reveal schedule, M1 → Machiavelli parity
- §10 Tangibility matrix · §11 Copy voice · §12 Build phases P1–P7 · §13 Open questions

## 4. Checks

Docs-only session. No source code changed, so build and type state are unchanged
from `9f2b88c`. Nothing to run.

## 5. Decisions needed from S-2

1. Anchor on new `usershipStartedAt` vs. `joinedAt`
2. Month 13+: Year II chapters, or `Legacy +N`
3. Opt-in monthly email ("Your November, in one line")
4. Year Portrait publish: auto on consent, or manual
5. Allow Held → Sealed upgrade within 7 days

## 6. Recommended next session

**P1 + P3** (spine + widgets). Move Pulse state server-side, add
`MonthsUnlockedWidget`, wire the Month Line to the local-fallback compressor.
This is the lowest-risk path to a user-visible monthly change.
