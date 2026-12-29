# LOT BADGES & ACHIEVEMENTS — MASTER CODEX v34
## THE DREAM LABORATORY — WORD TURN v24 · CODE-VERIFIED EDITION

```
╔═══════════════════════════════════════════════════════════════════╗
║         LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX            ║
║                   VERSION 34 — 2026-12-29                         ║
║                                                                   ║
║   v33 THE ARCANE TERMINAL  — now LIVE IN CODE (was docs-only)     ║
║   v34 THE DREAM LABORATORY — lucid / theta / delta / REM / vision ║
║   Registry audit: counts below are read FROM badges.ts            ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 1. SUMMARY

**Badges defined in code (`src/client/utils/badges.ts`): 697** unique, no duplicate keys.
Previous docs claimed 843 (v33). The code actually held 633 unique badges before this session
(635 definitions, 2 duplicate ids). See section 2 for the reconciliation.

```
Before this session (code)       633 unique   (635 defs, 2 duplicate ids)
+ v33 Arcane Terminal            + 31
+ v34 Dream Laboratory           + 31
                                 ────
After this session (code)        697
```

### Code-verified totals by `category` field

| category            | count |
|---------------------|-------|
| word_turn           |   258 |
| achievement_rpg     |   167 |
| easter_egg          |   152 |
| secret_boss         |    58 |
| pattern             |    20 |
| milestone           |    10 |
| behavioral          |     9 |
| mastery             |     8 |
| calendar            |     6 |
| achievement         |     6 |
| calendar_easter_egg |     3 |
| **TOTAL**           | **697** |

> 32 older badges carry category strings that are not in the `Badge['category']` union
> (`calendar`, `behavioral`, `mastery`, `achievement`, `calendar_easter_egg`). These are
> pre-existing TypeScript errors; they are flagged here, not changed (UI filters may depend on them).

### Code-verified totals by rarity

| rarity    | count |
|-----------|-------|
| rare      |   219 |
| uncommon  |   198 |
| epic      |   110 |
| legendary |    95 |
| common    |    36 |
| mythic    |    25 |
| cosmic    |    14 |

---

## 2. ACCOUNTING RECONCILIATION (docs vs code)

```
Source                                   Claimed   In code
Codex v31 Cyberspace (Aug 2026)             781       —
Codex v32 Hero's Journey                    812       —
Codex v33 Arcane Terminal (Nov 2026)        843       0 of 31 implemented
Code at session start                         —      633 unique
Code at session end                           —      697
```

* The v33 session report said `badges.ts +411 lines`, but commit `9f2b88c` touched docs only.
  v33 is now implemented for real in this session.
* v32's +93 matches the code diff (`91e3648` adds 93 definitions), so the gap predates v32:
  the docs claimed 719 before v32, the code held about 540. Historic totals
  (719 → 812 → 843) are therefore **not trustworthy**; from v34 on, treat the code-verified
  count as the source of truth. Run the inventory in section 6 to regenerate it.
* Id collisions found and fixed:

```
elixir_found    defined twice (alchemist v12 + hero v22)  → hero one renamed elixir_claimed
quarter_drop    defined twice (v1 "first easter egg" + v14 midnight)
                                                          → v1 one renamed first_quarter
grimoire_open   v33 doc id collides with existing v8 badge → v33 id is now grimoire_read
arcane_entry    v33 doc id collides with existing v8 badge → v33 id is now arcane_initiate
```

* Detection functions that existed but were never called from the journal pipeline
  (`checkReaderSession`, `checkLongRead`, `checkCodexSession`, `checkDeepRead`,
  `checkHeroSession`, `checkLongQuest`, `checkPageTurner`, `checkNightOperator`,
  `checkMorningPulse`, `checkThresholdMoment`) are now wired into `runJournalEasterEggs()`,
  together with the six new v33/v34 behavioral checks. Those badges were unreachable before.

---

## 3. v33 — THE ARCANE TERMINAL (now live)

### Word Turn v23 — The Arcane Terminal (12)

```
arcane_signal             ∿·◈·∿         UNCOMMON  — Write "arcane", "arcane arts", or "arcane knowledge" in any entry
grimoire_read             ◆·□·◆         RARE      — Write "grimoire", "spell book", or "book of shadows" in any entry
incantation_cast          ○·≋·○         UNCOMMON  — Write "incantation", "sacred words", or "spoken into being" in any entry
ward_placed               ─·◈·─         RARE      — Write "ward", "warding", or "protective ward" in any entry
transmute_active          ∘→◉           RARE      — Write "transmute", "transmutation", or "base into gold" in any entry
sigil_carved              ◈·∞·◈         EPIC      — Write "sigil", "sigils", or "sacred symbol" in any entry
familiar_bound            ○·◆·○         UNCOMMON  — Write "familiar", "spirit animal", or "companion spirit" in any entry
sanctum_found             █·∘·█         EPIC      — Write "sanctum", "inner sanctum", "sanctuary", or "sacred space" in any entry
alchemy_process           ∘→●→∞         RARE      — Write "alchemy", "alchemical", or "great work" in any entry
cipher_broken             □·→·□         RARE      — Write "cipher", "decipher", "encoded", or "the code beneath" in any entry
rune_inscribed            ─·◆·─         UNCOMMON  — Write "rune", "runic", "ancient marks", or "carved in stone" in any entry
nexus_activated           ◉·◈·◉         EPIC      — Write "nexus", "power nexus", or "convergence point" in any entry
```

### Calendar v21 — The Arcane Calendar (3)

```
alchemy_day               ∘→●·∞         RARE      — Checked in on September 25 — Paracelsus born 1493
newton_stone              ∞·■·∞         RARE      — Checked in on January 4 — Isaac Newton born 1643
dee_day                   ◈·∿·◈         RARE      — Checked in on July 13 — John Dee born 1527
```

### Behavioral v20 — Arcane Patterns (3)

```
arcane_session            ◈·≋·◈         RARE      — Write 3+ Arcane Terminal (v23) trigger words in one journal entry
midnight_ritual           ◉·─·◉         RARE      — Check in between 00:01 and 00:59 local time — the midnight hour
long_spell                ≋·◆·≋         EPIC      — Write a journal entry of 666 or more characters
```

### Achievement RPG v21 — The Arcane Class (6)

```
arcane_initiate           ∘·◈           COMMON    — Earn any 1 Arcane Terminal (v23) word turn badge
arcane_class              ≈·◈           UNCOMMON  — Earn any 5 Arcane Terminal (v23) word turn badges
arcane_complete           ≋·◈           LEGENDARY — Earn all 12 Arcane Terminal (v23) word turn badges
alchemy_arc               ◈·∞·◈         LEGENDARY — Earn arcane_complete + all 3 Calendar v21 (Arcane Calendar) badges
twenty_three_engines_arc  ◈·◈·●·∞·∿     LEGENDARY — Earn at least 1 badge from each of the 23 Word Turn engines (v1–v23)
arcane_opus               ◈·◉·◈         LEGENDARY — Earn arcane_complete + the arcane_session behavioral badge
```

### Mastery v23 — The Grand Archive (4)

```
archive_deep              ∿·∞·∿         EPIC      — 1,000+ distinct calendar days with at least one check-in
tome_of_ages              ●·∞·●         LEGENDARY — 200,000+ total journal words written
ancient_one               ╔═╗·◈         LEGENDARY — Account age of 8 years or more
twenty_three_registers    ◈·◈·●·∞·∿     COSMIC    — Earn at least 1 badge from all 23 Word Turn engines
```

### Secret Boss v20 — The Hidden Codex (3)

```
paracelsus_key            ∘→∞·■         RARE      — Write "paracelsus", "quinta essentia", or "sulfur mercury" in any entry
dee_cipher                ◈·∿·□         EPIC      — Write "john dee", "enochian", "angelic language", or "scrying mirror" in any entry
emerald_tablet            ∞·◈·∞         MYTHIC    — Write "emerald tablet", "hermes trismegistus", or "as above so below" in any entry
```

---

## 4. v34 — THE DREAM LABORATORY (new)

Theme: sleep science, dream-work and depth psychology as a self-care lab. Word turns reward
naming the state; calendar eggs honour Jung, Freud and Little Nemo; behavioral eggs reward
catching the dawn recall window and writing the long dream log.

### Word Turn v24 — The Dream Laboratory (12)

```
lucid_flicker             ∘·○·∘         UNCOMMON  — Write "lucid", "lucid dream", or "lucidity" in any entry
hypnagogic_edge           ░→▒           RARE      — Write "hypnagogic", "hypnopompic", "edge of sleep", or "drifting off" in any entry
dream_logged              ○·≈·○         UNCOMMON  — Write "dreamed", "dreamt", "had a dream", or "dream journal" in any entry
somatic_scan              ≈·◉·≈         UNCOMMON  — Write "somatic", "body scan", or "body awareness" in any entry
theta_wave                ∿·∿·∿         RARE      — Write "theta", "theta waves", or "theta state" in any entry
delta_deep                ▁▂▃           RARE      — Write "delta waves" or "deep sleep" in any entry
rem_cycle                 ◉·◉           UNCOMMON  — Write "REM", "REM sleep", or "rapid eye" in any entry
vision_seen               ◎·→           UNCOMMON  — Write "vision", "visions", or "vivid image" in any entry
subconscious_open         ▓·○·▓         EPIC      — Write "subconscious", "unconscious mind", or "below the surface" in any entry
nightmare_faced           ▓·×           RARE      — Write "nightmare", "night terror", or "bad dream" in any entry
insomnia_watch            ○·─·○         UNCOMMON  — Write "insomnia", "can't sleep", or "sleepless" in any entry
dreamscape_map            ◇·≋·◇         EPIC      — Write "dreamscape", "dream world", or "oneiric" in any entry
```

### Calendar v22 — The Dream Calendar (3)

```
jung_day                  ◈·▓           RARE      — Checked in on July 26 — Carl Jung born 1875
dream_book_day            ▒·○·▒         RARE      — Checked in on November 4 — The Interpretation of Dreams published 1899
nemo_day                  ○·≈·○         RARE      — Checked in on October 15 — Little Nemo in Slumberland debuts 1905
```

### Behavioral v21 — Dream Patterns (3)

```
dream_session             ◇·≈·◇         RARE      — Write 3+ Dream Laboratory (v24) trigger words in one journal entry
dawn_recall               ○·∿·○         RARE      — Check in between 04:00 and 06:59 local time — the dream-recall window
long_dream                ≈·◉·≈         EPIC      — Write a journal entry of 777 or more characters
```

### Achievement RPG v22 — The Dream Class (6)

```
dream_initiate            ∘·◇           COMMON    — Earn any 1 Dream Laboratory (v24) word turn badge
dream_class               ≈·◇           UNCOMMON  — Earn any 5 Dream Laboratory (v24) word turn badges
dream_complete            ≋·◇           LEGENDARY — Earn all 12 Dream Laboratory (v24) word turn badges
oneiric_arc               ◇·∞·◇         LEGENDARY — Earn dream_complete + all 3 Calendar v22 (Dream Calendar) badges
twenty_four_engines_arc   ◈·◈·●·∞·∿·◇   LEGENDARY — Earn at least 1 badge from each of the 24 Word Turn engines (v1–v24)
dream_opus                ◇·◉·◇         LEGENDARY — Earn dream_complete + the dream_session behavioral badge
```

### Mastery v24 — The Oneiric Archive (4)

```
dream_depth               ∿·◇·∿         EPIC      — 1,100+ distinct calendar days with at least one check-in
oneiric_archive           ●·◇·●         LEGENDARY — 250,000+ total journal words written
dream_elder               ╔═╗·◇         LEGENDARY — Account age of 9 years or more
twenty_four_registers     ◈·◈·●·∞·∿·◇   COSMIC    — Earn at least 1 badge from all 24 Word Turn engines
```

### Secret Boss v21 — The Sleep Vault (3)

```
jung_key                  ◈·▓·○         RARE      — Write "carl jung", "collective unconscious", or "archetype" in any entry
freud_couch               ▒·□·▒         EPIC      — Write "freud", "interpretation of dreams", or "id ego superego" in any entry
slumberland_gate          ○·∞·○         MYTHIC    — Write "slumberland", "little nemo", or "winsor mccay" in any entry
```

### Behavioral / time rules

```
dream_session   3+ distinct v24 words in one journal entry
dawn_recall     check-in 04:00–06:59 local (dream-recall window)
long_dream      journal entry >= 777 characters
arcane_session  3+ distinct v23 words in one journal entry
midnight_ritual check-in 00:01–00:59 local
long_spell      journal entry >= 666 characters
```

### Meta chain

```
arcane_initiate (1) → arcane_class (5) → arcane_complete (12) → arcane_opus (+arcane_session)
                                                          └→ alchemy_arc (+3 calendar)
twenty_three_engines_arc → twenty_three_registers [COSMIC]
dream_initiate  (1) → dream_class  (5) → dream_complete  (12) → dream_opus  (+dream_session)
                                                          └→ oneiric_arc (+3 calendar)
twenty_four_engines_arc  → twenty_four_registers [COSMIC]
```

---

## 5. ASCII EASTER EGG GALLERY — THE DREAM LABORATORY

```
┌─────────────────────────────────────────────────────────┐
│  BADGE UNLOCKED                                         │
│  ░→▒  HYPNAGOGIC EDGE  [RARE]                           │
│  ↳ The border between waking and sleep is the           │
│    strangest place a mind can stand.                    │
│                                                         │
│  ○·∞·○  SLUMBERLAND GATE  [MYTHIC] [HIDDEN]             │
│  ↳ Nemo falls out of bed at the end of every strip.     │
│    Wake up. Come back tomorrow.                         │
│                                                         │
│  ◈·◈·●·∞·∿·◇  TWENTY-FOUR REGISTERS  [COSMIC]           │
│  ↳ Water. Arcade. Radio. Biology. Codex. Cyberspace.    │
│    Hero. Arcane. Dream. The whole keyboard of the self. │
└─────────────────────────────────────────────────────────┘
```

---

## 6. FULL CODE-VERIFIED REGISTRY (697 badges)

Format: `id  symbol  RARITY  category`

```
milestone_7                 ∘             COMMON    milestone
milestone_30                ≈             UNCOMMON  milestone
milestone_100               ≋             EPIC      milestone
milestone_14                ∘∘            COMMON    milestone
milestone_21                ∘≈            UNCOMMON  milestone
milestone_50                ≈∘            RARE      milestone
milestone_60                ≈≈            RARE      milestone
milestone_90                ≋∘            EPIC      milestone
milestone_180               ≋≋            LEGENDARY milestone
milestone_365               ≋≋≋           LEGENDARY milestone
night_owl                   ◉             UNCOMMON  easter_egg
early_bird                  ∴             UNCOMMON  easter_egg
mirror_hour                 ⊡             EPIC      easter_egg
midnight_sigil              ◉             RARE      easter_egg
solstice                    ❋             RARE      easter_egg
equinox                     ○             RARE      easter_egg
lot_birthday                ◉             RARE      easter_egg
new_year_sage               ⊛             RARE      easter_egg
pi_day                      ∞             EPIC      easter_egg
palindrome_day              ◈             EPIC      easter_egg
full_moon                   ☽             RARE      easter_egg
friday_ritual               ▪·▪           UNCOMMON  easter_egg
silent_hour                 ─○─           UNCOMMON  easter_egg
ghost_protocol              ░░░           RARE      easter_egg
anniversary                 ≋             RARE      easter_egg
overclock                   ▒▒▒           EPIC      easter_egg
perfect_day                 ✦·✦           LEGENDARY easter_egg
ritual_keeper               ≈·≈           UNCOMMON  word_turn
breath_anchor               ∿·∿           UNCOMMON  word_turn
gratitude_node              ○·○           UNCOMMON  word_turn
aquatic_resonance           ≋·∿           UNCOMMON  word_turn
stargazer                   ✦·✧           UNCOMMON  word_turn
grounded_signal             —○—           UNCOMMON  word_turn
dream_log                   ◐·◐           UNCOMMON  word_turn
courage_pulse               ▲·▲           RARE      word_turn
heart_signal                ♡·♡           UNCOMMON  word_turn
the_quiet                   ·—·           UNCOMMON  word_turn
horizon_seeker              →·→           UNCOMMON  word_turn
meta_signal                 ◉·◉           MYTHIC    word_turn
reboot_sequence             ↺·↺           UNCOMMON  word_turn
not_lost_404                □□□           RARE      word_turn
signal_glitch               ▓░▓           UNCOMMON  word_turn
cosmic_twin                 ✦◉✦           MYTHIC    word_turn
quantum_observer            ◈·◈           RARE      word_turn
neural_architect            ≋≈≋           RARE      word_turn
code_witch                  ┤·├           UNCOMMON  word_turn
recharge_mode               ∼∼∼           UNCOMMON  word_turn
fuel_protocol               ■·■           UNCOMMON  word_turn
frequency                   ≈~≈           UNCOMMON  word_turn
kinetic_protocol            →→→           UNCOMMON  word_turn
solar_charge                ○∘○           UNCOMMON  word_turn
shadow_protocol             ▪▪▪           RARE      word_turn
phase_shift                 ≈→≋           UNCOMMON  word_turn
acceptance_node             ○—○           UNCOMMON  word_turn
present_moment              ·∘·           UNCOMMON  word_turn
cosmic_scale                ∞·∞           RARE      word_turn
vital_signal                ∘·∘           UNCOMMON  word_turn
pi_hour                     ∞∘            EPIC      easter_egg
error_hour                  □·□           EPIC      easter_egg
sequence_time               →∘→           RARE      easter_egg
lot_hour                    ≋◉            EPIC      easter_egg
quantum_leap                ◈             UNCOMMON  easter_egg
speedrun                    ▒▒▒           RARE      easter_egg
system_op                   ≋◉            EPIC      easter_egg
commander_data              ◉             LEGENDARY easter_egg
sage_mode                   ∞             LEGENDARY easter_egg
pattern_balanced            ∿—∿           RARE      pattern
pattern_flow                ≈○≈           RARE      pattern
pattern_consistent          —○—           RARE      pattern
pattern_reflective          ○◐○           RARE      pattern
pattern_explorer            ○∴○           RARE      pattern
digital_symmetry            ⊡·⊡           EPIC      easter_egg
seq_boot                    →∘→           RARE      easter_egg
palindrome_time             ◈·◈           EPIC      easter_egg
tau_signal                  ∞·∘           RARE      easter_egg
nine_lives                  ◉×◉           RARE      easter_egg
hex_hour                    ▒·▒           RARE      easter_egg
final_frame                 ◈—◈           EPIC      easter_egg
year_signal                 ≋·◉           EPIC      easter_egg
signal_wars                 ⊛·⊛           RARE      easter_egg
prog_day                    □∘□           RARE      easter_egg
ada_protocol                ∞·∞           EPIC      easter_egg
groundhog_loop              ↺·↺           UNCOMMON  easter_egg
binary_day                  1·0           RARE      easter_egg
fibonacci_day               ∗→∗           RARE      easter_egg
night_scribe                ◐·◐           UNCOMMON  easter_egg
epic_transmission           ▒▒▒           RARE      easter_egg
perfect_week                ✦✦✦           LEGENDARY easter_egg
analog_reboot               ↺≋↺           EPIC      easter_egg
deep_scribe                 ≋·≋           RARE      easter_egg
phoenix_streak              ∴→∘           EPIC      easter_egg
time_anchor                 ⊡·⊡           LEGENDARY easter_egg
solitude_mode               ∘—∘           UNCOMMON  word_turn
wonder_protocol             ○·∗           UNCOMMON  word_turn
phoenix_sequence            ∴→∘           RARE      word_turn
alignment_lock              ─○─           UNCOMMON  word_turn
witness_log                 ◯·◯           UNCOMMON  word_turn
orbital_pattern             ○→○           UNCOMMON  word_turn
forge_protocol              ■·■           RARE      word_turn
neuro_link                  ≋·—           UNCOMMON  word_turn
photon_signal               ○—○           UNCOMMON  word_turn
field_charge                ∿→∿           UNCOMMON  word_turn
voyage_mode                 →·∗           UNCOMMON  word_turn
gravity_lock                ≋·■           RARE      word_turn
surrender_signal            ∿·∿           RARE      word_turn
restore_protocol            ○→●           UNCOMMON  word_turn
anchor_lock                 ─▪─           UNCOMMON  word_turn
threshold_gate              ╞═╡           RARE      word_turn
emergence_sequence          ∘→≈           UNCOMMON  word_turn
exhale_wave                 ≋·∿           UNCOMMON  word_turn
clear_field                 □·□           UNCOMMON  word_turn
rise_signal                 ∘↑∘           UNCOMMON  word_turn
presence_core               ●·●           UNCOMMON  word_turn
bold_protocol               ▶·▶           UNCOMMON  word_turn
trust_lock                  ○═○           UNCOMMON  word_turn
shift_sequence              →∘→           UNCOMMON  word_turn
interstellar                ∗×∗           LEGENDARY easter_egg
deep_narrator               ≋≋·≋≋         LEGENDARY easter_egg
signal_master               ◉·◈·◉         EPIC      easter_egg
word_master                 ▒→▒           RARE      easter_egg
epoch_operator              ∞·◉           LEGENDARY easter_egg
time_collector              ⊡·⊡·⊡         EPIC      easter_egg
memory_keeper_30            ≋·≋           RARE      easter_egg
word_collector              ◇→◇           EPIC      easter_egg
i_am_lot                    ◉◉◉           MYTHIC    secret_boss
malibu                      ∘◉∘           MYTHIC    secret_boss
perfect_month               ✦●✦           MYTHIC    secret_boss
the_cat_knows               ∗◉∗           MYTHIC    secret_boss
key_code                    ▒→▒           RARE      secret_boss
five_years                  ≋≋≋·≋         COSMIC    secret_boss
signal_keeper               ◇             RARE      achievement_rpg
word_weaver                 ≈·≋           UNCOMMON  achievement_rpg
full_spectrum               ◆             EPIC      achievement_rpg
truth_forge                 ■             UNCOMMON  achievement_rpg
inner_compass               ○             UNCOMMON  achievement_rpg
perfect_architect           ╔═╗           LEGENDARY achievement_rpg
first_signal                ∘             COMMON    achievement_rpg
planner_class               ○             COMMON    achievement_rpg
dual_channel                ≈≋            UNCOMMON  achievement_rpg
mood_master                 ·             UNCOMMON  achievement_rpg
body_keeper                 ≈             UNCOMMON  achievement_rpg
community_builder           ∘→∘           UNCOMMON  achievement_rpg
word_merchant               ◇             RARE      achievement_rpg
full_presence_wk            ≋             EPIC      achievement_rpg
time_lord                   ⊡             EPIC      achievement_rpg
multi_tongue                ≈             RARE      achievement_rpg
signal_economist            ○             UNCOMMON  achievement_rpg
lore_completionist          ◆             LEGENDARY achievement_rpg
infinite_archive            ≋≋≋≋          LEGENDARY achievement_rpg
word_sovereign              ◉·∞·◉         LEGENDARY achievement_rpg
lore_keeper                 ▒→▒→▒         EPIC      achievement_rpg
century_architect           ∞·∞·∞         LEGENDARY achievement_rpg
void_master                 ░▒▓           RARE      secret_boss
founders_guard              ◉≋◉           MYTHIC    secret_boss
deep_thought                ∞·≋           RARE      secret_boss
loot_drop                   ◇·◇           UNCOMMON  word_turn
boss_encounter              ▲·▲           UNCOMMON  word_turn
save_state                  ⊡→⊡           COMMON    word_turn
respawn_point               ◈→○           UNCOMMON  word_turn
grind_mode                  ▒→▒           COMMON    word_turn
level_gained                ∘↑∘           COMMON    word_turn
quest_log                   →·∗           UNCOMMON  word_turn
potion_protocol             ○·≋           UNCOMMON  word_turn
dungeon_cleared             ░▒▓           RARE      word_turn
armor_up                    ╔·╗           UNCOMMON  word_turn
stealth_mode                ·—·           UNCOMMON  word_turn
rogue_state                 ─∘─           RARE      word_turn
deep_night                  ·∘·           UNCOMMON  easter_egg
midday_signal               ─○─           UNCOMMON  easter_egg
liminal_hour                ∘·≈           RARE      easter_egg
sacred_triple               ∘∘∘           RARE      easter_egg
dos_day                     ○═○           UNCOMMON  easter_egg
eleven_eleven               ···∘          RARE      easter_egg
march_protocol              ─∘─           UNCOMMON  easter_egg
three_week_arc              ≋·≈           RARE      easter_egg
dawn_runner                 ∴·∴           UNCOMMON  easter_egg
weekend_wrnr                ─●─           EPIC      easter_egg
compile_run                 >·<           UNCOMMON  word_turn
execute_path                →→>           UNCOMMON  word_turn
buffer_flush                ▒→□           COMMON    word_turn
stack_clear                 ▓·▓           UNCOMMON  word_turn
patch_applied               □→■           COMMON    word_turn
fork_event                  <·>           UNCOMMON  word_turn
terminal_session            ─▓─           UNCOMMON  word_turn
null_pointer                ○·○           RARE      word_turn
seed_planted                ∘·∗           COMMON    word_turn
loop_detected               ↺·↺           UNCOMMON  word_turn
root_access                 ▒◉▒           RARE      word_turn
debug_mode_badge            □░□           UNCOMMON  word_turn
clock_forty_two             ∞·∘           RARE      easter_egg
noon_kernel                 ─○─           UNCOMMON  easter_egg
byte_time                   ◉◉            UNCOMMON  easter_egg
stack_mirror                ·∘·           UNCOMMON  easter_egg
towel_day                   ∞·∞           RARE      easter_egg
cosmo_founding              ◉∘◉           RARE      easter_egg
halloween_protocol          ░▒▓           UNCOMMON  easter_egg
triple_session              ▓·▓·▓         RARE      easter_egg
cron_job                    ⊡·⊡           EPIC      easter_egg
lucky_return                ↺◈↺           UNCOMMON  easter_egg
polyglot                    ≈·≋           LEGENDARY achievement_rpg
boss_slayer                 ▲·◉           EPIC      achievement_rpg
combo_master                ×7            EPIC      achievement_rpg
silent_novelist             ≋·≋           RARE      achievement_rpg
calendar_pilgrim            ◈·○           UNCOMMON  achievement_rpg
signal_marathon             ≋≋→           EPIC      achievement_rpg
novelist                    ∞·≋·∞         LEGENDARY achievement_rpg
triennial                   ≋·≋·≋         LEGENDARY achievement_rpg
pattern_master              ∿≈∿           EPIC      achievement_rpg
mainframe_access            ▒◉▒           MYTHIC    achievement_rpg
cosmo_vigil                 ◉∘◉           MYTHIC    secret_boss
the_answer_is_words         ∞·≋           RARE      secret_boss
welcome_back_program        ↺≋↺           LEGENDARY secret_boss
coin_dropped                ○→◉           UNCOMMON  word_turn
pixel_recognized            ▒·▒           UNCOMMON  word_turn
sprite_active               ∘·>           UNCOMMON  word_turn
score_logged                ▓→∞           UNCOMMON  word_turn
life_remaining              ◉·◉           UNCOMMON  word_turn
input_received              ↑↓←→          RARE      word_turn
signal_blip                 ·○·           UNCOMMON  word_turn
continue_selected           →·→           UNCOMMON  word_turn
high_signal                 ∗·∗           UNCOMMON  word_turn
reset_protocol              ↺·○           UNCOMMON  word_turn
quarter_offered             ○·≋           UNCOMMON  word_turn
cheat_code_entered          ↑↑↓↓          RARE      word_turn
lucky_seven                 ∗·∗·∗         UNCOMMON  easter_egg
mirror_play                 ─◐─           RARE      easter_egg
neon_stack                  ▒·▒           RARE      easter_egg
four_aces                   ◆◆◆◆          EPIC      easter_egg
new_year_sig                ○→∞           UNCOMMON  easter_egg
sonic_day                   →→→◉          RARE      easter_egg
winter_code                 ░∘░           UNCOMMON  easter_egg
perfect_bday                ✦·◉·✦         EPIC      easter_egg
high_score_badge            ▓→∗           RARE      easter_egg
extra_life                  ◉→○           RARE      easter_egg
first_quarter               ○→◉           UNCOMMON  achievement_rpg
insert_coin_badge           ↺·○           RARE      achievement_rpg
arcade_champion             ≈·≋           LEGENDARY achievement_rpg
game_over_retry             ◐→◆           EPIC      achievement_rpg
combo_seven                 ∗·×7          LEGENDARY achievement_rpg
world_builder               ≋≋≋           EPIC      achievement_rpg
initials_on_board           A·A·A         LEGENDARY achievement_rpg
credit_feed                 ▓▓▓→          EPIC      achievement_rpg
speedrun_record             ≋→∞           LEGENDARY achievement_rpg
game_complete               ∞◉∞           COSMIC    achievement_rpg
player_one                  ▓→◉           RARE      secret_boss
birthday_perfect            ✦◉✦           MYTHIC    secret_boss
one_up                      ◉·↑           UNCOMMON  secret_boss
spell_cast                  ∗·∗           UNCOMMON  word_turn
cast_signal                 →·∗           UNCOMMON  word_turn
invoked                     ◉→◉           UNCOMMON  word_turn
arcane_entry                ≈·◈           RARE      word_turn
sigil_drawn                 ∗—∗           RARE      word_turn
tome_keeper                 ║·║           UNCOMMON  word_turn
grimoire_open               ▒·░           RARE      word_turn
ward_active                 □·▪           UNCOMMON  word_turn
mana_check                  ∿·∿           UNCOMMON  word_turn
familiar_bond               ∗◉∗           UNCOMMON  word_turn
chapter_mark                ─║─           UNCOMMON  word_turn
verse_logged                ≈·≈           UNCOMMON  word_turn
dawn_gate                   ∘·∘           UNCOMMON  easter_egg
noon_fold                   ─◐─           RARE      easter_egg
evening_prime               ◈·◈           UNCOMMON  easter_egg
night_mirror                ▒—▒           RARE      easter_egg
turing_day                  ∞·∘           RARE      easter_egg
moon_landing                ○·∗           UNCOMMON  easter_egg
sputnik_signal              ·∘·           RARE      easter_egg
dawn_twin                   ∘—○—∘         RARE      easter_egg
year_first                  ○→∗           UNCOMMON  easter_egg
echo_session                ◐·◐           RARE      easter_egg
spell_caster                ∗·∗           UNCOMMON  achievement_rpg
grimoire_complete           ▒·░           RARE      achievement_rpg
incantation_arc             ≈·◈           EPIC      achievement_rpg
all_time_engines            ∞·∗           LEGENDARY achievement_rpg
ten_tongues                 ◉·◈·◉         LEGENDARY achievement_rpg
convergence_caster          ∗→◉           EPIC      achievement_rpg
sigil_keeper                A·∗·A         LEGENDARY achievement_rpg
ancient_record              ∞·∞·∞         LEGENDARY achievement_rpg
word_archmage               ◈·∿·◈         LEGENDARY achievement_rpg
cosmo_gate_keeper           ∗◉∗·◉         MYTHIC    secret_boss
archmage                    ≈◉≈           RARE      secret_boss
dual_founding               ◉·◉           EPIC      secret_boss
recursive                   ∞◉∞           MYTHIC    secret_boss
nav_drift                   ···→          COMMON    word_turn
nav_vector                  ↗·↗           UNCOMMON  word_turn
nav_bearing                 ──►           COMMON    word_turn
nav_waypoint                ◈·→           UNCOMMON  word_turn
nav_chart                   ▦·▦           COMMON    word_turn
nav_magnetic                N·▲           UNCOMMON  word_turn
nav_meridian                |·|           RARE      word_turn
nav_course                  ——→           COMMON    word_turn
nav_heading                 ▲·▲           COMMON    word_turn
nav_landmark                ◆·○           UNCOMMON  word_turn
nav_navigate                ◌·◉           COMMON    word_turn
nav_compass                 ◎·N           UNCOMMON  word_turn
afternoon_mirror            ◑—◑           UNCOMMON  easter_egg
navigator_dawn              ▲·∘           RARE      easter_egg
answer_hour_v11             ∞·42          RARE      easter_egg
palindrome_check            ←◉→           UNCOMMON  easter_egg
voyager_day                 ∘···          RARE      easter_egg
navigators_day              ──→∞          UNCOMMON  easter_egg
leap_day                    ○+1           EPIC      easter_egg
compass_rose_badge          ◎·✦           EPIC      easter_egg
dead_reckoning_badge        ···→◉         RARE      easter_egg
star_fix_badge              ○·∗·○         RARE      easter_egg
first_fix                   ──►           COMMON    achievement_rpg
chart_begun                 ◈·→           UNCOMMON  achievement_rpg
atlas_complete              ▦·▦           RARE      achievement_rpg
navigator_class             ∘···          EPIC      achievement_rpg
eleven_engines              ◌·◉           LEGENDARY achievement_rpg
dead_reckoning_arc          ◆·○           EPIC      achievement_rpg
cartographer                ▲·▲           EPIC      achievement_rpg
long_voyage                 ——→∞          LEGENDARY achievement_rpg
all_engines_v10             ∞·◌           LEGENDARY achievement_rpg
complete_navigator          ◉·◉·◉         COSMIC    achievement_rpg
dead_reckoning_word         ···→◉         RARE      secret_boss
terra_incognita             ∞·○           EPIC      secret_boss
true_north                  N·▲           UNCOMMON  secret_boss
launch_confirmed            ↑·↑·◉         COMMON    word_turn
mission_active              ◉→∞           COMMON    word_turn
astronaut_mode              ○·∗·○         UNCOMMON  word_turn
capsule_entry               ─╗─           UNCOMMON  word_turn
telemetry_live              ▒·▒·▒         RARE      word_turn
countdown_initiated         3·2·1         UNCOMMON  word_turn
reentry_burn                ≋·∞·≋         RARE      word_turn
crew_signal                 ○·○·○         COMMON    word_turn
starship_mode               ≋→∞           RARE      word_turn
module_locked               ╔·╗           COMMON    word_turn
docking_complete            ◉=◉           UNCOMMON  word_turn
spacewalk_mode              ○·∗           RARE      word_turn
lucky_pair                  ∗·∗           UNCOMMON  easter_egg
vision_year                 ◎·◎           UNCOMMON  easter_egg
binary_triple               ○·○·○         RARE      easter_egg
signal_nine                 ─∘─           UNCOMMON  easter_egg
gagarin_day                 ↑·◉           RARE      easter_egg
zarya_signal                ═══◉          UNCOMMON  easter_egg
pluto_discovered            ○··           RARE      easter_egg
morning_mission             ∴·∴·∴         RARE      easter_egg
sustained_transmission      ≋≋≋           EPIC      easter_egg
rapid_orbit                 ○→○→○         RARE      easter_egg
launch_sequence             ↑·◉           COMMON    achievement_rpg
mission_underway            ◉→∞           UNCOMMON  achievement_rpg
mission_complete            ∞·◉·∞         LEGENDARY achievement_rpg
mission_control_access      ▒·▒           EPIC      achievement_rpg
explorer_class              ○·∗·○         EPIC      achievement_rpg
space_race_complete         ↑·○           LEGENDARY achievement_rpg
century_explorer            ◎·◎           EPIC      achievement_rpg
librarian_omega             ∞·≋·∞         LEGENDARY achievement_rpg
orbital_period              ○→○           LEGENDARY achievement_rpg
twelve_tongues              ◉·◈·◉         COSMIC    achievement_rpg
houston_signal              ·◉·           RARE      secret_boss
gagarin_echo                ↑·∘           RARE      secret_boss
sagan_protocol              ○·∞·○         EPIC      secret_boss
oracle_consulted            ◉⊡◉           RARE      word_turn
rune_detected               ∗·∗           UNCOMMON  word_turn
prophecy_logged             ∿→∿           RARE      word_turn
scroll_opened               ─□─           UNCOMMON  word_turn
signal_amplified            ≈▲≈           UNCOMMON  word_turn
relay_active                ◉→◉           COMMON    word_turn
encrypted_entry             ▓▓▓           RARE      word_turn
pulse_detected              ∘·∘·∘         COMMON    word_turn
cascade_event               ≋↓≋           UNCOMMON  word_turn
convergence_point           ←◉→           RARE      word_turn
sync_complete               ═══           UNCOMMON  word_turn
calibration_active          ▒═▒           RARE      word_turn
first_code                  ·◉·           COMMON    easter_egg
leet_hour                   ▒·▒·▒         RARE      easter_egg
quad_signal                 ○○○○          UNCOMMON  easter_egg
signal_gate                 ≈·≈           UNCOMMON  easter_egg
infinity_gate               ∞∞            RARE      easter_egg
mole_day                    ○·∞           RARE      easter_egg
world_water_day             ≈·≈·≈         UNCOMMON  easter_egg
full_stack_day              ■·□·○·∘       UNCOMMON  easter_egg
page_one                    ∘             COMMON    easter_egg
double_depth                ≋·≋           UNCOMMON  easter_egg
oracle_class                ◉⊡◉           UNCOMMON  achievement_rpg
oracle_complete             ◉·∞·◉         RARE      achievement_rpg
signal_library              □□□           UNCOMMON  achievement_rpg
oracle_reader               ◈·◈           RARE      achievement_rpg
fifteen_engines             ≋·◉           EPIC      achievement_rpg
oracle_council              ◉≈◉           EPIC      achievement_rpg
grand_master                ◉∞◉           LEGENDARY achievement_rpg
total_recall                ≋∞≋           LEGENDARY achievement_rpg
four_seasons                ○→≈→≋→∘       EPIC      achievement_rpg
signal_decade               ∞·∞           MYTHIC    achievement_rpg
the_answer                  ∞·42·∞        RARE      secret_boss
seldon_plan                 ≋·◉·≋         MYTHIC    secret_boss
big_crunch                  ○→·           EPIC      secret_boss
transmutation_event         ∴→∘           UNCOMMON  word_turn
crucible_forged             ≋·■           UNCOMMON  word_turn
distillation_complete       ∘↓∘           UNCOMMON  word_turn
catalyst_detected           ○→≋           UNCOMMON  word_turn
alloy_formed                ─∘─           UNCOMMON  word_turn
sublimation_signal          ∘↑∞           RARE      word_turn
prima_materia_word          ◉··           RARE      word_turn
magnum_opus                 ∞·∞           RARE      word_turn
elixir_found                ∘∿∘           UNCOMMON  word_turn
chrysalis_state             ○→◉           RARE      word_turn
refinement_active           ≋·≈           UNCOMMON  word_turn
annealed                    ─■─           RARE      word_turn
bard_signal                 ≈·≈           UNCOMMON  easter_egg
autumn_code                 ○→∘           UNCOMMON  easter_egg
tranquility_base            ○·∗           RARE      easter_egg
alchemist_session           ∴·≋           RARE      easter_egg
great_work_sequence         ≋·≋           RARE      easter_egg
night_alchemist             ∘·■           UNCOMMON  easter_egg
alchemist_entry             ∘→∘           COMMON    achievement_rpg
alchemist_class             ≈→≈           UNCOMMON  achievement_rpg
alchemist_complete          ≋→≋           EPIC      achievement_rpg
philosopher_stone_arch      ◉·∞           LEGENDARY achievement_rpg
twelve_engines_arc          ◈·◈           EPIC      achievement_rpg
opus_magnum_badge           ∞·◉·∞         LEGENDARY achievement_rpg
prima_materia_keeper        ◉··           EPIC      achievement_rpg
masterwork                  ∞·≋           LEGENDARY achievement_rpg
crucible_keeper_age         ≋≋·           LEGENDARY achievement_rpg
thirteen_tongues            ◈·≋           COSMIC    achievement_rpg
philosopher_stone_word      ≋·◉           RARE      secret_boss
prima_materia_signal_word   ◉··∞          EPIC      secret_boss
ouroboros                   ○→○           MYTHIC    secret_boss
entanglement_signal         ∞≈∞           RARE      word_turn
singularity_gate            ◉→∞           EPIC      word_turn
matrix_signal               ▒·▒           UNCOMMON  word_turn
cortex_online               ≋·≋           RARE      word_turn
hologram_projection         ∘·∘·∘         RARE      word_turn
uplink_active               ↑·∘           UNCOMMON  word_turn
grid_secured                ╔·╗           UNCOMMON  word_turn
override_sequence           →■→           RARE      word_turn
clone_signal                ◉≈◉           RARE      word_turn
bandwidth_open              ≈→≈           UNCOMMON  word_turn
synthetic_awareness         ○·◎           RARE      word_turn
cypher_unlocked             ▓→□           RARE      word_turn
tolkien_gate                ○→◉           EPIC      easter_egg
asimov_signal               ∞·∘           EPIC      easter_egg
bloomsday                   ≈·≈           RARE      easter_egg
quantum_session             ∞·≋           RARE      easter_egg
library_run                 ≋→∞           EPIC      easter_egg
deep_decoder                ▓→◉           RARE      easter_egg
quantum_entry               ∘→∞           COMMON    achievement_rpg
quantum_class               ≈→∞           UNCOMMON  achievement_rpg
quantum_complete            ≋→∞           LEGENDARY achievement_rpg
library_arc                 ∞·◈           LEGENDARY achievement_rpg
sixteen_engines_arc         ◈·◈·◈         LEGENDARY achievement_rpg
entangled_opus              ∞·◉·∞         LEGENDARY achievement_rpg
terminal_elder              ≋≋≋·          EPIC      achievement_rpg
grand_librarian             ∞·≋·∞         LEGENDARY achievement_rpg
system_architect_age        ╔═╗·∞         LEGENDARY achievement_rpg
sixteen_tongues             ◈·◈·≋         COSMIC    achievement_rpg
dune_signal                 ∘·◈           RARE      secret_boss
foundation_word             ≋·◉           EPIC      secret_boss
neuromancer_signal          ▓→◉           MYTHIC    secret_boss
neon_alive                  ≡·≡           UNCOMMON  word_turn
combo_keeper                ×·+           RARE      word_turn
highscore_day               ▲·▲·▲         RARE      word_turn
freeplay_mode               ○─○           UNCOMMON  word_turn
extralife_log               +·+           RARE      word_turn
speedrun_focus              ►►            RARE      word_turn
side_quest_filed            ◇·◇           UNCOMMON  word_turn
surge_detected              ∧→∧           UNCOMMON  word_turn
cartridge_nostalgia         █·▓           RARE      word_turn
continue_signal             ·►·           UNCOMMON  word_turn
joystick_held               ┼─┼           RARE      word_turn
checkpoint_saved            ≡►≡           RARE      word_turn
tetris_day                  ████          RARE      calendar
zelda_day                   ◆─◆           EPIC      calendar
pac_man_day                 ○··           EPIC      calendar
arcade_run                  ██·▲          EPIC      behavioral
quarter_drop                ¢·¢           RARE      behavioral
three_lives_left            ◆·■           RARE      behavioral
arcade_entry                ∘→▲           COMMON    achievement_rpg
arcade_class                ≈→▲           UNCOMMON  achievement_rpg
arcade_complete             ≋→▲           LEGENDARY achievement_rpg
neon_arc                    ▲·◈           LEGENDARY achievement_rpg
seventeen_engines_arc       ◈·◈·▲         LEGENDARY achievement_rpg
neon_opus                   ▲·◉·▲         LEGENDARY achievement_rpg
pixel_veteran               ▓▓▓─          EPIC      achievement_rpg
master_of_the_board         ▲·∞·▲         LEGENDARY achievement_rpg
long_run_operator           ╔═╗─▲         LEGENDARY achievement_rpg
seventeen_tongues           ◈·◈·▲         COSMIC    achievement_rpg
kojima_signal               ≡·◉           RARE      secret_boss
turing_key                  ◉·≡           EPIC      secret_boss
konami_code                 ↑↑↓↓          MYTHIC    secret_boss
frequency_held              ≋·≋·≋         RARE      word_turn
broadcast_live              ◉→◉→◉         RARE      word_turn
wavelength_match            ∿·∿           RARE      word_turn
antenna_raised              ↑·≡           UNCOMMON  word_turn
reception_strong            ≡≡→◉          RARE      word_turn
transmission_sent           ◉→∞           RARE      word_turn
tuned_in                    ○·≋           UNCOMMON  word_turn
channel_open                ≡·▒           UNCOMMON  word_turn
carrier_active              ∿→◉           UNCOMMON  word_turn
amplitude_rising            ▲·▲·▲         RARE      word_turn
interference_noted          ≋·✕·≋         RARE      word_turn
modulation_set              ≋·○·≋         RARE      word_turn
sputnik_day                 ∘·∘·∘         EPIC      calendar
arecibo_day                 ∞→∞           MYTHIC    calendar
pioneer_plaque              ○→∞           RARE      calendar
signal_peak                 ≋→∞           RARE      behavioral
midnight_broadcast          ◉·▒           RARE      behavioral
static_clear                ░→□·◉         RARE      behavioral
radio_entry                 ○→≋           COMMON    achievement
radio_class                 ≈→≋           UNCOMMON  achievement
radio_complete              ≋→∞·≋         LEGENDARY achievement
signal_arc                  ∞·◈·≋         LEGENDARY achievement
eighteen_engines_arc        ◈·◈·≋         LEGENDARY achievement
broadcast_opus              ≋·◉·∞         LEGENDARY achievement
signal_tower                ↑·≋·∞         EPIC      mastery
grand_broadcaster           ◉·∞·◉         LEGENDARY mastery
transmission_age            ∿→∞           LEGENDARY mastery
eighteen_frequencies        ◈·◈·≋·∞       COSMIC    mastery
sagan_signal                ∘·∞           RARE      secret_boss
tesla_current               ≋·◉           EPIC      secret_boss
arecibo_response            ∞·∞·∞         MYTHIC    secret_boss
pulse_signal                ∿·●           UNCOMMON  word_turn
cortisol_log                ∧·○           RARE      word_turn
circadian_gate              ○·◆·○         RARE      word_turn
rem_active                  ≋≋○           RARE      word_turn
dopamine_loop               ↺·◉           RARE      word_turn
serotonin_wave              ∿·∿·∿         RARE      word_turn
neuroplastic                ◈→◈           EPIC      word_turn
vagal_anchor                ○→≡           RARE      word_turn
cortex_engaged              ≋→◉           UNCOMMON  word_turn
endorphin_run               ►·◉           UNCOMMON  word_turn
rhythm_locked               ◆·◆·◆         UNCOMMON  word_turn
homeostasis                 ○·◎·○         RARE      word_turn
dna_day                     ∞·◈           EPIC      calendar_easter_egg
brain_day                   ◉·◉           RARE      calendar_easter_egg
darwin_manuscript           ∿→∞           EPIC      calendar_easter_egg
bio_session                 ◈·≋·◈         RARE      behavioral
morning_pulse               ∿·○           EPIC      behavioral
body_signal                 ●·≋·●         RARE      behavioral
bio_entry                   ∘→●           COMMON    achievement_rpg
bio_class                   ≈→●           UNCOMMON  achievement_rpg
bio_complete                ≋→●           LEGENDARY achievement_rpg
neural_arc                  ●·◈           LEGENDARY achievement_rpg
nineteen_engines_arc        ◈·◈·●         LEGENDARY achievement_rpg
bio_opus                    ●·◉·●         LEGENDARY achievement_rpg
long_signal                 ∿·∞           EPIC      mastery
body_of_work                ●·∞·●         LEGENDARY mastery
decade_operator             ╔═╗·●         LEGENDARY mastery
nineteen_registers          ◈·◈·●·∞       COSMIC    mastery
cajal_signal                ∿·◈           RARE      secret_boss
kandel_key                  ◈·◉           EPIC      secret_boss
ramachandran_rx             ◉·∿·◉         MYTHIC    secret_boss
asimov_protocol             ≋→◉           RARE      word_turn
dune_path                   ∿→≋           EPIC      word_turn
matrix_jack                 ◈·□           RARE      word_turn
neuromancer_run             ╬→◈           EPIC      word_turn
hitchhiker_42               ∞·42·∞        RARE      word_turn
orwell_log                  ■·●■          RARE      word_turn
bradbury_ember              ∿·■           RARE      word_turn
le_guin_left                ≈→○           EPIC      word_turn
dick_dream                  ◈·∿           RARE      word_turn
solaris_depth               ∿·◉           RARE      word_turn
octavia_seed                ○→◉           EPIC      word_turn
heinlein_grok               ∿·∘           RARE      word_turn
asimov_birthday             ∞·◉           EPIC      easter_egg
tolkien_day                 ≋·∴           RARE      easter_egg
sagan_cosmos                ∗·◉           RARE      easter_egg
page_turner                 ◈·≋           UNCOMMON  pattern
reader_session              ≋·○           RARE      pattern
long_read                   ≋≋·◉          EPIC      pattern
first_chapter               ∘→◈           COMMON    achievement_rpg
trilogy_complete            ≈→◈           UNCOMMON  achievement_rpg
library_complete            ≋→◈           LEGENDARY achievement_rpg
grand_codex                 ◈·◉           LEGENDARY achievement_rpg
twenty_engines_arc          ◈·◈·◈         LEGENDARY achievement_rpg
codex_opus                  ≋·◉·≋         LEGENDARY achievement_rpg
chapter_signal              ∿·∞·∿         EPIC      achievement_rpg
word_of_worlds              ●·∞·●         LEGENDARY achievement_rpg
elder_narrator              ╔═╗·◈         LEGENDARY achievement_rpg
twenty_registers            ◈·◈·◈·∞       COSMIC    achievement_rpg
borges_garden               ◈·∞           MYTHIC    secret_boss
calvino_cities              ≋·◈           EPIC      secret_boss
dick_signal                 □·◈·□         EPIC      secret_boss
matrix_code                 ▓→░           UNCOMMON  word_turn
cyberspace_open             ◈→█           UNCOMMON  word_turn
grok_complete               ∞·○           RARE      word_turn
ansible_link                ≡→≡           RARE      word_turn
spice_flow                  ◆·●           RARE      word_turn
golden_path                 →→◉           EPIC      word_turn
solaris_call                ○·≋·○         RARE      word_turn
foundation_key              ◇·◇           UNCOMMON  word_turn
neuromancer_jack            ░·◈           RARE      word_turn
replicant_wake              ◉→◉           RARE      word_turn
uplift_arc                  ▲·◉           EPIC      word_turn
left_hand                   ∞·○·∞         RARE      word_turn
asimov_day                  ◇·◉           RARE      easter_egg
dick_day                    ◉·◈           EPIC      easter_egg
dune_day                    ◆·□           EPIC      easter_egg
codex_session               ░·◈·░         RARE      pattern
deep_read                   ≋·█           RARE      pattern
night_operator              ○·▓·○         EPIC      pattern
codex_entry                 ∘→░           COMMON    achievement_rpg
codex_class                 ≈→░           UNCOMMON  achievement_rpg
codex_complete              ≋→░           LEGENDARY achievement_rpg
sci_fi_arc                  ░·◈           LEGENDARY achievement_rpg
twenty_one_engines_arc      ◈·◈·░         LEGENDARY achievement_rpg
cyberspace_opus             ░·◉·░         LEGENDARY achievement_rpg
epic_reader                 ≋·∞           EPIC      achievement_rpg
thousand_pages              ●·∞·░         LEGENDARY achievement_rpg
first_edition               ╔═╗·░         LEGENDARY achievement_rpg
twenty_one_registers        ◈·◈·░·∞       COSMIC    achievement_rpg
gibson_key                  ◈·░           RARE      secret_boss
dick_mirror                 ◉·▓           EPIC      secret_boss
lem_observer                ○·≋·█         MYTHIC    secret_boss
call_heard                  ∘→●           UNCOMMON  word_turn
threshold_crossed           ─→─           RARE      word_turn
mentor_arrived              ○·≋·○         UNCOMMON  word_turn
ordeal_survived             ◈·■           RARE      word_turn
elixir_claimed              ∘·●·∘         RARE      word_turn
shadow_met                  ▓·○           EPIC      word_turn
innermost_cave              █·∘·█         EPIC      word_turn
shapeshifter                ◈→◉           RARE      word_turn
herald_call                 ∿·●           UNCOMMON  word_turn
trickster_mode              ×·○           RARE      word_turn
ally_gained                 ○·◈·○         UNCOMMON  word_turn
return_road                 →·◉           RARE      word_turn
campbell_birthday           ◉·∿           EPIC      easter_egg
hobbit_day                  ○·◆           RARE      easter_egg
odyssey_day                 →·∞           RARE      easter_egg
hero_session                ◈·●·◈         RARE      pattern
long_quest                  ≋≋·◉          EPIC      pattern
threshold_moment            ─·○·─         RARE      pattern
quest_entry                 ∘→●           COMMON    achievement_rpg
quest_class                 ≈→●           UNCOMMON  achievement_rpg
quest_complete              ≋→●           LEGENDARY achievement_rpg
monomyth_arc                ●·◈           LEGENDARY achievement_rpg
twenty_two_engines_arc      ◈·◈·●         LEGENDARY achievement_rpg
hero_opus                   ●·◉·●         LEGENDARY achievement_rpg
odyssey_log                 ∿·∞·∿         EPIC      achievement_rpg
great_work                  ●·∞·●         LEGENDARY achievement_rpg
saga_age                    ╔═╗·●         LEGENDARY achievement_rpg
twenty_two_registers        ◈·◈·●·∞       COSMIC    achievement_rpg
tolkien_ring                ◆·∞·◆         RARE      secret_boss
odysseus_bow                →·∞·→         EPIC      secret_boss
gilgamesh_word              ∞·□·∞         MYTHIC    secret_boss
arcane_signal               ∿·◈·∿         UNCOMMON  word_turn
grimoire_read               ◆·□·◆         RARE      word_turn
incantation_cast            ○·≋·○         UNCOMMON  word_turn
ward_placed                 ─·◈·─         RARE      word_turn
transmute_active            ∘→◉           RARE      word_turn
sigil_carved                ◈·∞·◈         EPIC      word_turn
familiar_bound              ○·◆·○         UNCOMMON  word_turn
sanctum_found               █·∘·█         EPIC      word_turn
alchemy_process             ∘→●→∞         RARE      word_turn
cipher_broken               □·→·□         RARE      word_turn
rune_inscribed              ─·◆·─         UNCOMMON  word_turn
nexus_activated             ◉·◈·◉         EPIC      word_turn
alchemy_day                 ∘→●·∞         RARE      easter_egg
newton_stone                ∞·■·∞         RARE      easter_egg
dee_day                     ◈·∿·◈         RARE      easter_egg
arcane_session              ◈·≋·◈         RARE      pattern
midnight_ritual             ◉·─·◉         RARE      pattern
long_spell                  ≋·◆·≋         EPIC      pattern
arcane_initiate             ∘·◈           COMMON    achievement_rpg
arcane_class                ≈·◈           UNCOMMON  achievement_rpg
arcane_complete             ≋·◈           LEGENDARY achievement_rpg
alchemy_arc                 ◈·∞·◈         LEGENDARY achievement_rpg
twenty_three_engines_arc    ◈·◈·●·∞·∿     LEGENDARY achievement_rpg
arcane_opus                 ◈·◉·◈         LEGENDARY achievement_rpg
archive_deep                ∿·∞·∿         EPIC      achievement_rpg
tome_of_ages                ●·∞·●         LEGENDARY achievement_rpg
ancient_one                 ╔═╗·◈         LEGENDARY achievement_rpg
twenty_three_registers      ◈·◈·●·∞·∿     COSMIC    achievement_rpg
paracelsus_key              ∘→∞·■         RARE      secret_boss
dee_cipher                  ◈·∿·□         EPIC      secret_boss
emerald_tablet              ∞·◈·∞         MYTHIC    secret_boss
lucid_flicker               ∘·○·∘         UNCOMMON  word_turn
hypnagogic_edge             ░→▒           RARE      word_turn
dream_logged                ○·≈·○         UNCOMMON  word_turn
somatic_scan                ≈·◉·≈         UNCOMMON  word_turn
theta_wave                  ∿·∿·∿         RARE      word_turn
delta_deep                  ▁▂▃           RARE      word_turn
rem_cycle                   ◉·◉           UNCOMMON  word_turn
vision_seen                 ◎·→           UNCOMMON  word_turn
subconscious_open           ▓·○·▓         EPIC      word_turn
nightmare_faced             ▓·×           RARE      word_turn
insomnia_watch              ○·─·○         UNCOMMON  word_turn
dreamscape_map              ◇·≋·◇         EPIC      word_turn
jung_day                    ◈·▓           RARE      easter_egg
dream_book_day              ▒·○·▒         RARE      easter_egg
nemo_day                    ○·≈·○         RARE      easter_egg
dream_session               ◇·≈·◇         RARE      pattern
dawn_recall                 ○·∿·○         RARE      pattern
long_dream                  ≈·◉·≈         EPIC      pattern
dream_initiate              ∘·◇           COMMON    achievement_rpg
dream_class                 ≈·◇           UNCOMMON  achievement_rpg
dream_complete              ≋·◇           LEGENDARY achievement_rpg
oneiric_arc                 ◇·∞·◇         LEGENDARY achievement_rpg
twenty_four_engines_arc     ◈·◈·●·∞·∿·◇   LEGENDARY achievement_rpg
dream_opus                  ◇·◉·◇         LEGENDARY achievement_rpg
dream_depth                 ∿·◇·∿         EPIC      achievement_rpg
oneiric_archive             ●·◇·●         LEGENDARY achievement_rpg
dream_elder                 ╔═╗·◇         LEGENDARY achievement_rpg
twenty_four_registers       ◈·◈·●·∞·∿·◇   COSMIC    achievement_rpg
jung_key                    ◈·▓·○         RARE      secret_boss
freud_couch                 ▒·□·▒         EPIC      secret_boss
slumberland_gate            ○·∞·○         MYTHIC    secret_boss
```

---

## 7. NEXT

```
□ Badge Engine v35 — candidate: THE KITCHEN LAB (ritual meals/tea/fasting/hydration)
□ Fix 32 legacy badges whose category is outside the union type
□ Fix pre-existing 'ocean_wave' BadgeType error (badges.ts)
□ Add a CI script that regenerates this registry count from badges.ts
```

*LOT Systems Corporation — LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024*
