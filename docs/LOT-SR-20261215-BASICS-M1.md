# SESSION REPORT — BASICS / MONTH 1 / SESSION 01
## Date: 2026-12-15 · Branch: claude/beautiful-johnson-941s8k
### Session Type: Self-Assembly — LOT-FM-001 BASIC (RATION) — LEDGER & DOCTRINE

---

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — SESSION REPORT                       ║
║  BASICS · MONTH 1 · LEDGER & DOCTRINE                           ║
║  December 15, 2026 · Scheduled routine "Basics"                 ║
║  Authorized: S-2 // VADIK MARMELADOV                            ║
╚══════════════════════════════════════════════════════════════════╝
```

STATUS LINE: `M1 / WK 01 | TAB OPEN (BUILT, NOT DEPLOYED) | ENVELOPE HOLDS: AVG LANDED $23.06, MARGIN 77%, WORST $25.60`

---

## 1. CONTEXT

- **Entering state:** Basics nav button existed but was dead (no route). No Basics code in repo.
- **Source doctrine:** LOT-FM-001 Rev A, read from Drive (`LOT_RATION_SYSTEM_SPEC.md`).
- **Task:** Begin the 90-day build. Month 1 = OPEN TAB public surface, read-only.

## 2. WHAT WAS BUILT

| FILE | PURPOSE |
|------|---------|
| `src/shared/constants/basics.ts` | 23-item register (nomenclature, class, cadence, directive), doctrine, terms, price line, plan-state type, `basicsLoadForMonth`, `basicsLoadMatrix`, `basicsStatusLine`. **No cost data** — ships to client. |
| `src/server/utils/basics-envelope.ts` | Server-only COGS estimates, USD 40 ceiling, 60% floor, per-month + yearly envelope. |
| `scripts/tests/test-basics-envelope.ts` | `yarn test:basics` — fails if manifest ≠ 23, any code lacks COGS, or any month breaches the envelope. |
| `src/server/routes/public-api.ts` | `GET /api/public/basics` — doctrine, terms, price, manifest (code/nomenclature/class/cadence), load matrix. COGS withheld. 5-min public cache. |
| `src/server/index.ts` | `GET /basics` — no session → standalone `basics` entry (public tab); session → app with Basics tab. |
| `src/client/components/BasicsLedger.tsx` | Pure-render ledger: DOC header, STATUS LINE, 01 DOCTRINE, 02 MANIFEST, 03 LOAD (12-mo matrix), 04 PRICE, 05 TERMS, 06 UPGRADE (gated). |
| `src/client/components/Basics.tsx` | In-app tab wrapper (reads session → plan state). |
| `src/client/entries/basics.tsx` | Public entry. No stores, no app shell. |
| `src/client/index.css` | `.lot-terminal` tokens per §4.1: white/black, 2px rules, radius 0, mono bold, inversion, 6px pad, cursor blink (reduced-motion respected). |
| `router.ts`, `Layout.tsx`, `app.tsx`, `client.build.ts` | `basics` route wired; nav button live for members. |

UPGRADE control: members see `UPGRADE → BASIC` rendered but held (disabled) — "ROSTER INTAKE NOT YET OPEN. HOLD POSITION." Strangers see `SIGN IN TO ENLIST`. Transitions arrive in Month 2.

Screenshot: `docs/basics/M1-open-tab-desktop.png`

## 3. VERIFICATION

| CHECK | RESULT |
|-------|--------|
| `yarn build` (client + server) | GREEN |
| `tsc -p tsconfig.server.json` | 0 errors |
| `tsc -p tsconfig.json` (client) | 104 errors — identical to baseline before this session; 0 new |
| `yarn test:basics` | PASS — 12/12 months within envelope |
| Public entry render (Playwright, 1280 / 390 wide) | 0 console errors; no horizontal page scroll (matrix scrolls inside its own field on phone) |
| Live server with DB | NOT RUN — no database in this container; `/basics` and `/api/public/basics` verified by build + typecheck only |

### Envelope (register-derived, Rev A estimates)

```
MO  GOODS   LANDED  MARGIN  ITEMS
01  $15.60  $25.60  74%     001 002 004 005 007 008 012 017 022 023
02  $14.40  $24.40  76%     001 003 006 007 009 011 014 023
03  $12.20  $22.20  78%     001 002 005 007 008 010 015 023
04  $ 8.30  $18.30  82%     001 004 007 009 013 016 023
05  $15.30  $25.30  75%     001 002 005 006 007 008 011 018 023
06  $13.90  $23.90  76%     001 003 007 009 014 019 023
07  $15.60  $25.60  74%     001 002 004 005 007 008 017 020 023
08  $ 9.10  $19.10  81%     001 006 007 009 011 016 023
09  $14.80  $24.80  75%     001 002 005 007 008 010 021 023
10  $13.60  $23.60  76%     001 003 004 007 009 013 014 023
11  $15.30  $25.30  75%     001 002 005 006 007 008 011 018 023
12  $ 8.60  $18.60  81%     001 007 009 016 022 023
AVG GOODS $13.06 | AVG LANDED $23.06 | AVG MARGIN 77% | WORST MO 1 $25.60
```

## 4. FINDINGS — NEEDS S-2 RULING

**F-1. LOT-FM-001 §2.1 (register) and §2.3 (monthly load check) disagree.** The build treats
the register as authority. Differences:

| MO | §2.3 TABLE ADDS / DROPS vs REGISTER |
|----|-------------------------------------|
| 02 | table adds 016 (register: MO 4,8,12) |
| 04 | table adds 003 (register: MO 2,6,10) |
| 08 | table adds 003 (register: MO 2,6,10) |
| 10 | table adds 005 and "backfills" 002/008 (register: odd months); drops 009 (register: even months) |
| all other months | match |

Effect: register-derived goods average is **$13.06/mo** vs the manual's **~$15.00**. Both hold the
ceiling. Pick one; the other gets corrected in Rev B.

**F-2. Font.** LiberationMono-Bold is not bundled. Current stack falls back to Liberation Mono /
system monospace at weight 700. Self-hosting the font file is queued for Week 2.

## 5. NEXT SESSION

1. Apply S-2 ruling on F-1 (or hold register as authority).
2. Self-host LiberationMono-Bold.
3. Deploy, confirm `/basics` reachable without an account → **M1 EXIT**.
4. Begin M2: roster table + plan-state field.

Plan + state ledger: `docs/basics/BASICS_BUILD_PLAN.md`.

---

```
ISSUED. ELIMINATE ONE DISTRACTION.
```
