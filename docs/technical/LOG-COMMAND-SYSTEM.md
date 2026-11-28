================================================================================
LOT SYSTEMS / TECHNICAL SPECIFICATION
DOCUMENT: LOT-TS-LOG-CMD-01
TITLE:    LOG ENTRY COMMAND SYSTEM — /system · /story · /arcade
CLASS:    RESTRICTED // S-2 EYES
S-2:      VADIK MARMELADOV
DATE:     2026-11-28
STATUS:   ACTIVE
REPORT:   docs/benchmark/LOT-SR-20261128-01.md
================================================================================

--------------------------------------------------------------------------------
00 // MISSION
--------------------------------------------------------------------------------
The Log (Journal) is the passive AI surface of LOT®. The operator writes; the
machine does not prompt. Every entry is stamped with environment context
(time, weather, humidity, city, sky / astrology) at save time — a snapshot of
the moment without photo or sound.

Slash commands typed INTO an entry are the only explicit control surface.
They act on the entry in place and never open a new screen (exception: /how).

This document specifies three subsystems:

  A. COMMAND INDEX      /system — one registry, rendered from source
  B. COMPRESSED STORY   /story [day|week|month|year]
  C. ARCADE EVOLUTION   /arcade — XP / level / rank / streak

--------------------------------------------------------------------------------
01 // DATA FLOW
--------------------------------------------------------------------------------

  OPERATOR TYPES ENTRY ─────────────► Log (event: 'note') + context snapshot
        │
        │ detectNewTriggers(text, prevText)       client/utils/logTriggers.ts
        ▼
  ┌──────────────┬────────────────────────────┬─────────────────────────────┐
  │ /system      │ /story [scope]             │ /arcade  (/xp, /level)      │
  │ local        │ POST /api/story            │ local                       │
  │ formatSystem │   │                        │ computeArcade(useLogs())    │
  │ Help()       │   ▼                        │ formatArcade()              │
  │              │ DB: logs in scope window   │                             │
  │              │   │                        │                             │
  │              │   ▼                        │                             │
  │              │ LCE compressLogs()  ◄──────┼── shared/utils/             │
  │              │   │  (bounded packet)      │   logCompression.ts         │
  │              │   ▼                        │                             │
  │              │ QIE state + packet prompt  │                             │
  │              │   ▼                        │                             │
  │              │ Together AI (aiEngine)     │                             │
  │              │   ▼                        │                             │
  │              │ Log 'generated_story'      │                             │
  │              │  metadata{scope, packet}   │                             │
  └──────────────┴────────────────────────────┴─────────────────────────────┘
        │
        ▼
  Result block rendered under the entry. Story text is appended to the entry
  as "📖 …" so it survives NoteEditor remount.

Matches the S-2 proposed logic:
  LOT user data → LOT Quantum Intent Engine → AI vendor (Together AI)
  → LOT personalized data stored

--------------------------------------------------------------------------------
02 // A. COMMAND INDEX (/system)
--------------------------------------------------------------------------------
SOURCE OF TRUTH:  LOG_COMMANDS in src/client/utils/logTriggers.ts
RENDER:           formatSystemHelp() → SYSTEM: block in Logs.tsx
ALIASES:          /system, /commands

Before this change the help screen was a hand-written string array in
Logs.tsx and could drift from the detector rules. It is now generated from
LOG_COMMANDS, grouped:

  GROUP          COMMANDS
  -----          --------
  NARRATIVE      /story [day|week|month|year] · /arcade · /prayer
  INTELLIGENCE   /qi [query] · /scan · /assembly · /qos · /phys · /sil
  SELF-CARE      /how · /breathe · /freeze · /silent · /fast
  ENVIRONMENT    /synth · /radio · /night · /system

INVARIANT: every TriggerRule with a slash keyword has a LOG_COMMANDS entry.
ENFORCED BY: scripts/tests/test-log-commands.ts ("registry covers …").
ADDING A COMMAND: (1) add LogTrigger union member, (2) add RULES row,
(3) add LOG_COMMANDS row, (4) handle in NoteEditor trigger effect,
(5) run `npm run test:log-commands`.

--------------------------------------------------------------------------------
03 // B. COMPRESSED STORY (/story)
--------------------------------------------------------------------------------
SYNTAX:   /story            → WEEK (default)
          /story day|d|today|daily
          /story week|w|weekly
          /story month|m|monthly
          /story year|y|yearly|annual
          Unknown argument → WEEK. Text around the command is kept as the
          operator note and sent with the request.

SCOPE TABLE (STORY_SCOPES):

  SCOPE   WINDOW   WORDS     QUOTES   DB FETCH LIMIT
  -----   ------   -----     ------   --------------
  DAY     24h      60–110    6        300
  WEEK    7d       100–170   8        800
  MONTH   30d      150–230   10       2000
  YEAR    365d     200–320   12       5000

COMPRESSION PACKET (compressLogs → CompressionPacket):

  FIELD            MEANING
  -----            -------
  journalEntries   'note' | 'log_entry' | 'journal' with operator text
  journalWords     word count of those entries
  checkins         'emotional_checkin' rows
  selfCareAnswers  'memory_answer' | 'self_care_checkin' | 'energy_checkin'
  activeDays       distinct UTC days with any operator record
  coverage         activeDays / windowDays
  moodCounts       mood → count;  dominantMood = mode
  meanValence      mean of MOOD_VALENCE (−2 … +2)
  moodTrend        rising | falling | steady (2nd half vs 1st half, ±0.25;
                   needs ≥ 4 check-ins)
  high / low       strongest positive / negative check-in (latest wins tie)
                   with date and the operator's note
  busiestDay       day with most records — spike marker
  cities, tempRangeC   context ranges (°F → °C)
  quotes           journal excerpts sampled EVENLY across the window
                   (a YEAR story sees January as well as November)
  selfCareNotes    question: answer pairs

The vendor receives the packet, not the raw journal. Excerpts are clipped to
180 chars and bounded by `quotes`, so prompt size is O(1) in history length.

LOOP GUARDS (no self-feeding):
  1. 'generated_story' rows are excluded in SQL and again in compressLogs.
  2. cleanJournalText() drops paragraphs starting with 📖 / 🕯️ (stories and
     scriptures appended to the entry) and strips slash commands.

PROMPT RULES (server): second person · only facts from packet · name HIGH and
LOW peaks with compassion · acknowledge low coverage gently · tone follows
trend · END WITH ONE QUESTION the operator can answer in the next entry.
That closing question is the loop: story → entry → next packet.

RESPONSE:  { story, logId, summary: string[], scope }
  `summary` is the terminal header shown above the story:

    STORY           WEEK · 2026-11-21 → 2026-11-28
    ENTRIES         12 LOG · 5 MOOD · 3 CARE
    COVERAGE        6/7 DAYS
    HIGH            2026-11-26 ENERGIZED
    LOW             2026-11-23 ANXIOUS
    TREND           RISING

STORAGE: Log { event: 'generated_story', metadata: { story, scope, packet,
logText, quantumState, timestamp } } — the packet is kept so later layers
(year compression, follow-ups on spikes) can compose packets of packets
without re-reading raw history.

ACCESS: Usership tag required (403 otherwise). Rate limit 5/min.
FAILURE: vendor error → fallback line + summary still returned.

--------------------------------------------------------------------------------
04 // C. ARCADE EVOLUTION (/arcade)
--------------------------------------------------------------------------------
ALIASES: /arcade, /xp, /level
DOCTRINE: self-care, not a slot machine. XP rewards presence, not volume.
Nothing is subtracted for rest days; only the *current* streak resets.

  SOURCE                  XP     DAILY CAP
  ------                  --     ---------
  Active day (any record) 15     1
  Journal entry           10     5 entries
  Mood check-in           5      3
  Self-care answer        5      3
  Streak bonus            5 × (streak − 1)   max 150 / day

  LEVEL CURVE:  XP to reach level L = 50 · (L − 1) · L
                L2 = 100 · L3 = 300 · L5 = 1000 · L10 = 4500

  RANK          FROM LEVEL
  ----          ----------
  INITIATE      1
  OBSERVER      3
  KEEPER        5
  NAVIGATOR     8
  ARCHIVIST     12
  CARTOGRAPHER  17
  SAGE          23
  ORACLE        30

Computed client-side from the cached /api/logs list (no new endpoint, no new
table). Deterministic: same logs → same state on every device. Badge Codex
(client/utils/badges.ts) remains the achievement layer; Arcade is the
continuous progression bar underneath it.

--------------------------------------------------------------------------------
05 // FILES
--------------------------------------------------------------------------------
  src/shared/utils/logCompression.ts   LCE + Arcade (pure, shared)
  src/client/utils/logTriggers.ts      registry, /arcade trigger, help render
  src/client/components/Logs.tsx       wiring, ARCADE: block, story header
  src/client/queries.ts                /api/story scope + summary types
  src/server/routes/api.ts             POST /api/story scoped + packet
  scripts/tests/test-log-commands.ts   92 unit checks
  package.json                         test:log-commands

--------------------------------------------------------------------------------
06 // DEFECT CLOSED
--------------------------------------------------------------------------------
The previous /story filtered journal rows by event 'log_entry' | 'journal'.
Journal entries are persisted as event 'note'. Result: /story never saw the
operator's own writing — only moods and self-care answers. JOURNAL_EVENTS now
includes 'note'.

--------------------------------------------------------------------------------
07 // NEXT (not built — for S-2 decision)
--------------------------------------------------------------------------------
  1. Morning question: send the closing question of the latest story as the
     morning prompt on device / System widget.
  2. Spike follow-up: scheduled job runs compressLogs('week') nightly; when
     moodTrend flips or busiestDay > 3× median, queue a gentle follow-up.
  3. Packet-of-packets: YEAR story composed from stored MONTH packets.
  4. Arcade rank persisted server-side for the LOT® device display.

================================================================================
AUTHORIZED BY: S-2 // VADIK MARMELADOV
END LOT-TS-LOG-CMD-01
================================================================================
