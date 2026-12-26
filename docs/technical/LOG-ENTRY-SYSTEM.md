<!--
  LOT SYSTEMS CORPORATION
  Vadim Marmeladov — CEO, Owner LOT®
  Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
  LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
  Made in the USA | brand.lot-systems.com
-->

# LOG ENTRY SYSTEM

```
DOCUMENT     LOG-ENTRY-SYSTEM
REVISION     A · 2026-12-26
AUTHORITY    S-2
SCOPE        Log editor · slash commands · /story compression
```

## 1. MISSION

The Log is a passive journal. The user writes without prompts; each entry is
stored with the context of the moment (weather, place, moon, hour). `/system`
shows what the Log can do. `/story` compresses what the user lived into a short
story and ends it with one question. The answer, typed below it, becomes part of
the next story.

```
write → store with context → /story → compress → AI engine → story + question
  ↑                                                                  │
  └───────────────── the user answers in the Log ────────────────────┘
```

## 2. ORDER OF BATTLE

| File | Duty |
|---|---|
| `src/shared/utils/log-commands.ts` | Command registry, detection, argument reading, text cleanup |
| `src/shared/utils/story-compression.ts` | Logs → digest → prompt, or a story without AI |
| `src/client/components/Logs.tsx` (`NoteEditor`) | Runs commands, shows output, saves entries |
| `src/server/routes/api.ts` | `POST /api/story`, `PUT /api/logs/:id` |
| `scripts/tests/test-log-entry.ts` | Regression suite: `yarn test:log` |

Both shared files are pure: no DOM, stores or database.

## 3. COMMANDS

`LOG_COMMANDS` is the only list. Detection, the `/system` screen and server-side
cleanup all read it.

| Command | Also | Action |
|---|---|---|
| `/system` | `/commands` | All commands |
| `/story [day\|week\|month\|year]` | 📖 | Compressed story (Usership) |
| `/qi [question]` | | Ask the Quantum Intelligence engine |
| `/prayer` | `/candle` 🕯️ | Contextual scripture |
| `/how` | | Open the LOT AI check-in |
| `/scan` | `/ai` | System status |
| `/assembly` | `/assemble` | Self-assembly status |
| `/phys` | `/cohort-report` | Physiological report |
| `/qos` | `/os-report` | Quantum OS analysis |
| `/fast` | | Orthodox fasting calendar |
| `/breathe` | `/breath` | 4-2-6 breathing |
| `/freeze` | `/pause` 🧊 | Pause and reflect |
| `/silent` | `/quiet` `/sil` `/silence-check` | Signal silence check |
| `/synth` | `/keyboard` 🎹 | Keyboard sound |
| `/radio` | 🎧 | Radio |
| `/night` | 🌙 | Dark mode |

### Rules of engagement

1. A command is a whole word after a space or line start. `/scandalous` is text.
2. A command runs once. Editing around it, saving or reloading does not repeat it.
3. Commands with an argument wait for a pause: 1.2 s for `/story`, 2 s for `/qi`.
   A half-typed period (`/story we`) keeps waiting.
4. An entry holding only commands is never saved, so its output stays on screen.
5. A failure is shown on screen. It is never written into the journal.

### Adding a command

1. Add a row to `LOG_COMMANDS` and its name to `LogTrigger`.
2. Handle the trigger in the `NoteEditor` trigger effect.
3. Run `yarn test:log`. `/system` updates itself.

## 4. /STORY

### Request

```
POST /api/story          Usership · 5 per minute
{ "logText": "...", "period": "week" | null, "quantumState": { ... } }
```

### Response

| Case | Result |
|---|---|
| Story written | `200 { story, logId, period, source: "ai" \| "local" }` |
| Nothing recorded | `200 { story: null, logId: null, period, source: null }` |
| No Usership | `403` |

### Procedure

1. **Window.** Rolling 1, 7, 30 or 365 days. With no period given: week, then
   month, then year, stopping at the first one with any data.
2. **Read.** `note`, `answer`, `emotional_checkin`, self-care, plans and intentions,
   up to 4,000 rows across this window and the one before it.
3. **Clean.** Commands and earlier generated text are removed, so a story is never
   made from another story.
4. **Compress.** Counts, top 3 moods, high, low, up to 12 excerpts spread across
   the window, up to 6 memory answers.
5. **Tell.** The digest goes to the AI engine (Together AI first, then the existing
   fallback order). If no engine answers, `composeStory()` writes a plain version
   from the same facts.
6. **Store.** A `generated_story` log keeps the text, source and digest. The same
   text is appended to the entry the user is in.

### High and low

The strongest light mood and the strongest heavy mood by check-in intensity (5
when absent). On a tie the more recent wins. Each carries the user's own words
from that day and the weather and place stored with the check-in.

### The question

One, chosen in this order:

1. There is a low → what helped.
2. Entries fell by half or more against the previous window (4+ entries) → what went unsaid.
3. There is a high → what made it so.
4. Otherwise → what is worth remembering from today.

### Arcade line

`XP +4 · DAYS 2/7 · CARE 0`. One point per signal given: entry, answer, check-in,
self-care, intention. It counts what happened. It has no streak to lose and no
penalty for a quiet week.

## 5. SAVE RULES

| Trigger | Saves |
|---|---|
| 7 s without typing | Yes |
| Ctrl/Cmd + Enter | Immediately |
| Leaving the tab or page | Yes, if changed |
| New entry holding only commands | No |
| Existing entry emptied | Deletes the entry |

Autosave acts only when its delayed value equals the text on screen. Without that
check a fast save was followed by an old, often empty, value that deleted the entry.

## 6. SECURITY AND PRIVACY

- `PUT /api/logs/:id` finds the log by id **and** owner. Another user's id gives 404.
- `/story` sends the digest to the AI engine: excerpts of up to 240 characters,
  moods, memory answers, weather and city. No email or account id is sent.
- The story route no longer prints journal text or email to the server console.
- The prompt marks journal text as material, not instructions.

## 7. IMPORT RULE

`package.json` maps `#server/*` to `./dist/server/server/*.js`. The extension is
added by the map, so it must not be written in the import:

```
import('#server/utils/ai-engines')      correct
import('#server/utils/ai-engines.js')   looks for ai-engines.js.js and fails
```

TypeScript accepts both. Only the built server shows the fault. Remaining cases
are listed in [LOT-SR-20261226-01](../benchmark/LOT-SR-20261226-01.md).
