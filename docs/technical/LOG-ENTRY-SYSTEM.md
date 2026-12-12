# LOG ENTRY SYSTEM — FIELD MANUAL
## LOT® AI · Passive Journal · Slash-Command Layer · Story Compression · Arcade
### Classification: INTERNAL // ENGINEERING · Revision 1.0 · 2026-12-12 · Authorized S-2

```
╔══════════════════════════════════════════════════════════════════╗
║  LOT SYSTEMS CORPORATION — TECHNICAL FIELD MANUAL                ║
║  LOG ENTRY SYSTEM · REV 1.0                                      ║
║  USER DATA → QUANTUM INTENT ENGINE → TOGETHER AI → LOT STORE     ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## 0. BLUF (Bottom Line Up Front)

1. The Log is a **passive AI interface**. The operator writes; the machine does not prompt.
   Every entry is stored with its **environment context** (time, place, weather, humidity,
   moon, zodiac, rokuyo). A snapshot of the moment, with no photo and no sound.
2. A **slash-command layer** sits inside the journal text. Typing `/system` lists every
   command. Typing `/story` returns a compressed AI story of the operator's day.
3. Rev 1.0 adds **story horizons** (`/story week|month|year`), a **compression digest**
   (peaks, mood tally, context, signal shift), `/context` (moment snapshot) and
   `/rank` (Arcade evolution: XP / level / rank / streak).
4. One **command registry** (`COMMANDS` in `logTriggers.ts`) now drives the `/system`
   screen. Every listed command is test-enforced to be detectable.
5. **Defect fixed:** `/story` was reading journal events `log_entry`/`journal`. Journal
   entries are stored as `note`, so the AI had always received an empty entry list.
6. **Defect fixed:** `/qi <query>` could not fire while typing (the trigger was used up on
   the bare `/qi` keystroke). Argument commands now resolve on a 1.2 s debounced value.

---

## 1. SYSTEM ARCHITECTURE

```
 OPERATOR KEYSTROKES
        │
        ▼
 ┌──────────────────────┐   immediate path (toggles, local reports)
 │ NoteEditor (Logs.tsx) │──► detectNewTriggers(value, prev)
 │  value / valueRef     │     /synth /radio /night /scan /phys /fast
 └──────────┬───────────┘     /breathe /freeze /silent /system /context /rank
            │
            │ useDebounce(value, 1200ms)   argument path (ARG_TRIGGERS)
            ▼
   detectNewTriggers(debounced, prevArg) ──► /qi <query>   → POST /api/qi
                                         └─► /story [h]    → POST /api/story
                                                               │
                         ┌─────────────────────────────────────┘
                         ▼
   SERVER  Log.findAll(userId, DESC, limit by horizon)
           compressLogs(logs, horizon, now)  ── #shared/utils/logCompression
           formatDigest(digest) ─► prompt ─► aiEngineManager.getEngine('together')
           Log.create({ event: 'generated_story', metadata: { horizon, digest } })
                         │
                         ▼
   CLIENT  story appended to entry as "📖 …" → saved with the log (loop closes)
```

**Pipeline doctrine:** LOT User data → LOT Quantum Intent Engine (client `getUserState()`,
`getUserIndex()`) → AI vendor processor (Together AI) → LOT personalized data stored
(`generated_story` log carrying the digest summary).

---

## 2. COMMAND REFERENCE (`/system`)

| Group     | Command          | Path      | Effect |
|-----------|------------------|-----------|--------|
| NARRATIVE | `/story`         | debounced | AI compression of the last 24 h |
| NARRATIVE | `/story week`    | debounced | Last 7 days (`w` alias) |
| NARRATIVE | `/story month`   | debounced | Last 30 days (`m` alias) |
| NARRATIVE | `/story year`    | debounced | Last 365 days (`y`, or a 4-digit year) |
| NARRATIVE | `/prayer` 🕯️     | immediate | Contextual scripture |
| CONTEXT   | `/context` `/now`| immediate | Moment snapshot block (local, offline-safe) |
| CONTEXT   | `/how`           | immediate | Navigate to System tab check-in |
| ARCADE    | `/rank` `/xp` `/arcade` | immediate | XP · level · rank · streak · badges |
| ENGINE    | `/qi <query>`    | debounced | Quantum Intelligence RFI |
| ENGINE    | `/scan` `/qos` `/assembly` `/phys` | immediate | Engine reports |
| RITUAL    | `/breathe` `/freeze` `/silent` `/fast` | immediate | Self-care rituals |
| INTERFACE | `/synth` `/radio` `/night` `/system` | immediate | Interface toggles |

Detection rule: `/word` must be a whole token: preceded by start-of-text or whitespace,
followed by end, whitespace or a non-word character. `/ranking` does **not** fire `/rank`.

### 2.1 Adding a command (SOP)
1. Add the literal to the `LogTrigger` union and a `RULES` row in `src/client/utils/logTriggers.ts`.
2. If it takes an argument, add it to `ARG_TRIGGERS` and handle it in the **debounced** effect.
3. Add a `COMMANDS` row (group, usage, description). `/system` updates automatically.
4. Handle the trigger in `NoteEditor` (`src/client/components/Logs.tsx`).
5. `npm run test:log-system` must stay green. Test #1 rejects any listed command that
   cannot be detected.

---

## 3. STORY COMPRESSION (`src/shared/utils/logCompression.ts`)

Pure module, no I/O, deterministic (`now` is injected). Shared by client and server.

### 3.1 Horizons

| Horizon | Window | Server fetch limit | Samples handed to AI |
|---------|--------|--------------------|----------------------|
| day     | 24 h   | 400                | 6  |
| week    | 7 d    | 400                | 8  |
| month   | 30 d   | 1500               | 12 |
| year    | 365 d  | 5000               | 12 |

Samples are spread **evenly** across the window (first and last always kept), so a year
reads as its turning points and not as its last fortnight.

### 3.2 Digest fields

| Field | Derivation |
|-------|-----------|
| `journalEntries` | `note`/`journal`/`log_entry` with ≥3 chars, excluding command-only entries |
| `activeDays` | distinct UTC days with a journal entry |
| `samples[]` | `cleanJournalText()`: strips `📖`/`🕯️` generated blocks and slash commands; 220 chars max |
| `moods[]` | tally of `emotional_checkin.metadata.emotionalState` |
| `peaks.high/low` | per-day mood valence (+1 positive, −1 negative, 0 neutral); extreme days |
| `context` | distinct cities (≤6), mean °C (from Kelvin), moon phases (≤4) |
| `shift` | **Signal-shift detector**, see 3.3 |

### 3.3 Signal-shift detector (pattern change)

```
recent   = journal entries in last 7 d
baseline = journal entries in days 8–28  →  weekly = baseline / 3
baseline < 3        → INSUFFICIENT
recent ≥ 1.75×weekly → SPIKE
recent ≤ 0.40×weekly → DROP
otherwise            → STEADY
```
The AI is told to name SPIKE/DROP gently. This is the hook for future machine-initiated
follow-ups ("the machine can follow up on any entry if it detects a spike or pattern change").

### 3.4 Persistence
`generated_story` log metadata now stores `horizon` and a digest summary
(`from`, `to`, `journalEntries`, `activeDays`, `shift`, `peaks`). Later compression passes
can then compress stories of stories (day → week → month → year) without re-reading raw entries.

---

## 4. CONTEXT SNAPSHOT (`/context`)

Rendered in a `CONTEXT:` block. Built only from client state, so it works offline. Illustrative output:

```
TIME            21:34 · SAT 12 DEC 2026
PLACE           LOS ANGELES, US
WEATHER         18°C · 61% RH · CLEAR SKY
SUN             06:49 → 16:45
MOON            WAXING CRESCENT · 12%
ZODIAC          SAGITTARIUS · HOUR OF DOG
ROKUYO          TAIAN
RECORD          SNAPSHOT SAVED WITH THIS ENTRY
```
Sources: `stores.me`, `stores.weather`, `#shared/utils/astrology`. The server already
stamps every log with `getLogContext()`, so the entry carries the same moment server-side.

---

## 5. ARCADE EVOLUTION (`/rank`)

LOT is a self-care company. The Arcade rewards **rhythm and depth, not volume**.

| Rule | Value |
|------|-------|
| Journal entry | 10 XP (+5 if > 140 chars, the depth bonus) |
| Emotional check-in | 8 XP |
| Memory / self-care / energy answer | 6 XP |
| Generated story | 3 XP |
| **Daily cap** | **60 XP**. Grinding is not rewarded. |
| Streak bonus | +5 XP per day of current streak |
| Level curve | `xpForLevel(L) = round(100·(L−1)^1.5)` |
| Ranks (every 3 levels) | INITIATE · OBSERVER · KEEPER · NAVIGATOR · ARCHIVIST · CARTOGRAPHER · SENTINEL · ORACLE · ARCHITECT · LUMINARY |

A streak counts consecutive UTC days with a journal entry, ending today or yesterday, so
the streak survives until the day closes. Output also shows the earned-badge count from the
Badge Codex (`getEarnedBadges()`). Illustrative output:

```
RANK            KEEPER
LEVEL           7
XP              1544 / 1833
PROGRESS        ▓▓▓▓▓▓░░░░ 63%
STREAK          4 DAYS
```

---

## 6. VERIFICATION

| Check | Command | Result (2026-12-12) |
|-------|---------|---------------------|
| Unit self-test | `npm run test:log-system` | **14 PASSED · 0 FAILED** |
| Server typecheck | `tsc --noEmit -p tsconfig.server.json` | **0 errors** |
| Client typecheck | `tsc --noEmit -p tsconfig.json` | 104 errors, **all pre-existing** (same count before and after) |
| Production build | `npm run build` | **GREEN** (client + server, ESM imports fixed) |
| Dist import | `#shared/utils/logCompression` resolves in `dist/` | **OK** |

---

## 7. FILE MANIFEST

| File | Change |
|------|--------|
| `src/shared/utils/logCompression.ts` | **NEW**: compression digest, signal shift, Arcade core |
| `src/client/utils/logTriggers.ts` | `context-snapshot`, `arcade-rank`, `ARG_TRIGGERS`, `COMMANDS`, `formatSystemHelp()` |
| `src/client/components/Logs.tsx` | debounced argument path, `/story` horizon, `/context`, `/rank`, registry-driven `/system` |
| `src/client/queries.ts` | `useStoryGeneration` accepts `horizon` |
| `src/server/routes/api.ts` | `/api/story`: horizon window, digest in prompt and metadata, `note` journal fix |
| `scripts/tests/test-log-system.ts` | **NEW**: 14-case self-test |
| `package.json` | `test:log-system` script |

---

## 8. KNOWN LIMITS / NEXT ORDERS

1. **Machine-initiated follow-up.** `detectSignalShift` exists but nothing schedules a follow-up
   question yet. Next: a server job that, on SPIKE/DROP, queues a morning question
   (System tab and LOT® device).
2. **Hierarchical compression.** Store weekly digests and compress month/year from them
   rather than from raw logs (lower token cost, better long-horizon recall).
3. **Timezone.** Day buckets are UTC. Use `context.timeZone` per entry for local-day streaks.
4. **Arcade server parity.** `/rank` is computed client-side from `/api/logs`. Expose
   `GET /api/arcade` for LOT® devices that have no full log cache.
5. `/story` is rate-limited (5/min) and gated to the **Usership** tag (unchanged).

```
END OF MANUAL · LOG ENTRY SYSTEM REV 1.0 · LOT SYSTEMS CORPORATION
```
