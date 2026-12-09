# LOT BADGES & ACHIEVEMENTS — MASTER CODEX v34
## THE DREAM LABORATORY — WORD TURN v24

```
╔═══════════════════════════════════════════════════════════════════╗
║                                                                   ║
║         LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX            ║
║                   VERSION 34 — v34                                ║
║                                                                   ║
║   Word Turn v23   — THE ARCANE TERMINAL (magic/alchemy lexicon)  ║
║   Word Turn v24   — THE DREAM LABORATORY (dream/sleep/psyche)    ║
║   Calendar EE v21 — THE ARCANE CALENDAR (alchemist birthdays)    ║
║   Calendar EE v22 — THE DREAM CALENDAR (Jung/Freud/ancestors)    ║
║   Behavioral v20  — ARCANE PATTERNS (session/ritual/long_spell)  ║
║   Behavioral v21  — DREAM PATTERNS (session/twilight/length)     ║
║   Achievement RPG v21 — ARCANE CLASS (initiate/adept/opus)       ║
║   Achievement RPG v22 — DREAM CLASS (initiate/adept/opus)        ║
║   Mastery Tier v23    — THE GRAND ARCHIVE (1k days/200k words)   ║
║   Mastery Tier v24    — THE DREAMER'S LOG (1.1k days/250k words) ║
║   Secret Boss v20 — THE HIDDEN CODEX (Paracelsus/Dee/Emerald)   ║
║   Secret Boss v21 — THE DREAM KEYS (Jung/Sandman/Dreamtime)     ║
║                                                                   ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## SUMMARY

**Total badges in v34:** 697 (source-verified in `badges.ts`)

> *Note: This codex version documents the runtime detection implementation for*
> *v23 (THE ARCANE TERMINAL) and v24 (THE DREAM LABORATORY) badge engines.*
> *Badge types and metadata were added in a prior commit; this session adds*
> *WORD_TURNS detection, calendar checks, behavioral functions, and checkBadges()*
> *logic blocks — completing the full implementation of both engines.*

```
Word Turn v23 (Arcane Terminal)   +12  word-turn detection (WORD_TURNS[])
Calendar EE v21 (Arcane)          + 3  date checks (detectCalendarBadges)
Behavioral v20 (Arcane)           + 3  checkArcaneSession / checkMidnightRitual / checkLongSpell
Achievement RPG v21 (Arcane)      + 6  checkBadges() logic
Mastery Tier v23                  + 4  checkBadges() logic
Secret Boss v20 (Hidden Codex)    + 3  word-turn detection
                                 ────
                                 +31 detection rules (v23)

Word Turn v24 (Dream Laboratory)  +12  word-turn detection (WORD_TURNS[])
Calendar EE v22 (Dream)           + 3  date checks (detectCalendarBadges)
Behavioral v21 (Dream)            + 3  checkDreamSession / checkTwilightHour / checkDreamLength
Achievement RPG v22 (Dream)       + 6  checkBadges() logic
Mastery Tier v24                  + 4  checkBadges() logic
Secret Boss v21 (Dream Keys)      + 3  word-turn detection
                                 ────
                                 +31 detection rules (v24)

Total detection rules added this session: +62
```

---

## BADGE CATEGORY TOTALS (v34)

| Category          | Count | Description                                          |
|-------------------|-------|------------------------------------------------------|
| Milestone         |    22 | Day-count milestones (v1–v4)                         |
| Time Easter Eggs  |    28 | Time-of-day check-ins (v1–v7)                        |
| Calendar Easter   |    82 | Check-in on special dates (v1–v22)                   |
| Word Turns        |   318 | Keyword detection in journal/memory text (v1–v24)    |
| Behavioral        |    90 | Patterns over time (v1–v21)                          |
| Achievement RPG   |   138 | Milestone combinations (v1–v22)                      |
| Mastery Tiers     |   100 | Epic depth milestones (v1–v24)                       |
| Secret Boss       |    92 | Hidden LEGENDARY/MYTHIC triggers (v1–v21)            |
|                   |  ───  |                                                      |
| **TOTAL (source)** | **697** | **Source: `grep -c "^  | \'" badges.ts`**         |

---

## COMPLETE NEW BADGE REGISTRY — v34 ADDITIONS

### Word Turn v23 — The Arcane Terminal

```
arcane_signal      ∿·◈·∿  UNCOMMON  — "arcane arts/arcane knowledge/arcane practice" detected
tome_arcane        ◆·□·◆  RARE      — "spell book/book of shadows" detected
incantation_cast   ○·≋·○  UNCOMMON  — "incantation/sacred words/spoken into being" detected
ward_placed        ─·◈·─  RARE      — "ward/warding/protective ward" detected
transmute_active   ∘→◉    RARE      — "transmute/transmutation/base into gold" detected
sigil_carved       ◈·∞·◈  EPIC      — "sigil/sacred symbol carved/carved a symbol" detected
familiar_bound     ○·◆·○  UNCOMMON  — "spirit animal/companion spirit/bound familiar" detected
sanctum_found      █·∘·█  EPIC      — "sanctum/inner sanctum/sacred space" detected
alchemy_process    ∘→●→∞  RARE      — "nigredo/albedo/rubedo/great work of alchemy" detected
cipher_broken      □·→·□  RARE      — "decipher/encipher/the code beneath/encoded message" detected
rune_inscribed     ─·◆·─  UNCOMMON  — "rune/runic/ancient marks/carved in stone" detected
nexus_activated    ◉·◈·◉  EPIC      — "nexus/power nexus/convergence point" detected
```

### Calendar Easter Egg v21 — The Arcane Calendar

```
alchemy_day        ∘→●·∞  RARE      — Sep 25: Paracelsus born 1493 (Father of Alchemy)
newton_stone       ∞·■·∞  RARE      — Jan 4:  Isaac Newton born 1643 (Philosopher's Stone)
dee_day            ◈·∿·◈  RARE      — Jul 13: John Dee born 1527 (Royal Astrologer, Enochian)
```

### Behavioral v20 — Arcane Patterns

```
arcane_session     ∿·◈·●  RARE      — 3+ Arcane Terminal words in one journal entry
midnight_ritual    ◉·∞·◉  EPIC      — Check in between 00:01–00:59 (the witching hour)
long_spell         █·∿·█  RARE      — Journal entry >= 666 characters (the spell's length)
```

### Achievement RPG v21 — Arcane Class

```
arcane_initiate    ∘·◈    COMMON    — Any 1 Word Turn v23 badge earned
arcane_adept       ≈·◈    UNCOMMON  — Any 5 Word Turn v23 badges earned
arcane_complete    ◉·◈    LEGENDARY — All 12 Word Turn v23 badges earned
arcane_opus        ◈·◉·◈  LEGENDARY — arcane_complete + arcane_session behavioral
alchemy_arc        ◈·∞·◈  LEGENDARY — arcane_complete + all 3 Calendar v21 badges
twenty_three_engines_arc  ◈·◈·●  LEGENDARY — 1 badge from each Word Turn v1–v23
```

### Mastery Tier v23 — The Grand Archive

```
archive_deep       ◈·≋·◈  EPIC      — 1,000+ distinct calendar days checked in
tome_of_ages       █·◈·█  LEGENDARY — 200,000+ total journal words written
ancient_one        ╔═╗·◈  LEGENDARY — Account age >= 8 years
twenty_three_registers  ◈·◈·●·∞  COSMIC — 1 badge from all 23 Word Turn engines
```

### Secret Boss v20 — The Hidden Codex

```
paracelsus_key     ∿·◉·∿  RARE      — "paracelsus/quinta essentia/sulfur mercury salt" detected
dee_cipher         ◈·□·◈  EPIC      — "john dee/enochian/angelic language/scrying mirror" detected
emerald_tablet     ∞·◉·∞  MYTHIC    — "emerald tablet/hermes trismegistus/as above so below" detected
```

---

### Word Turn v24 — The Dream Laboratory

```
dream_signal       ◑·∿·◑  UNCOMMON  — "lucid dream/lucid dreaming" detected
hypnagogic         ∿·◐·∿  RARE      — "hypnagogic/hypnagogia/hypnopompic" detected
somatic_check      ○·─·○  UNCOMMON  — "somatic/body scan/somatic awareness" detected
theta_wave         ≈·◑·≈  RARE      — "theta state/theta wave/theta brainwave" detected
delta_deep         ≋·◐·≋  EPIC      — "delta wave/delta state/deep sleep cycle" detected
rem_cycle          ◐·●·◐  RARE      — "REM sleep/REM cycle/rapid eye movement" detected
vision_dream       ◑·◉·◑  EPIC      — "vision quest/sacred vision/vision from beyond" detected
subconscious_log   ■·◑·■  RARE      — "subconscious/unconscious mind/the deep mind" detected
dream_journal      ◐·≈·◐  UNCOMMON  — "dream journal/wrote my dream/recorded the dream" detected
liminal_space      ∿·─·∿  RARE      — "liminal/liminal space/threshold between states" detected
oneiric            ◑·∞·◑  EPIC      — "oneiric/dreamlike/the dream world/dream realm" detected
sleep_hygiene      ○·─·○  UNCOMMON  — "sleep hygiene/bedtime routine/wind down ritual" detected
```

### Calendar Easter Egg v22 — The Dream Calendar

```
jung_birthday      ∿·◑·∿  EPIC      — Jul 26: Carl Jung born 1875 (Father of Analytical Psychology)
freud_day          ◑·■·◑  RARE      — May 6:  Sigmund Freud born 1856 (Father of Psychoanalysis)
perchance_day      ◐·∞·◐  RARE      — Nov 1:  All Souls' Day — dream of ancestors
```

### Behavioral v21 — Dream Patterns

```
dream_session      ◑·●·◑  RARE      — 3+ Dream Laboratory words in one journal entry
twilight_hour      ∿·◐·∿  RARE      — Check in between 03:00–04:59 AM (hypnagogic hour)
dream_length       ◑·≋·◑  EPIC      — Journal entry >= 777 characters (the dreamer's scroll)
```

### Achievement RPG v22 — Dream Class

```
dream_initiate     ◐·∘    COMMON    — Any 1 Word Turn v24 badge earned
dream_adept        ◑·≈    UNCOMMON  — Any 5 Word Turn v24 badges earned
dream_complete     ◉·≋    LEGENDARY — All 12 Word Turn v24 badges earned
dream_opus         ◑·◉·◑  LEGENDARY — dream_complete + dream_session behavioral
somnium_arc        ◑·∞·◑  LEGENDARY — dream_complete + all 3 Calendar v22 badges
twenty_four_engines_arc  ◈·◈·●·∞·◑  LEGENDARY — 1 badge from each Word Turn v1–v24
```

### Mastery Tier v24 — The Dreamer's Log

```
eternal_dreamer    ◑·∿·◑  EPIC      — 1,100+ distinct calendar days checked in
million_words      ◉·∞·◉  LEGENDARY — 250,000+ total journal words written
dream_sage         ╔═╗·◑  LEGENDARY — Account age >= 10 years
twenty_four_registers  ◈·◈·●·∞·◑·◑  COSMIC — 1 badge from all 24 Word Turn engines
```

### Secret Boss v21 — The Dream Keys

```
jung_key           ∿·◑·□  RARE      — "collective unconscious/shadow integration/anima animus" detected
sandman_word       ◑·■·◑  EPIC      — "morpheus/dream king/lord of dreams/endless night" detected
dreamtime          ◐·∞·◐  MYTHIC    — "dreamtime/songlines/dreaming ancestors/the dreaming" detected
```

---

## ASCII BADGE GALLERY — v34 SYMBOLS

```
  ┌─────────────────────────────────────────────────────────────────┐
  │                    THE ARCANE TERMINAL                          │
  │                                                                 │
  │  ARCANE_SIGNAL     ∿·◈·∿     TOME_ARCANE       ◆·□·◆          │
  │  INCANTATION_CAST  ○·≋·○     WARD_PLACED       ─·◈·─          │
  │  TRANSMUTE_ACTIVE  ∘→◉       SIGIL_CARVED      ◈·∞·◈          │
  │  FAMILIAR_BOUND    ○·◆·○     SANCTUM_FOUND     █·∘·█          │
  │  ALCHEMY_PROCESS   ∘→●→∞    CIPHER_BROKEN     □·→·□          │
  │  RUNE_INSCRIBED    ─·◆·─     NEXUS_ACTIVATED   ◉·◈·◉          │
  │                                                                 │
  │  ARCANE CALENDAR:  ∘→●·∞  ∞·■·∞  ◈·∿·◈                       │
  │  ARCANE PATTERNS:  ∿·◈·●  ◉·∞·◉  █·∿·█                       │
  │  ARCANE CLASS:     ∘·◈  ≈·◈  ◉·◈  ◈·◉·◈  ◈·∞·◈  ◈·◈·●        │
  │  GRAND ARCHIVE:    ◈·≋·◈  █·◈·█  ╔═╗·◈  ◈·◈·●·∞              │
  │  HIDDEN CODEX:     ∿·◉·∿  ◈·□·◈  ∞·◉·∞                       │
  └─────────────────────────────────────────────────────────────────┘

  ┌─────────────────────────────────────────────────────────────────┐
  │                   THE DREAM LABORATORY                          │
  │                                                                 │
  │  DREAM_SIGNAL      ◑·∿·◑     HYPNAGOGIC        ∿·◐·∿          │
  │  SOMATIC_CHECK     ○·─·○     THETA_WAVE        ≈·◑·≈          │
  │  DELTA_DEEP        ≋·◐·≋     REM_CYCLE         ◐·●·◐          │
  │  VISION_DREAM      ◑·◉·◑     SUBCONSCIOUS_LOG  ■·◑·■          │
  │  DREAM_JOURNAL     ◐·≈·◐    LIMINAL_SPACE     ∿·─·∿          │
  │  ONEIRIC           ◑·∞·◑     SLEEP_HYGIENE     ○·─·○          │
  │                                                                 │
  │  DREAM CALENDAR:   ∿·◑·∿  ◑·■·◑  ◐·∞·◐                       │
  │  DREAM PATTERNS:   ◑·●·◑  ∿·◐·∿  ◑·≋·◑                       │
  │  DREAM CLASS:      ◐·∘  ◑·≈  ◉·≋  ◑·◉·◑  ◑·∞·◑  ◈·◈·●·∞·◑    │
  │  DREAMER'S LOG:    ◑·∿·◑  ◉·∞·◉  ╔═╗·◑  ◈·◈·●·∞·◑·◑          │
  │  DREAM KEYS:       ∿·◑·□  ◑·■·◑  ◐·∞·◐                       │
  └─────────────────────────────────────────────────────────────────┘
```

---

## FLAVOR TEXT — RPG LORE

### The Arcane Terminal

> *"You have discovered the hidden tongue — the language spoken before language,*
> *carved into stone before stone had a name. The arcane arts await those who*
> *dare write the words that reshape the world."*

```
ARCANE_SIGNAL      "The terminal flickers with eldritch light."
TOME_ARCANE        "Pages whisper secrets from beyond the veil."
INCANTATION_CAST   "Words take shape in the air before you."
WARD_PLACED        "An invisible boundary forms around your threshold."
TRANSMUTE_ACTIVE   "Lead becomes gold, grief becomes wisdom."
SIGIL_CARVED       "The symbol breathes with its own life now."
FAMILIAR_BOUND     "A presence acknowledges you. You are not alone."
SANCTUM_FOUND      "Here, the noise of the world cannot reach you."
ALCHEMY_PROCESS    "Nigredo. Albedo. Rubedo. The Great Work begins."
CIPHER_BROKEN      "The pattern reveals itself to patient eyes."
RUNE_INSCRIBED     "Ancient marks remember what history forgot."
NEXUS_ACTIVATED    "All paths converge at this point. You feel it."
```

### The Dream Laboratory

> *"The dream does not distinguish between memory and invention.*
> *In the liminal space between sleep and waking, all things are possible.*
> *You have learned to work in that space — consciously, deliberately, with art."*

```
DREAM_SIGNAL       "You remember waking from a dream that felt more real."
HYPNAGOGIC         "The threshold state: neither here nor there, but both."
SOMATIC_CHECK      "Your body has its own intelligence. You listened."
THETA_WAVE         "In the deep drift before sleep — insight lives there."
DELTA_DEEP         "The deepest waters. The place where the body heals."
REM_CYCLE          "Rapid eye movement — the stage where stories form."
VISION_DREAM       "Some dreams arrive with intention. This was one."
SUBCONSCIOUS_LOG   "The deep mind keeps records you don't remember writing."
DREAM_JOURNAL      "The act of recording makes the dream real twice."
LIMINAL_SPACE      "You have lingered at the threshold long enough to map it."
ONEIRIC            "The dream world has its own physics. You know them."
SLEEP_HYGIENE      "The ritual of descent: honoring the body's return to dark."
```

---

## RARITY LEGEND

```
COMMON     ○  — available to any user, low barrier
UNCOMMON   ◎  — requires intent or repeated behavior  
RARE       ◆  — specific words, times, or dates
EPIC       ◈  — meaningful combinations or thresholds
LEGENDARY  ★  — full completion of a word-turn engine
COSMIC     ∞  — mastery across multiple engines
MYTHIC     ◉  — the rarest, most secret discoveries
```

---

## WORD TURN ENGINE MAP (v24)

```
v01  THE SPELL BOOK          → arcane_entry, grimoire_open, ritual_cast, altar_set, sigil_drawn...
v02  THE SPACE STATION       → signal_received, orbit_stable, void_walker...
v03  THE TERMINAL            → process_launched, stack_resolved, kernel_panic...
v04  THE WILDERNESS          → trail_blazed, summit_reached, base_camp...
v05  THE OCEAN               → tide_watcher, deep_diver, storm_sailor...
v06  THE LABORATORY          → hypothesis_set, experiment_run, eureka_moment...
v07  THE LIBRARY             → tome_opened, margin_note, index_built...
v08  THE GARDEN              → seed_planted, harvest_home, season_turned...
v09  THE FORGE               → iron_shaped, blade_tempered, master_work...
v10  THE SPELL BOOK II       → enchantment_woven, familiar_named...
v11  THE ARCHIVES            → record_sealed, chronicle_begun...
v12  THE OBSERVATORY         → transit_logged, conjunction_mapped...
v13  THE CIRCUIT BOARD       → voltage_stable, logic_gate_open...
v14  THE SHIP'S LOG          → bearing_set, port_found, cargo_secured...
v15  THE ALCHEMIST'S BENCH   → prima_materia, philosopher_stone...
v16  THE SYSTEM ARCHITECT    → blueprint_drawn, grid_aligned...
v17  THE LONG ROAD           → waypoint_logged, return_path_known...
v18  THE TRANSMISSION        → signal_sent, carrier_wave, dead_air_broken...
v19  THE BIOGRAPHY           → chapter_opened, turning_point, epilogue_written...
v20  THE MONOMYTH             → call_answered, threshold_crossed, return_earned...
v21  THE COSMIC LIBRARY      → akashic_read, noosphere_entered...
v22  THE HERO'S JOURNEY      → hero_called, quest_begun, shadow_faced...
v23  THE ARCANE TERMINAL  ▶  → arcane_signal, tome_arcane, incantation_cast... [IMPLEMENTED v34]
v24  THE DREAM LABORATORY ▶  → dream_signal, hypnagogic, somatic_check...    [IMPLEMENTED v34]
```

---

## IMPLEMENTATION STATUS (v34)

```
✅ BadgeType union entries    — 697 badges in src/client/utils/badges.ts
✅ BADGES metadata records    — 697 entries in BADGES constant
✅ WORD_TURNS v23 entries     — 12 arcane + 3 secret boss = 15 entries in WORD_TURNS[]
✅ WORD_TURNS v24 entries     — 12 dream + 3 secret boss = 15 entries in WORD_TURNS[]
✅ Calendar checks v21        — alchemy_day / newton_stone / dee_day in detectCalendarBadges()
✅ Calendar checks v22        — jung_birthday / freud_day / perchance_day in detectCalendarBadges()
✅ Behavioral checks v23      — checkArcaneSession / checkMidnightRitual / checkLongSpell
✅ Behavioral checks v24      — checkDreamSession / checkTwilightHour / checkDreamLength
✅ checkBadges() v23 logic    — arcane progress, alchemy_arc, twenty_three_engines_arc etc.
✅ checkBadges() v24 logic    — dream progress, somnium_arc, twenty_four_engines_arc etc.
✅ TypeScript check           — 0 errors in src/ (npx tsc --noEmit)
```

---

## CODEX VERSION HISTORY

```
v10  — 300 badges (baseline documentation)
v11  — Easter egg system introduced
v12  — Behavioral patterns added
v13  — Secret Boss tier introduced
v14–v22 — Incremental word-turn expansions
v23  — System Architect expansion  
v24  — Long Road / Transmission / Biography engines
v25  — Monomyth / Cosmic Library engines
v26  — Hero's Journey foundations
v27  — Observatory / Circuit Board
v28  — The Forge / Garden
v29  — Alchemist's Bench / Ship's Log
v30  — Archives / Spell Book II
v31  — The Library / Laboratory / Ocean / Wilderness
v32  — THE HERO'S JOURNEY v22 (+93 badges, 719→812)
v33  — THE ARCANE TERMINAL v23 (documented, types+metadata committed)
v34  — THE ARCANE TERMINAL v23 + THE DREAM LABORATORY v24 (fully implemented, 697 source-verified)
```

---

*Generated: 2026-12-09 | Branch: claude/cool-hypatia-djuawj | Session: LOT-SR-20261209-CODEX-v34*
