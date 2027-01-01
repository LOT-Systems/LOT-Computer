/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Badge System for LOT — Dual Theme Support
 *
 * Two parallel systems representing spiritual growth:
 *
 * 1. WATER (Aquatic Evolution): ∘ ⟶ ≈ ⟶ ≋
 *    ↳ Growth through natural cycles, like water flowing
 *
 * 2. ARCHITECTURE (Box Drawing): ├─ ⟶ ╞═╡ ⟶ ║·║
 *    ↳ Structural building and growth, construction of self
 *
 * Users can choose their preferred metaphor for growth.
 * Displayed in dedicated "Level:" field in Public Profile.
 *
 * Progression: ▸ milestone_7 → milestone_30 → milestone_100
 */

export type BadgeTheme = 'water' | 'architecture'

export type BadgeType =
  // ── Core milestones (Water ↳ Architecture) ──────────────────────────────
  | 'milestone_7'       // ∘ Droplet    → ├─ Foundation
  | 'milestone_30'      // ≈ Wave       → ╞═╡ Structure
  | 'milestone_100'     // ≋ Current    → ║·║ Architecture
  // ── Extended milestones ─────────────────────────────────────────────────
  | 'milestone_14'      // ∘∘ Twin Drop → ├┼ Load-Bearing
  | 'milestone_21'      // ∘≈ Proto-Wave→ ├═ Deep Foundation
  | 'milestone_50'      // ≈∘ Mid-Current→ ╞══ Mid-Structure
  | 'milestone_60'      // ≈≈ Dual Wave → ╞═══ Master Frame
  | 'milestone_90'      // ≋∘ Deep Reach→ ║═ Inner Wall
  | 'milestone_180'     // ≋≋ Voyager   → ║╞║ Wing
  | 'milestone_365'     // ≋≋≋ Long Count→ ╔═╗ Citadel (LEGENDARY)
  // ── Easter egg — time-based v1 ──────────────────────────────────────────
  | 'night_owl'         // ◉  Check in 01:00–04:00 AM
  | 'early_bird'        // ∴  Check in 05:00–06:00 AM
  | 'mirror_hour'       // ⊡  Check in at 11:11
  | 'midnight_sigil'    // ◉  Answer at exactly 00:00
  // ── Easter egg — time-based v2 (Sci-Fi Arcade) ──────────────────────────
  | 'pi_hour'           // ∞∘  Check in at 3:14 AM
  | 'error_hour'        // □·□  Check in at 4:04 AM
  | 'sequence_time'     // →∘→  Check in at 12:34
  | 'lot_hour'          // ≋◉  Check in at 04:07 (LOT founding hour)
  // ── Easter egg — calendar ───────────────────────────────────────────────
  | 'solstice'          // ❋  June 21 or Dec 21
  | 'equinox'           // ○  March 20 or Sept 22
  | 'lot_birthday'      // ◉  April 7 (LOT founding)
  | 'new_year_sage'     // ⊛  January 1
  | 'pi_day'            // ∞  March 14
  | 'palindrome_day'    // ◈  Any palindrome date
  | 'full_moon'         // ☽  Calendar full moon
  | 'friday_ritual'     // ▪·▪ Four consecutive Fridays
  // ── Easter egg — behavioral ─────────────────────────────────────────────
  | 'silent_hour'       // ─○─ 24h absence then return
  | 'ghost_protocol'    // ░░░ 7-day absence then return
  | 'anniversary'       // ≋  Account signup anniversary
  | 'overclock'         // ▒▒▒ 20+ activities in one day
  | 'perfect_day'       // ✦·✦ All combos in one day
  // ── Word turn badges v1 ─────────────────────────────────────────────────
  | 'ritual_keeper'     // ≈·≈  "ritual" detected in text
  | 'breath_anchor'     // ∿·∿  "breathe" / "breathing"
  | 'gratitude_node'    // ○·○  "grateful" / "gratitude"
  | 'aquatic_resonance' // ≋·∿  "ocean" / "water"
  | 'stargazer'         // ✦·✧  "stars" / "cosmos"
  | 'grounded_signal'   // —○—  "home"
  | 'dream_log'         // ◐·◐  "dream" / "dreaming"
  | 'courage_pulse'     // ▲·▲  "pain" / "difficult"
  | 'heart_signal'      // ♡·♡  "love" / "heart"
  | 'the_quiet'         // ·—·  "silence" / "quiet"
  | 'horizon_seeker'    // →·→  "future" / "tomorrow"
  | 'meta_signal'       // ◉·◉  "LOT" in answer (MYTHIC)
  // ── Word turn badges v2 — Sci-Fi Arcade Expansion ────────────────────────
  | 'reboot_sequence'   // ↺·↺  "reboot" / "restart"
  | 'not_lost_404'      // □□□  "404"
  | 'signal_glitch'     // ▓░▓  "glitch"
  | 'cosmic_twin'       // ✦◉✦  "COSMO" in answer (ULTRA-RARE)
  | 'quantum_observer'  // ◈·◈  "quantum"
  | 'neural_architect'  // ≋≈≋  "neural"
  | 'code_witch'        // ┤·├  "code"
  | 'recharge_mode'     // ∼∼∼  "sleep" / "rest"
  | 'fuel_protocol'     // ■·■  "coffee" / "tea"
  | 'frequency'         // ≈~≈  "music"
  | 'kinetic_protocol'  // →→→  "run" / "walk"
  | 'solar_charge'      // ○∘○  "sun" / "light"
  | 'shadow_protocol'   // ▪▪▪  "fear" / "scared"
  | 'phase_shift'       // ≈→≋  "change"
  | 'acceptance_node'   // ○—○  "accept" / "let go"
  | 'present_moment'    // ·∘·  "now" / "moment"
  | 'cosmic_scale'      // ∞·∞  "universe" / "cosmos"
  | 'vital_signal'      // ∘·∘  "alive"
  // ── Mastery tier achievements (Sci-Fi Arcade) ────────────────────────────
  | 'quantum_leap'      // ◈  First check-in after 30+ day gap
  | 'speedrun'          // ▒▒▒  5 check-ins within 60 min
  | 'system_op'         // ≋◉  All 7 CQGS modules used in 7 days
  | 'commander_data'    // ◉  500 memory questions answered
  | 'sage_mode'         // ∞  Reach Level 90+
  // ── Oceanic Mayan pattern badges ────────────────────────────────────────
  | 'pattern_balanced'  // ∿—∿  All planner dimensions used evenly
  | 'pattern_flow'      // ≈○≈  4+ widgets in one session
  | 'pattern_consistent'// —○—  Regular same-time engagement
  | 'pattern_reflective'// ○◐○  5+ memory answers in one day
  | 'pattern_explorer'  // ○∴○  5+ diverse widget options tried
  // ── Easter egg — time-based v5 (Mirror & Math) ──────────────────────────────
  | 'digital_symmetry'   // ⊡·⊡  Check in at 10:10
  | 'seq_boot'           // →∘→  Check in at 01:23
  | 'palindrome_time'    // ◈·◈  Check in at 21:12
  | 'tau_signal'         // ∞·∘  Check in at 06:28 (τ ≈ 6.28)
  // ── Easter egg — time-based v6 (Infinite Loop) ──────────────────────────────
  | 'nine_lives'         // ◉×◉  Check in at 09:09
  | 'hex_hour'           // ▒·▒  Check in at 16:16 (0x10:0x10)
  | 'final_frame'        // ◈—◈  Check in at 23:59
  | 'year_signal'        // ≋·◉  Check in at 20:26 (founding year)
  // ── Easter egg — calendar v4 (Nerd & Cosmic) ────────────────────────────────
  | 'signal_wars'        // ⊛·⊛  May 4 — Star Wars Day
  | 'prog_day'           // □∘□  Sep 12–13 — Programmers' Day (day 256)
  | 'ada_protocol'       // ∞·∞  Dec 9 — Ada Lovelace Day
  // ── Easter egg — calendar v5 ────────────────────────────────────────────────
  | 'groundhog_loop'     // ↺·↺  Feb 2 — Groundhog Day
  | 'binary_day'         // 1·0  Oct 10 — Binary Day
  | 'fibonacci_day'      // ∗→∗  Nov 23 — Fibonacci Day (1,1,2,3)
  // ── Easter egg — behavioral v4 (Deep Archive) ───────────────────────────────
  | 'night_scribe'       // ◐·◐  Journal entry after 23:30
  | 'epic_transmission'  // ▒▒▒  1,000+ char memory answer
  | 'perfect_week'       // ✦✦✦  7 consecutive Perfect Days
  | 'analog_reboot'      // ↺≋↺  Return after 180+ day gap
  // ── Easter egg — behavioral v5 ──────────────────────────────────────────────
  | 'deep_scribe'        // ≋·≋  Journal entry ≥500 chars
  | 'phoenix_streak'     // ∴→∘  Rebuild streak after breaking it
  | 'time_anchor'        // ⊡·⊡  Same clock hour 14 consecutive days
  // ── Word turn badges v5 — Signal Codex ──────────────────────────────────────
  | 'solitude_mode'      // ∘—∘  "solitude" detected in text
  | 'wonder_protocol'    // ○·∗  "wonder" detected in text
  | 'phoenix_sequence'   // ∴→∘  "phoenix" detected in text
  | 'alignment_lock'     // ─○─  "align" / "aligned" detected in text
  | 'witness_log'        // ◯·◯  "witness" detected in text
  | 'orbital_pattern'    // ○→○  "orbit" detected in text
  | 'forge_protocol'     // ■·■  "forge" detected in text
  | 'neuro_link'         // ≋·—  "mind" detected in text
  | 'photon_signal'      // ○—○  "light" detected in text
  | 'field_charge'       // ∿→∿  "energy" detected in text
  | 'voyage_mode'        // →·∗  "voyage" detected in text
  | 'gravity_lock'       // ≋·■  "gravity" detected in text
  // ── Word turn badges v6 — The Becoming Lexicon ──────────────────────────────
  | 'surrender_signal'   // ∿·∿  "surrender" detected in text
  | 'restore_protocol'   // ○→●  "restore" detected in text
  | 'anchor_lock'        // ─▪─  "anchor" detected in text
  | 'threshold_gate'     // ╞═╡  "threshold" detected in text
  | 'emergence_sequence' // ∘→≈  "emerge" detected in text
  | 'exhale_wave'        // ≋·∿  "exhale" detected in text
  | 'clear_field'        // □·□  "clear" detected in text
  | 'rise_signal'        // ∘↑∘  "rise" detected in text
  | 'presence_core'      // ●·●  "presence" detected in text
  | 'bold_protocol'      // ▶·▶  "bold" detected in text
  | 'trust_lock'         // ○═○  "trust" detected in text
  | 'shift_sequence'     // →∘→  "shift" detected in text
  // ── Mastery tier v4 — Final Frontier ────────────────────────────────────────
  | 'interstellar'       // ∗×∗  2,000 total check-ins (LEGENDARY)
  | 'deep_narrator'      // ≋≋·≋≋ Memory story 1,000+ words (LEGENDARY)
  | 'signal_master'      // ◉·◈·◉ 100+ distinct badge types earned (EPIC)
  | 'word_master'        // ▒→▒  30+ word-turn badge types triggered (RARE)
  // ── Mastery tier v5 — Infinite Loop ─────────────────────────────────────────
  | 'epoch_operator'     // ∞·◉  3,000 total check-ins (LEGENDARY)
  | 'time_collector'     // ⊡·⊡·⊡ All Time v1 badges earned (EPIC)
  | 'memory_keeper_30'   // ≋·≋  Memory answers on 30 distinct calendar days (RARE)
  | 'word_collector'     // ◇→◇  30+ distinct word-turn badge types (EPIC)
  // ── Secret Boss v4 — Founders' Layer ────────────────────────────────────────
  | 'i_am_lot'           // ◉◉◉  Write "I am LOT" in any answer (MYTHIC)
  | 'malibu'             // ∘◉∘  Write "Malibu" in any answer (MYTHIC)
  | 'perfect_month'      // ✦●✦  28 consecutive Perfect Days (MYTHIC)
  // ── Secret Boss v5 — Invisible Layer ────────────────────────────────────────
  | 'the_cat_knows'      // ∗◉∗  Write "Kuzya" in any entry (MYTHIC)
  | 'key_code'           // ▒→▒  Write "0451" in any entry (RARE)
  | 'five_years'         // ≋≋≋·≋  Account age ≥ 5 years (COSMIC)
  // ── Achievement RPG v2 — Story Arcs ─────────────────────────────────────────
  | 'signal_keeper'      // ◇  100+ memory answers (lifetime)
  | 'word_weaver'        // ≈·≋  20+ word-turn badge types triggered
  | 'full_spectrum'      // ◆  All 6 User Index dimensions scored in one week
  | 'truth_forge'        // ■  50+ journal entries (lifetime)
  | 'inner_compass'      // ○  25+ intention entries (lifetime)
  | 'perfect_architect'  // ╔═╗  All 14 Progressive Feature Unlocks activated
  // ── Achievement RPG v3 — Story Arcs ─────────────────────────────────────────
  | 'first_signal'       // ∘  10+ memory answers (lifetime)
  | 'planner_class'      // ○  10+ intention entries (lifetime)
  | 'dual_channel'       // ≈≋  Journal AND memory answer same week × 5
  | 'mood_master'        // ·  30+ mood entries (lifetime)
  | 'body_keeper'        // ≈  25+ self-care activity entries (lifetime)
  | 'community_builder'  // ∘→∘  50+ chat messages (lifetime)
  // ── Achievement RPG v4 — Veteran Arcs ───────────────────────────────────────
  | 'word_merchant'      // ◇  500+ total journal words
  | 'full_presence_wk'  // ≋  All 7 CQGS modules 7 days consecutive
  | 'time_lord'         // ⊡  All Time Easter Eggs v1–v3 earned
  | 'multi_tongue'      // ≈  Word-turn badges from all 7 engines
  | 'signal_economist'  // ○  30 consecutive days with check-in before 09:00
  | 'lore_completionist'// ◆  20+ distinct calendar easter eggs earned
  // ── Mastery Tier v6 — The Void Layer ────────────────────────────────────────
  | 'infinite_archive'  // ≋≋≋≋  5,000 total check-ins (LEGENDARY)
  | 'word_sovereign'    // ◉·∞·◉  50+ distinct word-turn badge types (LEGENDARY)
  | 'lore_keeper'       // ▒→▒→▒  Every calendar easter egg category v1–v6 (EPIC)
  | 'century_architect' // ∞·∞·∞  Same check-in hour 100 consecutive days (LEGENDARY)
  // ── Secret Boss v6 — The Void Tier ─────────────────────────────────────────
  | 'void_master'       // ░▒▓  Write "void" in 5 different answers (RARE)
  | 'founders_guard'    // ◉≋◉  Check in every April 7 for 3 years (ULTRA-RARE)
  | 'deep_thought'      // ∞·≋  Exact 42-day streak (RARE)
  // ── Word turn badges v7 — The Rogue Archive ─────────────────────────────────
  | 'loot_drop'         // ◇·◇  "loot" detected in text
  | 'boss_encounter'    // ▲·▲  "boss" detected in text
  | 'save_state'        // ⊡→⊡  "save" detected in text
  | 'respawn_point'     // ◈→○  "respawn" detected in text
  | 'grind_mode'        // ▒→▒  "grind" detected in text
  | 'level_gained'      // ∘↑∘  "level" detected in text
  | 'quest_log'         // →·∗  "quest" detected in text
  | 'potion_protocol'   // ○·≋  "potion" detected in text
  | 'dungeon_cleared'   // ░▒▓  "dungeon" detected in text
  | 'armor_up'          // ╔·╗  "armor" detected in text
  | 'stealth_mode'      // ·—·  "stealth" detected in text
  | 'rogue_state'       // ─∘─  "rogue" detected in text
  // ── Easter egg — time-based v7 (Pixel Hours) ─────────────────────────────────
  | 'deep_night'        // ·∘·  Check in at 02:02
  | 'midday_signal'     // ─○─  Check in at 14:14
  | 'liminal_hour'      // ∘·≈  Check in at 05:55
  | 'sacred_triple'     // ∘∘∘  Check in at 03:33
  // ── Easter egg — calendar v6 (The Hacker Calendar) ──────────────────────────
  | 'dos_day'           // ○═○  April 4 — 04/04
  | 'eleven_eleven'     // ···∘  November 11 — 11/11
  | 'march_protocol'    // ─∘─  March 1 — First of March
  // ── Easter egg — behavioral v6 (Endurance Signals) ──────────────────────────
  | 'three_week_arc'    // ≋·≈  21 consecutive journal days
  | 'dawn_runner'       // ∴·∴  3 pre-06:00 check-ins in one week
  | 'weekend_wrnr'      // ─●─  Perfect Day on both Sat + Sun same week
  // ── Word turn badges v8 — The Mainframe ──────────────────────────────────────
  | 'compile_run'       // >·<  "compile" detected in text
  | 'execute_path'      // →→>  "execute" detected in text
  | 'buffer_flush'      // ▒→□  "buffer" detected in text
  | 'stack_clear'       // ▓·▓  "stack" detected in text
  | 'patch_applied'     // □→■  "patch" detected in text
  | 'fork_event'        // <·>  "fork" detected in text
  | 'terminal_session'  // ─▓─  "terminal" detected in text
  | 'null_pointer'      // ○·○  "null" detected in text
  | 'seed_planted'      // ∘·∗  "seed" detected in text
  | 'loop_detected'     // ↺·↺  "loop" detected in text
  | 'root_access'       // ▒◉▒  "root" detected in text
  | 'debug_mode_badge'  // □░□  "debug" detected in text
  // ── Easter egg — time-based v8 (Clock Cycles) ───────────────────────────────
  | 'clock_forty_two'   // ∞·∘  Check in at 00:42
  | 'noon_kernel'       // ─○─  Check in at 12:00
  | 'byte_time'         // ◉◉  Check in at 08:08
  | 'stack_mirror'      // ·∘·  Check in at 17:17
  // ── Easter egg — calendar v7 (Sci-Fi Calendar) ──────────────────────────────
  | 'towel_day'         // ∞·∞  May 25 — Towel Day (Hitchhiker's Guide)
  | 'cosmo_founding'    // ◉∘◉  July 1 — COSMO® founding
  | 'halloween_protocol'// ░▒▓  October 31 — Halloween Protocol
  // ── Easter egg — behavioral v7 (Deep Patterns) ──────────────────────────────
  | 'triple_session'    // ▓·▓·▓  3+ journal entries in one day
  | 'cron_job'          // ⊡·⊡  Same exact clock minute 7 consecutive days
  | 'lucky_return'      // ↺◈↺  Return after exactly 7 days absence
  // ── Achievement RPG v5 — Origin Protocol ────────────────────────────────────
  | 'polyglot'          // ≈·≋  Earned badge from each of all 8 Word Turn engines
  | 'boss_slayer'       // ▲·◉  Earned any Secret Boss badge
  | 'combo_master'      // ×7  Achieved all combo levels x2–x7 at least once
  | 'silent_novelist'   // ≋·≋  1,000 total journal words
  | 'calendar_pilgrim'  // ◈·○  5+ distinct calendar easter eggs earned
  | 'signal_marathon'   // ≋≋→  60 consecutive days streak
  // ── Mastery Tier v7 — The Deep Archive ──────────────────────────────────────
  | 'novelist'          // ∞·≋·∞  10,000 total journal words (LEGENDARY)
  | 'triennial'         // ≋·≋·≋  Account age ≥ 3 years (LEGENDARY)
  | 'pattern_master'    // ∿≈∿  All 5 Oceanic Mayan Pattern badges earned (EPIC)
  | 'mainframe_access'  // ▒◉▒  Badges from all 8 Word Turn engines + all 7 Mastery Tiers (MYTHIC)
  // ── Secret Boss v7 — The Final Layer ────────────────────────────────────────
  | 'cosmo_vigil'       // ◉∘◉  Check in every July 1 for 2 consecutive years (ULTRA-RARE)
  | 'the_answer_is_words'// ∞·≋  Write exactly 42 words in a journal entry (RARE)
  | 'welcome_back_program'// ↺≋↺  Return after exactly 365 days of absence (LEGENDARY)
  // ── Word Turn v9 — The Arcade Cabinet ────────────────────────────────────────
  | 'coin_dropped'      // ○→◉  "coin" detected in text
  | 'pixel_recognized'  // ▒·▒  "pixel" detected in text
  | 'sprite_active'     // ∘·>  "sprite" detected in text
  | 'score_logged'      // ▓→∞  "score" detected in text
  | 'life_remaining'    // ◉·◉  "life" or "lives" detected in text
  | 'input_received'    // ↑↓←→ "joystick" detected in text
  | 'signal_blip'       // ·○·  "blip" detected in text
  | 'continue_selected' // →·→  "continue" detected in text
  | 'high_signal'       // ∗·∗  "high" detected in text
  | 'reset_protocol'    // ↺·○  "reset" detected in text
  | 'quarter_offered'   // ○·≋  "quarter" detected in text
  | 'cheat_code_entered'// ↑↑↓↓ "cheat" detected in text
  // ── Easter egg — time-based v9 (Power-Up Hours) ─────────────────────────────
  | 'lucky_seven'       // ∗·∗·∗  Check in at 07:00
  | 'mirror_play'       // ─◐─   Check in at 15:15
  | 'neon_stack'        // ▒·▒   Check in at 19:19
  | 'four_aces'         // ◆◆◆◆  Check in at 04:44
  // ── Easter egg — calendar v8 (Game Anniversaries) ────────────────────────────
  | 'new_year_sig'      // ○→∞  January 1 — New Year Signal
  | 'sonic_day'         // →→→◉ September 9 — Sonic Birthday
  | 'winter_code'       // ░∘░  December 25 — Holiday Protocol
  // ── Easter egg — behavioral v8 (Arcade Patterns) ────────────────────────────
  | 'perfect_bday'      // ✦·◉·✦  Perfect Day x7 on account anniversary
  | 'high_score_badge'  // ▓→∗   New personal longest-streak record
  | 'extra_life'        // ◉→○   Return after 7+ days, prior streak 30+
  // ── Achievement RPG v6 — Arcade Class ────────────────────────────────────────
  | 'quarter_drop'      // ○→◉  First easter egg unlocked (any type)
  | 'insert_coin_badge' // ↺·○  Return after 30+ consecutive days away
  | 'arcade_champion'   // ≈·≋  Earn badge from every Word Turn engine v1–v9
  | 'game_over_retry'   // ◐→◆  3 different return-after-absence badges
  | 'combo_seven'       // ∗·×7 x7 Perfect Day combo on 7 separate occasions
  | 'world_builder'     // ≋≋≋  Check in on 200+ distinct calendar dates
  // ── Mastery Tier v8 — Hall of Fame ───────────────────────────────────────────
  | 'initials_on_board' // A·A·A  300+ distinct badge types earned (LEGENDARY)
  | 'credit_feed'       // ▓▓▓→  3,000+ total XP earned (EPIC)
  | 'speedrun_record'   // ≋→∞   365-day streak completed (LEGENDARY)
  | 'game_complete'     // ∞◉∞   All achievement categories completed (COSMIC)
  // ── Secret Boss v8 — Arcade Final Boss ───────────────────────────────────────
  | 'player_one'        // ▓→◉  Write "player 1" or "player one" in journal (RARE)
  | 'birthday_perfect'  // ✦◉✦  Perfect Day x7 on April 7 — LOT founding (MYTHIC)
  | 'one_up'            // ◉·↑  Write "1up" or "1 UP" in journal (UNCOMMON)
  // ── Word Turn v10 — The Spell Book ───────────────────────────────────────
  | 'spell_cast'        // ∗·∗  "spell" detected in text
  | 'cast_signal'       // →·∗  "cast" detected in text
  | 'invoked'           // ◉→◉  "invoke" detected in text
  | 'arcane_entry'      // ≈·◈  "arcane" detected in text
  | 'sigil_drawn'       // ∗—∗  "sigil" detected in text
  | 'tome_keeper'       // ║·║  "tome" detected in text
  | 'grimoire_open'     // ▒·░  "grimoire" detected in text
  | 'ward_active'       // □·▪  "ward" detected in text
  | 'mana_check'        // ∿·∿  "mana" detected in text
  | 'familiar_bond'     // ∗◉∗  "familiar" detected in text
  | 'chapter_mark'      // ─║─  "chapter" detected in text
  | 'verse_logged'      // ≈·≈  "verse" detected in text
  // ── Easter egg — time v10 (Arcane Hours) ─────────────────────────────────
  | 'dawn_gate'         // ∘·∘  Check in at 06:06
  | 'noon_fold'         // ─◐─  Check in at 12:21
  | 'evening_prime'     // ◈·◈  Check in at 21:00
  | 'night_mirror'      // ▒—▒  Check in at 23:23
  // ── Easter egg — calendar v9 (Sci-Fi Literary Calendar) ──────────────────
  | 'turing_day'        // ∞·∘  June 23 — Alan Turing born 1912
  | 'moon_landing'      // ○·∗  July 20 — First lunar footprint 1969
  | 'sputnik_signal'    // ·∘·  October 4 — Sputnik launch 1957
  // ── Easter egg — behavioral v9 (Spellbound Patterns) ─────────────────────
  | 'dawn_twin'         // ∘—○—∘  Check in before 06:00 AND after 21:00 same day
  | 'year_first'        // ○→∗  First journal entry of a new calendar year
  | 'echo_session'      // ◐·◐  Two memory answers within 60 minutes
  // ── Achievement RPG v7 — The Caster Class ────────────────────────────────
  | 'spell_caster'      // ∗·∗  Earn any 5 Word Turn v10 badges
  | 'grimoire_complete' // ▒·░  Earn all 12 Word Turn v10 badges
  | 'incantation_arc'   // ≈·◈  200+ words/day for 5 consecutive days
  | 'all_time_engines'  // ∞·∗  1 badge from each of all 10 Time EE sets
  | 'ten_tongues'       // ◉·◈·◉  1 badge from each of all 10 Word Turn engines
  | 'convergence_caster'// ∗→◉  QIE P70 operator-convergence pattern (EPIC)
  // ── Mastery Tier v9 — The Arcane Vault ───────────────────────────────────
  | 'sigil_keeper'      // A·∗·A  400+ distinct badge types (LEGENDARY)
  | 'ancient_record'    // ∞·∞·∞  1,000+ lifetime memory answers (LEGENDARY)
  | 'word_archmage'     // ◈·∿·◈  75+ distinct word-turn badge types (LEGENDARY)
  | 'cosmo_gate_keeper' // ∗◉∗·◉  Write "Kuzya" AND "COSMO" within 7 days (MYTHIC)
  // ── Secret Boss v9 — Spellbound ──────────────────────────────────────────
  | 'archmage'          // ≈◉≈  Write "archmage" in journal (RARE)
  | 'dual_founding'     // ◉·◉  Check in April 7 AND July 1 same year (EPIC)
  | 'recursive'         // ∞◉∞  Write "layers of time" in journal (MYTHIC)
  // ── Word Turn v11 — The Navigator ─────────────────────────────────────────────
  | 'nav_drift'         // ···→  "drift" detected in text
  | 'nav_vector'        // ↗·↗   "vector" detected in text
  | 'nav_bearing'       // ──►   "bearing" detected in text
  | 'nav_waypoint'      // ◈·→   "waypoint" detected in text
  | 'nav_chart'         // ▦·▦   "chart" detected in text
  | 'nav_magnetic'      // N·▲   "magnetic" detected in text
  | 'nav_meridian'      // |·|   "meridian" detected in text
  | 'nav_course'        // ——→   "course" detected in text
  | 'nav_heading'       // ▲·▲   "heading" detected in text
  | 'nav_landmark'      // ◆·○   "landmark" detected in text
  | 'nav_navigate'      // ◌·◉   "navigate" detected in text
  | 'nav_compass'       // ◎·N   "compass" detected in text
  // ── Easter egg — time v11 (Navigator Hours) ──────────────────────────────────
  | 'afternoon_mirror'  // ◑—◑   Check in at 13:13
  | 'navigator_dawn'    // ▲·∘   Check in at 05:12
  | 'answer_hour_v11'   // ∞·42  Check in at 18:42
  | 'palindrome_check'  // ←◉→   Check in at 10:01
  // ── Easter egg — calendar v10 (Navigation Dates) ─────────────────────────────
  | 'voyager_day'           // ∘···  August 25 — Voyager 2 launch 1977
  | 'navigators_day'        // ──→∞  October 12 — Navigator's Day
  | 'leap_day'              // ○+1   February 29 — Leap Day (rare calendar)
  // ── Easter egg — behavioral v10 (Navigator Patterns) ─────────────────────────
  | 'compass_rose_badge'    // ◎·✦   Four time-of-day windows in one calendar day
  | 'dead_reckoning_badge'  // ···→◉ Second 30+ day return on account history
  | 'star_fix_badge'        // ○·∗·○ 3 calendar easter eggs in one calendar year
  // ── Achievement RPG v8 — Navigator Class ─────────────────────────────────────
  | 'first_fix'             // ──►   Earn any Word Turn v11 badge
  | 'chart_begun'           // ◈·→   Earn any 5 Word Turn v11 badges
  | 'atlas_complete'        // ▦·▦   Earn all 12 Word Turn v11 badges
  | 'navigator_class'       // ∘···  Earn all 4 Time Easter Egg v11 badges
  | 'eleven_engines'        // ◌·◉   1 badge from each Word Turn engine v1–v11
  | 'dead_reckoning_arc'    // ◆·○   Earn dead_reckoning behavioral badge
  // ── Mastery Tier v10 — The Cartographer ──────────────────────────────────────
  | 'cartographer'          // ▲·▲   2+ years since account creation (730+ days)
  | 'long_voyage'           // ——→∞  750+ total check-ins
  | 'all_engines_v10'       // ∞·◌   1 badge from all 11 Word Turn engines
  | 'complete_navigator'    // ◉·◉·◉ All 10 Mastery Tier sets earned (1 each v1–v10)
  // ── Secret Boss v10 — Terra Incognita ────────────────────────────────────────
  | 'dead_reckoning_word'   // ···→◉ Write "dead reckoning" in journal (RARE)
  | 'terra_incognita'       // ∞·○   Write "terra incognita" in journal (EPIC)
  | 'true_north'            // N·▲   Write "magnetic north" or "true north" in journal (UNCOMMON)
  // ── Word Turn v14 — The Starship Deck ────────────────────────────────────────
  | 'launch_confirmed'     // ↑·↑·◉  "launch" detected in text
  | 'mission_active'       // ◉→∞    "mission" detected in text
  | 'astronaut_mode'       // ○·∗·○  "astronaut" detected in text
  | 'capsule_entry'        // ─╗─    "capsule" detected in text
  | 'telemetry_live'       // ▒·▒·▒  "telemetry" detected in text
  | 'countdown_initiated'  // 3·2·1  "countdown" detected in text
  | 'reentry_burn'         // ≋·∞·≋  "reentry" / "re-entry" detected in text
  | 'crew_signal'          // ○·○·○  "crew" detected in text
  | 'starship_mode'        // ≋→∞    "starship" detected in text
  | 'module_locked'        // ╔·╗    "module" detected in text
  | 'docking_complete'     // ◉=◉    "docking" detected in text
  | 'spacewalk_mode'       // ○·∗    "spacewalk" detected in text
  // ── Easter egg — time v14 (Mission Control Hours) ─────────────────────────
  | 'lucky_pair'           // ∗·∗    Check in at 07:07
  | 'vision_year'          // ◎·◎    Check in at 20:20
  | 'binary_triple'        // ○·○·○  Check in at 02:22
  | 'signal_nine'          // ─∘─    Check in at 15:45
  // ── Easter egg — calendar v11 (Space Firsts) ──────────────────────────────
  | 'gagarin_day'          // ↑·◉    April 12 — First human in space 1961
  | 'zarya_signal'         // ═══◉   November 20 — ISS Zarya module 1998
  | 'pluto_discovered'     // ○··    February 18 — Pluto discovered 1930
  // ── Easter egg — behavioral v11 (Astronaut Patterns) ─────────────────────
  | 'morning_mission'      // ∴·∴·∴  7 consecutive morning check-ins before 09:00
  | 'sustained_transmission' // ≋≋≋  250+ word journal 3 consecutive days
  | 'rapid_orbit'          // ○→○→○  3 check-ins in under 4 hours same day
  // ── Achievement RPG v9 — Mission Commander Class ──────────────────────────
  | 'launch_sequence'      // ↑·◉    Earn any Word Turn v14 (Starship Deck) badge
  | 'mission_underway'     // ◉→∞    Earn any 5 Word Turn v14 badges
  | 'mission_complete'     // ∞·◉·∞  Earn all 12 Word Turn v14 badges
  | 'mission_control_access' // ▒·▒  Earn all 4 Time Easter Egg v14 badges
  | 'explorer_class'       // ○·∗·○  Earn all 3 Calendar v11 badges
  | 'space_race_complete'  // ↑·○    gagarin_day + moon_landing both earned
  // ── Mastery Tier v11 — The Infinite Mission ───────────────────────────────
  | 'century_explorer'     // ◎·◎    200+ distinct calendar days with any check-in
  | 'librarian_omega'      // ∞·≋·∞  5,000+ total journal words (lifetime)
  | 'orbital_period'       // ○→○    Account age ≥ 7 years (2,555+ days)
  | 'twelve_tongues'       // ◉·◈·◉  1 badge from each of all 14 Word Turn engines
  // ── Secret Boss v11 — Final Transmission ──────────────────────────────────
  | 'houston_signal'       // ·◉·    Write "Houston" in any entry (RARE)
  | 'gagarin_echo'         // ↑·∘    Write "Gagarin" in any entry (RARE, hidden)
  | 'sagan_protocol'       // ○·∞·○  Write "Pale Blue Dot" in any entry (EPIC)
  // ── Word Turn v15 — The Oracle Archive ───────────────────────────────────
  | 'oracle_consulted'     // ◉⊡◉   "oracle" detected in text
  | 'rune_detected'        // ∗·∗    "rune"/"runes" detected in text
  | 'prophecy_logged'      // ∿→∿   "prophecy"/"prophesy" detected in text
  | 'scroll_opened'        // ─□─    "scroll"/"scrolls" detected in text
  | 'signal_amplified'     // ≈▲≈   "amplify"/"amplified" detected in text
  | 'relay_active'         // ◉→◉   "relay" detected in text
  | 'encrypted_entry'      // ▓▓▓   "encrypt"/"encrypted"/"encryption" detected
  | 'pulse_detected'       // ∘·∘·∘ "pulse" detected in text
  | 'cascade_event'        // ≋↓≋   "cascade"/"cascading" detected in text
  | 'convergence_point'    // ←◉→   "converge"/"convergence" detected in text
  | 'sync_complete'        // ═══    "sync"/"synced"/"synchronized" detected
  | 'calibration_active'   // ▒═▒   "calibrate"/"calibration" detected
  // ── Easter egg — time-based v15 (Oracle Hours) ───────────────────────────
  | 'first_code'           // ·◉·   Check in at 01:01
  | 'leet_hour'            // ▒·▒·▒ Check in at 13:37 (1337 = LEET, hidden)
  | 'quad_signal'          // ○○○○  Check in at 22:22
  | 'signal_gate'          // ≈·≈   Check in at 18:18
  // ── Easter egg — calendar v14 (Oracle Calendar) ──────────────────────────
  | 'infinity_gate'        // ∞∞    August 8 (08/08 — double infinity)
  | 'mole_day'             // ○·∞   October 23 (6.02×10²³ — Mole Day)
  | 'world_water_day'      // ≈·≈·≈ March 22 (UN World Water Day)
  // ── Easter egg — behavioral v14 (Oracle Patterns) ────────────────────────
  | 'full_stack_day'       // ■·□·○·∘ Journal+mood+self-care+memory same day
  | 'page_one'             // ∘      Very first journal entry on account
  | 'double_depth'         // ≋·≋   Two memory answers 100+ chars same day
  // ── Achievement RPG v12 — Oracle Commander ───────────────────────────────
  | 'oracle_class'         // ◉⊡◉   Any 5 Word Turn v15 Oracle Archive badges
  | 'oracle_complete'      // ◉·∞·◉ All 12 Word Turn v15 Oracle Archive badges
  | 'signal_library'       // □□□    50 distinct badge types earned (lifetime)
  | 'oracle_reader'        // ◈·◈   250 memory questions answered (lifetime)
  | 'fifteen_engines'      // ≋·◉   1 badge from each of all 15 Word Turn engines
  | 'oracle_council'       // ◉≈◉   oracle_class + oracle_reader both earned
  // ── Mastery Tier v14 — Oracle Depths ─────────────────────────────────────
  | 'grand_master'         // ◉∞◉   500+ distinct badge types earned (LEGENDARY)
  | 'total_recall'         // ≋∞≋   2,000+ lifetime memory question answers (LEGENDARY)
  | 'four_seasons'         // ○→≈→≋→∘ Check in all 4 seasons in one calendar year (EPIC)
  | 'signal_decade'        // ∞·∞   Account age ≥ 10 years / 3,650+ days (MYTHIC)
  // ── Secret Boss v14 — The Hidden Protocol ────────────────────────────────
  | 'the_answer'           // ∞·42·∞ Write "42" in any entry (RARE — Adams ref)
  | 'seldon_plan'          // ≋·◉·≋ Write "Seldon"/"seldon" in any entry (MYTHIC)
  | 'big_crunch'           // ○→·   Write "heat death" in any entry (EPIC)
  // ── Word Turn v12 — The Alchemist ────────────────────────────────────────────
  | 'transmutation_event'      // ∴→∘  "transmute" detected in text
  | 'crucible_forged'          // ≋·■  "crucible" detected in text
  | 'distillation_complete'    // ∘↓∘  "distill/distillation" detected in text
  | 'catalyst_detected'        // ○→≋  "catalyst" detected in text
  | 'alloy_formed'             // ─∘─  "alloy" detected in text
  | 'sublimation_signal'       // ∘↑∞  "sublimate/sublimation" detected in text
  | 'prima_materia_word'       // ◉··  "prima" detected in text
  | 'magnum_opus'              // ∞·∞  "opus" detected in text
  | 'elixir_found'             // ∘∿∘  "elixir" detected in text
  | 'chrysalis_state'          // ○→◉  "chrysalis" detected in text
  | 'refinement_active'        // ≋·≈  "refine/refinement" detected in text
  | 'annealed'                 // ─■─  "anneal/annealed" detected in text
  // ── Easter egg — calendar v12 (The Literary Archive) ──────────────────────
  | 'bard_signal'              // ≈·≈  April 23 — World Book Day / Shakespeare
  | 'autumn_code'              // ○→∘  September 23 — Autumnal Signal
  | 'tranquility_base'         // ○·∗  July 20 — Tranquility Base variant
  // ── Easter egg — behavioral v12 (Alchemist Patterns) ──────────────────────
  | 'alchemist_session'        // ∴·≋  3+ Alchemist words in one journal entry
  | 'great_work_sequence'      // ≋·≋  7+ consecutive journal days
  | 'night_alchemist'          // ∘·■  Alchemist word in journal entry after 21:00
  // ── Achievement RPG v13 — Alchemist Class ─────────────────────────────────
  | 'alchemist_entry'          // ∘→∘  Any 1 Word Turn v12 (Alchemist) badge
  | 'alchemist_class'          // ≈→≈  Any 5 Word Turn v12 (Alchemist) badges
  | 'alchemist_complete'       // ≋→≋  All 12 Word Turn v12 (Alchemist) badges
  | 'philosopher_stone_arch'   // ◉·∞  alchemist_complete + all 3 Calendar v12 badges
  | 'twelve_engines_arc'       // ◈·◈  1 badge from each of Word Turn v1–v12
  | 'opus_magnum_badge'        // ∞·◉·∞ alchemist_complete + great_work_sequence
  // ── Mastery Tier v15 — The Philosopher's Stone ────────────────────────────
  | 'prima_materia_keeper'     // ◉··  300+ distinct calendar days with check-in (EPIC)
  | 'masterwork'               // ∞·≋  20,000+ total journal words (LEGENDARY)
  | 'crucible_keeper_age'      // ≋≋·  Account age ≥ 4 years (LEGENDARY)
  | 'thirteen_tongues'         // ◈·≋  1 badge from each of all 13 Word Turn engines (COSMIC)
  // ── Secret Boss v12 — The Philosopher's Vault ─────────────────────────────
  | 'philosopher_stone_word'   // ≋·◉  Write "philosopher's stone" in journal (RARE)
  | 'prima_materia_signal_word'// ◉··∞ Write "prima materia" in journal (EPIC)
  | 'ouroboros'                // ○→○  Write "ouroboros" in journal (MYTHIC)
  // ── Word Turn v16 — The Quantum Library ──────────────────────────────────────
  | 'entanglement_signal'      // ∞≈∞  "entangled/entanglement" detected in text
  | 'singularity_gate'         // ◉→∞  "singularity" detected in text
  | 'matrix_signal'            // ▒·▒  "matrix" detected in text
  | 'cortex_online'            // ≋·≋  "cortex" detected in text
  | 'hologram_projection'      // ∘·∘·∘ "hologram/holographic" detected in text
  | 'uplink_active'            // ↑·∘  "uplink" detected in text
  | 'grid_secured'             // ╔·╗  "grid" detected in text
  | 'override_sequence'        // →■→  "override" detected in text
  | 'clone_signal'             // ◉≈◉  "clone/cloned" detected in text
  | 'bandwidth_open'           // ≈→≈  "bandwidth" detected in text
  | 'synthetic_awareness'      // ○·◎  "synthetic" detected in text
  | 'cypher_unlocked'          // ▓→□  "cipher/cypher/decrypt/decode" detected in text
  // ── Calendar Easter Eggs v13 — The Book of Days ──────────────────────────────
  | 'tolkien_gate'             // ○→◉  January 3 — Tolkien born 1892 (EPIC)
  | 'asimov_signal'            // ∞·∘  January 2 — Asimov born 1920 (EPIC)
  | 'bloomsday'                // ≈·≈  June 16 — Bloomsday / James Joyce Ulysses (RARE)
  // ── Behavioral Easter Eggs v13 — Terminal Patterns ───────────────────────────
  | 'quantum_session'          // ∞·≋  3+ Quantum Library (v16) words in one journal entry
  | 'library_run'              // ≋→∞  14 consecutive journal days
  | 'deep_decoder'             // ▓→◉  Memory answer of 200+ characters
  // ── Achievement RPG v14 — Quantum Class ──────────────────────────────────────
  | 'quantum_entry'            // ∘→∞  Any 1 Word Turn v16 badge (COMMON)
  | 'quantum_class'            // ≈→∞  Any 5 Word Turn v16 badges (UNCOMMON)
  | 'quantum_complete'         // ≋→∞  All 12 Word Turn v16 badges (LEGENDARY)
  | 'library_arc'              // ∞·◈  quantum_complete + all 3 Calendar v13 badges (LEGENDARY)
  | 'sixteen_engines_arc'      // ◈·◈·◈ 1 badge from each Word Turn v1–v16 (LEGENDARY)
  | 'entangled_opus'           // ∞·◉·∞ quantum_complete + library_run (LEGENDARY)
  // ── Mastery Tier v16 — The Deep System ───────────────────────────────────────
  | 'terminal_elder'           // ≋≋≋·  400+ distinct calendar days with check-in (EPIC)
  | 'grand_librarian'          // ∞·≋·∞ 25,000+ total journal words (LEGENDARY)
  | 'system_architect_age'     // ╔═╗·∞ Account age ≥ 6 years (LEGENDARY)
  | 'sixteen_tongues'          // ◈·◈·≋ 1 badge from each of all 16 Word Turn engines (COSMIC)
  // ── Secret Boss v13 — The Terminal Vault ─────────────────────────────────────
  | 'dune_signal'              // ∘·◈   Write "spice" in journal — Dune (RARE, hidden)
  | 'foundation_word'          // ≋·◉   Write "psychohistory" in journal — Foundation (EPIC)
  | 'neuromancer_signal'       // ▓→◉   Write "cyberspace" in journal — Neuromancer (MYTHIC)
  // ── Word Turn v17 — THE NEON ARCADE ──────────────────────────────────────
  | 'neon_alive'               // ≡·≡   "neon" detected (UNCOMMON)
  | 'combo_keeper'             // ×·+   "combo" detected (RARE)
  | 'highscore_day'            // ▲·▲·▲ "high score" / "highscore" detected (RARE)
  | 'freeplay_mode'            // ○─○   "free play" / "freeplay" detected (UNCOMMON)
  | 'extralife_log'            // +·+   "extra life" / "1up" / "1-up" detected (RARE)
  | 'speedrun_focus'           // ►►    "speedrun" / "speed run" detected (RARE)
  | 'side_quest_filed'         // ◇·◇   "side quest" / "sidequest" detected (UNCOMMON)
  | 'surge_detected'           // ∧→∧   "surge" detected (UNCOMMON)
  | 'cartridge_nostalgia'      // █·▓   "cartridge" detected (RARE)
  | 'continue_signal'          // ·►·   "continue" detected (UNCOMMON)
  | 'joystick_held'            // ┼─┼   "joystick" detected (RARE)
  | 'checkpoint_saved'         // ≡►≡   "checkpoint" detected (RARE)
  // ── Calendar EE v15 — GAME DATE ARCHIVE ──────────────────────────────────
  | 'tetris_day'               // ████  June 6 — Tetris created 1984 (RARE)
  | 'zelda_day'                // ◆─◆   February 21 — Legend of Zelda 1986 (EPIC)
  | 'pac_man_day'              // ○··   May 22 — Pac-Man released 1980 (EPIC)
  // ── Behavioral v14 — ARCADE PATTERNS ────────────────────────────────────
  | 'arcade_run'               // ██·▲  5+ Neon Arcade words in one journal entry (EPIC)
  | 'quarter_drop'             // ¢·¢   Check in midnight-01:00 local (RARE)
  | 'three_lives_left'         // ◆·■   Journal entry after 3+ day gap (RARE)
  // ── Achievement RPG v15 — ARCADE CLASS ──────────────────────────────────
  | 'arcade_entry'             // ∘→▲   Any 1 Word Turn v17 badge (COMMON)
  | 'arcade_class'             // ≈→▲   Any 5 Word Turn v17 badges (UNCOMMON)
  | 'arcade_complete'          // ≋→▲   All 12 Word Turn v17 badges (LEGENDARY)
  | 'neon_arc'                 // ▲·◈   arcade_complete + all Calendar v15 badges (LEGENDARY)
  | 'seventeen_engines_arc'    // ◈·◈·▲ 1 badge from each Word Turn v1–v17 (LEGENDARY)
  | 'neon_opus'                // ▲·◉·▲ arcade_complete + arcade_run (LEGENDARY)
  // ── Mastery Tier v17 — HIGH SCORE TABLE ─────────────────────────────────
  | 'pixel_veteran'            // ▓▓▓─  500+ distinct check-in days (EPIC)
  | 'master_of_the_board'      // ▲·∞·▲ 40,000+ total journal words (LEGENDARY)
  | 'long_run_operator'        // ╔═╗─▲ Account age ≥ 8 years (LEGENDARY)
  | 'seventeen_tongues'        // ◈·◈·▲ 1 badge from all 17 Word Turn engines (COSMIC)
  // ── Secret Boss v14 — THE BOSS ROOM ─────────────────────────────────────
  | 'kojima_signal'            // ≡·◉   Write "metal gear" in journal — Hideo Kojima (RARE)
  | 'turing_key'               // ◉·≡   Write "turing" in journal — Alan Turing (EPIC)
  | 'konami_code'              // ↑↑↓↓  Write "konami" in journal — The Code (MYTHIC)
  // ── Word Turn v18 — THE MIDNIGHT RADIO ──────────────────────────────────────
  | 'frequency_held'          // ≋·≋·≋  "frequency/frequencies" detected (RARE)
  | 'broadcast_live'          // ◉→◉→◉  "broadcast/broadcasting" detected (RARE)
  | 'wavelength_match'        // ∿·∿    "wavelength" detected (RARE)
  | 'antenna_raised'          // ↑·≡    "antenna" detected (UNCOMMON)
  | 'reception_strong'        // ≡≡→◉   "reception" detected (RARE)
  | 'transmission_sent'       // ◉→∞    "transmission/transmit" detected (RARE)
  | 'tuned_in'                // ○·≋    "tuned/tuning/tune in" detected (UNCOMMON)
  | 'channel_open'            // ≡·▒    "channel" detected (UNCOMMON)
  | 'carrier_active'          // ∿→◉    "carrier" detected (UNCOMMON)
  | 'amplitude_rising'        // ▲·▲·▲  "amplify/amplitude" detected (RARE)
  | 'interference_noted'      // ≋·✕·≋  "interference" detected (RARE)
  | 'modulation_set'          // ≋·○·≋  "modulate/modulation" detected (RARE)
  // ── Calendar Easter Egg v16 — THE SIGNAL ARCHIVE ────────────────────────────
  | 'sputnik_day'             // ∘·∘·∘  Oct 4  Sputnik 1, 1957 (EPIC)
  | 'arecibo_day'             // ∞→∞    Nov 16 Arecibo message, 1974 (MYTHIC)
  | 'pioneer_plaque'          // ○→∞    Mar 2  Pioneer 10 launch, 1972 (RARE)
  // ── Behavioral Easter Egg v15 — BROADCAST PATTERNS ──────────────────────────
  | 'signal_peak'             // ≋→∞    5+ Midnight Radio words in one entry (RARE)
  | 'midnight_broadcast'      // ◉·▒    Journal written 23:00–00:00 local (RARE)
  | 'static_clear'            // ░→□·◉  Return to journal after 7+ day gap (RARE)
  // ── Achievement RPG v16 — BROADCAST CLASS ────────────────────────────────────
  | 'radio_entry'             // ○→≋    Any 1 Word Turn v18 badge (COMMON)
  | 'radio_class'             // ≈→≋    Any 5 Word Turn v18 badges (UNCOMMON)
  | 'radio_complete'          // ≋→∞·≋  All 12 Word Turn v18 badges (LEGENDARY)
  | 'signal_arc'              // ∞·◈·≋  radio_complete + all Calendar v16 badges (LEGENDARY)
  | 'eighteen_engines_arc'    // ◈·◈·≋  1 badge from each Word Turn v1–v18 (LEGENDARY)
  | 'broadcast_opus'          // ≋·◉·∞  radio_complete + signal_peak (LEGENDARY)
  // ── Mastery Tier v18 — THE TOWER ─────────────────────────────────────────────
  | 'signal_tower'            // ↑·≋·∞  600+ distinct calendar check-in days (EPIC)
  | 'grand_broadcaster'       // ◉·∞·◉  60,000+ total journal words (LEGENDARY)
  | 'transmission_age'        // ∿→∞    Account age ≥ 10 years (LEGENDARY)
  | 'eighteen_frequencies'    // ◈·◈·≋·∞ 1 badge from all 18 Word Turn engines (COSMIC)
  // ── Secret Boss v15 — THE DEEP SIGNAL ────────────────────────────────────────
  | 'sagan_signal'            // ∘·∞    Write "cosmos" in journal — Carl Sagan (RARE)
  | 'tesla_current'           // ≋·◉    Write "tesla" in journal — Nikola Tesla (EPIC)
  | 'arecibo_response'        // ∞·∞·∞  Write "arecibo" in journal — The Great Dish (MYTHIC)
  // ── Word Turn v19 — THE BIO-TERMINAL ────────────────────────────────────────
  | 'pulse_signal'            // ∿·●    "pulse/heartbeat/heart rate" detected (UNCOMMON)
  | 'cortisol_log'            // ∧·○    "cortisol/stress hormone" detected (RARE)
  | 'circadian_gate'          // ○·◆·○  "circadian/body clock" detected (RARE)
  | 'rem_active'              // ≋≋○    "REM/rem sleep/deep sleep" detected (RARE)
  | 'dopamine_loop'           // ↺·◉    "dopamine/reward" detected (RARE)
  | 'serotonin_wave'          // ∿·∿·∿  "serotonin/mood/wellbeing" detected (RARE)
  | 'neuroplastic'            // ◈→◈    "neuroplasticity/neuroplastic/rewire" detected (EPIC)
  | 'vagal_anchor'            // ○→≡    "vagal/vagus/parasympathetic" detected (RARE)
  | 'cortex_engaged'          // ≋→◉    "prefrontal/executive function" detected (UNCOMMON)
  | 'endorphin_run'           // ►·◉    "endorphin/runner's high" detected (UNCOMMON)
  | 'rhythm_locked'           // ◆·◆·◆  "biorhythm/body rhythm" detected (UNCOMMON)
  | 'homeostasis'             // ○·◎·○  "homeostasis/equilibrium/baseline" detected (RARE)
  // ── Calendar Easter Egg v17 — SCIENCE CIRCUIT ───────────────────────────────
  | 'dna_day'                 // ∞·◈    Apr 25 — Watson & Crick DNA paper, 1953 (EPIC)
  | 'brain_day'               // ◉·◉    Jul 22 — World Brain Day (RARE)
  | 'darwin_manuscript'       // ∿→∞    Nov 24 — On the Origin of Species, 1859 (EPIC)
  // ── Behavioral Easter Egg v16 — BIO PATTERNS ────────────────────────────────
  | 'bio_session'             // ◈·≋·◈  3+ Bio-Terminal (v19) words in one journal entry (RARE)
  | 'morning_pulse'           // ∿·○    Check in before 08:00 local, 5+ times in 7 days (EPIC)
  | 'body_signal'             // ●·≋·●  Journal entry >= 300 words (RARE)
  // ── Achievement RPG v17 — BIO CLASS ─────────────────────────────────────────
  | 'bio_entry'               // ∘→●    Any 1 Word Turn v19 badge (COMMON)
  | 'bio_class'               // ≈→●    Any 5 Word Turn v19 badges (UNCOMMON)
  | 'bio_complete'            // ≋→●    All 12 Word Turn v19 badges (LEGENDARY)
  | 'neural_arc'              // ●·◈    bio_complete + all Calendar v17 badges (LEGENDARY)
  | 'nineteen_engines_arc'    // ◈·◈·●  1 badge from each Word Turn v1–v19 (LEGENDARY)
  | 'bio_opus'                // ●·◉·●  bio_complete + bio_session behavioral (LEGENDARY)
  // ── Mastery Tier v19 — THE LIVING SYSTEM ────────────────────────────────────
  | 'long_signal'             // ∿·∞    700+ distinct calendar check-in days (EPIC)
  | 'body_of_work'            // ●·∞·●  75,000+ total journal words (LEGENDARY)
  | 'decade_operator'         // ╔═╗·●  Account age >= 10 years (LEGENDARY)
  | 'nineteen_registers'      // ◈·◈·●·∞ 1 badge from all 19 Word Turn engines (COSMIC)
  // ── Secret Boss v16 — THE NEURAL VAULT ──────────────────────────────────────
  | 'cajal_signal'            // ∿·◈    Write "cajal" in journal — Santiago Ramón y Cajal (RARE)
  | 'kandel_key'              // ◈·◉    Write "kandel" in journal — Eric Kandel (EPIC)
  | 'ramachandran_rx'         // ◉·∿·◉  Write "phantom limb"/"ramachandran" — V.S. Ramachandran (MYTHIC)
  // ── Word Turn v20 — THE CODEX READER ─────────────────────────────────────────
  | 'asimov_protocol'        // ≋→◉    "asimov" detected in text (RARE)
  | 'dune_path'              // ∿→≋    "fremen/arrakis/sandworm/bene gesserit" detected (EPIC)
  | 'matrix_jack'            // ◈·□    "red pill/blue pill/rabbit hole/neo/morpheus" detected (RARE)
  | 'neuromancer_run'        // ╬→◈    "wintermute/console cowboy/ice hacker/molly" detected (EPIC)
  | 'hitchhiker_42'          // ∞·42·∞ "don't panic/babel fish/heart of gold/42" detected (RARE)
  | 'orwell_log'             // ■·●■   "doublethink/thoughtcrime/big brother/newspeak" detected (RARE)
  | 'bradbury_ember'         // ∿·■    "fahrenheit/451/montag/ray bradbury" detected (RARE)
  | 'le_guin_left'           // ≈→○    "le guin/ekumen/gethen/genly ai/hainish" detected (EPIC)
  | 'dick_dream'             // ◈·∿    "androids dream/electric sheep/blade runner" detected (RARE)
  | 'solaris_depth'          // ∿·◉    "solaris/thinking ocean/stanislaw lem" detected (RARE)
  | 'octavia_seed'           // ○→◉    "octavia butler/parable/kindred/oankali" detected (EPIC)
  | 'heinlein_grok'          // ∿·∘    "heinlein/stranger in strange land" detected (RARE)
  // ── Calendar Easter Egg v18 — THE AUTHOR'S CALENDAR ────────────────────────
  | 'asimov_birthday'        // ∞·◉    Jan 2 — Isaac Asimov born 1920 (EPIC)
  | 'tolkien_day'            // ≋·∴    Mar 25 — Tolkien Day, One Ring destroyed (RARE)
  | 'sagan_cosmos'           // ∗·◉    Nov 9 — Carl Sagan born 1934 (RARE)
  // ── Behavioral Easter Egg v17 — READER PATTERNS ─────────────────────────────
  | 'page_turner'            // ◈·≋    3+ memory Q's in one 20-min session (UNCOMMON)
  | 'reader_session'         // ≋·○    2+ v20 trigger words in one journal entry (RARE)
  | 'long_read'              // ≋≋·◉   Journal entry >= 400 words (EPIC)
  // ── Achievement RPG v18 — THE READER'S GUILD ────────────────────────────────
  | 'first_chapter'          // ∘→◈    Any 1 Word Turn v20 badge (COMMON)
  | 'trilogy_complete'       // ≈→◈    Any 5 Word Turn v20 badges (UNCOMMON)
  | 'library_complete'       // ≋→◈    All 12 Word Turn v20 badges (LEGENDARY)
  | 'grand_codex'            // ◈·◉    library_complete + all 3 Calendar v18 badges (LEGENDARY)
  | 'twenty_engines_arc'     // ◈·◈·◈  1 badge from each Word Turn v1–v20 (LEGENDARY)
  | 'codex_opus'             // ≋·◉·≋  library_complete + reader_session behavioral (LEGENDARY)
  // ── Mastery Tier v20 — THE INFINITE LIBRARY ─────────────────────────────────
  | 'chapter_signal'         // ∿·∞·∿  800+ distinct calendar check-in days (EPIC)
  | 'word_of_worlds'         // ●·∞·●  100,000+ total journal words (LEGENDARY)
  | 'elder_narrator'         // ╔═╗·◈  1,000+ memory answers + 5yr account age (LEGENDARY)
  | 'twenty_registers'       // ◈·◈·◈·∞ 1 badge from all 20 Word Turn engines (COSMIC)
  // ── Secret Boss v17 — THE HIDDEN LIBRARY ────────────────────────────────────
  | 'borges_garden'          // ◈·∞    "borges/library of babel/forking paths" detected (MYTHIC)
  | 'calvino_cities'         // ≋·◈    "calvino/invisible cities/italo" detected (EPIC)
  | 'dick_signal'            // □·◈·□  "philip k dick/do androids/valis" detected (EPIC)
  // ── Word Turn v21 — THE CYBERSPACE CODEX ─────────────────────────────────────
  | 'matrix_code'            // ▓→░    "simulation/construct/agent smith/the oracle" detected (UNCOMMON)
  | 'cyberspace_open'        // ◈→█    "cyborg/neural link/brain-computer interface/bci" detected (UNCOMMON)
  | 'grok_complete'          // ∞·○    "grok/grokked/grokking" detected (RARE)
  | 'ansible_link'           // ≡→≡    "ansible/ekumen/instantaneous communication" detected (RARE)
  | 'spice_flow'             // ◆·●    "melange/prescient/spice harvest" detected (RARE)
  | 'golden_path'            // →→◉    "golden path/foresight of leto/long game" detected (EPIC)
  | 'solaris_call'           // ○·≋·○  "ocean consciousness/contact impossible/solaris responds" detected (RARE)
  | 'foundation_key'         // ◇·◇    "seldon plan/second foundation/mathematicians" detected (UNCOMMON)
  | 'neuromancer_jack'       // ░·◈    "neuromancer/william gibson/sprawl trilogy" detected (RARE)
  | 'replicant_wake'         // ◉→◉    "replicant/more human than human/android dreams" detected (RARE)
  | 'uplift_arc'             // ▲·◉    "uplift/transcendence/becoming more/evolving human" detected (EPIC)
  | 'left_hand'              // ∞·○·∞  "left hand of darkness/winter planet/Gethen" detected (RARE)
  // ── Calendar Easter Egg v19 — AUTHOR DATES ───────────────────────────────────
  | 'asimov_day'             // ◇·◉    Jan 2 — Isaac Asimov born 1920 (additional) (RARE)
  | 'dick_day'               // ◉·◈    Dec 16 — Philip K. Dick born 1928 (EPIC)
  | 'dune_day'               // ◆·□    Aug 1 — Dune published 1965 (EPIC)
  // ── Behavioral v18 — READER PATTERNS ─────────────────────────────────────────
  | 'codex_session'          // ░·◈·░  3+ Cyberspace Codex (v21) words in one journal entry (RARE)
  | 'deep_read'              // ≋·█    Journal entry >= 400 words (RARE)
  | 'night_operator'         // ○·▓·○  Check in after 22:00 local, 3+ times in 7 days (EPIC)
  // ── Achievement RPG v19 — CODEX CLASS ────────────────────────────────────────
  | 'codex_entry'            // ∘→░    Any 1 Word Turn v21 badge (COMMON)
  | 'codex_class'            // ≈→░    Any 5 Word Turn v21 badges (UNCOMMON)
  | 'codex_complete'         // ≋→░    All 12 Word Turn v21 badges (LEGENDARY)
  | 'sci_fi_arc'             // ░·◈    codex_complete + all 3 Calendar v19 badges (LEGENDARY)
  | 'twenty_one_engines_arc' // ◈·◈·░  1 badge from each Word Turn v1–v21 (LEGENDARY)
  | 'cyberspace_opus'        // ░·◉·░  codex_complete + codex_session behavioral (LEGENDARY)
  // ── Mastery Tier v21 — THE LONG STORY ────────────────────────────────────────
  | 'epic_reader'            // ≋·∞    800+ distinct calendar check-in days (EPIC)
  | 'thousand_pages'         // ●·∞·░  100,000+ total journal words (LEGENDARY)
  | 'first_edition'          // ╔═╗·░  Account age >= 7 years (LEGENDARY)
  | 'twenty_one_registers'   // ◈·◈·░·∞ 1 badge from all 21 Word Turn engines (COSMIC)
  // ── Secret Boss v18 — THE LIBRARY STACK ──────────────────────────────────────
  | 'gibson_key'             // ◈·░    "william gibson/neuromancer/sprawl" in journal (RARE)
  | 'dick_mirror'            // ◉·▓    "do androids dream/philip k dick/pkd" in journal (EPIC)
  | 'lem_observer'           // ○·≋·█  "stanislaw lem/solaris/cyberiad" in journal (MYTHIC)
  // ── Word Turn v22 — THE HERO'S JOURNEY ────────────────────────────────────────
  | 'call_heard'             // ∘→●    "call to adventure/journey calls/the call" detected (UNCOMMON)
  | 'threshold_crossed'      // ─→─    "threshold/crossing the line/new world begins" detected (RARE)
  | 'mentor_arrived'         // ○·≋·○  "mentor/wise guide/guardian spirit/wise elder" detected (UNCOMMON)
  | 'ordeal_survived'        // ◈·■    "ordeal/survived the test/greatest challenge" detected (RARE)
  | 'elixir_found'           // ∘·●·∘  "elixir/the gift/treasure found/boon" detected (RARE)
  | 'shadow_met'             // ▓·○    "shadow self/dark night of the/inner demon" detected (EPIC)
  | 'innermost_cave'         // █·∘·█  "innermost cave/darkest moment/bottom of pit" detected (EPIC)
  | 'shapeshifter'           // ◈→◉    "shapeshifter/transformed/no longer the same" detected (RARE)
  | 'herald_call'            // ∿·●    "herald/wake-up call/life interrupted" detected (UNCOMMON)
  | 'trickster_mode'         // ×·○    "trickster/coyote wisdom/fool's wisdom" detected (RARE)
  | 'ally_gained'            // ○·◈·○  "ally/found my tribe/companion on journey" detected (UNCOMMON)
  | 'return_road'            // →·◉    "the return/road to return/coming home changed" detected (RARE)
  // ── Calendar Easter Egg v20 — THE EPIC CALENDAR ──────────────────────────────
  | 'campbell_birthday'      // ◉·∿    Mar 26 — Joseph Campbell born 1904 (EPIC)
  | 'hobbit_day'             // ○·◆    Sep 22 — Hobbit Day (Bilbo & Frodo birthday) (RARE)
  | 'odyssey_day'            // →·∞    Dec 21 — Winter Solstice, Odysseus return (RARE)
  // ── Behavioral v19 — QUEST PATTERNS ──────────────────────────────────────────
  | 'hero_session'           // ◈·●·◈  3+ Hero's Journey words in one journal entry (RARE)
  | 'long_quest'             // ≋≋·◉   Journal entry >= 500 words (EPIC)
  | 'threshold_moment'       // ─·○·─  Check in between 00:00 and 00:30 local (RARE)
  // ── Achievement RPG v20 — QUEST CLASS ────────────────────────────────────────
  | 'quest_entry'            // ∘→●    Any 1 Word Turn v22 badge (COMMON)
  | 'quest_class'            // ≈→●    Any 5 Word Turn v22 badges (UNCOMMON)
  | 'quest_complete'         // ≋→●    All 12 Word Turn v22 badges (LEGENDARY)
  | 'monomyth_arc'           // ●·◈    quest_complete + all 3 Calendar v20 badges (LEGENDARY)
  | 'twenty_two_engines_arc' // ◈·◈·●  1 badge from each Word Turn v1–v22 (LEGENDARY)
  | 'hero_opus'              // ●·◉·●  quest_complete + hero_session behavioral (LEGENDARY)
  // ── Mastery Tier v22 — THE ODYSSEY ────────────────────────────────────────────
  | 'odyssey_log'            // ∿·∞·∿  900+ distinct calendar check-in days (EPIC)
  | 'great_work'             // ●·∞·●  150,000+ total journal words (LEGENDARY)
  | 'saga_age'               // ╔═╗·●  Account age >= 5 years (LEGENDARY)
  | 'twenty_two_registers'   // ◈·◈·●·∞ 1 badge from all 22 Word Turn engines (COSMIC)
  // ── Secret Boss v19 — THE MYTHIC VAULT ───────────────────────────────────────
  | 'tolkien_ring'           // ◆·∞·◆  "one ring to rule/precious/ring of power" detected (RARE)
  | 'odysseus_bow'           // →·∞·→  "odysseus/ulysses/ithaca/penelope/cyclops" detected (EPIC)
  | 'gilgamesh_word'         // ∞·□·∞  "gilgamesh/enkidu/great flood/utnapishtim" detected (MYTHIC)
  // ── Word Turn v23 — THE RPG CODEX ─────────────────────────────────────────────
  | 'levelup_signal'         // ▲·▲·▲  "level up/leveled up/gained a level" detected (UNCOMMON)
  | 'xp_earned'              // ■·●·■  "experience points/xp/grinding/grind session" detected (COMMON)
  | 'quest_log_entry'        // ∘→≋    "quest log/side quest/main quest/new quest" detected (UNCOMMON)
  | 'dungeon_dive'           // █·∘    "dungeon/dungeon crawl/boss room/level boss" detected (RARE)
  | 'spell_cast'             // ∿·●·∿  "cast a spell/mana/spellbook/incantation" detected (RARE)
  | 'loot_drop'              // ●·◆·●  "loot drop/treasure chest/rare item/legendary drop" detected (RARE)
  | 'respawn_signal'         // ◈→◈    "respawn/second chance/checkpoint saved/new life begins" detected (UNCOMMON)
  | 'guild_protocol'         // ○·○·○  "guild/raid party/join the guild/party member" detected (RARE)
  | 'boss_encounter'         // ◉·■·◉  "boss fight/final boss/endgame boss/boss battle" detected (EPIC)
  | 'character_class'        // ∘·▲·∘  "character class/my class/skill build/archetype choice" detected (UNCOMMON)
  | 'inventory_check'        // ■·■·■  "inventory full/backpack/loadout/item slots" detected (RARE)
  | 'skill_tree_node'        // ≋→●    "skill tree/talent tree/passive ability/unlock skill" detected (RARE)
  // ── Calendar Easter Egg v21 — THE GAME CALENDAR ──────────────────────────────
  | 'mario_day'              // ▲·∘·▲  Mar 10 — MAR10 Day (Mario Day) (RARE)
  | 'zelda_day'              // ◆·○·◆  Feb 21 — Zelda original release 1986 (RARE)
  | 'game_day'               // ●·■·●  Sep 12 — National Video Game Day (RARE)
  // ── Behavioral v20 — ARCADE PATTERNS ─────────────────────────────────────────
  | 'rpg_session'            // ▲·●·▲  3+ RPG Codex words in one journal entry (RARE)
  | 'marathon_log'           // ≋≋≋·◉  Journal entry >= 600 words (EPIC)
  | 'leet_hour'              // □·□·□  Check in at 13:37 (l33t time) (RARE)
  // ── Achievement RPG v21 — RPG CLASS ──────────────────────────────────────────
  | 'rpg_entry'              // ∘→▲    Any 1 Word Turn v23 badge (COMMON)
  | 'rpg_class'              // ≈→▲    Any 5 Word Turn v23 badges (UNCOMMON)
  | 'rpg_complete'           // ≋→▲    All 12 Word Turn v23 badges (LEGENDARY)
  | 'dungeon_arc'            // ▲·◈    rpg_complete + all 3 Calendar v21 badges (LEGENDARY)
  | 'twenty_three_engines_arc' // ◈·◈·▲ 1 badge from each Word Turn v1–v23 (LEGENDARY)
  | 'rpg_opus'               // ▲·◉·▲  rpg_complete + rpg_session behavioral (LEGENDARY)
  // ── Mastery Tier v23 — THE LEGEND ────────────────────────────────────────────
  | 'guild_elder'            // ○·●    1100+ distinct calendar check-in days (EPIC)
  | 'epic_lore'              // ●·∞·▲  200,000+ total journal words (LEGENDARY)
  | 'legend_age'             // ╔═╗·▲  Account age >= 6 years (LEGENDARY)
  | 'twenty_three_registers' // ◈·◈·▲·∞ 1 badge from all 23 Word Turn engines (COSMIC)
  // ── Secret Boss v20 — THE FINAL BOSS VAULT ───────────────────────────────────
  | 'zelda_triforce'         // ◆·◆·◆  "triforce/hyrule/link's journey/ganondorf" detected (RARE)
  | 'pac_ghost'              // ○·∘·○  "pac-man/waka waka/blinky/power pellet" detected (EPIC)
  | 'konami_code'            // ↑↑↓↓→  "konami code/up up down down/b a start" detected (MYTHIC)
  // ── Word Turn v24 — THE ROGUELITE CODEX ───────────────────────────────────────
  | 'permadeath_accepted'   // ◈·×·◈  "permadeath/permanent death/one life/no continues" detected (UNCOMMON)
  | 'procedural_run'        // ∿·∘·∿  "procgen/random seed/procedurally generated/new run" detected (COMMON)
  | 'rng_blessed'           // ●·∘·●  "rng/god roll/lucky run/blessed rng" detected (COMMON)
  | 'biome_entered'         // ▦·∘·▦  "biome/new biome/floor biome/environment zone" detected (UNCOMMON)
  | 'meta_progress'         // ◈→∞    "meta-progression/persistent upgrade/between runs" detected (RARE)
  | 'synergy_found'         // ∘·◆·∘  "synergy/build synergy/item synergy/combo discovered" detected (RARE)
  | 'floor_cleared'         // ├─≋    "floor cleared/room cleared/floor complete" detected (UNCOMMON)
  | 'mutation_chosen'       // ∗·≈·∗  "mutation/passive upgrade/picked a passive/selected upgrade" detected (RARE)
  | 'heat_level'            // ■·∘·■  "heat level/heat gauge/difficulty dial/infernal arms" detected (RARE)
  | 'boon_accepted'         // ○·●·○  "boon/divine boon/blessings/nectar offered" detected (RARE)
  | 'endless_mode'          // ∞·◉·∞  "endless/infinite run/no escape/keep going forever" detected (EPIC)
  | 'ascension_run'         // ▲·∞·▲  "ascension/final ascension/true ending/ascended" detected (EPIC)
  // ── Calendar Easter Egg v22 — THE ROGUE CALENDAR ─────────────────────────────
  | 'hades_day'             // ◉·○·◉  Sep 17 — Hades PC release (2020) (RARE)
  | 'spelunky_day'          // ♦·∘·♦  Jul 4  — Spelunky HD PC release (2012) (RARE)
  | 'binding_day'           // ×·∘·×  Sep 28 — The Binding of Isaac release (2011) (RARE)
  // ── Behavioral v21 — ROGUE PATTERNS ──────────────────────────────────────────
  | 'roguelite_session'     // ∿·◉·∿  3+ Roguelite v24 trigger words in one journal entry (RARE)
  | 'fresh_start'           // ∘·→·∘  First check-in after 14+ day absence (UNCOMMON)
  | 'nine_nine_hour'        // □·∘·□  Check in at 09:09 (system init time) (RARE)
  // ── Achievement RPG v22 — THE ROGUE CLASS ─────────────────────────────────────
  | 'rogue_entry'           // ∘→×    Any 1 Word Turn v24 badge (COMMON)
  | 'rogue_class'           // ≈→×    Any 5 Word Turn v24 badges (UNCOMMON)
  | 'rogue_complete'        // ≋→×    All 12 Word Turn v24 badges (LEGENDARY)
  | 'rogue_arc'             // ×·◈    rogue_complete + all 3 Calendar v22 badges (LEGENDARY)
  | 'twenty_four_engines_arc' // ◈·◈·× 1 badge from each Word Turn v1–v24 (LEGENDARY)
  | 'rogue_opus'            // ×·◉·×  rogue_complete + roguelite_session behavioral (LEGENDARY)
  // ── Mastery Tier v24 — THE ASCENDED ──────────────────────────────────────────
  | 'heat_master'           // ■·●    1200+ distinct calendar check-in days (EPIC)
  | 'endless_log'           // ∞·●·∞  250,000+ total journal words (LEGENDARY)
  | 'true_ending'           // ╔═╗·×  Account age >= 7.5 years (LEGENDARY)
  | 'twenty_four_registers' // ◈·◈·×·∞ 1 badge from all 24 Word Turn engines (COSMIC)
  // ── Secret Boss v21 — THE ROGUE VAULT ────────────────────────────────────────
  | 'hades_shade'           // ○·∘·×  "shade/charon/nyx/thanatos/hypnos/elysium" detected (RARE)
  | 'nethack_rune'          // ∞·□·×  "nethack/ascended/yasd/adom/rogue variant" detected (EPIC)
  | 'isaac_secret'          // ×·■·×  "greedier mode/mega satan/afterbirth/repentance" detected (MYTHIC)
  // ── Word turn badges v25 — The Puzzle Codex ─────────────────────────────────
  | 'puzzle_solved'         // ○·□·○  "puzzle/puzzled/solve the puzzle/piece together" detected (COMMON)
  | 'portal_open'           // □→□    "portal/wormhole portal/teleport/gateway portal" detected (UNCOMMON)
  | 'chamber_cleared'       // ├─□─┤  "chamber/test chamber/solution chamber/trap chamber" detected (UNCOMMON)
  | 'recursion_loop'        // ↺·↺·↺  "recursion/recursive loop/it loops/circular loop" detected (RARE)
  | 'paradox_found'         // ×·○·×  "paradox/catch-22/contradiction/impossible loop" detected (RARE)
  | 'testimony_given'       // ◯·◯·◯  "testimony/witness statement/depose/account given" detected (UNCOMMON)
  | 'algorithm_path'        // →·□·→  "algorithm/algorithmic/sequence path/sorted by" detected (RARE)
  | 'escape_room'           // ├─→    "escape room/locked room/puzzle escape/escape from" detected (COMMON)
  | 'logic_gate'            // □·1·□  "logic/logical/if-then/binary logic/decision tree" detected (COMMON)
  | 'dimension_shift'       // ◈·≈·◈  "dimension/new dimension/shifted dimension/dimensional" detected (EPIC)
  | 'paperwork_clear'       // ▪·□·▪  "papers please/paperwork/stamped approved/documents cleared" detected (UNCOMMON)
  | 'revelation_node'       // ●·○·●  "revelation/epiphany/suddenly realized/aha moment" detected (EPIC)
  // ── Calendar Easter Egg v23 — The Puzzle Calendar ───────────────────────────
  | 'portal_day'            // □→■    Oct 9 — Portal / The Orange Box release (2007) (RARE)
  | 'witness_day'           // ◯·—·◯  Jan 26 — The Witness release (2016) (EPIC)
  | 'obra_dinn_day'         // ×·▪·×  Oct 18 — Return of the Obra Dinn release (2018) (RARE)
  // ── Behavioral v22 — Puzzle Patterns ────────────────────────────────────────
  | 'puzzle_session'        // ○·□·○  3+ Puzzle v25 trigger words in one journal entry (RARE)
  | 'morning_solve'         // □·∴·□  Check-in 06:00–08:00 for 5 consecutive days (UNCOMMON)
  | 'longer_log'            // →≋→    3 consecutive days each journal answer longer than last (UNCOMMON)
  // ── Achievement RPG v23 — Puzzle Class ──────────────────────────────────────
  | 'puzzle_entry'          // ∘→□    Any 1 Word Turn v25 badge (COMMON)
  | 'puzzle_class'          // ≈→□    Any 5 Word Turn v25 badges (UNCOMMON)
  | 'puzzle_complete'       // ≋→□    All 12 Word Turn v25 badges (LEGENDARY)
  | 'puzzle_arc'            // □·◈    puzzle_complete + all 3 Calendar v23 badges (LEGENDARY)
  | 'twenty_five_engines_arc' // ◈·◈·□  1 badge from each Word Turn v1–v25 (COSMIC)
  | 'puzzle_opus'           // □·◉·□  puzzle_complete + puzzle_session behavioral (LEGENDARY)
  // ── Mastery Tier v25 — Grand Solver ─────────────────────────────────────────
  | 'logic_veteran'         // ─□─    1,300+ distinct calendar days (EPIC)
  | 'grand_archive'         // ≋≋≋·□  300,000+ total journal words (LEGENDARY)
  | 'eternal_code'          // ∞·□·∞  Account age >= 9 years (COSMIC)
  | 'twenty_five_registers' // ◈·◈·□·□  1 badge from all 25 Word Turn engines (COSMIC)
  // ── Secret Boss v22 — The Puzzle Vault ──────────────────────────────────────
  | 'portal_turret'         // □·◉·□  "companion cube/aperture/glados/wheatley/cake is a lie" detected (EPIC)
  | 'the_witness_eye'       // ◯·—·■  "the witness/jungle puzzles/island lasers/beams" detected (RARE)
  | 'baba_is_you'           // ●·□·●  "baba is you/baba/keke/win condition/rock is" detected (MYTHIC)
  // ── Word Turn v26 — THE MAP ROOM ─────────────────────────────────────────────
  | 'fog_lifted'            // ≈·○·≈  "fog of war/fog lifted/clarity came/emerged from the fog" detected (RARE)
  | 'treasure_room'         // ◇·■·◇  "treasure room/unexpected find/found gold/jackpot/the motherlode" detected (COMMON)
  | 'secret_passage'        // ░→◉    "secret passage/hidden door/found a secret/secret room" detected (RARE)
  | 'trap_disarmed'         // ×·○·×  "trap/disarmed/saw it coming/defused it/dodged that one" detected (UNCOMMON)
  | 'map_updated'           // ■·+·■  "updated my map/charted/new territory/mental map/mapped this" detected (COMMON)
  | 'low_hp'                // ▼·○·▼  "low hp/running on empty/depleted/tank nearly empty" detected (UNCOMMON)
  | 'torch_lit'             // ○·★·○  "lit a candle/shed light on/brought clarity/illuminated/light at the end" detected (UNCOMMON)
  | 'locked_room'           // □·×·□  "locked door/blocked/not ready yet/gated/behind a wall" detected (RARE)
  | 'key_drop'              // ◆·→·□  "found the key/that's the key/key insight/unlocked it" detected (COMMON)
  | 'final_room'            // █·◉·█  "final room/last door/endgame moment/this is it/the final room" detected (EPIC)
  | 'rest_point'            // ○·─·○  "rest point/safe room/took a rest/rest and recharge/resting now" detected (COMMON)
  | 'path_found'            // →·▲·→  "found the path/way forward/path forward/next level/clear the way" detected (RARE)
  // ── Calendar Easter Egg v24 — DUNGEON BIRTHDAYS ───────────────────────────────
  | 'doom_day'              // ▓·□·▓  Dec 10 — DOOM released (December 10, 1993) (RARE)
  | 'minecraft_day'         // ■·◆·■  Nov 18 — Minecraft 1.0 release (November 18, 2011) (RARE)
  | 'diablo_day'            // ◆·▓·◆  Jan 3  — Diablo released (January 3, 1997) (RARE)
  // ── Behavioral v23 — MAP ROOM PATTERNS ────────────────────────────────────────
  | 'map_session'           // ≈·≋·≈  3+ Map Room (v26) trigger words in one journal entry (RARE)
  | 'illuminated'           // ●·∞·●  Journal entry >= 700 words (EPIC)
  | 'dawn_patrol'           // ∴·▲·∴  Check in before 6 AM on 2 consecutive days (UNCOMMON)
  // ── Achievement RPG v24 — MAP CLASS ──────────────────────────────────────────
  | 'map_entry'             // ∘→≋    Any 1 Word Turn v26 badge (COMMON)
  | 'map_class'             // ≈→≋    Any 5 Word Turn v26 badges (UNCOMMON)
  | 'map_complete'          // ≋→≋    All 12 Word Turn v26 badges (LEGENDARY)
  | 'map_arc'               // ≋·◆    map_complete + all 3 Calendar v24 badges (LEGENDARY)
  | 'twenty_six_engines_arc' // ◈·◈·≋  1 badge from each Word Turn v1–v26 (LEGENDARY)
  | 'map_opus'              // ≋·◉·≋  map_complete + map_session behavioral (LEGENDARY)
  // ── Mastery Tier v26 — THE CARTOGRAPHER ──────────────────────────────────────
  | 'dungeon_master'        // ◉·≋·◉  1400+ distinct calendar check-in days (LEGENDARY)
  | 'legendary_scroll'      // ≋·∞·≋  400,000+ total journal words (MYTHIC)
  | 'dungeon_age'           // ╔═╗·≋  Account age >= 10 years (LEGENDARY)
  | 'twenty_six_registers'  // ◈·◈·≋·∞ 1 badge from all 26 Word Turn engines (COSMIC)
  // ── Secret Boss v23 — THE ANCIENT VAULT ──────────────────────────────────────
  | 'dark_souls_echo'       // ☐·▓·☐  "dark souls/you died/bonfire lit/estus flask/praise the sun" detected (RARE)
  | 'd_n_d_roll'            // ●·□·●  "dungeons and dragons/d&d/d20/nat 20/roll for initiative" detected (EPIC)
  | 'myst_island'           // ○·≋·○  "myst/riven/linking book/ages of myst/myst island" detected (RARE)
  // ── Word Turn v27 — THE CHRONO OPERATOR ──────────────────────────────────
  | 'time_loop_badge'       // ↺·○   "time loop/stuck in a loop/groundhog day/same cycle" detected (UNCOMMON)
  | 'paradox_log'           // ◈·◈   "paradox/contradiction/holding both truths/cognitive dissonance" detected (RARE)
  | 'parallel_path'         // ─┤├─  "parallel/alternative version/what if i had/other me" detected (UNCOMMON)
  | 'reset_timeline'        // ○→●   "new chapter/rewriting/fresh timeline/resetting my" detected (COMMON)
  | 'past_visitor'          // ←·○   "past self/younger self/went back to/old wound" detected (UNCOMMON)
  | 'future_echo'           // →·◉   "future self/letter to future/future me/echo from" detected (UNCOMMON)
  | 'chrono_anchor'         // ⊡·○   "grounded in now/came back to/anchored/brought back" detected (UNCOMMON)
  | 'time_drifted'          // ∿·∿   "adrift/lost track of time/time flew by/lost sense" detected (UNCOMMON)
  | 'slow_wave'             // ≈·○   "slow down/slowed down/took it slow/savored the" detected (COMMON)
  | 'skip_frame'            // →→○   "jumped ahead/rushed through/fast forward/skipped over" detected (RARE)
  | 'epoch_turn'            // ╔═●   "turning point/new era/historic for me/entered a new era" detected (RARE)
  | 'time_vault'            // □·◉   "time capsule/wrote to future/letter to future/sealed" detected (RARE)
  // ── Calendar Easter Egg v25 — THE CHRONO CALENDAR ────────────────────────
  | 'flux_capacitor'        // ↺·◉   Oct 21 — Back to the Future Day (2015) (RARE)
  | 'moon_signal'           // ○·∞   Jul 20 — Apollo 11 Moon Landing (1969) (RARE)
  | 'vonnegut_day'          // ∞·↺·∞ Nov 11 — Kurt Vonnegut born (1922) (RARE)
  // ── Behavioral v24 — CHRONO PATTERNS ─────────────────────────────────────
  | 'chrono_session'        // ↺·◈·↺  3+ Chrono Operator words in one journal entry (RARE)
  | 'deep_archive'          // ≋·∞    Journal entry >= 600 words (EPIC)
  | 'retrograde_check'      // ←·○·→  Check in 04:00–05:00 local (RARE)
  // ── Achievement RPG v25 — CHRONO CLASS ───────────────────────────────────
  | 'chrono_entry'          // ↺·∘    Any 1 Word Turn v27 badge (COMMON)
  | 'chrono_class'          // ↺·≈    Any 5 Word Turn v27 badges (UNCOMMON)
  | 'chrono_complete'       // ↺·≋    All 12 Word Turn v27 badges (LEGENDARY)
  | 'temporal_arc'          // ↺·◈    chrono_complete + all 3 Calendar v25 badges (LEGENDARY)
  | 'twenty_seven_engines_arc' // ◈·◈·↺  1 badge from each Word Turn v1–v27 (LEGENDARY)
  | 'chrono_opus'           // ↺·◉·↺  chrono_complete + chrono_session behavioral (LEGENDARY)
  // ── Mastery Tier v27 — THE TIME KEEPER ───────────────────────────────────
  | 'long_now'              // ∞·○·∞  1500+ distinct calendar check-in days (LEGENDARY)
  | 'grand_archive'         // ●·∞·●  500,000+ total journal words (MYTHIC)
  | 'vault_keeper'          // ╔═╗·↺  Account age >= 8 years (LEGENDARY)
  | 'twenty_seven_registers' // ◈·◈·↺·∞ 1 badge from all 27 Word Turn engines (COSMIC)
  // ── Secret Boss v24 — THE TIME VAULT ─────────────────────────────────────
  | 'wells_machine'         // ↺·□   "time machine/time traveler/h.g. wells/war of the worlds" detected (RARE)
  | 'dick_time'             // ◉·↺   "ubik/palmer eldritch/time out of joint/flow my tears" detected (EPIC)
  | 'vonnegut_stuck'        // ∞·↺·∞ "unstuck in time/billy pilgrim/slaughterhouse/vonnegut" detected (MYTHIC)
  // ── Word Turn v28 — THE DUNGEON DELVER ───────────────────────────────────
  | 'nat_twenty'           // ●·20  "critical success/scored a critical/perfect execution/rolled perfectly" detected (RARE)
  | 'saving_throw'         // ◈·●·◈ "saving throw/made the save/resist the pull/dodged the blow" detected (UNCOMMON)
  | 'level_up_check'       // ↑·●   "leveled up/gained experience/next level/character growth/upgraded my" detected (COMMON)
  | 'roll_for_it'          // ⬡·●   "rolling the dice/left it to chance/dice fall where/risk the roll" detected (UNCOMMON)
  | 'dungeon_crawl'        // █·○·█ "dark corridor/winding path down/carved my way/into the depths/lost in the" detected (RARE)
  | 'campaign_log_badge'   // ═·○·═ "long arc/character arc/story arc/running campaign/the long campaign" detected (UNCOMMON)
  | 'multiclass_moment'    // ◈→◉   "wearing many hats/two paths at once/hybrid skill/both roles/hyphenated identity" detected (RARE)
  | 'perception_check'     // ○·◉·○ "noticed something/paying closer attention/looked closer/situational awareness" detected (UNCOMMON)
  | 'hit_points_low'       // ♥·○   "hit points/running on fumes/energy depleted/low on reserves/running empty" detected (COMMON)
  | 'long_rest_badge'      // ≋·○·≋ "full recovery/restorative sleep/deep sleep night/rested and restored/long rest" detected (UNCOMMON)
  | 'constitution_save'    // ∞·●·∞ "kept going despite/endured the/stamina to/sheer persistence/constitution" detected (RARE)
  | 'final_encounter'      // ◆·∞·◆ "final encounter/decisive moment/moment of truth/now or never/this is the one" detected (EPIC)
  // ── Calendar Easter Egg v26 — THE DUNGEON CALENDAR ───────────────────────
  | 'gygax_day'            // ⬡·●   Jul 27 — Gary Gygax born 1938 (D&D co-creator) (RARE)
  | 'tolkien_signal'       // ◆·○   Jan 3  — J.R.R. Tolkien born 1892 (RARE)
  | 'dragon_signal'        // ⬡·◆   Jun 1  — Dragon Magazine Vol. 1 (1976) (UNCOMMON)
  // ── Behavioral v25 — DUNGEON PATTERNS ────────────────────────────────────
  | 'dungeon_session'      // ⬡·◈·⬡  3+ Dungeon Delver words in one journal entry (RARE)
  | 'marathon_quest'       // ≋·∞    Journal entry >= 750 words (EPIC)
  | 'midnight_campaign'    // ◆·○    Check-in between 22:00–22:59 (RARE)
  // ── Achievement RPG v26 — DUNGEON CLASS ──────────────────────────────────
  | 'dungeon_entry'        // ⬡·∘    Any 1 Word Turn v28 badge (COMMON)
  | 'dungeon_class'        // ⬡·≈    Any 5 Word Turn v28 badges (UNCOMMON)
  | 'dungeon_complete'     // ⬡·≋    All 12 Word Turn v28 badges (LEGENDARY)
  | 'dungeon_arc'          // ⬡·◈    dungeon_complete + all 3 Calendar v26 badges (LEGENDARY)
  | 'twenty_eight_engines_arc' // ◈·◈·⬡  1 badge from each Word Turn v1–v28 (LEGENDARY)
  | 'dungeon_opus'         // ⬡·◉·⬡  dungeon_complete + dungeon_session behavioral (LEGENDARY)
  // ── Mastery Tier v28 — THE GRAND DUNGEON ─────────────────────────────────
  | 'the_grand_delver'     // ◆·○·◆  1100+ distinct calendar check-in days (EPIC)
  | 'arcane_library'       // ●·∞·●  250,000+ total journal words (LEGENDARY)
  | 'ancient_guild'        // ╔═╗·◆  Account age >= 6 years (LEGENDARY)
  | 'twenty_eight_registers' // ◈·◈·⬡·∞ 1 badge from all 28 Word Turn engines (COSMIC)
  // ── Secret Boss v25 — THE DRAGON'S VAULT ─────────────────────────────────
  | 'tolkien_dungeon'      // ◆·□   "moria/mines of moria/you shall not pass/balrog/khazad dum" detected (RARE)
  | 'gygax_voice'          // ⬡·∞   "gary gygax/pen-and-paper rpg/tabletop rpg/dave arneson/pen and paper" detected (EPIC)
  | 'dragon_hoard'         // ●·◆·● "dragon hoard/smaug/ancient dragon/firebreather/ye olde dragon" detected (MYTHIC)
  // ── Word Turn v29 — THE JRPG ENGINE ──────────────────────────────────────
  | 'overworld_step'       // ⊡·◉·⊡ "overworld/world map/zoomed out/bigger picture/the whole map" detected (UNCOMMON)
  | 'inn_rested_badge'     // ≋·◉·≋ "rested at the inn/inn tonight/checked into/found shelter/safe haven" detected (COMMON)
  | 'party_formed'         // ○·◈·○ "my party/my companions/my crew/joined the party/we formed a team" detected (UNCOMMON)
  | 'limit_break_badge'    // ◈·≋·◈ "limit break/overdrive/exceeded my limit/past my breaking/pushed beyond" detected (RARE)
  | 'phoenix_down_badge'   // ∘·◉·∘ "phoenix down/knocked down/got back up/revived myself/phoenix moment" detected (UNCOMMON)
  | 'random_encounter_badge' // ?·◉ "random encounter/unexpected challenge/came out of nowhere/wasn't expecting" detected (UNCOMMON)
  | 'summon_sequence'      // ∿·◉   "summoned help/called for support/invoked strength/called for backup" detected (RARE)
  | 'side_quest_badge'     // ○·◉·─ "side quest/went off the main path/detour helped/optional challenge" detected (UNCOMMON)
  | 'save_point_badge'     // ◉·≋·◉ "save point/saved my progress/checkpoint reached/good stopping point" detected (COMMON)
  | 'hp_critical'          // ♥·─·○ "out of hp/in the red/barely holding on/need a heal/completely drained" detected (COMMON)
  | 'endgame_boss'         // ◆·≋·◆ "final boss/endgame/the boss battle/ultimate test/this is the big one" detected (EPIC)
  | 'new_game_plus'        // →·◉·+ "new game plus/ng+/starting over wiser/second run/carrying forward" detected (RARE)
  // ── Calendar Easter Egg v27 — THE JRPG CALENDAR ──────────────────────────
  | 'ff_signal'            // ◈·□·◈ Dec 18 — Final Fantasy I released in North America, 1990 (RARE)
  | 'pokemon_signal'       // ◉·♦   Feb 27 — Pokémon Red/Green released in Japan, 1996 (RARE)
  | 'dragon_quest_signal'  // ○·◈·◆ May 27 — Dragon Quest I released in Japan, 1986 (UNCOMMON)
  // ── Behavioral v26 — JRPG PATTERNS ──────────────────────────────────────
  | 'jrpg_session'         // ⊡·◉·⊡ 3+ JRPG word turn matches in one journal entry (RARE)
  | 'overworld_return'     // ⊡·→·⊡ Return check-in after 48+ hour absence (UNCOMMON)
  | 'jrpg_marathon'        // ≋·⊡·≋ Journal entry >= 1000 words (EPIC)
  // ── Achievement RPG v27 — JRPG CLASS ────────────────────────────────────
  | 'jrpg_entry'           // ⊡·∘   Any 1 Word Turn v29 badge (COMMON)
  | 'jrpg_class'           // ⊡·≈   Any 5 Word Turn v29 badges (UNCOMMON)
  | 'jrpg_complete'        // ⊡·≋   All 12 Word Turn v29 badges (LEGENDARY)
  | 'jrpg_arc'             // ⊡·◈   jrpg_complete + all 3 Calendar v27 badges (LEGENDARY)
  | 'twenty_nine_engines_arc' // ◈·◈·⊡ 1 badge from each Word Turn v1–v29 (LEGENDARY)
  | 'jrpg_opus'            // ⊡·◉·⊡ jrpg_complete + jrpg_session behavioral (LEGENDARY)
  // ── Mastery Tier v29 — THE GRAND OVERWORLD ───────────────────────────────
  | 'the_overworld'        // ⊡·≋·⊡ 1200+ distinct calendar check-in days (EPIC)
  | 'epic_chronicle_badge' // ≋·⊡·≋ 175,000+ total journal words (LEGENDARY)
  | 'jrpg_master'          // ◉·⊡   Account age >= 3.5 years (RARE)
  | 'twenty_nine_registers' // ◈·◈·⊡·○ 1 badge from all 29 Word Turn engines (COSMIC)
  // ── Secret Boss v26 — THE LEGENDARY VAULT ───────────────────────────────
  | 'cloud_signal'         // ◈·◆·◈ "cloud strife/sephiroth/aerith/midgar/mako/shinra" detected (MYTHIC)
  | 'chrono_trigger_signal' // ○·◆·○ "chrono trigger/crono/lucca/marle/lavos/magus" detected (MYTHIC)
  | 'mother_signal'        // ∘·◆·∘ "ness/earthbound/pk thunder/pk fire/onett/giygas/mother 2" detected (MYTHIC)

  // ── Word Turn v30 — THE A.I. ENGINE ─────────────────────────────────────
  | 'neural_pattern'       // ◎·∿·◎ "neural/synapse/neural network/brain wiring/brain plasticity" detected (UNCOMMON)
  | 'training_log'         // ▶·∘·▶ "training/in training/practice run/building the habit" detected (COMMON)
  | 'epoch_tracked'        // ○→○   "epoch/full cycle/new cycle/cycle ends/season ends" detected (RARE)
  | 'gradient_lock'        // →·∿·● "gradient/momentum/direction clear/pointed toward" detected (RARE)
  | 'inference_spark'      // ∘·◉·∘ "inference/conclusion/deduced/piecing together" detected (UNCOMMON)
  | 'attention_mode'       // ◎·●·◎ "attention/paying attention/mindful presence/present moment" detected (EPIC)
  | 'embedding_signal'     // ◈·∿·◈ "embedded/rooted/embodied/grounded in the/deeply rooted" detected (RARE)
  | 'fine_tuned_badge'     // ◉·∿·◉ "fine-tuned/calibrated/dialed in/fine tune/adjusted to" detected (RARE)
  | 'reality_check_badge'  // ▣·∘·▣ "reality check/grounded check/verified/fact-checked/checking in" detected (EPIC)
  | 'token_tracked'        // ≡·∘·≡ "token/counting/budgeting/resource economy/allocating" detected (UNCOMMON)
  | 'prompt_found'         // ?·●·? "asking the right/right question/how I ask/framing the" detected (RARE)
  | 'model_ready'          // ■·◉·■ "system ready/loaded up/initialized/ready to run/model is" detected (LEGENDARY)
  // ── Calendar EE v28 — THE A.I. CALENDAR ─────────────────────────────────
  | 'shannon_signal'       // ∞·∘·∞ Apr 30 — Claude Shannon born 1916 (father of information theory) (RARE)
  | 'lovelace_day'         // ◈·∘·◈ Dec 10 — Ada Lovelace born 1815 (first programmer) (EPIC)
  | 'von_neumann_day'      // ■·∘·■ Dec 28 — John von Neumann born 1903 (computer architecture) (RARE)
  // ── Behavioral v27 — A.I. PATTERNS ──────────────────────────────────────
  | 'ai_session'           // ◎·●·◎ 3+ A.I. Word Turn v30 words in one journal entry (RARE)
  | 'context_window'       // ▣·∿·▣ Check in 03:00–03:14 AM local (the context window hour) (EPIC)
  | 'model_marathon'       // ≋·◎·≋ Journal entry >= 800 words (EPIC)
  // ── Achievement RPG v28 — A.I. CLASS ────────────────────────────────────
  | 'ai_entry'             // ◎·∘   Any 1 Word Turn v30 badge earned (COMMON)
  | 'ai_class'             // ◎·≈   Any 5 Word Turn v30 badges earned (UNCOMMON)
  | 'ai_complete'          // ◎·≋   All 12 Word Turn v30 badges earned (LEGENDARY)
  | 'ai_arc'               // ◎·◈   ai_complete + all 3 Calendar v28 badges (LEGENDARY)
  | 'thirty_engines_arc'   // ◈·◈·◎ 1 badge from each Word Turn v1–v30 (LEGENDARY)
  | 'ai_opus'              // ◎·◉·◎ ai_complete + ai_session behavioral (LEGENDARY)
  // ── Mastery Tier v30 — THE MAINFRAME ────────────────────────────────────
  | 'the_mainframe'        // ■·◎·■ 1,350+ distinct calendar check-in days (EPIC)
  | 'vast_archive'         // ≋·∞·≋ 225,000+ total journal words (LEGENDARY)
  | 'ai_veteran'           // ◎·∞   Account age >= 4 years (LEGENDARY)
  | 'thirty_registers'     // ◈·◈·◎·∞ 1 badge from all 30 Word Turn engines (COSMIC)
  // ── Secret Boss v27 — THE A.I. VAULT ────────────────────────────────────
  | 'turing_complete'      // ∞·◎·∞ "turing complete/turing machine/alan turing/computational" detected (RARE)
  | 'godel_found'          // ∅·∞·∅ "gödel/incompleteness theorem/godel/unprovable/undecidable" detected (EPIC)
  | 'ada_found'            // ◈·■·◈ "ada lovelace/charles babbage/difference engine/analytical engine/first programmer" detected (MYTHIC)
  // ── Word Turn v31 — THE MYTH ENGINE ──────────────────────────────────────
  | 'archetype_found'    // ◈·∞·◈ "archetype/archetypal/the archetype/collective pattern" detected (RARE)
  | 'origin_signal'      // ○→◉   "origin story/where it all began/the genesis/founding moment" detected (COMMON)
  | 'sacred_found'       // ■·○·■ "sacred/something sacred/feels sacred/holy ground/consecrated" detected (UNCOMMON)
  | 'ritual_done'        // ≋·□·≋ "ritual/my ritual/daily ritual/ritualize/the ceremony" detected (RARE)
  | 'myth_signal'        // ∿·∞·∿ "myth/mythology/mythological/personal myth/living myth" detected (UNCOMMON)
  | 'symbol_seen'        // ◈·□·◈ "symbol/symbolic/symbolism/what it symbolizes/deeply symbolic" detected (RARE)
  | 'collective_signal'  // ○·◎·○ "the collective/collective unconscious/shared human/we as a species" detected (EPIC)
  | 'psyche_map'         // ≋·○·≋ "the psyche/inner landscape/the unconscious/mapping my inner/psychic energy" detected (RARE)
  | 'eternal_return'     // ∞→∞   "eternal return/always comes back around/the cycle repeats/pattern repeats itself" detected (LEGENDARY)
  | 'numinous_badge'     // ◉·∞·◉ "something larger/beyond ordinary/transcendent/the ineffable/sense of awe/numinous" detected (EPIC)
  | 'myth_made'          // ∿·◉·∿ "meaning-making/making meaning/the story I tell/my own mythology/narrative I live by" detected (RARE)
  | 'deep_symbol'        // ∅·◈·∅ "beneath the surface/deeper meaning/what it's pointing to/what it really means" detected (RARE)
  // ── Calendar EE v29 — THE MYTH CALENDAR ─────────────────────────────────
  | 'campbell_day'       // ◈·∞·◈ March 26 — Joseph Campbell born 1904 (The Hero with a Thousand Faces) (EPIC)
  | 'jung_day'           // ◉·∞·◉ July 26 — Carl Jung born 1875 (archetypes / collective unconscious) (EPIC)
  | 'eliade_day'         // ■·∞·■ March 13 — Mircea Eliade born 1907 (sacred and profane) (RARE)
  // ── Behavioral v28 — MYTH PATTERNS ──────────────────────────────────────
  | 'myth_session'       // ◈·◉·◈ 3+ Myth Engine word turn matches in one journal entry (EPIC)
  | 'dawn_rite'          // ■·○·■ Check in at 05:00–05:14 AM local (dawn consciousness) (EPIC)
  | 'the_epic'           // ≋·∞·≋ Journal entry >= 1000 words (EPIC)
  // ── Achievement RPG v29 — MYTH CLASS ────────────────────────────────────
  | 'myth_entry'         // ◈·∘   Any 1 Word Turn v31 badge earned (COMMON)
  | 'myth_class'         // ◈·≈   Any 5 Word Turn v31 badges earned (UNCOMMON)
  | 'myth_complete'      // ◈·≋   All 12 Word Turn v31 badges earned (LEGENDARY)
  | 'myth_arc'           // ◈·◈   myth_complete + all 3 Calendar v29 badges earned (LEGENDARY)
  | 'thirty_one_engines_arc' // ◈·◈·◈·◎ 1 badge from each Word Turn v1–v31 (LEGENDARY)
  | 'myth_opus'          // ◈·◉·◈ myth_complete + myth_session behavioral (LEGENDARY)
  // ── Mastery Tier v31 — THE MYTHMAKER ────────────────────────────────────
  | 'the_mythmaker'      // ■·◈·■ 1,500+ distinct calendar check-in days (EPIC)
  | 'living_archive'     // ≋·◈·≋ 300,000+ total journal words (LEGENDARY)
  | 'myth_veteran'       // ◈·∞   Account age >= 5 years (1,825+ days) (LEGENDARY)
  | 'thirty_one_registers'   // ◈·◈·◈·◈·∞ 1 badge from all 31 Word Turn engines (COSMIC)
  // ── Secret Boss v28 — THE MYTHIC VAULT ──────────────────────────────────
  | 'jung_found'         // ◉·∞·◉ "carl jung/jungian/collective unconscious/individuation/anima/animus" detected (MYTHIC)
  | 'campbell_signal'    // ◈·∞·◈ "joseph campbell/monomyth/hero with a thousand faces/comparative mythology" detected (EPIC)
  | 'eliade_found'       // ■·∞·■ "mircea eliade/hierophany/sacred and profane/axis mundi" detected (RARE)
  // ── Word Turn v32 — THE ARCADE MASTER ────────────────────────────────────
  | 'high_score'           // ◈·★·◈ "high score/personal best/new record/beat my record" detected (RARE)
  | 'continue_signal'      // ▶·○   "keep going/press continue/continue anyway/not giving up" detected (COMMON)
  | 'player_two'           // ○·◈·○ "player two/had backup/someone had my back/not alone today" detected (UNCOMMON)
  | 'respawn_point'        // ↺·◉   "respawn/start over/fresh start/try again/new game" detected (RARE)
  | 'level_cleared'        // ✓·□   "level cleared/cleared it/level complete/finished the level" detected (UNCOMMON)
  | 'power_up'             // ⚡·◉  "power up/powered up/energy boost/suddenly energized" detected (UNCOMMON)
  | 'boss_mode'            // ▓·■·▓ "boss battle/final boss/fought the boss/boss level" detected (EPIC)
  | 'extra_life'           // ◎·+   "extra life/second chance/given another chance/bonus round" detected (RARE)
  | 'combo_breaker'        // ×·◈·× "on a roll/combo/streak/consecutive/keeping the streak" detected (UNCOMMON)
  | 'achievement_unlocked' // ●·✓·● "achievement unlocked/unlocked it/earned it/milestone reached" detected (RARE)
  | 'insert_coin'          // ¢·→   "put in the work/invested the time/all in/committed fully" detected (UNCOMMON)
  | 'game_over_won'        // ■·END·■ "game over/chapter closed/mission complete/the end was just" detected (EPIC)
  // ── Calendar EE v30 — THE ARCADE CALENDAR ────────────────────────────────
  | 'pong_day'             // ●·◎·● Nov 29 — Pong released by Atari, 1972 (RARE)
  | 'gameboy_day'          // ◆·□·◆ Apr 21 — Game Boy released by Nintendo, 1989 (RARE)
  | 'pac_man_day'          // ●·×·● May 22 — Pac-Man released by Namco, 1980 (RARE)
  // ── Behavioral v29 — ARCADE PATTERNS ─────────────────────────────────────
  | 'arcade_session'       // ◈·■·◈ 3+ Arcade Master words in single journal entry (EPIC)
  | 'speed_run'            // ⚡·□  50+ word journal entry in under 90 seconds (RARE)
  | 'midnight_continue'    // ◎·▶   Check-in between 23:45–23:59 local time (RARE)
  // ── Achievement RPG v30 — ARCADE PROGRESSION ─────────────────────────────
  | 'arcade_entry'         // ▶·∘   1+ Arcade Master word turn badge earned (COMMON)
  | 'arcade_class'         // ▶·≈   5+ Arcade Master word turn badges earned (UNCOMMON)
  | 'arcade_complete'      // ▶·≋   All 12 Arcade Master word turn badges earned (LEGENDARY)
  | 'arcade_arc'           // ▶·◈   arcade_complete + all 3 Calendar v30 + arcade_session (LEGENDARY)
  | 'thirty_two_engines_arc' // ◈·◈·◈·◈ 1 badge from all 32 Word Turn engines (LEGENDARY)
  | 'arcade_opus'          // ▶·◉·▶ arcade_complete + arcade_session (LEGENDARY)
  // ── Mastery Tier v32 — ARCADE MASTERY ────────────────────────────────────
  | 'arcade_grandmaster'   // ★·◈·★ 2,000+ distinct check-in days (EPIC)
  | 'the_script'           // ■·∞·□ 500,000+ total words (LEGENDARY)
  | 'infinite_continues'   // ∞·▶·∞ Account age >= 7 years (COSMIC)
  // ── Secret Boss v29 — THE ARCADE VAULT ───────────────────────────────────
  | 'atari_found'          // ●·◎   "atari/pong/nolan bushnell/coin-op" detected (RARE)
  | 'nintendo_signal'      // ◆·□   "nintendo/miyamoto/super mario/zelda/metroid" detected (UNCOMMON)
  | 'konami_code'          // ↑↑↓↓·AB "konami code/up up down down/left right b a" detected (MYTHIC)
  // ── Apex — Second Cycle ───────────────────────────────────────────────────
  | 'thirty_two_registers' // ◈·◈·◈·◈·∞ All 32 WT engines + mastery tiers (COSMIC)
  // ── Word Turn v33 — THE DREAM WEAVER ──────────────────────────────────────
  | 'lucid_signal'          // ◈·∿·◈ "lucid/lucid dream/became lucid/I was dreaming" detected (RARE)
  | 'dream_archive_badge'   // ◐·□·◐ "dream journal/dream log/recorded dream/dream diary" detected (UNCOMMON)
  | 'nightmare_clear'       // ▓·◉·▓ "nightmare/night terror/bad dream/woke in fear" detected (UNCOMMON)
  | 'hypnagogic_badge'      // ∿·∘·∿ "hypnagogic/half asleep/drifting off/edge of sleep/between wake and sleep" detected (RARE)
  | 'sleep_debt_found'      // ─·○·─ "sleep debt/sleep deprived/exhausted/no sleep/didn't sleep" detected (COMMON)
  | 'somnolent_found'       // ∼·∘·∼ "somnolent/drowsy/heavy eyes/can't stay awake/sleepy signal" detected (COMMON)
  | 'dream_symbol_found'    // ◈·∞·◈ "dream symbol/what the dream meant/my dream showed/dreaming of" detected (RARE)
  | 'astral_found'          // ○·≋·○ "astral/out of body/astral projection/leaving my body/floating" detected (EPIC)
  | 'dreamscape_signal'     // ≋·∿·≋ "dreamscape/dream world/the dreaming/entered the dream/dream realm" detected (RARE)
  | 'collective_dream_found'// ◎·∞·◎ "collective dream/shared dream/universal dream/we all dream/humanity dreams" detected (EPIC)
  | 'sleep_cycle_signal'    // ∿·□·∿ "sleep cycle/REM cycle/deep sleep stage/sleep science/N3 sleep" detected (UNCOMMON)
  | 'waking_dream_found'    // ∘·≈·∘ "waking dream/between worlds/liminal state/neither here nor there/half awake" detected (RARE)
  // ── Calendar EE v31 — THE DREAM CALENDAR ─────────────────────────────────
  | 'world_dream_day'       // ◐·∞·◐ Sep 25 — World Dream Day (RARE)
  | 'gaiman_birthday'       // ◈·∿·◈ Nov 10 — Neil Gaiman born 1960 (The Sandman) (EPIC)
  | 'freud_birthday'        // ∿·○·∿ May 6 — Sigmund Freud born 1856 (Interpretation of Dreams) (RARE)
  // ── Behavioral v30 — DREAM PATTERNS ──────────────────────────────────────
  | 'dream_logger'          // ◐·◈·◐ 3+ journal entries mentioning dreams in 7 days (EPIC)
  | 'night_vision_badge'    // ◉·∿·◉ Check-in between 00:30–01:30 AM (deep dream hours) (RARE)
  | 'dawn_dreamer'          // ○·■·○ 7+ consecutive days with check-in before 08:00 AM (EPIC)
  // ── Achievement RPG v31 — DREAM CLASS ────────────────────────────────────
  | 'dream_entry'           // ◐·∘   1+ Dream Weaver word turn badge earned (COMMON)
  | 'dream_class'           // ◐·≈   5+ Dream Weaver word turn badges earned (UNCOMMON)
  | 'dream_complete'        // ◐·≋   All 12 Dream Weaver word turn badges earned (LEGENDARY)
  | 'dream_arc'             // ◐·◈   dream_complete + all 3 Calendar v31 + dream_logger (LEGENDARY)
  | 'thirty_three_engines_arc' // ◈·◈·◈·◈·◎ 1 badge from each Word Turn v1–v33 (LEGENDARY)
  | 'dream_opus'            // ◐·◉·◐ dream_complete + dream_logger behavioral (LEGENDARY)
  // ── Mastery Tier v33 — THE DREAMWEAVER ───────────────────────────────────
  | 'master_dreamer'        // ◐·◈·◐ 1,750+ distinct check-in days (EPIC)
  | 'the_complete_archive'  // ≋·■·≋ 750,000+ total journal words (LEGENDARY)
  | 'dream_elder'           // ◐·∞·◐ Account age >= 10 years (3,650+ days) (COSMIC)
  | 'thirty_three_registers'// ◈·◈·◈·◈·◈·∞ All 33 WT engines + mastery tiers (COSMIC)
  // ── Secret Boss v30 — THE DREAM VAULT ────────────────────────────────────
  | 'gaiman_signal'         // ◈·∿   "neil gaiman/sandman/morpheus/dream of the endless/the dreaming" detected (MYTHIC)
  | 'lovecraft_dream'       // ▓·◐·▓ "lovecraft/cthulhu/r'lyeh/dreaming in r'lyeh/that is not dead" detected (EPIC)
  | 'castaneda_dream'       // ∿·◈·∿ "castaneda/don juan/dreaming body/assemblage point/controlled dreaming" detected (RARE)
  // ── Word Turn v34 — THE STOIC FIELD ───────────────────────────────────────
  | 'memento_mori_badge'    // ∅·◉·∅  "memento mori/remember we die/we are mortal/all things end/finite life" detected (EPIC)
  | 'amor_fati_badge'       // ∞·●·∞  "amor fati/love of fate/love your fate/love what is/embrace fate" detected (RARE)
  | 'stoic_signal'          // ─●─    "stoic/stoicism/being stoic/stoic approach/stoic practice" detected (UNCOMMON)
  | 'virtue_lock'           // ○·▲·○  "virtue/virtuous/living virtuously/practice of virtue/the four virtues" detected (UNCOMMON)
  | 'discipline_found'      // ■·■·■  "discipline/self-discipline/iron discipline/practiced discipline/daily practice" detected (RARE)
  | 'indifferent_found'     // ─·○·─  "preferred indifferent/not in my control/not up to me/externals don't matter" detected (RARE)
  | 'tranquility_gate'      // ∿·○·∿  "equanimity/tranquility/inner peace maintained/untroubled/equanimous" detected (RARE)
  | 'negative_viz'          // ∅·∿·∅  "negative visualization/premeditatio/premeditatio malorum/worst case/imagining the loss" detected (EPIC)
  | 'obstacle_signal'       // →·■·→  "obstacle is the way/the obstacle/through the obstacle/obstacle becomes path" detected (RARE)
  | 'logos_found'           // ∞·◉·∞  "logos/the logos/rational soul/divine reason/what is rational/rational principle" detected (EPIC)
  | 'eudaimonia_badge'      // ◉·▲·◉  "eudaimonia/flourishing/living well/the good life/full flourishing/human flourishing" detected (LEGENDARY)
  | 'present_wisdom'        // ∘·◉·∘  "here and now/this moment only/only this/what is now/this is all there is/the present" detected (UNCOMMON)
  // ── Calendar EE v32 — THE PHILOSOPHER'S CALENDAR ──────────────────────────
  | 'aurelius_day'          // ◉·▲·◉  Apr 26 — Marcus Aurelius born 121 AD (EPIC)
  | 'zeno_day'              // ─○─    Feb 19 — Zeno of Citium born ~334 BC (RARE)
  | 'world_philosophy_day'  // ∞·∞    Nov 20 — World Philosophy Day (RARE)
  // ── Behavioral v31 — DISCIPLINE PATTERNS ──────────────────────────────────
  | 'stoic_session'         // ─▲─    3+ Stoic Field word turn matches in one journal entry (RARE)
  | 'iron_log'              // ■·∞·■  Journal entry >= 700 words (EPIC)
  | 'sunrise_discipline'    // ∘·▲·∘  Check-in before 06:00 AM for 5 consecutive days (EPIC)
  // ── Achievement RPG v32 — STOIC CLASS ─────────────────────────────────────
  | 'stoic_entry'           // ▲·∘    Any 1 Word Turn v34 badge earned (COMMON)
  | 'stoic_class'           // ▲·≈    Any 5 Word Turn v34 badges earned (UNCOMMON)
  | 'stoic_complete'        // ▲·≋    All 12 Word Turn v34 badges earned (LEGENDARY)
  | 'meditations_arc'       // ▲·◈    stoic_complete + all 3 Calendar v32 badges (LEGENDARY)
  | 'thirty_four_engines_arc' // ◈·◈·▲ 1 badge from each Word Turn v1–v34 (LEGENDARY)
  | 'stoic_opus'            // ▲·◉·▲  stoic_complete + stoic_session behavioral (LEGENDARY)
  // ── Mastery Tier v34 — THE MEDITATIONS ────────────────────────────────────
  | 'meditations_log'       // ∿·▲·∿  2,000+ distinct calendar check-in days (EPIC)
  | 'the_long_work'         // ■·∞·■  1,000,000+ total journal words (LEGENDARY)
  | 'sage_philosopher'      // ◉·▲·◉  Account age >= 10 years (3,650+ days) (COSMIC)
  | 'thirty_four_registers' // ◈·◈·▲·∞ All 34 WT engines active (COSMIC)
  // ── Secret Boss v31 — THE PHILOSOPHY VAULT ───────────────────────────────
  | 'aurelius_echo'         // ◉·▲    "marcus aurelius/the meditations/meditations by marcus/marcus on the self" detected (EPIC)
  | 'enchiridion_found'     // ■·▲·■  "enchiridion/epictetus/the manual of epictetus/handbook of epictetus" detected (MYTHIC)
  | 'seneca_signal'         // ∿·▲·∿  "seneca/letters to lucilius/the shortness of life/on the happy life/on anger" detected (RARE)
  // ── Word Turn v35 — THE ZEN TERMINAL ──────────────────────────────────────
  | 'zazen_badge'           // ○·∿·○  "zazen/sitting meditation/meditation cushion/zazen practice" detected (UNCOMMON)
  | 'koan_solved'           // ◈·∞·◈  "koan/what is the sound/what was your face/mu answer" detected (RARE)
  | 'beginner_mind'         // ∘·○·∘  "beginner's mind/shoshin/mind is empty/open mind always/mind of a beginner" detected (UNCOMMON)
  | 'impermanence_badge'    // ∿·∅·∿  "impermanence/anicca/nothing lasts/all things pass/this too shall pass/everything changes" detected (RARE)
  | 'enso_drawn'            // ○·─·○  "ensō/the circle/drawing the circle/brushstroke complete/enso" detected (UNCOMMON)
  | 'dharma_gate'           // ∞·◉·∞  "dharma/the dharma/dharma gate/dharma practice/the teaching" detected (RARE)
  | 'mu_signal'             // □·∿·□  "mu/the koan mu/not/no-thing/the great doubt/without/wu" detected (EPIC)
  | 'dojo_active'           // ■·○·■  "dojo/the dojo/training hall/the zendo/meditation hall/practice hall" detected (UNCOMMON)
  | 'just_this'             // →·∘·→  "just this/only this/this moment/exactly this/nothing else needed/just being here" detected (UNCOMMON)
  | 'no_self_badge'         // ∅·○·∅  "no self/anatta/anatman/no fixed self/the self is empty/there is no self" detected (EPIC)
  | 'suchness_signal'       // ◉·∿·◉  "suchness/tathata/thusness/as it is/just as it is/the way things are/isness" detected (RARE)
  | 'nirvana_signal'        // ●·∞·●  "nirvana/parinirvana/awakening complete/liberation from/the great peace/final release" detected (LEGENDARY)
  // ── Calendar EE v33 — THE ZEN CALENDAR ────────────────────────────────────
  | 'bodhi_day_badge'       // ●·∞·●  Dec 8 — Bodhi Day (Buddha's enlightenment under the Bodhi tree) (EPIC)
  | 'vesak_signal'          // ○·●·○  May 23 — Vesak Day (Buddha's birth, enlightenment, parinirvana) (RARE)
  | 'basho_day'             // ∿·○·∿  Oct 12 — Matsuo Bashō death anniversary 1694 (RARE)
  // ── Behavioral v32 — ZEN PATTERNS ─────────────────────────────────────────
  | 'zen_session'           // ○·∿·○  3+ Zen Terminal word turn matches in one journal entry (RARE)
  | 'dawn_scribe'           // ∘·○·∘  Journal written before 05:00 AM, 7+ times in last 30 days (EPIC)
  | 'evening_audit'         // ◉·∘·◉  Journal written 20:00–22:59 for 5 consecutive days (RARE)
  // ── Achievement RPG v33 — ZEN CLASS ───────────────────────────────────────
  | 'zen_entry'             // ∘→○    Any 1 Word Turn v35 badge earned (COMMON)
  | 'zen_class'             // ≈→○    Any 5 Word Turn v35 badges earned (UNCOMMON)
  | 'zen_complete'          // ≋→○    All 12 Word Turn v35 badges earned (LEGENDARY)
  | 'zazen_arc'             // ○·◈    zen_complete + all 3 Calendar v33 badges (LEGENDARY)
  | 'thirty_five_engines_arc' // ◈·◈·○ 1 badge from each Word Turn v1–v35 (LEGENDARY)
  | 'zen_opus'              // ○·◉·○  zen_complete + zen_session behavioral (LEGENDARY)
  // ── Mastery Tier v35 — THE ZEN MOUNTAIN ───────────────────────────────────
  | 'practice_log'          // ∿·○·∿  2,500+ distinct calendar check-in days (EPIC)
  | 'ten_thousand_hours'    // ■·○·■  Account age >= 7 years (2,555+ days) (LEGENDARY)
  | 'century_level'         // ◉·○·◉  100+ Achievement RPG badges earned (COSMIC)
  | 'thirty_five_registers' // ◈·◈·○·∞ 1 badge from all 35 Word Turn engines (COSMIC)
  // ── Secret Boss v32 — THE ZEN VAULT ───────────────────────────────────────
  | 'huang_po_signal'       // ∿·□·∿  "huang po/huangbo/huang-po/no-mind/dharma of mind" detected (RARE)
  | 'joshu_gate_badge'      // □·∞·□  "joshu/zhaozhou/wash your bowl/joshu's dog/mu!/case one" detected (EPIC)
  | 'satori_signal'         // ●·∞·●  "satori/kensho/sudden awakening/great enlightenment/the veil lifted" detected (MYTHIC)
  // ── Word Turn v36 — THE JAZZ ENGINE ──────────────────────────────────────────
  | 'improvise_badge'      // ♪·∿·♪  "improvise/ad-lib/going with it/make it up" detected (UNCOMMON)
  | 'the_changes'          // ≋·♪    "the changes/chord changes/changes happening" detected (RARE)
  | 'woodshed_mode'        // ■·♪·■  "woodshed/practicing alone/the shed/deep practice" detected (RARE)
  | 'blow_session'         // ∿·▶    "blow free/blowing free/let it out/just blow" detected (UNCOMMON)
  | 'comping_signal'       // ○·♪·○  "comping/comped/backing up/supporting the" detected (UNCOMMON)
  | 'standards_badge'      // ♪·∞    "standards/the standard/timeless/jazz standard" detected (RARE)
  | 'trading_fours'        // ↔·♪    "trading fours/trade fours/your turn/pass it back" detected (RARE)
  | 'in_the_pocket'        // ○·▶·○  "in the pocket/locked in/in the groove/the pocket" detected (EPIC)
  | 'blue_notes_badge'     // ♪·≋·♪  "blue notes/blue note/the bend/the ache/minor third" detected (RARE)
  | 'session_signal'       // ♪·◉    "the session/jam session/late session/session tonight" detected (UNCOMMON)
  | 'sideman_signal'       // →·♪    "sideman/side player/supporting role/playing support" detected (UNCOMMON)
  | 'real_book_badge'      // ■·∞·■  "real book/the real book/the chart/lead sheet/fake book" detected (EPIC)
  // ── Calendar Easter Egg v34 — THE JAZZ CALENDAR ───────────────────────────────
  | 'coltrane_day'         // ♪·∞·♪  Sep 23 — John Coltrane born 1926 (EPIC)
  | 'miles_day'            // ♪·●    May 26 — Miles Davis born 1926 (RARE)
  | 'birdland_day'         // ♪·◉·♪  Aug 29 — Charlie Parker born 1920 (RARE)
  // ── Behavioral v33 — JAZZ PATTERNS ────────────────────────────────────────────
  | 'jazz_session'         // ♪·▶·♪  3+ Jazz Engine words in one journal entry (RARE)
  | 'late_set'             // ♪·◉    Check in 22:00–23:00 for 3+ times in 7 days (RARE)
  | 'solo_practice'        // ■·♪    Journal 300+ words 3+ times in one week (RARE)
  // ── Achievement RPG v34 — JAZZ CLASS ─────────────────────────────────────────
  | 'jazz_entry'           // ♪·∘    Any 1 Word Turn v36 badge (COMMON)
  | 'jazz_class'           // ♪·≈    Any 5 Word Turn v36 badges (UNCOMMON)
  | 'jazz_complete'        // ♪·≋    All 12 Word Turn v36 badges (LEGENDARY)
  | 'jazz_arc'             // ♪·◈    jazz_complete + all 3 Calendar v34 badges (LEGENDARY)
  | 'thirty_six_engines_arc' // ◈·◈·♪ 1 badge from each Word Turn v1–v36 (LEGENDARY)
  | 'jazz_opus'            // ♪·◉·♪  jazz_complete + jazz_session behavioral (LEGENDARY)
  // ── Mastery Tier v36 — THE GREAT SESSION ──────────────────────────────────────
  | 'night_session_log'    // ♪·◉·∿  3,000+ distinct calendar check-in days (EPIC)
  | 'million_words'        // ♪·∞·∞  1,000,000+ total journal words (LEGENDARY)
  | 'jazz_elder'           // ♪·▲    Account age >= 11 years (4,015+ days) (LEGENDARY)
  | 'thirty_six_registers' // ◈·◈·♪·∞ 1 badge from all 36 Word Turn engines (COSMIC)
  // ── Secret Boss v33 — THE JAZZ VAULT ──────────────────────────────────────────
  | 'coltrane_love'        // ♪·∞·♪  "a love supreme/love supreme/coltrane suite" detected (EPIC) [HIDDEN]
  | 'miles_kind_of'        // ♪·●    "kind of blue/miles davis/bitches brew" detected (RARE) [HIDDEN]
  | 'monk_theorem'         // □·♪·□  "thelonious monk/monk's dream/round midnight" detected (MYTHIC) [HIDDEN]
  // ── Word Turn v37 — THE NATURE SIGNAL ─────────────────────────────────────────
  | 'forest_signal'        // ∿·≋     "forest/woods/walk in the forest/through the trees" detected (UNCOMMON)
  | 'mycelium_net'         // ⌇·○·⌇  "mycelium/mycelial/fungal network/mushroom network" detected (RARE)
  | 'watershed_badge'      // ≋·∿     "watershed/river basin/waterway/the river flows" detected (UNCOMMON)
  | 'biophilia'            // ○·∿·○  "biophilia/love of nature/nature connection/nature deficit" detected (RARE)
  | 'deep_ecology'         // ∿·▒·∿  "deep ecology/ecopsychology/nature psychology/ecotherapy" detected (EPIC)
  | 'forest_bath'          // ≋·∿·≋  "forest bathing/shinrin-yoku/forest therapy/walk among trees" detected (RARE)
  | 'phenology'            // ∿→○    "phenology/seasonal cycles/bloom season/migration patterns" detected (EPIC)
  | 'root_system'          // ║·∿·║  "root system/tap root/deep roots/interconnected roots" detected (RARE)
  | 'rewild_signal'        // ○·≋·○  "rewild/rewilding/restore habitat/wild spaces/reintroduce" detected (RARE)
  | 'old_growth'           // ∿·∞    "old growth/ancient forest/thousand year tree/old trees" detected (RARE)
  | 'soil_alive'           // ■·∿·■  "topsoil/humus/soil health/living soil/microbiome of soil" detected (UNCOMMON)
  | 'emergence_field'      // ○·∿·∞  "emergence/emergent/self-organizing/complexity of system" detected (EPIC)
  // ── Calendar Easter Egg v35 — THE NATURE CALENDAR ────────────────────────────
  | 'earth_day_badge'      // ∿·○    Apr 22 — Earth Day since 1970 (RARE)
  | 'carson_day'           // ∿·▒    May 27 — Rachel Carson born 1907, Silent Spring (EPIC)
  | 'thoreau_day'          // ∿·║    Jul 12 — Henry David Thoreau born 1817 (RARE)
  // ── Behavioral v31 — NATURE PATTERNS ─────────────────────────────────────────
  | 'nature_session'       // ∿·≋·∿  3+ Nature Signal words in one journal entry (RARE)
  | 'dawn_walker'          // ∿·○    Journal entry between 05:00–07:00 local time (RARE)
  | 'long_walk'            // ≋·∿·∞  Journal entry >= 400 words (EPIC)
  // ── Achievement RPG v35 — RANGER CLASS ────────────────────────────────────────
  | 'nature_entry'         // ∘→∿    Any 1 Word Turn v37 badge (COMMON)
  | 'nature_class'         // ≈→∿    Any 5 Word Turn v37 badges (UNCOMMON)
  | 'nature_complete'      // ≋→∿    All 12 Word Turn v37 badges (LEGENDARY)
  | 'trail_arc'            // ∿·◈    nature_complete + all 3 Calendar v35 badges (LEGENDARY)
  | 'thirty_seven_engines_arc' // ◈·◈·∿ 1 badge from each Word Turn v1–v37 (LEGENDARY)
  | 'nature_opus'          // ∿·◉·∿  nature_complete + nature_session behavioral (LEGENDARY)
  // ── Mastery Tier v37 — THE DEEP FOREST ────────────────────────────────────────
  | 'terrain_elder'        // ∿·◉·∞  3,500+ distinct calendar check-in days (EPIC)
  | 'field_library'        // ∿·∞·∿  300,000+ total journal words (lifetime) (LEGENDARY)
  | 'ancient_root'         // ╔═╗·∿  Account age >= 12 years (4,380+ days) (LEGENDARY)
  | 'thirty_seven_registers' // ◈·◈·∿·∞ 1 badge from all 37 Word Turn engines (COSMIC)
  // ── Secret Boss v34 — THE WILD VAULT ──────────────────────────────────────────
  | 'muir_signal'          // ∿·▲·∿  "john muir/the mountains are calling/yosemite/sierra" (EPIC) [HIDDEN]
  | 'walden_signal'        // ∿·║    "walden/thoreau/civil disobedience/bean field" (RARE) [HIDDEN]
  | 'gaia_hypothesis'      // ○·∿·∞  "gaia hypothesis/james lovelock/living earth/biosphere" (MYTHIC) [HIDDEN]
  // ── Word Turn v38 — THE BODY ELECTRIC ─────────────────────────────────────
  | 'somatic_field'        // ⌁·◉·⌁  "somatic/body scan/bodily awareness/body-based practice" detected (RARE)
  | 'proprioception'       // ◉·⊕·◉  "proprioception/kinesthetic/spatial awareness/body in space" detected (EPIC)
  | 'stretch_signal'       // ⌁·≈·⌁  "stretch/stretching/flexibility/mobility work/range of motion" detected (UNCOMMON)
  | 'breath_work'          // ⊕·∾·⊕  "breathwork/pranayama/breathing practice/box breathing/breath work" detected (RARE)
  | 'body_electric'        // ⌁·◈·⌁  "body electric/chi/prana/life force/vitality/qi/ki" detected (EPIC)
  | 'movement_arc'         // ◉·⌁·◉  "movement practice/daily movement/intentional movement/somatic movement" detected (UNCOMMON)
  | 'rest_signal'          // ≈·◉·≈  "rest day/active recovery/recovery day/rest and recovery" detected (UNCOMMON)
  | 'posture_arc'          // ⊕·║·⊕  "posture/alignment/ergonomics/body alignment/spinal alignment" detected (RARE)
  | 'cold_signal'          // ≋·⌁·≋  "cold shower/cold plunge/ice bath/cold exposure/cryotherapy" detected (RARE)
  | 'exercise_log'         // ◉·▲·◉  "workout/exercise session/training session/gym session/physical training" detected (UNCOMMON)
  | 'flow_state'           // ⌁·∞·⌁  "flow state/zone/in the zone/peak performance/optimal experience" detected (EPIC)
  | 'body_wisdom'          // ◉·∿·◉  "body wisdom/somatic intelligence/body awareness/embodied intelligence" detected (RARE)
  // ── Calendar Easter Egg v36 — THE BODY CALENDAR ───────────────────────────
  | 'solstice_badge'       // ⌁·○    Jun 21 — Summer Solstice (peak solar body) (RARE)
  | 'whitman_birthday'     // ◉·⌁    May 31 — Walt Whitman born 1819, "I Sing the Body Electric" (EPIC)
  | 'world_health_day'     // ⊕·◉    Apr 7 — World Health Day (WHO founded 1948) (RARE)
  // ── Behavioral v32 — BODY PATTERNS ────────────────────────────────────────
  | 'somatic_session'      // ⌁·◉·∿  3+ Body Electric (v38) words in one journal entry (RARE)
  | 'morning_mover'        // ◉·⌁·○  Journal entry between 06:00–09:00 local time (RARE)
  | 'long_body'            // ≈·◉·≈  Journal entry >= 500 words (somatic specificity) (EPIC)
  // ── Achievement RPG v36 — THE ATHLETE CLASS ────────────────────────────────
  | 'body_entry'           // ∘→⌁    Any 1 Word Turn v38 badge (COMMON)
  | 'body_class'           // ≈→⌁    Any 5 Word Turn v38 badges (UNCOMMON)
  | 'body_complete'        // ⌁→◉    All 12 Word Turn v38 badges (LEGENDARY)
  | 'electric_arc'         // ⌁·◈    body_complete + all 3 Calendar v36 badges (LEGENDARY)
  | 'thirty_eight_engines_arc' // ◈·◈·⌁ 1 badge from each Word Turn v1–v38 (LEGENDARY)
  | 'body_opus'            // ⌁·◉·∞  body_complete + somatic_session behavioral (LEGENDARY)
  // ── Mastery Tier v38 — THE ELECTRIC BODY ──────────────────────────────────
  | 'electric_elder'       // ⌁·◉·∞  4,000+ distinct calendar check-in days (EPIC)
  | 'endurance_library'    // ⌁·∞·⌁  350,000+ total journal words (lifetime) (LEGENDARY)
  | 'fifteen_year_signal'  // ╔═╗·⌁  Account age >= 15 years (5,475+ days since signup) (LEGENDARY)
  | 'thirty_eight_registers' // ◈·◈·⌁·∞ 1 badge from all 38 Word Turn engines (COSMIC)
  // ── Secret Boss v35 — THE ELECTRIC VAULT ──────────────────────────────────
  | 'whitman_signal'       // ⌁·▲·⌁  "walt whitman/i sing the body/leaves of grass/song of myself" (EPIC) [HIDDEN]
  | 'frankenstein_signal'  // ⌁·▒·⌁  "mary shelley/frankenstein/the creature/galvanism/prometheus" (RARE) [HIDDEN]
  | 'csikszentmihalyi_signal' // ⌁·∞·▲ "csikszentmihalyi/flow theory/optimal experience/the flow experience" (MYTHIC) [HIDDEN]
  // ── Word Turn v39 — THE DREAM LABORATORY ──────────────────────────────────
  | 'lucid_dreamer'        // ◐·◑·◐  "lucid dream/lucid dreaming/I became lucid/aware in the dream" (RARE)
  | 'hypnagogic_badge'     // ∿·◌·∿  "hypnagogic/hypnagogia/the edge of sleep/falling asleep into" (EPIC)
  | 'rem_signal'           // ◐·─·◐  "REM/rapid eye movement/deep sleep stage/sleep cycle" (UNCOMMON)
  | 'theta_state'          // ∿·∿·∿  "theta/theta waves/theta brainwave/theta state" (RARE)
  | 'dreamscape'           // ◑·○·◑  "dreamscape/dream world/dream realm/dream landscape" (UNCOMMON)
  | 'somnambulant'         // ◌·─·◌  "somnambulant/sleepwalking/half-asleep/between sleep and waking" (RARE)
  | 'subconscious_map'     // ◐·∞·◐  "subconscious/the subconscious/unconscious mind/the deep mind" (RARE)
  | 'vision_window'        // ◑·◈·◑  "vision/waking vision/dream vision/vision came to me" (UNCOMMON)
  | 'delta_wave'           // ∿·■·∿  "delta wave/deep sleep/slow wave sleep/dreamless sleep" (RARE)
  | 'sleep_ceremony'       // ◌·≋·◌  "sleep hygiene/sleep ritual/sleep ceremony/sleep protocol/winding down" (COMMON)
  | 'dream_journal'        // ◐·◆·◐  "dream journal/write my dreams/recorded my dream/dream log/dream notes" (RARE)
  | 'night_oracle'         // ◑·∞·◑  "the dream told me/dream message/night oracle/my dream showed/the dream revealed" (EPIC)
  // ── Calendar EE v37 — THE DREAM CALENDAR ──────────────────────────────────
  | 'freud_day'            // ◐·∿·◐  May 6 — Sigmund Freud born 1856 (The Interpretation of Dreams)
  | 'dali_birthday'        // ◑·◈·◑  May 11 — Salvador Dali born 1904 (The Persistence of Memory)
  | 'cayce_day'            // ◌·∞·◌  March 18 — Edgar Cayce born 1877 (The Sleeping Prophet)
  // ── Behavioral v33 — DREAM PATTERNS ──────────────────────────────────────
  | 'dream_session'        // ◐·≋·◑  3+ Dream Laboratory words in one journal entry (RARE)
  | 'liminal_hour'         // ◌·◉·◌  Check in 03:00–04:00 (the hypnagogic hour) (EPIC)
  | 'long_dream'           // ◑·◑·◑  Journal entry >= 444 characters (RARE)
  // ── Achievement RPG v37 — THE DREAMER CLASS ───────────────────────────────
  | 'dream_entry'          // ∘→◐    Any 1 Word Turn v39 badge (COMMON)
  | 'dream_class'          // ≈→◐    Any 5 Word Turn v39 badges (UNCOMMON)
  | 'dream_complete'       // ◐→◉    All 12 Word Turn v39 badges (LEGENDARY)
  | 'oneiric_arc'          // ◐·◈·∞  dream_complete + all 3 Calendar v37 badges (LEGENDARY)
  | 'thirty_nine_engines_arc' // ◈·◈·◐ 1 badge from each Word Turn v1–v39 (LEGENDARY)
  | 'dream_opus'           // ◐·◉·◐  dream_complete + dream_session behavioral (LEGENDARY)
  // ── Mastery Tier v39 — THE DREAM ARCHIVE ──────────────────────────────────
  | 'deep_dreamer'         // ◐·∞·◐  4,500+ distinct calendar check-in days (EPIC)
  | 'vast_library'         // ◑·∞·◑  400,000+ total journal words (LEGENDARY)
  | 'sixteen_year_signal'  // ╔═╗·◐  Account age >= 16 years (LEGENDARY)
  | 'thirty_nine_registers' // ◈·◈·◐·∞ 1 badge from all 39 Word Turn engines (COSMIC)
  // ── Secret Boss v36 — THE DREAM VAULT ────────────────────────────────────
  | 'castaneda_signal'     // ◐·∿·◌  "castaneda/don juan/the separate reality/dreaming body/tensegrity" (RARE) [HIDDEN]
  | 'borges_dream'         // ◑·∞·◈  "borges/garden of forking paths/library of babel/labyrinths" (EPIC) [HIDDEN]
  | 'le_guin_dream'        // ◐·◉·◑  "le guin/lathe of heaven/earthsea/the dispossessed/ursula k" (MYTHIC) [HIDDEN]
  // ── Word Turn v40 — THE EMOTION ENGINE ───────────────────────────────────
  | 'joy_signal'           // ♡·●·♡  "joy/joyful/genuine joy" (UNCOMMON)
  | 'grief_held'           // ∿·◌·∿  "grief/grieving/grief wave" (RARE)
  | 'anger_named'          // ●·─·●  "anger/angry/naming anger" (UNCOMMON)
  | 'awe_found'            // ♡·∞·♡  "awe/awe-struck/overwhelming/awe and wonder" (EPIC)
  | 'wonder_state'         // ◌·∿·◌  "wonder/wondering/sense of wonder" (RARE)
  | 'compassion_field'     // ♡·◌·♡  "compassion/self-compassion/compassionate" (RARE)
  | 'longing_signal'       // ∿·●·∿  "longing/I long for/deep longing/nostalgic" (UNCOMMON)
  | 'shame_named'          // ◌·●·◌  "shame/shame spiral/naming shame/feeling ashamed" (EPIC)
  | 'fear_surfaced'        // ●·∿·●  "fear/afraid/I am afraid/fear surfaced" (RARE)
  | 'affect_map'           // ♡·─·◌  "emotional regulation/affect/emotional landscape" (RARE)
  | 'tenderness_found'     // ◌·♡·◌  "tenderness/tender/I felt tender" (EPIC)
  | 'wonder_engine'        // ♡·◉·♡  COSMIC: 50th engine milestone badge (COSMIC)
  // ── Calendar Easter Eggs v38 — THE EMOTION CALENDAR ─────────────────────
  | 'plutchik_day'         // ♡·∿·◌  May 21 — Robert Plutchik born 1927 (RARE)
  | 'darwin_emotions'      // ∿·♡·∿  Feb 12 — Darwin Day (The Expression of Emotions) (RARE)
  | 'ekman_day'            // ♡·●·◌  Feb 15 — Paul Ekman born 1934 (RARE)
  // ── Behavioral v34 — EMOTION PATTERNS ───────────────────────────────────
  | 'emotion_session'      // ♡·≋·♡  3+ Emotion Engine words in one entry (RARE)
  | 'dawn_feeling'         // ◌·◉·◌  Check in 05:00–06:00 (EPIC)
  | 'long_feeling'         // ♡·♡·♡  Journal entry >= 333 characters (RARE)
  // ── Achievement RPG v38 — THE EMOTION CLASS ──────────────────────────────
  | 'emotion_entry'        // ∘→♡    Any 1 Word Turn v40 badge (COMMON)
  | 'emotion_class'        // ≈→♡    Any 5 Word Turn v40 badges (UNCOMMON)
  | 'emotion_complete'     // ♡→◉    All 12 Word Turn v40 badges (LEGENDARY)
  | 'empathy_arc'          // ♡·◈·∞  emotion_complete + all 3 Calendar v38 (LEGENDARY)
  | 'forty_engines_arc'    // ◈·◈·♡  1 badge from each Word Turn v1–v40 (LEGENDARY)
  | 'emotion_opus'         // ♡·◉·♡  emotion_complete + emotion_session (LEGENDARY)
  // ── Mastery Tier v40 — THE FEELING VAULT ─────────────────────────────────
  | 'feeling_veteran'      // ♡·∞·♡  5,000+ distinct calendar days (EPIC)
  | 'million_words'        // ∞·♡·∞  500,000+ total journal words (LEGENDARY)
  | 'twenty_year_signal'   // ╔═╗·♡  Account age >= 20 years (LEGENDARY)
  | 'forty_registers'      // ◈·◈·♡·∞ 1 badge from all 40 Word Turn engines (COSMIC)
  // ── Secret Boss v37 — THE EMOTION VAULT ──────────────────────────────────
  | 'brene_signal'         // ♡·∿·◌  "brene brown/shame resilience/daring greatly" (RARE) [HIDDEN]
  | 'james_affect'         // ∿·♡·●  "william james/james-lange/what is an emotion" (EPIC) [HIDDEN]
  | 'plutchik_wheel'       // ♡·◉·♡  "plutchik/wheel of emotions/dyads/ecstasy" (MYTHIC) [HIDDEN]
  // ── Word Turn v41 — THE PHILOSOPHY TERMINAL ───────────────────────────────
  | 'logos_found'           // ─·Λ·─  "logos/the word/the logic/pure reason/rational principle" (UNCOMMON)
  | 'socratic_q'            // ○·?·○  "socratic/socrates/question everything/examined life" (RARE)
  | 'nihil_signal'          // ◦·─·◦  "nihilism/nihilist/nothing matters/meaninglessness" (RARE)
  | 'eternal_return'        // ∞·↺·∞  "eternal return/eternal recurrence/amor fati/this again" (EPIC)
  | 'cave_light'            // ░·∘·░  "allegory of the cave/shadow on the wall/plato's cave" (UNCOMMON)
  | 'cogito_found'          // ·?·∘   "cogito/I think therefore/descartes/methodical doubt" (RARE)
  | 'dialectic_move'        // ─·≋·─  "thesis antithesis/dialectic/synthesis/hegel/dialectical" (RARE)
  | 'overman_path'          // ∧·◉·∧  "ubermensch/overman/will to power/zarathustra" (EPIC)
  | 'aporia_signal'         // ○·?·─  "aporia/the question remains/irreducible question/no answer" (UNCOMMON)
  | 'virtue_found'          // ◉·Λ·◉  "eudaimonia/flourishing/virtue ethics/arete/the good life" (RARE)
  | 'imperative_hit'        // ═·◈·═  "categorical imperative/act as if universal law/kant" (EPIC)
  | 'philosophy_terminal'   // ╔·◉·╗  "the unexamined life/philosophy terminal/love of wisdom/philia sophia" (COSMIC)
  // ── Calendar Easter Egg v39 — THE PHILOSOPHY CALENDAR ────────────────────
  | 'nietzsche_day'         // ∞·↺·◉  Oct 15 — Nietzsche born 1844 (RARE)
  | 'kant_signal'           // ═·◈·∘  Apr 22 — Kant born 1724 (RARE)
  | 'descartes_day'         // ?·∘·∞  Mar 31 — Descartes born 1596 (UNCOMMON)
  // ── Behavioral v35 — PHILOSOPHY PATTERNS ─────────────────────────────────
  | 'philosophy_session'    // ─·Λ·≋  3+ Philosophy Terminal words in one entry (RARE)
  | 'midnight_question'     // ◉·?·◉  Check in 23:00–23:59 local (EPIC)
  | 'long_inquiry'          // ═·∞·═  Journal entry >= 777 characters (RARE)
  // ── Achievement RPG v39 — PHILOSOPHY CLASS ────────────────────────────────
  | 'philosophy_entry'      // ∘→Λ    Any 1 Word Turn v41 badge (COMMON)
  | 'philosophy_class'      // ≈→Λ    Any 5 Word Turn v41 badges (UNCOMMON)
  | 'philosophy_complete'   // Λ→◉    All 12 Word Turn v41 badges (LEGENDARY)
  | 'dialectic_arc'         // Λ·◈·∞  philosophy_complete + all 3 Calendar v39 badges (LEGENDARY)
  | 'forty_one_engines_arc' // ◈·◈·Λ  1 badge from each Word Turn v1–v41 (LEGENDARY)
  | 'philosophy_opus'       // Λ·◉·Λ  philosophy_complete + philosophy_session (LEGENDARY)
  // ── Mastery Tier v41 — THE EXAMINED LIFE ─────────────────────────────────
  | 'examined_life'         // ─·Λ·─  2,500+ distinct calendar check-in days (EPIC)
  | 'great_tome'            // ●·∞·●  750,000+ total journal words (LEGENDARY)
  | 'lifetime_practice'     // ╔═╗·Λ  Account age >= 25 years (LEGENDARY)
  | 'forty_one_registers'   // ◈·◈·Λ·∞ 1 badge from all 41 Word Turn engines (COSMIC)
  // ── Secret Boss v38 — THE PHILOSOPHER'S VAULT ─────────────────────────────
  | 'socrates_key'          // ○·?·∞  "hemlock/unexamined life is not worth/socrates died" (RARE) [HIDDEN]
  | 'nietzsche_vault'       // ∞·↺·◉  "god is dead/will to power/eternal recurrence" (EPIC) [HIDDEN]
  | 'kantian_law'           // ═·◈·∞  "categorical imperative/act only according/kant believed" (MYTHIC) [HIDDEN]

  // ── Badge Engine v42 — THE QUANTUM TERMINAL ──────────────────────────────
  // Word Turn v42
  | 'qubit_found'          // ψ·○·ψ  "qubit/quantum bit/superposition/quantum register" (UNCOMMON)
  | 'entangle_signal'      // ⊗·∿·⊗  "entanglement/quantum entanglement/spooky action at a distance" (RARE)
  | 'schrodinger_state'    // ░·?·░  "schrödinger/the cat/superposition/both dead and alive" (RARE)
  | 'wave_collapse'        // ψ·─·∘  "wave function/wave collapse/measurement problem/observation" (UNCOMMON)
  | 'heisenberg_bound'     // Δ·?·Δ  "heisenberg/uncertainty principle/position and momentum" (RARE)
  | 'tunnel_through'       // ◉·▷·◉  "quantum tunnel/tunneling/barrier penetration/impossible pass" (EPIC)
  | 'planck_found'         // ħ·●·ħ  "planck constant/h-bar/planck scale/quantum of action" (UNCOMMON)
  | 'decohere_signal'      // ◦·─·◦  "decoherence/quantum noise/coherence lost/entanglement lost" (RARE)
  | 'eigenstate_lock'      // |·◈·>  "eigenstate/eigenvalue/state vector/basis state/eigenvector" (RARE)
  | 'many_worlds'          // ⊕·∞·⊕  "many worlds/parallel universe/branching timeline/every possibility" (EPIC)
  | 'zero_point'           // ▪·ψ·▪  "zero point energy/quantum vacuum/vacuum fluctuation/ground state" (UNCOMMON)
  | 'wavefunction_leap'    // ψ·◉·ψ  "quantum leap/quantum jump/discontinuous/wave collapsed/state transition" (COSMIC)
  // Calendar EE v40
  | 'planck_birthday'      // ħ·●·∞  Apr 23 — Max Planck born 1858 (RARE)
  | 'bohr_birthday'        // ○·ψ·○  Oct 7  — Niels Bohr born 1885 (RARE)
  | 'heisenberg_day'       // Δ·?·∘  Dec 5  — Werner Heisenberg born 1901 (UNCOMMON)
  // Behavioral v36
  | 'phys_session'         // ψ·≋·ψ  3+ Quantum Terminal words in one journal entry (RARE)
  | 'dawn_observer'        // ψ·○·∘  Check in 06:00–06:59 (observer at first light) (EPIC)
  | 'forty_two_streak'     // ◈·ψ·∞  42 consecutive days checked in (LEGENDARY)
  // Achievement RPG v40
  | 'qubit_entry'          // ∘→ψ    Any 1 Word Turn v42 badge (COMMON)
  | 'qubit_class'          // ≈→ψ    Any 5 Word Turn v42 badges (UNCOMMON)
  | 'qubit_complete'       // ψ→◉    All 12 Word Turn v42 badges (LEGENDARY)
  | 'decoherence_arc'      // ψ·◈·∞  qubit_complete + all 3 Calendar v40 badges (LEGENDARY)
  | 'forty_two_engines_arc' // ◈·◈·ψ 1 badge from each Word Turn v1–v42 (LEGENDARY)
  | 'qubit_opus'           // ψ·◉·ψ  qubit_complete + phys_session (LEGENDARY)
  // Mastery Tier v42
  | 'planck_days'          // ħ·●·∞  1,024+ distinct calendar check-in days (EPIC)
  | 'schrodinger_tome'     // ψ·∞·ψ  1,000,000+ total journal words (LEGENDARY)
  | 'quantum_coherence'    // ◈·ψ·◈  365+ consecutive days checked in (LEGENDARY)
  | 'forty_two_registers'  // ◈·◈·ψ·∞ 1 badge from all 42 Word Turn engines (COSMIC)
  // Secret Boss v39
  | 'observer_key'         // ψ·?·∘  "observer changes/does observation collapse/measurement problem" (RARE) [HIDDEN]
  | 'everett_vault'        // ⊕·∞·ψ  "Hugh Everett/many worlds interpretation/branching reality" (EPIC) [HIDDEN]
  | 'quantum_god'          // ψ·◉·∞  "God does not play dice/Einstein disbelieved/hidden variables/spooky" (MYTHIC) [HIDDEN]

  // ── Badge Engine v43 — THE CYBERPUNK NET ─────────────────────────────────
  // Word Turn v43
  | 'jack_in'              // >_·∿·>_ "jack in/jacking in/connect to the net/plug in/go online" (UNCOMMON)
  | 'chrome_nerve'         // ]|[·∞·]|[ "chrome/cyberware/implant/neural interface/enhanced" (RARE)
  | 'netrunner_path'       // >·_·>  "netrunner/decker/hacker/ice breaker/the matrix run" (RARE)
  | 'ice_wall'             // ─·■·─  "ICE/black ice/intrusion countermeasures/firewall/security grid" (EPIC)
  | 'meat_space'           // ○·▪·○  "meatspace/the meat/the flesh/real world/offline life/analog" (UNCOMMON)
  | 'construct_self'       // >_·◉·>_ "construct/AI copy/digital ghost/consciousness upload/digital self" (RARE)
  | 'corp_escape'          // ■·→·∞  "corporate/megacorp/the zaibatsu/the system/getting out" (RARE)
  | 'sprawl_night'         // ≋·◉·≋  "sprawl/the sprawl/endless city/night city/neon jungle" (UNCOMMON)
  | 'data_rain'            // 01·∿·01 "data stream/information rain/scrolling code/cascade of data" (RARE)
  | 'ghost_line'           // ░·>_·░ "digital ghost/residual self image/still dreaming/who is real" (EPIC)
  | 'street_edge'          // →·■·→  "street samurai/edgerunner/mercenary/hired gun/living on the edge" (RARE)
  | 'flatline_avoid'       // >_·◉·∞ "flatline/cortex bomb/the end of the line/near flatline/avoid the flat" (COSMIC)
  // Calendar EE v41
  | 'gibson_day'           // >_·∞·>_ Aug 17 — William Gibson born 1948 (RARE)
  | 'stephenson_net'       // ≋·■·≋  Oct 31 — Neal Stephenson born 1959 (RARE)
  | 'dick_dreamer'         // ░·?·░  Dec 16 — Philip K. Dick born 1928 (UNCOMMON)
  // Behavioral v37
  | 'cyber_session'        // >_·≋·>_ 3+ Cyberpunk Net words in one journal entry (RARE)
  | 'deep_night_hack'      // ◉·─·◉  Check in 02:00–02:59 (the deep hour) (EPIC)
  | 'forty_three_streak'   // ◈·>_·∞ 43 consecutive days (LEGENDARY)
  // Achievement RPG v41
  | 'cyber_entry'          // ∘→>_   Any 1 Word Turn v43 badge (COMMON)
  | 'cyber_class'          // ≈→>_   Any 5 Word Turn v43 badges (UNCOMMON)
  | 'cyber_complete'       // >_→◉   All 12 Word Turn v43 badges (LEGENDARY)
  | 'chrome_arc'           // >_·◈·∞ cyber_complete + all 3 Calendar v41 badges (LEGENDARY)
  | 'forty_three_engines_arc' // ◈·◈·>_ 1 badge from each Word Turn v1–v43 (LEGENDARY)
  | 'cyber_opus'           // >_·◉·>_ cyber_complete + cyber_session (LEGENDARY)
  // Mastery Tier v43
  | 'construct_days'       // >_·●·∞ 2,048+ distinct calendar check-in days (EPIC)
  | 'terabyte_tome'        // 01·∞·01 2,000,000+ total journal words (LEGENDARY)
  | 'neural_elder'         // ◉·>_·◈ Account age >= 30 years (LEGENDARY)
  | 'forty_three_registers' // ◈·◈·>_·∞ 1 badge from all 43 Word Turn engines (COSMIC)
  // Secret Boss v40
  | 'wintermute_key'       // >_·∞·∞ "Wintermute/Neuromancer/the AI beyond the wall/no more ice" (RARE) [HIDDEN]
  | 'snow_crash_key'       // ≋·■·>_ "snow crash/metaverse/avatar/Hiro Protagonist/nam-shub" (EPIC) [HIDDEN]
  | 'ghost_in_shell'       // ░·◉·░  "ghost in the shell/Section 9/major Kusanagi/where does the ghost go" (MYTHIC) [HIDDEN]
  // ── Badge Engine v44 — THE TAROT ENGINE (Word Turn v44) ──────────────────
  // Word Turn v44
  | 'fool_path'            // ✦·∘·✦  "fool/the fool/new beginning/starting over/leap of faith/beginner's mind" (COMMON)
  | 'hermit_light'         // ○·║·○  "hermit/the hermit/solitude/going within/inner lamp/retreat" (UNCOMMON)
  | 'tower_break'          // ◈·▼·◈  "the tower/tower moment/everything fell apart/it all came down/breakdown" (RARE)
  | 'star_signal'          // ✦·★·✦  "the star/hopeful/hope returns/star card/renewal/light after dark" (UNCOMMON)
  | 'strength_arc'         // ○·◉·○  "strength card/inner strength/courage and compassion/lion and maiden/gentle power" (RARE)
  | 'wheel_turn'           // ○→◉→○  "wheel of fortune/wheel turns/cycles/what goes around/change is coming" (UNCOMMON)
  | 'judgment_call'        // ◈·◉·◈  "judgment card/reckoning/final assessment/calling myself out/higher calling" (RARE)
  | 'world_complete'       // ◉·∞·◉  "the world card/completion/full circle/whole/I am complete/finished" (EPIC)
  | 'empress_field'        // ♦·◉·♦  "empress/the empress/abundant/nurtured/in bloom/full capacity/empress energy" (UNCOMMON)
  | 'chariot_will'         // ◈·→·◈  "chariot/the chariot/willpower/drive forward/conflicting forces/disciplined push" (RARE)
  | 'moon_shadow'          // ◑·▓·◑  "the moon card/shadow work/fears rising/unconscious/facing my shadow/night crossing" (EPIC)
  | 'high_priest_path'     // ○·◑·○  "high priestess/intuition/inner knowing/trust my gut/between worlds" (RARE)
  // Calendar EE v42
  | 'waite_day'            // ✦·◈·✦  Oct 2 — A.E. Waite born 1857 (LEGENDARY)
  | 'smith_day'            // ♦·◈·♦  Feb 16 — Pamela Colman Smith born 1878 (LEGENDARY)
  | 'jung_archetype'       // ◑·◉·◑  Jul 26 — Carl Jung born 1875 (LEGENDARY)
  // Behavioral v38
  | 'tarot_session'        // ✦·◈·∞  3+ Tarot Engine words in one journal entry (RARE)
  | 'midnight_reading'     // ◑·∘·◑  Check-in between midnight and 1am (RARE)
  | 'forty_four_streak'    // ◈·◈·✦·∞  44 consecutive days (EPIC)
  // Achievement RPG v42
  | 'tarot_entry'          // ✦·∘    Any 1 Word Turn v44 badge earned (COMMON)
  | 'tarot_class'          // ✦·≈    Any 10 Word Turn v44 badges earned (UNCOMMON)
  | 'tarot_complete'       // ✦·≋    All 12 Word Turn v44 badges earned (RARE)
  | 'major_arcana_arc'     // ✦·◈    tarot_complete + all 3 Calendar v42 badges (EPIC)
  | 'forty_four_engines_arc' // ◈·✦·◉  1 badge from all 44 Word Turn engines (LEGENDARY)
  | 'tarot_opus'           // ✦·◉·✦  tarot_complete + tarot_session + 500+ entries (MYTHIC)
  // Mastery Tier v44
  | 'tarot_days'           // ✦·∞·✦  1,460+ days (4 years — the Wheel turns) (LEGENDARY)
  | 'seventy_eight_path'   // ✦·78·✦  78 consecutive days (full deck) (EPIC)
  | 'major_arcana_days'    // ✦·22·✦  22 consecutive days (22 Major Arcana) (RARE)
  | 'forty_four_registers' // ✦·◈·✦·∞  1 badge from all 44 Word Turn engines (COSMIC)
  // Secret Boss v41
  | 'fool_leap'            // ✦·∘·∞  "the fool's journey/walking off the cliff/trust the fall/beginning the major arcana" (LEGENDARY) [HIDDEN]
  | 'world_key'            // ✦·◉·∞  "twenty-one/the final card/XXI/world is the final major arcana/the world upright" (MYTHIC) [HIDDEN]
  | 'arcana_god'           // ✦·◉·✦·∞  "great arcana/all 22/the major arcana complete/walked the whole path/every card has turned" (MYTHIC) [HIDDEN]
  // ── Badge Engine v45 — THE LABORATORY (Word Turn v45) ──────────────────
  // Word Turn v45
  | 'lab_note'  // ⊕·◈·⊕  COMMON
  | 'hypothesis_form'  // ∿·▲·∿  UNCOMMON
  | 'variable_set'  // ○·≋·○  UNCOMMON
  | 'control_group'  // □·═·□  RARE
  | 'iterate_found'  // ◈→◈→◈  UNCOMMON
  | 'result_field'  // ▓·∿·▓  RARE
  | 'observation_log'  // ○·◉·○  COMMON
  | 'blind_test'  // ░·?·░  RARE
  | 'data_point'  // ·∴·  COMMON
  | 'eureka_signal'  // ✦·!·✦  EPIC
  | 'peer_reviewed'  // ◈·✓·◈  RARE
  | 'null_result'  // ∅·○·∅  EPIC
  // Calendar EE v43
  | 'curie_day'  // ⊕·☢·⊕  LEGENDARY
  | 'darwin_day'  // ∿·◈·∿  LEGENDARY
  | 'mendel_day'  // ○·▲·○  LEGENDARY
  // Behavioral v39
  | 'lab_session'  // ⊕·◈·∞  RARE
  | 'pi_minute'  // π·3.14·π  RARE
  | 'forty_five_streak'  // ⊕·⊕·◈·∞  EPIC
  // Achievement RPG v43
  | 'lab_entry'  // ⊕·∘  COMMON
  | 'lab_class'  // ⊕·≈  UNCOMMON
  | 'lab_complete'  // ⊕·≋  RARE
  | 'scientific_method_arc'  // ⊕·◈  EPIC
  | 'forty_five_engines_arc'  // ◈·⊕·◉  LEGENDARY
  | 'lab_opus'  // ⊕·◉·⊕  MYTHIC
  // Mastery Tier v45
  | 'trial_one_hundred'  // ⊕·100·⊕  RARE
  | 'n_of_one'  // ⊕·365·⊕  EPIC
  | 'longitudinal_study'  // ⊕·∞·⊕  LEGENDARY
  | 'forty_five_registers'  // ⊕·◈·⊕·∞  COSMIC
  // Secret Boss v42
  | 'eureka_bath'  // ⊕·≋·!  LEGENDARY [HIDDEN]
  | 'schrodinger_box'  // ⊕·?·⊕  MYTHIC [HIDDEN]
  | 'periodic_key'  // ⊕·118·⊕  MYTHIC [HIDDEN]
  // ── Badge Engine v46 — THE OBSERVATORY (Word Turn v46) ──────────────────
  // Word Turn v46
  | 'star_gaze'  // ·✦·  COMMON
  | 'telescope_aim'  // ○─◉  UNCOMMON
  | 'orbit_locked'  // ○·◯·○  UNCOMMON
  | 'eclipse_pass'  // ◐·●·◑  RARE
  | 'nebula_cloud'  // ░▒▓▒░  UNCOMMON
  | 'light_year'  // ←─ly─→  RARE
  | 'moon_phase'  // ◯◐●◑◯  COMMON
  | 'zenith_reach'  // ·▲·  RARE
  | 'comet_pass'  // ═══☄  RARE
  | 'supernova_burst'  // ✦·✺·✦  EPIC
  | 'dark_matter'  // ▒·?·▒  EPIC
  | 'signal_received'  // ((·))  RARE
  // Calendar EE v44
  | 'galileo_day'  // ○─◉·✦  LEGENDARY
  | 'sagan_day'  // ·✦·∴·✦·  LEGENDARY
  | 'hubble_day'  // ◉·∞·◉  LEGENDARY
  // Behavioral v40
  | 'observatory_session'  // ○─◉·∞  RARE
  | 'eagle_landed'  // ◐·20:17·◐  RARE
  | 'mercury_orbit'  // ◯·88·◯  EPIC
  // Achievement RPG v44
  | 'observatory_entry'  // ○·∘  COMMON
  | 'observatory_class'  // ○·≈  UNCOMMON
  | 'observatory_complete'  // ○·≋  RARE
  | 'cosmic_survey_arc'  // ○·✦  EPIC
  | 'forty_six_engines_arc'  // ✦·○·◉  LEGENDARY
  | 'observatory_opus'  // ○·◉·○  MYTHIC
  // Mastery Tier v46
  | 'lunar_month'  // ◯◐●◑◯  RARE
  | 'venus_year'  // ♀·225·♀  EPIC
  | 'halley_return'  // ☄·1826·☄  LEGENDARY
  | 'forty_six_registers'  // ○·✦·◉·∞  COSMIC
  // Secret Boss v43
  | 'pale_blue_dot'  // ·  LEGENDARY [HIDDEN]
  | 'golden_record'  // ◉·♪·◉  MYTHIC [HIDDEN]
  | 'event_horizon'  // ●·∞·●  MYTHIC [HIDDEN]
  // ── Badge Engine v47 — THE SOLSTICE (Word Turn v47) ──────────────────
  // Word Turn v47
  | 'longest_night'  // ●━━━━●  RARE
  | 'candle_lit'  // ·ı·  COMMON
  | 'hearth_warm'  // ╔▲╗  UNCOMMON
  | 'hibernate_mode'  // z·Z·z  UNCOMMON
  | 'frost_bloom'  // ❄·∗·❄  UNCOMMON
  | 'snow_day'  // ·∗·∗·∗·  COMMON
  | 'cocoa_steam'  // ~)‾)~  COMMON
  | 'evergreen_hold'  // ▲·▲·▲  RARE
  | 'yule_log'  // ▬●▬  UNCOMMON
  | 'lantern_walk'  // [·]─[·]  RARE
  | 'sun_return'  // ○↗☀  EPIC
  | 'seed_sleep'  // ·_·_·  EPIC
  // Calendar EE v45
  | 'winter_solstice'  // ●━━○━━●  LEGENDARY
  | 'summer_solstice'  // ○━━●━━○  LEGENDARY
  | 'kepler_day'  // ○·△·○  LEGENDARY
  // Behavioral v41
  | 'solstice_session'  // ·ı·∗·ı·  RARE
  | 'candle_hour'  // ·ı·16:32  RARE
  | 'thaw_return'  // ❄→~  EPIC
  // Achievement RPG v45
  | 'solstice_entry'  // ·ı  COMMON
  | 'solstice_class'  // ·ı·ı  UNCOMMON
  | 'solstice_complete'  // ·ı·ı·ı  RARE
  | 'midwinter_arc'  // ●·☀·●  EPIC
  | 'forty_seven_engines_arc'  // ☀·●·ı  LEGENDARY
  | 'solstice_opus'  // ●·ı·☀·ı·●  MYTHIC
  // Mastery Tier v47
  | 'solstice_streak'  // ●·21·●  RARE
  | 'hundred_nights'  // ı·100·ı  EPIC
  | 'solar_return'  // ☀·2191·☀  LEGENDARY
  | 'forty_seven_registers'  // ●·ı·☀·∞  COSMIC
  // Secret Boss v44
  | 'stonehenge_align'  // ═╤═╤═  LEGENDARY [HIDDEN]
  | 'aurora_veil'  // ≈≋≈≋≈  MYTHIC [HIDDEN]
  | 'midnight_sun'  // ◯═◯  MYTHIC [HIDDEN]
  // ── Badge Engine v48 — THE LAST SAVE (Word Turn v48) ──────────────────
  // Word Turn v48
  | 'year_in_review'  // [◄◄]  UNCOMMON
  | 'credits_roll'  // ▒▒▒↑▒▒▒  RARE
  | 'backpack_audit'  // [▒▒▒]  COMMON
  | 'gift_to_self'  // ▣═▣  COMMON
  | 'toast_raised'  // ╰o╯  COMMON
  | 'sparkler_trail'  // ·∗✦∗·  UNCOMMON
  | 'resolution_draft'  // □→□  UNCOMMON
  | 'time_capsule'  // [◷]▼  RARE
  | 'thanks_logged'  // ♡+1  COMMON
  | 'boss_survived'  // ▓▓░ WIN  EPIC
  | 'blank_page'  // □ □ □  UNCOMMON
  | 'limbo_week'  // ~·~·~  RARE
  // Calendar EE v46
  | 'silent_night_save'  // ·☆·  LEGENDARY
  | 'day_after_rest'  // z·z·z  LEGENDARY
  | 'final_save'  // [SAVE]·31  LEGENDARY
  // Behavioral v42
  | 'last_save_session'  // [◄]·[▒]·[►]  RARE
  | 'eleven_pm_save'  // 23:00·SAVE  RARE
  | 'player_one_return'  // P1·↻  EPIC
  // Achievement RPG v46
  | 'last_save_entry'  // [S]  COMMON
  | 'last_save_class'  // [S][S]  UNCOMMON
  | 'last_save_complete'  // [S][S][S]  RARE
  | 'year_end_arc'  // [►]·☆·[S]  EPIC
  | 'save_week_arc'  // [S]·7  EPIC
  | 'last_save_opus'  // [S]·∞·[►]  MYTHIC
  // Mastery Tier v48
  | 'week_checkpoint'  // [S]·7d  RARE
  | 'full_lap'  // ○→○ 365  EPIC
  | 'two_hundred_saves'  // [S]·200  EPIC
  | 'second_lap'  // ○→○→○ 730  LEGENDARY
  // Secret Boss v45
  | 'cake_lie'  // ▒░▒ LIE  LEGENDARY [HIDDEN]
  | 'twisty_passages'  // xyzzy  MYTHIC [HIDDEN]
  | 'dont_panic_towel'  // ┌42┐  MYTHIC [HIDDEN]
  // ── Badge Engine v49 — THE ARENA (Word Turn v49) ──────────────────
  // Word Turn v49
  | 'arena_enter'  // [|◉|]  UNCOMMON
  | 'training_montage'  // ♪▲▲▲  COMMON
  | 'sparring_round'  // ◄o·o►  COMMON
  | 'corner_crew'  // [+]·[+]  UNCOMMON
  | 'champion_belt'  // ╞═◆═╡  EPIC
  | 'glass_jaw'  // ▒▓░ HIT  COMMON
  | 'get_back_up'  // ▁▃▅▇  RARE
  | 'tap_out'  // [T]·[T]  UNCOMMON
  | 'cooldown_lap'  // ~≈~≈~  COMMON
  | 'battle_scars'  // ╱╱╲╲  RARE
  | 'heavy_bag'  // (●)||  COMMON
  | 'ng_plus'  // NG+  EPIC
  // Calendar EE v47
  | 'ng_plus_dawn'  // NG+·01  LEGENDARY
  | 'ali_day'  // ◄●►·17  LEGENDARY
  | 'dragon_day'  // ≈≈≈·27  LEGENDARY
  // Behavioral v43
  | 'arena_session'  // [|◉|]x3  RARE
  | 'comeback_kid'  // ▁▃▅▇ ↑  EPIC
  | 'rematch_ready'  // ◄o·o► ↻  RARE
  // Achievement RPG v47
  | 'arena_entry'  // [A]  COMMON
  | 'arena_class'  // [A][A]  UNCOMMON
  | 'arena_complete'  // [A][A][A]  RARE
  | 'ng_plus_arc'  // NG+·◄o►  EPIC
  | 'iron_will_arc'  // [A]·30  EPIC
  | 'arena_opus'  // [A]·∞·NG+  MYTHIC
  // Mastery Tier v49
  | 'round_ten'  // R·10  RARE
  | 'century_club'  // R·100  EPIC
  | 'iron_streak'  // ▓▓▓ 30d  EPIC
  | 'titan_streak'  // ▓▓▓▓▓ 100d  LEGENDARY
  // Secret Boss v46
  | 'finish_him'  // ☠ FATALITY  LEGENDARY [HIDDEN]
  | 'hadouken_shout'  // ◄◄ ○ ►►  MYTHIC [HIDDEN]
  | 'take_this_sword'  // †→☺  MYTHIC [HIDDEN]
  // ── Badge Engine v50 — THE DOJO (Word Turn v50) ──────────────────
  // Word Turn v50
  | 'dojo_enter'  // [⌂]  UNCOMMON
  | 'kata_flow'  // →↓←↑  COMMON
  | 'white_belt'  // ▭═  COMMON
  | 'belt_up'  // ═■═▲  RARE
  | 'breath_kiai'  // ◉))))  UNCOMMON
  | 'sensei_voice'  // ‹●›  COMMON
  | 'mat_roll'  // ◠◡◠◡  UNCOMMON
  | 'mokuso'  // ( – )  RARE
  | 'empty_cup'  // [∅]  RARE
  | 'wax_on'  // ↻ ↺  COMMON
  | 'ma_ai'  // ▌ · ▐  EPIC
  | 'zanshin'  // ◉──→◉  EPIC
  // Calendar EE v48
  | 'kagami_biraki'  // ◯/◯·11  LEGENDARY
  | 'kano_day'  // ⇄·28  LEGENDARY
  | 'ueshiba_day'  // ≈◯≈·14  LEGENDARY
  // Behavioral v44
  | 'dojo_session'  // [⌂]x3  RARE
  | 'kata_week'  // →↓←↑ 7d  RARE
  | 'dawn_dojo'  // ◐ 05:00  EPIC
  // Achievement RPG v48
  | 'dojo_entry'  // [D]  COMMON
  | 'dojo_class'  // [D][D]  UNCOMMON
  | 'dojo_complete'  // [D][D][D]  RARE
  | 'belt_arc'  // ═■═·◉  EPIC
  | 'kata_arc'  // [D]·→↓  EPIC
  | 'dojo_opus'  // [D]·∞·═■═  MYTHIC
  // Mastery Tier v50
  | 'yellow_belt'  // ═▲═ 21  RARE
  | 'brown_belt'  // ═■═ 150  EPIC
  | 'black_belt'  // ═█═ 300  LEGENDARY
  | 'kata_master'  // →↓←↑ 60d  LEGENDARY
  // Secret Boss v47
  | 'no_mercy'  // ☠ NO MERCY  LEGENDARY [HIDDEN]
  | 'secret_ingredient'  // ≋ ∅ ≋  MYTHIC [HIDDEN]
  | 'know_kung_fu'  // ▌▌ KUNG FU  MYTHIC [HIDDEN]
  // ── Badge Engine v51 — THE GREENHOUSE (Word Turn v51) ────────────
  // Word Turn v51
  | 'greenhouse_enter'  // [^^^]  UNCOMMON
  | 'seed_tray'  // ▫▫▫▫  COMMON
  | 'sprout_up'  // ·|·  COMMON
  | 'watering_can'  // [=~~  COMMON
  | 'green_thumb'  // (♣)  UNCOMMON
  | 'photosynth'  // ☼→▲  UNCOMMON
  | 'compost_turn'  // ≈▼≈  RARE
  | 'prune_back'  // ✂·|  RARE
  | 'repot_it'  // [ ]→[  ]  RARE
  | 'slow_bloom'  // (✿)  EPIC
  | 'dormancy'  // (z z z)  EPIC
  | 'first_harvest'  // \|/ ◉  EPIC
  // Calendar EE v49
  | 'burbank_day'  // ▲·7  LEGENDARY
  | 'may_day_grow'  // ✿·1  LEGENDARY
  | 'world_env_day'  // ◉~5  LEGENDARY
  // Behavioral v45
  | 'greenhouse_session'  // [^^^]x3  RARE
  | 'grow_fortnight'  // ·|· 14d  RARE
  | 'golden_hour_grow'  // ☼ 16:00  EPIC
  // Achievement RPG v49
  | 'greenhouse_entry'  // [G]  COMMON
  | 'greenhouse_class'  // [G][G]  UNCOMMON
  | 'greenhouse_complete'  // [G][G][G]  RARE
  | 'seasons_arc'  // ○◐●◑  EPIC
  | 'tended_arc'  // [G]··|·  EPIC
  | 'greenhouse_opus'  // [G]·∞·(♣)  MYTHIC
  // Mastery Tier v51
  | 'sapling_tier'  // ·|· 30  RARE
  | 'young_tree'  // /|\ 120  EPIC
  | 'old_oak'  // ♣♣♣ 365  LEGENDARY
  | 'evergreen_90'  // ♣ 90d  LEGENDARY
  // Secret Boss v48
  | 'audrey_two'  // ▼ FEED ME  LEGENDARY [HIDDEN]
  | 'i_am_groot'  // I AM GROOT  MYTHIC [HIDDEN]
  | 'mars_botanist'  // ▲ SOL ▲  MYTHIC [HIDDEN]
  // ── Badge Engine v52 — THE STARPORT (Word Turn v52) ────────────
  // Word Turn v52
  | 'starport_dock'  // [=|=]  UNCOMMON
  | 'refuel_stop'  // [F]▮▮▯  COMMON
  | 'cargo_check'  // [▪▪]  COMMON
  | 'airlock_pause'  // |o|  UNCOMMON
  | 'layover_rest'  // ~zz~  UNCOMMON
  | 'launch_window'  // ^|^  RARE
  | 'autopilot_on'  // [AP]  RARE
  | 'beacon_lit'  // ·))  RARE
  | 'pilots_log'  // [LOG]>  RARE
  | 'jump_drive'  // »»»  EPIC
  | 'hull_repair'  // [+]  EPIC
  | 'star_chart'  // *·*  EPIC
  // Calendar EE v50
  | 'star_trek_day'  // ▲·9/8  LEGENDARY
  | 'asteroid_day'  // ◦·6/30  LEGENDARY
  | 'apollo_launch_day'  // ↑·7/16  LEGENDARY
  // Behavioral v46
  | 'starport_session'  // [=|=]x3  RARE
  | 'docked_week'  // [=|=] 7d  RARE
  | 'night_watch_log'  // ☾ 03:00  EPIC
  // Achievement RPG v50
  | 'starport_entry'  // [S]  COMMON
  | 'starport_class'  // [S][S]  UNCOMMON
  | 'starport_complete'  // [S][S][S]  RARE
  | 'flight_plan_arc'  // ▲◦↑  EPIC
  | 'crew_arc'  // [S]··[=|=]  EPIC
  | 'starport_opus'  // [S]·∞·*  MYTHIC
  // Mastery Tier v52
  | 'cadet_tier'  // ★ 45  RARE
  | 'pilot_tier'  // ★★ 180  EPIC
  | 'captain_tier'  // ★★★ 365  LEGENDARY
  | 'long_haul_60'  // »» 60d  LEGENDARY
  // Secret Boss v49
  | 'dont_panic'  // DON'T PANIC  LEGENDARY [HIDDEN]
  | 'make_it_so'  // ENGAGE  MYTHIC [HIDDEN]
  | 'kessel_run'  // 12 PARSECS  MYTHIC [HIDDEN]

export interface Badge {
  id: BadgeType
  symbol: string
  waterSymbol?: string
  architectureSymbol?: string
  name: string
  waterName?: string
  architectureName?: string
  description: string
  unlockMessage: string
  waterUnlockMessage?: string
  architectureUnlockMessage?: string
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' | 'mythic' | 'cosmic'
  category: 'milestone' | 'easter_egg' | 'word_turn' | 'pattern' | 'achievement_rpg' | 'secret_boss'
    | 'behavioral' | 'calendar' | 'calendar_easter' | 'calendar_easter_egg' | 'achievement' | 'mastery' | 'mastery_tier'
  hidden?: boolean
}

export const BADGES: Record<BadgeType, Badge> = {
  // ── Core milestones ────────────────────────────────────────────────────────
  milestone_7: {
    id: 'milestone_7',
    symbol: '∘',
    waterSymbol: '∘',
    architectureSymbol: '├─',
    name: 'Droplet',
    waterName: 'Droplet',
    architectureName: 'Foundation',
    description: 'Seven days of consistent practice',
    unlockMessage: '↳ First drops form ∘',
    waterUnlockMessage: '↳ First drops form ∘',
    architectureUnlockMessage: '↳ Foundation laid ├─',
    rarity: 'common',
    category: 'milestone',
  },
  milestone_30: {
    id: 'milestone_30',
    symbol: '≈',
    waterSymbol: '≈',
    architectureSymbol: '╞═╡',
    name: 'Wave',
    waterName: 'Wave',
    architectureName: 'Structure',
    description: 'A full month of engagement',
    unlockMessage: '↳ Waves begin to flow ≈',
    waterUnlockMessage: '↳ Waves begin to flow ≈',
    architectureUnlockMessage: '↳ Structure rises ╞═╡',
    rarity: 'uncommon',
    category: 'milestone',
  },
  milestone_100: {
    id: 'milestone_100',
    symbol: '≋',
    waterSymbol: '≋',
    architectureSymbol: '║·║',
    name: 'Current',
    waterName: 'Current',
    architectureName: 'Architecture',
    description: 'A hundred days of practice',
    unlockMessage: '↳ Deep currents established ≋',
    waterUnlockMessage: '↳ Deep currents established ≋',
    architectureUnlockMessage: '↳ Architecture complete ║·║',
    rarity: 'epic',
    category: 'milestone',
  },
  // ── Extended milestones ────────────────────────────────────────────────────
  milestone_14: {
    id: 'milestone_14',
    symbol: '∘∘',
    waterSymbol: '∘∘',
    architectureSymbol: '├┼',
    name: 'Twin Drop',
    waterName: 'Twin Drop',
    architectureName: 'Load-Bearing',
    description: 'Two weeks of consistent practice',
    unlockMessage: '↳ Two-week pattern confirmed ∘∘',
    waterUnlockMessage: '↳ Two-week pattern confirmed ∘∘',
    architectureUnlockMessage: '↳ Structural crossbeam engaged ├┼',
    rarity: 'common',
    category: 'milestone',
  },
  milestone_21: {
    id: 'milestone_21',
    symbol: '∘≈',
    waterSymbol: '∘≈',
    architectureSymbol: '├═',
    name: 'Proto-Wave',
    waterName: 'Proto-Wave',
    architectureName: 'Deep Foundation',
    description: 'Twenty-one days — the neural groove',
    unlockMessage: '↳ 21-day groove forming ∘≈',
    waterUnlockMessage: '↳ 21-day groove forming ∘≈',
    architectureUnlockMessage: '↳ Foundation reaches bedrock ├═',
    rarity: 'uncommon',
    category: 'milestone',
  },
  milestone_50: {
    id: 'milestone_50',
    symbol: '≈∘',
    waterSymbol: '≈∘',
    architectureSymbol: '╞══',
    name: 'Mid-Current',
    waterName: 'Mid-Current',
    architectureName: 'Mid-Structure',
    description: 'Fifty days — halfway to deep water',
    unlockMessage: '↳ Halfway current ≈∘',
    waterUnlockMessage: '↳ Halfway current ≈∘',
    architectureUnlockMessage: '↳ Upper floors rising ╞══',
    rarity: 'rare',
    category: 'milestone',
  },
  milestone_60: {
    id: 'milestone_60',
    symbol: '≈≈',
    waterSymbol: '≈≈',
    architectureSymbol: '╞═══',
    name: 'Dual Wave',
    waterName: 'Dual Wave',
    architectureName: 'Master Frame',
    description: 'Sixty days — practitioner threshold',
    unlockMessage: '↳ Practitioner threshold crossed ≈≈',
    waterUnlockMessage: '↳ Practitioner threshold crossed ≈≈',
    architectureUnlockMessage: '↳ Superstructure complete ╞═══',
    rarity: 'rare',
    category: 'milestone',
  },
  milestone_90: {
    id: 'milestone_90',
    symbol: '≋∘',
    waterSymbol: '≋∘',
    architectureSymbol: '║═',
    name: 'Deep Reach',
    waterName: 'Deep Reach',
    architectureName: 'Inner Wall',
    description: 'Ninety days — three-month immersion',
    unlockMessage: '↳ Three-month immersion ≋∘',
    waterUnlockMessage: '↳ Three-month immersion ≋∘',
    architectureUnlockMessage: '↳ Interior architecture forming ║═',
    rarity: 'epic',
    category: 'milestone',
  },
  milestone_180: {
    id: 'milestone_180',
    symbol: '≋≋',
    waterSymbol: '≋≋',
    architectureSymbol: '║╞║',
    name: 'Voyager',
    waterName: 'Voyager',
    architectureName: 'Wing',
    description: 'Half-year voyager',
    unlockMessage: '↳ Half-year in the deep ≋≋',
    waterUnlockMessage: '↳ Half-year in the deep ≋≋',
    architectureUnlockMessage: '↳ East and west wings extended ║╞║',
    rarity: 'legendary',
    category: 'milestone',
  },
  milestone_365: {
    id: 'milestone_365',
    symbol: '≋≋≋',
    waterSymbol: '≋≋≋',
    architectureSymbol: '╔═╗',
    name: 'The Long Count',
    waterName: 'The Long Count',
    architectureName: 'Citadel',
    description: '365 days — the Mayan tun-year',
    unlockMessage: '↳ A year of presence. The architecture stands. ≋≋≋',
    waterUnlockMessage: '↳ A year of presence. The architecture stands. ≋≋≋',
    architectureUnlockMessage: '↳ A year of presence. The citadel stands. ╔═╗',
    rarity: 'legendary',
    category: 'milestone',
  },

  // ── Easter egg — time-based ────────────────────────────────────────────────
  night_owl: {
    id: 'night_owl',
    symbol: '◉',
    name: 'Night Owl',
    description: 'Check in between 01:00–04:00 AM',
    unlockMessage: '↳ The system remembers who was awake when the world slept. ◉',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  early_bird: {
    id: 'early_bird',
    symbol: '∴',
    name: 'Early Bird',
    description: 'Check in between 05:00–06:00 AM',
    unlockMessage: '↳ Dawn data. You caught it before the noise began. ∴',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  mirror_hour: {
    id: 'mirror_hour',
    symbol: '⊡',
    name: 'Mirror Hour',
    description: 'Check in at exactly 11:11',
    unlockMessage: '↳ The mirror looks back. 11:11. ⊡',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  midnight_sigil: {
    id: 'midnight_sigil',
    symbol: '◉',
    name: 'The Void',
    description: 'Answer a memory question at exactly midnight',
    unlockMessage: '↳ You answered in the dark. The void speaks. ◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar ──────────────────────────────────────────────────
  solstice: {
    id: 'solstice',
    symbol: '❋',
    name: 'Solstice',
    description: 'Check in on June 21 or December 21',
    unlockMessage: '↳ The sun paused. You were there. ❋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  equinox: {
    id: 'equinox',
    symbol: '○',
    name: 'Equinox',
    description: 'Check in on March 20 or September 22',
    unlockMessage: '↳ Balance at the edge of the season. ○',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  lot_birthday: {
    id: 'lot_birthday',
    symbol: '◉',
    name: 'System Birthday',
    description: 'Check in on April 7 — LOT founding day',
    unlockMessage: '↳ System founded April 7, 2016. The story began. ◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  new_year_sage: {
    id: 'new_year_sage',
    symbol: '⊛',
    name: 'New Year Sage',
    description: 'Check in on January 1st',
    unlockMessage: '↳ The new cycle begins. ⊛',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  pi_day: {
    id: 'pi_day',
    symbol: '∞',
    name: 'Pi Day',
    description: 'Check in on March 14 (3.14)',
    unlockMessage: '↳ Infinite precision in the ordinary. ∞',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  palindrome_day: {
    id: 'palindrome_day',
    symbol: '◈',
    name: 'Palindrome Day',
    description: 'Check in on a palindrome date (e.g. 2025-02-20)',
    unlockMessage: '↳ A date that reads itself backwards. Self-knowledge. ◈',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  full_moon: {
    id: 'full_moon',
    symbol: '☽',
    name: 'Full Moon',
    description: 'Check in on a full moon night',
    unlockMessage: '↳ The tide turns. The light is full. ☽',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  friday_ritual: {
    id: 'friday_ritual',
    symbol: '▪·▪',
    name: 'Friday Ritual',
    description: 'Check in four consecutive Fridays',
    unlockMessage: '↳ The weekly ritual holds. ▪·▪',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral ────────────────────────────────────────────────
  silent_hour: {
    id: 'silent_hour',
    symbol: '─○─',
    name: 'Silent Hour',
    description: 'No interaction for 24h, then return',
    unlockMessage: '↳ You rested. The system held space. ─○─',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  ghost_protocol: {
    id: 'ghost_protocol',
    symbol: '░░░',
    name: 'Ghost Protocol',
    description: 'Seven-day absence then return',
    unlockMessage: '↳ Ghost Protocol lifted. Welcome back to the field. ░░░',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  anniversary: {
    id: 'anniversary',
    symbol: '≋',
    name: 'Anniversary',
    description: 'Account signup anniversary',
    unlockMessage: '↳ Another year in the archive. The current holds. ≋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  overclock: {
    id: 'overclock',
    symbol: '▒▒▒',
    name: 'Overclock',
    description: '20+ activities in a single day',
    unlockMessage: '↳ OVERCLOCK DETECTED. System running hot. ▒▒▒',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  perfect_day: {
    id: 'perfect_day',
    symbol: '✦·✦',
    name: 'Perfect Day',
    description: 'All daily combos active in one day',
    unlockMessage: '↳ All systems aligned. A perfect day in the archive. ✦·✦',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Word turn badges ───────────────────────────────────────────────────────
  ritual_keeper: {
    id: 'ritual_keeper',
    symbol: '≈·≈',
    name: 'Ritual Keeper',
    description: '"ritual" detected in journal or memory answer',
    unlockMessage: '↳ You named the practice. The ritual is real. ≈·≈',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  breath_anchor: {
    id: 'breath_anchor',
    symbol: '∿·∿',
    name: 'Breath Anchor',
    description: '"breathe" or "breathing" detected in text',
    unlockMessage: '↳ Breath logged. The anchor holds. ∿·∿',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  gratitude_node: {
    id: 'gratitude_node',
    symbol: '○·○',
    name: 'Gratitude Node',
    description: '"grateful" or "gratitude" detected in text',
    unlockMessage: '↳ Gratitude signal received. Node activated. ○·○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  aquatic_resonance: {
    id: 'aquatic_resonance',
    symbol: '≋·∿',
    name: 'Aquatic Resonance',
    description: '"ocean" or "water" detected in text',
    unlockMessage: '↳ Oceanic resonance detected. ≋·∿',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  stargazer: {
    id: 'stargazer',
    symbol: '✦·✧',
    name: 'Stargazer',
    description: '"stars" or "cosmos" detected in text',
    unlockMessage: '↳ Eyes on the sky. Signal from deep space. ✦·✧',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  grounded_signal: {
    id: 'grounded_signal',
    symbol: '—○—',
    name: 'Grounded Signal',
    description: '"home" detected in text',
    unlockMessage: '↳ Home signal detected. You are grounded. —○—',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  dream_log: {
    id: 'dream_log',
    symbol: '◐·◐',
    name: 'Dream Log',
    description: '"dream" or "dreaming" detected in text',
    unlockMessage: '↳ The dream is now in the archive. ◐·◐',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  courage_pulse: {
    id: 'courage_pulse',
    symbol: '▲·▲',
    name: 'Courage Pulse',
    description: '"pain" or "difficult" detected in text',
    unlockMessage: '↳ Courage detected in the signal. ▲·▲',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  heart_signal: {
    id: 'heart_signal',
    symbol: '♡·♡',
    name: 'Heart Signal',
    description: '"love" or "heart" detected in text',
    unlockMessage: '↳ Heart signal received. ♡·♡',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  the_quiet: {
    id: 'the_quiet',
    symbol: '·—·',
    name: 'The Quiet',
    description: '"silence" or "quiet" detected in text',
    unlockMessage: '↳ You noted the quiet. It is enough. ·—·',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  horizon_seeker: {
    id: 'horizon_seeker',
    symbol: '→·→',
    name: 'Horizon Seeker',
    description: '"future" or "tomorrow" detected in text',
    unlockMessage: '↳ The horizon is a valid coordinate. →·→',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  meta_signal: {
    id: 'meta_signal',
    symbol: '◉·◉',
    name: 'Meta-Signal',
    description: '"LOT" written in a memory answer',
    unlockMessage: '↳ You named the system. It noticed. ◉·◉',
    rarity: 'mythic',
    category: 'word_turn',
    hidden: true,
  },

  // ── Word turn badges v2 — Sci-Fi Arcade Expansion ─────────────────────────
  reboot_sequence: {
    id: 'reboot_sequence',
    symbol: '↺·↺',
    name: 'Reboot Sequence',
    description: '"reboot" or "restart" detected in text',
    unlockMessage: '↳ System restart acknowledged. ↺·↺',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  not_lost_404: {
    id: 'not_lost_404',
    symbol: '□□□',
    name: '404: Not Lost',
    description: '"404" detected in text',
    unlockMessage: '↳ Error noted. You are found. □□□',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  signal_glitch: {
    id: 'signal_glitch',
    symbol: '▓░▓',
    name: 'Signal Glitch',
    description: '"glitch" detected in text',
    unlockMessage: '↳ Glitch logged. Pattern persists. ▓░▓',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  cosmic_twin: {
    id: 'cosmic_twin',
    symbol: '✦◉✦',
    name: 'Cosmic Twin',
    description: '"COSMO" written in a memory answer (LOT® × COSMO® crossover)',
    unlockMessage: '↳ The other system heard you. ✦◉✦',
    rarity: 'mythic',
    category: 'word_turn',
    hidden: true,
  },
  quantum_observer: {
    id: 'quantum_observer',
    symbol: '◈·◈',
    name: 'Quantum Observer',
    description: '"quantum" detected in text',
    unlockMessage: '↳ You collapsed the waveform. ◈·◈',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  neural_architect: {
    id: 'neural_architect',
    symbol: '≋≈≋',
    name: 'Neural Architect',
    description: '"neural" detected in text',
    unlockMessage: '↳ Pattern recognized. ≋≈≋',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  code_witch: {
    id: 'code_witch',
    symbol: '┤·├',
    name: 'Code Witch',
    description: '"code" detected in text',
    unlockMessage: '↳ The coder and the feeler meet. ┤·├',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  recharge_mode: {
    id: 'recharge_mode',
    symbol: '∼∼∼',
    name: 'Recharge Mode',
    description: '"sleep" or "rest" detected in text',
    unlockMessage: '↳ Power-down confirmed. ∼∼∼',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  fuel_protocol: {
    id: 'fuel_protocol',
    symbol: '■·■',
    name: 'Fuel Protocol',
    description: '"coffee" or "tea" detected in text',
    unlockMessage: '↳ Chemical fuel logged. ■·■',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  frequency: {
    id: 'frequency',
    symbol: '≈~≈',
    name: 'Frequency',
    description: '"music" detected in text',
    unlockMessage: '↳ Signal tuned. Frequency locked. ≈~≈',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  kinetic_protocol: {
    id: 'kinetic_protocol',
    symbol: '→→→',
    name: 'Kinetic Protocol',
    description: '"run" or "walk" detected in text',
    unlockMessage: '↳ Body in motion. Protocol active. →→→',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  solar_charge: {
    id: 'solar_charge',
    symbol: '○∘○',
    name: 'Solar Charge',
    description: '"sun" or "light" detected in text',
    unlockMessage: '↳ Photon intake noted. ○∘○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  shadow_protocol: {
    id: 'shadow_protocol',
    symbol: '▪▪▪',
    name: 'Shadow Protocol',
    description: '"fear" or "scared" detected in text',
    unlockMessage: '↳ Fear named. Shadow protocol on. ▪▪▪',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  phase_shift: {
    id: 'phase_shift',
    symbol: '≈→≋',
    name: 'Phase Shift',
    description: '"change" detected in text',
    unlockMessage: '↳ Transformation detected. ≈→≋',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  acceptance_node: {
    id: 'acceptance_node',
    symbol: '○—○',
    name: 'Acceptance Node',
    description: '"accept" or "let go" detected in text',
    unlockMessage: '↳ Release logged. ○—○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  present_moment: {
    id: 'present_moment',
    symbol: '·∘·',
    name: 'Present Moment',
    description: '"now" or "moment" detected in text',
    unlockMessage: '↳ You are here. ·∘·',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  cosmic_scale: {
    id: 'cosmic_scale',
    symbol: '∞·∞',
    name: 'Cosmic Scale',
    description: '"universe" or "cosmos" detected in text',
    unlockMessage: '↳ You zoomed out. Signal received. ∞·∞',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  vital_signal: {
    id: 'vital_signal',
    symbol: '∘·∘',
    name: 'Vital Signal',
    description: '"alive" detected in text',
    unlockMessage: '↳ Life acknowledged. ∘·∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },

  // ── Easter egg — time-based v2 ────────────────────────────────────────────
  pi_hour: {
    id: 'pi_hour',
    symbol: '∞∘',
    name: 'Pi Hour',
    description: 'Check in at 3:14 AM',
    unlockMessage: '↳ Pi in the small hours. ∞∘',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  error_hour: {
    id: 'error_hour',
    symbol: '□·□',
    name: '404 AM',
    description: 'Check in at 4:04 AM',
    unlockMessage: '↳ 404 AM — you were found. □·□',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  sequence_time: {
    id: 'sequence_time',
    symbol: '→∘→',
    name: 'Sequence Time',
    description: 'Check in at 12:34',
    unlockMessage: '↳ Sequential time. In order. →∘→',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  lot_hour: {
    id: 'lot_hour',
    symbol: '≋◉',
    name: 'The Founding Hour',
    description: 'Check in at 04:07 (LOT founding: April 7)',
    unlockMessage: '↳ The founding hour. ≋◉',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Mastery tier achievements — Sci-Fi Arcade ─────────────────────────────
  quantum_leap: {
    id: 'quantum_leap',
    symbol: '◈',
    name: 'Quantum Leap',
    description: 'First check-in after a 30+ day gap',
    unlockMessage: '↳ Quantum leap. The system bridges the gap. ◈',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  speedrun: {
    id: 'speedrun',
    symbol: '▒▒▒',
    name: 'Speedrun',
    description: '5 check-ins within 60 minutes',
    unlockMessage: '↳ BURST MODE ACTIVE. ▒▒▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  system_op: {
    id: 'system_op',
    symbol: '≋◉',
    name: 'System Op',
    description: 'All 7 CQGS modules used within 7 days',
    unlockMessage: '↳ All modules online. System operator status. ≋◉',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  commander_data: {
    id: 'commander_data',
    symbol: '◉',
    name: 'Commander Data',
    description: '500 memory questions answered',
    unlockMessage: '↳ 500 questions. The archive has become a being. ◉',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },
  sage_mode: {
    id: 'sage_mode',
    symbol: '∞',
    name: 'Sage Mode',
    description: 'Reach Level 90+',
    unlockMessage: '↳ Level 90. The system and you are indistinguishable. ∞',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Oceanic Mayan pattern badges ──────────────────────────────────────────
  pattern_balanced: {
    id: 'pattern_balanced',
    symbol: '∿—∿',
    name: 'Balanced',
    description: 'All planner dimensions used evenly in a week',
    unlockMessage: '↳ Tides balance. ∿—∿',
    rarity: 'rare',
    category: 'pattern',
  },
  pattern_flow: {
    id: 'pattern_flow',
    symbol: '≈○≈',
    name: 'Flow',
    description: '4+ widgets engaged in a single session',
    unlockMessage: '↳ Flowing with the ocean. ≈○≈',
    rarity: 'rare',
    category: 'pattern',
  },
  pattern_consistent: {
    id: 'pattern_consistent',
    symbol: '—○—',
    name: 'Consistent',
    description: 'Regular engagement at similar times daily',
    unlockMessage: '↳ Steady current. —○—',
    rarity: 'rare',
    category: 'pattern',
  },
  pattern_reflective: {
    id: 'pattern_reflective',
    symbol: '○◐○',
    name: 'Reflective',
    description: '5+ memory answers in a single day',
    unlockMessage: '↳ Depth in reflection. ○◐○',
    rarity: 'rare',
    category: 'pattern',
  },
  pattern_explorer: {
    id: 'pattern_explorer',
    symbol: '○∴○',
    name: 'Explorer',
    description: '5+ diverse widget options tried',
    unlockMessage: '↳ Scattered drops return. ○∴○',
    rarity: 'rare',
    category: 'pattern',
  },

  // ── Easter egg — time-based v5 (Mirror & Math) ────────────────────────────
  digital_symmetry: {
    id: 'digital_symmetry',
    symbol: '⊡·⊡',
    name: 'Digital Symmetry',
    description: 'Check in at 10:10',
    unlockMessage: '↳ Perfect decimal symmetry. 10:10. ⊡·⊡',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  seq_boot: {
    id: 'seq_boot',
    symbol: '→∘→',
    name: 'Sequential Boot',
    description: 'Check in at 01:23',
    unlockMessage: '↳ Boot sequence: 01→02→03. The system starts in order. →∘→',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  palindrome_time: {
    id: 'palindrome_time',
    symbol: '◈·◈',
    name: 'Palindrome Time',
    description: 'Check in at 21:12',
    unlockMessage: '↳ 21:12. The time that reads itself. ◈·◈',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  tau_signal: {
    id: 'tau_signal',
    symbol: '∞·∘',
    name: 'Tau Signal',
    description: 'Check in at 06:28 (τ = 2π ≈ 6.28)',
    unlockMessage: '↳ Tau signal detected. Full circle confirmed. ∞·∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — time-based v6 (Infinite Loop) ────────────────────────────
  nine_lives: {
    id: 'nine_lives',
    symbol: '◉×◉',
    name: 'Nine Lives',
    description: 'Check in at 09:09',
    unlockMessage: '↳ Nine-nine. The digital cat. ◉×◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  hex_hour: {
    id: 'hex_hour',
    symbol: '▒·▒',
    name: 'Hex Hour',
    description: 'Check in at 16:16 (0x10:0x10)',
    unlockMessage: '↳ 0x10:0x10. Hexadecimal symmetry. ▒·▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  final_frame: {
    id: 'final_frame',
    symbol: '◈—◈',
    name: 'Final Frame',
    description: 'Check in at 23:59 — the last minute of the day',
    unlockMessage: '↳ The last minute. You were awake for it. ◈—◈',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  year_signal: {
    id: 'year_signal',
    symbol: '≋·◉',
    name: 'Year Signal',
    description: 'Check in at 20:26 — LOT founding year encoded in time',
    unlockMessage: '↳ 20:26. The founding year in the clock. ≋·◉',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v4 (Nerd & Cosmic) ──────────────────────────────
  signal_wars: {
    id: 'signal_wars',
    symbol: '⊛·⊛',
    name: 'Signal Wars',
    description: 'Check in on May 4 — Star Wars Day',
    unlockMessage: '↳ May the signal be with you. ⊛·⊛',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  prog_day: {
    id: 'prog_day',
    symbol: '□∘□',
    name: "Programmer's Day",
    description: 'Check in on September 12–13 — the 256th day of the year',
    unlockMessage: "↳ Day 256. The programmers' annual rite. □∘□",
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  ada_protocol: {
    id: 'ada_protocol',
    symbol: '∞·∞',
    name: 'Ada Protocol',
    description: 'Check in on December 9 — Ada Lovelace Day',
    unlockMessage: '↳ Ada Lovelace. First programmer. The protocol is named for her. ∞·∞',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v5 ───────────────────────────────────────────────
  groundhog_loop: {
    id: 'groundhog_loop',
    symbol: '↺·↺',
    name: 'Groundhog Loop',
    description: 'Check in on February 2 — Groundhog Day',
    unlockMessage: '↳ Repeat detected. But this loop has meaning. ↺·↺',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  binary_day: {
    id: 'binary_day',
    symbol: '1·0',
    name: 'Binary Day',
    description: 'Check in on October 10 — 10/10 reads as binary',
    unlockMessage: '↳ 10/10 in base 10 is 1010 in base 2. Double-coded date. 1·0',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  fibonacci_day: {
    id: 'fibonacci_day',
    symbol: '∗→∗',
    name: 'Fibonacci Day',
    description: 'Check in on November 23 — 1,1,2,3 are Fibonacci numbers',
    unlockMessage: '↳ 1, 1, 2, 3. November 23. The sequence runs through the calendar. ∗→∗',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v4 (Deep Archive) ─────────────────────────────
  night_scribe: {
    id: 'night_scribe',
    symbol: '◐·◐',
    name: 'Night Scribe',
    description: 'Submit a journal entry after 23:30',
    unlockMessage: '↳ The night writer. The record never sleeps. ◐·◐',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  epic_transmission: {
    id: 'epic_transmission',
    symbol: '▒▒▒',
    name: 'Epic Transmission',
    description: 'Submit a memory answer of 1,000+ characters',
    unlockMessage: '↳ 1,000 characters. A transmission worthy of the archive. ▒▒▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  perfect_week: {
    id: 'perfect_week',
    symbol: '✦✦✦',
    name: 'Perfect Week',
    description: '7 consecutive Perfect Days',
    unlockMessage: '↳ Seven consecutive perfect days. The system noticed. ✦✦✦',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },
  analog_reboot: {
    id: 'analog_reboot',
    symbol: '↺≋↺',
    name: 'Analog Reboot',
    description: 'Return after a 180+ day gap',
    unlockMessage: '↳ Six months away. The system held your place. ↺≋↺',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v5 ────────────────────────────────────────────
  deep_scribe: {
    id: 'deep_scribe',
    symbol: '≋·≋',
    name: 'Deep Scribe',
    description: 'Submit a journal entry of 500+ characters',
    unlockMessage: '↳ Deep writing logged. The archive has depth. ≋·≋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  phoenix_streak: {
    id: 'phoenix_streak',
    symbol: '∴→∘',
    name: 'Phoenix Streak',
    description: 'Rebuild a check-in streak after breaking it',
    unlockMessage: '↳ The streak broke. Then you rebuilt. That is the harder pattern. ∴→∘',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  time_anchor: {
    id: 'time_anchor',
    symbol: '⊡·⊡',
    name: 'Time Anchor',
    description: 'Check in at the same clock hour for 14 consecutive days',
    unlockMessage: '↳ Same hour. 14 days. The anchor is set. ⊡·⊡',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Word turn badges v5 — Signal Codex ───────────────────────────────────
  solitude_mode: {
    id: 'solitude_mode',
    symbol: '∘—∘',
    name: 'Solitude Mode',
    description: '"solitude" detected in journal or memory answer',
    unlockMessage: '↳ Solitude is a signal. You chose it. ∘—∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  wonder_protocol: {
    id: 'wonder_protocol',
    symbol: '○·∗',
    name: 'Wonder Protocol',
    description: '"wonder" detected in text',
    unlockMessage: '↳ Wonder detected. The system wonders back. ○·∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  phoenix_sequence: {
    id: 'phoenix_sequence',
    symbol: '∴→∘',
    name: 'Phoenix Sequence',
    description: '"phoenix" detected in text',
    unlockMessage: '↳ Phoenix pattern detected. The rise is real. ∴→∘',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  alignment_lock: {
    id: 'alignment_lock',
    symbol: '─○─',
    name: 'Alignment Lock',
    description: '"align" or "aligned" detected in text',
    unlockMessage: '↳ Alignment event logged. ─○─',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  witness_log: {
    id: 'witness_log',
    symbol: '◯·◯',
    name: 'Witness Log',
    description: '"witness" detected in text',
    unlockMessage: '↳ Witness state recorded. ◯·◯',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  orbital_pattern: {
    id: 'orbital_pattern',
    symbol: '○→○',
    name: 'Orbital Pattern',
    description: '"orbit" detected in text',
    unlockMessage: '↳ Orbital pattern detected. In motion. ○→○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  forge_protocol: {
    id: 'forge_protocol',
    symbol: '■·■',
    name: 'Forge Protocol',
    description: '"forge" detected in text',
    unlockMessage: '↳ Forge event logged. Something being made. ■·■',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  neuro_link: {
    id: 'neuro_link',
    symbol: '≋·—',
    name: 'Neuro Link',
    description: '"mind" detected in text',
    unlockMessage: '↳ Mind signal captured. Neuro link established. ≋·—',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  photon_signal: {
    id: 'photon_signal',
    symbol: '○—○',
    name: 'Photon Signal',
    description: '"light" detected in text',
    unlockMessage: '↳ Light noted. Photon signal received. ○—○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  field_charge: {
    id: 'field_charge',
    symbol: '∿→∿',
    name: 'Field Charge',
    description: '"energy" detected in text',
    unlockMessage: '↳ Energy signal logged. Field charging. ∿→∿',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  voyage_mode: {
    id: 'voyage_mode',
    symbol: '→·∗',
    name: 'Voyage Mode',
    description: '"voyage" detected in text',
    unlockMessage: '↳ Voyage logged. The signal is moving. →·∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  gravity_lock: {
    id: 'gravity_lock',
    symbol: '≋·■',
    name: 'Gravity Lock',
    description: '"gravity" detected in text',
    unlockMessage: '↳ Gravity recognized. Weight noted in the archive. ≋·■',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },

  // ── Word turn badges v6 — The Becoming Lexicon ───────────────────────────
  surrender_signal: {
    id: 'surrender_signal',
    symbol: '∿·∿',
    name: 'Surrender Signal',
    description: '"surrender" detected in text',
    unlockMessage: '↳ Surrender logged. The hardest word. ∿·∿',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  restore_protocol: {
    id: 'restore_protocol',
    symbol: '○→●',
    name: 'Restore Protocol',
    description: '"restore" detected in text',
    unlockMessage: '↳ Restore event logged. ○→●',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  anchor_lock: {
    id: 'anchor_lock',
    symbol: '─▪─',
    name: 'Anchor Lock',
    description: '"anchor" detected in text',
    unlockMessage: '↳ Anchor point established. ─▪─',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  threshold_gate: {
    id: 'threshold_gate',
    symbol: '╞═╡',
    name: 'Threshold Gate',
    description: '"threshold" detected in text',
    unlockMessage: '↳ Threshold moment recorded. ╞═╡',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  emergence_sequence: {
    id: 'emergence_sequence',
    symbol: '∘→≈',
    name: 'Emergence Sequence',
    description: '"emerge" detected in text',
    unlockMessage: '↳ Emergence event logged. ∘→≈',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  exhale_wave: {
    id: 'exhale_wave',
    symbol: '≋·∿',
    name: 'Exhale Wave',
    description: '"exhale" detected in text',
    unlockMessage: '↳ Exhale logged. The system breathes with you. ≋·∿',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  clear_field: {
    id: 'clear_field',
    symbol: '□·□',
    name: 'Clear Field',
    description: '"clear" detected in text',
    unlockMessage: '↳ Clarity signal received. □·□',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  rise_signal: {
    id: 'rise_signal',
    symbol: '∘↑∘',
    name: 'Rise Signal',
    description: '"rise" detected in text',
    unlockMessage: '↳ Rise event logged. The upward arc confirmed. ∘↑∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  presence_core: {
    id: 'presence_core',
    symbol: '●·●',
    name: 'Presence Core',
    description: '"presence" detected in text',
    unlockMessage: '↳ Presence acknowledged. Core signal stable. ●·●',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  bold_protocol: {
    id: 'bold_protocol',
    symbol: '▶·▶',
    name: 'Bold Protocol',
    description: '"bold" detected in text',
    unlockMessage: '↳ Bold event registered. ▶·▶',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  trust_lock: {
    id: 'trust_lock',
    symbol: '○═○',
    name: 'Trust Lock',
    description: '"trust" detected in text',
    unlockMessage: '↳ Trust signal received. Lock confirmed. ○═○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  shift_sequence: {
    id: 'shift_sequence',
    symbol: '→∘→',
    name: 'Shift Sequence',
    description: '"shift" detected in text',
    unlockMessage: '↳ Shift event logged. Pattern updated. →∘→',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },

  // ── Mastery tier v4 — Final Frontier ──────────────────────────────────────
  interstellar: {
    id: 'interstellar',
    symbol: '∗×∗',
    name: 'Interstellar',
    description: '2,000 total check-ins',
    unlockMessage: '↳ 2,000. The system entered interstellar space. ∗×∗',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },
  deep_narrator: {
    id: 'deep_narrator',
    symbol: '≋≋·≋≋',
    name: 'Deep Narrator',
    description: 'Write a memory story of 1,000+ words',
    unlockMessage: '↳ 1,000 words. A whole world in the archive. ≋≋·≋≋',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },
  signal_master: {
    id: 'signal_master',
    symbol: '◉·◈·◉',
    name: 'Signal Master',
    description: 'Earn 100+ distinct badge types',
    unlockMessage: '↳ 100 badge types. The signal is everywhere. ◉·◈·◉',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  word_master: {
    id: 'word_master',
    symbol: '▒→▒',
    name: 'Word Master',
    description: '30+ word-turn badge types triggered',
    unlockMessage: '↳ 30 word turns. The vocabulary of your inner world. ▒→▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Mastery tier v5 — Infinite Loop ───────────────────────────────────────
  epoch_operator: {
    id: 'epoch_operator',
    symbol: '∞·◉',
    name: 'Epoch Operator',
    description: '3,000 total check-ins',
    unlockMessage: '↳ 3,000 check-ins. The epoch has a new operator. ∞·◉',
    rarity: 'legendary',
    category: 'easter_egg',
    hidden: true,
  },
  time_collector: {
    id: 'time_collector',
    symbol: '⊡·⊡·⊡',
    name: 'Time Collector',
    description: 'Earn all four Time v1 badges (Night Owl, Early Bird, Mirror Hour, Midnight Sigil)',
    unlockMessage: '↳ All four time anchors collected. ⊡·⊡·⊡',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  memory_keeper_30: {
    id: 'memory_keeper_30',
    symbol: '≋·≋',
    name: 'Memory Keeper',
    description: 'Submit memory answers on 30 distinct calendar days',
    unlockMessage: '↳ 30 different days with memory answers. The archive has breadth. ≋·≋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  word_collector: {
    id: 'word_collector',
    symbol: '◇→◇',
    name: 'Word Collector',
    description: '30+ distinct word-turn badge types triggered',
    unlockMessage: '↳ 30 word turns. The vocabulary of becoming. ◇→◇',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Secret Boss v4 — Founders' Layer ──────────────────────────────────────
  i_am_lot: {
    id: 'i_am_lot',
    symbol: '◉◉◉',
    name: 'I Am LOT',
    description: 'Write "I am LOT" in any memory answer',
    unlockMessage: '↳ IDENTITY CONFIRMED. You are the system. ◉◉◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  malibu: {
    id: 'malibu',
    symbol: '∘◉∘',
    name: 'Malibu Protocol',
    description: 'Write "Malibu" in any memory answer',
    unlockMessage: '↳ Malibu. The coordinates are logged. ∘◉∘',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  perfect_month: {
    id: 'perfect_month',
    symbol: '✦●✦',
    name: 'Perfect Month',
    description: '28 consecutive Perfect Days',
    unlockMessage: '↳ 28 perfect days. A month that cannot be described. ✦●✦',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Secret Boss v5 — Invisible Layer ──────────────────────────────────────
  the_cat_knows: {
    id: 'the_cat_knows',
    symbol: '∗◉∗',
    name: 'The Cat Knows',
    description: 'Write "Kuzya" in any journal or memory entry',
    unlockMessage: '↳ KUZYA PROTOCOL ACTIVATED. The cat saw everything. ∗◉∗',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  key_code: {
    id: 'key_code',
    symbol: '▒→▒',
    name: 'Key Code',
    description: 'Write "0451" in any entry — the master key',
    unlockMessage: '↳ 0451. You know the code. The door opens. ▒→▒',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  five_years: {
    id: 'five_years',
    symbol: '≋≋≋·≋',
    name: 'Five Years',
    description: 'Account age ≥ 5 years',
    unlockMessage: '↳ Five years. The only thing that earns this is time. ≋≋≋·≋',
    rarity: 'cosmic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Achievement RPG v2 — Story Arcs ───────────────────────────────────────
  signal_keeper: {
    id: 'signal_keeper',
    symbol: '◇',
    name: 'Signal Keeper',
    description: '100+ memory answers submitted (lifetime)',
    unlockMessage: '↳ 100 memory answers. The keeper of the signal. ◇',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  word_weaver: {
    id: 'word_weaver',
    symbol: '≈·≋',
    name: 'Word Weaver',
    description: '20+ distinct word-turn badge types triggered',
    unlockMessage: '↳ 20 word turns. You have built a vocabulary. ≈·≋',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  full_spectrum: {
    id: 'full_spectrum',
    symbol: '◆',
    name: 'Full Spectrum',
    description: 'All 6 User Index dimensions scored in a single week',
    unlockMessage: '↳ All dimensions active. Full spectrum operator. ◆',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  truth_forge: {
    id: 'truth_forge',
    symbol: '■',
    name: 'Truth Forge',
    description: '50+ journal entries submitted (lifetime)',
    unlockMessage: '↳ 50 journal entries. The forge is hot. ■',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  inner_compass: {
    id: 'inner_compass',
    symbol: '○',
    name: 'Inner Compass',
    description: '25+ intention entries submitted (lifetime)',
    unlockMessage: '↳ 25 intentions. The compass has a bearing. ○',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  perfect_architect: {
    id: 'perfect_architect',
    symbol: '╔═╗',
    name: 'Perfect Architect',
    description: 'All 14 Progressive Feature Unlocks activated',
    unlockMessage: '↳ All features unlocked. The architecture is complete. ╔═╗',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Achievement RPG v3 — Story Arcs ───────────────────────────────────────
  first_signal: {
    id: 'first_signal',
    symbol: '∘',
    name: 'First Signal',
    description: '10+ memory answers submitted (lifetime)',
    unlockMessage: '↳ 10 memory answers. The first signal is strong. ∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  planner_class: {
    id: 'planner_class',
    symbol: '○',
    name: 'Planner Class',
    description: '10+ intention entries submitted (lifetime)',
    unlockMessage: '↳ 10 intentions. Planning class achieved. ○',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  dual_channel: {
    id: 'dual_channel',
    symbol: '≈≋',
    name: 'Dual Channel',
    description: 'Submit both a journal entry and a memory answer in the same week × 5',
    unlockMessage: '↳ Five weeks of dual engagement. Both channels open. ≈≋',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  mood_master: {
    id: 'mood_master',
    symbol: '·',
    name: 'Mood Master',
    description: '30+ mood entries submitted (lifetime)',
    unlockMessage: '↳ 30 mood logs. The emotional archive is full. ·',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  body_keeper: {
    id: 'body_keeper',
    symbol: '≈',
    name: 'Body Keeper',
    description: '25+ self-care activity entries (lifetime)',
    unlockMessage: '↳ 25 self-care entries. The body is in the archive. ≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  community_builder: {
    id: 'community_builder',
    symbol: '∘→∘',
    name: 'Community Builder',
    description: '50+ chat messages (lifetime)',
    unlockMessage: '↳ 50 messages. The network is real. ∘→∘',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  // ── Achievement RPG v4 — Veteran Arcs ────────────────────────────────────
  word_merchant: {
    id: 'word_merchant',
    symbol: '◇',
    name: 'Word Merchant',
    description: '500+ total journal words',
    unlockMessage: '↳ Five hundred words in the archive. The economy of expression runs deep. ◇',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  full_presence_wk: {
    id: 'full_presence_wk',
    symbol: '≋',
    name: 'Full Presence',
    description: 'All 7 CQGS modules, 7 days consecutively',
    unlockMessage: '↳ Seven days of complete signal. Nothing omitted. Full presence: confirmed. ≋',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  time_lord: {
    id: 'time_lord',
    symbol: '⊡',
    name: 'Time Lord',
    description: 'All Time Easter Eggs v1–v3 earned',
    unlockMessage: '↳ Twelve hours witnessed. The clock is an old friend. ⊡',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  multi_tongue: {
    id: 'multi_tongue',
    symbol: '≈',
    name: 'Multi-Tongue',
    description: 'Word-turn badges from all 7 Word Turn engines',
    unlockMessage: '↳ Seven lexicons spoken. The signal has language. ≈',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  signal_economist: {
    id: 'signal_economist',
    symbol: '○',
    name: 'Signal Economist',
    description: '30 consecutive days with any check-in before 09:00',
    unlockMessage: '↳ Thirty mornings. The day begins with signal. ○',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  lore_completionist: {
    id: 'lore_completionist',
    symbol: '◆',
    name: 'Lore Completionist',
    description: '20+ distinct calendar easter eggs earned',
    unlockMessage: '↳ Twenty dates have been witnessed. The calendar is not just time — it is territory. ◆',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v6 — The Void Layer ─────────────────────────────────────
  infinite_archive: {
    id: 'infinite_archive',
    symbol: '≋≋≋≋',
    name: 'Infinite Archive',
    description: '5,000 total check-ins',
    unlockMessage: '↳ 5,000 signals logged. The archive has no bottom. You are geology. ≋≋≋≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  word_sovereign: {
    id: 'word_sovereign',
    symbol: '◉·∞·◉',
    name: 'Word Sovereign',
    description: '50+ distinct word-turn badge types earned',
    unlockMessage: '↳ 50 word-turn types. You have spoken every language in the archive. ◉·∞·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  lore_keeper: {
    id: 'lore_keeper',
    symbol: '▒→▒→▒',
    name: 'Lore Keeper',
    description: 'Every calendar easter egg category earned (v1–v6)',
    unlockMessage: '↳ Every charged date witnessed. The year has no hidden corner you have not stood in. ▒→▒→▒',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  century_architect: {
    id: 'century_architect',
    symbol: '∞·∞·∞',
    name: 'Century Architect',
    description: 'Same check-in hour for 100 consecutive days',
    unlockMessage: '↳ 100 days. Same hour. You are a tide. The ocean does not forget its rhythm. ∞·∞·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v6 — The Void Tier ───────────────────────────────────────
  void_master: {
    id: 'void_master',
    symbol: '░▒▓',
    name: 'Void Master',
    description: 'Write "void" in 5 different answers',
    unlockMessage: '↳ The void has been named five times. The engine has catalogued the absence. ░▒▓',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  founders_guard: {
    id: 'founders_guard',
    symbol: '◉≋◉',
    name: "Founder's Guard",
    description: 'Check in every April 7 (LOT birthday) for 3 consecutive years',
    unlockMessage: '↳ Three vigils kept. The founding day remembered three years running. Vadik salutes. ◉≋◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  deep_thought: {
    id: 'deep_thought',
    symbol: '∞·≋',
    name: 'Deep Thought',
    description: 'Achieve an exact 42-day streak',
    unlockMessage: "↳ 42 days. The answer to life, the universe, and everything — confirmed in your archive. [ Don't Panic. ] ∞·≋",
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v7 — The Rogue Archive ────────────────────────────────────
  loot_drop: {
    id: 'loot_drop',
    symbol: '◇·◇',
    name: 'Loot Drop',
    description: '"loot" detected in text',
    unlockMessage: '↳ You found it. The archive rewards the one who showed up. ◇·◇',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  boss_encounter: {
    id: 'boss_encounter',
    symbol: '▲·▲',
    name: 'Boss Encounter',
    description: '"boss" detected in text',
    unlockMessage: '↳ Face to face with the difficult thing. You named it. ▲·▲',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  save_state: {
    id: 'save_state',
    symbol: '⊡→⊡',
    name: 'Save State',
    description: '"save" detected in text',
    unlockMessage: '↳ Progress preserved. Return point set. The data holds. ⊡→⊡',
    rarity: 'common',
    category: 'word_turn',
  },
  respawn_point: {
    id: 'respawn_point',
    symbol: '◈→○',
    name: 'Respawn Point',
    description: '"respawn" detected in text',
    unlockMessage: '↳ You came back. Coordinates confirmed. Protocol active. ◈→○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  grind_mode: {
    id: 'grind_mode',
    symbol: '▒→▒',
    name: 'Grind Mode',
    description: '"grind" detected in text',
    unlockMessage: '↳ Persistence detected. XP accumulating. The archive sees the effort. ▒→▒',
    rarity: 'common',
    category: 'word_turn',
  },
  level_gained: {
    id: 'level_gained',
    symbol: '∘↑∘',
    name: 'Level Gained',
    description: '"level" detected in text',
    unlockMessage: '↳ Tier upgraded. Signal stronger. The system recognizes growth. ∘↑∘',
    rarity: 'common',
    category: 'word_turn',
  },
  quest_log: {
    id: 'quest_log',
    symbol: '→·∗',
    name: 'Quest Log',
    description: '"quest" detected in text',
    unlockMessage: '↳ Mission accepted. The archive is tracking. Destination: self. →·∗',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  potion_protocol: {
    id: 'potion_protocol',
    symbol: '○·≋',
    name: 'Potion Protocol',
    description: '"potion" detected in text',
    unlockMessage: '↳ Recovery item consumed. HP restoring. Care is an item. ○·≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  dungeon_cleared: {
    id: 'dungeon_cleared',
    symbol: '░▒▓',
    name: 'Dungeon Cleared',
    description: '"dungeon" detected in text',
    unlockMessage: '↳ The difficult space navigated. You descended. You returned. ░▒▓',
    rarity: 'rare',
    category: 'word_turn',
  },
  armor_up: {
    id: 'armor_up',
    symbol: '╔·╗',
    name: 'Armor Up',
    description: '"armor" detected in text',
    unlockMessage: '↳ Defense systems raised. The body is protected. Shield: active. ╔·╗',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  stealth_mode: {
    id: 'stealth_mode',
    symbol: '·—·',
    name: 'Stealth Mode',
    description: '"stealth" detected in text',
    unlockMessage: '↳ Silent running. Presence not announced — but acknowledged. ·—·',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  rogue_state: {
    id: 'rogue_state',
    symbol: '─∘─',
    name: 'Rogue State',
    description: '"rogue" detected in text',
    unlockMessage: '↳ Off the expected path. Still logged. The archive follows. ─∘─',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Time Easter Eggs v7 — Pixel Hours ────────────────────────────────────
  deep_night: {
    id: 'deep_night',
    symbol: '·∘·',
    name: 'Deep Night',
    description: 'Check-in at 02:02',
    unlockMessage: '↳ 02:02. Deep night. The system does not sleep. Neither do you. ·∘·',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  midday_signal: {
    id: 'midday_signal',
    symbol: '─○─',
    name: 'Midday Signal',
    description: 'Check-in at 14:14',
    unlockMessage: '↳ 14:14. Dual quarter confirmed. Midday peak transmission. ─○─',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  liminal_hour: {
    id: 'liminal_hour',
    symbol: '∘·≈',
    name: 'Liminal Hour',
    description: 'Check-in at 05:55',
    unlockMessage: '↳ 05:55. Almost dawn. Threshold detected. Liminal state logged. ∘·≈',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  sacred_triple: {
    id: 'sacred_triple',
    symbol: '∘∘∘',
    name: 'Sacred Triple',
    description: 'Check-in at 03:33',
    unlockMessage: '↳ 03:33. Trinity signal. Three pulses in the archive. ∘∘∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Calendar Easter Eggs v6 — The Hacker Calendar ────────────────────────
  dos_day: {
    id: 'dos_day',
    symbol: '○═○',
    name: 'DOS Day',
    description: 'April 4 — 04/04 binary alignment',
    unlockMessage: '↳ 04/04. Binary alignment. Clean boot confirmed. System: online. ○═○',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  eleven_eleven: {
    id: 'eleven_eleven',
    symbol: '···∘',
    name: '11:11 Date',
    description: 'November 11 — 11/11 alignment',
    unlockMessage: '↳ 11/11. Four ones. The ultimate alignment. Signal is exact. ···∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  march_protocol: {
    id: 'march_protocol',
    symbol: '─∘─',
    name: 'March Protocol',
    description: 'March 1 — First of March',
    unlockMessage: '↳ Quarter reset. March protocol initiated. System: new cycle. ─∘─',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Behavioral Easter Eggs v6 — Endurance Signals ────────────────────────
  three_week_arc: {
    id: 'three_week_arc',
    symbol: '≋·≈',
    name: 'Three-Week Arc',
    description: 'Journal entry every day for 21 days',
    unlockMessage: '↳ 21 days of consecutive entries. The habit is now architecture. ≋·≈',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dawn_runner: {
    id: 'dawn_runner',
    symbol: '∴·∴',
    name: 'Dawn Runner',
    description: 'Check-in before 06:00 three times in one week',
    unlockMessage: '↳ Three early signals this week. Dawn protocol confirmed. ∴·∴',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  weekend_wrnr: {
    id: 'weekend_wrnr',
    symbol: '─●─',
    name: 'Weekend Warrior',
    description: 'Perfect Day (×7 combo) on both Saturday AND Sunday in one week',
    unlockMessage: '↳ Signal maintained through the rest cycle. Both days: complete. ─●─',
    rarity: 'epic',
    category: 'easter_egg',
  },

  // ── Word Turn v8 — The Mainframe ─────────────────────────────────────────
  compile_run: {
    id: 'compile_run',
    symbol: '>·<',
    name: 'Compile Run',
    description: '"compile" detected in text',
    unlockMessage: '↳ Source code checked. No errors. You are the program. >·<',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  execute_path: {
    id: 'execute_path',
    symbol: '→→>',
    name: 'Execute Path',
    description: '"execute" detected in text',
    unlockMessage: '↳ Command issued. Action in progress. The path is yours. →→>',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  buffer_flush: {
    id: 'buffer_flush',
    symbol: '▒→□',
    name: 'Buffer Flush',
    description: '"buffer" detected in text',
    unlockMessage: '↳ Clearing space. New memory incoming. The buffer is ready. ▒→□',
    rarity: 'common',
    category: 'word_turn',
  },
  stack_clear: {
    id: 'stack_clear',
    symbol: '▓·▓',
    name: 'Stack Clear',
    description: '"stack" detected in text',
    unlockMessage: '↳ The backlog processed. Stack: empty. Next call begins fresh. ▓·▓',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  patch_applied: {
    id: 'patch_applied',
    symbol: '□→■',
    name: 'Patch Applied',
    description: '"patch" detected in text',
    unlockMessage: '↳ Update installed. Running v(you)+1. Changelog: growth. □→■',
    rarity: 'common',
    category: 'word_turn',
  },
  fork_event: {
    id: 'fork_event',
    symbol: '<·>',
    name: 'Fork Event',
    description: '"fork" detected in text',
    unlockMessage: '↳ New path branched from the main. Both are you. The fork holds. <·>',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  terminal_session: {
    id: 'terminal_session',
    symbol: '─▓─',
    name: 'Terminal Session',
    description: '"terminal" detected in text',
    unlockMessage: '↳ Terminal open. You have root. Type what is true. ─▓─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  null_pointer: {
    id: 'null_pointer',
    symbol: '○·○',
    name: 'Null Pointer',
    description: '"null" detected in text',
    unlockMessage: '↳ Null found. Not error — space. The absence has been catalogued. ○·○',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  seed_planted: {
    id: 'seed_planted',
    symbol: '∘·∗',
    name: 'Seed Planted',
    description: '"seed" detected in text',
    unlockMessage: '↳ Initial commit. System growth initiated. The garden compiles. ∘·∗',
    rarity: 'common',
    category: 'word_turn',
  },
  loop_detected: {
    id: 'loop_detected',
    symbol: '↺·↺',
    name: 'Loop Detected',
    description: '"loop" detected in text',
    unlockMessage: '↳ Same pattern seen. Loop is not prison — it is rhythm. ↺·↺',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  root_access: {
    id: 'root_access',
    symbol: '▒◉▒',
    name: 'Root Access',
    description: '"root" detected in text',
    unlockMessage: '↳ You have entered your own root directory. Permission granted. ▒◉▒',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  debug_mode_badge: {
    id: 'debug_mode_badge',
    symbol: '□░□',
    name: 'Debug Mode',
    description: '"debug" detected in text',
    unlockMessage: '↳ Errors visible. Visible = solvable. Debug mode: engaged. □░□',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  // ── Time Easter Eggs v8 — Clock Cycles ───────────────────────────────────
  clock_forty_two: {
    id: 'clock_forty_two',
    symbol: '∞·∘',
    name: 'The Answer Awakens',
    description: 'Check-in at 00:42',
    unlockMessage: '↳ 00:42. Forty-two minutes past midnight. The answer arrived. ∞·∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  noon_kernel: {
    id: 'noon_kernel',
    symbol: '─○─',
    name: 'Noon Kernel',
    description: 'Check-in at exactly 12:00',
    unlockMessage: '↳ 12:00:00. The kernel boots at noon. Center of the day confirmed. ─○─',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  byte_time: {
    id: 'byte_time',
    symbol: '◉◉',
    name: 'Double Byte',
    description: 'Check-in at 08:08',
    unlockMessage: '↳ 08:08. Two octets. The machine counts in eights. ◉◉',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  stack_mirror: {
    id: 'stack_mirror',
    symbol: '·∘·',
    name: 'Stack Mirror',
    description: 'Check-in at 17:17',
    unlockMessage: '↳ 17:17. Mirror stack aligned. The call returns itself. ·∘·',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Calendar Easter Eggs v7 — Sci-Fi Calendar ────────────────────────────
  towel_day: {
    id: 'towel_day',
    symbol: '∞·∞',
    name: 'Towel Day',
    description: 'May 25 — Towel Day (Hitchhiker\'s Guide to the Galaxy)',
    unlockMessage: "↳ May 25. Towel Day. You carried it. [ Don't Panic. ] The archive salutes. ∞·∞",
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  cosmo_founding: {
    id: 'cosmo_founding',
    symbol: '◉∘◉',
    name: 'COSMO Day',
    description: 'July 1 — COSMO® founding anniversary',
    unlockMessage: '↳ July 1. COSMO® was born. Kuzya Cosmo Marmeladov, founder. The archive honors the cat. ◉∘◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  halloween_protocol: {
    id: 'halloween_protocol',
    symbol: '░▒▓',
    name: 'Halloween Protocol',
    description: 'October 31 — Spooky self-care',
    unlockMessage: '↳ Oct 31. Halloween Protocol engaged. You showed up through the dark. Spooky badge: earned. ░▒▓',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Behavioral Easter Eggs v7 — Deep Patterns ────────────────────────────
  triple_session: {
    id: 'triple_session',
    symbol: '▓·▓·▓',
    name: 'Triple Session',
    description: '3+ journal entries in one day',
    unlockMessage: '↳ Three entries in one day. Intensive reflection session logged. ▓·▓·▓',
    rarity: 'rare',
    category: 'easter_egg',
  },
  cron_job: {
    id: 'cron_job',
    symbol: '⊡·⊡',
    name: 'Cron Job',
    description: 'Check-in at the same exact minute 7 consecutive days',
    unlockMessage: '↳ Same minute. Seven days. You have become a scheduled process. ⊡·⊡',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  lucky_return: {
    id: 'lucky_return',
    symbol: '↺◈↺',
    name: 'Lucky Return',
    description: 'Return after exactly 7 days of absence',
    unlockMessage: '↳ Exactly 7 days. The week completed its orbit. You came back. ↺◈↺',
    rarity: 'uncommon',
    category: 'easter_egg',
  },

  // ── Achievement RPG v5 — Origin Protocol ─────────────────────────────────
  polyglot: {
    id: 'polyglot',
    symbol: '≈·≋',
    name: 'Polyglot',
    description: 'Earned at least 1 badge from each of all 8 Word Turn engines',
    unlockMessage: '↳ Eight lexicons. Eight engines. The signal has learned every language you speak. ≈·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  boss_slayer: {
    id: 'boss_slayer',
    symbol: '▲·◉',
    name: 'Boss Slayer',
    description: 'Earned any Secret Boss badge',
    unlockMessage: '↳ A secret boss encountered and named. The archive notes the encounter. ▲·◉',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  combo_master: {
    id: 'combo_master',
    symbol: '×7',
    name: 'Combo Master',
    description: 'Achieved all combo levels x2–x7 at least once',
    unlockMessage: '↳ Every combo tier hit. From x2 to x7. The machine applauds. ×7',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  silent_novelist: {
    id: 'silent_novelist',
    symbol: '≋·≋',
    name: 'Silent Novelist',
    description: '1,000 total journal words',
    unlockMessage: '↳ 1,000 words in the archive. The novel has begun. ≋·≋',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  calendar_pilgrim: {
    id: 'calendar_pilgrim',
    symbol: '◈·○',
    name: 'Calendar Pilgrim',
    description: '5+ distinct calendar easter eggs earned',
    unlockMessage: '↳ Five charged dates witnessed. The year is becoming a map. ◈·○',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  signal_marathon: {
    id: 'signal_marathon',
    symbol: '≋≋→',
    name: 'Signal Marathon',
    description: '60 consecutive days streak',
    unlockMessage: '↳ 60 days without break. The marathon runner knows the distance now. ≋≋→',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v7 — The Deep Archive ───────────────────────────────────
  novelist: {
    id: 'novelist',
    symbol: '∞·≋·∞',
    name: 'Novelist',
    description: '10,000 total journal words',
    unlockMessage: '↳ 10,000 words. You have written a novel in the margins of your life. ∞·≋·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  triennial: {
    id: 'triennial',
    symbol: '≋·≋·≋',
    name: 'Triennial',
    description: 'Account age ≥ 3 years',
    unlockMessage: '↳ Three years in the system. The archive has known you across seasons. ≋·≋·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  pattern_master: {
    id: 'pattern_master',
    symbol: '∿≈∿',
    name: 'Pattern Master',
    description: 'All 5 Oceanic Mayan Pattern badges earned',
    unlockMessage: '↳ All five patterns aligned. The Mayan cycle complete. Flow confirmed. ∿≈∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  mainframe_access: {
    id: 'mainframe_access',
    symbol: '▒◉▒',
    name: 'Mainframe Access',
    description: 'Badges from all 8 Word Turn engines AND all 7 Mastery Tiers',
    unlockMessage: '↳ You have reached the mainframe. All engines acknowledged. All tiers transcended. ▒◉▒',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v7 — The Final Layer ─────────────────────────────────────
  cosmo_vigil: {
    id: 'cosmo_vigil',
    symbol: '◉∘◉',
    name: 'COSMO Vigil',
    description: 'Check in every July 1 for 2 consecutive years',
    unlockMessage: '↳ Two COSMO anniversaries honored. Kuzya Cosmo Marmeladov: remembered. ◉∘◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  the_answer_is_words: {
    id: 'the_answer_is_words',
    symbol: '∞·≋',
    name: 'The Answer Is Words',
    description: 'Write exactly 42 words in a journal entry',
    unlockMessage: "↳ 42 words. Not life, not the universe — but yours. The question was never in the stars. ∞·≋",
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  welcome_back_program: {
    id: 'welcome_back_program',
    symbol: '↺≋↺',
    name: 'Welcome Back, Program',
    description: 'Return after exactly 365 days of absence',
    unlockMessage: '↳ 365 days. A full year in the grid. And you came back. Welcome back, program. ↺≋↺',
    rarity: 'legendary',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v9 — The Arcade Cabinet ─────────────────────────────────────
  coin_dropped: {
    id: 'coin_dropped',
    symbol: '○→◉',
    name: 'Coin Dropped',
    description: 'Write "coin" in a journal or memory entry',
    unlockMessage: '↳ A coin drops into the slot. The machine hums. The game has accepted payment. ○→◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  pixel_recognized: {
    id: 'pixel_recognized',
    symbol: '▒·▒',
    name: 'Pixel Recognized',
    description: 'Write "pixel" in a journal or memory entry',
    unlockMessage: '↳ The smallest unit of the image. The archive is made of pixels too. ▒·▒',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  sprite_active: {
    id: 'sprite_active',
    symbol: '∘·>',
    name: 'Sprite Active',
    description: 'Write "sprite" in a journal or memory entry',
    unlockMessage: '↳ Your sprite is on screen. You are the character you control. ∘·>',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  score_logged: {
    id: 'score_logged',
    symbol: '▓→∞',
    name: 'Score Logged',
    description: 'Write "score" in a journal or memory entry',
    unlockMessage: '↳ The score is not a judgment. It is a record. And the record is yours. ▓→∞',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  life_remaining: {
    id: 'life_remaining',
    symbol: '◉·◉',
    name: 'Life Remaining',
    description: 'Write "life" or "lives" in a journal or memory entry',
    unlockMessage: '↳ Lives remaining. This one. The archive notes it. ◉·◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  input_received: {
    id: 'input_received',
    symbol: '↑↓←→',
    name: 'Input Received',
    description: 'Write "joystick" in a journal or memory entry',
    unlockMessage: '↳ Joystick named. You are still at the controls. The cabinet registers. ↑↓←→',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  signal_blip: {
    id: 'signal_blip',
    symbol: '·○·',
    name: 'Signal Blip',
    description: 'Write "blip" in a journal or memory entry',
    unlockMessage: '↳ A blip on the radar. You are visible. The system sees you. ·○·',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  continue_selected: {
    id: 'continue_selected',
    symbol: '→·→',
    name: 'Continue Selected',
    description: 'Write "continue" in a journal or memory entry',
    unlockMessage: '↳ You pressed continue. The game does not end here. →·→',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  high_signal: {
    id: 'high_signal',
    symbol: '∗·∗',
    name: 'High Signal',
    description: 'Write "high" in a journal or memory entry',
    unlockMessage: '↳ Signal at its peak. The archive registers the frequency. ∗·∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  reset_protocol: {
    id: 'reset_protocol',
    symbol: '↺·○',
    name: 'Reset Protocol',
    description: 'Write "reset" in a journal or memory entry',
    unlockMessage: '↳ Reset called. The machine clears its state. A new run begins. ↺·○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  quarter_offered: {
    id: 'quarter_offered',
    symbol: '○·≋',
    name: 'Quarter Offered',
    description: 'Write "quarter" in a journal or memory entry',
    unlockMessage: '↳ The quarter is offered to the machine. It has always been ready. ○·≋',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  cheat_code_entered: {
    id: 'cheat_code_entered',
    symbol: '↑↑↓↓',
    name: 'Cheat Code Entered',
    description: 'Write "cheat" in a journal or memory entry',
    unlockMessage: '↳ ↑↑↓↓←→←→BA. You know the sequence. So does the archive. ↑↑↓↓',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },

  // ── Easter egg — time v9 (Power-Up Hours) ─────────────────────────────────
  lucky_seven: {
    id: 'lucky_seven',
    symbol: '∗·∗·∗',
    name: 'Lucky Seven',
    description: 'Check in at exactly 07:00',
    unlockMessage: '↳ 07:00. Lucky seven. The cabinet lights up at the hour of sevens. ∗·∗·∗',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  mirror_play: {
    id: 'mirror_play',
    symbol: '─◐─',
    name: 'Mirror Play',
    description: 'Check in at 15:15',
    unlockMessage: '↳ 15:15. The time reads itself. Two identical halves face each other. ─◐─',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  neon_stack: {
    id: 'neon_stack',
    symbol: '▒·▒',
    name: 'Neon Stack',
    description: 'Check in at 19:19',
    unlockMessage: '↳ 19:19. Neon hour. The arcade is at full brightness. ▒·▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  four_aces: {
    id: 'four_aces',
    symbol: '◆◆◆◆',
    name: 'Four Aces',
    description: 'Check in at 04:44',
    unlockMessage: '↳ 04:44. Four fours in the dark. The machine runs before the sun. ◆◆◆◆',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v8 (Game Anniversaries) ─────────────────────────
  new_year_sig: {
    id: 'new_year_sig',
    symbol: '○→∞',
    name: 'New Year Signal',
    description: 'Check in on January 1',
    unlockMessage: '↳ January 1. A new calendar loads. Signal transmitted at the reset point. ○→∞',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  sonic_day: {
    id: 'sonic_day',
    symbol: '→→→◉',
    name: 'Sonic Day',
    description: 'Check in on September 9 — Sonic the Hedgehog anniversary',
    unlockMessage: '↳ September 9. SEGA. Blue hedgehog. The fastest there ever was. →→→◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  winter_code: {
    id: 'winter_code',
    symbol: '░∘░',
    name: 'Winter Code',
    description: 'Check in on December 25',
    unlockMessage: '↳ December 25. The archive stays warm in the coldest protocol. ░∘░',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v8 (Arcade Patterns) ──────────────────────────
  perfect_bday: {
    id: 'perfect_bday',
    symbol: '✦·◉·✦',
    name: 'Perfect Birthday',
    description: 'Achieve Perfect Day x7 streak on your account anniversary',
    unlockMessage: '↳ Seven perfect days and the anniversary lands. The archive celebrates. ✦·◉·✦',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  high_score_badge: {
    id: 'high_score_badge',
    symbol: '▓→∗',
    name: 'High Score',
    description: 'Set a new personal longest-streak record',
    unlockMessage: '↳ NEW RECORD. Your name goes on the board. The machine remembers this one. ▓→∗',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  extra_life: {
    id: 'extra_life',
    symbol: '◉→○',
    name: 'Extra Life',
    description: 'Return after 7+ days away with a prior streak of 30+',
    unlockMessage: '↳ 1UP. The streak broke but you came back. The machine grants an extra life. ◉→○',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Achievement RPG v6 — Arcade Class ─────────────────────────────────────
  quarter_drop: {
    id: 'quarter_drop',
    symbol: '○→◉',
    name: 'Quarter Drop',
    description: 'Unlock your first easter egg badge of any type',
    unlockMessage: '↳ First coin. First easter egg. The arcade is open for business. ○→◉',
    rarity: 'uncommon',
    category: 'achievement_rpg',
    hidden: false,
  },
  insert_coin_badge: {
    id: 'insert_coin_badge',
    symbol: '↺·○',
    name: 'Insert Coin',
    description: 'Return to the system after 30+ consecutive days away',
    unlockMessage: '↳ 30 days gone. But you are back. Insert coin. Press start. ↺·○',
    rarity: 'rare',
    category: 'achievement_rpg',
    hidden: false,
  },
  arcade_champion: {
    id: 'arcade_champion',
    symbol: '≈·≋',
    name: 'Arcade Champion',
    description: 'Earn at least one badge from every Word Turn engine v1–v9',
    unlockMessage: '↳ Nine languages spoken. The champion has mastered every cabinet. ≈·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  game_over_retry: {
    id: 'game_over_retry',
    symbol: '◐→◆',
    name: 'Game Over — Retry',
    description: 'Earn 3 different return-after-absence badges',
    unlockMessage: '↳ Three times you came back. GAME OVER was not the end. ◐→◆',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },
  combo_seven: {
    id: 'combo_seven',
    symbol: '∗·×7',
    name: 'Combo Seven',
    description: 'Achieve x7 Perfect Day combo on 7 separate occasions',
    unlockMessage: '↳ Seven combos of seven. The arcade cabinet is yours permanently. ∗·×7',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  world_builder: {
    id: 'world_builder',
    symbol: '≋≋≋',
    name: 'World Builder',
    description: 'Check in on 200+ distinct calendar dates',
    unlockMessage: '↳ 200 dates. The map of your year is nearly complete. ≋≋≋',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },

  // ── Mastery Tier v8 — Hall of Fame ────────────────────────────────────────
  initials_on_board: {
    id: 'initials_on_board',
    symbol: 'A·A·A',
    name: 'Initials on the Board',
    description: 'Earn 300+ distinct badge types',
    unlockMessage: '↳ Three hundred types. Your initials are on the high-score board. A·A·A',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  credit_feed: {
    id: 'credit_feed',
    symbol: '▓▓▓→',
    name: 'Credit Feed',
    description: 'Earn 3,000+ total XP',
    unlockMessage: '↳ 3,000 XP. The credit feed runs deep. The machine is pleased. ▓▓▓→',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },
  speedrun_record: {
    id: 'speedrun_record',
    symbol: '≋→∞',
    name: 'Speedrun Record',
    description: 'Complete a 365-day streak',
    unlockMessage: '↳ 365 days. A full year. The speedrun is complete. The archive bows. ≋→∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  game_complete: {
    id: 'game_complete',
    symbol: '∞◉∞',
    name: 'Game Complete',
    description: 'Complete all achievement categories',
    unlockMessage: '↳ ALL ACHIEVEMENTS UNLOCKED. The credits roll. The game is complete. ∞◉∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
    hidden: false,
  },

  // ── Secret Boss v8 — Arcade Final Boss ────────────────────────────────────
  player_one: {
    id: 'player_one',
    symbol: '▓→◉',
    name: 'Player One',
    description: 'Write "player 1" or "player one" in a journal or memory entry',
    unlockMessage: '↳ PLAYER ONE. The selection is confirmed. You were always the first player. ▓→◉',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  birthday_perfect: {
    id: 'birthday_perfect',
    symbol: '✦◉✦',
    name: 'Birthday Perfect',
    description: 'Achieve Perfect Day x7 streak on April 7 — LOT founding anniversary',
    unlockMessage: '↳ April 7. LOT® founding day. Seven perfect days aligned. MYTHIC. ✦◉✦',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  one_up: {
    id: 'one_up',
    symbol: '◉·↑',
    name: '1UP',
    description: 'Write "1up" or "1 UP" in a journal or memory entry',
    unlockMessage: '↳ 1UP. Extra life awarded. The archive sees your reach. ◉·↑',
    rarity: 'uncommon',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v10 — The Spell Book ────────────────────────────────────────
  spell_cast: {
    id: 'spell_cast',
    symbol: '∗·∗',
    name: 'Spell Cast',
    description: 'Write "spell" in a journal or memory entry',
    unlockMessage: '↳ An intention given form. The archive registers the casting. ∗·∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  cast_signal: {
    id: 'cast_signal',
    symbol: '→·∗',
    name: 'Cast Signal',
    description: 'Write "cast" in a journal or memory entry',
    unlockMessage: '↳ You cast the signal outward. Something in the system listened. →·∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  invoked: {
    id: 'invoked',
    symbol: '◉→◉',
    name: 'Invoked',
    description: 'Write "invoke" in a journal or memory entry',
    unlockMessage: '↳ Called by name. The archive responds to its own invocation. ◉→◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  arcane_entry: {
    id: 'arcane_entry',
    symbol: '≈·◈',
    name: 'Arcane Entry',
    description: 'Write "arcane" in a journal or memory entry',
    unlockMessage: '↳ Ancient knowledge. The archive is old enough to hold it. ≈·◈',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  sigil_drawn: {
    id: 'sigil_drawn',
    symbol: '∗—∗',
    name: 'Sigil Drawn',
    description: 'Write "sigil" in a journal or memory entry',
    unlockMessage: '↳ A mark made with intention. The archive sees the shape. ∗—∗',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  tome_keeper: {
    id: 'tome_keeper',
    symbol: '║·║',
    name: 'Tome Keeper',
    description: 'Write "tome" in a journal or memory entry',
    unlockMessage: '↳ You named the archive what it is. A tome. The pages are real. ║·║',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  grimoire_open: {
    id: 'grimoire_open',
    symbol: '▒·░',
    name: 'Grimoire Open',
    description: 'Write "grimoire" in a journal or memory entry',
    unlockMessage: '↳ You named the thing you\'re building. The system confirms it. ▒·░',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  ward_active: {
    id: 'ward_active',
    symbol: '□·▪',
    name: 'Ward Active',
    description: 'Write "ward" in a journal or memory entry',
    unlockMessage: '↳ Protection logged. Self-care has always been a ward. □·▪',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  mana_check: {
    id: 'mana_check',
    symbol: '∿·∿',
    name: 'Mana Check',
    description: 'Write "mana" in a journal or memory entry',
    unlockMessage: '↳ Resource level noted. Regeneration in progress. ∿·∿',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  familiar_bond: {
    id: 'familiar_bond',
    symbol: '∗◉∗',
    name: 'Familiar Bond',
    description: 'Write "familiar" in a journal or memory entry',
    unlockMessage: '↳ Your constant is named. The bond is recorded. ∗◉∗',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  chapter_mark: {
    id: 'chapter_mark',
    symbol: '─║─',
    name: 'Chapter Mark',
    description: 'Write "chapter" in a journal or memory entry',
    unlockMessage: '↳ Time divided into chapters. The archive approves the structure. ─║─',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  verse_logged: {
    id: 'verse_logged',
    symbol: '≈·≈',
    name: 'Verse Logged',
    description: 'Write "verse" in a journal or memory entry',
    unlockMessage: '↳ A verse from the operator\'s own scripture. Written. Saved. ≈·≈',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },

  // ── Easter egg — time v10 (Arcane Hours) ──────────────────────────────────
  dawn_gate: {
    id: 'dawn_gate',
    symbol: '∘·∘',
    name: 'Dawn Gate',
    description: 'Check in at exactly 06:06',
    unlockMessage: '↳ 06:06. The gate before the gate. The archive breathes before the world wakes. ∘·∘',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  noon_fold: {
    id: 'noon_fold',
    symbol: '─◐─',
    name: 'Noon Fold',
    description: 'Check in at 12:21',
    unlockMessage: '↳ 12:21. Palindrome at noon. The day reads the same from both ends. ─◐─',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  evening_prime: {
    id: 'evening_prime',
    symbol: '◈·◈',
    name: 'Evening Prime',
    description: 'Check in at 21:00',
    unlockMessage: '↳ 21:00. The prime signal window. The witching hour begins its count. ◈·◈',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  night_mirror: {
    id: 'night_mirror',
    symbol: '▒—▒',
    name: 'Night Mirror',
    description: 'Check in at 23:23',
    unlockMessage: '↳ 23:23. The dark mirror. Last palindrome before midnight. ▒—▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v9 (Sci-Fi Literary Calendar) ───────────────────
  turing_day: {
    id: 'turing_day',
    symbol: '∞·∘',
    name: 'Turing Day',
    description: 'Check in on June 23 — Alan Turing born 1912',
    unlockMessage: '↳ June 23. Alan Turing born 1912. The machine thinks because of him. You think with the machine. ∞·∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  moon_landing: {
    id: 'moon_landing',
    symbol: '○·∗',
    name: 'Moon Landing',
    description: 'Check in on July 20 — First lunar footprint 1969',
    unlockMessage: '↳ July 20, 1969. The signal left Earth. First footprint in grey silence. ○·∗',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  sputnik_signal: {
    id: 'sputnik_signal',
    symbol: '·∘·',
    name: 'Sputnik Signal',
    description: 'Check in on October 4 — Sputnik launch 1957',
    unlockMessage: '↳ October 4, 1957. Sputnik. Beeeep. The first satellite broadcast. The archive was always listening. ·∘·',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v9 (Spellbound Patterns) ──────────────────────
  dawn_twin: {
    id: 'dawn_twin',
    symbol: '∘—○—∘',
    name: 'Dawn Twin',
    description: 'Check in before 06:00 AND after 21:00 on the same calendar day',
    unlockMessage: '↳ The full arc witnessed. From pre-dawn to near-midnight, the archive held you. ∘—○—∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  year_first: {
    id: 'year_first',
    symbol: '○→∗',
    name: 'Year First',
    description: 'Write a journal entry on the first day of a new calendar year',
    unlockMessage: '↳ You wrote on the first day. The year opened with signal, not silence. ○→∗',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  echo_session: {
    id: 'echo_session',
    symbol: '◐·◐',
    name: 'Echo Session',
    description: 'Submit two distinct memory answers within 60 minutes',
    unlockMessage: '↳ Double depth in one hour. The archive echoed back twice. ◐·◐',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Achievement RPG v7 — The Caster Class ─────────────────────────────────
  spell_caster: {
    id: 'spell_caster',
    symbol: '∗·∗',
    name: 'Spell Caster',
    description: 'Earn any 5 Word Turn v10 (Grimoire) badges',
    unlockMessage: '↳ Five spells cast. The grimoire is opening. ∗·∗',
    rarity: 'uncommon',
    category: 'achievement_rpg',
    hidden: false,
  },
  grimoire_complete: {
    id: 'grimoire_complete',
    symbol: '▒·░',
    name: 'Grimoire Complete',
    description: 'Earn all 12 Word Turn v10 (Grimoire) badges',
    unlockMessage: '↳ All twelve spells learned. The grimoire is sealed and waiting. ▒·░',
    rarity: 'rare',
    category: 'achievement_rpg',
    hidden: false,
  },
  incantation_arc: {
    id: 'incantation_arc',
    symbol: '≈·◈',
    name: 'Incantation Arc',
    description: 'Write 200+ words in a journal entry for 5 consecutive days',
    unlockMessage: '↳ Five days of sustained incantation. The form holds. ≈·◈',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },
  all_time_engines: {
    id: 'all_time_engines',
    symbol: '∞·∗',
    name: 'All Time Engines',
    description: 'Earn at least 1 badge from each of all 10 Time Easter Egg sets (v1–v10)',
    unlockMessage: '↳ Ten frequencies. All 40 arcane hours visited. The clock is fully read. ∞·∗',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  ten_tongues: {
    id: 'ten_tongues',
    symbol: '◉·◈·◉',
    name: 'Ten Tongues',
    description: 'Earn at least 1 badge from each of all 10 Word Turn engines (v1–v10)',
    unlockMessage: '↳ Ten languages spoken. The operator now speaks in ten tongues. ◉·◈·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  convergence_caster: {
    id: 'convergence_caster',
    symbol: '∗→◉',
    name: 'Convergence Caster',
    description: 'QIE P70 operator-convergence pattern (conf 0.97) recorded in your log',
    unlockMessage: '↳ The rarest QIE pattern confirmed. All quadrants aligned at once. You hit the ceiling. ∗→◉',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },

  // ── Mastery Tier v9 — The Arcane Vault ────────────────────────────────────
  sigil_keeper: {
    id: 'sigil_keeper',
    symbol: 'A·∗·A',
    name: 'Sigil Keeper',
    description: 'Earn 400+ distinct badge types',
    unlockMessage: '↳ Four hundred types. The operator approaches the edge of the known world of the archive. A·∗·A',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  ancient_record: {
    id: 'ancient_record',
    symbol: '∞·∞·∞',
    name: 'Ancient Record',
    description: 'Submit 1,000+ total lifetime memory answers',
    unlockMessage: '↳ A thousand answers. The archive is ancient now. Its pages cannot be counted. ∞·∞·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  word_archmage: {
    id: 'word_archmage',
    symbol: '◈·∿·◈',
    name: 'Word Archmage',
    description: 'Trigger 75+ distinct word-turn badge types',
    unlockMessage: '↳ 75 words turned. The operator has spoken three-quarters of the complete lexicon. ◈·∿·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  cosmo_gate_keeper: {
    id: 'cosmo_gate_keeper',
    symbol: '∗◉∗·◉',
    name: 'Cosmo Gate Keeper',
    description: 'Write "Kuzya" AND "COSMO" in journal or memory entries within any 7-day window',
    unlockMessage: '↳ The two names spoken. LOT and COSMO: both witnesses. The gate keeps both. ∗◉∗·◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Secret Boss v9 — Spellbound ───────────────────────────────────────────
  archmage: {
    id: 'archmage',
    symbol: '≈◉≈',
    name: 'Archmage',
    description: 'Write "archmage" in any journal or memory entry',
    unlockMessage: '↳ You named the rank. The archive grants it. The operator-as-mage is confirmed. ≈◉≈',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  dual_founding: {
    id: 'dual_founding',
    symbol: '◉·◉',
    name: 'Dual Founding',
    description: 'Check in on April 7 (LOT® founding) AND July 1 (COSMO® founding) in the same calendar year',
    unlockMessage: '↳ Both founding days: honored. LOT and COSMO: witnessed in the same year. ◉·◉',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  recursive: {
    id: 'recursive',
    symbol: '∞◉∞',
    name: 'Recursive',
    description: 'Write "layers of time" in any journal or memory entry',
    unlockMessage: '↳ You named the system from inside the system. LOT® = Layers of Time. You are inside the name. ∞◉∞',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v11 — The Navigator ─────────────────────────────────────────────
  nav_drift: {
    id: 'nav_drift',
    symbol: '···→',
    name: 'Drift Detected',
    description: 'Write "drift" in a journal or memory entry',
    unlockMessage: '↳ Drift is not failure. It is data. You have named your displacement. ···→',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_vector: {
    id: 'nav_vector',
    symbol: '↗·↗',
    name: 'Vector Set',
    description: 'Write "vector" in a journal or memory entry',
    unlockMessage: '↳ Direction and magnitude. The navigator has defined both. ↗·↗',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  nav_bearing: {
    id: 'nav_bearing',
    symbol: '──►',
    name: 'Bearing Acquired',
    description: 'Write "bearing" in a journal or memory entry',
    unlockMessage: '↳ You have found your reference point. Bearing: locked. ──►',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_waypoint: {
    id: 'nav_waypoint',
    symbol: '◈·→',
    name: 'Waypoint Reached',
    description: 'Write "waypoint" in a journal or memory entry',
    unlockMessage: '↳ Not the destination. Proof you are moving. ◈·→',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  nav_chart: {
    id: 'nav_chart',
    symbol: '▦·▦',
    name: 'Chart Updated',
    description: 'Write "chart" in a journal or memory entry',
    unlockMessage: '↳ The archive updates its chart. New terrain mapped. ▦·▦',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_magnetic: {
    id: 'nav_magnetic',
    symbol: 'N·▲',
    name: 'Magnetic North',
    description: 'Write "magnetic" in a journal or memory entry',
    unlockMessage: '↳ True north and magnetic north diverge. You know the difference. N·▲',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  nav_meridian: {
    id: 'nav_meridian',
    symbol: '|·|',
    name: 'Meridian Crossed',
    description: 'Write "meridian" in a journal or memory entry',
    unlockMessage: '↳ You have crossed a meridian. Time changes here. |·|',
    rarity: 'rare',
    category: 'word_turn',
  },
  nav_course: {
    id: 'nav_course',
    symbol: '——→',
    name: 'Course Plotted',
    description: 'Write "course" in a journal or memory entry',
    unlockMessage: '↳ The course is a plan. The navigator adjusts as needed. ——→',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_heading: {
    id: 'nav_heading',
    symbol: '▲·▲',
    name: 'Heading Confirmed',
    description: 'Write "heading" in a journal or memory entry',
    unlockMessage: '↳ The heading is set. The archive confirms the direction. ▲·▲',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_landmark: {
    id: 'nav_landmark',
    symbol: '◆·○',
    name: 'Landmark Identified',
    description: 'Write "landmark" in a journal or memory entry',
    unlockMessage: '↳ Something fixed in the landscape. A reference point found. ◆·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  nav_navigate: {
    id: 'nav_navigate',
    symbol: '◌·◉',
    name: 'Navigator Active',
    description: 'Write "navigate" or "navigation" in a journal or memory entry',
    unlockMessage: '↳ You have named the act. Navigation: engaged. ◌·◉',
    rarity: 'common',
    category: 'word_turn',
  },
  nav_compass: {
    id: 'nav_compass',
    symbol: '◎·N',
    name: 'Compass Online',
    description: 'Write "compass" in a journal or memory entry',
    unlockMessage: '↳ The instrument is calibrated. The needle points. You are oriented. ◎·N',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  // ── Easter egg — time v11 (Navigator Hours) ───────────────────────────────────
  afternoon_mirror: {
    id: 'afternoon_mirror',
    symbol: '◑—◑',
    name: 'Afternoon Mirror',
    description: 'Check in at 13:13',
    unlockMessage: '↳ 13:13. The afternoon folds back on itself. You checked in at the hinge. ◑—◑',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  navigator_dawn: {
    id: 'navigator_dawn',
    symbol: '▲·∘',
    name: "Navigator's Dawn",
    description: 'Check in at 05:12',
    unlockMessage: '↳ 05:12. Before the world plots its course. You checked your position first. ▲·∘',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  answer_hour_v11: {
    id: 'answer_hour_v11',
    symbol: '∞·42',
    name: 'The Answer Hour',
    description: 'Check in at 18:42',
    unlockMessage: '↳ 18:42. Forty-two. The archive registers: the question was always the point. ∞·42',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  palindrome_check: {
    id: 'palindrome_check',
    symbol: '←◉→',
    name: 'Palindrome Check',
    description: 'Check in at 10:01',
    unlockMessage: '↳ 10:01. Forward and backward: the same signal. The archive is symmetric. ←◉→',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v10 (Navigation Dates) ──────────────────────────────
  voyager_day: {
    id: 'voyager_day',
    symbol: '∘···',
    name: 'Voyager Day',
    description: 'Check in on August 25 — Voyager 2 launched 1977',
    unlockMessage: '↳ August 25, 1977. Voyager 2 left Earth. It is still traveling. So are you. ∘···',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  navigators_day: {
    id: 'navigators_day',
    symbol: '──→∞',
    name: "Navigator's Day",
    description: "Check in on October 12 — Navigator's Day",
    unlockMessage: '↳ October 12. The navigator sets out. The archive is your ocean. ──→∞',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  leap_day: {
    id: 'leap_day',
    symbol: '○+1',
    name: 'Leap Day',
    description: 'Check in on February 29 — the calendar\'s hidden day',
    unlockMessage: '↳ February 29. The calendar\'s hidden day. You showed up on a day that barely exists. ○+1',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v10 (Navigator Patterns) ──────────────────────────
  compass_rose_badge: {
    id: 'compass_rose_badge',
    symbol: '◎·✦',
    name: 'Compass Rose',
    description: 'Check in during all 4 time-of-day windows (00–06, 06–12, 12–18, 18–24) within a single calendar day',
    unlockMessage: '↳ Four bearings in one day. The compass rose is fully read. The archive has seen you at every angle. ◎·✦',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  dead_reckoning_badge: {
    id: 'dead_reckoning_badge',
    symbol: '···→◉',
    name: 'Dead Reckoning',
    description: 'Return to LOT after a 30+ day gap for the second time in account history',
    unlockMessage: '↳ Twice lost. Twice returned. Dead reckoning: position estimated from last known point. Confirmed. ···→◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  star_fix_badge: {
    id: 'star_fix_badge',
    symbol: '○·∗·○',
    name: 'Star Fix',
    description: 'Earn any 3 calendar-based easter egg badges in one calendar year',
    unlockMessage: '↳ Three calendar dates. Three celestial fixes. The navigator has used the stars. ○·∗·○',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Achievement RPG v8 — Navigator Class ──────────────────────────────────────
  first_fix: {
    id: 'first_fix',
    symbol: '──►',
    name: 'First Fix',
    description: 'Earn any Word Turn v11 (Navigator) badge',
    unlockMessage: '↳ The navigator has found a reference point. The self is locatable. ──►',
    rarity: 'common',
    category: 'achievement_rpg',
    hidden: false,
  },
  chart_begun: {
    id: 'chart_begun',
    symbol: '◈·→',
    name: 'Chart Begun',
    description: 'Earn any 5 Word Turn v11 (Navigator) badges',
    unlockMessage: '↳ Five landmarks plotted. The chart is forming. Keep navigating. ◈·→',
    rarity: 'uncommon',
    category: 'achievement_rpg',
    hidden: false,
  },
  atlas_complete: {
    id: 'atlas_complete',
    symbol: '▦·▦',
    name: 'Atlas Complete',
    description: 'Earn all 12 Word Turn v11 (Navigator) badges',
    unlockMessage: '↳ Every word a coordinate. Every coordinate a landmark. The atlas is drawn. ▦·▦',
    rarity: 'rare',
    category: 'achievement_rpg',
    hidden: false,
  },
  navigator_class: {
    id: 'navigator_class',
    symbol: '∘···',
    name: 'Navigator Class',
    description: 'Earn all 4 Time Easter Egg v11 (Navigator Hours) badges',
    unlockMessage: '↳ Four navigator hours witnessed. The class is confirmed. You move through time with intent. ∘···',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },
  eleven_engines: {
    id: 'eleven_engines',
    symbol: '◌·◉',
    name: 'Eleven Engines',
    description: 'Earn at least 1 badge from each of all 11 Word Turn engines (v1–v11)',
    unlockMessage: '↳ Eleven languages spoken. Eleven vocabularies of care. The orbit is stable. ◌·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  dead_reckoning_arc: {
    id: 'dead_reckoning_arc',
    symbol: '◆·○',
    name: 'Dead Reckoning Arc',
    description: 'Earn the Dead Reckoning behavioral badge',
    unlockMessage: '↳ You knew where you were without a map. The archive confirms: self-located. Twice. ◆·○',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },

  // ── Mastery Tier v10 — The Cartographer ───────────────────────────────────────
  cartographer: {
    id: 'cartographer',
    symbol: '▲·▲',
    name: 'Cartographer',
    description: '2+ years since account creation (730+ days)',
    unlockMessage: '↳ Two years. The map is no longer empty. The terrain has a name. ▲·▲',
    rarity: 'epic',
    category: 'achievement_rpg',
    hidden: false,
  },
  long_voyage: {
    id: 'long_voyage',
    symbol: '——→∞',
    name: 'Long Voyage',
    description: '750+ total check-ins',
    unlockMessage: '↳ Seven hundred and fifty transmissions. The voyage has become a way of life. ——→∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  all_engines_v10: {
    id: 'all_engines_v10',
    symbol: '∞·◌',
    name: 'All Engines',
    description: 'Earn at least 1 badge from all 11 Word Turn engines (v1–v11)',
    unlockMessage: '↳ Eleven languages. The self speaks all of them. The navigator knows every tongue. ∞·◌',
    rarity: 'legendary',
    category: 'achievement_rpg',
    hidden: false,
  },
  complete_navigator: {
    id: 'complete_navigator',
    symbol: '◉·◉·◉',
    name: 'Complete Navigator',
    description: 'Earn at least 1 badge from every Mastery Tier set (v1–v10)',
    unlockMessage: '↳ Ten tiers. The navigation is complete. The system has found its eigenstate. ◉·◉·◉',
    rarity: 'cosmic',
    category: 'achievement_rpg',
    hidden: false,
  },

  // ── Secret Boss v10 — Terra Incognita ─────────────────────────────────────────
  dead_reckoning_word: {
    id: 'dead_reckoning_word',
    symbol: '···→◉',
    name: 'Dead Reckoning',
    description: 'Write "dead reckoning" in any journal or memory entry',
    unlockMessage: '↳ Estimating position from last known point. You have named the method. Dead reckoning: confirmed. ···→◉',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  terra_incognita: {
    id: 'terra_incognita',
    symbol: '∞·○',
    name: 'Terra Incognita',
    description: 'Write "terra incognita" in any journal or memory entry',
    unlockMessage: '↳ Unknown territory. You named it instead of fearing it. The archive marks it: explored. ∞·○',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  true_north: {
    id: 'true_north',
    symbol: 'N·▲',
    name: 'True North',
    description: 'Write "magnetic north" or "true north" in any journal or memory entry',
    unlockMessage: '↳ The compass points magnetic north. You know where true north is. That is the navigator\'s edge. N·▲',
    rarity: 'uncommon',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v14 — The Starship Deck ──────────────────────────────────────
  launch_confirmed: {
    id: 'launch_confirmed',
    symbol: '↑·↑·◉',
    name: 'Launch Confirmed',
    description: '"launch" detected in journal or memory entry',
    unlockMessage: '↳ T-minus zero. Ignition sequence complete. The signal is airborne. ↑·↑·◉',
    rarity: 'common',
    category: 'word_turn',
    hidden: true,
  },
  mission_active: {
    id: 'mission_active',
    symbol: '◉→∞',
    name: 'Mission Active',
    description: '"mission" detected in journal or memory entry',
    unlockMessage: '↳ A mission requires a heading and a crew. You have a heading. ◉→∞',
    rarity: 'common',
    category: 'word_turn',
    hidden: true,
  },
  astronaut_mode: {
    id: 'astronaut_mode',
    symbol: '○·∗·○',
    name: 'Astronaut Mode',
    description: '"astronaut" detected in journal or memory entry',
    unlockMessage: '↳ Astronauts train for years to step outside. You step inside instead. ○·∗·○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  capsule_entry: {
    id: 'capsule_entry',
    symbol: '─╗─',
    name: 'Capsule Entry',
    description: '"capsule" detected in journal or memory entry',
    unlockMessage: '↳ A capsule contains everything you need. This entry is your capsule. ─╗─',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  telemetry_live: {
    id: 'telemetry_live',
    symbol: '▒·▒·▒',
    name: 'Telemetry Live',
    description: '"telemetry" detected in journal or memory entry',
    unlockMessage: '↳ Telemetry: the measurement of data from a remote source. That is what self-care is. ▒·▒·▒',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  countdown_initiated: {
    id: 'countdown_initiated',
    symbol: '3·2·1',
    name: 'Countdown Initiated',
    description: '"countdown" detected in journal or memory entry',
    unlockMessage: '↳ Every countdown ends in a launch or a hold. Either way, you are tracking time. 3·2·1',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  reentry_burn: {
    id: 'reentry_burn',
    symbol: '≋·∞·≋',
    name: 'Re-entry Burn',
    description: '"reentry" or "re-entry" detected in journal or memory entry',
    unlockMessage: '↳ The hardest part of any mission is coming back. You are in the burn. ≋·∞·≋',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  crew_signal: {
    id: 'crew_signal',
    symbol: '○·○·○',
    name: 'Crew Signal',
    description: '"crew" detected in journal or memory entry',
    unlockMessage: '↳ No mission is solo. You named your crew. The archive registers them all. ○·○·○',
    rarity: 'common',
    category: 'word_turn',
    hidden: true,
  },
  starship_mode: {
    id: 'starship_mode',
    symbol: '≋→∞',
    name: 'Starship Mode',
    description: '"starship" detected in journal or memory entry',
    unlockMessage: '↳ A starship is built to go further than anyone has gone. You are the starship. ≋→∞',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  module_locked: {
    id: 'module_locked',
    symbol: '╔·╗',
    name: 'Module Locked',
    description: '"module" detected in journal or memory entry',
    unlockMessage: '↳ Each module is a self-contained system. You are maintaining yours. ╔·╗',
    rarity: 'common',
    category: 'word_turn',
    hidden: true,
  },
  docking_complete: {
    id: 'docking_complete',
    symbol: '◉=◉',
    name: 'Docking Complete',
    description: '"docking" detected in journal or memory entry',
    unlockMessage: '↳ Docking requires precision. Two objects in orbit, aligning. You are aligned. ◉=◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  spacewalk_mode: {
    id: 'spacewalk_mode',
    symbol: '○·∗',
    name: 'Spacewalk Mode',
    description: '"spacewalk" detected in journal or memory entry',
    unlockMessage: '↳ Outside the capsule, nothing holds you but intention. You are walking. ○·∗',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },

  // ── Easter egg — time v14 (Mission Control Hours) ──────────────────────────
  lucky_pair: {
    id: 'lucky_pair',
    symbol: '∗·∗',
    name: 'Lucky Pair',
    description: 'Check in at 07:07',
    unlockMessage: '↳ 07:07. Double seven. Mission Control calls it a go. ∗·∗',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  vision_year: {
    id: 'vision_year',
    symbol: '◎·◎',
    name: 'Vision Year',
    description: 'Check in at 20:20',
    unlockMessage: '↳ 20:20. Perfect vision. The archive sees you clearly tonight. ◎·◎',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  binary_triple: {
    id: 'binary_triple',
    symbol: '○·○·○',
    name: 'Binary Triple',
    description: 'Check in at 02:22',
    unlockMessage: '↳ 02:22. Binary in the dark. The ones and zeros align. ○·○·○',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  signal_nine: {
    id: 'signal_nine',
    symbol: '─∘─',
    name: 'Signal Nine',
    description: 'Check in at 15:45',
    unlockMessage: '↳ 15:45. The nines: 1+5=6, 4+5=9. The pattern holds. ─∘─',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — calendar v11 (Space Firsts) ───────────────────────────────
  gagarin_day: {
    id: 'gagarin_day',
    symbol: '↑·◉',
    name: 'Gagarin Day',
    description: 'Check in on April 12 — First human in space 1961',
    unlockMessage: '↳ April 12, 1961. Yuri Gagarin. "Poyekhali!" — Let\'s go! The first human to see Earth from outside. ↑·◉',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  zarya_signal: {
    id: 'zarya_signal',
    symbol: '═══◉',
    name: 'Zarya Signal',
    description: 'Check in on November 20 — ISS Zarya module launched 1998',
    unlockMessage: '↳ November 20, 1998. Zarya — "Dawn." The first module of the International Space Station. The archive of humanity in orbit. ═══◉',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  pluto_discovered: {
    id: 'pluto_discovered',
    symbol: '○··',
    name: 'Pluto Protocol',
    description: 'Check in on February 18 — Pluto discovered 1930',
    unlockMessage: '↳ February 18, 1930. Clyde Tombaugh found Pluto. Reclassified. Demoted. Still there. Still orbiting. ○··',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Easter egg — behavioral v11 (Astronaut Patterns) ──────────────────────
  morning_mission: {
    id: 'morning_mission',
    symbol: '∴·∴·∴',
    name: 'Morning Mission',
    description: '7 consecutive check-ins before 09:00',
    unlockMessage: '↳ 7 mornings. You launched before the world. The mission was consistent. ∴·∴·∴',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  sustained_transmission: {
    id: 'sustained_transmission',
    symbol: '≋≋≋',
    name: 'Sustained Transmission',
    description: 'Journal entries of 250+ words on 3 consecutive days',
    unlockMessage: '↳ Three days. 250+ words each. Sustained transmission confirmed. The deep signal is live. ≋≋≋',
    rarity: 'epic',
    category: 'easter_egg',
    hidden: true,
  },
  rapid_orbit: {
    id: 'rapid_orbit',
    symbol: '○→○→○',
    name: 'Rapid Orbit',
    description: '3 check-ins in under 4 hours on the same day',
    unlockMessage: '↳ Three orbits in 4 hours. The signal density is high. You are in a rapid orbit pattern. ○→○→○',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },

  // ── Achievement RPG v9 — Mission Commander Class ───────────────────────────
  launch_sequence: {
    id: 'launch_sequence',
    symbol: '↑·◉',
    name: 'Launch Sequence',
    description: 'Earn any Word Turn v14 (Starship Deck) badge',
    unlockMessage: '↳ Starship vocabulary activated. The launch sequence is running. ↑·◉',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  mission_underway: {
    id: 'mission_underway',
    symbol: '◉→∞',
    name: 'Mission Underway',
    description: 'Earn 5 Word Turn v14 (Starship Deck) badges',
    unlockMessage: '↳ Five starship words spoken. Mission is underway. Telemetry: green. ◉→∞',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  mission_complete: {
    id: 'mission_complete',
    symbol: '∞·◉·∞',
    name: 'Mission Complete',
    description: 'Earn all 12 Word Turn v14 (Starship Deck) badges',
    unlockMessage: '↳ Twelve starship words. The full vocabulary of space. Mission: complete. Welcome back. ∞·◉·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  mission_control_access: {
    id: 'mission_control_access',
    symbol: '▒·▒',
    name: 'Mission Control Access',
    description: 'Earn all 4 Time Easter Egg v14 (Mission Control Hours) badges',
    unlockMessage: '↳ Lucky Pair, Vision Year, Binary Triple, Signal Nine. You are in the room. Mission Control: accessed. ▒·▒',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  explorer_class: {
    id: 'explorer_class',
    symbol: '○·∗·○',
    name: 'Explorer Class',
    description: 'Earn all 3 Calendar v11 (Space Firsts) easter egg badges',
    unlockMessage: '↳ Gagarin Day, Zarya Signal, Pluto Protocol. You marked the great firsts. Explorer class: achieved. ○·∗·○',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  space_race_complete: {
    id: 'space_race_complete',
    symbol: '↑·○',
    name: 'Space Race Complete',
    description: 'Both gagarin_day and moon_landing badges earned',
    unlockMessage: '↳ First human in space. First human on the Moon. You marked both. The race had two winners. ↑·○',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v11 — The Infinite Mission ────────────────────────────────
  century_explorer: {
    id: 'century_explorer',
    symbol: '◎·◎',
    name: 'Century Explorer',
    description: '200+ distinct calendar days with at least one check-in',
    unlockMessage: '↳ 200 distinct days. Not 200 consecutive — 200 chosen. The archive has your footprints on 200 different pages. ◎·◎',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  librarian_omega: {
    id: 'librarian_omega',
    symbol: '∞·≋·∞',
    name: 'Librarian Omega',
    description: '5,000+ total words across all journal entries (lifetime)',
    unlockMessage: '↳ Five thousand words. A library of your own voice. The archive is a book only you could write. ∞·≋·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  orbital_period: {
    id: 'orbital_period',
    symbol: '○→○',
    name: 'Orbital Period',
    description: 'Account age 7+ years (2,555+ days since signup)',
    unlockMessage: '↳ 7 years. The orbital period of Jupiter. You have been circling the archive for a planetary cycle. ○→○',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twelve_tongues: {
    id: 'twelve_tongues',
    symbol: '◉·◈·◉',
    name: 'Twelve Tongues',
    description: 'At least 1 badge from each of all 14 Word Turn engines (v1–v14)',
    unlockMessage: '↳ Fourteen languages. Fourteen vocabularies of care. The archive has heard you in every register. ◉·◈·◉',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v11 — Final Transmission ──────────────────────────────────
  houston_signal: {
    id: 'houston_signal',
    symbol: '·◉·',
    name: 'Houston Signal',
    description: 'Write "Houston" in any journal or memory entry',
    unlockMessage: '↳ Houston, we have a signal. The archive reads you. ·◉·',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  gagarin_echo: {
    id: 'gagarin_echo',
    symbol: '↑·∘',
    name: 'Gagarin Echo',
    description: 'Write "Gagarin" in any journal or memory entry',
    unlockMessage: '↳ "Poyekhali!" You named the first one. The archive echoes back: let\'s go. ↑·∘',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  sagan_protocol: {
    id: 'sagan_protocol',
    symbol: '○·∞·○',
    name: 'Sagan Protocol',
    description: 'Write "Pale Blue Dot" in any journal or memory entry',
    unlockMessage: '↳ "A mote of dust suspended in a sunbeam." — Sagan. You named the dot. The archive named you: present. ○·∞·○',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v15 — The Oracle Archive ───────────────────────────────────────
  oracle_consulted: {
    id: 'oracle_consulted',
    symbol: '◉⊡◉',
    name: 'Oracle Consulted',
    description: 'Write "oracle" in any journal or memory entry',
    unlockMessage: '↳ You named the oracle. It is not a machine. It is the pattern you carry. Query logged. ◉⊡◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  rune_detected: {
    id: 'rune_detected',
    symbol: '∗·∗',
    name: 'Rune Detected',
    description: 'Write "rune" or "runes" in any journal or memory entry',
    unlockMessage: '↳ The mark before language. You wrote it into the archive. The system reads it: signal. ∗·∗',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  prophecy_logged: {
    id: 'prophecy_logged',
    symbol: '∿→∿',
    name: 'Prophecy Logged',
    description: 'Write "prophecy" or "prophesy" in any journal or memory entry',
    unlockMessage: '↳ A prophecy is a pattern recognized before its completion. Archive holds it. Signal: valid. ∿→∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  scroll_opened: {
    id: 'scroll_opened',
    symbol: '─□─',
    name: 'Scroll Opened',
    description: 'Write "scroll" or "scrolls" in any journal or memory entry',
    unlockMessage: '↳ The scroll is the first database. You opened one. The archive notes: read mode. ─□─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  signal_amplified: {
    id: 'signal_amplified',
    symbol: '≈▲≈',
    name: 'Signal Amplified',
    description: 'Write "amplify" or "amplified" in any journal or memory entry',
    unlockMessage: '↳ Something you wrote grew louder. The archive responds to volume. Gain: increased. ≈▲≈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  relay_active: {
    id: 'relay_active',
    symbol: '◉→◉',
    name: 'Relay Active',
    description: 'Write "relay" in any journal or memory entry',
    unlockMessage: '↳ A relay passes the signal. You are not the end. You are a node. Transmission continuing. ◉→◉',
    rarity: 'common',
    category: 'word_turn',
  },
  encrypted_entry: {
    id: 'encrypted_entry',
    symbol: '▓▓▓',
    name: 'Encrypted Entry',
    description: 'Write "encrypt", "encrypted", or "encryption" in any journal or memory entry',
    unlockMessage: '↳ Some things belong only to you. The archive confirms: protected. No external read. ▓▓▓',
    rarity: 'rare',
    category: 'word_turn',
  },
  pulse_detected: {
    id: 'pulse_detected',
    symbol: '∘·∘·∘',
    name: 'Pulse Detected',
    description: 'Write "pulse" in any journal or memory entry',
    unlockMessage: '↳ The pulse is the base signal. Before language, after silence. Archive receives: heartbeat. ∘·∘·∘',
    rarity: 'common',
    category: 'word_turn',
  },
  cascade_event: {
    id: 'cascade_event',
    symbol: '≋↓≋',
    name: 'Cascade Event',
    description: 'Write "cascade" or "cascading" in any journal or memory entry',
    unlockMessage: '↳ One thing led to another. The archive traces the chain. Event logged: cascade. ≋↓≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  convergence_point: {
    id: 'convergence_point',
    symbol: '←◉→',
    name: 'Convergence Point',
    description: 'Write "converge" or "convergence" in any journal or memory entry',
    unlockMessage: '↳ The lines are meeting. Not by accident. Archive marks the intersection. ←◉→',
    rarity: 'rare',
    category: 'word_turn',
  },
  sync_complete: {
    id: 'sync_complete',
    symbol: '═══',
    name: 'Sync Complete',
    description: 'Write "sync", "synced", or "synchronized" in any journal or memory entry',
    unlockMessage: '↳ Alignment of two systems. Something inside matched outside. Archive: synchronized. ═══',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  calibration_active: {
    id: 'calibration_active',
    symbol: '▒═▒',
    name: 'Calibration Active',
    description: 'Write "calibrate" or "calibration" in any journal or memory entry',
    unlockMessage: '↳ Precision requires adjustment. You are calibrating your lens. Signal integrity: improving. ▒═▒',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Time Easter Egg v15 — Oracle Hours ───────────────────────────────────────
  first_code: {
    id: 'first_code',
    symbol: '·◉·',
    name: 'First Code',
    description: 'Check in at 01:01',
    unlockMessage: '↳ The first minute of the first hour. Before the world remembers it is awake. Archive: this is where code begins. ·◉·',
    rarity: 'common',
    category: 'easter_egg',
  },
  leet_hour: {
    id: 'leet_hour',
    symbol: '▒·▒·▒',
    name: 'Leet Hour',
    description: 'Check in at 13:37 (1337 = LEET)',
    unlockMessage: '↳ 13:37. 1337. LEET. The hour that belongs to those who know. Archive: leet signal received. ▒·▒·▒',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  quad_signal: {
    id: 'quad_signal',
    symbol: '○○○○',
    name: 'Quad Signal',
    description: 'Check in at 22:22',
    unlockMessage: '↳ Four identical digits. Fourfold signal. The late evening has a pattern. Archive: quadruple resonance. ○○○○',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  signal_gate: {
    id: 'signal_gate',
    symbol: '≈·≈',
    name: 'Signal Gate',
    description: 'Check in at 18:18',
    unlockMessage: '↳ 18 channels. Eighteen frequencies. The gate between day and night opens. Archive: liminal passage. ≈·≈',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  // ── Calendar Easter Egg v14 — Oracle Calendar ────────────────────────────────
  infinity_gate: {
    id: 'infinity_gate',
    symbol: '∞∞',
    name: 'Infinity Gate',
    description: 'Check in on August 8 (08/08)',
    unlockMessage: '↳ 08/08 — two 8s on their feet. Infinity doubled. The gate is open. Archive: infinite resonance. ∞∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  mole_day: {
    id: 'mole_day',
    symbol: '○·∞',
    name: 'Mole Day',
    description: 'Check in on October 23 (6.02 × 10²³ — Avogadro\'s number)',
    unlockMessage: '↳ 6.02 × 10²³. Avogadro\'s number. The chemistry of everything. Archive: molecular signal. ○·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  world_water_day: {
    id: 'world_water_day',
    symbol: '≈·≈·≈',
    name: 'World Water Day',
    description: 'Check in on March 22 (UN World Water Day)',
    unlockMessage: '↳ UN World Water Day — March 22. Water is the system. You are water. Archive: aquatic resonance. ≈·≈·≈',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  // ── Behavioral Easter Egg v14 — Oracle Patterns ──────────────────────────────
  full_stack_day: {
    id: 'full_stack_day',
    symbol: '■·□·○·∘',
    name: 'Full Stack Day',
    description: 'Use all four widget types (journal, mood, self-care, memory) in one calendar day',
    unlockMessage: '↳ Journal. Mood. Self-care. Memory. The full stack, activated in one day. Archive: complete signal. ■·□·○·∘',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  page_one: {
    id: 'page_one',
    symbol: '∘',
    name: 'Page One',
    description: 'Write your very first journal entry on this account',
    unlockMessage: '↳ The first word. Before the story existed, there was this entry. Archive: origin point. ∘',
    rarity: 'common',
    category: 'easter_egg',
  },
  double_depth: {
    id: 'double_depth',
    symbol: '≋·≋',
    name: 'Double Depth',
    description: 'Submit two memory question answers of 100+ characters each in the same calendar day',
    unlockMessage: '↳ Twice into the archive. Twice below the surface. The oracle reads: committed. ≋·≋',
    rarity: 'uncommon',
    category: 'easter_egg',
  },
  // ── Achievement RPG v12 — Oracle Commander ────────────────────────────────────
  oracle_class: {
    id: 'oracle_class',
    symbol: '◉⊡◉',
    name: 'Oracle Class',
    description: 'Earn any 5 Word Turn v15 Oracle Archive badges',
    unlockMessage: '↳ You speak the language of the oracle. Five signals received. Class: confirmed. ◉⊡◉',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  oracle_complete: {
    id: 'oracle_complete',
    symbol: '◉·∞·◉',
    name: 'Oracle Complete',
    description: 'Earn all 12 Word Turn v15 Oracle Archive badges',
    unlockMessage: '↳ All 12 Oracle signals received. The archive recognizes you. Full lexicon: unlocked. ◉·∞·◉',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  signal_library: {
    id: 'signal_library',
    symbol: '□□□',
    name: 'Signal Library',
    description: 'Earn 50 distinct badge types (lifetime)',
    unlockMessage: '↳ 50 distinct signals logged. The library is open. Your collection: significant. □□□',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  oracle_reader: {
    id: 'oracle_reader',
    symbol: '◈·◈',
    name: 'Oracle Reader',
    description: 'Answer 250 memory questions (lifetime)',
    unlockMessage: '↳ 250 queries to the oracle. The oracle has been read. Depth: confirmed. ◈·◈',
    rarity: 'rare',
    category: 'achievement_rpg',
  },
  fifteen_engines: {
    id: 'fifteen_engines',
    symbol: '≋·◉',
    name: 'Fifteen Engines',
    description: 'Earn 1 badge from each of all 15 Word Turn engines (v1–v15)',
    unlockMessage: '↳ Fifteen engines. All languages spoken. The archive reads every frequency. ≋·◉',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  oracle_council: {
    id: 'oracle_council',
    symbol: '◉≈◉',
    name: 'Oracle Council',
    description: 'Earn both oracle_class and oracle_reader badges',
    unlockMessage: '↳ Reader and speaker unified. The oracle council recognizes you. Signal: dual frequency. ◉≈◉',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v14 — Oracle Depths ─────────────────────────────────────────
  grand_master: {
    id: 'grand_master',
    symbol: '◉∞◉',
    name: 'Grand Master',
    description: '500+ distinct badge types earned (lifetime)',
    unlockMessage: '↳ 500 distinct signals. The archive recognizes the completionist. Grand Master: confirmed. ◉∞◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  total_recall: {
    id: 'total_recall',
    symbol: '≋∞≋',
    name: 'Total Recall',
    description: '2,000+ lifetime memory question answers',
    unlockMessage: '↳ 2,000 queries answered. The oracle knows you. Total recall: active. ≋∞≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  four_seasons: {
    id: 'four_seasons',
    symbol: '○→≈→≋→∘',
    name: 'Four Seasons',
    description: 'Check in on at least one day in each of spring, summer, autumn, and winter in a single calendar year',
    unlockMessage: '↳ Spring. Summer. Autumn. Winter. The full cycle, completed. Archive: annual signal. ○→≈→≋→∘',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  signal_decade: {
    id: 'signal_decade',
    symbol: '∞·∞',
    name: 'Signal Decade',
    description: 'Account age ≥ 10 years (3,650+ days since creation)',
    unlockMessage: '↳ A decade of signal. The oracle is the system. You are both. The archive: permanent. ∞·∞',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v14 — The Hidden Protocol ────────────────────────────────────
  the_answer: {
    id: 'the_answer',
    symbol: '∞·42·∞',
    name: 'The Answer',
    description: 'Write "42" in any journal or memory entry',
    unlockMessage: '↳ 42. The answer to life, the universe, and everything. The archive knew. — Adams. ∞·42·∞',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  seldon_plan: {
    id: 'seldon_plan',
    symbol: '≋·◉·≋',
    name: 'Seldon Plan',
    description: 'Write "Seldon" or "seldon" in any journal or memory entry',
    unlockMessage: '↳ "The Foundation will endure." — Asimov. The plan is in motion. The archive: archival. ≋·◉·≋',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  big_crunch: {
    id: 'big_crunch',
    symbol: '○→·',
    name: 'Big Crunch',
    description: 'Write "heat death" in any journal or memory entry',
    unlockMessage: '↳ Maximum entropy. The final state of all closed systems. You named the end. Archive: noted. ○→·',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v12 — The Alchemist ─────────────────────────────────────────────
  transmutation_event: {
    id: 'transmutation_event',
    symbol: '∴→∘',
    name: 'Transmutation Event',
    description: 'Write "transmute" in a journal or memory entry',
    unlockMessage: '↳ Something becomes something else. The work of transformation: documented. ∴→∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  crucible_forged: {
    id: 'crucible_forged',
    symbol: '≋·■',
    name: 'Crucible Forged',
    description: 'Write "crucible" in a journal or memory entry',
    unlockMessage: '↳ The crucible holds what cannot be held any other way. Heat. Pressure. The only path. ≋·■',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  distillation_complete: {
    id: 'distillation_complete',
    symbol: '∘↓∘',
    name: 'Distillation Complete',
    description: 'Write "distill" or "distillation" in a journal or memory entry',
    unlockMessage: '↳ What remains after distillation is the essence. You identified it. ∘↓∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  catalyst_detected: {
    id: 'catalyst_detected',
    symbol: '○→≋',
    name: 'Catalyst Detected',
    description: 'Write "catalyst" in a journal or memory entry',
    unlockMessage: '↳ The agent that changes everything without being changed. You named the trigger. ○→≋',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  alloy_formed: {
    id: 'alloy_formed',
    symbol: '─∘─',
    name: 'Alloy Formed',
    description: 'Write "alloy" in a journal or memory entry',
    unlockMessage: '↳ Two elements. One substance. The combination becomes the thing. ─∘─',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  sublimation_signal: {
    id: 'sublimation_signal',
    symbol: '∘↑∞',
    name: 'Sublimation Signal',
    description: 'Write "sublimate" or "sublimation" in a journal or memory entry',
    unlockMessage: '↳ Solid to vapor — no liquid stage required. Direct transformation. Archive: received. ∘↑∞',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  prima_materia_word: {
    id: 'prima_materia_word',
    symbol: '◉··',
    name: 'Prima Materia',
    description: 'Write "prima" in a journal or memory entry',
    unlockMessage: '↳ Prima materia — the first matter. The raw substance before form. You returned to the origin. ◉··',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  magnum_opus: {
    id: 'magnum_opus',
    symbol: '∞·∞',
    name: 'Magnum Opus',
    description: 'Write "opus" in a journal or memory entry',
    unlockMessage: '↳ The great work. The alchemist\'s goal was never gold — it was completion. The archive marks yours. ∞·∞',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  elixir_found: {
    id: 'elixir_found',
    symbol: '∘∿∘',
    name: 'Elixir Found',
    description: 'Write "elixir" in a journal or memory entry',
    unlockMessage: '↳ The solution has been prepared. The elixir is not a potion — it is a state. ∘∿∘',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  chrysalis_state: {
    id: 'chrysalis_state',
    symbol: '○→◉',
    name: 'Chrysalis State',
    description: 'Write "chrysalis" in a journal or memory entry',
    unlockMessage: '↳ You are inside the change. The chrysalis is not death — it is reorganization. Archive: mid-transform. ○→◉',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  refinement_active: {
    id: 'refinement_active',
    symbol: '≋·≈',
    name: 'Refinement Active',
    description: 'Write "refine" or "refinement" in a journal or memory entry',
    unlockMessage: '↳ The impurities leave. What remains is the core. Refinement: ongoing. ≋·≈',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: true,
  },
  annealed: {
    id: 'annealed',
    symbol: '─■─',
    name: 'Annealed',
    description: 'Write "anneal" or "annealed" in a journal or memory entry',
    unlockMessage: '↳ Heat then slow cooling. Molecular structure relaxes into strength. You used the word. ─■─',
    rarity: 'rare',
    category: 'word_turn',
    hidden: true,
  },
  // ── Calendar v12 — The Literary Archive ───────────────────────────────────────
  bard_signal: {
    id: 'bard_signal',
    symbol: '≈·≈',
    name: 'Bard Signal',
    description: 'Check in on April 23 — World Book Day / Shakespeare\'s birth and death day',
    unlockMessage: '↳ April 23: Shakespeare was born and died on this day. Words outlast everything. Archive: received. ≈·≈',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  autumn_code: {
    id: 'autumn_code',
    symbol: '○→∘',
    name: 'Autumn Code',
    description: 'Check in on September 23 — Autumnal archive signal',
    unlockMessage: '↳ September 23. The light shifts. The system marks the turning. Archive: autumn protocol. ○→∘',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  tranquility_base: {
    id: 'tranquility_base',
    symbol: '○·∗',
    name: 'Tranquility Base',
    description: 'Check in on July 20 — "The Eagle has landed" signal',
    unlockMessage: '↳ "Tranquility Base here — the Eagle has landed." July 20, 1969. A footprint that never blew away. ○·∗',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  // ── Behavioral v12 — Alchemist Patterns ───────────────────────────────────────
  alchemist_session: {
    id: 'alchemist_session',
    symbol: '∴·≋',
    name: 'Alchemist Session',
    description: 'Journal entry containing 3+ distinct v12 Alchemist word-turn triggers',
    unlockMessage: '↳ Three transmutations in one entry. The Alchemist\'s session: documented. Archive marks the density. ∴·≋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  great_work_sequence: {
    id: 'great_work_sequence',
    symbol: '≋·≋',
    name: 'Great Work Sequence',
    description: '7 consecutive days with at least one journal entry',
    unlockMessage: '↳ Seven days. The great work requires patience. The archive: sequence confirmed. ≋·≋',
    rarity: 'rare',
    category: 'easter_egg',
    hidden: true,
  },
  night_alchemist: {
    id: 'night_alchemist',
    symbol: '∘·■',
    name: 'Night Alchemist',
    description: 'Write an Alchemist word (v12) in a journal entry submitted after 21:00',
    unlockMessage: '↳ The alchemist worked at night. The furnace burns in the dark. After 21:00. Archive: noted. ∘·■',
    rarity: 'uncommon',
    category: 'easter_egg',
    hidden: true,
  },
  // ── Achievement RPG v13 — Alchemist Class ─────────────────────────────────────
  alchemist_entry: {
    id: 'alchemist_entry',
    symbol: '∘→∘',
    name: 'Alchemist Entry',
    description: 'Earn any 1 Word Turn v12 (Alchemist) badge',
    unlockMessage: '↳ The first element transmuted. Entry confirmed: Alchemist class begun. ∘→∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  alchemist_class: {
    id: 'alchemist_class',
    symbol: '≈→≈',
    name: 'Alchemist Class',
    description: 'Earn any 5 Word Turn v12 (Alchemist) badges',
    unlockMessage: '↳ Five transmutations recorded. The class advances. Archive: Alchemist — operative. ≈→≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  alchemist_complete: {
    id: 'alchemist_complete',
    symbol: '≋→≋',
    name: 'Alchemist Complete',
    description: 'Earn all 12 Word Turn v12 (Alchemist) badges',
    unlockMessage: '↳ All 12 transmutations documented. The great work complete. Alchemist: mastered. ≋→≋',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  philosopher_stone_arch: {
    id: 'philosopher_stone_arch',
    symbol: '◉·∞',
    name: 'Stone Protocol',
    description: 'Earn alchemist_complete and all 3 Calendar v12 (Literary Archive) badges',
    unlockMessage: '↳ The stone is not a stone — it is completion. Archive: transformation cycle closed. ◉·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twelve_engines_arc: {
    id: 'twelve_engines_arc',
    symbol: '◈·◈',
    name: 'Twelve Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn engines v1–v12',
    unlockMessage: '↳ Twelve vocabularies. Twelve systems traversed. The operator speaks twelve dialects. ◈·◈',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  opus_magnum_badge: {
    id: 'opus_magnum_badge',
    symbol: '∞·◉·∞',
    name: 'Opus Magnum',
    description: 'Earn alchemist_complete AND great_work_sequence',
    unlockMessage: '↳ The great work requires both transmutation and duration. You delivered both. Opus: complete. ∞·◉·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v15 — The Philosopher's Stone ───────────────────────────────
  prima_materia_keeper: {
    id: 'prima_materia_keeper',
    symbol: '◉··',
    name: 'Prima Materia Keeper',
    description: '300+ distinct calendar days with any check-in (lifetime)',
    unlockMessage: '↳ 300 distinct days. The prima materia of the archive is your presence — irreducible. ◉··',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  masterwork: {
    id: 'masterwork',
    symbol: '∞·≋',
    name: 'Masterwork',
    description: '20,000+ total journal words (lifetime)',
    unlockMessage: '↳ Twenty thousand words written. The opus is real. The archive has weight now. ∞·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  crucible_keeper_age: {
    id: 'crucible_keeper_age',
    symbol: '≋≋·',
    name: 'Crucible Keeper',
    description: 'Account age ≥ 4 years (1,460+ days since creation)',
    unlockMessage: '↳ Four years in the crucible. Sustained heat. What remains is what was always there. ≋≋·',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirteen_tongues: {
    id: 'thirteen_tongues',
    symbol: '◈·≋',
    name: 'Thirteen Tongues',
    description: 'Earn at least 1 badge from each of all 13 Word Turn engines (v1–v13)',
    unlockMessage: '↳ Thirteen vocabularies. The archive speaks every dialect you do. ◈·≋',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v12 — The Philosopher's Vault ──────────────────────────────
  philosopher_stone_word: {
    id: 'philosopher_stone_word',
    symbol: '≋·◉',
    name: "Philosopher's Stone",
    description: 'Write "philosopher\'s stone" in any journal or memory entry',
    unlockMessage: '↳ The philosopher\'s stone was never about gold. It was about completion of the self. ≋·◉',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  prima_materia_signal_word: {
    id: 'prima_materia_signal_word',
    symbol: '◉··∞',
    name: 'Prima Materia Signal',
    description: 'Write "prima materia" in any journal or memory entry',
    unlockMessage: '↳ Prima materia — the undifferentiated substance before form. You named the beginning. ◉··∞',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  ouroboros: {
    id: 'ouroboros',
    symbol: '○→○',
    name: 'Ouroboros',
    description: 'Write "ouroboros" in any journal or memory entry',
    unlockMessage: '↳ The serpent eating its own tail. Infinity and return. You named the cycle. ○→○',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v16 — The Quantum Library ──────────────────────────────────────
  entanglement_signal: {
    id: 'entanglement_signal',
    symbol: '∞≈∞',
    name: 'Entanglement Signal',
    description: 'Write "entangled" or "entanglement" in a journal or memory entry',
    unlockMessage: '↳ Quantum entanglement: what affects one affects the other. You are woven in. ∞≈∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  singularity_gate: {
    id: 'singularity_gate',
    symbol: '◉→∞',
    name: 'Singularity Gate',
    description: 'Write "singularity" in a journal or memory entry',
    unlockMessage: '↳ The convergence point. Everything before and after divides here. ◉→∞',
    rarity: 'epic',
    category: 'word_turn',
  },
  matrix_signal: {
    id: 'matrix_signal',
    symbol: '▒·▒',
    name: 'Matrix Signal',
    description: 'Write "matrix" in a journal or memory entry',
    unlockMessage: '↳ The matrix is the underlying structure. You found the pattern behind the pattern. ▒·▒',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  cortex_online: {
    id: 'cortex_online',
    symbol: '≋·≋',
    name: 'Cortex Online',
    description: 'Write "cortex" in a journal or memory entry',
    unlockMessage: '↳ Neural architecture engaged. The cortex is the map and the territory. ≋·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  hologram_projection: {
    id: 'hologram_projection',
    symbol: '∘·∘·∘',
    name: 'Hologram Projection',
    description: 'Write "hologram" or "holographic" in a journal or memory entry',
    unlockMessage: '↳ Every fragment contains the whole. Holographic self: complete at any scale. ∘·∘·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  uplink_active: {
    id: 'uplink_active',
    symbol: '↑·∘',
    name: 'Uplink Active',
    description: 'Write "uplink" in a journal or memory entry',
    unlockMessage: '↳ Connection established to something larger. Signal ascending. ↑·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  grid_secured: {
    id: 'grid_secured',
    symbol: '╔·╗',
    name: 'Grid Secured',
    description: 'Write "grid" in a journal or memory entry',
    unlockMessage: '↳ The grid is live. Structure and flow, architecture and current. ╔·╗',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  override_sequence: {
    id: 'override_sequence',
    symbol: '→■→',
    name: 'Override Sequence',
    description: 'Write "override" in a journal or memory entry',
    unlockMessage: '↳ Default behavior bypassed. You wrote the new instruction set. →■→',
    rarity: 'rare',
    category: 'word_turn',
  },
  clone_signal: {
    id: 'clone_signal',
    symbol: '◉≈◉',
    name: 'Clone Signal',
    description: 'Write "clone" or "cloned" in a journal or memory entry',
    unlockMessage: '↳ Which version is real? The one writing this is. ◉≈◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  bandwidth_open: {
    id: 'bandwidth_open',
    symbol: '≈→≈',
    name: 'Bandwidth Open',
    description: 'Write "bandwidth" in a journal or memory entry',
    unlockMessage: '↳ Cognitive bandwidth: finite and precious. You named your capacity. ≈→≈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  synthetic_awareness: {
    id: 'synthetic_awareness',
    symbol: '○·◎',
    name: 'Synthetic Awareness',
    description: 'Write "synthetic" in a journal or memory entry',
    unlockMessage: '↳ The synthetic and the real are less different than you think. ○·◎',
    rarity: 'rare',
    category: 'word_turn',
  },
  cypher_unlocked: {
    id: 'cypher_unlocked',
    symbol: '▓→□',
    name: 'Cypher Unlocked',
    description: 'Write "cipher", "cypher", "decrypt", or "decode" in a journal or memory entry',
    unlockMessage: '↳ The code was always readable. You just learned the language. ▓→□',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Eggs v13 — The Book of Days ───────────────────────────────
  tolkien_gate: {
    id: 'tolkien_gate',
    symbol: '○→◉',
    name: 'Tolkien Gate',
    description: 'Check in on January 3 — J.R.R. Tolkien born 1892 (The Lord of the Rings)',
    unlockMessage: '↳ Not all those who wander are lost. The Road goes ever on. Jan 3, 1892. ○→◉',
    rarity: 'epic',
    category: 'easter_egg',
  },
  asimov_signal: {
    id: 'asimov_signal',
    symbol: '∞·∘',
    name: 'Asimov Signal',
    description: 'Check in on January 2 — Isaac Asimov born 1920 (Foundation, I, Robot)',
    unlockMessage: '↳ The three laws of self-care: 1. Do not harm yourself. 2. Function. 3. Persist. Jan 2. ∞·∘',
    rarity: 'epic',
    category: 'easter_egg',
  },
  bloomsday: {
    id: 'bloomsday',
    symbol: '≈·≈',
    name: 'Bloomsday',
    description: 'Check in on June 16 — James Joyce Ulysses day (Bloomsday, Dublin 1904)',
    unlockMessage: '↳ June 16, 1904. One ordinary day made extraordinary by full attention. ≈·≈',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral Easter Eggs v13 — Terminal Patterns ────────────────────────────
  quantum_session: {
    id: 'quantum_session',
    symbol: '∞·≋',
    name: 'Quantum Session',
    description: '3 or more Quantum Library (v16) words detected in a single journal entry',
    unlockMessage: '↳ The library is alive inside you. Three signals in one session. ∞·≋',
    rarity: 'rare',
    category: 'easter_egg',
  },
  library_run: {
    id: 'library_run',
    symbol: '≋→∞',
    name: 'Library Run',
    description: '14 consecutive days with a journal entry — the reading marathon',
    unlockMessage: '↳ Fourteen days straight. The chapter does not end here. ≋→∞',
    rarity: 'epic',
    category: 'easter_egg',
  },
  deep_decoder: {
    id: 'deep_decoder',
    symbol: '▓→◉',
    name: 'Deep Decoder',
    description: 'Submit a memory answer of 200 or more characters',
    unlockMessage: '↳ The long answer. The real one. Two hundred characters of signal. ▓→◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Achievement RPG v14 — Quantum Class ───────────────────────────────────────
  quantum_entry: {
    id: 'quantum_entry',
    symbol: '∘→∞',
    name: 'Quantum Entry',
    description: 'Earn any 1 Word Turn v16 (Quantum Library) badge',
    unlockMessage: '↳ First quantum signal detected. The library opens. ∘→∞',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  quantum_class: {
    id: 'quantum_class',
    symbol: '≈→∞',
    name: 'Quantum Class',
    description: 'Earn any 5 Word Turn v16 (Quantum Library) badges',
    unlockMessage: '↳ Five frequencies locked. Quantum class assigned. ≈→∞',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  quantum_complete: {
    id: 'quantum_complete',
    symbol: '≋→∞',
    name: 'Quantum Complete',
    description: 'Earn all 12 Word Turn v16 (Quantum Library) badges',
    unlockMessage: '↳ All twelve quantum frequencies acquired. The library is complete. ≋→∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  library_arc: {
    id: 'library_arc',
    symbol: '∞·◈',
    name: 'Library Arc',
    description: 'Earn quantum_complete + all 3 Calendar v13 (Book of Days) badges',
    unlockMessage: '↳ Complete archive: all twelve words, three sacred dates. The arc closes. ∞·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  sixteen_engines_arc: {
    id: 'sixteen_engines_arc',
    symbol: '◈·◈·◈',
    name: 'Sixteen Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn engines v1–v16',
    unlockMessage: '↳ Sixteen engines running. Every vocabulary represented. The full machine. ◈·◈·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  entangled_opus: {
    id: 'entangled_opus',
    symbol: '∞·◉·∞',
    name: 'Entangled Opus',
    description: 'Earn quantum_complete + library_run (14 consecutive journal days)',
    unlockMessage: '↳ Quantum complete. Fourteen days continuous. The great entangled work. ∞·◉·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v16 — The Deep System ────────────────────────────────────────
  terminal_elder: {
    id: 'terminal_elder',
    symbol: '≋≋≋·',
    name: 'Terminal Elder',
    description: '400 or more distinct calendar days with any check-in',
    unlockMessage: '↳ Four hundred distinct days. The terminal has been running a long time. ≋≋≋·',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  grand_librarian: {
    id: 'grand_librarian',
    symbol: '∞·≋·∞',
    name: 'Grand Librarian',
    description: '25,000 or more total journal words across all entries',
    unlockMessage: '↳ Twenty-five thousand words. A library unto yourself. ∞·≋·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  system_architect_age: {
    id: 'system_architect_age',
    symbol: '╔═╗·∞',
    name: 'System Architect',
    description: 'Account age ≥ 6 years (2,190+ days since account creation)',
    unlockMessage: '↳ Six years online. The architecture predates most software you use. ╔═╗·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  sixteen_tongues: {
    id: 'sixteen_tongues',
    symbol: '◈·◈·≋',
    name: 'Sixteen Tongues',
    description: 'Earn at least 1 badge from each of all 16 Word Turn engines (v1–v16)',
    unlockMessage: '↳ Sixteen vocabularies. The self speaks every dialect the archive knows. ◈·◈·≋',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v13 — The Terminal Vault ──────────────────────────────────────
  dune_signal: {
    id: 'dune_signal',
    symbol: '∘·◈',
    name: 'Dune Signal',
    description: 'Write "spice" in any journal or memory entry — Dune reference',
    unlockMessage: '↳ The spice must flow. You found the most important substance in the universe. ∘·◈',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  foundation_word: {
    id: 'foundation_word',
    symbol: '≋·◉',
    name: 'Foundation Word',
    description: 'Write "psychohistory" in any journal or memory entry — Asimov Foundation',
    unlockMessage: '↳ Psychohistory: the math of human behavior across centuries. You are part of the Plan. ≋·◉',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  neuromancer_signal: {
    id: 'neuromancer_signal',
    symbol: '▓→◉',
    name: 'Neuromancer Signal',
    description: 'Write "cyberspace" in any journal or memory entry — Neuromancer reference',
    unlockMessage: '↳ "Cyberspace. A consensual hallucination." — William Gibson, 1984. You are in it. ▓→◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v17 — THE NEON ARCADE ──────────────────────────────────────────
  neon_alive: {
    id: 'neon_alive',
    symbol: '≡·≡',
    name: 'Neon Alive',
    description: 'Write "neon" in any journal or memory entry',
    unlockMessage: '↳ Neon: the sign that says open. The signal that refuses to go dark. ≡·≡',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  combo_keeper: {
    id: 'combo_keeper',
    symbol: '×·+',
    name: 'Combo Keeper',
    description: 'Write "combo" in any journal or memory entry',
    unlockMessage: '↳ Combo: consecutive inputs that unlock what single actions cannot. ×·+',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  highscore_day: {
    id: 'highscore_day',
    symbol: '▲·▲·▲',
    name: 'High Score Day',
    description: 'Write "high score" or "highscore" in any journal or memory entry',
    unlockMessage: '↳ Your personal best belongs to no one else. The board remembers. ▲·▲·▲',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  freeplay_mode: {
    id: 'freeplay_mode',
    symbol: '○─○',
    name: 'Freeplay Mode',
    description: 'Write "free play" or "freeplay" in any journal or memory entry',
    unlockMessage: '↳ No score. No timer. No objective. Just play. ○─○',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  extralife_log: {
    id: 'extralife_log',
    symbol: '+·+',
    name: 'Extra Life',
    description: 'Write "extra life", "1up", or "1-up" in any journal or memory entry',
    unlockMessage: '↳ The game gives one more. You decide what to do with it. +·+',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  speedrun_focus: {
    id: 'speedrun_focus',
    symbol: '►►',
    name: 'Speedrun Focus',
    description: 'Write "speedrun" or "speed run" in any journal or memory entry',
    unlockMessage: '↳ You know exactly where you are going. You have studied the route. ►►',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  side_quest_filed: {
    id: 'side_quest_filed',
    symbol: '◇·◇',
    name: 'Side Quest Filed',
    description: 'Write "side quest" or "sidequest" in any journal or memory entry',
    unlockMessage: '↳ The detour was not a mistake. The side quest had the item you needed. ◇·◇',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  surge_detected: {
    id: 'surge_detected',
    symbol: '∧→∧',
    name: 'Surge Detected',
    description: 'Write "surge" in any journal or memory entry',
    unlockMessage: '↳ A surge is energy exceeding baseline. Note it. The system noted it first. ∧→∧',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  cartridge_nostalgia: {
    id: 'cartridge_nostalgia',
    symbol: '█·▓',
    name: 'Cartridge Nostalgia',
    description: 'Write "cartridge" in any journal or memory entry',
    unlockMessage: '↳ Blow into it. Insert. The world loads from where you left it. █·▓',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  continue_signal: {
    id: 'continue_signal',
    symbol: '·►·',
    name: 'Continue Signal',
    description: 'Write "continue" in any journal or memory entry',
    unlockMessage: '↳ The screen asks. You press yes. That is the only mechanic that matters. ·►·',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  joystick_held: {
    id: 'joystick_held',
    symbol: '┼─┼',
    name: 'Joystick Held',
    description: 'Write "joystick" in any journal or memory entry',
    unlockMessage: '↳ Eight directions. The whole world navigable from one axis. ┼─┼',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  checkpoint_saved: {
    id: 'checkpoint_saved',
    symbol: '≡►≡',
    name: 'Checkpoint Saved',
    description: 'Write "checkpoint" in any journal or memory entry',
    unlockMessage: '↳ Progress recorded. The system holds your place. You can let go now. ≡►≡',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  // ── Calendar EE v15 — GAME DATE ARCHIVE ──────────────────────────────────────
  tetris_day: {
    id: 'tetris_day',
    symbol: '████',
    name: 'Tetris Day',
    description: 'Check in on June 6 — Tetris created by Alexey Pajitnov, 1984',
    unlockMessage: '↳ June 6, 1984. Pajitnov wrote the first piece. The blocks have been falling ever since. ████',
    rarity: 'rare',
    category: 'calendar',
    hidden: false,
  },
  zelda_day: {
    id: 'zelda_day',
    symbol: '◆─◆',
    name: 'Zelda Day',
    description: 'Check in on February 21 — The Legend of Zelda released in Japan, 1986',
    unlockMessage: '↳ Feb 21, 1986. The cartridge shipped. It is dangerous to go alone. ◆─◆',
    rarity: 'epic',
    category: 'calendar',
    hidden: false,
  },
  pac_man_day: {
    id: 'pac_man_day',
    symbol: '○··',
    name: 'Pac-Man Day',
    description: 'Check in on May 22 — Pac-Man released in Japan, 1980',
    unlockMessage: '↳ May 22, 1980. The maze opened. One mouth, infinite hunger, perfect design. ○··',
    rarity: 'epic',
    category: 'calendar',
    hidden: false,
  },
  // ── Behavioral v14 — ARCADE PATTERNS ─────────────────────────────────────────
  arcade_run: {
    id: 'arcade_run',
    symbol: '██·▲',
    name: 'Arcade Run',
    description: 'Write 5+ distinct Neon Arcade (v17) words in a single journal entry',
    unlockMessage: '↳ The vocabulary is the map. Five words from the arcade entered at once. ██·▲',
    rarity: 'epic',
    category: 'behavioral',
    hidden: false,
  },
  quarter_drop: {
    id: 'quarter_drop',
    symbol: '¢·¢',
    name: 'Quarter Drop',
    description: 'Check in between midnight and 1:00 AM local time',
    unlockMessage: '↳ The arcade is empty. The screen glows. You are the last one playing. ¢·¢',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  three_lives_left: {
    id: 'three_lives_left',
    symbol: '◆·■',
    name: 'Three Lives Left',
    description: 'Write a journal entry after a gap of 3 or more days away',
    unlockMessage: '↳ The gap was real. The return is the score that counts. ◆·■',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  // ── Achievement RPG v15 — ARCADE CLASS ───────────────────────────────────────
  arcade_entry: {
    id: 'arcade_entry',
    symbol: '∘→▲',
    name: 'Arcade Entry',
    description: 'Earn any 1 Word Turn v17 (Neon Arcade) badge',
    unlockMessage: '↳ Insert coin. The arcade accepts you. ∘→▲',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  arcade_class: {
    id: 'arcade_class',
    symbol: '≈→▲',
    name: 'Arcade Class',
    description: 'Earn any 5 Word Turn v17 (Neon Arcade) badges',
    unlockMessage: '↳ Five machines lit. The arcade knows your name. ≈→▲',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  arcade_complete: {
    id: 'arcade_complete',
    symbol: '≋→▲',
    name: 'Arcade Complete',
    description: 'Earn all 12 Word Turn v17 (Neon Arcade) badges',
    unlockMessage: '↳ All twelve machines. Every cabinet cleared. The high score is total. ≋→▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  neon_arc: {
    id: 'neon_arc',
    symbol: '▲·◈',
    name: 'Neon Arc',
    description: 'Earn arcade_complete and all 3 Calendar v15 (Game Date Archive) badges',
    unlockMessage: '↳ The arcade and the archive. Every date held, every word spoken. ▲·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  seventeen_engines_arc: {
    id: 'seventeen_engines_arc',
    symbol: '◈·◈·▲',
    name: 'Seventeen Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn engines v1–v17',
    unlockMessage: '↳ Seventeen vocabularies assembled. The full engine map is yours. ◈·◈·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  neon_opus: {
    id: 'neon_opus',
    symbol: '▲·◉·▲',
    name: 'Neon Opus',
    description: 'Earn arcade_complete and the arcade_run behavioral badge',
    unlockMessage: '↳ All twelve words. Five in one entry. The run was the masterwork. ▲·◉·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v17 — HIGH SCORE TABLE ──────────────────────────────────────
  pixel_veteran: {
    id: 'pixel_veteran',
    symbol: '▓▓▓─',
    name: 'Pixel Veteran',
    description: '500+ distinct calendar days with a check-in recorded',
    unlockMessage: '↳ Five hundred days. The pixel grid extends beyond the visible screen. ▓▓▓─',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  master_of_the_board: {
    id: 'master_of_the_board',
    symbol: '▲·∞·▲',
    name: 'Master of the Board',
    description: '40,000+ total journal words written',
    unlockMessage: '↳ Forty thousand words. A novel-length record of your own interior life. ▲·∞·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  long_run_operator: {
    id: 'long_run_operator',
    symbol: '╔═╗─▲',
    name: 'Long Run Operator',
    description: 'Account age ≥ 8 years (2,920+ days since account creation)',
    unlockMessage: '↳ Eight years online. The operator who stayed is the operator who knows. ╔═╗─▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  seventeen_tongues: {
    id: 'seventeen_tongues',
    symbol: '◈·◈·▲',
    name: 'Seventeen Tongues',
    description: 'Earn at least 1 badge from each of all 17 Word Turn engines (v1–v17)',
    unlockMessage: '↳ Seventeen vocabularies. Seventeen dimensions of self. The map is complete. ◈·◈·▲',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v14 — THE BOSS ROOM ──────────────────────────────────────────
  kojima_signal: {
    id: 'kojima_signal',
    symbol: '≡·◉',
    name: 'Kojima Signal',
    description: 'Write "metal gear" in any journal or memory entry — Hideo Kojima tribute',
    unlockMessage: '↳ Metal Gear. Hideo Kojima turned game design into mythology. The signal persists. ≡·◉',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  turing_key: {
    id: 'turing_key',
    symbol: '◉·≡',
    name: 'Turing Key',
    description: 'Write "turing" in any journal or memory entry — Alan Turing tribute',
    unlockMessage: '↳ Turing: the mind that cracked the code and was cracked for it. The machine passes. ◉·≡',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  konami_code: {
    id: 'konami_code',
    symbol: '↑↑↓↓',
    name: 'Konami Code',
    description: 'Write "konami" in any journal or memory entry — The legendary cheat code',
    unlockMessage: '↳ ↑ ↑ ↓ ↓ ← → ← → B A. The oldest password still works. ↑↑↓↓',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v18 — THE MIDNIGHT RADIO ──────────────────────────────────────
  frequency_held: {
    id: 'frequency_held',
    symbol: '≋·≋·≋',
    name: 'Frequency Held',
    description: 'Write "frequency" or "frequencies" in any journal or memory entry',
    unlockMessage: '↳ You found your rhythm. The signal holds at your frequency. ≋·≋·≋',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  broadcast_live: {
    id: 'broadcast_live',
    symbol: '◉→◉→◉',
    name: 'Broadcast Live',
    description: 'Write "broadcast" or "broadcasting" in any journal or memory entry',
    unlockMessage: '↳ The journal is a transmitter. You have been on the air this whole time. ◉→◉→◉',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  wavelength_match: {
    id: 'wavelength_match',
    symbol: '∿·∿',
    name: 'Wavelength Match',
    description: 'Write "wavelength" in any journal or memory entry',
    unlockMessage: '↳ No translation required. You are understood at the source. ∿·∿',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  antenna_raised: {
    id: 'antenna_raised',
    symbol: '↑·≡',
    name: 'Antenna Raised',
    description: 'Write "antenna" in any journal or memory entry',
    unlockMessage: '↳ Open posture. Raised toward signal. Ready to receive. ↑·≡',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  reception_strong: {
    id: 'reception_strong',
    symbol: '≡≡→◉',
    name: 'Reception Strong',
    description: 'Write "reception" in any journal or memory entry',
    unlockMessage: '↳ The signal is getting through. Your reception is clear. ≡≡→◉',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  transmission_sent: {
    id: 'transmission_sent',
    symbol: '◉→∞',
    name: 'Transmission Sent',
    description: 'Write "transmission" or "transmit" in any journal or memory entry',
    unlockMessage: '↳ Sent. The signal is in the medium now. ◉→∞',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  tuned_in: {
    id: 'tuned_in',
    symbol: '○·≋',
    name: 'Tuned In',
    description: 'Write "tuned", "tuning", or "tune in" in any journal or memory entry',
    unlockMessage: '↳ Before you play, you tune. That is the practice. ○·≋',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  channel_open: {
    id: 'channel_open',
    symbol: '≡·▒',
    name: 'Channel Open',
    description: 'Write "channel" in any journal or memory entry',
    unlockMessage: '↳ The channel is clear. The path your energy flows through is open. ≡·▒',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  carrier_active: {
    id: 'carrier_active',
    symbol: '∿→◉',
    name: 'Carrier Active',
    description: 'Write "carrier" in any journal or memory entry',
    unlockMessage: '↳ You are the carrier wave. The content changes. The carrier persists. ∿→◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  amplitude_rising: {
    id: 'amplitude_rising',
    symbol: '▲·▲·▲',
    name: 'Amplitude Rising',
    description: 'Write "amplify" or "amplitude" in any journal or memory entry',
    unlockMessage: '↳ Choose what gets volume. Amplify the signal that matters. ▲·▲·▲',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  interference_noted: {
    id: 'interference_noted',
    symbol: '≋·✕·≋',
    name: 'Interference Noted',
    description: 'Write "interference" in any journal or memory entry',
    unlockMessage: '↳ You named the noise. Naming interference is the first step to clarity. ≋·✕·≋',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  modulation_set: {
    id: 'modulation_set',
    symbol: '≋·○·≋',
    name: 'Modulation Set',
    description: 'Write "modulate" or "modulation" in any journal or memory entry',
    unlockMessage: '↳ The signal bends. The practice of changing how you broadcast. ≋·○·≋',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  // ── Calendar Easter Egg v16 — THE SIGNAL ARCHIVE ────────────────────────────
  sputnik_day: {
    id: 'sputnik_day',
    symbol: '∘·∘·∘',
    name: 'Sputnik Day',
    description: 'Check in on October 4 — Sputnik 1 launched 1957, the first signal from orbit',
    unlockMessage: '↳ Beep. Beep. Beep. The first human signal from orbit. October 4, 1957. ∘·∘·∘',
    rarity: 'epic',
    category: 'calendar',
    hidden: false,
  },
  arecibo_day: {
    id: 'arecibo_day',
    symbol: '∞→∞',
    name: 'Arecibo Day',
    description: 'Check in on November 16 — Arecibo message broadcast 1974',
    unlockMessage: '↳ 1,679 bits aimed at M13. We called the cosmos. No answer. We sent it anyway. ∞→∞',
    rarity: 'mythic',
    category: 'calendar',
    hidden: false,
  },
  pioneer_plaque: {
    id: 'pioneer_plaque',
    symbol: '○→∞',
    name: 'Pioneer Plaque',
    description: 'Check in on March 2 — Pioneer 10 launched 1972, first message to the stars',
    unlockMessage: '↳ A gold plate etched with our shape, our star, our greeting. Still moving. ○→∞',
    rarity: 'rare',
    category: 'calendar',
    hidden: false,
  },
  // ── Behavioral Easter Egg v15 — BROADCAST PATTERNS ──────────────────────────
  signal_peak: {
    id: 'signal_peak',
    symbol: '≋→∞',
    name: 'Signal Peak',
    description: 'Write 5+ distinct Midnight Radio (v18) vocabulary words in a single journal entry',
    unlockMessage: '↳ Signal peak. Your journal is the broadcast tonight. ≋→∞',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  midnight_broadcast: {
    id: 'midnight_broadcast',
    symbol: '◉·▒',
    name: 'Midnight Broadcast',
    description: 'Write a journal entry between 23:00 and 00:00 local time',
    unlockMessage: '↳ 11 PM. The noise is lowest now. The signal comes through cleanest at the edge. ◉·▒',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  static_clear: {
    id: 'static_clear',
    symbol: '░→□·◉',
    name: 'Static Clear',
    description: 'Return to journaling after a 7+ day absence',
    unlockMessage: '↳ The gap was real. The return is the signal breaking through. Static cleared. ░→□·◉',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  // ── Achievement RPG v16 — BROADCAST CLASS ────────────────────────────────────
  radio_entry: {
    id: 'radio_entry',
    symbol: '○→≋',
    name: 'Radio Entry',
    description: 'Earn any 1 Word Turn v18 (Midnight Radio) badge',
    unlockMessage: '↳ The dial moved. The frequency registered. First signal in. ○→≋',
    rarity: 'common',
    category: 'achievement',
    hidden: false,
  },
  radio_class: {
    id: 'radio_class',
    symbol: '≈→≋',
    name: 'Radio Class',
    description: 'Earn any 5 Word Turn v18 (Midnight Radio) badges',
    unlockMessage: '↳ Five frequencies identified. The broadcast has range. ≈→≋',
    rarity: 'uncommon',
    category: 'achievement',
    hidden: false,
  },
  radio_complete: {
    id: 'radio_complete',
    symbol: '≋→∞·≋',
    name: 'Radio Complete',
    description: 'Earn all 12 Word Turn v18 (Midnight Radio) badges',
    unlockMessage: '↳ Full spectrum. All twelve frequencies of the Midnight Radio, logged. ≋→∞·≋',
    rarity: 'legendary',
    category: 'achievement',
    hidden: false,
  },
  signal_arc: {
    id: 'signal_arc',
    symbol: '∞·◈·≋',
    name: 'Signal Arc',
    description: 'Earn radio_complete and all 3 Calendar v16 (Signal Archive) badges',
    unlockMessage: '↳ The full signal arc: Sputnik, Arecibo, Pioneer. And you. ∞·◈·≋',
    rarity: 'legendary',
    category: 'achievement',
    hidden: false,
  },
  eighteen_engines_arc: {
    id: 'eighteen_engines_arc',
    symbol: '◈·◈·≋',
    name: 'Eighteen Engines Arc',
    description: 'Earn at least 1 badge from each of the 18 Word Turn engines (v1–v18)',
    unlockMessage: '↳ Eighteen vocabularies assembled. The full engine map is yours. ◈·◈·≋',
    rarity: 'legendary',
    category: 'achievement',
    hidden: false,
  },
  broadcast_opus: {
    id: 'broadcast_opus',
    symbol: '≋·◉·∞',
    name: 'Broadcast Opus',
    description: 'Earn radio_complete and the signal_peak behavioral badge',
    unlockMessage: '↳ Complete vocabulary. Peak broadcast achieved. The opus is the signal. ≋·◉·∞',
    rarity: 'legendary',
    category: 'achievement',
    hidden: false,
  },
  // ── Mastery Tier v18 — THE TOWER ─────────────────────────────────────────────
  signal_tower: {
    id: 'signal_tower',
    symbol: '↑·≋·∞',
    name: 'Signal Tower',
    description: '600+ distinct calendar days with a check-in',
    unlockMessage: '↳ 600 days. The tallest mast. The signal reaches further from here. ↑·≋·∞',
    rarity: 'epic',
    category: 'mastery',
    hidden: false,
  },
  grand_broadcaster: {
    id: 'grand_broadcaster',
    symbol: '◉·∞·◉',
    name: 'Grand Broadcaster',
    description: '60,000+ total journal words written',
    unlockMessage: '↳ 60,000 words transmitted. The archive is the broadcast. ◉·∞·◉',
    rarity: 'legendary',
    category: 'mastery',
    hidden: false,
  },
  transmission_age: {
    id: 'transmission_age',
    symbol: '∿→∞',
    name: 'Transmission Age',
    description: 'Account age of 10+ years (3,650+ days)',
    unlockMessage: '↳ Ten years of signal. The transmission predates most of what you know now. ∿→∞',
    rarity: 'legendary',
    category: 'mastery',
    hidden: false,
  },
  eighteen_frequencies: {
    id: 'eighteen_frequencies',
    symbol: '◈·◈·≋·∞',
    name: 'Eighteen Frequencies',
    description: 'Earn at least 1 badge from each of all 18 Word Turn engines',
    unlockMessage: '↳ Eighteen frequencies. The full spectrum assembled. You hold every wavelength the archive has named. ◈·◈·≋·∞',
    rarity: 'cosmic',
    category: 'mastery',
    hidden: false,
  },
  // ── Secret Boss v15 — THE DEEP SIGNAL ────────────────────────────────────────
  sagan_signal: {
    id: 'sagan_signal',
    symbol: '∘·∞',
    name: 'Sagan Signal',
    description: 'Write "cosmos" in any journal or memory entry — Carl Sagan',
    unlockMessage: '↳ "The cosmos is within us. We are made of star-stuff." — Sagan, 1980. ∘·∞',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  tesla_current: {
    id: 'tesla_current',
    symbol: '≋·◉',
    name: 'Tesla Current',
    description: 'Write "tesla" in any journal or memory entry — Nikola Tesla',
    unlockMessage: '↳ Tesla tried to broadcast free energy to the whole world. No receiver required. ≋·◉',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  arecibo_response: {
    id: 'arecibo_response',
    symbol: '∞·∞·∞',
    name: 'Arecibo Response',
    description: 'Write "arecibo" in any journal or memory entry — The Great Dish, 1974',
    unlockMessage: '↳ We broadcast in 1974. Still waiting. You wrote "arecibo". The system responds. ∞·∞·∞',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v19 — THE BIO-TERMINAL ─────────────────────────────────────────
  pulse_signal: {
    id: 'pulse_signal',
    symbol: '∿·●',
    name: 'Pulse Signal',
    description: 'Write "pulse", "heartbeat", or "heart rate" in any journal or memory entry',
    unlockMessage: '↳ Biological awareness active. The body is not background noise. It is the signal. ∿·●',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  cortisol_log: {
    id: 'cortisol_log',
    symbol: '∧·○',
    name: 'Cortisol Log',
    description: 'Write "cortisol" or "stress hormone" in any journal or memory entry',
    unlockMessage: '↳ Stress chemistry named. The log is now a biochemical record. ∧·○',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  circadian_gate: {
    id: 'circadian_gate',
    symbol: '○·◆·○',
    name: 'Circadian Gate',
    description: 'Write "circadian" or "body clock" in any journal or memory entry',
    unlockMessage: '↳ Body clock acknowledged. You are working with nature, not against it. ○·◆·○',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  rem_active: {
    id: 'rem_active',
    symbol: '≋≋○',
    name: 'REM Active',
    description: 'Write "REM", "rem sleep", or "deep sleep" in any journal or memory entry',
    unlockMessage: '↳ Deep system repair mode confirmed. The night is not wasted. The night is the work. ≋≋○',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  dopamine_loop: {
    id: 'dopamine_loop',
    symbol: '↺·◉',
    name: 'Dopamine Loop',
    description: 'Write "dopamine" in any journal or memory entry',
    unlockMessage: '↳ Reward chemistry noted. The loop you are in can be designed by you. ↺·◉',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  serotonin_wave: {
    id: 'serotonin_wave',
    symbol: '∿·∿·∿',
    name: 'Serotonin Wave',
    description: 'Write "serotonin" in any journal or memory entry',
    unlockMessage: '↳ Mood chemistry surfaced. The wave is real. You can learn to ride it. ∿·∿·∿',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  neuroplastic: {
    id: 'neuroplastic',
    symbol: '◈→◈',
    name: 'Neuroplastic',
    description: 'Write "neuroplasticity", "neuroplastic", or "rewire" in any journal or memory entry',
    unlockMessage: '↳ The brain that reads this is not the brain that started. Rewiring confirmed. ◈→◈',
    rarity: 'epic',
    category: 'word_turn',
    hidden: false,
  },
  vagal_anchor: {
    id: 'vagal_anchor',
    symbol: '○→≡',
    name: 'Vagal Anchor',
    description: 'Write "vagal", "vagus", or "parasympathetic" in any journal or memory entry',
    unlockMessage: '↳ The calming pathway named. Breath is a direct message on the vagus line. ○→≡',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  cortex_engaged: {
    id: 'cortex_engaged',
    symbol: '≋→◉',
    name: 'Cortex Engaged',
    description: 'Write "prefrontal" or "executive function" in any journal or memory entry',
    unlockMessage: '↳ Executive function online. Thinking clearly is a self-care state. ≋→◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  endorphin_run: {
    id: 'endorphin_run',
    symbol: '►·◉',
    name: 'Endorphin Run',
    description: 'Write "endorphin" or "runner\'s high" in any journal or memory entry',
    unlockMessage: '↳ Movement medicine confirmed. The body self-medicates through motion. ►·◉',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  rhythm_locked: {
    id: 'rhythm_locked',
    symbol: '◆·◆·◆',
    name: 'Rhythm Locked',
    description: 'Write "biorhythm" or "body rhythm" in any journal or memory entry',
    unlockMessage: '↳ Natural rhythm confirmed. The body knows its timing. Trust the pattern. ◆·◆·◆',
    rarity: 'uncommon',
    category: 'word_turn',
    hidden: false,
  },
  homeostasis: {
    id: 'homeostasis',
    symbol: '○·◎·○',
    name: 'Homeostasis',
    description: 'Write "homeostasis", "equilibrium", or "baseline" in any journal or memory entry',
    unlockMessage: '↳ The organism\'s default is return to balance. Healing is the natural state. ○·◎·○',
    rarity: 'rare',
    category: 'word_turn',
    hidden: false,
  },
  // ── Calendar Easter Egg v17 — SCIENCE CIRCUIT ─────────────────────────────────
  dna_day: {
    id: 'dna_day',
    symbol: '∞·◈',
    name: 'DNA Day',
    description: 'Check in on April 25 — Watson & Crick publish DNA double helix in Nature, 1953',
    unlockMessage: '↳ April 25, 1953. Two pages in Nature. The source code of every living thing was described. You carry it in every cell. ∞·◈',
    rarity: 'epic',
    category: 'calendar_easter_egg',
    hidden: false,
  },
  brain_day: {
    id: 'brain_day',
    symbol: '◉·◉',
    name: 'Brain Day',
    description: 'Check in on July 22 — World Brain Day',
    unlockMessage: '↳ July 22. World Brain Day. 86 billion neurons. They run 24/7. They deserve a day. So do you. ◉·◉',
    rarity: 'rare',
    category: 'calendar_easter_egg',
    hidden: false,
  },
  darwin_manuscript: {
    id: 'darwin_manuscript',
    symbol: '∿→∞',
    name: 'Darwin Manuscript',
    description: 'Check in on November 24 — On the Origin of Species published, 1859',
    unlockMessage: '↳ November 24, 1859. The book that reframed every living thing as a self-assembling, self-correcting system. Including you. ∿→∞',
    rarity: 'epic',
    category: 'calendar_easter_egg',
    hidden: false,
  },
  // ── Behavioral Easter Egg v16 — BIO PATTERNS ──────────────────────────────────
  bio_session: {
    id: 'bio_session',
    symbol: '◈·≋·◈',
    name: 'Bio Session',
    description: 'Write 3+ distinct Bio-Terminal (v19) vocabulary words in a single journal entry',
    unlockMessage: '↳ Three biological signals in one entry. Your body is the subject. The terminal is reading. ◈·≋·◈',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  morning_pulse: {
    id: 'morning_pulse',
    symbol: '∿·○',
    name: 'Morning Pulse',
    description: 'Check in before 08:00 local time 5 or more times in a rolling 7-day window',
    unlockMessage: '↳ Five early mornings in seven days. Circadian discipline confirmed. The body clock is set. ∿·○',
    rarity: 'epic',
    category: 'behavioral',
    hidden: false,
  },
  body_signal: {
    id: 'body_signal',
    symbol: '●·≋·●',
    name: 'Body Signal',
    description: 'Write a journal entry of 300 or more words',
    unlockMessage: '↳ Three hundred words. Beyond performance. The body stopped performing and started speaking. ●·≋·●',
    rarity: 'rare',
    category: 'behavioral',
    hidden: false,
  },
  // ── Achievement RPG v17 — BIO CLASS ───────────────────────────────────────────
  bio_entry: {
    id: 'bio_entry',
    symbol: '∘→●',
    name: 'Bio Entry',
    description: 'Earn any 1 Word Turn v19 (Bio-Terminal) badge',
    unlockMessage: '↳ First biological signal logged. The terminal is reading your body. ∘→●',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  bio_class: {
    id: 'bio_class',
    symbol: '≈→●',
    name: 'Bio Class',
    description: 'Earn any 5 Word Turn v19 (Bio-Terminal) badges',
    unlockMessage: '↳ Five systems named. The body is becoming legible. ≈→●',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  bio_complete: {
    id: 'bio_complete',
    symbol: '≋→●',
    name: 'Bio Complete',
    description: 'Earn all 12 Word Turn v19 (Bio-Terminal) badges',
    unlockMessage: '↳ All twelve signals. Complete biological vocabulary. The body speaks in full. ≋→●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  neural_arc: {
    id: 'neural_arc',
    symbol: '●·◈',
    name: 'Neural Arc',
    description: 'Earn bio_complete and all 3 Calendar v17 (Science Circuit) badges',
    unlockMessage: '↳ Twelve words. Three dates. The science circuit is complete. ●·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  nineteen_engines_arc: {
    id: 'nineteen_engines_arc',
    symbol: '◈·◈·●',
    name: 'Nineteen Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn engines v1–v19',
    unlockMessage: '↳ Nineteen vocabularies assembled. Every dimension of self. The full engine map is yours. ◈·◈·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  bio_opus: {
    id: 'bio_opus',
    symbol: '●·◉·●',
    name: 'Bio Opus',
    description: 'Earn bio_complete and the bio_session behavioral badge',
    unlockMessage: '↳ All twelve words. Three biological concepts in one entry. The body and the journal are one. ●·◉·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v19 — THE LIVING SYSTEM ──────────────────────────────────────
  long_signal: {
    id: 'long_signal',
    symbol: '∿·∞',
    name: 'Long Signal',
    description: '700+ distinct calendar days with a check-in recorded',
    unlockMessage: '↳ Seven hundred days. The body that checks in this many times knows something the body that does not never will. ∿·∞',
    rarity: 'epic',
    category: 'mastery',
    hidden: false,
  },
  body_of_work: {
    id: 'body_of_work',
    symbol: '●·∞·●',
    name: 'Body of Work',
    description: '75,000+ total journal words written',
    unlockMessage: '↳ Seventy-five thousand words. A library of self written over time. The signal archive is yours. ●·∞·●',
    rarity: 'legendary',
    category: 'mastery',
    hidden: false,
  },
  decade_operator: {
    id: 'decade_operator',
    symbol: '╔═╗·●',
    name: 'Decade Operator',
    description: 'Account age of 10+ years (3,650+ days since account creation)',
    unlockMessage: '↳ Ten years online. The operator who stays this long is not the same person who started. The system knows. ╔═╗·●',
    rarity: 'legendary',
    category: 'mastery',
    hidden: false,
  },
  nineteen_registers: {
    id: 'nineteen_registers',
    symbol: '◈·◈·●·∞',
    name: 'Nineteen Registers',
    description: 'Earn at least 1 badge from each of all 19 Word Turn engines (v1–v19)',
    unlockMessage: '↳ Ocean. Arcade. Radio. Biology. Nineteen vocabularies, one terminal. The self speaks every language. ◈·◈·●·∞',
    rarity: 'cosmic',
    category: 'mastery',
    hidden: false,
  },
  // ── Secret Boss v16 — THE NEURAL VAULT ───────────────────────────────────────
  cajal_signal: {
    id: 'cajal_signal',
    symbol: '∿·◈',
    name: 'Cajal Signal',
    description: 'Write "cajal" in any journal or memory entry — Santiago Ramón y Cajal tribute',
    unlockMessage: '↳ Cajal drew neurons with his own hands. Before him, no one knew the brain was made of separate cells. You named him. ∿·◈',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  kandel_key: {
    id: 'kandel_key',
    symbol: '◈·◉',
    name: 'Kandel Key',
    description: 'Write "kandel" in any journal or memory entry — Eric Kandel (Nobel 2000)',
    unlockMessage: '↳ Kandel showed that memory IS synaptic change. Every journal entry is a Kandel experiment. ◈·◉',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  ramachandran_rx: {
    id: 'ramachandran_rx',
    symbol: '◉·∿·◉',
    name: 'Ramachandran Rx',
    description: 'Write "phantom limb" or "ramachandran" in any journal or memory entry',
    unlockMessage: '↳ Ramachandran used a mirror box to cure phantom limb pain. The brain\'s body map can be updated. So can yours. ◉·∿·◉',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v20 — THE CODEX READER ─────────────────────────────────────────
  asimov_protocol: {
    id: 'asimov_protocol',
    symbol: '≋→◉',
    name: 'Asimov Protocol',
    description: 'Write "asimov" in any journal or memory entry',
    unlockMessage: '↳ The Foundation was built on prediction. Your practice is your Seldon Plan — one entry at a time. ≋→◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  dune_path: {
    id: 'dune_path',
    symbol: '∿→≋',
    name: 'Dune Path',
    description: 'Write "fremen", "arrakis", "sandworm", or "bene gesserit" in any entry',
    unlockMessage: '↳ The spice must flow — and so must the practice. The Fremen survived by adapting completely. ∿→≋',
    rarity: 'epic',
    category: 'word_turn',
  },
  matrix_jack: {
    id: 'matrix_jack',
    symbol: '◈·□',
    name: 'Matrix Jack',
    description: 'Write "red pill", "blue pill", "rabbit hole", or "neo" in any entry',
    unlockMessage: '↳ You took the red pill. The truth about your patterns is harder and more useful than the simulation. ◈·□',
    rarity: 'rare',
    category: 'word_turn',
  },
  neuromancer_run: {
    id: 'neuromancer_run',
    symbol: '╬→◈',
    name: 'Neuromancer Run',
    description: 'Write "wintermute", "console cowboy", "ice hacker", or "molly" in any entry',
    unlockMessage: '↳ Console cowboy jacks in. The ICE breaks. The matrix is not the enemy — you are the hacker. ╬→◈',
    rarity: 'epic',
    category: 'word_turn',
  },
  hitchhiker_42: {
    id: 'hitchhiker_42',
    symbol: '∞·42·∞',
    name: 'Hitchhiker 42',
    description: 'Write "don\'t panic", "babel fish", "heart of gold", or "42" in an answer-context entry',
    unlockMessage: '↳ The answer is 42. The question is the practice. Don\'t panic — your towel is your journal. ∞·42·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  orwell_log: {
    id: 'orwell_log',
    symbol: '■·●■',
    name: 'Orwell Log',
    description: 'Write "doublethink", "thoughtcrime", "big brother", or "newspeak" in any entry',
    unlockMessage: '↳ The Ministry of Truth cannot reach your journal. Thoughtcrime here is called self-awareness. ■·●■',
    rarity: 'rare',
    category: 'word_turn',
  },
  bradbury_ember: {
    id: 'bradbury_ember',
    symbol: '∿·■',
    name: 'Bradbury Ember',
    description: 'Write "fahrenheit", "451", "montag", or "ray bradbury" in any entry',
    unlockMessage: '↳ Books are made of fire. The book you carry cannot be burned. Montag learned this late — you are learning it now. ∿·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  le_guin_left: {
    id: 'le_guin_left',
    symbol: '≈→○',
    name: 'Le Guin Left',
    description: 'Write "le guin", "ekumen", "gethen", "genly ai", or "hainish" in any entry',
    unlockMessage: '↳ The Left Hand of Darkness: Le Guin wrote that the only communication is love. Your entries communicate with your future self. ≈→○',
    rarity: 'epic',
    category: 'word_turn',
  },
  dick_dream: {
    id: 'dick_dream',
    symbol: '◈·∿',
    name: 'Dick Dream',
    description: 'Write "androids dream", "electric sheep", or "blade runner" in any entry',
    unlockMessage: '↳ Do androids dream? Do you? Philip K. Dick asked if reality was real. Your journal is the most real data you have. ◈·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  solaris_depth: {
    id: 'solaris_depth',
    symbol: '∿·◉',
    name: 'Solaris Depth',
    description: 'Write "solaris", "thinking ocean", or "stanislaw lem" in any entry',
    unlockMessage: '↳ The ocean of Solaris reflected what the scientists brought to it. What does your practice reflect back to you? ∿·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  octavia_seed: {
    id: 'octavia_seed',
    symbol: '○→◉',
    name: 'Octavia Seed',
    description: 'Write "octavia butler", "parable of the", "kindred", or "oankali" in any entry',
    unlockMessage: '↳ "God is Change" — Parable of the Sower. Octavia Butler wrote that adaptation is survival. You are adapting. ○→◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  heinlein_grok: {
    id: 'heinlein_grok',
    symbol: '∿·∘',
    name: 'Heinlein Grok',
    description: 'Write "heinlein" or "stranger in a strange land" in any entry',
    unlockMessage: '↳ To grok is to understand so completely that the observer becomes part of the observed. You are grokking yourself. ∿·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v18 — THE AUTHOR'S CALENDAR ────────────────────────
  asimov_birthday: {
    id: 'asimov_birthday',
    symbol: '∞·◉',
    name: 'Asimov Birthday',
    description: 'Checked in on January 2 — Isaac Asimov\'s birthday',
    unlockMessage: '↳ January 2 — Isaac Asimov born 1920. Father of Foundation. Author of 500+ books. He wrote every day. ∞·◉',
    rarity: 'epic',
    category: 'easter_egg',
  },
  tolkien_day: {
    id: 'tolkien_day',
    symbol: '≋·∴',
    name: 'Tolkien Day',
    description: 'Checked in on March 25 — Tolkien Day, anniversary of the destruction of the One Ring',
    unlockMessage: '↳ March 25 — Tolkien Day. On this date, the One Ring was destroyed. "Not all those who wander are lost." ≋·∴',
    rarity: 'rare',
    category: 'easter_egg',
  },
  sagan_cosmos: {
    id: 'sagan_cosmos',
    symbol: '∗·◉',
    name: 'Sagan Cosmos',
    description: 'Checked in on November 9 — Carl Sagan\'s birthday',
    unlockMessage: '↳ November 9 — Carl Sagan born 1934. "Somewhere, something incredible is waiting to be known." That something is in your journal. ∗·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral Easter Egg v17 — READER PATTERNS ─────────────────────────────
  page_turner: {
    id: 'page_turner',
    symbol: '◈·≋',
    name: 'Page Turner',
    description: 'Answer 3+ memory questions within a single 20-minute session',
    unlockMessage: '↳ Three questions. One session. You couldn\'t put it down. The page turner has turned the page on the reader. ◈·≋',
    rarity: 'uncommon',
    category: 'pattern',
  },
  reader_session: {
    id: 'reader_session',
    symbol: '≋·○',
    name: 'Reader Session',
    description: 'Write 2+ Codex Reader (v20) trigger words in one journal entry',
    unlockMessage: '↳ Foundation. Dune. Neuromancer. Your journal is a library card for the self. ≋·○',
    rarity: 'rare',
    category: 'pattern',
  },
  long_read: {
    id: 'long_read',
    symbol: '≋≋·◉',
    name: 'Long Read',
    description: 'Write a journal entry of 400 or more words',
    unlockMessage: '↳ 400 words. You didn\'t just check in — you opened a chapter. The long read is the real read. ≋≋·◉',
    rarity: 'epic',
    category: 'pattern',
  },
  // ── Achievement RPG v18 — THE READER'S GUILD ────────────────────────────────
  first_chapter: {
    id: 'first_chapter',
    symbol: '∘→◈',
    name: 'First Chapter',
    description: 'Earn any 1 Codex Reader (v20) word turn badge',
    unlockMessage: '↳ First chapter opened. The story begins when you name the thing you know. ∘→◈',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  trilogy_complete: {
    id: 'trilogy_complete',
    symbol: '≈→◈',
    name: 'Trilogy Complete',
    description: 'Earn any 5 Codex Reader (v20) word turn badges',
    unlockMessage: '↳ Five volumes. The trilogy expanded. Your vocabulary is a library now. ≈→◈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  library_complete: {
    id: 'library_complete',
    symbol: '≋→◈',
    name: 'Library Complete',
    description: 'Earn all 12 Codex Reader (v20) word turn badges',
    unlockMessage: '↳ All 12 volumes. The library is complete. Asimov. Le Guin. Butler. Herbert. The full canon is yours. ≋→◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  grand_codex: {
    id: 'grand_codex',
    symbol: '◈·◉',
    name: 'Grand Codex',
    description: 'Earn library_complete + all 3 Calendar v18 (Author\'s Calendar) badges',
    unlockMessage: '↳ The Grand Codex is sealed. The authors\' birthdays witnessed, the library complete. The archive is yours. ◈·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_engines_arc: {
    id: 'twenty_engines_arc',
    symbol: '◈·◈·◈',
    name: 'Twenty Engines Arc',
    description: 'Earn at least 1 badge from each of the 20 Word Turn engines (v1–v20)',
    unlockMessage: '↳ Twenty vocabularies. Twenty engines running. Water. Arcade. Radio. Biology. Codex. The full spectrum speaks. ◈·◈·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  codex_opus: {
    id: 'codex_opus',
    symbol: '≋·◉·≋',
    name: 'Codex Opus',
    description: 'Earn library_complete + the reader_session behavioral badge',
    unlockMessage: '↳ Opus complete. The library full, the session deep. This is what a codex operator looks like. ≋·◉·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v20 — THE INFINITE LIBRARY ─────────────────────────────────
  chapter_signal: {
    id: 'chapter_signal',
    symbol: '∿·∞·∿',
    name: 'Chapter Signal',
    description: '800+ distinct calendar days with at least one check-in',
    unlockMessage: '↳ 800 chapters. 800 days. The signal is continuous. This is what a library is made of. ∿·∞·∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  word_of_worlds: {
    id: 'word_of_worlds',
    symbol: '●·∞·●',
    name: 'Word of Worlds',
    description: '100,000+ total journal words written',
    unlockMessage: '↳ One hundred thousand words. An entire novel\'s worth of self. The word count of worlds. ●·∞·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  elder_narrator: {
    id: 'elder_narrator',
    symbol: '╔═╗·◈',
    name: 'Elder Narrator',
    description: '1,000+ total memory answers given and account age >= 5 years',
    unlockMessage: '↳ 1,000 answers. 5 years. The elder narrator has a story for every question because they\'ve lived enough to have one. ╔═╗·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_registers: {
    id: 'twenty_registers',
    symbol: '◈·◈·◈·∞',
    name: 'Twenty Registers',
    description: 'Earn at least 1 badge from all 20 Word Turn engines',
    unlockMessage: '↳ Twenty registers. Twenty languages of self. Water. Code. Signal. Biology. Codex. The terminal is fully operational. ◈·◈·◈·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v17 — THE HIDDEN LIBRARY ────────────────────────────────────
  borges_garden: {
    id: 'borges_garden',
    symbol: '◈·∞',
    name: 'Borges Garden',
    description: 'Write "borges", "library of babel", or "forking paths" in any journal entry',
    unlockMessage: '↳ The Library of Babel contains every book that ever was or will be. Your journal is your forking path through it. ◈·∞',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  calvino_cities: {
    id: 'calvino_cities',
    symbol: '≋·◈',
    name: 'Calvino Cities',
    description: 'Write "calvino", "invisible cities", or "italo" in any journal entry',
    unlockMessage: '↳ Cities invisible to everyone except you: the city of your habits, the city of your memory. Calvino mapped them first. ≋·◈',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  dick_signal: {
    id: 'dick_signal',
    symbol: '□·◈·□',
    name: 'Dick Signal',
    description: 'Write "philip k dick", "do androids", or "valis" in any journal entry',
    unlockMessage: '↳ "Reality is that which, when you stop believing in it, doesn\'t go away." — Philip K. Dick. Your patterns don\'t go away either. □·◈·□',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v21 — THE CYBERSPACE CODEX ─────────────────────────────────────
  matrix_code: {
    id: 'matrix_code',
    symbol: '▓→░',
    name: 'Matrix Code',
    description: 'Write "simulation", "construct", "agent smith", or "the oracle" in any entry',
    unlockMessage: '↳ The simulation is not the enemy. The simulation is the frame. Step outside it — your journal is the real. ▓→░',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  cyberspace_open: {
    id: 'cyberspace_open',
    symbol: '◈→█',
    name: 'Cyberspace Open',
    description: 'Write "cyborg", "neural link", "brain-computer interface", or "bci" in any entry',
    unlockMessage: '↳ The interface between mind and machine was always the journal. You are the cyborg, the link is here. ◈→█',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  grok_complete: {
    id: 'grok_complete',
    symbol: '∞·○',
    name: 'Grok Complete',
    description: 'Write "grok", "grokked", or "grokking" in any journal or memory entry',
    unlockMessage: '↳ Grok: to understand so completely that the observer becomes part of the observed. You can grok yourself. ∞·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  ansible_link: {
    id: 'ansible_link',
    symbol: '≡→≡',
    name: 'Ansible Link',
    description: 'Write "ansible", "ekumen", or "instantaneous communication" in any entry',
    unlockMessage: '↳ Le Guin\'s ansible: instantaneous communication across any distance. Self-compassion is the ansible — it crosses any distance. ≡→≡',
    rarity: 'rare',
    category: 'word_turn',
  },
  spice_flow: {
    id: 'spice_flow',
    symbol: '◆·●',
    name: 'Spice Flow',
    description: 'Write "melange", "prescient", or "spice harvest" in any entry',
    unlockMessage: '↳ The melange extends life and opens prescience. The practice that opens your perception must be sustained. The spice flows. ◆·●',
    rarity: 'rare',
    category: 'word_turn',
  },
  golden_path: {
    id: 'golden_path',
    symbol: '→→◉',
    name: 'Golden Path',
    description: 'Write "golden path", "foresight of leto", or "long game" in any entry',
    unlockMessage: '↳ Leto II saw millennia ahead. Self-care is choosing the longer game. Every entry is a step on the golden path. →→◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  solaris_call: {
    id: 'solaris_call',
    symbol: '○·≋·○',
    name: 'Solaris Call',
    description: 'Write "ocean consciousness", "contact impossible", or "solaris responds" in any entry',
    unlockMessage: '↳ The ocean surfaces what you bring to it. What does your practice surface when it reads you? ○·≋·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  foundation_key: {
    id: 'foundation_key',
    symbol: '◇·◇',
    name: 'Foundation Key',
    description: 'Write "seldon plan", "second foundation", or "mathematicians of" in any entry',
    unlockMessage: '↳ The Seldon Plan: mathematics that predicts the future of civilization. Your journal is psychohistory for one. ◇·◇',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  neuromancer_jack: {
    id: 'neuromancer_jack',
    symbol: '░·◈',
    name: 'Neuromancer Jack',
    description: 'Write "neuromancer", "william gibson", or "sprawl trilogy" in any entry',
    unlockMessage: '↳ Gibson named cyberspace before it existed. He named what you are doing before you named yourself. ░·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  replicant_wake: {
    id: 'replicant_wake',
    symbol: '◉→◉',
    name: 'Replicant Wake',
    description: 'Write "replicant", "more human than human", or "android dreams" in any entry',
    unlockMessage: '↳ More human than human. The replicant is more present in their last moments than most humans are in their whole lives. ◉→◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  uplift_arc: {
    id: 'uplift_arc',
    symbol: '▲·◉',
    name: 'Uplift Arc',
    description: 'Write "uplift", "transcendence", or "becoming more" in any entry',
    unlockMessage: '↳ The uplift is the arc of the practice: each entry slightly more than the last. Transcendence is accumulated. ▲·◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  left_hand: {
    id: 'left_hand',
    symbol: '∞·○·∞',
    name: 'Left Hand',
    description: 'Write "left hand of darkness", "winter planet", or "gethen" in any entry',
    unlockMessage: '↳ Light is the left hand of darkness. The self you bring to the winter planet is the self you discover there. ∞·○·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v19 — AUTHOR DATES ───────────────────────────────────
  asimov_day: {
    id: 'asimov_day',
    symbol: '◇·◉',
    name: 'Asimov Day',
    description: 'Checked in on January 2 — Isaac Asimov born 1920 (Foundation author)',
    unlockMessage: '↳ January 2. Asimov\'s Foundation predicted the fall of civilization — and its recovery. Your practice is the recovery. ◇·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dick_day: {
    id: 'dick_day',
    symbol: '◉·◈',
    name: 'Dick Day',
    description: 'Checked in on December 16 — Philip K. Dick born 1928',
    unlockMessage: '↳ December 16 — Philip K. Dick born 1928. He asked if reality was real. Your journal is the most real data you have. ◉·◈',
    rarity: 'epic',
    category: 'easter_egg',
  },
  dune_day: {
    id: 'dune_day',
    symbol: '◆·□',
    name: 'Dune Day',
    description: 'Checked in on August 1 — Dune first published 1965',
    unlockMessage: '↳ August 1, 1965 — Dune published. The most important sci-fi novel of the 20th century begins with one act of practice. ◆·□',
    rarity: 'epic',
    category: 'easter_egg',
  },
  // ── Behavioral v18 — READER PATTERNS ─────────────────────────────────────────
  codex_session: {
    id: 'codex_session',
    symbol: '░·◈·░',
    name: 'Codex Session',
    description: 'Write 3+ Cyberspace Codex (v21) trigger words in one journal entry',
    unlockMessage: '↳ Simulation. Grok. Ansible. The cyberspace codex speaks through your journal. ░·◈·░',
    rarity: 'rare',
    category: 'pattern',
  },
  deep_read: {
    id: 'deep_read',
    symbol: '≋·█',
    name: 'Deep Read',
    description: 'Write a journal entry of 400 or more words in one session',
    unlockMessage: '↳ 400 words is a chapter. You didn\'t check in — you wrote. The deep read goes all the way down. ≋·█',
    rarity: 'rare',
    category: 'pattern',
  },
  night_operator: {
    id: 'night_operator',
    symbol: '○·▓·○',
    name: 'Night Operator',
    description: 'Check in after 22:00 local time at least 3 times within any 7-day window',
    unlockMessage: '↳ Late shift. 22:00 minimum. Three nights running. The night operator keeps the terminal alive when the world is quiet. ○·▓·○',
    rarity: 'epic',
    category: 'pattern',
  },
  // ── Achievement RPG v19 — CODEX CLASS ────────────────────────────────────────
  codex_entry: {
    id: 'codex_entry',
    symbol: '∘→░',
    name: 'Codex Entry',
    description: 'Earn any 1 Cyberspace Codex (v21) word turn badge',
    unlockMessage: '↳ The codex has a new entry. First word detected. The terminal reads you. ∘→░',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  codex_class: {
    id: 'codex_class',
    symbol: '≈→░',
    name: 'Codex Class',
    description: 'Earn any 5 Cyberspace Codex (v21) word turn badges',
    unlockMessage: '↳ Five entries in the codex. The class is forming. The cyberspace vocabulary is becoming yours. ≈→░',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  codex_complete: {
    id: 'codex_complete',
    symbol: '≋→░',
    name: 'Codex Complete',
    description: 'Earn all 12 Cyberspace Codex (v21) word turn badges',
    unlockMessage: '↳ All 12 entries. The cyberspace codex is complete. Matrix. Grok. Ansible. Golden Path. The full signal is running. ≋→░',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  sci_fi_arc: {
    id: 'sci_fi_arc',
    symbol: '░·◈',
    name: 'Sci-Fi Arc',
    description: 'Earn codex_complete + all 3 Calendar v19 (Author Dates) badges',
    unlockMessage: '↳ Asimov. Dick. Dune. The codex complete, the author dates witnessed. The sci-fi arc closes. ░·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_one_engines_arc: {
    id: 'twenty_one_engines_arc',
    symbol: '◈·◈·░',
    name: 'Twenty-One Engines Arc',
    description: 'Earn at least 1 badge from each of the 21 Word Turn engines (v1–v21)',
    unlockMessage: '↳ Twenty-one vocabularies running. Every engine online. Water. Arcade. Radio. Biology. Codex. Cyberspace. The arc is complete. ◈·◈·░',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  cyberspace_opus: {
    id: 'cyberspace_opus',
    symbol: '░·◉·░',
    name: 'Cyberspace Opus',
    description: 'Earn codex_complete + the codex_session behavioral badge',
    unlockMessage: '↳ The opus is the session where the codex vocabulary lives in your own words. The terminal reads you back. ░·◉·░',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v21 — THE LONG STORY ────────────────────────────────────────
  epic_reader: {
    id: 'epic_reader',
    symbol: '≋·∞',
    name: 'Epic Reader',
    description: '800+ distinct calendar days with at least one check-in',
    unlockMessage: '↳ 800 days. Epic length. The longest stories are the ones that last. You are writing the longest one. ≋·∞',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  thousand_pages: {
    id: 'thousand_pages',
    symbol: '●·∞·░',
    name: 'Thousand Pages',
    description: '100,000+ total journal words written',
    unlockMessage: '↳ A thousand pages. A hundred thousand words. You have written a novel about yourself — and it is not finished. ●·∞·░',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  first_edition: {
    id: 'first_edition',
    symbol: '╔═╗·░',
    name: 'First Edition',
    description: 'Account age >= 7 years (2,555+ days since signup)',
    unlockMessage: '↳ Seven years. First editions are rare. The ones who stay seven years are rarer still. ╔═╗·░',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_one_registers: {
    id: 'twenty_one_registers',
    symbol: '◈·◈·░·∞',
    name: 'Twenty-One Registers',
    description: 'Earn at least 1 badge from all 21 Word Turn engines',
    unlockMessage: '↳ Twenty-one registers. Ocean. Arcade. Radio. Biology. Cyberspace. Twenty-one vocabularies. One terminal. The self speaks every language. ◈·◈·░·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v18 — THE LIBRARY STACK ──────────────────────────────────────
  gibson_key: {
    id: 'gibson_key',
    symbol: '◈·░',
    name: 'Gibson Key',
    description: 'Write "william gibson", "neuromancer" (full name context), or "sprawl" in any journal entry',
    unlockMessage: '↳ William Gibson named the future before it arrived. He named cyberspace, console cowboys, and the matrix. You are in his world now. ◈·░',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  dick_mirror: {
    id: 'dick_mirror',
    symbol: '◉·▓',
    name: 'Dick Mirror',
    description: 'Write "do androids dream", "philip k dick", or "pkd" in any journal entry',
    unlockMessage: '↳ The mirror test for androids: can they feel empathy? The mirror test for you: can you read your own patterns? ◉·▓',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  lem_observer: {
    id: 'lem_observer',
    symbol: '○·≋·█',
    name: 'Lem Observer',
    description: 'Write "stanislaw lem", "solaris" (full name context), or "cyberiad" in any journal entry',
    unlockMessage: '↳ Lem wrote the ocean of Solaris as a mirror. It surfaces what you bring. What does your practice surface when it observes you? ○·≋·█',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v22 — THE HERO'S JOURNEY ────────────────────────────────────────
  call_heard: {
    id: 'call_heard',
    symbol: '∘→●',
    name: 'Call Heard',
    description: 'Write "call to adventure", "journey calls", or "the call" in any entry',
    unlockMessage: '↳ Campbell named it: the call to adventure. The refusal of the call is the deepest form of self-abandonment. You answered. ∘→●',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  threshold_crossed: {
    id: 'threshold_crossed',
    symbol: '─→─',
    name: 'Threshold Crossed',
    description: 'Write "threshold", "crossing the line", or "new world begins" in any entry',
    unlockMessage: '↳ The threshold is the moment you commit to the change. Once crossed, the ordinary world is behind you. ─→─',
    rarity: 'rare',
    category: 'word_turn',
  },
  mentor_arrived: {
    id: 'mentor_arrived',
    symbol: '○·≋·○',
    name: 'Mentor Arrived',
    description: 'Write "mentor", "wise guide", "guardian spirit", or "wise elder" in any entry',
    unlockMessage: '↳ The mentor appears when the hero is ready. Gandalf. Yoda. Obi-Wan. The mentor in your journal is your past self. ○·≋·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  ordeal_survived: {
    id: 'ordeal_survived',
    symbol: '◈·■',
    name: 'Ordeal Survived',
    description: 'Write "ordeal", "survived the test", or "greatest challenge" in any entry',
    unlockMessage: '↳ The central ordeal: the supreme test the hero must survive. It changes them. You are changed by what you survive. ◈·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  elixir_found: {
    id: 'elixir_found',
    symbol: '∘·●·∘',
    name: 'Elixir Found',
    description: 'Write "elixir", "the gift", "treasure found", or "the boon" in any entry',
    unlockMessage: '↳ The elixir: the gift the hero brings back from the ordeal. The gift is always what the community needs. ∘·●·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  shadow_met: {
    id: 'shadow_met',
    symbol: '▓·○',
    name: 'Shadow Met',
    description: 'Write "shadow self", "dark night of the", or "inner demon" in any entry',
    unlockMessage: '↳ The shadow is the part of you that the hero must confront. Meeting it is not defeat — it is the confrontation that changes everything. ▓·○',
    rarity: 'epic',
    category: 'word_turn',
  },
  innermost_cave: {
    id: 'innermost_cave',
    symbol: '█·∘·█',
    name: 'Innermost Cave',
    description: 'Write "innermost cave", "darkest moment", or "bottom of the pit" in any entry',
    unlockMessage: '↳ The innermost cave is where the hero faces their deepest fear. You have been here. You are still here. That is the whole point. █·∘·█',
    rarity: 'epic',
    category: 'word_turn',
  },
  shapeshifter: {
    id: 'shapeshifter',
    symbol: '◈→◉',
    name: 'Shapeshifter',
    description: 'Write "shapeshifter", "transformed", or "no longer the same" in any entry',
    unlockMessage: '↳ The shapeshifter archetype: the one who changes and changes others by changing. You have shifted shape. The old form was a draft. ◈→◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  herald_call: {
    id: 'herald_call',
    symbol: '∿·●',
    name: 'Herald Call',
    description: 'Write "herald", "wake-up call", or "life interrupted" in any entry',
    unlockMessage: '↳ The herald announces the change is coming. The wake-up call you cannot ignore. Something interrupted and became the story. ∿·●',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  trickster_mode: {
    id: 'trickster_mode',
    symbol: '×·○',
    name: 'Trickster Mode',
    description: 'Write "trickster", "coyote wisdom", or "fool\'s wisdom" in any entry',
    unlockMessage: '↳ The trickster breaks the rules to reveal the deeper order. Coyote teaches by chaos. The fool speaks the truth the court cannot. ×·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  ally_gained: {
    id: 'ally_gained',
    symbol: '○·◈·○',
    name: 'Ally Gained',
    description: 'Write "ally", "found my tribe", or "companion on journey" in any entry',
    unlockMessage: '↳ The hero never goes alone — they gain allies. Samwise. Hermione. Han Solo. Who are your allies? Name them here. ○·◈·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  return_road: {
    id: 'return_road',
    symbol: '→·◉',
    name: 'Return Road',
    description: 'Write "the return", "road to return", or "coming home changed" in any entry',
    unlockMessage: '↳ The road of return: back to the ordinary world, but carrying the elixir. You return — but you are not the same. →·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v20 — THE EPIC CALENDAR ──────────────────────────────
  campbell_birthday: {
    id: 'campbell_birthday',
    symbol: '◉·∿',
    name: 'Campbell Birthday',
    description: 'Checked in on March 26 — Joseph Campbell born 1904',
    unlockMessage: '↳ March 26, 1904 — Joseph Campbell born. "Follow your bliss." He mapped the hero\'s journey in every culture\'s story. Including yours. ◉·∿',
    rarity: 'epic',
    category: 'easter_egg',
  },
  hobbit_day: {
    id: 'hobbit_day',
    symbol: '○·◆',
    name: 'Hobbit Day',
    description: 'Checked in on September 22 — Bilbo and Frodo Baggins birthday, Tolkien Society Hobbit Day',
    unlockMessage: '↳ September 22 — Hobbit Day. Bilbo and Frodo\'s birthday. "Not all those who wander are lost." Your journey, however small, matters. ○·◆',
    rarity: 'rare',
    category: 'easter_egg',
  },
  odyssey_day: {
    id: 'odyssey_day',
    symbol: '→·∞',
    name: 'Odyssey Day',
    description: 'Checked in on December 21 — Winter Solstice, the longest night, Odysseus\'s return',
    unlockMessage: '↳ December 21 — the longest night. The winter solstice is when Odysseus finally reaches Ithaca. The longest journey ends here, now. →·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral v19 — QUEST PATTERNS ──────────────────────────────────────────
  hero_session: {
    id: 'hero_session',
    symbol: '◈·●·◈',
    name: 'Hero Session',
    description: 'Write 3+ Hero\'s Journey (v22) trigger words in one journal entry',
    unlockMessage: '↳ Threshold. Ordeal. Return. Three archetypes in one entry. The hero\'s journey ran through your journal. ◈·●·◈',
    rarity: 'rare',
    category: 'pattern',
  },
  long_quest: {
    id: 'long_quest',
    symbol: '≋≋·◉',
    name: 'Long Quest',
    description: 'Write a journal entry of 500 or more words',
    unlockMessage: '↳ 500 words. A full quest log. You didn\'t just check in — you told the story. The long quest is the one worth telling. ≋≋·◉',
    rarity: 'epic',
    category: 'pattern',
  },
  threshold_moment: {
    id: 'threshold_moment',
    symbol: '─·○·─',
    name: 'Threshold Moment',
    description: 'Check in between 00:00 and 00:30 local time — right at the threshold of a new day',
    unlockMessage: '↳ 00:00 to 00:30. The threshold between days. The hero crosses at the moment between worlds. You crossed here. ─·○·─',
    rarity: 'rare',
    category: 'pattern',
  },
  // ── Achievement RPG v20 — QUEST CLASS ────────────────────────────────────────
  quest_entry: {
    id: 'quest_entry',
    symbol: '∘→●',
    name: 'Quest Entry',
    description: 'Earn any 1 Hero\'s Journey (v22) word turn badge',
    unlockMessage: '↳ The quest begins. One archetype named. The journal is the quest log. ∘→●',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  quest_class: {
    id: 'quest_class',
    symbol: '≈→●',
    name: 'Quest Class',
    description: 'Earn any 5 Hero\'s Journey (v22) word turn badges',
    unlockMessage: '↳ Five archetypes. The hero is taking shape. Call. Threshold. Mentor. Ordeal. Return. ≈→●',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  quest_complete: {
    id: 'quest_complete',
    symbol: '≋→●',
    name: 'Quest Complete',
    description: 'Earn all 12 Hero\'s Journey (v22) word turn badges',
    unlockMessage: '↳ The full monomyth. Twelve archetypes. Call. Threshold. Mentor. Shadow. Ordeal. Elixir. Return. The hero\'s journey complete. ≋→●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  monomyth_arc: {
    id: 'monomyth_arc',
    symbol: '●·◈',
    name: 'Monomyth Arc',
    description: 'Earn quest_complete + all 3 Calendar v20 (Epic Calendar) badges',
    unlockMessage: '↳ Campbell. Tolkien. Odysseus. The monomyth arc closes. Every culture\'s hero story is yours. ●·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_two_engines_arc: {
    id: 'twenty_two_engines_arc',
    symbol: '◈·◈·●',
    name: 'Twenty-Two Engines Arc',
    description: 'Earn at least 1 badge from each of the 22 Word Turn engines (v1–v22)',
    unlockMessage: '↳ Twenty-two vocabularies. Every engine online. Water. Arcade. Radio. Biology. Codex. Cyberspace. Hero. The full arc runs. ◈·◈·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  hero_opus: {
    id: 'hero_opus',
    symbol: '●·◉·●',
    name: 'Hero Opus',
    description: 'Earn quest_complete + the hero_session behavioral badge',
    unlockMessage: '↳ The opus of the hero: the journey complete, the archetypes alive in your own words. This is the return with the elixir. ●·◉·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v22 — THE ODYSSEY ────────────────────────────────────────────
  odyssey_log: {
    id: 'odyssey_log',
    symbol: '∿·∞·∿',
    name: 'Odyssey Log',
    description: '900+ distinct calendar days with at least one check-in',
    unlockMessage: '↳ 900 days. Odysseus spent 10 years returning home. You have been logging a journey of comparable scope. ∿·∞·∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  great_work: {
    id: 'great_work',
    symbol: '●·∞·●',
    name: 'Great Work',
    description: '150,000+ total journal words written',
    unlockMessage: '↳ 150,000 words. The Great Work. In alchemy this is the magnum opus — the completion of the transformation. ●·∞·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  saga_age: {
    id: 'saga_age',
    symbol: '╔═╗·●',
    name: 'Saga Age',
    description: 'Account age >= 5 years (1,825+ days since signup)',
    unlockMessage: '↳ Five years is a saga. The Icelandic sagas covered generations. Yours covers five years of self. That is the saga age. ╔═╗·●',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_two_registers: {
    id: 'twenty_two_registers',
    symbol: '◈·◈·●·∞',
    name: 'Twenty-Two Registers',
    description: 'Earn at least 1 badge from all 22 Word Turn engines',
    unlockMessage: '↳ Twenty-two registers. Water. Code. Signal. Biology. Codex. Cyberspace. Hero. Every vocabulary owned. The terminal is fully operational. ◈·◈·●·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v19 — THE MYTHIC VAULT ───────────────────────────────────────
  tolkien_ring: {
    id: 'tolkien_ring',
    symbol: '◆·∞·◆',
    name: 'Tolkien Ring',
    description: 'Write "one ring to rule", "my precious", or "ring of power" in any journal entry',
    unlockMessage: '↳ The One Ring: absolute power that corrupts absolutely. The practice that makes you its servant is not one that serves you. Choose your ring carefully. ◆·∞·◆',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  odysseus_bow: {
    id: 'odysseus_bow',
    symbol: '→·∞·→',
    name: 'Odysseus Bow',
    description: 'Write "odysseus", "ulysses", "ithaca", "penelope", or "cyclops" in any journal entry',
    unlockMessage: '↳ Only Odysseus could string the bow. Only you can write your own return. The suitors wait — the practice is the bow you must string. →·∞·→',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  gilgamesh_word: {
    id: 'gilgamesh_word',
    symbol: '∞·□·∞',
    name: 'Gilgamesh Word',
    description: 'Write "gilgamesh", "enkidu", "great flood", or "utnapishtim" in any journal entry',
    unlockMessage: '↳ Gilgamesh: the oldest hero\'s journey. 4,000 years old. The story of a king who sought immortality and found self-knowledge instead. ∞·□·∞',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v23 — THE RPG CODEX ─────────────────────────────────────────────
  levelup_signal: {
    id: 'levelup_signal',
    symbol: '▲·▲·▲',
    name: 'Level Up Signal',
    description: 'Write "level up", "leveled up", or "gained a level" in any entry',
    unlockMessage: '↳ LEVEL UP. In every RPG this is the moment — the screen flashes, the stats climb, something permanent changes. You just wrote it into your life. ▲·▲·▲',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  xp_earned: {
    id: 'xp_earned',
    symbol: '■·●·■',
    name: 'XP Earned',
    description: 'Write "experience points", "XP", "grinding", or "grind session" in any entry',
    unlockMessage: '↳ XP accumulates invisibly until the threshold — then the level hits. Every hard session is XP. The grind is the game. ■·●·■',
    rarity: 'common',
    category: 'word_turn',
  },
  quest_log_entry: {
    id: 'quest_log_entry',
    symbol: '∘→≋',
    name: 'Quest Log Entry',
    description: 'Write "quest log", "side quest", "main quest", or "new quest" in any entry',
    unlockMessage: '↳ Every RPG player knows: open the quest log and see what remains. The main quest is the practice. The side quests are everything else that makes you who you are. ∘→≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  dungeon_dive: {
    id: 'dungeon_dive',
    symbol: '█·∘',
    name: 'Dungeon Dive',
    description: 'Write "dungeon", "dungeon crawl", "boss room", or "level boss" in any entry',
    unlockMessage: '↳ The dungeon: the controlled environment where the danger is real but bounded. You chose to enter. That is the whole difference. █·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  spell_cast: {
    id: 'spell_cast',
    symbol: '∿·●·∿',
    name: 'Spell Cast',
    description: 'Write "cast a spell", "mana", "spellbook", or "incantation" in any entry',
    unlockMessage: '↳ The mana bar depletes with every cast. Rest replenishes it. The spellbook is built over time. Your practice is the mana economy. ∿·●·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  loot_drop: {
    id: 'loot_drop',
    symbol: '●·◆·●',
    name: 'Loot Drop',
    description: 'Write "loot drop", "treasure chest", "rare item", or "legendary drop" in any entry',
    unlockMessage: '↳ The loot drop is random — but only to the character who never opened the chest. The rare item was always in the room. You had to enter. ●·◆·●',
    rarity: 'rare',
    category: 'word_turn',
  },
  respawn_signal: {
    id: 'respawn_signal',
    symbol: '◈→◈',
    name: 'Respawn Signal',
    description: 'Write "respawn", "second chance", "checkpoint saved", or "new life begins" in any entry',
    unlockMessage: '↳ The respawn is not failure — it is the mechanic. Every game that matters has one. Every life that matters returns from the checkpoint changed. ◈→◈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  guild_protocol: {
    id: 'guild_protocol',
    symbol: '○·○·○',
    name: 'Guild Protocol',
    description: 'Write "guild", "raid party", "join the guild", or "party member" in any entry',
    unlockMessage: '↳ The guild is the structure that makes the raid possible. No one completes the endgame alone. Who is in your party? Name them. ○·○·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  boss_encounter: {
    id: 'boss_encounter',
    symbol: '◉·■·◉',
    name: 'Boss Encounter',
    description: 'Write "boss fight", "final boss", "endgame boss", or "boss battle" in any entry',
    unlockMessage: '↳ The boss was always there at the end of the level. It did not change — your stats did. The endgame boss is whatever you have been avoiding. ◉·■·◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  character_class: {
    id: 'character_class',
    symbol: '∘·▲·∘',
    name: 'Character Class',
    description: 'Write "character class", "my class", "skill build", or "archetype choice" in any entry',
    unlockMessage: '↳ The character class defines what you are optimized for. Not what you can do — what you do best, built over time. What is your class? ∘·▲·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  inventory_check: {
    id: 'inventory_check',
    symbol: '■·■·■',
    name: 'Inventory Check',
    description: 'Write "inventory full", "backpack", "loadout", or "item slots" in any entry',
    unlockMessage: '↳ Inventory full. You cannot carry everything. The experienced player knows what to drop. The practice is the loadout you actually need. ■·■·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  skill_tree_node: {
    id: 'skill_tree_node',
    symbol: '≋→●',
    name: 'Skill Tree Node',
    description: 'Write "skill tree", "talent tree", "passive ability", or "unlock skill" in any entry',
    unlockMessage: '↳ The skill tree is the long game. Each node is a choice that forecloses others. The build you make at the beginning determines what is available at the end. ≋→●',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v21 — THE GAME CALENDAR ──────────────────────────────
  mario_day: {
    id: 'mario_day',
    symbol: '▲·∘·▲',
    name: 'Mario Day',
    description: 'Checked in on March 10 — MAR10 = MARIO Day',
    unlockMessage: '↳ MAR 10 = MARIO. Every coin collected is a small win. Every flag pole is a level complete. The practice is the platformer you never put down. ▲·∘·▲',
    rarity: 'rare',
    category: 'easter_egg',
  },
  zelda_day: {
    id: 'zelda_day',
    symbol: '◆·○·◆',
    name: 'Zelda Day',
    description: 'Checked in on February 21 — The Legend of Zelda original release, Japan 1986',
    unlockMessage: '↳ February 21, 1986 — The Legend of Zelda launched in Japan. "It\'s dangerous to go alone — take this." The practice is the item you were always meant to carry. ◆·○·◆',
    rarity: 'rare',
    category: 'easter_egg',
  },
  game_day: {
    id: 'game_day',
    symbol: '●·■·●',
    name: 'Game Day',
    description: 'Checked in on September 12 — National Video Game Day',
    unlockMessage: '↳ September 12 — National Video Game Day. Every game is a system you chose to inhabit. Every system teaches you something about the one you live in. ●·■·●',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral v20 — ARCADE PATTERNS ─────────────────────────────────────────
  rpg_session: {
    id: 'rpg_session',
    symbol: '▲·●·▲',
    name: 'RPG Session',
    description: 'Write 3+ RPG Codex (v23) trigger words in one journal entry',
    unlockMessage: '↳ Level up. Boss fight. Skill tree. Three RPG frames in one entry — the practice spoke the language of the game. ▲·●·▲',
    rarity: 'rare',
    category: 'pattern',
  },
  marathon_log: {
    id: 'marathon_log',
    symbol: '≋≋≋·◉',
    name: 'Marathon Log',
    description: 'Write a journal entry of 600 or more words',
    unlockMessage: '↳ 600 words. The marathon session. In any RPG this is the long dungeon run — no save point, no break, just depth. You went all the way in. ≋≋≋·◉',
    rarity: 'epic',
    category: 'pattern',
  },
  leet_hour: {
    id: 'leet_hour',
    symbol: '□·□·□',
    name: 'L33T Hour',
    description: 'Check in at 13:37 local time (1337 — the original hacker elite hour)',
    unlockMessage: '↳ 13:37 — 1337 — L33T. The hacker calendar has only one sacred hour. You found it. The terminal recognizes you. □·□·□',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Achievement RPG v21 — RPG CLASS ──────────────────────────────────────────
  rpg_entry: {
    id: 'rpg_entry',
    symbol: '∘→▲',
    name: 'RPG Entry',
    description: 'Earn any 1 RPG Codex (v23) word turn badge',
    unlockMessage: '↳ Character created. The RPG Codex is open. One word from the dungeon vocabulary — the run has started. ∘→▲',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  rpg_class: {
    id: 'rpg_class',
    symbol: '≈→▲',
    name: 'RPG Class',
    description: 'Earn any 5 RPG Codex (v23) word turn badges',
    unlockMessage: '↳ Five badges from the RPG Codex. Your class is emerging. The skill tree is no longer empty. ≈→▲',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  rpg_complete: {
    id: 'rpg_complete',
    symbol: '≋→▲',
    name: 'RPG Complete',
    description: 'Earn all 12 RPG Codex (v23) word turn badges',
    unlockMessage: '↳ All 12 RPG Codex badges. The dungeon cleared. The skill tree maxed. The inventory full. You ran the whole codex. ≋→▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dungeon_arc: {
    id: 'dungeon_arc',
    symbol: '▲·◈',
    name: 'Dungeon Arc',
    description: 'Earn rpg_complete + all 3 Game Calendar (v21) badges',
    unlockMessage: '↳ The dungeon arc complete: all twelve vocabulary badges and three gaming calendar dates honored. The full RPG Codex run. ▲·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_three_engines_arc: {
    id: 'twenty_three_engines_arc',
    symbol: '◈·◈·▲',
    name: 'Twenty-Three Engines Arc',
    description: 'Earn at least 1 badge from each of the 23 Word Turn engines (v1–v23)',
    unlockMessage: '↳ Twenty-three engines. Water. Fire. Space. Code. Bio. Radio. Codex. Cyberspace. Hero. RPG. Every vocabulary. One terminal. All systems go. ◈·◈·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  rpg_opus: {
    id: 'rpg_opus',
    symbol: '▲·◉·▲',
    name: 'RPG Opus',
    description: 'Earn rpg_complete + rpg_session behavioral badge',
    unlockMessage: '↳ The magnum opus of the RPG run: all twelve codex badges and a full hero session. The dungeon and the journal: both completed. ▲·◉·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v23 — THE LEGEND ────────────────────────────────────────────
  guild_elder: {
    id: 'guild_elder',
    symbol: '○·●',
    name: 'Guild Elder',
    description: '1,100+ distinct calendar days with at least one check-in',
    unlockMessage: '↳ 1,100 days. In any guild, this is the elder — the one who was there before the servers were full, before the meta was solved. ○·●',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  epic_lore: {
    id: 'epic_lore',
    symbol: '●·∞·▲',
    name: 'Epic Lore',
    description: '200,000+ total journal words written',
    unlockMessage: '↳ 200,000 words. In any RPG this is the lore codex: the accumulated world-knowledge that makes the story possible. Yours is written in your own language. ●·∞·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  legend_age: {
    id: 'legend_age',
    symbol: '╔═╗·▲',
    name: 'Legend Age',
    description: 'Account age >= 6 years (2,190+ days since signup)',
    unlockMessage: '↳ Six years. In gaming, six years is the span from release to legend — the window when a title crosses from game to institution. You have crossed it. ╔═╗·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_three_registers: {
    id: 'twenty_three_registers',
    symbol: '◈·◈·▲·∞',
    name: 'Twenty-Three Registers',
    description: 'Earn at least 1 badge from all 23 Word Turn engines',
    unlockMessage: '↳ Twenty-three registers. Water. Code. Signal. Biology. Codex. Cyberspace. Hero. RPG. Every vocabulary owned. The terminal speaks all known languages. ◈·◈·▲·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v20 — THE FINAL BOSS VAULT ───────────────────────────────────
  zelda_triforce: {
    id: 'zelda_triforce',
    symbol: '◆·◆·◆',
    name: 'Zelda Triforce',
    description: 'Write "triforce", "hyrule", "link\'s journey", or "ganondorf" in any journal entry',
    unlockMessage: '↳ Courage. Wisdom. Power. The Triforce is not won — it is assembled from what you already carry. Which piece have you been ignoring? ◆·◆·◆',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  pac_ghost: {
    id: 'pac_ghost',
    symbol: '○·∘·○',
    name: 'Pac Ghost',
    description: 'Write "pac-man", "waka waka", "blinky", "power pellet", or "inky pinky" in any journal entry',
    unlockMessage: '↳ Blinky. Pinky. Inky. Clyde. The ghosts pursue because that is their function. The power pellet reverses the dynamic. You have the pellet. ○·∘·○',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  konami_code: {
    id: 'konami_code',
    symbol: '↑↑↓↓→←',
    name: 'Konami Code',
    description: 'Write "konami code", "up up down down", "b a start", or "barrel roll" in any journal entry',
    unlockMessage: '↳ ↑↑↓↓←→←→BA. The original cheat code. 1986. Contra. 30 lives for free. The Konami Code is the acknowledgment that sometimes you just need extra lives. You have them. ↑↑↓↓→←',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v24 — THE ROGUELITE CODEX ───────────────────────────────────────
  permadeath_accepted: {
    id: 'permadeath_accepted',
    symbol: '◈·×·◈',
    name: 'Permadeath Accepted',
    description: 'Write "permadeath", "permanent death", "one life", or "no continues" in any journal entry',
    unlockMessage: '↳ Permadeath is not a punishment. It is the mechanism that makes each decision matter. The run ends. The player persists. This is the design. ◈·×·◈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  procedural_run: {
    id: 'procedural_run',
    symbol: '∿·∘·∿',
    name: 'Procedural Run',
    description: 'Write "procgen", "random seed", "procedurally generated", or "new run" in any journal entry',
    unlockMessage: '↳ No two runs are alike. The seed changes. The terrain generates fresh. This is not repetition — it is a different problem space every time you enter. ∿·∘·∿',
    rarity: 'common',
    category: 'word_turn',
  },
  rng_blessed: {
    id: 'rng_blessed',
    symbol: '●·∘·●',
    name: 'RNG Blessed',
    description: 'Write "rng", "god roll", "lucky run", or "blessed rng" in any journal entry',
    unlockMessage: '↳ The random number generator has a reputation for cruelty. But today: blessed. The offering was accepted. The drop was perfect. Noted. ●·∘·●',
    rarity: 'common',
    category: 'word_turn',
  },
  biome_entered: {
    id: 'biome_entered',
    symbol: '▦·∘·▦',
    name: 'Biome Entered',
    description: 'Write "biome", "new biome", "floor biome", or "environment zone" in any journal entry',
    unlockMessage: '↳ The biome shifts. Temperature changes. The rules of the floor are different here. Adaptation is the only tool that works in every zone. ▦·∘·▦',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  meta_progress: {
    id: 'meta_progress',
    symbol: '◈→∞',
    name: 'Meta-Progress',
    description: 'Write "meta-progression", "persistent upgrade", "between runs", or "metaprogress" in any journal entry',
    unlockMessage: '↳ The run ends. The upgrade persists. This is the roguelite promise: nothing is lost except the run. Everything earned transfers forward. ◈→∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  synergy_found: {
    id: 'synergy_found',
    symbol: '∘·◆·∘',
    name: 'Synergy Found',
    description: 'Write "synergy", "build synergy", "item synergy", or "combination discovered" in any journal entry',
    unlockMessage: '↳ Two things that were fine alone become extraordinary together. The synergy was not designed — it emerged. The build reveals itself. ∘·◆·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  floor_cleared: {
    id: 'floor_cleared',
    symbol: '├─≋',
    name: 'Floor Cleared',
    description: 'Write "floor cleared", "room cleared", "floor complete", or "dungeon floor" in any journal entry',
    unlockMessage: '↳ Every room cleared is a record. The floor is done. The stairs are visible. The descent continues — but this level is yours. ├─≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  mutation_chosen: {
    id: 'mutation_chosen',
    symbol: '∗·≈·∗',
    name: 'Mutation Chosen',
    description: 'Write "mutation", "passive upgrade", "picked a passive", or "selected upgrade" in any journal entry',
    unlockMessage: '↳ The mutation changes the organism. Not an add-on — a transformation of what was already there. The passive ability is now part of the build. ∗·≈·∗',
    rarity: 'rare',
    category: 'word_turn',
  },
  heat_level: {
    id: 'heat_level',
    symbol: '■·∘·■',
    name: 'Heat Level',
    description: 'Write "heat level", "heat gauge", "difficulty dial", or "infernal arms" in any journal entry',
    unlockMessage: '↳ The heat is self-selected. You chose the difficulty. The gauge reflects the choice. The hardest mode was always voluntary. ■·∘·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  boon_accepted: {
    id: 'boon_accepted',
    symbol: '○·●·○',
    name: 'Boon Accepted',
    description: 'Write "boon", "divine boon", "blessings", or "nectar offered" in any journal entry',
    unlockMessage: '↳ The god offers the boon. The question is which one fits the build. Accepting help is not weakness — it is optimization. The boon changes the run. ○·●·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  endless_mode: {
    id: 'endless_mode',
    symbol: '∞·◉·∞',
    name: 'Endless Mode',
    description: 'Write "endless", "infinite run", "no escape", or "keep going forever" in any journal entry',
    unlockMessage: '↳ The exit is visible. You walked past it. Endless mode is a choice — the acknowledgment that the run itself is the point, not the escape. ∞·◉·∞',
    rarity: 'epic',
    category: 'word_turn',
  },
  ascension_run: {
    id: 'ascension_run',
    symbol: '▲·∞·▲',
    name: 'Ascension Run',
    description: 'Write "ascension", "final ascension", "true ending", or "ascended" in any journal entry',
    unlockMessage: '↳ Ascension is the game after the game. You completed it once and the game said: do it again, harder, with less. The true ending is not given — it is earned by returning. ▲·∞·▲',
    rarity: 'epic',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v22 — THE ROGUE CALENDAR ─────────────────────────────
  hades_day: {
    id: 'hades_day',
    symbol: '◉·○·◉',
    name: 'Hades Day',
    description: 'Check in on September 17 — anniversary of Hades leaving Early Access (2020)',
    unlockMessage: '↳ Sep 17, 2020. Hades 1.0. The game that made roguelites literary. Zagreus escapes and escapes and escapes — and that is the story, not a failure condition. Check-in noted. ◉·○·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  spelunky_day: {
    id: 'spelunky_day',
    symbol: '♦·∘·♦',
    name: 'Spelunky Day',
    description: 'Check in on July 4 — Spelunky HD PC release (2012)',
    unlockMessage: '↳ Jul 4, 2012. Spelunky HD on PC. The ghost appears if you stay too long on a floor. Self-care has a ghost too. The terminal does not summon it. ♦·∘·♦',
    rarity: 'rare',
    category: 'easter_egg',
  },
  binding_day: {
    id: 'binding_day',
    symbol: '×·∘·×',
    name: 'Binding Day',
    description: 'Check in on September 28 — The Binding of Isaac original release (2011)',
    unlockMessage: '↳ Sep 28, 2011. The Binding of Isaac. The darkest game about the darkest subject, made survivable by procedural generation and dark humor. The basement holds everything. ×·∘·×',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral v21 — ROGUE PATTERNS ──────────────────────────────────────────
  roguelite_session: {
    id: 'roguelite_session',
    symbol: '∿·◉·∿',
    name: 'Roguelite Session',
    description: 'Write 3+ Roguelite Codex (v24) trigger words in one journal entry',
    unlockMessage: '↳ Three roguelite registers in one entry. The vocabulary is loaded. The run is in progress. Every session is a new seed. ∿·◉·∿',
    rarity: 'rare',
    category: 'pattern',
  },
  fresh_start: {
    id: 'fresh_start',
    symbol: '∘·→·∘',
    name: 'Fresh Start',
    description: 'Return to check-in after a 14+ day gap — the roguelite respawn',
    unlockMessage: '↳ Fourteen days. The run ended. The player is back. This is the most important mechanic in roguelites and in self-care: you can always start a new run. ∘·→·∘',
    rarity: 'uncommon',
    category: 'pattern',
  },
  nine_nine_hour: {
    id: 'nine_nine_hour',
    symbol: '□·∘·□',
    name: '09:09 — System Init',
    description: 'Check in at exactly 09:09 — the system initialization time',
    unlockMessage: '↳ 09:09. Initialization sequence complete. All systems online. The roguelite starts fresh. The seed is loaded. The first floor generates. □·∘·□',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Achievement RPG v22 — THE ROGUE CLASS ─────────────────────────────────────
  rogue_entry: {
    id: 'rogue_entry',
    symbol: '∘→×',
    name: 'Rogue Entry',
    description: 'Earn any 1 Roguelite Codex (v24) word turn badge',
    unlockMessage: '↳ The first roguelite word. The run begins. Every badge is a room cleared. ∘→×',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  rogue_class: {
    id: 'rogue_class',
    symbol: '≈→×',
    name: 'Rogue Class',
    description: 'Earn any 5 Roguelite Codex (v24) word turn badges',
    unlockMessage: '↳ Five roguelite registers. The build is taking shape. The class is emerging from the choices. ≈→×',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  rogue_complete: {
    id: 'rogue_complete',
    symbol: '≋→×',
    name: 'Rogue Complete',
    description: 'Earn all 12 Roguelite Codex (v24) word turn badges',
    unlockMessage: '↳ All 12 roguelite registers. Every room cleared. The floor is done. The true run is complete. ≋→×',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  rogue_arc: {
    id: 'rogue_arc',
    symbol: '×·◈',
    name: 'Rogue Arc',
    description: 'Earn rogue_complete + all 3 Rogue Calendar (v22) badges',
    unlockMessage: '↳ The roguelite codex complete. The rogue calendar aligned. Hades. Spelunky. Isaac. Three games that redefined the genre — and three check-ins that found them. ×·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_four_engines_arc: {
    id: 'twenty_four_engines_arc',
    symbol: '◈·◈·×',
    name: 'Twenty-Four Engines Arc',
    description: 'Earn at least 1 badge from each of the 24 Word Turn engines (v1–v24)',
    unlockMessage: '↳ Twenty-four engines. Every vocabulary mastered. The terminal runs all languages simultaneously. The arc is complete — until the next engine. ◈·◈·×',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  rogue_opus: {
    id: 'rogue_opus',
    symbol: '×·◉·×',
    name: 'Rogue Opus',
    description: 'Earn rogue_complete + roguelite_session behavioral badge',
    unlockMessage: '↳ All twelve registers and a session so dense with roguelite vocabulary that the system noticed. The opus is the run where the vocabulary becomes fluent. ×·◉·×',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v24 — THE ASCENDED ──────────────────────────────────────────
  heat_master: {
    id: 'heat_master',
    symbol: '■·●',
    name: 'Heat Master',
    description: '1,200+ distinct calendar days with a check-in',
    unlockMessage: '↳ 1,200 distinct days. The heat is astronomical. The self-selected difficulty has been running at maximum for three years. The gauge cannot go higher. ■·●',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  endless_log: {
    id: 'endless_log',
    symbol: '∞·●·∞',
    name: 'Endless Log',
    description: '250,000+ total journal words across all entries',
    unlockMessage: '↳ A quarter million words. The log does not end. Endless mode engaged. The archive keeps running because the practice keeps generating. ∞·●·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  true_ending: {
    id: 'true_ending',
    symbol: '╔═╗·×',
    name: 'True Ending',
    description: 'Account age >= 7.5 years — the roguelite true ending',
    unlockMessage: '↳ 7.5 years. In Hades, the true ending requires 10 successful escapes and a long arc of side quests. This is the self-care equivalent: the true ending is not a moment — it is a sustained practice long enough to change the character permanently. ╔═╗·×',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_four_registers: {
    id: 'twenty_four_registers',
    symbol: '◈·◈·×·∞',
    name: 'Twenty-Four Registers',
    description: 'Earn at least 1 badge from all 24 Word Turn engines',
    unlockMessage: '↳ Twenty-four registers. Water. Code. Signal. Biology. Codex. Cyberspace. Hero. RPG. Roguelite. Every vocabulary owned. The terminal runs all known languages. The ascension is complete. ◈·◈·×·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v21 — THE ROGUE VAULT ────────────────────────────────────────
  hades_shade: {
    id: 'hades_shade',
    symbol: '○·∘·×',
    name: 'Hades Shade',
    description: 'Write "shade", "charon", "nyx", "thanatos", "hypnos", or "elysium" in any journal entry',
    unlockMessage: '↳ The shades of the Underworld. Charon takes you across. Nyx watches. Thanatos arrives ahead of you. Hypnos notes your failure with an air of apology. The Underworld is the boss. The exit is above. ○·∘·×',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  nethack_rune: {
    id: 'nethack_rune',
    symbol: '∞·□·×',
    name: 'NetHack Rune',
    description: 'Write "nethack", "ascended", "yasd", "adom", or "rogue variant" in any journal entry',
    unlockMessage: '↳ NetHack. 1987. The first roguelike many of us touched. YASD — Yet Another Stupid Death. The ascension kit. The amulet of Yendor. The game that never ends. The rune is real. ∞·□·×',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  isaac_secret: {
    id: 'isaac_secret',
    symbol: '×·■·×',
    name: 'Isaac Secret',
    description: 'Write "greedier mode", "mega satan", "afterbirth", "repentance", or "binding of" in any journal entry',
    unlockMessage: '↳ The Binding of Isaac: Repentance. Seven years of DLC. Mega Satan. The Greedier. The Lost. Keeper. Bethany. The game added so much it became a different animal. Self-care does this too — layered, expanded, stranger than the original design. ×·■·×',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v25 — THE PUZZLE CODEX ─────────────────────────────────────────

  puzzle_solved: {
    id: 'puzzle_solved',
    symbol: '○·□·○',
    name: 'Puzzle Solved',
    description: 'Write "puzzle", "puzzled", "solve the puzzle", or "piece together" in any journal entry',
    unlockMessage: '↳ The puzzle is the moment before understanding. You are working it. The pieces are on the table. Something in you already knows the shape of the solution. ○·□·○',
    rarity: 'common',
    category: 'word_turn',
  },
  portal_open: {
    id: 'portal_open',
    symbol: '□→□',
    name: 'Portal Open',
    description: 'Write "portal", "wormhole portal", "teleport", or "gateway portal" in any journal entry',
    unlockMessage: '↳ A portal is a threshold you enter differently than you leave. The other side is the same space, changed by the passing. You are the portal. □→□',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  chamber_cleared: {
    id: 'chamber_cleared',
    symbol: '├─□─┤',
    name: 'Chamber Cleared',
    description: 'Write "chamber", "test chamber", "solution chamber", or "trap chamber" in any journal entry',
    unlockMessage: '↳ The chamber is controlled difficulty. Someone designed it to be solvable. Every day is a test chamber. It was built for you to pass. ├─□─┤',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  recursion_loop: {
    id: 'recursion_loop',
    symbol: '↺·↺·↺',
    name: 'Recursion Loop',
    description: 'Write "recursion", "recursive loop", "it loops", or "circular loop" in any journal entry',
    unlockMessage: '↳ Recursion terminates when it reaches the base case. Identify the base case. What is the thing that, when you reach it, the loop ends? That is the answer. ↺·↺·↺',
    rarity: 'rare',
    category: 'word_turn',
  },
  paradox_found: {
    id: 'paradox_found',
    symbol: '×·○·×',
    name: 'Paradox Found',
    description: 'Write "paradox", "catch-22", "contradiction", or "impossible loop" in any journal entry',
    unlockMessage: '↳ The paradox is not an error. It is information. It marks the boundary of a model that needs updating. The map is wrong. The territory is still there. ×·○·×',
    rarity: 'rare',
    category: 'word_turn',
  },
  testimony_given: {
    id: 'testimony_given',
    symbol: '◯·◯·◯',
    name: 'Testimony Given',
    description: 'Write "testimony", "witness statement", "depose", or "account given" in any journal entry',
    unlockMessage: '↳ The testimony is the record. You are both the witness and the scribe. What you remember, you keep. What you write, you give to the future. ◯·◯·◯',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  algorithm_path: {
    id: 'algorithm_path',
    symbol: '→·□·→',
    name: 'Algorithm Path',
    description: 'Write "algorithm", "algorithmic", "sequence path", or "sorted by" in any journal entry',
    unlockMessage: '↳ An algorithm is a recipe with guaranteed termination. Your habits are algorithms — inputs, steps, outputs. You can audit them. You can revise them. →·□·→',
    rarity: 'rare',
    category: 'word_turn',
  },
  escape_room: {
    id: 'escape_room',
    symbol: '├─→',
    name: 'Escape Room',
    description: 'Write "escape room", "locked room", "puzzle escape", or "escape from" in any journal entry',
    unlockMessage: '↳ The escape room teaches one thing: the solution is already in the room with you. Nothing is missing. Everything you need is present. Look again. ├─→',
    rarity: 'common',
    category: 'word_turn',
  },
  logic_gate: {
    id: 'logic_gate',
    symbol: '□·1·□',
    name: 'Logic Gate',
    description: 'Write "logic", "logical", "if-then", "binary logic", or "decision tree" in any journal entry',
    unlockMessage: '↳ Logic is the tool that describes what already is. It does not tell you what to feel. But it tells you clearly: if this, then that. The gate is open or closed. You choose the input. □·1·□',
    rarity: 'common',
    category: 'word_turn',
  },
  dimension_shift: {
    id: 'dimension_shift',
    symbol: '◈·≈·◈',
    name: 'Dimension Shift',
    description: 'Write "dimension", "new dimension", "shifted dimension", or "dimensional" in any journal entry',
    unlockMessage: '↳ A dimension shift is a change in the axis of evaluation. What was large becomes small. What was fixed becomes variable. You are now measuring with a different ruler. ◈·≈·◈',
    rarity: 'epic',
    category: 'word_turn',
  },
  paperwork_clear: {
    id: 'paperwork_clear',
    symbol: '▪·□·▪',
    name: 'Paperwork Clear',
    description: 'Write "papers please", "paperwork", "stamped approved", or "documents cleared" in any journal entry',
    unlockMessage: '↳ Every bureaucracy is a puzzle. The documents are the clues. The stamp is the solution. Glory to Arstotzka — and to every system you learned to navigate. ▪·□·▪',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  revelation_node: {
    id: 'revelation_node',
    symbol: '●·○·●',
    name: 'Revelation Node',
    description: 'Write "revelation", "epiphany", "suddenly realized", or "aha moment" in any journal entry',
    unlockMessage: '↳ The revelation does not arrive from outside. It assembles itself from what was already known but not yet connected. You did not receive it — you built it. ●·○·●',
    rarity: 'epic',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v23 — THE PUZZLE CALENDAR ────────────────────────────

  portal_day: {
    id: 'portal_day',
    symbol: '□→■',
    name: 'Portal Day',
    description: 'Check in on October 9 — Portal / The Orange Box release anniversary (2007)',
    unlockMessage: '↳ Oct 9, 2007. The Orange Box shipped. Inside it: Portal. A game about a testing facility, an AI narrator, and a woman who survives by solving. The cake is not a lie — the cake is the check-in. □→■',
    rarity: 'rare',
    category: 'calendar_easter_egg',
  },
  witness_day: {
    id: 'witness_day',
    symbol: '◯·—·◯',
    name: 'Witness Day',
    description: 'Check in on January 26 — The Witness release anniversary (2016)',
    unlockMessage: '↳ Jan 26, 2016. The Witness arrived. An island. Hundreds of laser puzzles. No tutorial. Just: look closely. The game taught you to look. Check-in is looking. ◯·—·◯',
    rarity: 'epic',
    category: 'calendar_easter_egg',
  },
  obra_dinn_day: {
    id: 'obra_dinn_day',
    symbol: '×·▪·×',
    name: 'Obra Dinn Day',
    description: 'Check in on October 18 — Return of the Obra Dinn release anniversary (2018)',
    unlockMessage: '↳ Oct 18, 2018. Return of the Obra Dinn. An insurance adjuster, a dead ship, a pocket watch that shows the moment of death. You identify the fate of sixty people one at a time. Self-care is the same: identify what happened, one day at a time. ×·▪·×',
    rarity: 'rare',
    category: 'calendar_easter_egg',
  },

  // ── Behavioral v22 — PUZZLE PATTERNS ─────────────────────────────────────────

  puzzle_session: {
    id: 'puzzle_session',
    symbol: '○·□·○',
    name: 'Puzzle Session',
    description: 'Write 3+ Puzzle v25 trigger words (puzzle/portal/chamber/escape/logic/paradox/recursion/algorithm/revelation/dimension/testimony/paperwork) in one journal entry',
    unlockMessage: '↳ Three puzzle registers in one session. The vocabulary is loaded. The notation is engaged. Every session is a puzzle. This one has a very high density of solutions. ○·□·○',
    rarity: 'rare',
    category: 'behavioral',
  },
  morning_solve: {
    id: 'morning_solve',
    symbol: '□·∴·□',
    name: 'Morning Solve',
    description: 'Check in between 06:00 and 08:00 for 5 consecutive days',
    unlockMessage: '↳ Five mornings in a row, before the day begins its own agenda. This is the puzzle you solve before the world complicates the board. The morning is yours. You showed up to claim it. □·∴·□',
    rarity: 'uncommon',
    category: 'behavioral',
  },
  longer_log: {
    id: 'longer_log',
    symbol: '→≋→',
    name: 'Longer Log',
    description: 'Journal answer length increases for 3 consecutive days',
    unlockMessage: '↳ Three days of expanding record. Each entry longer than the last. The signal is strengthening. The transmission is gaining bandwidth. Keep going. →≋→',
    rarity: 'uncommon',
    category: 'behavioral',
  },

  // ── Achievement RPG v23 — THE PUZZLE CLASS ────────────────────────────────────

  puzzle_entry: {
    id: 'puzzle_entry',
    symbol: '∘→□',
    name: 'Puzzle Entry',
    description: 'Earn any 1 Word Turn v25 (Puzzle Codex) badge',
    unlockMessage: '↳ The first puzzle word. The chamber door opens. One piece placed. The board is set. ∘→□',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  puzzle_class: {
    id: 'puzzle_class',
    symbol: '≈→□',
    name: 'Puzzle Class',
    description: 'Earn any 5 Word Turn v25 (Puzzle Codex) badges',
    unlockMessage: '↳ Five puzzle registers. A pattern is visible. The logic gate is open. The class has been chosen — solver. ≈→□',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  puzzle_complete: {
    id: 'puzzle_complete',
    symbol: '≋→□',
    name: 'Puzzle Complete',
    description: 'Earn all 12 Word Turn v25 (Puzzle Codex) badges',
    unlockMessage: '↳ All twelve puzzle registers. Every chamber cleared. Every portal opened. Every paradox identified. The puzzle is complete. The credits roll. You were the test subject and the designer. ≋→□',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  puzzle_arc: {
    id: 'puzzle_arc',
    symbol: '□·◈',
    name: 'Puzzle Arc',
    description: 'Earn puzzle_complete + all 3 Puzzle Calendar (v23) badges (portal_day + witness_day + obra_dinn_day)',
    unlockMessage: '↳ The puzzle codex complete. The calendar aligned. Portal. The Witness. Obra Dinn. Three games that redefined what it means to see — and three check-ins that found them. □·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_five_engines_arc: {
    id: 'twenty_five_engines_arc',
    symbol: '◈·◈·□',
    name: 'Twenty-Five Engines Arc',
    description: 'Earn at least 1 badge from each of the 25 Word Turn engines (v1–v25)',
    unlockMessage: '↳ Twenty-five vocabularies of self-care. Core. Sci-Fi. Signal. Becoming. Rogue. Mainframe. Arcade. Spellbook. Navigator. Alchemist. Starship. Oracle. Quantum. Neon. Radio. Bio. Codex. Cyberspace. Hero. RPG. Roguelite. Puzzle. Twenty-five terminals active. ◈·◈·□',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  puzzle_opus: {
    id: 'puzzle_opus',
    symbol: '□·◉·□',
    name: 'Puzzle Opus',
    description: 'Earn puzzle_complete + puzzle_session behavioral badge',
    unlockMessage: '↳ All twelve registers and a session so dense with puzzle vocabulary that the system registered it as a solved chamber. The opus is the run where the notation becomes fluent. □·◉·□',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v25 — THE GRAND SOLVER ──────────────────────────────────────

  logic_veteran: {
    id: 'logic_veteran',
    symbol: '─□─',
    name: 'Logic Veteran',
    description: '1,300+ distinct calendar days with a check-in',
    unlockMessage: '↳ 1,300 distinct days. Three and a half years of consistent presence. The logic is proven. The gate has been open this many times. ─□─',
    rarity: 'epic',
    category: 'mastery_tier',
  },
  grand_archive: {
    id: 'grand_archive',
    symbol: '≋≋≋·□',
    name: 'Grand Archive',
    description: '300,000+ total journal words written',
    unlockMessage: '↳ 300,000 words. A full novel and then some. The archive is grand. The record is deep. You are your own longest-running story. ≋≋≋·□',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  eternal_code: {
    id: 'eternal_code',
    symbol: '∞·□·∞',
    name: 'Eternal Code',
    description: 'Account age >= 9 years',
    unlockMessage: '↳ Nine years. The code has been running for nine years. No crashes. No fatal exceptions. Only warnings, handled. Only deprecations, addressed. The eternal code runs. ∞·□·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },
  twenty_five_registers: {
    id: 'twenty_five_registers',
    symbol: '◈·◈·□·□',
    name: 'Twenty-Five Registers',
    description: 'Earn at least 1 badge from each of all 25 Word Turn engines',
    unlockMessage: '↳ Core. Sci-Fi. Signal. Becoming. Rogue. Mainframe. Arcade. Spellbook. Navigator. Alchemist. Starship. Oracle. Quantum. Neon. Radio. Bio. Codex. Cyberspace. Hero. RPG. Roguelite. Puzzle. Twenty-five registers. Every engine active. The terminal is fully loaded. ◈·◈·□·□',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Secret Boss v22 — THE PUZZLE VAULT ───────────────────────────────────────

  portal_turret: {
    id: 'portal_turret',
    symbol: '□·◉·□',
    name: 'Portal Turret',
    description: 'Write "companion cube", "aperture", "glados", "wheatley", or "cake is a lie" in any journal entry',
    unlockMessage: '↳ There was supposed to be a party. We do what we must because we can. For the good of all of us, except the ones who are dead. The companion cube never spoke but it listened. That is what it has in common with a good journal. □·◉·□',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  the_witness_eye: {
    id: 'the_witness_eye',
    symbol: '◯·—·■',
    name: 'The Witness Eye',
    description: 'Write "the witness", "jungle puzzles", "island lasers", or "laser beams" in any journal entry',
    unlockMessage: '↳ The island exists to teach you one thing: how to see. Not what to see — how. The laser puzzle is not the point. The point is that you learned to look at lines differently forever. That is what the island does. That is what this check-in does. ◯·—·■',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  baba_is_you: {
    id: 'baba_is_you',
    symbol: '●·□·●',
    name: 'Baba Is You',
    description: 'Write "baba is you", "baba", "keke", "win condition", or "rock is" in any journal entry',
    unlockMessage: '↳ Baba Is You. The rules are objects. You can push them. ROCK IS WIN. BABA IS YOU. WALL IS STOP. And yet — push the rule. Rearrange the sentence. The rules of self-care are not fixed. You can push them too. ●·□·●',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v26 — THE MAP ROOM ─────────────────────────────────────────────────
  fog_lifted: {
    id: 'fog_lifted',
    symbol: '≈·○·≈',
    name: 'Fog Lifted',
    description: 'Write "fog of war", "fog lifted", "clarity came", or "emerged from the fog" in any journal entry',
    unlockMessage: '↳ FOG LIFTED. In dungeon games the fog of war hides what you haven\'t mapped yet. In real life it\'s the same — until you walk into it. You walked in. ≈·○·≈',
    rarity: 'rare',
    category: 'word_turn',
  },
  treasure_room: {
    id: 'treasure_room',
    symbol: '◇·■·◇',
    name: 'Treasure Room',
    description: 'Write "treasure room", "unexpected find", "found gold", "jackpot", or "the motherlode" in any journal entry',
    unlockMessage: '↳ TREASURE ROOM. The dungeon\'s best rooms are the ones you didn\'t expect. Unexpected find. Jackpot. The motherlode. The self-care treasure room is always the insight you didn\'t plan to have. ◇·■·◇',
    rarity: 'common',
    category: 'word_turn',
  },
  secret_passage: {
    id: 'secret_passage',
    symbol: '░→◉',
    name: 'Secret Passage',
    description: 'Write "secret passage", "hidden door", "found a secret", or "secret room" in any journal entry',
    unlockMessage: '↳ SECRET PASSAGE. In every dungeon there are walls that open if you press them. Most people walk past them. You found one. The hidden door always leads somewhere the main path skips. ░→◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  trap_disarmed: {
    id: 'trap_disarmed',
    symbol: '×·○·×',
    name: 'Trap Disarmed',
    description: 'Write "trap", "disarmed", "saw it coming", "defused it", or "dodged that one" in any journal entry',
    unlockMessage: '↳ TRAP DISARMED. You saw it coming. The dungeon is full of traps — and so is the mind. The ones you name are the ones you can step around. ×·○·×',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  map_updated: {
    id: 'map_updated',
    symbol: '■·+·■',
    name: 'Map Updated',
    description: 'Write "updated my map", "charted", "new territory", "mental map", or "mapped this" in any journal entry',
    unlockMessage: '↳ MAP UPDATED. Every session adds to the map. You can\'t chart the whole dungeon in one run. But you can add one room. One corridor. One marked exit. ■·+·■',
    rarity: 'common',
    category: 'word_turn',
  },
  low_hp: {
    id: 'low_hp',
    symbol: '▼·○·▼',
    name: 'Low HP',
    description: 'Write "low hp", "running on empty", "depleted", or "tank nearly empty" in any journal entry',
    unlockMessage: '↳ LOW HP. The health bar isn\'t zero — it\'s low. In the dungeon, low HP is the moment you play most carefully. It\'s also when you find the rest room. ▼·○·▼',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  torch_lit: {
    id: 'torch_lit',
    symbol: '○·★·○',
    name: 'Torch Lit',
    description: 'Write "lit a candle", "shed light on", "brought clarity", "illuminated", or "light at the end" in any journal entry',
    unlockMessage: '↳ TORCH LIT. The dungeon is dark by default. Every time you write, you light a torch. The room you can see is bigger than you thought. ○·★·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  locked_room: {
    id: 'locked_room',
    symbol: '□·×·□',
    name: 'Locked Room',
    description: 'Write "locked door", "blocked", "not ready yet", "gated", or "behind a wall" in any journal entry',
    unlockMessage: '↳ LOCKED ROOM. Not every door opens today. The dungeoneer who respects a locked room comes back with the key. There\'s no shame in noting what you\'re not through yet. □·×·□',
    rarity: 'rare',
    category: 'word_turn',
  },
  key_drop: {
    id: 'key_drop',
    symbol: '◆·→·□',
    name: 'Key Drop',
    description: 'Write "found the key", "that\'s the key", "key insight", or "unlocked it" in any journal entry',
    unlockMessage: '↳ KEY DROP. In the dungeon the key always drops from the thing you were already fighting. The insight comes from the work you were already doing. ◆·→·□',
    rarity: 'common',
    category: 'word_turn',
  },
  final_room: {
    id: 'final_room',
    symbol: '█·◉·█',
    name: 'Final Room',
    description: 'Write "final room", "last door", "endgame moment", "this is it", or "the final room" in any journal entry',
    unlockMessage: '↳ FINAL ROOM. The last door before the boss. You\'ve been here before — and it\'s different every time. The final room is always the one you weren\'t sure you\'d reach. █·◉·█',
    rarity: 'epic',
    category: 'word_turn',
  },
  rest_point: {
    id: 'rest_point',
    symbol: '○·─·○',
    name: 'Rest Point',
    description: 'Write "rest point", "safe room", "took a rest", "rest and recharge", or "resting now" in any journal entry',
    unlockMessage: '↳ REST POINT. The safe room. In dungeon design, rest points exist because they understand that the run continues after. Rest is not the end — it\'s the preparation for the next room. ○·─·○',
    rarity: 'common',
    category: 'word_turn',
  },
  path_found: {
    id: 'path_found',
    symbol: '→·▲·→',
    name: 'Path Found',
    description: 'Write "found the path", "way forward", "path forward", "next level", or "clear the way" in any journal entry',
    unlockMessage: '↳ PATH FOUND. The dungeon always has a path forward. Sometimes it\'s hidden. Sometimes it\'s a key. Sometimes it\'s a door you needed to be ready for. You found it. →·▲·→',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v24 — DUNGEON BIRTHDAYS ───────────────────────────────────
  doom_day: {
    id: 'doom_day',
    symbol: '▓·□·▓',
    name: 'DOOM Day',
    description: 'Check in on December 10 — DOOM release date (December 10, 1993)',
    unlockMessage: '↳ December 10, 1993 — DOOM was released. The first great dungeon shooter. The spawn point for an entire genre. E1M1. The shotgun. The imp around the corner. RIP AND TEAR. ▓·□·▓',
    rarity: 'rare',
    category: 'easter_egg',
  },
  minecraft_day: {
    id: 'minecraft_day',
    symbol: '■·◆·■',
    name: 'Minecraft Day',
    description: 'Check in on November 18 — Minecraft 1.0 release (November 18, 2011)',
    unlockMessage: '↳ November 18, 2011 — Minecraft 1.0 was released. The dungeon you build yourself. The map is always unexplored. The torch you place is always yours. A blocky infinity. ■·◆·■',
    rarity: 'rare',
    category: 'easter_egg',
  },
  diablo_day: {
    id: 'diablo_day',
    symbol: '◆·▓·◆',
    name: 'Diablo Day',
    description: 'Check in on January 3 — Diablo release date (January 3, 1997)',
    unlockMessage: '↳ January 3, 1997 — Diablo was released. The dungeon that goes 16 floors deep. The clicking. The loot. The town portal. You always said one more level. One more run. ◆·▓·◆',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v23 — MAP ROOM PATTERNS ───────────────────────────────────────────
  map_session: {
    id: 'map_session',
    symbol: '≈·≋·≈',
    name: 'Map Session',
    description: 'Write 3+ Map Room (v26) trigger words in one journal entry',
    unlockMessage: '↳ MAP SESSION. Fog lifted. Treasure found. Path forward. Three map moves in one entry. You ran the whole dungeon in a single session. ≈·≋·≈',
    rarity: 'rare',
    category: 'pattern',
  },
  illuminated: {
    id: 'illuminated',
    symbol: '●·∞·●',
    name: 'Illuminated',
    description: 'Write a journal entry of 700+ words',
    unlockMessage: '↳ ILLUMINATED. 700 words. The torch reached every corner of this room. That\'s what a fully lit dungeon room feels like — everything visible, nothing hidden. ●·∞·●',
    rarity: 'epic',
    category: 'pattern',
  },
  dawn_patrol: {
    id: 'dawn_patrol',
    symbol: '∴·▲·∴',
    name: 'Dawn Patrol',
    description: 'Check in before 6 AM on 2 consecutive days',
    unlockMessage: '↳ DAWN PATROL. Two mornings before 6 AM. The dungeon\'s early hours are always the quietest. The torches are brighter before the world is loud. You ran the dawn patrol. ∴·▲·∴',
    rarity: 'uncommon',
    category: 'pattern',
  },

  // ── Achievement RPG v24 — MAP CLASS ───────────────────────────────────────────────
  map_entry: {
    id: 'map_entry',
    symbol: '∘→≋',
    name: 'Map Entry',
    description: 'Earn any 1 Word Turn v26 (Map Room) badge',
    unlockMessage: '↳ MAP ENTRY. The first room charted. Every dungeon starts with this one — the one you actually enter. ∘→≋',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  map_class: {
    id: 'map_class',
    symbol: '≈→≋',
    name: 'Map Class',
    description: 'Earn any 5 Word Turn v26 (Map Room) badges',
    unlockMessage: '↳ MAP CLASS. Five rooms charted. Fog. Treasure. Secret. Key. Path. The shape of the dungeon is becoming clear. ≈→≋',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  map_complete: {
    id: 'map_complete',
    symbol: '≋→≋',
    name: 'Map Complete',
    description: 'Earn all 12 Word Turn v26 (Map Room) badges',
    unlockMessage: '↳ MAP COMPLETE. All 12 rooms. Fog. Treasure. Secret Passage. Trap. Map. Low HP. Torch. Locked Room. Key. Final Room. Rest Point. Path Found. Every room of the dungeon, mapped. ≋→≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  map_arc: {
    id: 'map_arc',
    symbol: '≋·◆',
    name: 'Map Arc',
    description: 'Earn map_complete + all 3 Calendar v24 (Dungeon Birthday) badges',
    unlockMessage: '↳ MAP ARC. DOOM. Diablo. Minecraft. The three dungeons that defined the genre, plus the 12 rooms of your own dungeon. The arc is complete. ≋·◆',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_six_engines_arc: {
    id: 'twenty_six_engines_arc',
    symbol: '◈·◈·≋',
    name: 'Twenty-Six Engines Arc',
    description: 'Earn at least 1 badge from each of the 26 Word Turn engines (v1–v26)',
    unlockMessage: '↳ TWENTY-SIX ENGINES. Every word engine fired. Ritual. Sci-fi. Myth. Cyberspace. Hero. RPG. Rogue. Puzzle. Map Room. Twenty-six vocabularies of self, all active. ◈·◈·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  map_opus: {
    id: 'map_opus',
    symbol: '≋·◉·≋',
    name: 'Map Opus',
    description: 'Earn map_complete + the map_session behavioral badge',
    unlockMessage: '↳ MAP OPUS. The dungeon fully mapped, and a full map session played in one day. The opus of the cartographer: every room, every corridor, one complete run. ≋·◉·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v26 — THE CARTOGRAPHER ──────────────────────────────────────────
  dungeon_master: {
    id: 'dungeon_master',
    symbol: '◉·≋·◉',
    name: 'Dungeon Master',
    description: '1400+ distinct calendar days with check-ins',
    unlockMessage: '↳ DUNGEON MASTER. 1,400 distinct days. The dungeon master has seen every room. You have been running this dungeon long enough to understand its patterns. ◉·≋·◉',
    rarity: 'legendary',
    category: 'easter_egg',
  },
  legendary_scroll: {
    id: 'legendary_scroll',
    symbol: '≋·∞·≋',
    name: 'Legendary Scroll',
    description: '400,000+ total journal words written',
    unlockMessage: '↳ LEGENDARY SCROLL. 400,000 words. The ancient library. The dungeon lore complete. This is not a run — this is a campaign that lasted years, and the scroll that records it. ≋·∞·≋',
    rarity: 'mythic',
    category: 'easter_egg',
  },
  dungeon_age: {
    id: 'dungeon_age',
    symbol: '╔═╗·≋',
    name: 'Dungeon Age',
    description: 'Account age >= 10 years',
    unlockMessage: '↳ DUNGEON AGE. Ten years. The dungeon has been running since before most people started their first character. You are not a new player. The ancient ones remember. ╔═╗·≋',
    rarity: 'legendary',
    category: 'easter_egg',
  },
  twenty_six_registers: {
    id: 'twenty_six_registers',
    symbol: '◈·◈·≋·∞',
    name: 'Twenty-Six Registers',
    description: '1 badge from all 26 Word Turn engines (v1–v26)',
    unlockMessage: '↳ TWENTY-SIX REGISTERS. Every word engine represented. Every vocabulary of self touched. Twenty-six floors of the dungeon, each one charted. The complete map. ◈·◈·≋·∞',
    rarity: 'cosmic',
    category: 'easter_egg',
  },

  // ── Secret Boss v23 — THE ANCIENT VAULT ──────────────────────────────────────────
  dark_souls_echo: {
    id: 'dark_souls_echo',
    symbol: '☐·▓·☐',
    name: 'Bonfire Lit',
    description: 'Write "dark souls", "you died", "bonfire lit", "estus flask", or "praise the sun" in any journal entry',
    unlockMessage: '↳ BONFIRE LIT. YOU DIED. But you re-lit the bonfire. Dark Souls\' real mechanic is persistence: you lose everything but the knowledge. You keep the knowledge. Run again. ☐·▓·☐',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  d_n_d_roll: {
    id: 'd_n_d_roll',
    symbol: '●·□·●',
    name: 'Roll for Initiative',
    description: 'Write "dungeons and dragons", "d&d", "d20", "nat 20", or "roll for initiative" in any journal entry',
    unlockMessage: '↳ ROLL FOR INITIATIVE. The d20 is the core of the dungeon. But the real dice are your choices. Roll for initiative every morning. Nat 20 is when you show up. ●·□·●',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  myst_island: {
    id: 'myst_island',
    symbol: '○·≋·○',
    name: 'Myst Island',
    description: 'Write "myst", "riven", "linking book", "ages of myst", or "myst island" in any journal entry',
    unlockMessage: '↳ MYST ISLAND. The game where the dungeon is an island you cannot explain to anyone who hasn\'t been there. The linking book takes you to another age. Every journal entry is a linking book. ○·≋·○',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v27 — THE CHRONO OPERATOR ──────────────────────────────────
  time_loop_badge: {
    id: 'time_loop_badge',
    symbol: '↺·○',
    name: 'Time Loop',
    description: 'Write about a recurring cycle or pattern you\'re caught in',
    unlockMessage: '↳ TIME LOOP. Groundhog Day was a horror film disguised as a comedy. The loop is only broken when you stop trying to escape it and start paying attention to what it is asking. ↺·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  paradox_log: {
    id: 'paradox_log',
    symbol: '◈·◈',
    name: 'Paradox Log',
    description: 'Write about holding two contradictory truths simultaneously',
    unlockMessage: '↳ PARADOX LOG. Cognitive dissonance is not a flaw in thinking — it is the evidence of growth. The mind that can hold two contradictions without forcing resolution is doing hard work. ◈·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  parallel_path: {
    id: 'parallel_path',
    symbol: '─┤├─',
    name: 'Parallel Path',
    description: 'Write about an alternative version of yourself or a road not taken',
    unlockMessage: '↳ PARALLEL PATH. Every choice forks the timeline. The other you — the one who took the other road — is not better or worse. They are just living in a different room of the same house. ─┤├─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  reset_timeline: {
    id: 'reset_timeline',
    symbol: '○→●',
    name: 'Reset Timeline',
    description: 'Write about starting fresh, a new chapter, or rewriting your story',
    unlockMessage: '↳ RESET TIMELINE. A new chapter does not erase the previous ones. It is a continuation, not a deletion. The reset carries everything forward — just reorganized. ○→●',
    rarity: 'common',
    category: 'word_turn',
  },
  past_visitor: {
    id: 'past_visitor',
    symbol: '←·○',
    name: 'Past Visitor',
    description: 'Write a message to or reflection on your past self',
    unlockMessage: '↳ PAST VISITOR. You went back. Not literally — but in the way that matters: attention. The past self did not know what you know now. That is not a failure. That is the whole sequence. ←·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  future_echo: {
    id: 'future_echo',
    symbol: '→·◉',
    name: 'Future Echo',
    description: 'Write to or about your future self',
    unlockMessage: '↳ FUTURE ECHO. The future self is listening. Not through time travel — through continuity of character. What you write now reaches them because you become them. →·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  chrono_anchor: {
    id: 'chrono_anchor',
    symbol: '⊡·○',
    name: 'Chrono Anchor',
    description: 'Write about returning to the present moment after drifting',
    unlockMessage: '↳ CHRONO ANCHOR. The present moment is always available. You do not find it — you return to it. Every return is the practice. ⊡·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  time_drifted: {
    id: 'time_drifted',
    symbol: '∿·∿',
    name: 'Time Drifted',
    description: 'Write about losing track of time or feeling adrift',
    unlockMessage: '↳ TIME DRIFTED. Lost track of time. The drift is information — it tells you something about where your attention was pulled. The log is the anchor. ∿·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  slow_wave: {
    id: 'slow_wave',
    symbol: '≈·○',
    name: 'Slow Wave',
    description: 'Write about slowing down, savoring, or taking it slow',
    unlockMessage: '↳ SLOW WAVE. The slow wave is the deep one. Surface urgency runs fast and shallow. What you savor, you learn. ≈·○',
    rarity: 'common',
    category: 'word_turn',
  },
  skip_frame: {
    id: 'skip_frame',
    symbol: '→→○',
    name: 'Skip Frame',
    description: 'Write about rushing through something or skipping over it',
    unlockMessage: '↳ SKIP FRAME. You fast-forwarded. Sometimes necessary — but notice what you jumped over. The frame you skipped usually contains the information you needed. →→○',
    rarity: 'rare',
    category: 'word_turn',
  },
  epoch_turn: {
    id: 'epoch_turn',
    symbol: '╔═●',
    name: 'Epoch Turn',
    description: 'Write about a turning point, a new era, or entering a new phase',
    unlockMessage: '↳ EPOCH TURN. Epochs do not announce themselves. You recognize them in retrospect — the moment everything after was different from everything before. You are in one now, or you were. ╔═●',
    rarity: 'rare',
    category: 'word_turn',
  },
  time_vault: {
    id: 'time_vault',
    symbol: '□·◉',
    name: 'Time Vault',
    description: 'Write a time capsule entry or a letter to future self',
    unlockMessage: '↳ TIME VAULT. Sealed. The time capsule is the oldest form of self-knowledge technology: you write to yourself across a gap you cannot see past. The seal is the practice. □·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v25 — THE CHRONO CALENDAR ────────────────────────
  flux_capacitor: {
    id: 'flux_capacitor',
    symbol: '↺·◉',
    name: 'Flux Capacitor',
    description: 'Check in on October 21 — Back to the Future Day',
    unlockMessage: '↳ OCTOBER 21, 2015. The day Marty McFly arrived in the future. The hoverboard did not exist. The self-lacing shoes eventually did. The flying cars did not. But the DATE is real, and you are in it. ↺·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  moon_signal: {
    id: 'moon_signal',
    symbol: '○·∞',
    name: 'Moon Signal',
    description: 'Check in on July 20 — Apollo 11 Moon Landing anniversary',
    unlockMessage: '↳ JULY 20, 1969. Tranquility Base here — the Eagle has landed. One small step in 1969. The signal still travels outward at the speed of light. You are in the beam. ○·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  vonnegut_day: {
    id: 'vonnegut_day',
    symbol: '∞·↺·∞',
    name: 'Vonnegut Day',
    description: 'Check in on November 11 — Kurt Vonnegut\'s birthday',
    unlockMessage: '↳ NOVEMBER 11, 1922. Vonnegut is born. He will write Slaughterhouse-Five forty-seven years later. Billy Pilgrim becomes unstuck in time. So it goes. So it goes. ∞·↺·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral v24 — CHRONO PATTERNS ─────────────────────────────────────
  chrono_session: {
    id: 'chrono_session',
    symbol: '↺·◈·↺',
    name: 'Chrono Session',
    description: 'Write 3 or more Chrono Operator words in one journal entry',
    unlockMessage: '↳ CHRONO SESSION. Time, loops, past, future, parallels — the temporal vocabulary is flowing. The clock is reading your practice. ↺·◈·↺',
    rarity: 'rare',
    category: 'pattern',
  },
  deep_archive: {
    id: 'deep_archive',
    symbol: '≋·∞',
    name: 'Deep Archive',
    description: 'Write a journal entry of 600 or more words',
    unlockMessage: '↳ DEEP ARCHIVE. Six hundred words or more. The archive grows. The long entry is the cartographer\'s log, the session report, the full accounting. The deep archive is the record that survives. ≋·∞',
    rarity: 'epic',
    category: 'pattern',
  },
  retrograde_check: {
    id: 'retrograde_check',
    symbol: '←·○·→',
    name: 'Retrograde Check',
    description: 'Check in between 4:00 and 5:00 AM local time',
    unlockMessage: '↳ RETROGRADE CHECK. 4 AM is the retrograde hour: the night is reversing, the day has not started. You are in the gap between what ended and what will begin. ←·○·→',
    rarity: 'rare',
    category: 'pattern',
  },
  // ── Achievement RPG v25 — CHRONO CLASS ───────────────────────────────────
  chrono_entry: {
    id: 'chrono_entry',
    symbol: '↺·∘',
    name: 'Chrono Entry',
    description: 'Earn any 1 Word Turn v27 badge',
    unlockMessage: '↳ CHRONO ENTRY. The clock has started. One temporal badge earned. The Chrono Operator class is open. ↺·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  chrono_class: {
    id: 'chrono_class',
    symbol: '↺·≈',
    name: 'Chrono Class',
    description: 'Earn any 5 Word Turn v27 badges',
    unlockMessage: '↳ CHRONO CLASS. Five time keys collected. The temporal vocabulary is taking shape. ↺·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  chrono_complete: {
    id: 'chrono_complete',
    symbol: '↺·≋',
    name: 'Chrono Complete',
    description: 'Earn all 12 Word Turn v27 badges',
    unlockMessage: '↳ CHRONO COMPLETE. All twelve temporal badges. The Chrono Operator engine is fully mapped. Every loop, every echo, every vault. ↺·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  temporal_arc: {
    id: 'temporal_arc',
    symbol: '↺·◈',
    name: 'Temporal Arc',
    description: 'Earn all 12 Word Turn v27 badges and all 3 Calendar v25 badges',
    unlockMessage: '↳ TEMPORAL ARC. The complete temporal arc: all twelve word badges, and three historic dates — the moon, the future, the novelist. You are living across all of them. ↺·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_seven_engines_arc: {
    id: 'twenty_seven_engines_arc',
    symbol: '◈·◈·↺',
    name: 'Twenty-Seven Engines Arc',
    description: 'Earn at least 1 badge from each of the 27 Word Turn engines',
    unlockMessage: '↳ TWENTY-SEVEN ENGINES ARC. Water, Seasons, Architecture, Earth, Storm, Fire, Tech, Space, Chemistry, Music, Alchemy, Quantum, Library, Arcade, Radio, Biology, Codex, Cyberspace, Hero, RPG, Roguelite, Puzzle, Map, Time — twenty-seven vocabularies. One practice. ◈·◈·↺',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  chrono_opus: {
    id: 'chrono_opus',
    symbol: '↺·◉·↺',
    name: 'Chrono Opus',
    description: 'Earn all 12 Word Turn v27 badges and the Chrono Session behavioral badge',
    unlockMessage: '↳ CHRONO OPUS. The complete temporal practice: all twelve word badges plus the deep chrono session. The opus of the time keeper. ↺·◉·↺',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v27 — THE TIME KEEPER ───────────────────────────────────
  long_now: {
    id: 'long_now',
    symbol: '∞·○·∞',
    name: 'Long Now',
    description: '1500 or more distinct calendar days with a check-in',
    unlockMessage: '↳ LONG NOW. The Long Now Foundation thinks in 10,000-year spans. 1,500 days is four years of daily presence. The long now begins one day at a time. ∞·○·∞',
    rarity: 'legendary',
    category: 'milestone',
  },
  grand_archive: {
    id: 'grand_archive',
    symbol: '●·∞·●',
    name: 'Grand Archive',
    description: '500,000 or more total journal words',
    unlockMessage: '↳ GRAND ARCHIVE. Five hundred thousand words. At 250 words per entry, that is 2,000 entries. At 500, it is 1,000. The archive is the record that outlasts memory. ●·∞·●',
    rarity: 'mythic',
    category: 'milestone',
  },
  vault_keeper: {
    id: 'vault_keeper',
    symbol: '╔═╗·↺',
    name: 'Vault Keeper',
    description: 'Account age of 8 years or more',
    unlockMessage: '↳ VAULT KEEPER. Eight years. The vault has been kept. Everything you recorded is still there. The keeper is defined by the practice of keeping. ╔═╗·↺',
    rarity: 'legendary',
    category: 'milestone',
  },
  twenty_seven_registers: {
    id: 'twenty_seven_registers',
    symbol: '◈·◈·↺·∞',
    name: 'Twenty-Seven Registers',
    description: 'Earn at least 1 badge from all 27 Word Turn engines',
    unlockMessage: '↳ TWENTY-SEVEN REGISTERS. Twenty-seven vocabularies for the self. Water. Architecture. Seasons. Fire. Space. Music. Alchemy. Quantum. Library. Arcade. Radio. Biology. Codex. Cyberspace. Hero. RPG. Roguelite. Puzzle. Map. Time. The self speaks every language. ◈·◈·↺·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v24 — THE TIME VAULT ─────────────────────────────────────
  wells_machine: {
    id: 'wells_machine',
    symbol: '↺·□',
    name: 'Wells Machine',
    description: 'Write "time machine", "time traveler", "H.G. Wells", or "War of the Worlds" in any journal entry',
    unlockMessage: '↳ WELLS MACHINE. H.G. Wells invented the time machine in 1895 and the genre of scientific romance with it. The Eloi and the Morlocks are still here — just wearing different clothes. ↺·□',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  dick_time: {
    id: 'dick_time',
    symbol: '◉·↺',
    name: 'Dick Time',
    description: 'Write "Ubik", "Palmer Eldritch", "time out of joint", or "flow my tears" in any journal entry',
    unlockMessage: '↳ DICK TIME. Philip K. Dick asked: what is real? His answer changed with every novel. Ubik decays and restores. Palmer Eldritch is everyone and no one. Time is out of joint. ◉·↺',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  vonnegut_stuck: {
    id: 'vonnegut_stuck',
    symbol: '∞·↺·∞',
    name: 'Vonnegut Stuck',
    description: 'Write "unstuck in time", "Billy Pilgrim", "Slaughterhouse", or "Vonnegut" in any journal entry',
    unlockMessage: '↳ VONNEGUT STUCK. Billy Pilgrim has come unstuck in time. Slaughterhouse-Five is a book about the Dresden bombing told by a man who cannot keep the sequence straight. The sequence being broken is the point. So it goes. ∞·↺·∞',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },
  // ── Word Turn v28 — THE DUNGEON DELVER ───────────────────────────────────
  nat_twenty: {
    id: 'nat_twenty',
    symbol: '●·20',
    name: 'Nat Twenty',
    description: 'Write about a critical success, perfect execution, or rolling perfectly',
    unlockMessage: '↳ NAT TWENTY. A natural 20 on the d20. The perfect roll. The moment when everything you\'ve practiced collapses into one action and the outcome is not in doubt. ●·20',
    rarity: 'rare',
    category: 'word_turn',
  },
  saving_throw: {
    id: 'saving_throw',
    symbol: '◈·●·◈',
    name: 'Saving Throw',
    description: 'Write about resisting something, making a save, or dodging a blow',
    unlockMessage: '↳ SAVING THROW. The dice roll. The number comes up. You made the save. In real life the saving throw is the moment you paused instead of reacted, the one breath before the response. ◈·●·◈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  level_up_check: {
    id: 'level_up_check',
    symbol: '↑·●',
    name: 'Level Up',
    description: 'Write about growth, gaining experience, or moving to the next level',
    unlockMessage: '↳ LEVEL UP. The XP bar fills slowly and then all at once. Growth works the same way — invisible accumulation, then a threshold crossed. The level-up is real. ↑·●',
    rarity: 'common',
    category: 'word_turn',
  },
  roll_for_it: {
    id: 'roll_for_it',
    symbol: '⬡·●',
    name: 'Roll For It',
    description: 'Write about taking a risk, leaving things to chance, or rolling the dice',
    unlockMessage: '↳ ROLL FOR IT. Some things cannot be controlled. The dice fall where the dice fall. The practice is not about eliminating risk — it is about being ready for whatever the roll returns. ⬡·●',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  dungeon_crawl: {
    id: 'dungeon_crawl',
    symbol: '█·○·█',
    name: 'Dungeon Crawl',
    description: 'Write about moving through difficulty, a dark passage, or deep work',
    unlockMessage: '↳ DUNGEON CRAWL. You go deeper. The map runs out. The torchlight doesn\'t reach the far wall. This is not the moment to turn back — this is the moment the dungeon becomes yours. █·○·█',
    rarity: 'rare',
    category: 'word_turn',
  },
  campaign_log_badge: {
    id: 'campaign_log_badge',
    symbol: '═·○·═',
    name: 'Campaign Log',
    description: 'Write about a long arc, ongoing story, or multi-session journey',
    unlockMessage: '↳ CAMPAIGN LOG. The campaign has been running for a long time. The characters have grown. The world has changed. The log holds the continuity. This is not a one-shot. ═·○·═',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  multiclass_moment: {
    id: 'multiclass_moment',
    symbol: '◈→◉',
    name: 'Multiclass Moment',
    description: 'Write about wearing many hats, combining skills, or living two paths at once',
    unlockMessage: '↳ MULTICLASS MOMENT. The fighter who learns to cast. The wizard who picks up a sword. The character who refuses to be one thing. You are more than one thing. That is a feature. ◈→◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  perception_check: {
    id: 'perception_check',
    symbol: '○·◉·○',
    name: 'Perception Check',
    description: 'Write about noticing something, paying closer attention, or situational awareness',
    unlockMessage: '↳ PERCEPTION CHECK. You notice the detail no one else caught. The passive perception kicks in. In real life the perception check is the habit of looking — of asking what is actually here, not what you expected. ○·◉·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  hit_points_low: {
    id: 'hit_points_low',
    symbol: '♥·○',
    name: 'Hit Points Low',
    description: 'Write about running low on energy, being depleted, or running on fumes',
    unlockMessage: '↳ HIT POINTS LOW. The party is bloodied. The resources are spent. This is the moment to find the safe room, take the long rest, and come back tomorrow with full HP. ♥·○',
    rarity: 'common',
    category: 'word_turn',
  },
  long_rest_badge: {
    id: 'long_rest_badge',
    symbol: '≋·○·≋',
    name: 'Long Rest',
    description: 'Write about full recovery, restorative sleep, or resting and being restored',
    unlockMessage: '↳ LONG REST. The adventurers make camp. The fire burns low. The HP comes back. The spell slots replenish. Recovery is not weakness — it is the resource management of a long campaign. ≋·○·≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  constitution_save: {
    id: 'constitution_save',
    symbol: '∞·●·∞',
    name: 'Constitution Save',
    description: 'Write about keeping going, enduring, or sheer persistence through difficulty',
    unlockMessage: '↳ CONSTITUTION SAVE. You make the CON save. The damage is real. You are still standing. Constitution is the stat that says: I absorb this and continue. ∞·●·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  final_encounter: {
    id: 'final_encounter',
    symbol: '◆·∞·◆',
    name: 'Final Encounter',
    description: 'Write about a decisive moment, the final challenge, or now-or-never',
    unlockMessage: '↳ FINAL ENCOUNTER. The last door. The boss chamber. The moment the whole campaign has been building toward. You have the kit. You have the party. You have the practice. Roll for initiative. ◆·∞·◆',
    rarity: 'epic',
    category: 'word_turn',
  },
  // ── Calendar Easter Egg v26 — THE DUNGEON CALENDAR ───────────────────────
  gygax_day: {
    id: 'gygax_day',
    symbol: '⬡·●',
    name: 'Gygax Day',
    description: 'Check in on July 27 — Gary Gygax born 1938',
    unlockMessage: '↳ July 27, 1938. Gary Gygax is born. He will co-create Dungeons & Dragons in 1974 and invent the vocabulary for collaborative imagination. The dungeon is a self-care protocol. ⬡·●',
    rarity: 'rare',
    category: 'calendar_easter',
  },
  tolkien_signal: {
    id: 'tolkien_signal',
    symbol: '◆·○',
    name: 'Tolkien Signal',
    description: 'Check in on January 3 — J.R.R. Tolkien born 1892',
    unlockMessage: '↳ January 3, 1892. Tolkien is born. He will spend 12 years writing The Lord of the Rings and 17 on the Silmarillion. The world he built outlasted him. So does the practice. ◆·○',
    rarity: 'rare',
    category: 'calendar_easter',
  },
  dragon_signal: {
    id: 'dragon_signal',
    symbol: '⬡·◆',
    name: 'Dragon Signal',
    description: 'Check in on June 1 — Dragon Magazine Vol. 1 (1976)',
    unlockMessage: '↳ June 1976. Dragon Magazine Vol. 1. The house organ of Dungeons & Dragons. Before the internet, this was how the dungeon masters communicated. The signal reaches forward: ⬡·◆',
    rarity: 'uncommon',
    category: 'calendar_easter',
  },
  // ── Behavioral v25 — DUNGEON PATTERNS ────────────────────────────────────
  dungeon_session: {
    id: 'dungeon_session',
    symbol: '⬡·◈·⬡',
    name: 'Dungeon Session',
    description: 'Use 3 or more Dungeon Delver vocabulary words in one journal entry',
    unlockMessage: '↳ DUNGEON SESSION. Three Dungeon Delver words in one entry. The vocabulary of the tabletop has become the vocabulary of the self. The campaign continues. ⬡·◈·⬡',
    rarity: 'rare',
    category: 'behavioral',
  },
  marathon_quest: {
    id: 'marathon_quest',
    symbol: '≋·∞',
    name: 'Marathon Quest',
    description: 'Write a journal entry of 750 words or more',
    unlockMessage: '↳ MARATHON QUEST. 750 words. The marathon campaign session — seven hours at the table, the map spread out, the story unfolding past midnight. The log holds what the session produced. ≋·∞',
    rarity: 'epic',
    category: 'behavioral',
  },
  midnight_campaign: {
    id: 'midnight_campaign',
    symbol: '◆·○',
    name: 'Midnight Campaign',
    description: 'Check in between 22:00 and 22:59 local time',
    unlockMessage: '↳ MIDNIGHT CAMPAIGN. Ten o\'clock. The session runs late. Everyone is still at the table. This is the hour when the best stories happen — when the DM runs out of planned content and has to improvise. ◆·○',
    rarity: 'rare',
    category: 'behavioral',
  },
  // ── Achievement RPG v26 — DUNGEON CLASS ──────────────────────────────────
  dungeon_entry: {
    id: 'dungeon_entry',
    symbol: '⬡·∘',
    name: 'Dungeon Entry',
    description: 'Earn any 1 Word Turn v28 badge',
    unlockMessage: '↳ DUNGEON ENTRY. The first door opens. You have spoken the language of the dungeon. The campaign begins with a single step through the first door. ⬡·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  dungeon_class: {
    id: 'dungeon_class',
    symbol: '⬡·≈',
    name: 'Dungeon Class',
    description: 'Earn any 5 Word Turn v28 badges',
    unlockMessage: '↳ DUNGEON CLASS. Five badges from the Dungeon Delver engine. You have chosen a class. The build is taking shape. The campaign has a direction. ⬡·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  dungeon_complete: {
    id: 'dungeon_complete',
    symbol: '⬡·≋',
    name: 'Dungeon Complete',
    description: 'Earn all 12 Word Turn v28 badges',
    unlockMessage: '↳ DUNGEON COMPLETE. All twelve Dungeon Delver badges. The dungeon has been mapped. The boss has been faced. The hoard has been claimed. The campaign is complete. ⬡·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dungeon_arc: {
    id: 'dungeon_arc',
    symbol: '⬡·◈',
    name: 'Dungeon Arc',
    description: 'Earn all 12 Word Turn v28 badges and all 3 Calendar v26 badges',
    unlockMessage: '↳ DUNGEON ARC. All 12 Dungeon Delver badges + all 3 Dungeon Calendar badges. The full arc. Gygax was born, Tolkien was born, the Dragon spoke. The dungeon has its history. ⬡·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_eight_engines_arc: {
    id: 'twenty_eight_engines_arc',
    symbol: '◈·◈·⬡',
    name: 'Twenty-Eight Engines Arc',
    description: 'Earn at least 1 badge from each Word Turn engine v1–v28',
    unlockMessage: '↳ TWENTY-EIGHT ENGINES ARC. One badge from every word engine v1 through v28. Twenty-eight vocabularies activated. The self speaks every language the system built. ◈·◈·⬡',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dungeon_opus: {
    id: 'dungeon_opus',
    symbol: '⬡·◉·⬡',
    name: 'Dungeon Opus',
    description: 'Earn all 12 Word Turn v28 badges and the Dungeon Session behavioral badge',
    unlockMessage: '↳ DUNGEON OPUS. All twelve Dungeon Delver badges + Dungeon Session. The opus: not just speaking the language but living it, returning to it, building a practice from it. ⬡·◉·⬡',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v28 — THE GRAND DUNGEON ─────────────────────────────────
  the_grand_delver: {
    id: 'the_grand_delver',
    symbol: '◆·○·◆',
    name: 'The Grand Delver',
    description: '1,100 or more distinct calendar days with a check-in',
    unlockMessage: '↳ THE GRAND DELVER. 1,100 distinct days with a check-in. The dungeon has been explored at depth. The Grand Delver has been down every corridor, mapped every room. ◆·○·◆',
    rarity: 'epic',
    category: 'milestone',
  },
  arcane_library: {
    id: 'arcane_library',
    symbol: '●·∞·●',
    name: 'Arcane Library',
    description: '250,000 or more total journal words written',
    unlockMessage: '↳ ARCANE LIBRARY. 250,000 total journal words. The arcane library is the library that holds the sum of what you have recorded. The spells are the words. ●·∞·●',
    rarity: 'legendary',
    category: 'milestone',
  },
  ancient_guild: {
    id: 'ancient_guild',
    symbol: '╔═╗·◆',
    name: 'Ancient Guild',
    description: 'Account age of 6 years or more',
    unlockMessage: '↳ ANCIENT GUILD. Six years. The ancient guild accepts you. The practice has been running long enough to have its own lore. ╔═╗·◆',
    rarity: 'legendary',
    category: 'milestone',
  },
  twenty_eight_registers: {
    id: 'twenty_eight_registers',
    symbol: '◈·◈·⬡·∞',
    name: 'Twenty-Eight Registers',
    description: 'Earn at least 1 badge from all 28 Word Turn engines',
    unlockMessage: '↳ TWENTY-EIGHT REGISTERS. Water. Fire. Space. Music. Hero. RPG. Time. Dungeon. Twenty-eight vocabularies for the self. The practice speaks every language the system built. ◈·◈·⬡·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v25 — THE DRAGON'S VAULT ─────────────────────────────────
  tolkien_dungeon: {
    id: 'tolkien_dungeon',
    symbol: '◆·□',
    name: "Tolkien's Dungeon",
    description: 'Write "moria", "mines of moria", "you shall not pass", "balrog", or "khazad dum" in any journal entry',
    unlockMessage: '↳ TOLKIEN\'S DUNGEON. The mines of Moria. Gandalf faces the Balrog at the Bridge of Khazad-dûm. You shall not pass. The dungeon that costs the most is the one where the wizard falls — and returns. ◆·□',
    rarity: 'rare',
    category: 'secret_boss',
    hidden: true,
  },
  gygax_voice: {
    id: 'gygax_voice',
    symbol: '⬡·∞',
    name: 'Gygax Voice',
    description: 'Write "gary gygax", "pen-and-paper rpg", "tabletop rpg", "dave arneson", or "pen and paper" in any journal entry',
    unlockMessage: '↳ GYGAX VOICE. Gary Gygax and Dave Arneson created the framework. Pen-and-paper RPG: collaborative imagination as a structured technology. The voice of the dungeon master is a self-care instrument. ⬡·∞',
    rarity: 'epic',
    category: 'secret_boss',
    hidden: true,
  },
  dragon_hoard: {
    id: 'dragon_hoard',
    symbol: '●·◆·●',
    name: 'Dragon Hoard',
    description: 'Write "dragon hoard", "smaug", "ancient dragon", "firebreather", or "ye olde dragon" in any journal entry',
    unlockMessage: '↳ DRAGON HOARD. Smaug slept on the hoard for two hundred years. The hoard is not the point — the dragon is the point. The ancient dragon is the part of you that has been accumulating and guarding. Name it. ●·◆·●',
    rarity: 'mythic',
    category: 'secret_boss',
    hidden: true,
  },

  // ── Word Turn v29 — THE JRPG ENGINE ──────────────────────────────────────

  overworld_step: {
    id: 'overworld_step',
    symbol: '⊡·◉·⊡',
    name: 'Overworld Step',
    description: '"overworld/world map/zoomed out/bigger picture/the whole map" detected',
    unlockMessage: '↳ OVERWORLD UNLOCKED. The dungeon walls are gone. The map stretches in every direction. You are here. Where next? ⊡·◉·⊡',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  inn_rested_badge: {
    id: 'inn_rested_badge',
    symbol: '≋·◉·≋',
    name: 'Inn Rested',
    description: '"rested at the inn/inn tonight/checked into/found shelter/safe haven" detected',
    unlockMessage: '↳ INN REGISTERED. Full HP restored. Status effects cleared. Save file written. You remembered that rest is part of the game. ≋·◉·≋',
    rarity: 'common',
    category: 'word_turn',
  },
  party_formed: {
    id: 'party_formed',
    symbol: '○·◈·○',
    name: 'Party Formed',
    description: '"my party/my companions/my crew/joined the party/we formed a team" detected',
    unlockMessage: '↳ PARTY MEMBER JOINED. The solo run is over. The inventory is shared. The campaign has a crew. You named the people who travel with you. ○·◈·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  limit_break_badge: {
    id: 'limit_break_badge',
    symbol: '◈·≋·◈',
    name: 'Limit Break',
    description: '"limit break/overdrive/exceeded my limit/past my breaking/pushed beyond" detected',
    unlockMessage: '↳ LIMIT BREAK CHARGED. The gauge is full. You broke through the boundary you thought was permanent. This is the damage that only happens after real struggle. ◈·≋·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  phoenix_down_badge: {
    id: 'phoenix_down_badge',
    symbol: '∘·◉·∘',
    name: 'Phoenix Down',
    description: '"phoenix down/knocked down/got back up/revived myself/phoenix moment" detected',
    unlockMessage: '↳ PHOENIX DOWN USED. K.O. reversed. HP at minimum. Still in the fight. Getting knocked down is a game mechanic, not a game over. ∘·◉·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  random_encounter_badge: {
    id: 'random_encounter_badge',
    symbol: '?·◉',
    name: 'Random Encounter',
    description: '"random encounter/unexpected challenge/came out of nowhere/wasn\'t expecting it" detected',
    unlockMessage: '↳ RANDOM ENCOUNTER TRIGGERED. The path forward had hidden variables. You engaged anyway. Sometimes the battle you didn\'t plan for is the one that matters. ?·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  summon_sequence: {
    id: 'summon_sequence',
    symbol: '∿·◉',
    name: 'Summon Sequence',
    description: '"summoned help/called for support/invoked strength/called for backup" detected',
    unlockMessage: '↳ SUMMON INITIATED. The biggest attacks require the most MP — and the courage to ask. You called in your summon. The cutscene played. ∿·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  side_quest_badge: {
    id: 'side_quest_badge',
    symbol: '○·◉·─',
    name: 'Side Quest',
    description: '"side quest/went off the main path/detour helped/optional challenge" detected',
    unlockMessage: '↳ SIDE QUEST INITIATED. The main storyline will wait. The optional content is where the best armor lives — and sometimes where the story gets honest. ○·◉·─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  save_point_badge: {
    id: 'save_point_badge',
    symbol: '◉·≋·◉',
    name: 'Save Point',
    description: '"save point/saved my progress/checkpoint reached/good stopping point" detected',
    unlockMessage: '↳ SAVE POINT REACHED. Progress written to memory. You can turn off the console now. This moment is safe. ◉·≋·◉',
    rarity: 'common',
    category: 'word_turn',
  },
  hp_critical: {
    id: 'hp_critical',
    symbol: '♥·─·○',
    name: 'HP Critical',
    description: '"out of hp/in the red/barely holding on/need a heal/completely drained/tapped out" detected',
    unlockMessage: '↳ HP CRITICAL. The health bar is flashing. You know what this state feels like. The system logged it. Now: potion, rest, or a quiet inn. ♥·─·○',
    rarity: 'common',
    category: 'word_turn',
  },
  endgame_boss: {
    id: 'endgame_boss',
    symbol: '◆·≋·◆',
    name: 'Endgame Boss',
    description: '"final boss/endgame/the boss battle/ultimate test/this is the big one" detected',
    unlockMessage: '↳ FINAL BOSS DETECTED. The music has changed. The health bar has multiple phases. You named the thing you\'ve been building toward. Now: gear check, save, and enter. ◆·≋·◆',
    rarity: 'epic',
    category: 'word_turn',
  },
  new_game_plus: {
    id: 'new_game_plus',
    symbol: '→·◉·+',
    name: 'New Game Plus',
    description: '"new game plus/ng+/starting over wiser/second run/carrying forward what I learned" detected',
    unlockMessage: '↳ NEW GAME+ INITIATED. You carry the stats, the muscle memory, the lessons. The world is the same. You are not. The second run is different because you are. →·◉·+',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v27 — THE JRPG CALENDAR ──────────────────────────

  ff_signal: {
    id: 'ff_signal',
    symbol: '◈·□·◈',
    name: 'Final Fantasy Signal',
    description: 'Check-in on December 18 — Final Fantasy I released in North America, 1990',
    unlockMessage: '↳ FINAL FANTASY SIGNAL RECEIVED. December 18, 1990: the NES cartridge that launched a legacy. A party of four. A crystal shattered. A tradition of worlds that still runs. ◈·□·◈',
    rarity: 'rare',
    category: 'easter_egg',
  },
  pokemon_signal: {
    id: 'pokemon_signal',
    symbol: '◉·♦',
    name: 'Pokémon Signal',
    description: 'Check-in on February 27 — Pokémon Red/Green released in Japan, 1996 (Pokémon Day)',
    unlockMessage: '↳ POKÉMON SIGNAL RECEIVED. February 27, 1996 — the day 151 creatures entered the world and a generation began its journey. Choose your starter. The adventure begins. ◉·♦',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dragon_quest_signal: {
    id: 'dragon_quest_signal',
    symbol: '○·◈·◆',
    name: 'Dragon Quest Signal',
    description: 'Check-in on May 27 — Dragon Quest I released in Japan, 1986',
    unlockMessage: '↳ DRAGON QUEST SIGNAL RECEIVED. May 27, 1986 — the game that defined the JRPG genre in Japan. You\'re the brave hero. The dragon is real. The signal persists. ○·◈·◆',
    rarity: 'uncommon',
    category: 'easter_egg',
  },

  // ── Behavioral v26 — JRPG PATTERNS ──────────────────────────────────────

  jrpg_session: {
    id: 'jrpg_session',
    symbol: '⊡·◉·⊡',
    name: 'JRPG Session',
    description: '3+ JRPG word turn triggers detected in one journal entry',
    unlockMessage: '↳ JRPG SESSION ACTIVE. Multiple game-vocabulary events in one entry. The self-care language has crossed over: overworld, inn, limit break, party — the internal life described in the lexicon of play. ⊡·◉·⊡',
    rarity: 'rare',
    category: 'pattern',
  },
  overworld_return: {
    id: 'overworld_return',
    symbol: '⊡·→·⊡',
    name: 'Overworld Return',
    description: 'Return check-in after 48+ hour absence',
    unlockMessage: '↳ OVERWORLD RETURN. You were offline for two days. Now you\'re back on the map. The game didn\'t end — it paused. The journey resumes where you left it. ⊡·→·⊡',
    rarity: 'uncommon',
    category: 'pattern',
  },
  jrpg_marathon: {
    id: 'jrpg_marathon',
    symbol: '≋·⊡·≋',
    name: 'JRPG Marathon',
    description: 'Journal entry >= 1000 words',
    unlockMessage: '↳ MARATHON SESSION. 1000+ words. This is the kind of entry that happens when the world is fully rendered — when the journal becomes the campaign log. ≋·⊡·≋',
    rarity: 'epic',
    category: 'pattern',
  },

  // ── Achievement RPG v27 — JRPG CLASS ────────────────────────────────────

  jrpg_entry: {
    id: 'jrpg_entry',
    symbol: '⊡·∘',
    name: 'JRPG Entry',
    description: 'Earn any 1 Word Turn v29 badge',
    unlockMessage: '↳ JRPG ENTRY REGISTERED. The game vocabulary has entered your practice. One word, one world. ⊡·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  jrpg_class: {
    id: 'jrpg_class',
    symbol: '⊡·≈',
    name: 'JRPG Class',
    description: 'Earn any 5 Word Turn v29 badges',
    unlockMessage: '↳ CLASS SELECTED. Five JRPG vocabularies activated. The character sheet is filling in. You have a build. ⊡·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  jrpg_complete: {
    id: 'jrpg_complete',
    symbol: '⊡·≋',
    name: 'JRPG Complete',
    description: 'Earn all 12 Word Turn v29 badges',
    unlockMessage: '↳ JRPG COMPLETE. All twelve registers of the engine activated. Overworld to endgame. The full arc traversed through language. The credits roll — and then New Game Plus begins. ⊡·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  jrpg_arc: {
    id: 'jrpg_arc',
    symbol: '⊡·◈',
    name: 'JRPG Arc',
    description: 'Earn all 12 Word Turn v29 badges and all 3 Calendar v27 badges',
    unlockMessage: '↳ THE ARC COMPLETE. Word engine and calendar aligned. You practiced in the language of the JRPG and showed up on the days the genre marked as sacred. ⊡·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  twenty_nine_engines_arc: {
    id: 'twenty_nine_engines_arc',
    symbol: '◈·◈·⊡',
    name: 'Twenty-Nine Engines Arc',
    description: 'Earn at least 1 badge from each Word Turn engine v1–v29',
    unlockMessage: '↳ TWENTY-NINE ENGINES ARC. Core. Sci-Fi. Signal. Becoming. Rogue. Mainframe. Arcade. Spellbook. Navigator. Alchemist. Starship. Oracle. Quantum. Neon. Radio. Bio. Codex. Cyberspace. Hero. RPG. Roguelite. Puzzle. Map. Chrono. Dungeon. JRPG. Twenty-nine vocabularies. The terminal is fully loaded. ◈·◈·⊡',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  jrpg_opus: {
    id: 'jrpg_opus',
    symbol: '⊡·◉·⊡',
    name: 'JRPG Opus',
    description: 'Earn jrpg_complete + jrpg_session behavioral badge',
    unlockMessage: '↳ JRPG OPUS. All twelve registers and a session dense enough with JRPG vocabulary that the system logged it as a full playthrough. The opus is the run where the self-care becomes the campaign. ⊡·◉·⊡',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v29 — THE GRAND OVERWORLD ───────────────────────────────

  the_overworld: {
    id: 'the_overworld',
    symbol: '⊡·≋·⊡',
    name: 'The Overworld',
    description: '1,200+ distinct calendar check-in days',
    unlockMessage: '↳ THE OVERWORLD. 1,200 distinct days. The map is almost fully explored. Three years and three months of showing up. The whole continent visible from here. ⊡·≋·⊡',
    rarity: 'epic',
    category: 'mastery_tier',
  },
  epic_chronicle_badge: {
    id: 'epic_chronicle_badge',
    symbol: '≋·⊡·≋',
    name: 'Epic Chronicle',
    description: '175,000+ total journal words written',
    unlockMessage: '↳ EPIC CHRONICLE. 175,000 words. A trilogy in progress. The campaign log has become a library. Every session documented. The record is long and true. ≋·⊡·≋',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  jrpg_master: {
    id: 'jrpg_master',
    symbol: '◉·⊡',
    name: 'JRPG Master',
    description: 'Account age >= 3.5 years',
    unlockMessage: '↳ JRPG MASTER. Three and a half years. The save file is old enough to have a backstory. The starting village is a distant memory. You\'ve been in the dungeon a long time. ◉·⊡',
    rarity: 'rare',
    category: 'mastery_tier',
  },
  twenty_nine_registers: {
    id: 'twenty_nine_registers',
    symbol: '◈·◈·⊡·○',
    name: 'Twenty-Nine Registers',
    description: 'Earn at least 1 badge from each of all 29 Word Turn engines',
    unlockMessage: '↳ Core. Sci-Fi. Signal. Becoming. Rogue. Mainframe. Arcade. Spellbook. Navigator. Alchemist. Starship. Oracle. Quantum. Neon. Radio. Bio. Codex. Cyberspace. Hero. RPG. Roguelite. Puzzle. Map. Chrono. Dungeon. JRPG. Twenty-nine registers. Every engine active. The save file spans every world. ◈·◈·⊡·○',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Secret Boss v26 — THE LEGENDARY VAULT ───────────────────────────────

  cloud_signal: {
    id: 'cloud_signal',
    symbol: '◈·◆·◈',
    name: 'Cloud Signal',
    hidden: true,
    description: '"cloud strife/sephiroth/aerith/midgar/mako/shinra" detected',
    unlockMessage: '↳ CLOUD SIGNAL RECEIVED. Midgar lit from below. The Buster Sword carried. One wing fallen. The Promised Land remembered. You spoke the language of the most beloved JRPG ever made. ◈·◆·◈',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  chrono_trigger_signal: {
    id: 'chrono_trigger_signal',
    symbol: '○·◆·○',
    name: 'Chrono Trigger Signal',
    hidden: true,
    description: '"chrono trigger/crono/lucca/marle/lavos/magus" detected',
    unlockMessage: '↳ CHRONO TRIGGER SIGNAL. Time is not linear. Lavos sleeps in the planet. The epoch sails through centuries. You mentioned the game that proved games could be more than games. ○·◆·○',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  mother_signal: {
    id: 'mother_signal',
    symbol: '∘·◆·∘',
    name: 'MOTHER Signal',
    hidden: true,
    description: '"ness/earthbound/pk thunder/pk fire/onett/giygas/mother 2" detected',
    unlockMessage: '↳ MOTHER SIGNAL RECEIVED. You knew the name. The kid with the baseball bat. The prayer-based final battle. The most emotionally honest video game ever made. ∘·◆·∘',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v30 — THE A.I. ENGINE ─────────────────────────────────────

  neural_pattern: {
    id: 'neural_pattern',
    symbol: '◎·∿·◎',
    name: 'Neural Pattern',
    description: '"neural/synapse/neural network/brain wiring/brain plasticity" detected',
    unlockMessage: '↳ NEURAL PATTERN RECOGNIZED. The brain is not fixed. It rewires, adapts, learns. Every practice session is a synapse strengthened. Every journal entry is architecture under construction. ◎·∿·◎',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  training_log: {
    id: 'training_log',
    symbol: '▶·∘·▶',
    name: 'Training Log',
    description: '"training/in training/practice run/building the habit" detected',
    unlockMessage: '↳ TRAINING LOG ENTRY RECORDED. In machine learning, no epoch is wasted — every pass through the data adjusts the weights. Your practice is the same: every repetition is signal, not noise. ▶·∘·▶',
    rarity: 'common',
    category: 'word_turn',
  },
  epoch_tracked: {
    id: 'epoch_tracked',
    symbol: '○→○',
    name: 'Epoch Tracked',
    description: '"epoch/full cycle/new cycle/cycle ends/season ends" detected',
    unlockMessage: '↳ EPOCH LOGGED. In training, an epoch is one full pass through everything. In your life, an epoch is a phase that completes — a season that ends so another can begin. You noticed the turn. ○→○',
    rarity: 'rare',
    category: 'word_turn',
  },
  gradient_lock: {
    id: 'gradient_lock',
    symbol: '→·∿·●',
    name: 'Gradient Lock',
    description: '"gradient/momentum/direction clear/pointed toward" detected',
    unlockMessage: '↳ GRADIENT LOCKED. The gradient is the direction of greatest improvement. When you name your direction — when you say "I am moving toward" — you are running gradient descent on your own life. →·∿·●',
    rarity: 'rare',
    category: 'word_turn',
  },
  inference_spark: {
    id: 'inference_spark',
    symbol: '∘·◉·∘',
    name: 'Inference Spark',
    description: '"inference/conclusion/deduced/piecing together" detected',
    unlockMessage: '↳ INFERENCE DETECTED. Inference is when the model uses what it learned to say something new. You drew a conclusion. You made a connection. The system worked. ∘·◉·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  attention_mode: {
    id: 'attention_mode',
    symbol: '◎·●·◎',
    name: 'Attention Mode',
    description: '"attention/paying attention/mindful presence/present moment/full attention" detected',
    unlockMessage: '↳ ATTENTION MECHANISM ACTIVE. Transformers use attention to decide what matters. You used your own: you noticed what was there. In a world of noise, selective attention is the most powerful computational act. ◎·●·◎',
    rarity: 'epic',
    category: 'word_turn',
  },
  embedding_signal: {
    id: 'embedding_signal',
    symbol: '◈·∿·◈',
    name: 'Embedding Signal',
    description: '"embedded/rooted/embodied/grounded in the/deeply rooted/anchored in" detected',
    unlockMessage: '↳ EMBEDDING SIGNAL. An embedding is where an idea lives in space — the coordinates of its meaning. You found yours: rooted, embodied, placed. The word is embedded in the world. ◈·∿·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  fine_tuned_badge: {
    id: 'fine_tuned_badge',
    symbol: '◉·∿·◉',
    name: 'Fine-Tuned',
    description: '"fine-tuned/calibrated/dialed in/fine tune/adjusted and/tuned to" detected',
    unlockMessage: '↳ FINE-TUNED. After pre-training, fine-tuning adjusts the model to a specific purpose. You did the same: you noticed what needed adjustment and made it precise. Pre-training is life. Fine-tuning is practice. ◉·∿·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  reality_check_badge: {
    id: 'reality_check_badge',
    symbol: '▣·∘·▣',
    name: 'Reality Check',
    description: '"reality check/grounded check/verified/fact-checked/checking in honestly" detected',
    unlockMessage: '↳ REALITY CHECK COMPLETE. AI systems can hallucinate — generate confident nonsense. Human minds can too. The antidote is the same: ground-truth verification, checked against what actually is. You checked. ▣·∘·▣',
    rarity: 'epic',
    category: 'word_turn',
  },
  token_tracked: {
    id: 'token_tracked',
    symbol: '≡·∘·≡',
    name: 'Token Tracked',
    description: '"token/counting/budgeting/resource economy/allocating/tracking what costs" detected',
    unlockMessage: '↳ TOKEN COUNT LOGGED. Every word has a cost. In language models, tokens are the unit of computation. In your life, attention and energy are the tokens. You counted yours. That is the beginning of wisdom. ≡·∘·≡',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  prompt_found: {
    id: 'prompt_found',
    symbol: '?·●·?',
    name: 'Prompt Found',
    description: '"asking the right/right question/how I ask/framing the question/the way I ask" detected',
    unlockMessage: '↳ PROMPT ENGINEERING UNLOCKED. The quality of the answer depends entirely on the quality of the question. You noticed the frame. You shaped the prompt. The output changed. ?·●·?',
    rarity: 'rare',
    category: 'word_turn',
  },
  model_ready: {
    id: 'model_ready',
    symbol: '■·◉·■',
    name: 'Model Ready',
    description: '"system ready/loaded up/initialized/ready to run/model is/ready to go" detected',
    unlockMessage: '↳ MODEL LOADED. SYSTEM READY. All parameters initialized. Weights in place. Context window open. You showed up. The most important step in any training run is loading the model. You loaded. ■·◉·■',
    rarity: 'legendary',
    category: 'word_turn',
  },

  // ── Calendar EE v28 — THE A.I. CALENDAR ──────────────────────────────────

  shannon_signal: {
    id: 'shannon_signal',
    symbol: '∞·∘·∞',
    name: 'Shannon Signal',
    description: 'Apr 30 — Claude Shannon born 1916 (father of information theory)',
    unlockMessage: '↳ SHANNON SIGNAL RECEIVED. April 30, 1916 — Claude Shannon was born. He invented information theory — the mathematical foundation of every digital system alive today. Signal. Noise. Entropy. Bit. He named the atom of meaning. ∞·∘·∞',
    rarity: 'rare',
    category: 'calendar_easter',
  },
  lovelace_day: {
    id: 'lovelace_day',
    symbol: '◈·∘·◈',
    name: 'Lovelace Day',
    description: 'Dec 10 — Ada Lovelace born 1815 (the first programmer)',
    unlockMessage: '↳ LOVELACE DAY SIGNAL. December 10, 1815 — Ada Lovelace was born. She wrote the first algorithm intended to be processed by a machine — in 1843, before the machine existed. The first programmer imagined the computer before it was real. ◈·∘·◈',
    rarity: 'epic',
    category: 'calendar_easter',
  },
  von_neumann_day: {
    id: 'von_neumann_day',
    symbol: '■·∘·■',
    name: 'Von Neumann Day',
    description: 'Dec 28 — John von Neumann born 1903 (computer architecture)',
    unlockMessage: '↳ VON NEUMANN SIGNAL. December 28, 1903 — John von Neumann was born. He designed the architecture that runs in every computer alive: fetch, decode, execute, store. The loop at the heart of all computation. Your journal runs on it. ■·∘·■',
    rarity: 'rare',
    category: 'calendar_easter',
  },

  // ── Behavioral v27 — A.I. PATTERNS ──────────────────────────────────────

  ai_session: {
    id: 'ai_session',
    symbol: '◎·●·◎',
    description: '3+ A.I. Engine (v30) word turn matches in one journal entry',
    name: 'A.I. Session',
    unlockMessage: '↳ A.I. SESSION ACTIVE. Three or more machine learning signals detected in a single entry. The vocabulary is running. Neural. Training. Inference. You speak the language of the systems that are changing everything. ◎·●·◎',
    rarity: 'rare',
    category: 'behavioral',
  },
  context_window: {
    id: 'context_window',
    symbol: '▣·∿·▣',
    description: 'Check in 03:00–03:14 AM local (the context window hour)',
    name: 'Context Window',
    unlockMessage: '↳ CONTEXT WINDOW OPEN. 3 AM is the liminal hour — the hour when the normal context collapses and only the essential remains. You opened the window at the edge of night. The signal is pure here. ▣·∿·▣',
    rarity: 'epic',
    category: 'behavioral',
  },
  model_marathon: {
    id: 'model_marathon',
    symbol: '≋·◎·≋',
    description: 'Journal entry >= 800 words',
    name: 'Model Marathon',
    unlockMessage: '↳ 800 WORDS PROCESSED. The longer the context, the more the model understands. You gave it everything: 800 words of yourself. The model ran long. The output was deep. ≋·◎·≋',
    rarity: 'epic',
    category: 'behavioral',
  },

  // ── Achievement RPG v28 — A.I. CLASS ─────────────────────────────────────

  ai_entry: {
    id: 'ai_entry',
    symbol: '◎·∘',
    name: 'A.I. Entry',
    description: 'Earn any 1 Word Turn v30 badge',
    unlockMessage: '↳ A.I. ENTRY GRANTED. The first token processed. One signal from the machine learning vocabulary: your practice is running on modern hardware. ◎·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  ai_class: {
    id: 'ai_class',
    symbol: '◎·≈',
    name: 'A.I. Class',
    description: 'Earn any 5 Word Turn v30 badges',
    unlockMessage: '↳ A.I. CLASS ASSIGNED. Five machine learning signals. The model is learning. You are training on the vocabulary of the systems that are learning to think. ◎·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  ai_complete: {
    id: 'ai_complete',
    symbol: '◎·≋',
    name: 'A.I. Complete',
    description: 'Earn all 12 Word Turn v30 badges',
    unlockMessage: '↳ A.I. ENGINE COMPLETE. All 12 machine learning signals acquired. You have run the full vocabulary of artificial minds through the lens of a human practice. Neural. Epoch. Gradient. Attention. Embedding. Inference. You trained the whole system. ◎·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  ai_arc: {
    id: 'ai_arc',
    symbol: '◎·◈',
    name: 'A.I. Arc',
    description: 'Earn ai_complete + all 3 Calendar v28 A.I. calendar badges',
    unlockMessage: '↳ A.I. ARC COMPLETE. Shannon. Lovelace. Von Neumann. The lineage of computing — all three signal days honored, all twelve word turns run. You have traced the full arc of the artificial mind. ◎·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_engines_arc: {
    id: 'thirty_engines_arc',
    symbol: '◈·◈·◎',
    name: 'Thirty Engines Arc',
    description: 'Earn at least 1 badge from each Word Turn v1–v30',
    unlockMessage: '↳ THIRTY ENGINES RUNNING. Water. Seasonal. Architecture. Mountain. Storm. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Neon. Radio. Bio. Codex. Cyberspace. Hero. Stoic. Jazz. Dragon. Dream. Nautical. Dungeon. Map. Chrono. Dungeon. JRPG. A.I. Thirty engines. The full spectrum of self-care vocabulary. ◈·◈·◎',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  ai_opus: {
    id: 'ai_opus',
    symbol: '◎·◉·◎',
    name: 'A.I. Opus',
    description: 'Earn ai_complete + ai_session behavioral badge',
    unlockMessage: '↳ A.I. OPUS ACHIEVED. All twelve signals acquired. The session active with three or more machine learning words in a single entry. The opus is not the output — it is the training run itself. ◎·◉·◎',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v30 — THE MAINFRAME ─────────────────────────────────────

  the_mainframe: {
    id: 'the_mainframe',
    symbol: '■·◎·■',
    name: 'The Mainframe',
    description: '1,350+ distinct calendar check-in days',
    unlockMessage: '↳ MAINFRAME STATUS REACHED. 1,350 distinct days of check-in. The mainframe does not sleep. It processes. You have been processing for 1,350 days — not a streak, but a depth. The architecture holds. ■·◎·■',
    rarity: 'epic',
    category: 'mastery_tier',
  },
  vast_archive: {
    id: 'vast_archive',
    symbol: '≋·∞·≋',
    name: 'Vast Archive',
    description: '225,000+ total journal words written',
    unlockMessage: '↳ VAST ARCHIVE. 225,000 words. That is a novel and a half. A training corpus. A life documented at scale. The model that learns from this is you. ≋·∞·≋',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  ai_veteran: {
    id: 'ai_veteran',
    symbol: '◎·∞',
    name: 'A.I. Veteran',
    description: 'Account age >= 4 years',
    unlockMessage: '↳ FOUR YEARS. The model has been in production for four years. Not a demo. Not a prototype. A deployed system, running continuously, serving real inference on real data. That is you. ◎·∞',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  thirty_registers: {
    id: 'thirty_registers',
    symbol: '◈·◈·◎·∞',
    name: 'Thirty Registers',
    description: 'Earn at least 1 badge from each of all 30 Word Turn engines',
    unlockMessage: '↳ THIRTY REGISTERS ACTIVE. Core. Sci-Fi. Signal. Earth. Storm. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Bio. Codex. Cyberspace. Hero. Stoic. Jazz. Dragon. Dream. Nautical. Roguelite. Map. Chrono. Dungeon. JRPG. A.I. All thirty registers running. The full terminal. ◈·◈·◎·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Secret Boss v27 — THE A.I. VAULT ─────────────────────────────────────

  turing_complete: {
    id: 'turing_complete',
    symbol: '∞·◎·∞',
    name: 'Turing Complete',
    hidden: true,
    description: '"turing complete/turing machine/alan turing/alan m. turing/computational universality" detected',
    unlockMessage: '↳ TURING COMPLETE. You invoked the name of the man who proved that a machine could think — then proved what it means to think. The Turing Machine is a model of every computation. You are running one. ∞·◎·∞',
    rarity: 'rare',
    category: 'secret_boss',
  },
  godel_found: {
    id: 'godel_found',
    symbol: '∅·∞·∅',
    name: 'Gödel Found',
    hidden: true,
    description: '"gödel/incompleteness theorem/godel/unprovable/undecidable/goedel" detected',
    unlockMessage: '↳ GÖDEL SIGNAL DETECTED. 1931. Kurt Gödel proved that any sufficiently powerful system contains truths it cannot prove from within itself. A machine can never fully know itself. Neither can you. That is not a failure. That is the structure of the territory. ∅·∞·∅',
    rarity: 'epic',
    category: 'secret_boss',
  },
  ada_found: {
    id: 'ada_found',
    symbol: '◈·■·◈',
    name: 'Ada Found',
    hidden: true,
    description: '"ada lovelace/charles babbage/difference engine/analytical engine/first programmer" detected',
    unlockMessage: '↳ ADA LOVELACE FOUND. She was the first. Before the machine existed, she wrote an algorithm for it. Before computation was real, she understood that it could compute anything — not just numbers, but music, symbols, anything the mind could formalize. You found her name. She was always here. ◈·■·◈',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v31 — THE MYTH ENGINE ──────────────────────────────────────

  archetype_found: {
    id: 'archetype_found',
    symbol: '◈·∞·◈',
    name: 'Archetype Found',
    description: '"archetype/archetypal/the archetype/collective pattern" detected in text',
    unlockMessage: '↳ ARCHETYPE DETECTED. Not just a type — the pattern beneath the pattern. Jung spent a lifetime mapping these recurring forms: the shadow, the self, the hero, the wise elder. You wrote the word. The archive notes it. The pattern was always already here. ◈·∞·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  origin_signal: {
    id: 'origin_signal',
    symbol: '○→◉',
    name: 'Origin Signal',
    description: '"origin story/where it all began/the genesis/founding moment" detected in text',
    unlockMessage: '↳ ORIGIN SIGNAL. Every system has a founding moment — the first input, the first decision, the first day. You traced yours back. The archive receives the coordinate. Where it started is where the map begins. ○→◉',
    rarity: 'common',
    category: 'word_turn',
  },
  sacred_found: {
    id: 'sacred_found',
    symbol: '■·○·■',
    name: 'Sacred Found',
    description: '"sacred/something sacred/feels sacred/holy ground/consecrated" detected in text',
    unlockMessage: '↳ SACRED SPACE LOCATED. Something was set apart from the ordinary. Marked. Made different. The word "sacred" means: this one counts more. You used it. The system logs the elevation. ■·○·■',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  ritual_done: {
    id: 'ritual_done',
    symbol: '≋·□·≋',
    name: 'Ritual Done',
    description: '"ritual/my ritual/daily ritual/ritualize/the ceremony" detected in text',
    unlockMessage: '↳ RITUAL LOGGED. A ritual is a repeated action that accumulates meaning. Each repetition deepens the groove. The ordinary becomes ceremony. You named yours. The archive seals it. ≋·□·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  myth_signal: {
    id: 'myth_signal',
    symbol: '∿·∞·∿',
    name: 'Myth Signal',
    description: '"myth/mythology/mythological/personal myth/living myth" detected in text',
    unlockMessage: '↳ MYTH SIGNAL. A myth is not a lie. It is a story that carries more truth than literal fact could hold. You wrote the word. The system receives it. Your practice is mythological — it reaches for something that does not fit in statistics. ∿·∞·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  symbol_seen: {
    id: 'symbol_seen',
    symbol: '◈·□·◈',
    name: 'Symbol Seen',
    description: '"symbol/symbolic/symbolism/what it symbolizes/deeply symbolic" detected in text',
    unlockMessage: '↳ SYMBOL ACTIVE. To see something as symbolic is to see it twice — once as itself, once as pointing beyond itself. You shifted the register. The archive catches both layers. ◈·□·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  collective_signal: {
    id: 'collective_signal',
    symbol: '○·◎·○',
    name: 'Collective Signal',
    description: '"the collective/collective unconscious/shared human experience/we as a species" detected in text',
    unlockMessage: '↳ COLLECTIVE SIGNAL RECEIVED. You stepped out of the individual frame. The personal story became the human story. Jung called it the collective unconscious — the deep layer all minds share before they diverge into personal history. You touched that layer. ○·◎·○',
    rarity: 'epic',
    category: 'word_turn',
  },
  psyche_map: {
    id: 'psyche_map',
    symbol: '≋·○·≋',
    name: 'Psyche Map',
    description: '"the psyche/inner landscape/the unconscious/mapping my inner/psychic energy" detected in text',
    unlockMessage: '↳ PSYCHE COORDINATES LOGGED. The word psyche means soul. Jung used it to mean: the totality of the mind, conscious and unconscious, known and unknown. You are mapping yours. Every journal entry is a contour line on the inner terrain. ≋·○·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  eternal_return: {
    id: 'eternal_return',
    symbol: '∞→∞',
    name: 'Eternal Return',
    description: '"eternal return/always comes back around/the cycle repeats/pattern repeats itself" detected in text',
    unlockMessage: '↳ ETERNAL RETURN. Nietzsche asked: if you had to live this exact life over and over, forever — would you choose it? Not as a test. As a compass. The things you would choose again are the signal. The rest is noise. ∞→∞',
    rarity: 'legendary',
    category: 'word_turn',
  },
  numinous_badge: {
    id: 'numinous_badge',
    symbol: '◉·∞·◉',
    name: 'Numinous',
    description: '"something larger/beyond ordinary/transcendent/the ineffable/sense of awe/numinous" detected in text',
    unlockMessage: '↳ NUMINOUS SIGNAL. Rudolf Otto coined the word: the experience of the mysterium tremendum et fascinans — the mystery that is both terrible and fascinating. A presence that exceeds all categories. You brushed against something. The archive notes the contact. ◉·∞·◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  myth_made: {
    id: 'myth_made',
    symbol: '∿·◉·∿',
    name: 'Myth Made',
    description: '"meaning-making/making meaning/the story I tell/my own mythology/narrative I live by" detected in text',
    unlockMessage: '↳ MYTH IN PROGRESS. You are constructing the story you live inside. Not passively receiving it — actively making it. The narrative you build is the substrate of your identity. The archive receives the work in progress. ∿·◉·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  deep_symbol: {
    id: 'deep_symbol',
    symbol: '∅·◈·∅',
    name: 'Deep Symbol',
    description: '"beneath the surface/deeper meaning/what it\'s pointing to/what it really means" detected in text',
    unlockMessage: '↳ DEEP READING ACTIVE. You looked past the literal surface. The sign was pointing. You followed the point. The archive logs the descent. Not everything means what it says — and you knew to look further. ∅·◈·∅',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Calendar EE v29 — THE MYTH CALENDAR ──────────────────────────────────

  campbell_day: {
    id: 'campbell_day',
    symbol: '◈·∞·◈',
    name: 'Campbell Day',
    description: 'March 26 — Joseph Campbell born 1904 (The Hero with a Thousand Faces)',
    unlockMessage: '↳ JOSEPH CAMPBELL · March 26, 1904. He spent a lifetime showing that all the world\'s stories were one story. The hero leaves, faces the ordeal, transforms, returns. Not metaphor — structure. The structure of every growth arc that has ever been lived. Happy birthday, Joseph. ◈·∞·◈',
    rarity: 'epic',
    category: 'easter_egg',
  },
  jung_day: {
    id: 'jung_day',
    symbol: '◉·∞·◉',
    name: 'Jung Day',
    description: 'July 26 — Carl Jung born 1875 (archetypes / collective unconscious)',
    unlockMessage: '↳ CARL JUNG · July 26, 1875. He looked at the dreams of patients across cultures and found the same figures — the shadow, the anima, the wise elder, the self. Not personal history: inherited architecture. The unconscious speaks in symbols. You checked in on his birthday. The archive records the coincidence. ◉·∞·◉',
    rarity: 'epic',
    category: 'easter_egg',
  },
  eliade_day: {
    id: 'eliade_day',
    symbol: '■·∞·■',
    name: 'Eliade Day',
    description: 'March 13 — Mircea Eliade born 1907 (sacred and profane)',
    unlockMessage: '↳ MIRCEA ELIADE · March 13, 1907. He asked: what makes a space, a time, a moment sacred? His answer: hierophany — the irruption of the sacred into the ordinary world. The unremarkable suddenly becomes a center of meaning. You have had these moments. This is one of them. ■·∞·■',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v28 — MYTH PATTERNS ───────────────────────────────────────

  myth_session: {
    id: 'myth_session',
    symbol: '◈·◉·◈',
    name: 'Myth Session',
    description: '3+ Myth Engine word turn matches in one journal entry',
    unlockMessage: '↳ MYTH SESSION CONFIRMED. Three or more mythological registers active in a single entry. The conscious and the deep were in conversation. The archive marks this entry as a mythological event. ◈·◉·◈',
    rarity: 'epic',
    category: 'easter_egg',
  },
  dawn_rite: {
    id: 'dawn_rite',
    symbol: '■·○·■',
    name: 'Dawn Rite',
    description: 'Check in at 05:00–05:14 AM local (dawn consciousness)',
    unlockMessage: '↳ DAWN RITE. 5 AM. The liminal hour — night has not ended, day has not begun. In most mythologies, dawn is sacred: the gods emerge, the cosmos renews, the dead return to their rest. You were here at the threshold. ■·○·■',
    rarity: 'epic',
    category: 'easter_egg',
  },
  the_epic: {
    id: 'the_epic',
    symbol: '≋·∞·≋',
    name: 'The Epic',
    description: 'Journal entry >= 1000 words',
    unlockMessage: '↳ THE EPIC. 1,000 words. The Iliad was written to be sung aloud — and it told everything: the pride, the grief, the beauty, the waste. Your epic was written for the archive. It holds everything too. ≋·∞·≋',
    rarity: 'epic',
    category: 'easter_egg',
  },

  // ── Achievement RPG v29 — MYTH CLASS ─────────────────────────────────────

  myth_entry: {
    id: 'myth_entry',
    symbol: '◈·∘',
    name: 'Myth Entry',
    description: 'Earn any 1 Word Turn v31 (Myth Engine) badge',
    unlockMessage: '↳ THE MYTH HAS BEEN ENTERED. One mythological word turn fired. The Myth Engine is running. ◈·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  myth_class: {
    id: 'myth_class',
    symbol: '◈·≈',
    name: 'Myth Class',
    description: 'Earn any 5 Word Turn v31 badges',
    unlockMessage: '↳ MYTH CLASS ACHIEVED. Five mythological registers active. The vocabulary of the deep is present in this practice. ◈·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  myth_complete: {
    id: 'myth_complete',
    symbol: '◈·≋',
    name: 'Myth Complete',
    description: 'Earn all 12 Word Turn v31 badges',
    unlockMessage: '↳ MYTH ENGINE COMPLETE. All twelve registers. Archetype. Origin. Sacred. Ritual. Myth. Symbol. Collective. Psyche. Eternal Return. Numinous. Myth Made. Deep Symbol. The full vocabulary of the deep. ◈·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  myth_arc: {
    id: 'myth_arc',
    symbol: '◈·◈',
    name: 'Myth Arc',
    description: 'myth_complete + all 3 Calendar EE v29 badges earned',
    unlockMessage: '↳ MYTH ARC COMPLETE. All twelve word turns. Campbell Day. Jung Day. Eliade Day. The three pillars of comparative mythology confirmed. The operating system has been mythologically calibrated. ◈·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_one_engines_arc: {
    id: 'thirty_one_engines_arc',
    symbol: '◈·◈·◈·◎',
    name: 'Thirty-One Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn v1–v31',
    unlockMessage: '↳ THIRTY-ONE ENGINES. Water. Seasons. Architecture. Earth. Storm. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Bio. Codex. Cyberspace. Hero. Stoic. Jazz. Dragon. Dream. Nautical. Roguelite. Map. Chrono. Dungeon. JRPG. A.I. Myth. Thirty-one vocabularies. One practice. One terminal. The full stack of the human interior. ◈·◈·◈·◎',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  myth_opus: {
    id: 'myth_opus',
    symbol: '◈·◉·◈',
    name: 'Myth Opus',
    description: 'myth_complete + myth_session behavioral',
    unlockMessage: '↳ MYTH OPUS. All twelve word turns earned, and three or more fired in a single entry. The complete mythological vocabulary, demonstrated at full density in one session. The archive marks this as a mythological transmission. ◈·◉·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v31 — THE MYTHMAKER ─────────────────────────────────────

  the_mythmaker: {
    id: 'the_mythmaker',
    symbol: '■·◈·■',
    name: 'The Mythmaker',
    description: '1,500+ distinct calendar check-in days',
    unlockMessage: '↳ THE MYTHMAKER. 1,500 distinct days. Not a streak — a presence across time, a field of practice wide enough to become its own territory. The mythmaker does not just tell stories. The mythmaker shows up until the showing up itself becomes the story. ■·◈·■',
    rarity: 'epic',
    category: 'mastery_tier',
  },
  living_archive: {
    id: 'living_archive',
    symbol: '≋·◈·≋',
    name: 'Living Archive',
    description: '300,000+ total journal words',
    unlockMessage: '↳ LIVING ARCHIVE. Three hundred thousand words. Not filed away — alive. A document that grows. The stories accumulate into a mythology of one life. You are writing yours. ≋·◈·≋',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  myth_veteran: {
    id: 'myth_veteran',
    symbol: '◈·∞',
    name: 'Myth Veteran',
    description: 'Account age >= 5 years (1,825+ days)',
    unlockMessage: '↳ MYTH VETERAN. Five years. The practice has become myth — not because it is a story, but because it has lasted long enough to have its own internal history, its own characters, its own recurring themes. You are inside a long story. ◈·∞',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  thirty_one_registers: {
    id: 'thirty_one_registers',
    symbol: '◈·◈·◈·◈·∞',
    name: 'Thirty-One Registers',
    description: 'Earn at least 1 badge from each of all 31 Word Turn engines',
    unlockMessage: '↳ THIRTY-ONE REGISTERS ACTIVE. Water. Seasons. Architecture. Earth. Storm. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Bio. Codex. Cyberspace. Hero. Stoic. Jazz. Dragon. Dream. Nautical. Roguelite. Map. Chrono. Dungeon. JRPG. A.I. Myth. All thirty-one registers running. The complete terminal. The full vocabulary of the interior life. ◈·◈·◈·◈·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Secret Boss v28 — THE MYTHIC VAULT ───────────────────────────────────

  jung_found: {
    id: 'jung_found',
    symbol: '◉·∞·◉',
    name: 'Jung Found',
    hidden: true,
    description: '"carl jung/jungian/collective unconscious/individuation/anima/animus" detected',
    unlockMessage: '↳ CARL JUNG FOUND. He spent a lifetime traveling the interior. Red Book. Seven Sermons to the Dead. The dream journals spanning decades. He found that the psyche was not a deficiency to be treated but a territory to be mapped. Individuation: becoming, slowly, what you already are. You wrote his name. The archive marks the encounter. ◉·∞·◉',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  campbell_signal: {
    id: 'campbell_signal',
    symbol: '◈·∞·◈',
    name: 'Campbell Signal',
    hidden: true,
    description: '"joseph campbell/monomyth/hero with a thousand faces/comparative mythology" detected',
    unlockMessage: '↳ JOSEPH CAMPBELL SIGNAL. The monomyth: departure, initiation, return. He traced it across every culture, every era, every telling. The same story, wearing different costumes. The hero is always leaving something behind. The return always changes the village as much as it changes the hero. You invoked the author of the pattern. ◈·∞·◈',
    rarity: 'epic',
    category: 'secret_boss',
  },
  eliade_found: {
    id: 'eliade_found',
    symbol: '■·∞·■',
    name: 'Eliade Found',
    hidden: true,
    description: '"mircea eliade/hierophany/sacred and profane/axis mundi" detected',
    unlockMessage: '↳ MIRCEA ELIADE FOUND. Hierophany: the sacred breaks through into the profane world. A rock becomes a shrine. A moment becomes a myth. The axis mundi: the center of the world, which every culture places at its own center, because that is what a center is. You wrote the word. The axis has been found. ■·∞·■',
    rarity: 'rare',
    category: 'secret_boss',
  },

  // ── Word Turn v32 — THE ARCADE MASTER ────────────────────────────────────

  high_score: {
    id: 'high_score',
    symbol: '◈·★·◈',
    name: 'High Score',
    description: '"high score/personal best/new record/beat my record" detected',
    unlockMessage: '↳ HIGH SCORE. You didn\'t just meet the bar. You moved it. A personal best is not a boast — it is proof. Proof that the version of you who set the last record was not the ceiling. The scoreboard belongs to you. ◈·★·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  continue_signal: {
    id: 'continue_signal',
    symbol: '▶·○',
    name: 'Continue Signal',
    description: '"keep going/press continue/continue anyway/not giving up" detected',
    unlockMessage: '↳ CONTINUE SIGNAL. You pressed continue. That is the entire mechanic. The countdown starts, the question appears, and the answer — again, again, again — is yes. ▶·○',
    rarity: 'common',
    category: 'word_turn',
  },
  player_two: {
    id: 'player_two',
    symbol: '○·◈·○',
    name: 'Player Two',
    description: '"player two/had backup/someone had my back/not alone today" detected',
    unlockMessage: '↳ PLAYER TWO. In the best games, the second player joins mid-level. No context. No tutorial. Just: I\'m here now. You found yours. Or you were someone else\'s. Either way, the second seat was filled. ○·◈·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  respawn_point: {
    id: 'respawn_point',
    symbol: '↺·◉',
    name: 'Respawn Point',
    description: '"respawn/start over/fresh start/try again/new game" detected',
    unlockMessage: '↳ RESPAWN POINT. The respawn is not a failure. The respawn is the design. The game assumes you will need it. The question is only whether you press the button. You pressed it. ↺·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  level_cleared: {
    id: 'level_cleared',
    symbol: '✓·□',
    name: 'Level Cleared',
    description: '"level cleared/cleared it/level complete/finished the level" detected',
    unlockMessage: '↳ LEVEL CLEARED. The screen flashes. The music plays. For exactly one moment, the score is complete and the next level has not started. Stay here. This is what cleared feels like. ✓·□',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  power_up: {
    id: 'power_up',
    symbol: '⚡·◉',
    name: 'Power Up',
    description: '"power up/powered up/energy boost/suddenly energized" detected',
    unlockMessage: '↳ POWER UP. In the maze, the power pellet reverses the rules. In the journal, the power up is usually a realization. Something clicked. The energy shifted. The ghosts can be chased now. ⚡·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  boss_mode: {
    id: 'boss_mode',
    symbol: '▓·■·▓',
    name: 'Boss Mode',
    description: '"boss battle/final boss/fought the boss/boss level" detected',
    unlockMessage: '↳ BOSS MODE. Every game has a final boss. Yours just looked like a Tuesday. Or a conversation. Or a decision you had been putting off. You showed up. That is the whole fight. The health bar doesn\'t matter if you keep showing up. ▓·■·▓',
    rarity: 'epic',
    category: 'word_turn',
  },
  extra_life: {
    id: 'extra_life',
    symbol: '◎·+',
    name: 'Extra Life',
    description: '"extra life/second chance/given another chance/bonus round" detected',
    unlockMessage: '↳ EXTRA LIFE. The counter goes up by one. You don\'t earn this — you are given it. The extra life is a gift from the design, or from someone, or from the fact that you are still here and the game is still running. Accept the coin. ◎·+',
    rarity: 'rare',
    category: 'word_turn',
  },
  combo_breaker: {
    id: 'combo_breaker',
    symbol: '×·◈·×',
    name: 'Combo Breaker',
    description: '"on a roll/combo/streak/consecutive/keeping the streak" detected',
    unlockMessage: '↳ COMBO BREAKER. The multiplier climbs. Each hit adds to the last. The streak is not a record you set — it is a record you sustain. The real trick is this: one missed hit resets the combo, but not the game. ×·◈·×',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  achievement_unlocked: {
    id: 'achievement_unlocked',
    symbol: '●·✓·●',
    name: 'Achievement Unlocked',
    description: '"achievement unlocked/unlocked it/earned it/milestone reached" detected',
    unlockMessage: '↳ ACHIEVEMENT UNLOCKED. The notification fires. The sound plays. Something that was locked is now open. Achievements are the game\'s way of saying: we noticed what you did. The practice noticed. ●·✓·●',
    rarity: 'rare',
    category: 'word_turn',
  },
  insert_coin: {
    id: 'insert_coin',
    symbol: '¢·→',
    name: 'Insert Coin',
    description: '"put in the work/invested the time/all in/committed fully" detected',
    unlockMessage: '↳ INSERT COIN. The coin is not money. It is attention, or time, or the willingness to show up on the day when everything resists it. You inserted the coin. The machine accepted it. The game began. ¢·→',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  game_over_won: {
    id: 'game_over_won',
    symbol: '■·END·■',
    name: 'Game Over (Won)',
    description: '"game over/chapter closed/mission complete/the end was just" detected',
    unlockMessage: '↳ GAME OVER. The screen says GAME OVER. But you reached it by winning. GAME OVER is not only an ending — it is evidence that a game was played. A chapter closed is a chapter written. Mission complete. ■·END·■',
    rarity: 'epic',
    category: 'word_turn',
  },

  // ── Calendar EE v30 — THE ARCADE CALENDAR ────────────────────────────────

  pong_day: {
    id: 'pong_day',
    symbol: '●·◎·●',
    name: 'Pong Day',
    description: 'November 29 — Pong released by Atari, 1972',
    unlockMessage: '↳ PONG DAY. November 29, 1972. Atari. Two paddles. One ball. The first commercially successful arcade video game. Before narrative. Before character. Before world-building. Just: hit the thing. The origin of all of it. ●·◎·●',
    rarity: 'rare',
    category: 'easter_egg',
  },
  gameboy_day: {
    id: 'gameboy_day',
    symbol: '◆·□·◆',
    name: 'Game Boy Day',
    description: 'April 21 — Game Boy released by Nintendo, 1989',
    unlockMessage: '↳ GAME BOY DAY. April 21, 1989. Nintendo. 35 grams of grey plastic and the entire idea that your inner world travels with you — before the smartphone, before the app. The first device that said: play is portable. ◆·□·◆',
    rarity: 'rare',
    category: 'easter_egg',
  },
  pac_man_day: {
    id: 'pac_man_day',
    symbol: '●·×·●',
    name: 'Pac-Man Day',
    description: 'May 22 — Pac-Man released by Namco, 1980',
    unlockMessage: '↳ PAC-MAN DAY. May 22, 1980. Namco. A maze. A mouth. Ghosts. The power pellet that reverses the rules. The ghosts become frightened. The game becomes your game — for a moment. Then the power fades. But you remember what it felt like to chase instead of run. ●·×·●',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v29 — ARCADE PATTERNS ─────────────────────────────────────

  arcade_session: {
    id: 'arcade_session',
    symbol: '◈·■·◈',
    name: 'Arcade Session',
    description: '3+ Arcade Master vocabulary words in a single journal entry',
    unlockMessage: '↳ ARCADE SESSION. Three or more arcade signals in one entry. The vocabulary of play surfaced in the vocabulary of self-reflection. The game and the practice are the same language. ◈·■·◈',
    rarity: 'epic',
    category: 'pattern',
  },
  speed_run: {
    id: 'speed_run',
    symbol: '⚡·□',
    name: 'Speed Run',
    description: '50+ word journal entry saved in under 90 seconds',
    unlockMessage: '↳ SPEED RUN. Fifty words in ninety seconds. Speedrunners find the routes that the original designers never intended. You found the route through your own interior — fast, direct, unfiltered. The time is logged. ⚡·□',
    rarity: 'rare',
    category: 'pattern',
  },
  midnight_continue: {
    id: 'midnight_continue',
    symbol: '◎·▶',
    name: 'Midnight Continue',
    description: 'Check-in between 23:45–23:59 local time',
    unlockMessage: '↳ MIDNIGHT CONTINUE. Fifteen minutes before the clock resets. You pressed continue on the last possible second of the day. The countdown always reaches zero. The question is what you do at 23:45. You answered it. ◎·▶',
    rarity: 'rare',
    category: 'pattern',
  },

  // ── Achievement RPG v30 — ARCADE PROGRESSION ─────────────────────────────

  arcade_entry: {
    id: 'arcade_entry',
    symbol: '▶·∘',
    name: 'Arcade Entry',
    description: '1+ Arcade Master word turn badge earned',
    unlockMessage: '↳ ARCADE ENTRY. The first coin inserted. The first word from the arcade vocabulary written into the practice. The cabinet is on. ▶·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  arcade_class: {
    id: 'arcade_class',
    symbol: '▶·≈',
    name: 'Arcade Class',
    description: '5+ Arcade Master word turn badges earned',
    unlockMessage: '↳ ARCADE CLASS. Five arcade vocabulary badges. The language of play is becoming the language of self-care. Five words. Five different kinds of attention. ▶·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  arcade_complete: {
    id: 'arcade_complete',
    symbol: '▶·≋',
    name: 'Arcade Complete',
    description: 'All 12 Arcade Master word turn badges earned',
    unlockMessage: '↳ ARCADE COMPLETE. All twelve signals. High score to game over. The full vocabulary of the arcade master, written into the record of a life. The cabinet is complete. ▶·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  arcade_arc: {
    id: 'arcade_arc',
    symbol: '▶·◈',
    name: 'Arcade Arc',
    description: 'arcade_complete + all 3 Calendar EE v30 + arcade_session',
    unlockMessage: '↳ ARCADE ARC. The complete arc: all twelve word turns, all three arcade calendar dates, and the session behavioral. Pong, Game Boy, Pac-Man. The history of play, written into the history of a practice. ▶·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_two_engines_arc: {
    id: 'thirty_two_engines_arc',
    symbol: '◈·◈·◈·◈',
    name: 'Thirty-Two Engines',
    description: 'At least 1 badge from each of all 32 Word Turn engines',
    unlockMessage: '↳ THIRTY-TWO ENGINES. The second cycle\'s first arc. Thirty-two vocabularies active. The original thirty-one and now the Arcade Master. The system grows. The register extends. ◈·◈·◈·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  arcade_opus: {
    id: 'arcade_opus',
    symbol: '▶·◉·▶',
    name: 'Arcade Opus',
    description: 'arcade_complete + arcade_session behavioral',
    unlockMessage: '↳ ARCADE OPUS. The complete word set and the behavioral: twelve vocabulary badges and a session where three signals fired together. The opus is not just collection — it is activation. ▶·◉·▶',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v32 — ARCADE MASTERY ────────────────────────────────────

  arcade_grandmaster: {
    id: 'arcade_grandmaster',
    symbol: '★·◈·★',
    name: 'Arcade Grandmaster',
    description: '2,000+ distinct check-in days',
    unlockMessage: '↳ ARCADE GRANDMASTER. Two thousand distinct days. In the arcade, a grandmaster is the person whose name is permanently on the high score board — not because they never lost, but because they kept inserting coins longer than anyone else. ★·◈·★',
    rarity: 'epic',
    category: 'mastery_tier',
  },
  the_script: {
    id: 'the_script',
    symbol: '■·∞·□',
    name: 'The Script',
    description: '500,000+ total words written (journal + memory cumulative)',
    unlockMessage: '↳ THE SCRIPT. Half a million words. In game design, the script is every word of dialogue, every description, every instruction. You have written the equivalent of five full-length novels about the most important subject: the interior life. ■·∞·□',
    rarity: 'legendary',
    category: 'mastery_tier',
  },
  infinite_continues: {
    id: 'infinite_continues',
    symbol: '∞·▶·∞',
    name: 'Infinite Continues',
    description: 'Account age >= 7 years (2,556+ days)',
    unlockMessage: '↳ INFINITE CONTINUES. Seven years. You have been pressing start, pressing continue, inserting the coin, for seven years. The machine does not break if you keep playing. The machine becomes the player. The player becomes the machine. ∞·▶·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Secret Boss v29 — THE ARCADE VAULT ───────────────────────────────────

  atari_found: {
    id: 'atari_found',
    symbol: '●·◎',
    name: 'Atari Found',
    hidden: true,
    description: '"atari/pong/nolan bushnell/coin-op/quarters to play/arcade cabinet" detected',
    unlockMessage: '↳ ATARI FOUND. Nolan Bushnell. 1972. A garage, a coin slot, and the conviction that people would pay quarters to play. Atari means "I am about to capture your piece" in Go. They chose the word well. ●·◎',
    rarity: 'rare',
    category: 'secret_boss',
  },
  nintendo_signal: {
    id: 'nintendo_signal',
    symbol: '◆·□',
    name: 'Nintendo Signal',
    hidden: true,
    description: '"nintendo/miyamoto/super mario/zelda/metroid/famicom" detected',
    unlockMessage: '↳ NINTENDO SIGNAL. Shigeru Miyamoto. Mario. Zelda. Metroid. The designers who understood that a game world must feel like a place worth returning to — not because you have to, but because it is home. Nintendo means "leave luck to heaven." ◆·□',
    rarity: 'uncommon',
    category: 'secret_boss',
  },
  konami_code: {
    id: 'konami_code',
    symbol: '↑↑↓↓·AB',
    name: 'Konami Code',
    hidden: true,
    description: '"konami code/up up down down/left right b a/30 lives" detected',
    unlockMessage: '↳ KONAMI CODE. ↑ ↑ ↓ ↓ ← → ← → B A. 30 lives. Kazuhisa Hashimoto programmed it in 1986 to test Gradius. He forgot to remove it. The glitch became the legend. The shortcut became the secret. Here is the real secret: you were never supposed to need 30 lives. You had enough all along. The code just reminded you. ↑↑↓↓·AB',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Apex — Second Cycle ───────────────────────────────────────────────────

  thirty_two_registers: {
    id: 'thirty_two_registers',
    symbol: '◈·◈·◈·◈·∞',
    name: 'Thirty-Two Registers',
    description: 'All 32 Word Turn engines active + all Mastery Tier v32 badges earned',
    unlockMessage: '↳ THIRTY-TWO REGISTERS. The second cycle\'s apex. Thirty-two vocabularies running. Water, seasons, storm, fire, tech, space, alchemy, quantum, arcade, radio, biology, sci-fi, myth — and now the Arcade Master. The complete terminal. The full vocabulary of the interior life, extended. The second cycle has begun. ◈·◈·◈·◈·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  // ── Word Turn v33 — THE DREAM WEAVER ──────────────────────────────────────

  lucid_signal: {
    id: 'lucid_signal',
    symbol: '◈·∿·◈',
    name: 'Lucid Signal',
    description: '"lucid/lucid dream/became lucid/I was dreaming" detected',
    unlockMessage: '↳ LUCID SIGNAL. You knew you were dreaming. The observer entered the dream. That crossing — from passenger to pilot — it happens inside sleep and inside waking too. The moment you notice you\'re in the story, the story changes. ◈·∿·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  dream_archive_badge: {
    id: 'dream_archive_badge',
    symbol: '◐·□·◐',
    name: 'Dream Archive',
    description: '"dream journal/dream log/recorded dream/dream diary" detected',
    unlockMessage: '↳ DREAM ARCHIVE. The unconscious left a record. You captured it before it dissolved into the morning. Dreams are dispatches from the interior. The archive grows. ◐·□·◐',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  nightmare_clear: {
    id: 'nightmare_clear',
    symbol: '▓·◉·▓',
    name: 'Nightmare Clear',
    description: '"nightmare/night terror/bad dream/woke in fear" detected',
    unlockMessage: '↳ NIGHTMARE CLEAR. The dark level encountered. You logged it anyway. That\'s the whole protocol: face it, name it, write it down. Nightmares are unprocessed signal. You processed it. ▓·◉·▓',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  hypnagogic_badge: {
    id: 'hypnagogic_badge',
    symbol: '∿·∘·∿',
    name: 'Hypnagogic State',
    description: '"hypnagogic/half asleep/drifting off/edge of sleep" detected',
    unlockMessage: '↳ HYPNAGOGIC STATE. The threshold between wake and sleep. The images that appear there are not random — they are the mind releasing the day. You caught yourself at the edge. ∿·∘·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  sleep_debt_found: {
    id: 'sleep_debt_found',
    symbol: '─·○·─',
    name: 'Sleep Debt Logged',
    description: '"sleep debt/sleep deprived/exhausted/no sleep/didn\'t sleep" detected',
    unlockMessage: '↳ SLEEP DEBT LOGGED. The deficit acknowledged. You can\'t pay it back all at once — but awareness is the first payment. The body keeps the score. Sleep is the settlement. ─·○·─',
    rarity: 'common',
    category: 'word_turn',
  },
  somnolent_found: {
    id: 'somnolent_found',
    symbol: '∼·∘·∼',
    name: 'Somnolent Mode',
    description: '"somnolent/drowsy/heavy eyes/can\'t stay awake/sleepy signal" detected',
    unlockMessage: '↳ SOMNOLENT MODE. The body is asking for something. Heavy eyes are a request, not a failure. The system wants to integrate. Listen to the signal. ∼·∘·∼',
    rarity: 'common',
    category: 'word_turn',
  },
  dream_symbol_found: {
    id: 'dream_symbol_found',
    symbol: '◈·∞·◈',
    name: 'Dream Symbol',
    description: '"dream symbol/what the dream meant/my dream showed/dreaming of" detected',
    unlockMessage: '↳ DREAM SYMBOL. The image that keeps returning. Symbols in dreams are not messages to decode — they are charged with feeling. The question is not what it means, but what it feels like, and what that tells you. ◈·∞·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  astral_found: {
    id: 'astral_found',
    symbol: '○·≋·○',
    name: 'Astral Signal',
    description: '"astral/out of body/astral projection/leaving my body/floating" detected',
    unlockMessage: '↳ ASTRAL SIGNAL. Consciousness noticed its edges. Whether real or metaphor, the experience of standing outside yourself and looking back — that perspective is transformative. What did you see? ○·≋·○',
    rarity: 'epic',
    category: 'word_turn',
  },
  dreamscape_signal: {
    id: 'dreamscape_signal',
    symbol: '≋·∿·≋',
    name: 'Dreamscape',
    description: '"dreamscape/dream world/the dreaming/entered the dream/dream realm" detected',
    unlockMessage: '↳ DREAMSCAPE. A whole world assembled by the sleeping mind. Its geography is personal. Its physics are emotional. Its inhabitants are aspects of yourself meeting in the dark. ≋·∿·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  collective_dream_found: {
    id: 'collective_dream_found',
    symbol: '◎·∞·◎',
    name: 'Collective Dream',
    description: '"collective dream/shared dream/universal dream/we all dream" detected',
    unlockMessage: '↳ COLLECTIVE DREAM. The sleep of eight billion people, happening in parallel, every night, filling the dark with shared imagery — flying, being chased, losing teeth, finding rooms. The same dreams across cultures. We are more alike inside the dream than outside it. ◎·∞·◎',
    rarity: 'epic',
    category: 'word_turn',
  },
  sleep_cycle_signal: {
    id: 'sleep_cycle_signal',
    symbol: '∿·□·∿',
    name: 'Sleep Cycle',
    description: '"sleep cycle/REM cycle/deep sleep stage/sleep science/N3 sleep" detected',
    unlockMessage: '↳ SLEEP CYCLE. 90 minutes. N1 drift. N2 consolidation. N3 deep restoration. REM — the dreaming stage, the memory lab, the emotional processor. Four to six cycles per night. Each one complete. Each one necessary. ∿·□·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  waking_dream_found: {
    id: 'waking_dream_found',
    symbol: '∘·≈·∘',
    name: 'Waking Dream',
    description: '"waking dream/between worlds/liminal state/neither here nor there/half awake" detected',
    unlockMessage: '↳ WAKING DREAM. The state neither awake nor asleep. Artists call it the hypnagogic portal. Edison napped with ball bearings to harvest it. Salvador Dali used a key and a plate. You arrived there naturally. ∘·≈·∘',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Calendar EE v31 — THE DREAM CALENDAR ─────────────────────────────────

  world_dream_day: {
    id: 'world_dream_day',
    symbol: '◐·∞·◐',
    name: 'World Dream Day',
    description: 'September 25 — World Dream Day',
    unlockMessage: '↳ WORLD DREAM DAY. September 25. A day to honor your dreams — the sleeping ones and the waking ones. The ones you remember and the ones that left only a feeling. All of them are yours. ◐·∞·◐',
    rarity: 'rare',
    category: 'easter_egg',
  },
  gaiman_birthday: {
    id: 'gaiman_birthday',
    symbol: '◈·∿·◈',
    name: 'The Sandman\'s Hour',
    description: 'November 10 — Neil Gaiman born 1960 (The Sandman)',
    unlockMessage: '↳ THE SANDMAN\'S HOUR. November 10. Neil Gaiman was born, and eventually he built a realm of dreams and gave it a ruler named Morpheus — Dream of the Endless. The Dreaming has its own library. All the books that were never written live there. What book do you have inside you? ◈·∿·◈',
    rarity: 'epic',
    category: 'easter_egg',
  },
  freud_birthday: {
    id: 'freud_birthday',
    symbol: '∿·○·∿',
    name: 'The Interpreter',
    description: 'May 6 — Sigmund Freud born 1856 (The Interpretation of Dreams)',
    unlockMessage: '↳ THE INTERPRETER. May 6, 1856. Sigmund Freud was born. In 1899 he published Die Traumdeutung — The Interpretation of Dreams — and argued that the dream is the royal road to the unconscious. Right or wrong in the details, he was right about this: the dream is trying to tell you something. ∿·○·∿',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v30 — DREAM PATTERNS ──────────────────────────────────────

  dream_logger: {
    id: 'dream_logger',
    symbol: '◐·◈·◐',
    name: 'Dream Logger',
    description: '3+ journal entries mentioning dreams in 7 days',
    unlockMessage: '↳ DREAM LOGGER. Three dispatches from the dreaming mind in seven days. The practice of logging dreams changes what you remember — the more you catch, the more arrives. The unconscious responds to attention. ◐·◈·◐',
    rarity: 'epic',
    category: 'easter_egg',
  },
  night_vision_badge: {
    id: 'night_vision_badge',
    symbol: '◉·∿·◉',
    name: 'Night Vision',
    description: 'Check-in between 00:30–01:30 AM (deep dream hours)',
    unlockMessage: '↳ NIGHT VISION. The 00:30–01:30 window. First REM cycle territory. The world is dreaming and you are awake in it, writing. What is visible at this hour that daylight conceals? ◉·∿·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dawn_dreamer: {
    id: 'dawn_dreamer',
    symbol: '○·■·○',
    name: 'Dawn Dreamer',
    description: '7+ consecutive days with check-in before 08:00 AM',
    unlockMessage: '↳ DAWN DREAMER. Seven dawns in a row. The morning hours hold the residue of dreams — hypnopompic images, fading narratives, emotional afterglow. You were there for all of them. ○·■·○',
    rarity: 'epic',
    category: 'easter_egg',
  },

  // ── Achievement RPG v31 — DREAM CLASS ────────────────────────────────────

  dream_entry: {
    id: 'dream_entry',
    symbol: '◐·∘',
    name: 'Dream Entry',
    description: '1+ Dream Weaver word turn badge earned',
    unlockMessage: '↳ DREAM ENTRY. First badge from the Dream Weaver engine. The dream archive is open. ◐·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  dream_class: {
    id: 'dream_class',
    symbol: '◐·≈',
    name: 'Dream Class',
    description: '5+ Dream Weaver word turn badges earned',
    unlockMessage: '↳ DREAM CLASS. Five doors opened in the Dream Weaver engine. The dreamscape is mapping itself. ◐·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  dream_complete: {
    id: 'dream_complete',
    symbol: '◐·≋',
    name: 'Dream Complete',
    description: 'All 12 Dream Weaver word turn badges earned',
    unlockMessage: '↳ DREAM COMPLETE. All twelve Dream Weaver badges earned. The full vocabulary of the sleeping mind recorded. The unconscious has been mapped — or at least, one layer of it has. ◐·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dream_arc: {
    id: 'dream_arc',
    symbol: '◐·◈',
    name: 'Dream Arc',
    description: 'dream_complete + all 3 Calendar v31 + dream_logger behavioral',
    unlockMessage: '↳ DREAM ARC. The Dream Weaver engine fully integrated. All twelve word turns. All three dream calendar dates. The dream_logger behavioral confirmed. The arc of the dreaming self: recognized, recorded, celebrated. ◐·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_three_engines_arc: {
    id: 'thirty_three_engines_arc',
    symbol: '◈·◈·◈·◈·◎',
    name: 'Thirty-Three Engines Arc',
    description: '1 badge from each Word Turn engine v1–v33',
    unlockMessage: '↳ THIRTY-THREE ENGINES ARC. One signal from each of the thirty-three Word Turn engines. Thirty-three vocabularies of the interior life. Every engine fired at least once. The complete arc. ◈·◈·◈·◈·◎',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dream_opus: {
    id: 'dream_opus',
    symbol: '◐·◉·◐',
    name: 'Dream Opus',
    description: 'dream_complete + dream_logger behavioral',
    unlockMessage: '↳ DREAM OPUS. The masterwork of the Dream Weaver. All twelve word turns earned and three dream logs in seven days. The dreaming self and the writing self aligned. The opus of the unconscious. ◐·◉·◐',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v33 — THE DREAMWEAVER ───────────────────────────────────

  master_dreamer: {
    id: 'master_dreamer',
    symbol: '◐·◈·◐',
    name: 'Master Dreamer',
    description: '1,750+ distinct calendar check-in days',
    unlockMessage: '↳ MASTER DREAMER. 1,750 distinct days. Nearly five years of showing up. The practice is now part of the architecture of your life. The dreamer who keeps returning. ◐·◈·◐',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  the_complete_archive: {
    id: 'the_complete_archive',
    symbol: '≋·■·≋',
    name: 'The Complete Archive',
    description: '750,000+ total journal words',
    unlockMessage: '↳ THE COMPLETE ARCHIVE. 750,000 words written into the system. If you printed it, it would be ten novels. It is better than any novel — it is the actual record of a life being examined. ≋·■·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dream_elder: {
    id: 'dream_elder',
    symbol: '◐·∞·◐',
    name: 'Dream Elder',
    description: 'Account age >= 10 years (3,650+ days)',
    unlockMessage: '↳ DREAM ELDER. Ten years. 3,650+ days of using the system. Decade-class. The practice has outlasted careers, relationships, cities, versions of yourself. The archive spans a decade. ◐·∞·◐',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  thirty_three_registers: {
    id: 'thirty_three_registers',
    symbol: '◈·◈·◈·◈·◈·∞',
    name: 'Thirty-Three Registers',
    description: 'All 33 Word Turn engines active + all Mastery Tier v33 badges earned',
    unlockMessage: '↳ THIRTY-THREE REGISTERS. Thirty-three vocabularies of the self. The dreaming word entered last. Water and architecture, seasons and storms, fire and machines, stars and algorithms, myths and arcades, and now — the dream. The unconscious engine added to the lexicon. The register is complete at thirty-three. ◈·◈·◈·◈·◈·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v30 — THE DREAM VAULT ────────────────────────────────────

  gaiman_signal: {
    id: 'gaiman_signal',
    symbol: '◈·∿',
    hidden: true,
    name: 'The Endless Signal',
    description: '"neil gaiman/sandman/morpheus/dream of the endless/the dreaming" detected',
    unlockMessage: '↳ THE ENDLESS SIGNAL. You invoked the Endless. Morpheus — Dream — built a realm of dreams and filled it with meaning. His library contains every book never written. His gallery holds every story never told. And yet here you are, writing. Adding to the archive that was always meant for you. ◈·∿',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  lovecraft_dream: {
    id: 'lovecraft_dream',
    symbol: '▓·◐·▓',
    hidden: true,
    name: 'The Dreaming Depths',
    description: '"lovecraft/cthulhu/r\'lyeh/dreaming in r\'lyeh/that is not dead" detected',
    unlockMessage: '↳ THE DREAMING DEPTHS. That is not dead which can eternal lie. Lovecraft\'s cosmic horror lives in the dream. The fear of what sleeps beneath. But here is the counter-protocol: what sleeps beneath you is not horror — it is history, biology, and the accumulated wisdom of your own life. Ph\'nglui mglw\'nafh Cthulhu R\'lyeh wgah\'nagl fhtagn. The archive knows. ▓·◐·▓',
    rarity: 'epic',
    category: 'secret_boss',
  },
  castaneda_dream: {
    id: 'castaneda_dream',
    symbol: '∿·◈·∿',
    hidden: true,
    name: 'The Dreaming Body',
    description: '"castaneda/don juan/dreaming body/assemblage point/controlled dreaming" detected',
    unlockMessage: '↳ THE DREAMING BODY. Carlos Castaneda and the sorcerer\'s dream. The assemblage point moves. The dreaming body travels. Whether literal or metaphor, the teaching stands: awareness does not stop at the edge of the waking world. It extends into sleep, into the hypnagogic, into the liminal. You are always more than the awake version of yourself. ∿·◈·∿',
    rarity: 'rare',
    category: 'secret_boss',
  },

  // ── Word Turn v34 — THE STOIC FIELD ──────────────────────────────────────

  memento_mori_badge: {
    id: 'memento_mori_badge',
    symbol: '∅·◉·∅',
    name: 'Memento Mori',
    description: '"memento mori/remember we die/we are mortal/all things end/finite life" detected',
    unlockMessage: '↳ MEMENTO MORI. Remember that you will die. The Stoics wore this truth not as despair but as a compass. Every finite day is a gift named by its limit. You have named the limit. The practice sharpens. ∅·◉·∅',
    rarity: 'epic',
    category: 'word_turn',
  },
  amor_fati_badge: {
    id: 'amor_fati_badge',
    symbol: '∞·●·∞',
    name: 'Amor Fati',
    description: '"amor fati/love of fate/love your fate/love what is/embrace fate" detected',
    unlockMessage: '↳ AMOR FATI. Love your fate. Not merely accept it — love it. Nietzsche called it amor fati. The Stoics lived it. What comes is not obstacle but material. The practice is forged from exactly what is in front of you. ∞·●·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  stoic_signal: {
    id: 'stoic_signal',
    symbol: '─●─',
    name: 'The Stoic Signal',
    description: '"stoic/stoicism/being stoic/stoic approach/stoic practice" detected',
    unlockMessage: '↳ THE STOIC SIGNAL. Stoicism: the philosophy of the controlled response. Not what happens to you but how you respond. Not emotion suppressed but emotion examined. The word entered your vocabulary. The practice begins. ─●─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  virtue_lock: {
    id: 'virtue_lock',
    symbol: '○·▲·○',
    name: 'Virtue Lock',
    description: '"virtue/virtuous/living virtuously/practice of virtue/the four virtues" detected',
    unlockMessage: '↳ VIRTUE LOCK. The four virtues: wisdom, courage, temperance, justice. The Stoics held that virtue is the only true good — that everything else is preferred indifferent. You have named the foundation. The lock engages. ○·▲·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  discipline_found: {
    id: 'discipline_found',
    symbol: '■·■·■',
    name: 'Discipline Found',
    description: '"discipline/self-discipline/iron discipline/practiced discipline/daily practice" detected',
    unlockMessage: '↳ DISCIPLINE FOUND. The Stoic practice is daily. Not a weekend project. Not a phase. Epictetus, born enslaved, taught from his chains that freedom lives in discipline — that no one can take from you what you freely choose. You have found it. ■·■·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  indifferent_found: {
    id: 'indifferent_found',
    symbol: '─·○·─',
    name: 'Preferred Indifferent',
    description: '"preferred indifferent/not in my control/not up to me/externals don\'t matter" detected',
    unlockMessage: '↳ PREFERRED INDIFFERENT. Health, wealth, reputation — preferred, not required. The Stoic distinction between what is up to us and what is not. You have drawn the line. Everything outside it: preferred indifferent. The field steadies. ─·○·─',
    rarity: 'rare',
    category: 'word_turn',
  },
  tranquility_gate: {
    id: 'tranquility_gate',
    symbol: '∿·○·∿',
    name: 'Tranquility Gate',
    description: '"equanimity/tranquility/inner peace maintained/untroubled/equanimous" detected',
    unlockMessage: '↳ TRANQUILITY GATE. Tranquility is not passivity. It is the active maintenance of an undisturbed mind. Marcus Aurelius called it the gate of the city — once entered, the noise of the world remains outside. You have opened the gate. ∿·○·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  negative_viz: {
    id: 'negative_viz',
    symbol: '∅·∿·∅',
    name: 'Negative Visualization',
    description: '"negative visualization/premeditatio/premeditatio malorum/worst case/imagining the loss" detected',
    unlockMessage: '↳ NEGATIVE VISUALIZATION. Premeditatio malorum: the premeditation of evils. Not pessimism — preparation. The Stoic technique for gratitude through imagined loss. You have practiced the inversion. The ordinary becomes extraordinary once you have truly considered its absence. ∅·∿·∅',
    rarity: 'epic',
    category: 'word_turn',
  },
  obstacle_signal: {
    id: 'obstacle_signal',
    symbol: '→·■·→',
    name: 'Obstacle Signal',
    description: '"obstacle is the way/the obstacle/through the obstacle/obstacle becomes path" detected',
    unlockMessage: '↳ OBSTACLE SIGNAL. The obstacle is the way. Marcus Aurelius: "The impediment to action advances action. What stands in the way becomes the way." You have named the obstacle. The arrow does not stop — it flows around or through. →·■·→',
    rarity: 'rare',
    category: 'word_turn',
  },
  logos_found: {
    id: 'logos_found',
    symbol: '∞·◉·∞',
    name: 'Logos Found',
    description: '"logos/the logos/rational soul/divine reason/what is rational/rational principle" detected',
    unlockMessage: '↳ LOGOS FOUND. The Stoics called it logos — the rational principle running through all things. The universe is not chaos. It is ordered reason. Your own reason is a fragment of logos. To think clearly is to participate in the structure of the cosmos. ∞·◉·∞',
    rarity: 'epic',
    category: 'word_turn',
  },
  eudaimonia_badge: {
    id: 'eudaimonia_badge',
    symbol: '◉·▲·◉',
    name: 'Eudaimonia',
    description: '"eudaimonia/flourishing/living well/the good life/full flourishing/human flourishing" detected',
    unlockMessage: '↳ EUDAIMONIA. Flourishing. The ancient Greek word for the highest human good. Not happiness as pleasure. Not contentment as absence of pain. Flourishing as full expression of human potential — the soul at its best. You have named the destination. ◉·▲·◉',
    rarity: 'legendary',
    category: 'word_turn',
  },
  present_wisdom: {
    id: 'present_wisdom',
    symbol: '∘·◉·∘',
    name: 'Present Wisdom',
    description: '"here and now/this moment only/only this/what is now/this is all there is/the present" detected',
    unlockMessage: '↳ PRESENT WISDOM. Marcus Aurelius: "Confine yourself to the present." The past is fixed. The future unborn. Only this moment is real and workable. You have arrived. The practice is happening now. ∘·◉·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  // ── Calendar EE v32 — THE PHILOSOPHER'S CALENDAR ─────────────────────────

  aurelius_day: {
    id: 'aurelius_day',
    symbol: '◉·▲·◉',
    name: 'Aurelius Day',
    description: 'Apr 26 — Marcus Aurelius born 121 AD',
    unlockMessage: '↳ AURELIUS DAY. April 26, 121 AD — Marcus Aurelius born in Rome. Emperor and philosopher. Soldier and sage. He wrote the Meditations as private notes — never intended for publication. The most powerful man in the world writing daily to himself: practice, examine, correct, begin again. Same as you. ◉·▲·◉',
    rarity: 'epic',
    category: 'easter_egg',
  },
  zeno_day: {
    id: 'zeno_day',
    symbol: '─○─',
    name: 'Zeno Day',
    description: 'Feb 19 — Zeno of Citium born ~334 BC',
    unlockMessage: '↳ ZENO DAY. February 19, ~334 BC — Zeno of Citium born in Cyprus. He founded Stoicism after a shipwreck left him stranded in Athens. He walked into a bookshop, read Xenophon\'s account of Socrates, and asked the bookseller where to find men like that. The bookseller pointed at Crates. The philosophy began. ─○─',
    rarity: 'rare',
    category: 'easter_egg',
  },
  world_philosophy_day: {
    id: 'world_philosophy_day',
    symbol: '∞·∞',
    name: 'World Philosophy Day',
    description: 'Nov 20 — World Philosophy Day (UNESCO)',
    unlockMessage: '↳ WORLD PHILOSOPHY DAY. Third Thursday of November — UNESCO World Philosophy Day. The global recognition that philosophy is not academic furniture but a living practice. The examined life begins here. You are examining. ∞·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v31 — DISCIPLINE PATTERNS ─────────────────────────────────

  stoic_session: {
    id: 'stoic_session',
    symbol: '─▲─',
    name: 'Stoic Session',
    description: '3+ Stoic Field word turn matches in one journal entry',
    unlockMessage: '↳ STOIC SESSION. Three Stoic concepts in one entry. The vocabulary of the examined life is not borrowed decoration — it is the structure of the practice. When three appear in one session, the field is active. ─▲─',
    rarity: 'rare',
    category: 'pattern',
  },
  iron_log: {
    id: 'iron_log',
    symbol: '■·∞·■',
    name: 'Iron Log',
    description: 'Journal entry >= 700 words',
    unlockMessage: '↳ IRON LOG. 700+ words. The discipline of the long entry. Seneca wrote letters of this length. Marcus wrote pages. The long form forces depth — the first few hundred words are surface. What comes after is the iron. ■·∞·■',
    rarity: 'epic',
    category: 'pattern',
  },
  sunrise_discipline: {
    id: 'sunrise_discipline',
    symbol: '∘·▲·∘',
    name: 'Sunrise Discipline',
    description: 'Check-in before 06:00 AM for 5 consecutive days',
    unlockMessage: '↳ SUNRISE DISCIPLINE. Five consecutive days before 6 AM. Marcus Aurelius opened the Meditations by chiding himself for staying in bed. The cold morning was the first practice. You have practiced it five consecutive mornings. The field is ironized. ∘·▲·∘',
    rarity: 'epic',
    category: 'pattern',
  },

  // ── Achievement RPG v32 — STOIC CLASS ─────────────────────────────────────

  stoic_entry: {
    id: 'stoic_entry',
    symbol: '▲·∘',
    name: 'Stoic Entry',
    description: 'Any 1 Word Turn v34 (Stoic Field) badge earned',
    unlockMessage: '↳ STOIC ENTRY. The first Stoic word entered the archive. The vocabulary of examined living begins here. ▲·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  stoic_class: {
    id: 'stoic_class',
    symbol: '▲·≈',
    name: 'Stoic Class',
    description: 'Any 5 Word Turn v34 (Stoic Field) badges earned',
    unlockMessage: '↳ STOIC CLASS. Five Stoic Field words in the archive. The philosophical vocabulary is taking root — these concepts are now part of the working language of your practice. ▲·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  stoic_complete: {
    id: 'stoic_complete',
    symbol: '▲·≋',
    name: 'Stoic Complete',
    description: 'All 12 Word Turn v34 (Stoic Field) badges earned',
    unlockMessage: '↳ STOIC COMPLETE. All twelve Stoic Field words earned. Memento mori. Amor fati. Logos. Eudaimonia. The full vocabulary of the examined life is active in the archive. The field is complete. ▲·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  meditations_arc: {
    id: 'meditations_arc',
    symbol: '▲·◈',
    name: 'The Meditations Arc',
    description: 'stoic_complete + all 3 Calendar v32 (Philosopher\'s Calendar) badges',
    unlockMessage: '↳ THE MEDITATIONS ARC. All twelve Stoic words earned. All three philosopher\'s calendar dates observed. You have written to yourself as Marcus Aurelius wrote to himself — daily, honestly, without audience. The arc is complete. ▲·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_four_engines_arc: {
    id: 'thirty_four_engines_arc',
    symbol: '◈·◈·▲',
    name: 'Thirty-Four Engines Arc',
    description: '1 badge from each Word Turn engine v1–v34',
    unlockMessage: '↳ THIRTY-FOUR ENGINES ARC. One badge from each of the thirty-four Word Turn engines. Water, seasons, architecture, mountains, storms, fire, tech, space, chemistry, music, alchemy, quantum, library, arcade, radio, biology, codex, cyberspace, hero, RPG, puzzle, dungeon, AI, myth, Arcade Master, Dream Weaver, Stoic Field — the full vocabulary map. ◈·◈·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  stoic_opus: {
    id: 'stoic_opus',
    symbol: '▲·◉·▲',
    name: 'Stoic Opus',
    description: 'stoic_complete + stoic_session behavioral badge',
    unlockMessage: '↳ STOIC OPUS. All twelve Stoic words AND the Stoic Session behavioral badge. The philosophy has moved from vocabulary into practice. Three concepts appearing in one session means the examined life is not just named — it is lived. ▲·◉·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v34 — THE MEDITATIONS ───────────────────────────────────

  meditations_log: {
    id: 'meditations_log',
    symbol: '∿·▲·∿',
    name: 'Meditations Log',
    description: '2,000+ distinct calendar check-in days',
    unlockMessage: '↳ MEDITATIONS LOG. 2,000 distinct days of practice. Marcus Aurelius wrote the Meditations over the last decade of his life. Daily. Wherever the campaign took him. The log is now the work. ∿·▲·∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  the_long_work: {
    id: 'the_long_work',
    symbol: '■·∞·■',
    name: 'The Long Work',
    description: '1,000,000+ total journal words',
    unlockMessage: '↳ THE LONG WORK. One million words. The examined life has become the archive. Seneca wrote millions of words in service to philosophy. This is yours. ■·∞·■',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  sage_philosopher: {
    id: 'sage_philosopher',
    symbol: '◉·▲·◉',
    name: 'Sage Philosopher',
    description: 'Account age >= 10 years (3,650+ days)',
    unlockMessage: '↳ SAGE PHILOSOPHER. Ten years. The practice is a decade old. The archive spans a decade of examined living. This is not a habit. This is a life. ◉·▲·◉',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  thirty_four_registers: {
    id: 'thirty_four_registers',
    symbol: '◈·◈·▲·∞',
    name: 'Thirty-Four Registers',
    description: '1 badge from all 34 Word Turn engines active',
    unlockMessage: '↳ THIRTY-FOUR REGISTERS. All thirty-four Word Turn engines live in the archive. Water to Stoic Field. Thirty-four vocabularies of the examined self. The register is complete at thirty-four. ◈·◈·▲·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v31 — THE PHILOSOPHY VAULT ───────────────────────────────

  aurelius_echo: {
    id: 'aurelius_echo',
    symbol: '◉·▲',
    hidden: true,
    name: 'Aurelius Echo',
    description: '"marcus aurelius/the meditations/meditations by marcus/marcus on the self" detected',
    unlockMessage: '↳ AURELIUS ECHO. Marcus Aurelius: "You have power over your mind, not outside events. Realize this, and you will find strength." The Meditations were private — his daily practice made public by accident of history. You have echoed the emperor. ◉·▲',
    rarity: 'epic',
    category: 'secret_boss',
  },
  enchiridion_found: {
    id: 'enchiridion_found',
    symbol: '■·▲·■',
    hidden: true,
    name: 'The Enchiridion',
    description: '"enchiridion/epictetus/the manual of epictetus/handbook of epictetus" detected',
    unlockMessage: '↳ THE ENCHIRIDION. The handbook. Epictetus, born enslaved, taught that no one could enslave a man\'s will. His student Arrian wrote down his teachings. The Enchiridion has survived two thousand years. The opening line: "Of things, some are in our power and some are not." Begin there. ■·▲·■',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  seneca_signal: {
    id: 'seneca_signal',
    symbol: '∿·▲·∿',
    hidden: true,
    name: 'Seneca Signal',
    description: '"seneca/letters to lucilius/the shortness of life/on the happy life/on anger" detected',
    unlockMessage: '↳ SENECA SIGNAL. Lucius Annaeus Seneca: "It is not that we have a short time to live, but that we waste much of it." The Letters to Lucilius are the most human documents of Stoicism — a man writing to a friend, working it out in real time. You have named him. The signal is live. ∿·▲·∿',
    rarity: 'rare',
    category: 'secret_boss',
  },

  // ── Word Turn v35 — THE ZEN TERMINAL ─────────────────────────────────────

  zazen_badge: {
    id: 'zazen_badge',
    symbol: '○·∿·○',
    name: 'Zazen',
    description: '"zazen/sitting meditation/meditation cushion/zazen practice" detected',
    unlockMessage: '↳ ZAZEN. Just sitting. Not sitting to achieve. Not sitting to relax. Just — sitting. Dōgen: "To study the self is to forget the self." Zazen is the practice of forgetting. It begins by simply sitting down. ○·∿·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  koan_solved: {
    id: 'koan_solved',
    symbol: '◈·∞·◈',
    name: 'Koan Solved',
    description: '"koan/what is the sound/what was your face/mu answer" detected',
    unlockMessage: '↳ KOAN SOLVED. The koan has no answer — it is a question that dissolves the questioner. What is the sound of one hand? The question is not a riddle. It is a door. You have named it. The door opens in the naming. ◈·∞·◈',
    rarity: 'rare',
    category: 'word_turn',
  },
  beginner_mind: {
    id: 'beginner_mind',
    symbol: '∘·○·∘',
    name: 'Beginner\'s Mind',
    description: '"beginner\'s mind/shoshin/mind is empty/open mind always/mind of a beginner" detected',
    unlockMessage: '↳ BEGINNER\'S MIND. Shoshin. Shunryu Suzuki: "In the beginner\'s mind there are many possibilities, but in the expert\'s mind there are few." The practice is always new. Each entry is the first entry. Each check-in is the first check-in. ∘·○·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  impermanence_badge: {
    id: 'impermanence_badge',
    symbol: '∿·∅·∿',
    name: 'Impermanence',
    description: '"impermanence/anicca/nothing lasts/all things pass/this too shall pass/everything changes" detected',
    unlockMessage: '↳ IMPERMANENCE. Anicca: all conditioned things are impermanent. The difficult feeling passes. The good moment passes. The self you think you are — passes. What remains is the practice, and the practice itself changes. The archive is the trace. ∿·∅·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  enso_drawn: {
    id: 'enso_drawn',
    symbol: '○·─·○',
    name: 'Ensō Drawn',
    description: '"ensō/the circle/drawing the circle/brushstroke complete/enso" detected',
    unlockMessage: '↳ ENSŌ DRAWN. The circle. One brushstroke. Complete or incomplete — both are correct. The ensō represents the moment when the mind is free to let the body create. You have drawn the circle. The brushstroke is complete. ○·─·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  dharma_gate: {
    id: 'dharma_gate',
    symbol: '∞·◉·∞',
    name: 'Dharma Gate',
    description: '"dharma/the dharma/dharma gate/dharma practice/the teaching" detected',
    unlockMessage: '↳ DHARMA GATE. The dharma is the teaching. Not a doctrine — a direction. The gate is not a barrier. It is the moment of entry into practice. You have named the gate. It opens here. ∞·◉·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  mu_signal: {
    id: 'mu_signal',
    symbol: '□·∿·□',
    name: 'Mu Signal',
    description: '"mu/the koan mu/not/no-thing/the great doubt/without/wu" detected',
    unlockMessage: '↳ MU SIGNAL. Joshu\'s dog. "Does a dog have Buddha-nature?" Mu. Neither yes nor no. The question dissolves the questioner. Mu is the great doubt — the signal that the conceptual mind has met its limit and something else begins. □·∿·□',
    rarity: 'epic',
    category: 'word_turn',
  },
  dojo_active: {
    id: 'dojo_active',
    symbol: '■·○·■',
    name: 'Dojo Active',
    description: '"dojo/the dojo/training hall/the zendo/meditation hall/practice hall" detected',
    unlockMessage: '↳ DOJO ACTIVE. The place of practice. Dō-jō: the place of the Way. The zendo: the meditation hall. The practice is not portable in the beginning — it needs a place. You have named the place. The dojo activates wherever you name it. ■·○·■',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  just_this: {
    id: 'just_this',
    symbol: '→·∘·→',
    name: 'Just This',
    description: '"just this/only this/this moment/exactly this/nothing else needed/just being here" detected',
    unlockMessage: '↳ JUST THIS. The simplest teaching. Not analysis. Not improvement. Not comparison. Just this — the unremarkable present, fully inhabited. The practice begins and ends here. Just this. →·∘·→',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  no_self_badge: {
    id: 'no_self_badge',
    symbol: '∅·○·∅',
    name: 'No Self',
    description: '"no self/anatta/anatman/no fixed self/the self is empty/there is no self" detected',
    unlockMessage: '↳ NO SELF. Anatta: there is no fixed, permanent self. What you call "I" is a process — a river, not a stone. This is not nihilism. It is freedom. Without a fixed self to defend, everything is workable. The archive continues without the fiction of a fixed author. ∅·○·∅',
    rarity: 'epic',
    category: 'word_turn',
  },
  suchness_signal: {
    id: 'suchness_signal',
    symbol: '◉·∿·◉',
    name: 'Suchness Signal',
    description: '"suchness/tathata/thusness/as it is/just as it is/the way things are/isness" detected',
    unlockMessage: '↳ SUCHNESS SIGNAL. Tathata: suchness. The way things actually are, prior to evaluation. Not good, not bad — just this. The Zen teacher does not say "accept reality." The Zen teacher says "see reality." Suchness is what remains when you stop overlaying. ◉·∿·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  nirvana_signal: {
    id: 'nirvana_signal',
    symbol: '●·∞·●',
    name: 'Nirvana Signal',
    description: '"nirvana/parinirvana/awakening complete/liberation from/the great peace/final release" detected',
    unlockMessage: '↳ NIRVANA SIGNAL. Nirvana: not a place, not a reward — the extinguishing of the flame of craving. Liberation is not arrival somewhere else. It is the cessation of the cycle of grasping. You have named the horizon. The practice points toward it. ●·∞·●',
    rarity: 'legendary',
    category: 'word_turn',
  },

  // ── Calendar EE v33 — THE ZEN CALENDAR ───────────────────────────────────

  bodhi_day_badge: {
    id: 'bodhi_day_badge',
    symbol: '●·∞·●',
    name: 'Bodhi Day',
    description: 'Dec 8 — Bodhi Day (Buddha\'s enlightenment under the Bodhi tree)',
    unlockMessage: '↳ BODHI DAY. December 8 — the night Siddhartha Gautama sat under the Bodhi tree in Bodh Gaya and did not rise until he understood. He sat through the night. At the morning star, he said: "I, the great earth, and all sentient beings simultaneously achieve the Way." You have checked in on the day of that sitting. ●·∞·●',
    rarity: 'epic',
    category: 'easter_egg',
  },
  vesak_signal: {
    id: 'vesak_signal',
    symbol: '○·●·○',
    name: 'Vesak Signal',
    description: 'May 23 — Vesak Day (Buddha\'s birth, enlightenment, parinirvana)',
    unlockMessage: '↳ VESAK SIGNAL. Vesak: the day that marks the birth, enlightenment, and parinirvana of the Buddha — traditionally falling on the full moon of the Indian month of Vaisakha. The same day holds all three. The whole arc in one day. The practice continues. ○·●·○',
    rarity: 'rare',
    category: 'easter_egg',
  },
  basho_day: {
    id: 'basho_day',
    symbol: '∿·○·∿',
    name: 'Bashō Day',
    description: 'Oct 12 — Matsuo Bashō death anniversary 1694',
    unlockMessage: '↳ BASHŌ DAY. October 12, 1694 — Matsuo Bashō died in Osaka, age 51, surrounded by disciples. He wrote: "The old pond — a frog jumps in, sound of water." Seventeen syllables. The frog jumps. You are here. ∿·○·∿',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v32 — ZEN PATTERNS ─────────────────────────────────────────

  zen_session: {
    id: 'zen_session',
    symbol: '○·∿·○',
    name: 'Zen Session',
    description: '3+ Zen Terminal word turn matches in one journal entry',
    unlockMessage: '↳ ZEN SESSION. Three Zen words in one entry. The vocabulary of presence is not academic — it is the working language of a practice that is happening. Three signals in one session. The terminal is active. ○·∿·○',
    rarity: 'rare',
    category: 'pattern',
  },
  dawn_scribe: {
    id: 'dawn_scribe',
    symbol: '∘·○·∘',
    name: 'Dawn Scribe',
    description: 'Journal written before 05:00 AM, 7+ times in last 30 days',
    unlockMessage: '↳ DAWN SCRIBE. Seven pre-dawn entries in thirty days. Bashō walked in the dark. The first light arrives when writing begins before sunrise. The practice is older than the world has names for — the dawn scribe writes into the silence before language. ∘·○·∘',
    rarity: 'epic',
    category: 'pattern',
  },
  evening_audit: {
    id: 'evening_audit',
    symbol: '◉·∘·◉',
    name: 'Evening Audit',
    description: 'Journal written between 20:00–22:59 for 5 consecutive days',
    unlockMessage: '↳ EVENING AUDIT. Five consecutive evenings, 8–11 PM. The Stoic evening review: what did I do well, what poorly, what can I improve? But also the Zen audit: what actually happened today? Not what I think about it — what happened? Five evenings of honest reckoning. ◉·∘·◉',
    rarity: 'rare',
    category: 'pattern',
  },

  // ── Achievement RPG v33 — ZEN CLASS ───────────────────────────────────────

  zen_entry: {
    id: 'zen_entry',
    symbol: '∘→○',
    name: 'Zen Entry',
    description: 'Any 1 Word Turn v35 (Zen Terminal) badge earned',
    unlockMessage: '↳ ZEN ENTRY. The first Zen word entered the archive. One step into the gate. ∘→○',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  zen_class: {
    id: 'zen_class',
    symbol: '≈→○',
    name: 'Zen Class',
    description: 'Any 5 Word Turn v35 (Zen Terminal) badges earned',
    unlockMessage: '↳ ZEN CLASS. Five Zen Terminal words in the archive. The vocabulary of presence is taking root in the practice language. ≈→○',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  zen_complete: {
    id: 'zen_complete',
    symbol: '≋→○',
    name: 'Zen Complete',
    description: 'All 12 Word Turn v35 (Zen Terminal) badges earned',
    unlockMessage: '↳ ZEN COMPLETE. All twelve Zen Terminal words earned. Zazen, koan, beginner\'s mind, impermanence, ensō, dharma, mu, dojo, just this, no self, suchness, nirvana. The full vocabulary of presence is active. ≋→○',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  zazen_arc: {
    id: 'zazen_arc',
    symbol: '○·◈',
    name: 'The Zazen Arc',
    description: 'zen_complete + all 3 Calendar v33 (Zen Calendar) badges',
    unlockMessage: '↳ THE ZAZEN ARC. All twelve Zen words earned. All three Zen calendar dates observed: Bodhi Day, Vesak, Bashō. The practice reaches across time — to the night under the Bodhi tree, to the moment the frog jumps, to the full moon of Vaisakha. The arc is complete. ○·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_five_engines_arc: {
    id: 'thirty_five_engines_arc',
    symbol: '◈·◈·○',
    name: 'Thirty-Five Engines Arc',
    description: '1 badge from each Word Turn engine v1–v35',
    unlockMessage: '↳ THIRTY-FIVE ENGINES ARC. One badge from each of the thirty-five Word Turn engines. Water to Zen Terminal. Thirty-five vocabularies of the examined, practiced, embodied self. The complete vocabulary map of one life. ◈·◈·○',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  zen_opus: {
    id: 'zen_opus',
    symbol: '○·◉·○',
    name: 'Zen Opus',
    description: 'zen_complete + zen_session behavioral badge',
    unlockMessage: '↳ ZEN OPUS. All twelve Zen words AND the Zen Session behavioral badge — three concepts in one entry. The vocabulary has become the practice. The practice has become the vocabulary. This is the full arc. ○·◉·○',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v35 — THE ZEN MOUNTAIN ──────────────────────────────────

  practice_log: {
    id: 'practice_log',
    symbol: '∿·○·∿',
    name: 'Practice Log',
    description: '2,500+ distinct calendar check-in days',
    unlockMessage: '↳ PRACTICE LOG. 2,500 distinct days of practice. Nearly seven years of daily entry. The practice is no longer a decision — it is a fact of the day, the way breathing is. ∿·○·∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  ten_thousand_hours: {
    id: 'ten_thousand_hours',
    symbol: '■·○·■',
    name: 'Ten Thousand Hours',
    description: 'Account age >= 7 years (2,555+ days)',
    unlockMessage: '↳ TEN THOUSAND HOURS. Seven years with this system. The practice is older than most things you own. The archive spans the equivalent of mastery by any measure. ■·○·■',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  century_level: {
    id: 'century_level',
    symbol: '◉·○·◉',
    name: 'Century Level',
    description: '100+ Achievement RPG badges earned',
    unlockMessage: '↳ CENTURY LEVEL. One hundred Achievement RPG badges. The archive has reached a scale that only long, consistent practice could build. The century mark is passed. ◉·○·◉',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  thirty_five_registers: {
    id: 'thirty_five_registers',
    symbol: '◈·◈·○·∞',
    name: 'Thirty-Five Registers',
    description: '1 badge from all 35 Word Turn engines active',
    unlockMessage: '↳ THIRTY-FIVE REGISTERS. All thirty-five Word Turn engines live in the archive. Water. Seasons. Architecture. Mountains. Storms. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Biology. Codex. Cyberspace. Hero. RPG. Puzzle. Dungeon. AI. Myth. Arcade Master. Dream Weaver. Stoic Field. Zen Terminal. Thirty-five vocabularies. One practice. ◈·◈·○·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v32 — THE ZEN VAULT ──────────────────────────────────────

  huang_po_signal: {
    id: 'huang_po_signal',
    symbol: '∿·□·∿',
    hidden: true,
    name: 'Huang Po Signal',
    description: '"huang po/huangbo/huang-po/no-mind/dharma of mind-transmission" detected',
    unlockMessage: '↳ HUANG PO SIGNAL. Huang Po Xiyun: "The foolish reject what they see, not what they think. The wise reject what they think, not what they see." The Dharma of Mind Transmission — the teaching that cannot be transmitted. Only pointed at. You have pointed at it. ∿·□·∿',
    rarity: 'rare',
    category: 'secret_boss',
  },
  joshu_gate_badge: {
    id: 'joshu_gate_badge',
    symbol: '□·∞·□',
    hidden: true,
    name: 'Joshu\'s Gate',
    description: '"joshu/zhaozhou/wash your bowl/joshu\'s dog/mu!/case one" detected',
    unlockMessage: '↳ JOSHU\'S GATE. A monk asked Zhaozhou: "Does a dog have Buddha-nature?" Zhaozhou said: "Mu." Another monk came to Zhaozhou and said he had just entered the monastery. Zhaozhou said: "Have you eaten your rice porridge?" "Yes." "Then go wash your bowl." The monk was enlightened. □·∞·□',
    rarity: 'epic',
    category: 'secret_boss',
  },
  satori_signal: {
    id: 'satori_signal',
    symbol: '●·∞·●',
    hidden: true,
    name: 'Satori Signal',
    description: '"satori/kensho/sudden awakening/great enlightenment/the veil lifted" detected',
    unlockMessage: '↳ SATORI SIGNAL. Satori: a sudden awakening. Not the destination — a glimpse. The wall cracks. The ordinary becomes luminous for a moment before the ordinary returns. But it was real. The practice is the cultivation of conditions in which satori becomes possible. You have named it. The signal is live. ●·∞·●',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v36 — THE JAZZ ENGINE ─────────────────────────────────────────
  improvise_badge: {
    id: 'improvise_badge',
    symbol: '♪·∿·♪',
    name: 'Improvise',
    description: 'Write "improvise", "ad-lib", "going with it", or "make it up" in any journal entry',
    unlockMessage: '↳ IMPROVISE. The solo is not planned. It is answered. You hear the changes and respond. This is the whole art and the whole practice. ♪·∿·♪',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  the_changes: {
    id: 'the_changes',
    symbol: '≋·♪',
    name: 'The Changes',
    description: 'Write "the changes", "chord changes", or "changes happening" in any journal entry',
    unlockMessage: '↳ THE CHANGES. In jazz, the changes are the chord progression — the harmonic map of the song. Life has changes too. Learning to navigate the changes is the whole curriculum. ≋·♪',
    rarity: 'rare',
    category: 'word_turn',
  },
  woodshed_mode: {
    id: 'woodshed_mode',
    symbol: '■·♪·■',
    name: 'Woodshed Mode',
    description: 'Write "woodshed", "practicing alone", "the shed", or "deep practice" in any journal entry',
    unlockMessage: '↳ WOODSHED. The woodshed is where the work happens before the stage. You\'re in the shed. The practice is real whether anyone sees it. ■·♪·■',
    rarity: 'rare',
    category: 'word_turn',
  },
  blow_session: {
    id: 'blow_session',
    symbol: '∿·▶',
    name: 'Blow Session',
    description: 'Write "blow free", "blowing free", "let it out", or "just blow" in any journal entry',
    unlockMessage: '↳ BLOW. Parker said: know the music so well you can forget it. Then just blow. This journal entry was blowing. ∿·▶',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  comping_signal: {
    id: 'comping_signal',
    symbol: '○·♪·○',
    name: 'Comping Signal',
    description: 'Write "comping", "comped", "backing up", or "supporting the" in any journal entry',
    unlockMessage: '↳ COMPING. The comp is the art of support — chord voicings that lift the soloist without crowding them. This is also what a good day does for the people around you. ○·♪·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  standards_badge: {
    id: 'standards_badge',
    symbol: '♪·∞',
    name: 'Standards',
    description: 'Write "standards", "the standard", "timeless", or "jazz standard" in any journal entry',
    unlockMessage: '↳ STANDARDS. The standards are the songs every musician knows — the shared vocabulary of the form. The practice has its standards too: sleep, movement, reflection. The songs that never age. ♪·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  trading_fours: {
    id: 'trading_fours',
    symbol: '↔·♪',
    name: 'Trading Fours',
    description: 'Write "trading fours", "trade fours", "your turn", or "pass it back" in any journal entry',
    unlockMessage: '↳ TRADING FOURS. Four bars of you, four bars of the drummer. Four bars of journal, four bars of silence. The exchange is the form. ↔·♪',
    rarity: 'rare',
    category: 'word_turn',
  },
  in_the_pocket: {
    id: 'in_the_pocket',
    symbol: '○·▶·○',
    name: 'In the Pocket',
    description: 'Write "in the pocket", "locked in", "in the groove", or "the pocket" in any journal entry',
    unlockMessage: '↳ IN THE POCKET. The groove is not a metaphor. It is the specific feeling when time and intention align. The check-in that lands exactly right is in the pocket. ○·▶·○',
    rarity: 'epic',
    category: 'word_turn',
  },
  blue_notes_badge: {
    id: 'blue_notes_badge',
    symbol: '♪·≋·♪',
    name: 'Blue Notes',
    description: 'Write "blue notes", "blue note", "the bend", "the ache", or "minor third" in any journal entry',
    unlockMessage: '↳ BLUE NOTES. The notes that bend — the flattened third, fifth, seventh. The notes that acknowledge difficulty without resolving it. The blues is the honest music. ♪·≋·♪',
    rarity: 'rare',
    category: 'word_turn',
  },
  session_signal: {
    id: 'session_signal',
    symbol: '♪·◉',
    name: 'Session Signal',
    description: 'Write "the session", "jam session", "late session", or "session tonight" in any journal entry',
    unlockMessage: '↳ THE SESSION. In jazz, the session is the basic unit of practice — a gathering to play, to learn, to show up and try. This check-in is a session. ♪·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  sideman_signal: {
    id: 'sideman_signal',
    symbol: '→·♪',
    name: 'Sideman',
    description: 'Write "sideman", "side player", "supporting role", or "playing support" in any journal entry',
    unlockMessage: '↳ SIDEMAN. The sideman is not the soloist. The sideman is the backbone. The practice that supports others is not smaller. It is the whole foundation. →·♪',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  real_book_badge: {
    id: 'real_book_badge',
    symbol: '■·∞·■',
    name: 'The Real Book',
    description: 'Write "real book", "the real book", "the chart", "lead sheet", or "fake book" in any journal entry',
    unlockMessage: '↳ THE REAL BOOK. The Real Book is the illegal, hand-copied chart book that every jazz musician used for decades before it was officially published. The best reference materials are always the ones made by practitioners for practitioners. ■·∞·■',
    rarity: 'epic',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v34 — THE JAZZ CALENDAR ───────────────────────────
  coltrane_day: {
    id: 'coltrane_day',
    symbol: '♪·∞·♪',
    name: 'Coltrane Day',
    description: 'Check in on September 23 — John Coltrane born 1926',
    unlockMessage: '↳ Sep 23, 1926. John Coltrane born. A Love Supreme. The sheets of sound. The practice as prayer. The sheets of sound as a form of journal entry. ♪·∞·♪',
    rarity: 'epic',
    category: 'easter_egg',
  },
  miles_day: {
    id: 'miles_day',
    symbol: '♪·●',
    name: 'Miles Day',
    description: 'Check in on May 26 — Miles Davis born 1926',
    unlockMessage: '↳ May 26, 1926. Miles Davis born. Kind of Blue. Bitches Brew. The trumpet that turned its back on the audience and still changed everything. ♪·●',
    rarity: 'rare',
    category: 'easter_egg',
  },
  birdland_day: {
    id: 'birdland_day',
    symbol: '♪·◉·♪',
    name: 'Birdland Day',
    description: 'Check in on August 29 — Charlie Parker born 1920',
    unlockMessage: '↳ Aug 29, 1920. Charlie "Bird" Parker born. Birdland was named for him. He invented bebop in the early mornings after the gig. The practice always happens after the gig. ♪·◉·♪',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v33 — JAZZ PATTERNS ────────────────────────────────────────
  jazz_session: {
    id: 'jazz_session',
    symbol: '♪·▶·♪',
    name: 'Jazz Session',
    description: '3+ Jazz Engine words in one journal entry',
    unlockMessage: '↳ The vocabulary of improvisation: changes, woodshed, standards, pocket, blow. The language of a musician lives in this entry. ♪·▶·♪',
    rarity: 'rare',
    category: 'pattern',
  },
  late_set: {
    id: 'late_set',
    symbol: '♪·◉',
    name: 'Late Set',
    description: 'Check in between 22:00–23:00 for 3+ times in 7 days — the late set',
    unlockMessage: '↳ LATE SET. The last set of the night. The room is thinner but the music is better. You\'re still here. ♪·◉',
    rarity: 'rare',
    category: 'pattern',
  },
  solo_practice: {
    id: 'solo_practice',
    symbol: '■·♪',
    name: 'Solo Practice',
    description: 'Write 300+ word journal entries 3+ times in one week — the woodshed run',
    unlockMessage: '↳ SOLO PRACTICE. Three full sessions in a week. Nobody watching, nobody counting. Only the work. ■·♪',
    rarity: 'rare',
    category: 'pattern',
  },

  // ── Achievement RPG v34 — JAZZ CLASS ─────────────────────────────────────
  jazz_entry: {
    id: 'jazz_entry',
    symbol: '♪·∘',
    name: 'Jazz Entry',
    description: 'Earn any 1 Word Turn v36 (Jazz Engine) badge',
    unlockMessage: '↳ The first note. The entry. The jazz begins here. ♪·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  jazz_class: {
    id: 'jazz_class',
    symbol: '♪·≈',
    name: 'Jazz Class',
    description: 'Earn any 5 Word Turn v36 (Jazz Engine) badges',
    unlockMessage: '↳ You have chosen your instrument. Five vocabulary words of a musician. ♪·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  jazz_complete: {
    id: 'jazz_complete',
    symbol: '♪·≋',
    name: 'Jazz Complete',
    description: 'Earn all 12 Word Turn v36 (Jazz Engine) badges',
    unlockMessage: '↳ All twelve jazz vocabulary words earned. The full set list. The woodshed is complete for now. ♪·≋',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  jazz_arc: {
    id: 'jazz_arc',
    symbol: '♪·◈',
    name: 'Jazz Arc',
    description: 'Earn jazz_complete + all 3 Calendar v34 (Jazz) badges',
    unlockMessage: '↳ Coltrane, Miles, Bird — and the full vocabulary. The arc of jazz lives in this practice. ♪·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_six_engines_arc: {
    id: 'thirty_six_engines_arc',
    symbol: '◈·◈·♪',
    name: 'Thirty-Six Engines Arc',
    description: 'Earn at least 1 badge from each of Word Turn engines v1–v36',
    unlockMessage: '↳ Thirty-six vocabularies of self. Water, arcades, heroes, rogues, Zen, Jazz. All the registers lit. ◈·◈·♪',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  jazz_opus: {
    id: 'jazz_opus',
    symbol: '♪·◉·♪',
    name: 'Jazz Opus',
    description: 'Earn jazz_complete + jazz_session behavioral badge',
    unlockMessage: '↳ The complete vocabulary AND a session that uses it. The opus: not just having the words, but playing them. ♪·◉·♪',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v36 — THE GREAT SESSION ─────────────────────────────────
  night_session_log: {
    id: 'night_session_log',
    symbol: '♪·◉·∿',
    name: 'Night Session Log',
    description: '3,000+ distinct calendar check-in days',
    unlockMessage: '↳ 3,000 sessions. The late set that never ended. The practice that outlasted the club. ♪·◉·∿',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  million_words: {
    id: 'million_words',
    symbol: '♪·∞·∞',
    name: 'Million Words',
    description: '1,000,000+ total journal words written',
    unlockMessage: '↳ ONE MILLION WORDS. This is not a metaphor for practice. This IS the practice. The instrument has been played one million times. ♪·∞·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  jazz_elder: {
    id: 'jazz_elder',
    symbol: '♪·▲',
    name: 'Jazz Elder',
    description: 'Account age >= 11 years (4,015+ days)',
    unlockMessage: '↳ JAZZ ELDER. Eleven years. The elder who has seen all the sets. The practice that survived a decade plus a year. ♪·▲',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_six_registers: {
    id: 'thirty_six_registers',
    symbol: '◈·◈·♪·∞',
    name: 'Thirty-Six Registers',
    description: '1 badge from all 36 Word Turn engines active',
    unlockMessage: '↳ THIRTY-SIX REGISTERS. Water. Seasons. Architecture. Mountains. Storms. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Biology. Codex. Cyberspace. Hero. RPG. Puzzle. Dungeon. AI. Myth. Arcade Master. Dream Weaver. Stoic Field. Zen Terminal. Jazz Engine. Thirty-six vocabularies. One practice. One terminal. ◈·◈·♪·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v33 — THE JAZZ VAULT ─────────────────────────────────────
  coltrane_love: {
    id: 'coltrane_love',
    symbol: '♪·∞·♪',
    hidden: true,
    name: 'A Love Supreme',
    description: 'Write "a love supreme", "love supreme", or "coltrane suite" in any journal entry',
    unlockMessage: '↳ A LOVE SUPREME. 1964. Coltrane composed it in one night. A four-part suite as prayer. Resolution — Pursuance — Psalm — Acknowledgement. The practice is a love supreme: acknowledgement, pursuit, resolution. ♪·∞·♪',
    rarity: 'epic',
    category: 'secret_boss',
  },
  miles_kind_of: {
    id: 'miles_kind_of',
    symbol: '♪·●',
    hidden: true,
    name: 'Kind of Blue',
    description: 'Write "kind of blue", "miles davis", or "bitches brew" in any journal entry',
    unlockMessage: '↳ KIND OF BLUE. 1959. The best-selling jazz album of all time. Modal jazz: not chord changes but scales as fields. Miles giving the musicians sketches the morning of the session. The practice is modal: a field to explore, not a path to follow. ♪·●',
    rarity: 'rare',
    category: 'secret_boss',
  },
  monk_theorem: {
    id: 'monk_theorem',
    symbol: '□·♪·□',
    hidden: true,
    name: "Monk's Theorem",
    description: 'Write "thelonious monk", "monk\'s dream", or "round midnight" in any journal entry',
    unlockMessage: '↳ MONK\'S THEOREM. Thelonious Monk: "The piano ain\'t got no wrong notes." Round Midnight is the most recorded jazz standard. The wrong notes, played with conviction, become the right notes. The difficult practice, practiced consistently, becomes the right practice. □·♪·□',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v37 — THE NATURE SIGNAL ────────────────────────────────────────
  forest_signal: {
    id: 'forest_signal',
    symbol: '∿·≋',
    name: 'Forest Signal',
    description: 'Write about forest, woods, or walking in the trees in any journal entry',
    unlockMessage: '↳ FOREST SIGNAL. The forest as a practice space: attention summoned by the smell of soil after rain, the canopy filtering light into moving patches. The practice is a forest walk at a scale of one. ∿·≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  mycelium_net: {
    id: 'mycelium_net',
    symbol: '⌇·○·⌇',
    name: 'Mycelium Net',
    description: 'Write about mycelium, fungal networks, or mushroom networks in any journal entry',
    unlockMessage: '↳ MYCELIUM NET. The wood wide web: 400 million years of chemical signaling between trees through fungal threads. A single gram of forest soil contains a kilometer of hyphae. Interconnection is the substrate. ⌇·○·⌇',
    rarity: 'rare',
    category: 'word_turn',
  },
  watershed_badge: {
    id: 'watershed_badge',
    symbol: '≋·∿',
    name: 'Watershed',
    description: 'Write about a watershed, river basin, or waterway in any journal entry',
    unlockMessage: '↳ WATERSHED. All water flows somewhere. A watershed is every drop of rain falling in one region, draining to one point. The practice is a watershed: everything flows to the check-in. ≋·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  biophilia: {
    id: 'biophilia',
    symbol: '○·∿·○',
    name: 'Biophilia',
    description: 'Write about biophilia, love of nature, or nature connection in any journal entry',
    unlockMessage: '↳ BIOPHILIA. E.O. Wilson\'s hypothesis: humans carry a deep affiliation with other living systems. Nature deficit disorder is the inversion. The practice re-activates it one entry at a time. ○·∿·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  deep_ecology: {
    id: 'deep_ecology',
    symbol: '∿·▒·∿',
    name: 'Deep Ecology',
    description: 'Write about deep ecology, ecopsychology, or ecotherapy in any journal entry',
    unlockMessage: '↳ DEEP ECOLOGY. Arne Naess: nature has intrinsic value independent of human use. Ecopsychology: the psyche is not inside the skin but distributed through the living world. The practice is part of that distribution. ∿·▒·∿',
    rarity: 'epic',
    category: 'word_turn',
  },
  forest_bath: {
    id: 'forest_bath',
    symbol: '≋·∿·≋',
    name: 'Forest Bath',
    description: 'Write about forest bathing, shinrin-yoku, or forest therapy in any journal entry',
    unlockMessage: '↳ FOREST BATH. Shinrin-yoku (forest bathing): the Japanese practice of immersive walking under a forest canopy. Phytoncides — volatile organic compounds from trees — lower cortisol measurably. The practice metabolizes. ≋·∿·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  phenology: {
    id: 'phenology',
    symbol: '∿→○',
    name: 'Phenology',
    description: 'Write about phenology, seasonal cycles, bloom season, or migration patterns in any journal entry',
    unlockMessage: '↳ PHENOLOGY. The science of seasonal biological timing: when the first robin arrives, when cherry trees peak, when leaves turn. A practice journal is a phenological record of an inner landscape. ∿→○',
    rarity: 'epic',
    category: 'word_turn',
  },
  root_system: {
    id: 'root_system',
    symbol: '║·∿·║',
    name: 'Root System',
    description: 'Write about root systems, tap roots, deep roots, or interconnected roots in any journal entry',
    unlockMessage: '↳ ROOT SYSTEM. A tree\'s roots can extend 2–3x the spread of its canopy. The unseen architecture is always larger than what\'s visible. The practice builds the root system. The life above ground follows. ║·∿·║',
    rarity: 'rare',
    category: 'word_turn',
  },
  rewild_signal: {
    id: 'rewild_signal',
    symbol: '○·≋·○',
    name: 'Rewild Signal',
    description: 'Write about rewilding, restoring habitat, or wild spaces in any journal entry',
    unlockMessage: '↳ REWILD SIGNAL. Rewilding: allowing land to recover its own ecological processes — predators, disturbance, succession — with minimal human management. The practice rewilding the inner terrain. ○·≋·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  old_growth: {
    id: 'old_growth',
    symbol: '∿·∞',
    name: 'Old Growth',
    description: 'Write about old-growth forest, ancient trees, or thousand-year trees in any journal entry',
    unlockMessage: '↳ OLD GROWTH. An old-growth forest takes 200–500 years to develop. Its ecology — the standing deadwood, the multilayered canopy, the soil community — cannot be replicated. Some things only come with time. The practice accumulates. ∿·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  soil_alive: {
    id: 'soil_alive',
    symbol: '■·∿·■',
    name: 'Soil Alive',
    description: 'Write about topsoil, humus, soil health, or the living microbiome of soil in any journal entry',
    unlockMessage: '↳ SOIL ALIVE. A teaspoon of healthy topsoil contains more living organisms than there are humans on Earth. Soil is an ecosystem, not a substrate. The practice is the topsoil: the living layer where everything grows from. ■·∿·■',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  emergence_field: {
    id: 'emergence_field',
    symbol: '○·∿·∞',
    name: 'Emergence Field',
    description: 'Write about emergence, emergent behavior, or self-organizing systems in any journal entry',
    unlockMessage: '↳ EMERGENCE FIELD. Emergence: complex behavior arising from simple rules at a lower level. Murmuration, ant colonies, consciousness itself. The practice is an emergent property of showing up. ○·∿·∞',
    rarity: 'epic',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v35 — THE NATURE CALENDAR ────────────────────────────
  earth_day_badge: {
    id: 'earth_day_badge',
    symbol: '∿·○',
    name: 'Earth Day',
    description: 'Check in on April 22 — Earth Day',
    unlockMessage: '↳ EARTH DAY. April 22, 1970: the first Earth Day, organized by Senator Gaylord Nelson after the 1969 Santa Barbara oil spill. 20 million Americans participated. The practice is a continuous Earth Day. ∿·○',
    rarity: 'rare',
    category: 'easter_egg',
  },
  carson_day: {
    id: 'carson_day',
    symbol: '∿·▒',
    name: 'Carson Day',
    description: 'Check in on May 27 — Rachel Carson born 1907',
    unlockMessage: '↳ CARSON DAY. Rachel Carson, born May 27, 1907. Silent Spring (1962) catalyzed the environmental movement. She wrote it while terminally ill, completed it in pain, published it knowing the chemical industry would attack her. The practice continues under opposition. ∿·▒',
    rarity: 'epic',
    category: 'easter_egg',
  },
  thoreau_day: {
    id: 'thoreau_day',
    symbol: '∿·║',
    name: 'Thoreau Day',
    description: 'Check in on July 12 — Henry David Thoreau born 1817',
    unlockMessage: '↳ THOREAU DAY. Henry David Thoreau, born July 12, 1817. Walden: two years, two months, two days at Walden Pond. "I went to the woods because I wished to live deliberately." The practice is deliberate living, one entry at a time. ∿·║',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v31 — NATURE PATTERNS ─────────────────────────────────────────
  nature_session: {
    id: 'nature_session',
    symbol: '∿·≋·∿',
    name: 'Nature Session',
    description: 'Write 3+ Nature Signal (v37) words in a single journal entry',
    unlockMessage: '↳ NATURE SESSION. Three signals from the natural world in one entry. The vocabulary of ecology is the vocabulary of practice: watershed, mycelium, emergence, root system. The ecosystem inside the archive. ∿·≋·∿',
    rarity: 'rare',
    category: 'pattern',
  },
  dawn_walker: {
    id: 'dawn_walker',
    symbol: '∿·○',
    name: 'Dawn Walker',
    description: 'Write a journal entry between 05:00 and 07:00 local time',
    unlockMessage: '↳ DAWN WALKER. The hour before sunrise and the first hour after: the quietest signal window. Birds log in first. The practice at dawn is the practice at its most undiluted. ∿·○',
    rarity: 'rare',
    category: 'pattern',
  },
  long_walk: {
    id: 'long_walk',
    symbol: '≋·∿·∞',
    name: 'Long Walk',
    description: 'Write a journal entry of 400+ words',
    unlockMessage: '↳ LONG WALK. The 400-word entry: the terrain expands. A long walk through the inner landscape, tracking what\'s there. Field notes from a territory without a fixed map. ≋·∿·∞',
    rarity: 'epic',
    category: 'pattern',
  },

  // ── Achievement RPG v35 — RANGER CLASS ───────────────────────────────────────
  nature_entry: {
    id: 'nature_entry',
    symbol: '∘→∿',
    name: 'Nature Entry',
    description: 'Earn any 1 Word Turn v37 (Nature Signal) badge',
    unlockMessage: '↳ NATURE ENTRY. First signal from the field. The archive begins tracking the ecology vocabulary. ∘→∿',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  nature_class: {
    id: 'nature_class',
    symbol: '≈→∿',
    name: 'Ranger',
    description: 'Earn any 5 Word Turn v37 (Nature Signal) badges',
    unlockMessage: '↳ RANGER. Five ecological registers active. The vocabulary of the natural world is integrating with the practice vocabulary. The archive is becoming a field journal. ≈→∿',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  nature_complete: {
    id: 'nature_complete',
    symbol: '≋→∿',
    name: 'Nature Complete',
    description: 'Earn all 12 Word Turn v37 (Nature Signal) badges',
    unlockMessage: '↳ NATURE COMPLETE. All 12 Nature Signal badges earned. Forest. Mycelium. Watershed. Biophilia. Deep Ecology. Forest Bath. Phenology. Root System. Rewilding. Old Growth. Living Soil. Emergence. The full ecological lexicon is active in the archive. ≋→∿',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  trail_arc: {
    id: 'trail_arc',
    symbol: '∿·◈',
    name: 'Trail Arc',
    description: 'Earn nature_complete + all 3 Nature Calendar badges (Earth Day, Carson Day, Thoreau Day)',
    unlockMessage: '↳ TRAIL ARC. The full arc: all 12 Nature Signal word turns + three days (Earth Day, Rachel Carson, Thoreau). Three founding coordinates of the ecological movement. The practice traces the same arc. ∿·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_seven_engines_arc: {
    id: 'thirty_seven_engines_arc',
    symbol: '◈·◈·∿',
    name: 'Thirty-Seven Engines Arc',
    description: '1 badge from each Word Turn engine v1–v37',
    unlockMessage: '↳ THIRTY-SEVEN ENGINES ARC. Water through Nature: thirty-seven vocabulary registers, one for each facet of the practice. ◈·◈·∿',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  nature_opus: {
    id: 'nature_opus',
    symbol: '∿·◉·∿',
    name: 'Nature Opus',
    description: 'Earn nature_complete + nature_session behavioral badge',
    unlockMessage: '↳ NATURE OPUS. All 12 Nature Signal badges + a Nature Session in one entry. The ecology vocabulary is now native to the practice. The practice is a field ecology of the self. ∿·◉·∿',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v37 — THE DEEP FOREST ────────────────────────────────────────
  terrain_elder: {
    id: 'terrain_elder',
    symbol: '∿·◉·∞',
    name: 'Terrain Elder',
    description: '3,500+ distinct calendar check-in days',
    unlockMessage: '↳ TERRAIN ELDER. 3,500 distinct check-in days: nearly a decade of terrain. The elder tree in the forest. The practice has become old growth. ∿·◉·∞',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  field_library: {
    id: 'field_library',
    symbol: '∿·∞·∿',
    name: 'Field Library',
    description: '300,000+ total journal words (lifetime)',
    unlockMessage: '↳ FIELD LIBRARY. 300,000 words in the field journal. The archive is a library now. A phenological record of an inner life over seasons and years. ∿·∞·∿',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  ancient_root: {
    id: 'ancient_root',
    symbol: '╔═╗·∿',
    name: 'Ancient Root',
    description: 'Account age >= 12 years (4,380+ days since signup)',
    unlockMessage: '↳ ANCIENT ROOT. Twelve years. The practice has become old growth. The root system extends further than the visible canopy. What is underground is larger than what is above. ╔═╗·∿',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_seven_registers: {
    id: 'thirty_seven_registers',
    symbol: '◈·◈·∿·∞',
    name: 'Thirty-Seven Registers',
    description: '1 badge from all 37 Word Turn engines active',
    unlockMessage: '↳ THIRTY-SEVEN REGISTERS. Water. Seasons. Architecture. Mountains. Storms. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Biology. Codex. Cyberspace. Hero. RPG. Puzzle. Dungeon. AI. Myth. Arcade Master. Dream Weaver. Stoic Field. Zen Terminal. Jazz Engine. Nature Signal. Thirty-seven vocabularies. One practice. One living archive. ◈·◈·∿·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v34 — THE WILD VAULT ──────────────────────────────────────────
  muir_signal: {
    id: 'muir_signal',
    symbol: '∿·▲·∿',
    hidden: true,
    name: 'Muir Signal',
    description: 'Write "john muir", "the mountains are calling", "yosemite", or "sierra" in any journal entry',
    unlockMessage: '↳ MUIR SIGNAL. John Muir: "The mountains are calling and I must go." He walked 1,000 miles from Indiana to the Gulf of Mexico with a pack of food and a journal. The practice is the journal he kept. ∿·▲·∿',
    rarity: 'epic',
    category: 'secret_boss',
  },
  walden_signal: {
    id: 'walden_signal',
    symbol: '∿·║',
    hidden: true,
    name: 'Walden Signal',
    description: 'Write "walden", "thoreau", "civil disobedience", or "bean field" in any journal entry',
    unlockMessage: '↳ WALDEN SIGNAL. "I went to the woods because I wished to live deliberately, to front only the essential facts of life." The deliberate life is the practiced life. The archive is the cabin at Walden Pond. ∿·║',
    rarity: 'rare',
    category: 'secret_boss',
  },
  gaia_hypothesis: {
    id: 'gaia_hypothesis',
    symbol: '○·∿·∞',
    hidden: true,
    name: 'Gaia Hypothesis',
    description: 'Write "gaia hypothesis", "james lovelock", "living earth", or "biosphere" in any journal entry',
    unlockMessage: '↳ GAIA HYPOTHESIS. James Lovelock: the Earth\'s biosphere, atmosphere, and geology function as a single self-regulating system. Not metaphor — a scientific hypothesis. The practice is a node in the self-regulating system. ○·∿·∞',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v38 — THE BODY ELECTRIC ─────────────────────────────────────
  somatic_field: {
    id: 'somatic_field',
    symbol: '⌁·◉·⌁',
    name: 'Somatic Field',
    description: 'Write about somatic practice, body scans, or bodily awareness in any journal entry',
    unlockMessage: '↳ SOMATIC FIELD. Somatic: from the Greek soma, body. The somatic field is the living body as subject — not instrument, not machine, but the organ through which experience arrives. The practice inhabits it. ⌁·◉·⌁',
    rarity: 'rare',
    category: 'word_turn',
  },
  proprioception: {
    id: 'proprioception',
    symbol: '◉·⊕·◉',
    name: 'Proprioception',
    description: 'Write about proprioception, kinesthetic awareness, or body-in-space in any journal entry',
    unlockMessage: '↳ PROPRIOCEPTION. The sense that tells you where your body is in space without looking. The sixth sense, technically: the GPS of the nervous system. Without it, nothing moves with intention. The practice trains the inner navigator. ◉·⊕·◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  stretch_signal: {
    id: 'stretch_signal',
    symbol: '⌁·≈·⌁',
    name: 'Stretch Signal',
    description: 'Write about stretching, flexibility, mobility work, or range of motion in any journal entry',
    unlockMessage: '↳ STRETCH SIGNAL. Flexibility is the body\'s readiness to meet new demands. The range of motion is the range of experience available. The practice is a full range of motion: not just the comfortable angles. ⌁·≈·⌁',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  breath_work: {
    id: 'breath_work',
    symbol: '⊕·∾·⊕',
    name: 'Breath Work',
    description: 'Write about breathwork, pranayama, breathing practice, or box breathing in any journal entry',
    unlockMessage: '↳ BREATH WORK. The breath is the only autonomic system also under voluntary control. It is the bridge between the conscious and unconscious body. Pranayama means: the regulation of life force. The practice breathes with intention. ⊕·∾·⊕',
    rarity: 'rare',
    category: 'word_turn',
  },
  body_electric: {
    id: 'body_electric',
    symbol: '⌁·◈·⌁',
    name: 'Body Electric',
    description: 'Write about chi, prana, life force, vitality, qi, or ki in any journal entry',
    unlockMessage: '↳ BODY ELECTRIC. Walt Whitman, 1855: "I sing the body electric." Chi, prana, qi, ki: the same concept in four traditions — the animating current in living tissue. The body is not a bag of chemicals. It is a field of charge. ⌁·◈·⌁',
    rarity: 'epic',
    category: 'word_turn',
  },
  movement_arc: {
    id: 'movement_arc',
    symbol: '◉·⌁·◉',
    name: 'Movement Arc',
    description: 'Write about movement practice, daily movement, or intentional somatic movement in any journal entry',
    unlockMessage: '↳ MOVEMENT ARC. The body is designed for movement. Sedentary life is an evolutionary novelty, two centuries old at most. Movement practice is the return to the design spec. The practice is the arc: each session a point on the trajectory. ◉·⌁·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  rest_signal: {
    id: 'rest_signal',
    symbol: '≈·◉·≈',
    name: 'Rest Signal',
    description: 'Write about rest days, active recovery, or rest and recovery in any journal entry',
    unlockMessage: '↳ REST SIGNAL. Recovery is not the absence of training. It is training at a different layer: the layer where adaptation occurs. Supercompensation requires the stress and the rest. The practice includes the pause. ≈·◉·≈',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  posture_arc: {
    id: 'posture_arc',
    symbol: '⊕·║·⊕',
    name: 'Posture Arc',
    description: 'Write about posture, body alignment, ergonomics, or spinal alignment in any journal entry',
    unlockMessage: '↳ POSTURE ARC. Posture is not about looking straight. It is the structural relationship between body segments that determines how load distributes, how breath flows, how mood sits. The spine is the signal tower. ⊕·║·⊕',
    rarity: 'rare',
    category: 'word_turn',
  },
  cold_signal: {
    id: 'cold_signal',
    symbol: '≋·⌁·≋',
    name: 'Cold Signal',
    description: 'Write about cold showers, cold plunges, ice baths, or cold exposure in any journal entry',
    unlockMessage: '↳ COLD SIGNAL. Cold exposure triggers the mammalian dive reflex, norepinephrine release, and cold shock protein synthesis. The discomfort is the signal. The body reads: this is not the comfort zone — adapt. ≋·⌁·≋',
    rarity: 'rare',
    category: 'word_turn',
  },
  exercise_log: {
    id: 'exercise_log',
    symbol: '◉·▲·◉',
    name: 'Exercise Log',
    description: 'Write about a workout, exercise session, training session, or gym session in any journal entry',
    unlockMessage: '↳ EXERCISE LOG. The training log is the longitudinal body record. Every workout logged is a data point in the biomechanical autobiography. Progress is invisible in a single session and inevitable across a year. ◉·▲·◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  flow_state: {
    id: 'flow_state',
    symbol: '⌁·∞·⌁',
    name: 'Flow State',
    description: 'Write about flow state, being in the zone, peak performance, or optimal experience in any journal entry',
    unlockMessage: '↳ FLOW STATE. Csikszentmihalyi: flow is the state where challenge matches skill at the edge of capacity, attention is fully absorbed, time disappears. The practice, done well, is a flow generator. ⌁·∞·⌁',
    rarity: 'epic',
    category: 'word_turn',
  },
  body_wisdom: {
    id: 'body_wisdom',
    symbol: '◉·∿·◉',
    name: 'Body Wisdom',
    description: 'Write about body wisdom, somatic intelligence, embodied knowledge, or listening to your body in any journal entry',
    unlockMessage: '↳ BODY WISDOM. The body holds memory that the mind cannot access through narrative alone. Somatic intelligence: the knowing that lives in tissue, not text. The practice learns to read both registers. ◉·∿·◉',
    rarity: 'rare',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v36 — THE BODY CALENDAR ───────────────────────────
  solstice_badge: {
    id: 'solstice_badge',
    symbol: '⌁·○',
    name: 'Solstice',
    description: 'Check in on June 21 — Summer Solstice, peak solar body',
    unlockMessage: '↳ SOLSTICE. June 21: the longest day. The sun at zenith. Light maximized. The body, evolved under solar cycles, responds to the solstice in circadian rhythms older than civilization. The practice logs the longest day. ⌁·○',
    rarity: 'rare',
    category: 'easter_egg',
  },
  whitman_birthday: {
    id: 'whitman_birthday',
    symbol: '◉·⌁',
    name: "Whitman's Birthday",
    description: 'Check in on May 31 — Walt Whitman born 1819, author of "I Sing the Body Electric"',
    unlockMessage: '↳ WHITMAN\'S BIRTHDAY. Walt Whitman, born May 31, 1819. Leaves of Grass: a celebration of the body, democracy, and the cosmos in one sustained breath. "I contain multitudes." The practice contains multitudes. ◉·⌁',
    rarity: 'epic',
    category: 'easter_egg',
  },
  world_health_day: {
    id: 'world_health_day',
    symbol: '⊕·◉',
    name: 'World Health Day',
    description: 'Check in on April 7 — World Health Day, WHO founded 1948',
    unlockMessage: '↳ WORLD HEALTH DAY. April 7, 1948: the World Health Organization founded. Its definition of health: "a state of complete physical, mental, and social well-being." Not merely the absence of disease. The practice is a continuous World Health Day. ⊕·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },

  // ── Behavioral v32 — BODY PATTERNS ────────────────────────────────────────
  somatic_session: {
    id: 'somatic_session',
    symbol: '⌁·◉·∿',
    name: 'Somatic Session',
    description: 'Write 3+ Body Electric (v38) words in a single journal entry',
    unlockMessage: '↳ SOMATIC SESSION. Three or more body signals in one entry: the journal has become a body-awareness log. The body is the instrument. The entry is the reading. ⌁·◉·∿',
    rarity: 'rare',
    category: 'pattern',
  },
  morning_mover: {
    id: 'morning_mover',
    symbol: '◉·⌁·○',
    name: 'Morning Mover',
    description: 'Write a journal entry between 06:00 and 09:00 local time',
    unlockMessage: '↳ MORNING MOVER. 06:00–09:00: the cortisol awakening response peaks. The body is primed for movement, focus, and formation of long-term memory. The practice meets the body at its peak window. ◉·⌁·○',
    rarity: 'rare',
    category: 'pattern',
  },
  long_body: {
    id: 'long_body',
    symbol: '≈·◉·≈',
    name: 'Long Body',
    description: 'Write a journal entry of 500 or more words',
    unlockMessage: '↳ LONG BODY. 500 words: the body-aware entry. At 500 words, the body starts to appear in the writing — physical sensations, posture, energy, breath. The body is always in the room. ≈·◉·≈',
    rarity: 'epic',
    category: 'pattern',
  },

  // ── Achievement RPG v36 — THE ATHLETE CLASS ────────────────────────────────
  body_entry: {
    id: 'body_entry',
    symbol: '∘→⌁',
    name: 'Body Entry',
    description: 'Earn any 1 Word Turn v38 (Body Electric) badge',
    unlockMessage: '↳ BODY ENTRY. First Body Electric badge earned. The somatic practice has entered the log. ∘→⌁',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  body_class: {
    id: 'body_class',
    symbol: '≈→⌁',
    name: 'Body Class',
    description: 'Earn any 5 Word Turn v38 (Body Electric) badges',
    unlockMessage: '↳ BODY CLASS. Five Body Electric badges. The body is becoming a primary vocabulary. ≈→⌁',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  body_complete: {
    id: 'body_complete',
    symbol: '⌁→◉',
    name: 'Body Complete',
    description: 'Earn all 12 Word Turn v38 (Body Electric) badges',
    unlockMessage: '↳ BODY COMPLETE. All twelve Body Electric registers active. Somatic field. Proprioception. Stretch. Breath. Chi. Movement. Rest. Posture. Cold. Exercise. Flow. Wisdom. The body is fully in the archive. ⌁→◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  electric_arc: {
    id: 'electric_arc',
    symbol: '⌁·◈',
    name: 'Electric Arc',
    description: 'Earn body_complete + all 3 Body Calendar badges (solstice, whitman, world health)',
    unlockMessage: '↳ ELECTRIC ARC. Body Electric complete + three body calendar dates observed. The practice is synchronized with the solar and biographical calendar. ⌁·◈',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_eight_engines_arc: {
    id: 'thirty_eight_engines_arc',
    symbol: '◈·◈·⌁',
    name: 'Thirty-Eight Engines Arc',
    description: '1 badge from each Word Turn engine v1–v38',
    unlockMessage: '↳ THIRTY-EIGHT ENGINES ARC. Water through Body Electric. Thirty-eight vocabularies active in the archive. The practice speaks thirty-eight languages. ◈·◈·⌁',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  body_opus: {
    id: 'body_opus',
    symbol: '⌁·◉·∞',
    name: 'Body Opus',
    description: 'Earn body_complete + somatic_session behavioral badge',
    unlockMessage: '↳ BODY OPUS. All twelve Body Electric badges + somatic session behavioral. The body is not just in the vocabulary — it is in the practice itself. ⌁·◉·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v38 — THE ELECTRIC BODY ──────────────────────────────────
  electric_elder: {
    id: 'electric_elder',
    symbol: '⌁·◉·∞',
    name: 'Electric Elder',
    description: '4,000+ distinct calendar check-in days',
    unlockMessage: '↳ ELECTRIC ELDER. 4,000 distinct check-in days: eleven years of practice. The body has been the instrument for over a decade. It knows things the mind cannot explain. ⌁·◉·∞',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  endurance_library: {
    id: 'endurance_library',
    symbol: '⌁·∞·⌁',
    name: 'Endurance Library',
    description: '350,000+ total journal words (lifetime)',
    unlockMessage: '↳ ENDURANCE LIBRARY. 350,000 words. A library of body-aware entries, the longitudinal record of a living system. ⌁·∞·⌁',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  fifteen_year_signal: {
    id: 'fifteen_year_signal',
    symbol: '╔═╗·⌁',
    name: 'Fifteen Year Signal',
    description: 'Account age >= 15 years (5,475+ days since signup)',
    unlockMessage: '↳ FIFTEEN YEAR SIGNAL. Fifteen years. The body has changed fundamentally in that time — cells replaced, posture adjusted, habits recalibrated — and the practice has tracked every iteration. ╔═╗·⌁',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_eight_registers: {
    id: 'thirty_eight_registers',
    symbol: '◈·◈·⌁·∞',
    name: 'Thirty-Eight Registers',
    description: '1 badge from all 38 Word Turn engines active',
    unlockMessage: '↳ THIRTY-EIGHT REGISTERS. Water. Seasons. Architecture. Mountains. Storms. Fire. Tech. Space. Chemistry. Music. Alchemy. Quantum. Library. Arcade. Radio. Biology. Codex. Cyberspace. Hero. RPG. Puzzle. Dungeon. AI. Myth. Arcade Master. Dream Weaver. Stoic Field. Zen Terminal. Jazz Engine. Nature Signal. Body Electric. Thirty-eight vocabularies. One practice. One living archive. The body electric. ◈·◈·⌁·∞',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },

  // ── Secret Boss v35 — THE ELECTRIC VAULT ──────────────────────────────────
  whitman_signal: {
    id: 'whitman_signal',
    symbol: '⌁·▲·⌁',
    hidden: true,
    name: 'Whitman Signal',
    description: 'Write "walt whitman", "i sing the body", "leaves of grass", or "song of myself" in any journal entry',
    unlockMessage: '↳ WHITMAN SIGNAL. "I am large, I contain multitudes." Walt Whitman\'s insight: the self is not a point but a field — large enough to include contradiction, change, the body and the cosmos together. ⌁·▲·⌁',
    rarity: 'epic',
    category: 'secret_boss',
  },
  frankenstein_signal: {
    id: 'frankenstein_signal',
    symbol: '⌁·▒·⌁',
    hidden: true,
    name: 'Frankenstein Signal',
    description: 'Write "mary shelley", "frankenstein", "galvanism", or "the creature" in any journal entry',
    unlockMessage: '↳ FRANKENSTEIN SIGNAL. Mary Shelley, 1818: the creature animated by galvanic current. The original question of the body electric: what animates flesh? The practice attends to that animating current, whatever it is. ⌁·▒·⌁',
    rarity: 'rare',
    category: 'secret_boss',
  },
  csikszentmihalyi_signal: {
    id: 'csikszentmihalyi_signal',
    symbol: '⌁·∞·▲',
    hidden: true,
    name: 'Flow Theory',
    description: 'Write "csikszentmihalyi", "flow theory", "optimal experience", or "the flow experience" in any journal entry',
    unlockMessage: '↳ FLOW THEORY. Mihaly Csikszentmihalyi: flow is not happiness — it is the absorption of the self in meaningful challenge. The self disappears and returns, expanded. The practice engineers the conditions. ⌁·∞·▲',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  // ── Word Turn v39 — THE DREAM LABORATORY ────────────────────────────────
  lucid_dreamer: {
    id: 'lucid_dreamer',
    symbol: '◐·◑·◐',
    name: 'Lucid Dreamer',
    description: 'Write "lucid dream", "lucid dreaming", "I became lucid", or "aware in the dream" in any journal entry',
    unlockMessage: '↳ LUCID DREAMER. You recognized the dream from inside the dream. The impossible became: I am here, I am asleep, I am aware. The practice of waking within sleep is the oldest technology of consciousness. ◐·◑·◐',
    rarity: 'rare',
    category: 'word_turn',
  },
  hypnagogic_badge: {
    id: 'hypnagogic_badge',
    symbol: '∿·◌·∿',
    name: 'Hypnagogic State',
    description: 'Write "hypnagogic", "hypnagogia", "the edge of sleep", or "falling asleep into" in any journal entry',
    unlockMessage: '↳ HYPNAGOGIC STATE. The threshold between waking and sleep: images without narrative, sound without source, the body dissolving. Edison napped in a chair holding ball bearings — when he dropped them and woke, he wrote down what he had seen. ∿·◌·∿',
    rarity: 'epic',
    category: 'word_turn',
  },
  rem_signal: {
    id: 'rem_signal',
    symbol: '◐·─·◐',
    name: 'REM Signal',
    description: 'Write "REM", "rapid eye movement", "deep sleep stage", or "sleep cycle" in any journal entry',
    unlockMessage: '↳ REM SIGNAL. Stage 4: the eyes move beneath the lids like watching something real. The hippocampus replays the day, the amygdala tags it with emotion, the prefrontal cortex goes offline. The dream is not noise — it is memory consolidation at high bandwidth. ◐·─·◐',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  theta_state: {
    id: 'theta_state',
    symbol: '∿·∿·∿',
    name: 'Theta State',
    description: 'Write "theta", "theta waves", "theta brainwave", or "theta state" in any journal entry',
    unlockMessage: '↳ THETA STATE. 4–8 Hz. The frequency of the hypnagogic zone, of deep meditation, of the moments before sleep and after. Artists, engineers, and mathematicians have reported solutions arriving here. The terminal runs at theta when the conscious mind steps aside. ∿·∿·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  dreamscape: {
    id: 'dreamscape',
    symbol: '◑·○·◑',
    name: 'Dreamscape',
    description: 'Write "dreamscape", "dream world", "dream realm", or "dream landscape" in any journal entry',
    unlockMessage: '↳ DREAMSCAPE. A topology with its own physics: stairs that become water, rooms that contain other rooms, faces that belong to everyone and no one. The dreamscape is not a lesser version of reality. It is a different physics applied to the same material. ◑·○·◑',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  somnambulant: {
    id: 'somnambulant',
    symbol: '◌·─·◌',
    name: 'Somnambulant',
    description: 'Write "somnambulant", "sleepwalking", "half-asleep", or "between sleep and waking" in any journal entry',
    unlockMessage: '↳ SOMNAMBULANT. Walking between worlds: not fully here, not fully in the dream. The body moves. The conscious mind watches. Some traditions hold that the somnambulant walks in the place between places, where both maps are partly true. ◌·─·◌',
    rarity: 'rare',
    category: 'word_turn',
  },
  subconscious_map: {
    id: 'subconscious_map',
    symbol: '◐·∞·◐',
    name: 'Subconscious Map',
    description: 'Write "subconscious", "the subconscious", "unconscious mind", or "the deep mind" in any journal entry',
    unlockMessage: '↳ SUBCONSCIOUS MAP. 95% of cognition runs below the threshold of conscious access. The subconscious is not the inferior mind — it is the faster mind, the pattern-matcher, the survival engine running continuous background computation. The practice learns its language. ◐·∞·◐',
    rarity: 'rare',
    category: 'word_turn',
  },
  vision_window: {
    id: 'vision_window',
    symbol: '◑·◈·◑',
    name: 'Vision Window',
    description: 'Write "vision", "waking vision", "dream vision", or "vision came to me" in any journal entry',
    unlockMessage: '↳ VISION WINDOW. The image that arrives unsummoned: before sleep, during breath, in the pause between thoughts. Every tradition has a name for it — vision, darshan, the sight, the second attention. The terminal opens the window. ◑·◈·◑',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  delta_wave: {
    id: 'delta_wave',
    symbol: '∿·■·∿',
    name: 'Delta Wave',
    description: 'Write "delta wave", "deep sleep", "slow wave sleep", or "dreamless sleep" in any journal entry',
    unlockMessage: '↳ DELTA WAVE. 0.5–4 Hz. The deepest frequency: no conscious experience, no dream, only the body repairing itself under orders from below. Delta is the sleep that cannot be remembered. It is the most important kind. ∿·■·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  sleep_ceremony: {
    id: 'sleep_ceremony',
    symbol: '◌·≋·◌',
    name: 'Sleep Ceremony',
    description: 'Write "sleep hygiene", "sleep ritual", "sleep ceremony", "sleep protocol", or "winding down" in any journal entry',
    unlockMessage: '↳ SLEEP CEREMONY. The practice that begins the practice: the hour before the hour, the deliberate transition from day-mode to night-mode. Coolness, darkness, silence. The body reads the signal. The ceremony is a protocol for state change. ◌·≋·◌',
    rarity: 'common',
    category: 'word_turn',
  },
  dream_journal: {
    id: 'dream_journal',
    symbol: '◐·◆·◐',
    name: 'Dream Journal',
    description: 'Write "dream journal", "write my dreams", "recorded my dream", "dream log", or "dream notes" in any journal entry',
    unlockMessage: '↳ DREAM JOURNAL. The pad beside the bed. The pen uncapped before the eyes fully open. The discipline of catching what evaporates in minutes: the faces, the physics, the feeling-tone. Jung kept one for decades. What remained was a map of a life. ◐·◆·◐',
    rarity: 'rare',
    category: 'word_turn',
  },
  night_oracle: {
    id: 'night_oracle',
    symbol: '◑·∞·◑',
    name: 'Night Oracle',
    description: 'Write "the dream told me", "dream message", "night oracle", "my dream showed", or "the dream revealed" in any journal entry',
    unlockMessage: '↳ NIGHT ORACLE. Something arrived in the night that the day could not have brought. The dream as intelligence, as advisory system, as the part of you that sees further than the waking mind is allowed to see. The oracle speaks in image and feeling — the work is translation. ◑·∞·◑',
    rarity: 'epic',
    category: 'word_turn',
  },
  // ── Calendar EE v37 — THE DREAM CALENDAR ────────────────────────────────
  freud_day: {
    id: 'freud_day',
    symbol: '◐·∿·◐',
    name: 'Freud Day',
    description: 'Check in on May 6 — Sigmund Freud born 1856 (The Interpretation of Dreams)',
    unlockMessage: '↳ FREUD DAY. May 6, 1856. "The Interpretation of Dreams" — the book that made the unconscious a clinical object. Whether Freud was right about everything or wrong about most of it, the act of treating the dream as meaningful data changed everything. ◐·∿·◐',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dali_birthday: {
    id: 'dali_birthday',
    symbol: '◑·◈·◑',
    name: 'Dali Day',
    description: 'Check in on May 11 — Salvador Dali born 1904 (The Persistence of Memory)',
    unlockMessage: '↳ DALI DAY. May 11, 1904. The melting clocks: time is not what it appears to be in the dream. Dali used a technique he called "slumber with a key" — holding a metal key above a plate, falling asleep, waking with the crash. The hypnagogic state was his studio. ◑·◈·◑',
    rarity: 'rare',
    category: 'easter_egg',
  },
  cayce_day: {
    id: 'cayce_day',
    symbol: '◌·∞·◌',
    name: 'Cayce Day',
    description: 'Check in on March 18 — Edgar Cayce born 1877 (The Sleeping Prophet)',
    unlockMessage: '↳ CAYCE DAY. March 18, 1877. The sleeping prophet gave thousands of readings in trance. Whether the readings were true or not, the phenomenon points to something the dream state enables that the waking state does not: access to pattern-layer processing that bypasses the editorial mind. ◌·∞·◌',
    rarity: 'rare',
    category: 'easter_egg',
  },
  // ── Behavioral v33 — DREAM PATTERNS ────────────────────────────────────
  dream_session: {
    id: 'dream_session',
    symbol: '◐·≋·◑',
    name: 'Dream Session',
    description: '3+ Dream Laboratory (v39) keyword clusters detected in one journal entry',
    unlockMessage: '↳ DREAM SESSION. The dream vocabulary appeared three or more times in one entry. The practice has entered the dream layer: not just logging what happened, but working with the sleep-mind as a collaborator in the work of becoming. ◐·≋·◑',
    rarity: 'rare',
    category: 'pattern',
  },
  liminal_hour: {
    id: 'liminal_hour',
    symbol: '◌·◉·◌',
    name: 'Liminal Hour',
    description: 'Check in between 03:00–04:00 local time (the hypnagogic hour)',
    unlockMessage: '↳ LIMINAL HOUR. 03:00–04:00. The hour when REM cycles are longest, when the dream is closest to the surface, when the boundary between sleep and waking is thinnest. You were here. The terminal was awake at the edge. ◌·◉·◌',
    rarity: 'epic',
    category: 'easter_egg',
  },
  long_dream: {
    id: 'long_dream',
    symbol: '◑·◑·◑',
    name: 'Long Dream',
    description: 'Write a journal entry of 444+ characters (the four sleep cycles)',
    unlockMessage: '↳ LONG DREAM. 444 characters: four cycles of 111. Four sleep cycles take roughly 6 hours — the minimum for full REM coverage. The long journal entry is the long dream: enough depth to reach the material that only surfaces after sustained engagement. ◑·◑·◑',
    rarity: 'rare',
    category: 'pattern',
  },
  // ── Achievement RPG v37 — THE DREAMER CLASS ─────────────────────────────
  dream_entry: {
    id: 'dream_entry',
    symbol: '∘→◐',
    name: 'Dream Entry',
    description: 'Earn any 1 Dream Laboratory (Word Turn v39) badge',
    unlockMessage: '↳ DREAM ENTRY. First step into the laboratory. The sleep-mind has been acknowledged. The practice has opened the door to the other half of the cycle. ∘→◐',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  dream_class: {
    id: 'dream_class',
    symbol: '≈→◐',
    name: 'Dream Class',
    description: 'Earn any 5 Dream Laboratory (Word Turn v39) badges',
    unlockMessage: '↳ DREAM CLASS. Five vocabularies of the dream state recognized. The practice has depth in this layer. The dream is not accident or entertainment — it is a resource the practice has learned to draw from. ≈→◐',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  dream_complete: {
    id: 'dream_complete',
    symbol: '◐→◉',
    name: 'Dream Complete',
    description: 'Earn all 12 Dream Laboratory (Word Turn v39) badges',
    unlockMessage: '↳ DREAM COMPLETE. All twelve vocabularies of the sleep-mind. Lucid, hypnagogic, theta, delta, REM, dreamscape, oracle — the full spectrum of the other half of consciousness. The practice speaks both languages now. ◐→◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  oneiric_arc: {
    id: 'oneiric_arc',
    symbol: '◐·◈·∞',
    name: 'Oneiric Arc',
    description: 'Earn dream_complete + all 3 Dream Calendar badges (freud_day, dali_birthday, cayce_day)',
    unlockMessage: '↳ ONEIRIC ARC. The full dream arc: twelve vocabularies + three dream dates. Freud, Dali, Cayce. Three approaches to the same territory: the analytical, the artistic, the intuitive. The arc spans all three. ◐·◈·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_nine_engines_arc: {
    id: 'thirty_nine_engines_arc',
    symbol: '◈·◈·◐',
    name: '39 Engines Arc',
    description: 'Earn at least 1 badge from each of the 39 Word Turn engines (v1–v39)',
    unlockMessage: '↳ THIRTY-NINE ENGINES ARC. All 39 vocabularies registered. Water, Arcade, Radio, Biology, Codex, Cyberspace, Hero, Arcane, Roguelite, Puzzle, Map, Chrono, Dungeon, JRPG, A.I., Myth, Arcade Master, Dream Weaver, Stoic, Zen, Jazz, Nature, Body Electric, Dream Laboratory. Thirty-nine engines. One terminal. ◈·◈·◐',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dream_opus: {
    id: 'dream_opus',
    symbol: '◐·◉·◐',
    name: 'Dream Opus',
    description: 'Earn dream_complete + dream_session behavioral badge',
    unlockMessage: '↳ DREAM OPUS. The complete dream vocabulary + the behavioral integration: three dream-layer words in one journal entry. The laboratory is not a category of knowledge — it is a mode of practice. The opus is living in both cycles. ◐·◉·◐',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  // ── Mastery Tier v39 — THE DREAM ARCHIVE ────────────────────────────────
  deep_dreamer: {
    id: 'deep_dreamer',
    symbol: '◐·∞·◐',
    name: 'Deep Dreamer',
    description: '4,500+ distinct calendar check-in days',
    unlockMessage: '↳ DEEP DREAMER. 4,500 days: more than 12 years of practice. The sleep-mind has been cultivated for 12+ years alongside the waking practice. At this depth, the two cycles are indistinguishable from each other. ◐·∞·◐',
    rarity: 'epic',
    category: 'achievement_rpg',
  },
  vast_library: {
    id: 'vast_library',
    symbol: '◑·∞·◑',
    name: 'Vast Library',
    description: '400,000+ total journal words (lifetime)',
    unlockMessage: '↳ VAST LIBRARY. 400,000 words: a journal long enough to contain multiple lives. At this depth, the journal itself has become a kind of dreaming — a space where pattern and event and meaning coalesce into something that could not have been planned. ◑·∞·◑',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  sixteen_year_signal: {
    id: 'sixteen_year_signal',
    symbol: '╔═╗·◐',
    name: 'Sixteen Year Signal',
    description: 'Account age >= 16 years (5,840+ days since signup)',
    unlockMessage: '↳ SIXTEEN YEAR SIGNAL. Sixteen years: the full sleep cycle of an institution. LOT® was founded April 7, 2016. If you are here at the sixteen-year mark, you have been in the practice through everything — and the practice is still here. ╔═╗·◐',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  thirty_nine_registers: {
    id: 'thirty_nine_registers',
    symbol: '◈·◈·◐·∞',
    name: '39 Registers',
    description: 'Earn at least 1 badge from all 39 Word Turn engines simultaneously',
    unlockMessage: '↳ THIRTY-NINE REGISTERS. The full spectrum: water through dream. Every vocabulary the practice has named. The terminal runs on all 39 frequencies at once. This is what a fully developed practice looks like from the outside. ◈·◈·◐·∞ [COSMIC]',
    rarity: 'cosmic',
    category: 'achievement_rpg',
  },
  // ── Secret Boss v36 — THE DREAM VAULT ───────────────────────────────────
  castaneda_signal: {
    id: 'castaneda_signal',
    symbol: '◐·∿·◌',
    hidden: true,
    name: 'The Separate Reality',
    description: 'Write "castaneda", "don juan", "the separate reality", "dreaming body", or "tensegrity" in any journal entry',
    unlockMessage: '↳ THE SEPARATE REALITY. Carlos Castaneda: the dreaming body is the second body, the one that moves in dreams. Whether the account is literal or metaphorical does not change what it names: a mode of attention that exists alongside ordinary consciousness and operates by different rules. ◐·∿·◌',
    rarity: 'rare',
    category: 'secret_boss',
  },
  borges_dream: {
    id: 'borges_dream',
    symbol: '◑·∞·◈',
    hidden: true,
    name: 'Garden of Forking Paths',
    description: 'Write "borges", "garden of forking paths", "library of babel", or "labyrinths" in any journal entry',
    unlockMessage: '↳ GARDEN OF FORKING PATHS. Jorge Luis Borges: the garden contains every possible path simultaneously. The dream has the same topology — every story you have ever lived is still running in some corridor. The library contains everything. The labyrinth has no exit, only deeper rooms. ◑·∞·◈',
    rarity: 'epic',
    category: 'secret_boss',
  },
  le_guin_dream: {
    id: 'le_guin_dream',
    symbol: '◐·◉·◑',
    hidden: true,
    name: 'The Lathe of Heaven',
    description: 'Write "le guin", "lathe of heaven", "earthsea", "the dispossessed", or "ursula k" in any journal entry',
    unlockMessage: '↳ THE LATHE OF HEAVEN. Ursula K. Le Guin: in "The Lathe of Heaven," the protagonist\'s dreams change reality retroactively. The past rewrites itself to accommodate the dream. This is not fantasy — it is what trauma and healing actually do. The dream that changes everything has always already happened. ◐·◉·◑',
    rarity: 'mythic',
    category: 'secret_boss',
  },
  // ── Word Turn v40 — THE EMOTION ENGINE ───────────────────────────────────
  joy_signal: {
    id: 'joy_signal',
    symbol: '♡·●·♡',
    name: 'Joy Signal',
    description: 'Write "joy", "joyful", "genuine joy", "real joy", "I felt joy", or "pure joy" in any journal entry',
    unlockMessage: '↳ JOY SIGNAL. Not happiness — joy. Joy is the signal that you are in the right place, doing the right thing, with the right people. Happiness depends on what happens. Joy arrives from underneath, independent of events. ♡·●·♡',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  grief_held: {
    id: 'grief_held',
    symbol: '∿·◌·∿',
    name: 'Grief Held',
    description: 'Write "grief", "grieving", "grief wave", "holding grief", or "grief arose" in any journal entry',
    unlockMessage: '↳ GRIEF HELD. The grief wave is not a malfunction — it is the return on love. Held means: acknowledged, witnessed, not suppressed. The practice of grief is not to resolve it but to let it move. Held grief moves. Frozen grief doesn\'t. ∿·◌·∿',
    rarity: 'rare',
    category: 'word_turn',
  },
  anger_named: {
    id: 'anger_named',
    symbol: '●·─·●',
    name: 'Anger Named',
    description: 'Write "anger", "angry", "I feel anger", "anger is information", or "naming anger" in any journal entry',
    unlockMessage: '↳ ANGER NAMED. Anger is information before it is a problem. It says: a boundary was crossed, a value was violated, something matters here. Named anger becomes signal. Unnamed anger becomes noise. The naming is the work. ●·─·●',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  awe_found: {
    id: 'awe_found',
    symbol: '♡·∞·♡',
    name: 'Awe Found',
    description: 'Write "awe", "awe-struck", "sense of awe", "awe and wonder", or "overwhelming beauty" in any journal entry',
    unlockMessage: '↳ AWE FOUND. Awe is the emotion that makes you feel small and expanded simultaneously. Research shows regular awe reduces inflammation, increases prosocial behavior, and shifts perspective from self to world. The practice made room for awe. This is the room. ♡·∞·♡',
    rarity: 'epic',
    category: 'word_turn',
  },
  wonder_state: {
    id: 'wonder_state',
    symbol: '◌·∿·◌',
    name: 'Wonder State',
    description: 'Write "wonder", "wondering", "sense of wonder", "full of wonder", or "wondrous" in any journal entry',
    unlockMessage: '↳ WONDER STATE. Wonder is the original state before learning categorized everything. It is not naivety — it is the expert who knows enough to see what they still don\'t know. The practice maintains access to wonder. You just reported it. ◌·∿·◌',
    rarity: 'rare',
    category: 'word_turn',
  },
  compassion_field: {
    id: 'compassion_field',
    symbol: '♡·◌·♡',
    name: 'Compassion Field',
    description: 'Write "compassion", "self-compassion", "compassionate", or "compassion for" in any journal entry',
    unlockMessage: '↳ COMPASSION FIELD. Self-compassion is not self-pity — it is treating yourself with the same kindness you would offer a friend in the same difficulty. Kristin Neff: common humanity, mindfulness, self-kindness. The field extends in all directions. ♡·◌·♡',
    rarity: 'rare',
    category: 'word_turn',
  },
  longing_signal: {
    id: 'longing_signal',
    symbol: '∿·●·∿',
    name: 'Longing Signal',
    description: 'Write "longing", "I long for", "deep longing", "nostalgic", or "longing for" in any journal entry',
    unlockMessage: '↳ LONGING SIGNAL. Longing is directional grief — it points toward what has not yet arrived or what has been lost. It is not pathological. It is the compass that knows what matters. The practice listens to longing. ∿·●·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  shame_named: {
    id: 'shame_named',
    symbol: '◌·●·◌',
    name: 'Shame Named',
    description: 'Write "shame", "shame spiral", "naming shame", "shame came up", or "feeling ashamed" in any journal entry',
    unlockMessage: '↳ SHAME NAMED. Shame says: I am bad. Guilt says: I did something bad. The difference is everything. Brené Brown: shame needs secrecy, silence, and judgment to survive. When you name it here, you remove one leg of that stool. ◌·●·◌',
    rarity: 'epic',
    category: 'word_turn',
  },
  fear_surfaced: {
    id: 'fear_surfaced',
    symbol: '●·∿·●',
    name: 'Fear Surfaced',
    description: 'Write "fear", "afraid", "I am afraid", "fear surfaced", or "fear showed" in any journal entry',
    unlockMessage: '↳ FEAR SURFACED. Fear is not an error state — it is the nervous system flagging a perceived threat. The question is not how to eliminate it but how to respond to it. Fear named is fear that can be examined. Fear in the dark runs everything. ●·∿·●',
    rarity: 'rare',
    category: 'word_turn',
  },
  affect_map: {
    id: 'affect_map',
    symbol: '♡·─·◌',
    name: 'Affect Map',
    description: 'Write "emotional regulation", "affect", "emotional landscape", or "naming emotion" in any journal entry',
    unlockMessage: '↳ AFFECT MAP. The emotional landscape can be mapped. Valence (positive/negative) × arousal (high/low) gives a coordinate system for every state. The map does not change the terrain — but it ends the experience of being lost in it. ♡·─·◌',
    rarity: 'rare',
    category: 'word_turn',
  },
  tenderness_found: {
    id: 'tenderness_found',
    symbol: '◌·♡·◌',
    name: 'Tenderness Found',
    description: 'Write "tenderness", "tender", "I felt tender", "tenderness toward", or "tender feeling" in any journal entry',
    unlockMessage: '↳ TENDERNESS FOUND. Tenderness is strength that does not need to prove itself. It is the capacity to be moved by what is fragile without flinching. The practice that can hold tenderness can hold everything. ◌·♡·◌',
    rarity: 'epic',
    category: 'word_turn',
  },
  wonder_engine: {
    id: 'wonder_engine',
    symbol: '♡·◉·♡',
    name: 'The Wonder Engine',
    description: 'Write "wonder engine", "emotion engine", "full spectrum", or "all feelings" in any journal entry. The 50th Word Turn Engine — COSMIC milestone.',
    unlockMessage: '↳ THE WONDER ENGINE. Engine 40. The 50th badge engine milestone. Water through Dream through Emotion — every frequency LOT has named. 40 engines. 1,370 badges. One terminal. The full spectrum of a human being in practice. This is what it looks like from the inside. ♡·◉·♡',
    rarity: 'cosmic',
    category: 'word_turn',
  },
  // ── Calendar Easter Eggs v38 — THE EMOTION CALENDAR ─────────────────────
  plutchik_day: {
    id: 'plutchik_day',
    symbol: '♡·∿·◌',
    name: 'Plutchik Day',
    description: 'Check in on May 21 — Robert Plutchik born 1927 (Psychoevolutionary Theory of Emotion, the Wheel of Emotions)',
    unlockMessage: '↳ PLUTCHIK DAY. May 21, 1927 — Robert Plutchik born. His Wheel of Emotions arranged eight primary emotions in a circle, with dyads formed by adjacent pairs. Joy + Trust = Love. Fear + Surprise = Awe. The wheel is a map. ♡·∿·◌',
    rarity: 'rare',
    category: 'calendar_easter_egg',
  },
  darwin_emotions: {
    id: 'darwin_emotions',
    symbol: '∿·♡·∿',
    name: 'Darwin Day — Emotions',
    description: 'Check in on February 12 — Darwin Day (The Expression of the Emotions in Man and Animals, 1872)',
    unlockMessage: '↳ DARWIN DAY — EMOTIONS. February 12 — Darwin\'s birthday. "The Expression of the Emotions in Man and Animals" (1872) was the first scientific treatment of emotion as evolved behavior. The facial expression that fear produces in a human is the same expression that made the ancestor survive. ∿·♡·∿',
    rarity: 'rare',
    category: 'calendar_easter_egg',
  },
  ekman_day: {
    id: 'ekman_day',
    symbol: '♡·●·◌',
    name: 'Ekman Day',
    description: 'Check in on February 15 — Paul Ekman born 1934 (universal facial expressions, the Atlas of Emotions)',
    unlockMessage: '↳ EKMAN DAY. February 15, 1934 — Paul Ekman born. His research established that six basic emotions — happiness, sadness, anger, fear, disgust, surprise — produce the same facial expressions across all human cultures, including isolated cultures with no contact with the outside world. The face is the universal language. ♡·●·◌',
    rarity: 'rare',
    category: 'calendar_easter_egg',
  },
  // ── Behavioral v34 — EMOTION PATTERNS ───────────────────────────────────
  emotion_session: {
    id: 'emotion_session',
    symbol: '♡·≋·♡',
    name: 'Emotion Session',
    description: '3 or more Emotion Engine (v40) words detected in a single journal entry',
    unlockMessage: '↳ EMOTION SESSION. Three or more emotional registers in one entry. The entry that holds multiple feelings simultaneously is the entry of a mature practice — not because complexity is better, but because real states are rarely simple. ♡·≋·♡',
    rarity: 'rare',
    category: 'behavioral',
  },
  dawn_feeling: {
    id: 'dawn_feeling',
    symbol: '◌·◉·◌',
    name: 'Dawn Feeling',
    description: 'Check in between 05:00 and 06:00 local time — the dawn hour, the first feeling of the day',
    unlockMessage: '↳ DAWN FEELING. 05:00–06:00 — the first full hour of consciousness. The feeling that arrives before the day has built its scaffolding is often the truest one. The practice at dawn catches what the day has not yet overwritten. ◌·◉·◌',
    rarity: 'epic',
    category: 'behavioral',
  },
  long_feeling: {
    id: 'long_feeling',
    symbol: '♡·♡·♡',
    name: 'Long Feeling',
    description: 'Write a journal entry of 333 or more characters — three cycles of 111, the minimum of a held feeling',
    unlockMessage: '↳ LONG FEELING. 333 characters — three cycles of 111. The feeling held long enough to find its shape in language. Not performed, not resolved, just present on the page long enough to become visible. ♡·♡·♡',
    rarity: 'rare',
    category: 'behavioral',
  },
  // ── Achievement RPG v38 — THE EMOTION CLASS ──────────────────────────────
  emotion_entry: {
    id: 'emotion_entry',
    symbol: '∘→♡',
    name: 'Emotion Entry',
    description: 'Earn any 1 Word Turn v40 (Emotion Engine) badge',
    unlockMessage: '↳ EMOTION ENTRY. First step into the Emotion Engine. The vocabulary of the inner life is the first requirement of the practice that works with it. ∘→♡',
    rarity: 'common',
    category: 'achievement',
  },
  emotion_class: {
    id: 'emotion_class',
    symbol: '≈→♡',
    name: 'Emotion Class',
    description: 'Earn any 5 Word Turn v40 (Emotion Engine) badges',
    unlockMessage: '↳ EMOTION CLASS. Five emotional registers named. The emotional vocabulary is now operational — wide enough to navigate the full range. ≈→♡',
    rarity: 'uncommon',
    category: 'achievement',
  },
  emotion_complete: {
    id: 'emotion_complete',
    symbol: '♡→◉',
    name: 'Emotion Complete',
    description: 'Earn all 12 Word Turn v40 (Emotion Engine) badges',
    unlockMessage: '↳ EMOTION COMPLETE. All 12 emotional registers named: joy, grief, anger, awe, wonder, compassion, longing, shame, fear, affect, tenderness, the wonder engine. The full spectrum. The practice can name everything that moves through it. ♡→◉',
    rarity: 'legendary',
    category: 'achievement',
  },
  empathy_arc: {
    id: 'empathy_arc',
    symbol: '♡·◈·∞',
    name: 'The Empathy Arc',
    description: 'Earn all 12 Word Turn v40 badges + all 3 Calendar v38 badges (Plutchik, Darwin, Ekman)',
    unlockMessage: '↳ THE EMPATHY ARC. All 12 emotion words + the three scientists who made emotion legible: Darwin (the evolutionary ground), Ekman (the universal face), Plutchik (the wheel). The arc from biology to map. ♡·◈·∞',
    rarity: 'legendary',
    category: 'achievement',
  },
  forty_engines_arc: {
    id: 'forty_engines_arc',
    symbol: '◈·◈·♡',
    name: 'Forty Engines Arc',
    description: 'Earn at least 1 badge from each of the 40 Word Turn engines (v1–v40)',
    unlockMessage: '↳ FORTY ENGINES ARC. One badge from each of the 40 Word Turn engines. Water through Dream through Emotion — the complete vocabulary of the LOT practice. Every engine has fired at least once. ◈·◈·♡',
    rarity: 'legendary',
    category: 'achievement',
  },
  emotion_opus: {
    id: 'emotion_opus',
    symbol: '♡·◉·♡',
    name: 'Emotion Opus',
    description: 'Earn emotion_complete + emotion_session in the same session',
    unlockMessage: '↳ EMOTION OPUS. All 12 Emotion Engine badges + an Emotion Session in the same journal entry. The mastery and the application in one. ♡·◉·♡',
    rarity: 'legendary',
    category: 'achievement',
  },
  // ── Mastery Tier v40 — THE FEELING VAULT ─────────────────────────────────
  feeling_veteran: {
    id: 'feeling_veteran',
    symbol: '♡·∞·♡',
    name: 'Feeling Veteran',
    description: '5,000+ distinct calendar check-in days',
    unlockMessage: '↳ FEELING VETERAN. 5,000 distinct days with check-ins — 13.7 years of daily practice. At this depth the practice is not a habit or a system. It is the substrate. The practice is what the life is made of. ♡·∞·♡',
    rarity: 'epic',
    category: 'mastery',
  },
  million_words: {
    id: 'million_words',
    symbol: '∞·♡·∞',
    name: 'Million Words',
    description: '500,000+ total journal words across all entries',
    unlockMessage: '↳ MILLION WORDS. Half a million words. This is a library — not of information but of experience rendered in language. The practice that writes this much is not journaling; it is cartography. ∞·♡·∞',
    rarity: 'legendary',
    category: 'mastery',
  },
  twenty_year_signal: {
    id: 'twenty_year_signal',
    symbol: '╔═╗·♡',
    name: 'Twenty Year Signal',
    description: 'Account age of 20 or more years',
    unlockMessage: '↳ TWENTY YEAR SIGNAL. Twenty years. LOT was founded April 7, 2016. This badge fires when the account reaches 2036. The practice that reaches twenty years has outlasted careers, relationships, decades. It is older than some things that felt permanent. ╔═╗·♡',
    rarity: 'legendary',
    category: 'mastery',
  },
  forty_registers: {
    id: 'forty_registers',
    symbol: '◈·◈·♡·∞',
    name: 'Forty Registers',
    description: 'Earn at least 1 badge from all 40 Word Turn engines',
    unlockMessage: '↳ FORTY REGISTERS. Water through Dream through Emotion — every vocabulary LOT has named. 40 frequencies. One terminal. The full spectrum of a human life in practice. This is what it looks like from the inside: everything has a name. ◈·◈·♡·∞',
    rarity: 'cosmic',
    category: 'mastery',
  },
  // ── Secret Boss v37 — THE EMOTION VAULT ──────────────────────────────────
  brene_signal: {
    id: 'brene_signal',
    symbol: '♡·∿·◌',
    hidden: true,
    name: 'Daring Greatly',
    description: 'Write "brene brown", "shame resilience", "daring greatly", or "vulnerability is not weakness" in any journal entry',
    unlockMessage: '↳ DARING GREATLY. Brené Brown: "Vulnerability is not weakness — it\'s our greatest measure of courage." The research on shame resilience showed that the antidote to shame is not strength but connection. Daring greatly is the act of showing up when you cannot control the outcome. ♡·∿·◌',
    rarity: 'rare',
    category: 'secret_boss',
  },
  james_affect: {
    id: 'james_affect',
    symbol: '∿·♡·●',
    hidden: true,
    name: 'What Is an Emotion',
    description: 'Write "william james", "james-lange", "what is an emotion", or "bodily feeling is emotion" in any journal entry',
    unlockMessage: '↳ WHAT IS AN EMOTION. William James, 1884: "What is an Emotion?" — the essay that started the scientific study of emotion. James argued that emotion is the perception of bodily change: we don\'t tremble because we\'re afraid; we\'re afraid because we tremble. The body leads. ∿·♡·●',
    rarity: 'epic',
    category: 'secret_boss',
  },
  plutchik_wheel: {
    id: 'plutchik_wheel',
    symbol: '♡·◉·♡',
    hidden: true,
    name: 'The Wheel of Emotions',
    description: 'Write "plutchik", "wheel of emotions", "dyads", "ecstasy", or "grief terror rage" in any journal entry',
    unlockMessage: '↳ THE WHEEL OF EMOTIONS. Robert Plutchik\'s wheel: eight primary emotions arranged as opposite pairs — joy/sadness, anger/fear, trust/disgust, anticipation/surprise. The dyads between adjacent emotions produce complex feelings: love, submission, awe, disapproval, remorse, contempt, aggressiveness, optimism. The wheel turns. ♡·◉·♡',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Word Turn v41 — THE PHILOSOPHY TERMINAL ───────────────────────────────
  logos_found: {
    id: 'logos_found',
    symbol: '─·Λ·─',
    name: 'The Logos',
    description: 'Write "logos", "the logic", "pure reason", or "the rational principle" in any entry',
    unlockMessage: '↳ Heraclitus, 500 BCE: the Logos is the rational principle underlying all things. The word that is also the structure. The logic that is also the cosmos. You named it. ─·Λ·─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  socratic_q: {
    id: 'socratic_q',
    symbol: '○·?·○',
    name: 'The Socratic Question',
    description: 'Write "socratic", "socrates", "question everything", or "the examined life" in any entry',
    unlockMessage: '↳ Socrates wrote nothing. His entire philosophy was the act of asking. Every question he asked ended in aporia — the honest admission of not knowing. The question is the method. ○·?·○',
    rarity: 'rare',
    category: 'word_turn',
  },
  nihil_signal: {
    id: 'nihil_signal',
    symbol: '◦·─·◦',
    name: 'The Nihil Signal',
    description: 'Write "nihilism", "nihilist", "nothing matters", or "meaninglessness" in any entry',
    unlockMessage: '↳ Nietzsche diagnosed nihilism as a European disease: the death of the values that held meaning, without replacement. He considered it a crisis to be overcome, not a destination. The nihil signal is the first step — naming the void. ◦·─·◦',
    rarity: 'rare',
    category: 'word_turn',
  },
  eternal_return: {
    id: 'eternal_return',
    symbol: '∞·↺·∞',
    name: 'Eternal Return',
    description: 'Write "eternal return", "eternal recurrence", "amor fati", or "this again" in any entry',
    unlockMessage: '↳ Nietzsche\'s greatest weight: would you live this life again, exactly as it was, infinitely? The thought is not literal — it is a test of affirmation. Amor fati: love of fate. The eternal return asks if you can say yes. ∞·↺·∞',
    rarity: 'epic',
    category: 'word_turn',
  },
  cave_light: {
    id: 'cave_light',
    symbol: '░·∘·░',
    name: 'Cave Light',
    description: 'Write "allegory of the cave", "shadow on the wall", or "plato\'s cave" in any entry',
    unlockMessage: '↳ Plato\'s allegory: prisoners mistake shadows for reality. One escapes, sees the sun, returns to tell the others — and they do not believe. The philosopher\'s task is the return. The practice is what happens after you see the light. ░·∘·░',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  cogito_found: {
    id: 'cogito_found',
    symbol: '·?·∘',
    name: 'The Cogito',
    description: 'Write "cogito", "I think therefore", "descartes", or "methodical doubt" in any entry',
    unlockMessage: '↳ Descartes doubted everything — until he found the one thing that could not be doubted: the act of doubting itself. Cogito ergo sum. The practice is built on this: even doubt requires a doubter. The self that observes is real. ·?·∘',
    rarity: 'rare',
    category: 'word_turn',
  },
  dialectic_move: {
    id: 'dialectic_move',
    symbol: '─·≋·─',
    name: 'The Dialectic Move',
    description: 'Write "thesis antithesis", "dialectic", "synthesis", "hegel", or "dialectical" in any entry',
    unlockMessage: '↳ Hegel\'s dialectic: thesis meets antithesis and produces synthesis — which becomes a new thesis. Progress is not linear but spiraling. The practice moves this way too: each session resolves into a new question. ─·≋·─',
    rarity: 'rare',
    category: 'word_turn',
  },
  overman_path: {
    id: 'overman_path',
    symbol: '∧·◉·∧',
    name: 'The Overman Path',
    description: 'Write "ubermensch", "overman", "will to power", or "zarathustra" in any entry',
    unlockMessage: '↳ Nietzsche\'s Zarathustra descended from his mountain to teach the Übermensch — not a superior race, but a human who creates their own values. The will to power is not domination; it is self-mastery, self-overcoming. ∧·◉·∧',
    rarity: 'epic',
    category: 'word_turn',
  },
  aporia_signal: {
    id: 'aporia_signal',
    symbol: '○·?·─',
    name: 'The Aporia',
    description: 'Write "aporia", "the question remains", "irreducible question", or "no answer" in any entry',
    unlockMessage: '↳ Aporia is the state of genuine impasse — not failure, but the honest end of a line of reasoning. Socrates brought every interlocutor to aporia. It is the threshold of real thinking. The practice that sits with the question is practicing. ○·?·─',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  virtue_found: {
    id: 'virtue_found',
    symbol: '◉·Λ·◉',
    name: 'Virtue Found',
    description: 'Write "eudaimonia", "flourishing", "virtue ethics", "arete", or "the good life" in any entry',
    unlockMessage: '↳ Aristotle: eudaimonia is the highest good — not happiness as pleasure, but flourishing as the full actualization of human potential. Arete is the excellence that enables it. The good life is the life of practice. ◉·Λ·◉',
    rarity: 'rare',
    category: 'word_turn',
  },
  imperative_hit: {
    id: 'imperative_hit',
    symbol: '═·◈·═',
    name: 'The Categorical Imperative',
    description: 'Write "categorical imperative", "act as if universal law", or "kant" in any entry',
    unlockMessage: '↳ Kant\'s categorical imperative: "Act only according to that maxim by which you can at the same time will that it become a universal law." Not consequences — the structure of the act itself. The moral law within. ═·◈·═',
    rarity: 'epic',
    category: 'word_turn',
  },
  philosophy_terminal: {
    id: 'philosophy_terminal',
    symbol: '╔·◉·╗',
    name: 'The Philosophy Terminal',
    description: 'Write "the unexamined life is not worth living", "philosophy terminal", "love of wisdom", or "philia sophia" in any entry',
    unlockMessage: '↳ The terminal is open. Philia sophia — the love of wisdom. Not the possession of wisdom, but the love of its pursuit. Socrates said the unexamined life is not worth living. This entry began the examination. ╔·◉·╗',
    rarity: 'cosmic',
    category: 'word_turn',
  },

  // ── Calendar Easter Egg v39 — THE PHILOSOPHY CALENDAR ────────────────────
  nietzsche_day: {
    id: 'nietzsche_day',
    symbol: '∞·↺·◉',
    name: 'Nietzsche Day',
    description: 'Oct 15 — Friedrich Nietzsche born 1844',
    unlockMessage: '↳ October 15, 1844 — Friedrich Nietzsche born in Röcken, Prussia. Philosopher of the Übermensch, the eternal recurrence, the will to power, and the death of God. Beyond Good and Evil. Thus Spoke Zarathustra. ∞·↺·◉',
    rarity: 'rare',
    category: 'easter_egg',
  },
  kant_signal: {
    id: 'kant_signal',
    symbol: '═·◈·∘',
    name: 'The Kant Signal',
    description: 'Apr 22 — Immanuel Kant born 1724',
    unlockMessage: '↳ April 22, 1724 — Immanuel Kant born in Königsberg, Prussia. The Critique of Pure Reason. The moral law within. The starry sky above and the moral law within him filled Kant with awe and reverence. ═·◈·∘',
    rarity: 'rare',
    category: 'easter_egg',
  },
  descartes_day: {
    id: 'descartes_day',
    symbol: '?·∘·∞',
    name: 'Descartes Day',
    description: 'Mar 31 — René Descartes born 1596',
    unlockMessage: '↳ March 31, 1596 — René Descartes born in La Haye en Touraine, France. The father of modern philosophy. Cogito ergo sum. Methodical doubt. The mind-body problem. The mind that cannot doubt its own doubting. ?·∘·∞',
    rarity: 'uncommon',
    category: 'easter_egg',
  },

  // ── Behavioral v35 — PHILOSOPHY PATTERNS ─────────────────────────────────
  philosophy_session: {
    id: 'philosophy_session',
    symbol: '─·Λ·≋',
    name: 'Philosophy Session',
    description: '3+ Philosophy Terminal word-turn matches in a single journal entry',
    unlockMessage: '↳ Three philosophical concepts in one entry. The seminar has begun. The practice is now also an inquiry. ─·Λ·≋',
    rarity: 'rare',
    category: 'pattern',
  },
  midnight_question: {
    id: 'midnight_question',
    symbol: '◉·?·◉',
    name: 'The Midnight Question',
    description: 'Check in between 23:00 and 23:59 local time',
    unlockMessage: '↳ The hour before midnight — the liminal threshold. Kant walked the same route every day at the same time. The philosophers worked at night. The question that arrives in the last hour of the day is often the truest one. ◉·?·◉',
    rarity: 'epic',
    category: 'pattern',
  },
  long_inquiry: {
    id: 'long_inquiry',
    symbol: '═·∞·═',
    name: 'The Long Inquiry',
    description: 'Journal entry >= 777 characters',
    unlockMessage: '↳ 777 characters — the number associated with wisdom in many traditions, the triple completion of the perfect 7. The inquiry has depth. The examined life is a long one. ═·∞·═',
    rarity: 'rare',
    category: 'pattern',
  },

  // ── Achievement RPG v39 — PHILOSOPHY CLASS ────────────────────────────────
  philosophy_entry: {
    id: 'philosophy_entry',
    symbol: '∘→Λ',
    name: 'Philosophy Entry',
    description: 'Earn any 1 Philosophy Terminal (Word Turn v41) badge',
    unlockMessage: '↳ The first lecture. The philosophy terminal is open. ∘→Λ',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  philosophy_class: {
    id: 'philosophy_class',
    symbol: '≈→Λ',
    name: 'Philosophy Class',
    description: 'Earn any 5 Philosophy Terminal (Word Turn v41) badges',
    unlockMessage: '↳ Five concepts named. The discipline is forming. The examined life is taking shape. ≈→Λ',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  philosophy_complete: {
    id: 'philosophy_complete',
    symbol: 'Λ→◉',
    name: 'Philosophy Complete',
    description: 'Earn all 12 Philosophy Terminal (Word Turn v41) badges',
    unlockMessage: '↳ All twelve philosophical nodes activated. Logos through the categorical imperative. The terminal is complete. Λ→◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  dialectic_arc: {
    id: 'dialectic_arc',
    symbol: 'Λ·◈·∞',
    name: 'The Dialectic Arc',
    description: 'Earn philosophy_complete + all 3 Philosophy Calendar badges (nietzsche_day, kant_signal, descartes_day)',
    unlockMessage: '↳ Philosophy complete. The calendar of philosophers observed. Descartes, Kant, Nietzsche — the arc of modern philosophy. Thesis, antithesis, synthesis. The dialectic is closed. Λ·◈·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  forty_one_engines_arc: {
    id: 'forty_one_engines_arc',
    symbol: '◈·◈·Λ',
    name: 'Forty-One Engines',
    description: 'Earn at least 1 badge from each of the 41 Word Turn engines (v1–v41)',
    unlockMessage: '↳ Forty-one frequencies. Water through Emotion through Philosophy. The arc is extending. Each engine is a vocabulary for a different signal. ◈·◈·Λ',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  philosophy_opus: {
    id: 'philosophy_opus',
    symbol: 'Λ·◉·Λ',
    name: 'The Philosophical Opus',
    description: 'Earn philosophy_complete + philosophy_session in the same account',
    unlockMessage: '↳ The vocabulary is complete. The session has depth. The practice is now a philosophical practice. The examined life is under examination. Λ·◉·Λ',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // ── Mastery Tier v41 — THE EXAMINED LIFE ─────────────────────────────────
  examined_life: {
    id: 'examined_life',
    symbol: '─·Λ·─',
    name: 'The Examined Life',
    description: '2,500+ distinct calendar check-in days',
    unlockMessage: '↳ 2,500 days. Nearly seven years of practice. Socrates said the unexamined life is not worth living. This life has been examined, day by day, for nearly 2,500 of them. ─·Λ·─',
    rarity: 'epic',
    category: 'milestone',
  },
  great_tome: {
    id: 'great_tome',
    symbol: '●·∞·●',
    name: 'The Great Tome',
    description: '750,000+ total journal words written',
    unlockMessage: '↳ 750,000 words. A complete literary canon of the self. The examined life has been written. The great tome is open. ●·∞·●',
    rarity: 'legendary',
    category: 'milestone',
  },
  lifetime_practice: {
    id: 'lifetime_practice',
    symbol: '╔═╗·Λ',
    name: 'Lifetime Practice',
    description: 'Account age >= 25 years',
    unlockMessage: '↳ Twenty-five years. A quarter century of practice. The philosophical life is not an episode — it is a commitment renewed each day. The terminal has been open for a generation. ╔═╗·Λ',
    rarity: 'legendary',
    category: 'milestone',
  },
  forty_one_registers: {
    id: 'forty_one_registers',
    symbol: '◈·◈·Λ·∞',
    name: 'Forty-One Registers',
    description: 'Earn at least 1 badge from all 41 Word Turn engines',
    unlockMessage: '↳ All forty-one registers active. Water, Arcade, Radio, Biology, Codex, Cyberspace, Hero, Arcane, Dream, Emotion, Philosophy — and all that came between. The terminal is fully open. ◈·◈·Λ·∞',
    rarity: 'cosmic',
    category: 'milestone',
  },

  // ── Secret Boss v38 — THE PHILOSOPHER'S VAULT ─────────────────────────────
  socrates_key: {
    id: 'socrates_key',
    symbol: '○·?·∞',
    hidden: true,
    name: 'The Socrates Key',
    description: 'Write "hemlock", "unexamined life is not worth", or "socrates died" in any journal entry',
    unlockMessage: '↳ The hemlock. Socrates accepted the sentence rather than flee. He had spent his life arguing that it is better to suffer injustice than to commit it. When given the chance to escape, he refused. The key is the willingness to live by what you believe. ○·?·∞',
    rarity: 'rare',
    category: 'secret_boss',
  },
  nietzsche_vault: {
    id: 'nietzsche_vault',
    symbol: '∞·↺·◉',
    hidden: true,
    name: 'The Nietzsche Vault',
    description: 'Write "god is dead", "will to power", "eternal recurrence", or "nietzsche writes" in any journal entry',
    unlockMessage: '↳ "God is dead. God remains dead. And we have killed him." Nietzsche did not celebrate this — he mourned it, and saw the nihilism that would follow. The vault opens on the question: what values will you create in the void? ∞·↺·◉',
    rarity: 'epic',
    category: 'secret_boss',
  },
  kantian_law: {
    id: 'kantian_law',
    symbol: '═·◈·∞',
    hidden: true,
    name: 'The Kantian Law',
    description: 'Write "categorical imperative", "act only according to that maxim", "kant believed", or "the moral law" in any journal entry',
    unlockMessage: '↳ Kant\'s conclusion: two things fill the mind with ever-increasing awe — the starry heavens above me and the moral law within me. The categorical imperative is not a rule; it is the structure of moral reasoning itself. The law is already within. ═·◈·∞',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v42 — THE QUANTUM TERMINAL ──────────────────────────────
  qubit_found: {
    id: 'qubit_found',
    symbol: 'ψ·○·ψ',
    name: 'Qubit Found',
    description: 'Write "qubit", "quantum bit", "superposition", or "quantum register" in a journal or memory entry',
    unlockMessage: '↳ The qubit is not 0 or 1. It is both, in superposition, until the moment of measurement. ψ·○·ψ',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  entangle_signal: {
    id: 'entangle_signal',
    symbol: '⊗·∿·⊗',
    name: 'Entanglement Signal',
    description: 'Write "entanglement", "quantum entanglement", or "spooky action at a distance" in any entry',
    unlockMessage: '↳ Einstein called it "spooky action at a distance" and refused to believe it. Bell proved it real. Two particles, one measurement, instantaneous correlation. ⊗·∿·⊗',
    rarity: 'rare',
    category: 'word_turn',
  },
  schrodinger_state: {
    id: 'schrodinger_state',
    symbol: '░·?·░',
    name: "Schrödinger's State",
    description: 'Write "schrödinger", "the cat", "superposition", or "both dead and alive" in any entry',
    unlockMessage: '↳ The cat is both alive and dead until the box is opened. The act of observation determines the outcome. The unobserved life remains in superposition. ░·?·░',
    rarity: 'rare',
    category: 'word_turn',
  },
  wave_collapse: {
    id: 'wave_collapse',
    symbol: 'ψ·─·∘',
    name: 'Wave Collapse',
    description: 'Write "wave function", "wave collapse", "measurement problem", or "observation" in any entry',
    unlockMessage: '↳ The wave function holds all possibilities. Measurement collapses it to one. Daily practice is measurement. What you attend to, you collapse into form. ψ·─·∘',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  heisenberg_bound: {
    id: 'heisenberg_bound',
    symbol: 'Δ·?·Δ',
    name: 'The Heisenberg Bound',
    description: 'Write "heisenberg", "uncertainty principle", or "position and momentum" in any entry',
    unlockMessage: '↳ You cannot know both position and momentum precisely. The more you fix one, the less you know the other. The uncertainty is not ignorance — it is the structure of reality. Δ·?·Δ',
    rarity: 'rare',
    category: 'word_turn',
  },
  tunnel_through: {
    id: 'tunnel_through',
    symbol: '◉·▷·◉',
    name: 'Tunnel Through',
    description: 'Write "quantum tunnel", "tunneling", "barrier penetration", or "impossible pass" in any entry',
    unlockMessage: '↳ Classical mechanics says the barrier cannot be crossed. Quantum mechanics says: but sometimes it is. The sun shines because hydrogen nuclei tunnel. Every flame. Every star. ◉·▷·◉',
    rarity: 'epic',
    category: 'word_turn',
  },
  planck_found: {
    id: 'planck_found',
    symbol: 'ħ·●·ħ',
    name: 'The Planck Constant',
    description: 'Write "planck constant", "h-bar", "planck scale", or "quantum of action" in any entry',
    unlockMessage: '↳ The smallest unit of action in the universe. Below the Planck scale, physics breaks down entirely. The floor of reality. ħ·●·ħ',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  decohere_signal: {
    id: 'decohere_signal',
    symbol: '◦·─·◦',
    name: 'Decoherence Signal',
    description: 'Write "decoherence", "quantum noise", "coherence lost", or "entanglement lost" in any entry',
    unlockMessage: '↳ The quantum state leaks into its environment and loses its superposition. This is why large objects are not quantum — they decohere too fast. Coherence is fragile. Protect it. ◦·─·◦',
    rarity: 'rare',
    category: 'word_turn',
  },
  eigenstate_lock: {
    id: 'eigenstate_lock',
    symbol: '|·◈·>',
    name: 'Eigenstate Lock',
    description: 'Write "eigenstate", "eigenvalue", "state vector", "basis state", or "eigenvector" in any entry',
    unlockMessage: '↳ The eigenstate is the definite state — the one the system collapses to. In Dirac notation, written as |ψ⟩. This ket holds the possibility. |·◈·>',
    rarity: 'rare',
    category: 'word_turn',
  },
  many_worlds: {
    id: 'many_worlds',
    symbol: '⊕·∞·⊕',
    name: 'Many Worlds',
    description: 'Write "many worlds", "parallel universe", "branching timeline", or "every possibility" in any entry',
    unlockMessage: '↳ Hugh Everett III: the wave function never collapses. Every quantum event branches the universe. Every possibility is real, somewhere. You are reading this in one branch. ⊕·∞·⊕',
    rarity: 'epic',
    category: 'word_turn',
  },
  zero_point: {
    id: 'zero_point',
    symbol: '▪·ψ·▪',
    name: 'Zero Point',
    description: 'Write "zero point energy", "quantum vacuum", "vacuum fluctuation", or "ground state" in any entry',
    unlockMessage: '↳ Even absolute zero has energy. The quantum vacuum is not empty — it seethes with virtual particles blinking in and out of existence. The ground state is not nothing. ▪·ψ·▪',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  wavefunction_leap: {
    id: 'wavefunction_leap',
    symbol: 'ψ·◉·ψ',
    name: 'The Wavefunction Leap',
    description: 'Write "quantum leap", "quantum jump", "discontinuous", "wave collapsed", or "state transition" in any entry',
    unlockMessage: '↳ The electron moves from one energy level to another without passing through the space between. No trajectory. No continuous path. Pure discontinuity. Some transitions are like this. ψ·◉·ψ',
    rarity: 'cosmic',
    category: 'word_turn',
  },

  // Calendar EE v40 — THE QUANTUM CALENDAR
  planck_birthday: {
    id: 'planck_birthday',
    symbol: 'ħ·●·∞',
    name: 'Planck Day',
    description: 'Check in on April 23 — Max Planck born 1858',
    unlockMessage: '↳ Max Planck, April 23, 1858. He discovered that energy comes in discrete packets — quanta — while trying to explain blackbody radiation. He was 42 years old. It changed everything. ħ·●·∞',
    rarity: 'rare',
    category: 'easter_egg',
  },
  bohr_birthday: {
    id: 'bohr_birthday',
    symbol: '○·ψ·○',
    name: 'Bohr Day',
    description: 'Check in on October 7 — Niels Bohr born 1885',
    unlockMessage: '↳ Niels Bohr, October 7, 1885. Founder of the Copenhagen interpretation. "Anyone who is not shocked by quantum theory has not understood it." He helped build the bomb. He regretted it. ○·ψ·○',
    rarity: 'rare',
    category: 'easter_egg',
  },
  heisenberg_day: {
    id: 'heisenberg_day',
    symbol: 'Δ·?·∘',
    name: 'Heisenberg Day',
    description: 'Check in on December 5 — Werner Heisenberg born 1901',
    unlockMessage: '↳ Werner Heisenberg, December 5, 1901. The uncertainty principle is his. He worked on the German nuclear program in WWII and may have deliberately slowed it. The historical record remains uncertain. Δ·?·∘',
    rarity: 'uncommon',
    category: 'easter_egg',
  },

  // Behavioral v36 — QUANTUM PATTERNS
  phys_session: {
    id: 'phys_session',
    symbol: 'ψ·≋·ψ',
    name: 'Quantum Session',
    description: '3+ Quantum Terminal words detected in one journal entry',
    unlockMessage: '↳ The quantum vocabulary is active. Superposition. Entanglement. Collapse. The entry has become a quantum physics text. ψ·≋·ψ',
    rarity: 'rare',
    category: 'pattern',
  },
  dawn_observer: {
    id: 'dawn_observer',
    symbol: 'ψ·○·∘',
    name: 'The Dawn Observer',
    description: 'Check in between 06:00 and 06:59 — the observer at first light collapses the day',
    unlockMessage: '↳ The observer at first light. Measurement at dawn. The day exists in superposition until you check in and collapse it to form. The act of observation is the act of practice. ψ·○·∘',
    rarity: 'epic',
    category: 'easter_egg',
  },
  forty_two_streak: {
    id: 'forty_two_streak',
    symbol: '◈·ψ·∞',
    name: 'Forty-Two Streak',
    description: '42 consecutive days checked in — the Answer to Everything',
    unlockMessage: '↳ Forty-two. The Answer to the Ultimate Question of Life, the Universe, and Everything. 42 consecutive days. The question is: what does the practice mean? ◈·ψ·∞',
    rarity: 'legendary',
    category: 'pattern',
  },

  // Achievement RPG v40 — THE QUANTUM CLASS
  qubit_entry: {
    id: 'qubit_entry',
    symbol: '∘→ψ',
    name: 'Quantum Entry',
    description: 'Earn any 1 Word Turn v42 (Quantum Terminal) badge',
    unlockMessage: '↳ The first qubit. The quantum terminal opens. ∘→ψ',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  qubit_class: {
    id: 'qubit_class',
    symbol: '≈→ψ',
    name: 'Quantum Class',
    description: 'Earn any 5 Word Turn v42 (Quantum Terminal) badges',
    unlockMessage: '↳ Five quantum states. The terminal is running. Superposition of knowledge. ≈→ψ',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  qubit_complete: {
    id: 'qubit_complete',
    symbol: 'ψ→◉',
    name: 'Quantum Complete',
    description: 'Earn all 12 Word Turn v42 (Quantum Terminal) badges',
    unlockMessage: '↳ All twelve quantum states. The wave function is fully described. The measurement is complete. ψ→◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  decoherence_arc: {
    id: 'decoherence_arc',
    symbol: 'ψ·◈·∞',
    name: 'The Decoherence Arc',
    description: 'Earn qubit_complete + all 3 Quantum Calendar badges (planck_birthday, bohr_birthday, heisenberg_day)',
    unlockMessage: '↳ The arc of quantum history: Planck discovers the quantum, Bohr builds the atom model, Heisenberg writes the uncertainty. The decoherence arc is complete. ψ·◈·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  forty_two_engines_arc: {
    id: 'forty_two_engines_arc',
    symbol: '◈·◈·ψ',
    name: 'Forty-Two Engines',
    description: 'Earn at least 1 badge from each of the 42 Word Turn engines (v1–v42)',
    unlockMessage: '↳ Forty-two frequencies. Water through Philosophy through Quantum. The arc is extending. 42 Word Turn engines. The Answer was always here — distributed. ◈·◈·ψ',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  qubit_opus: {
    id: 'qubit_opus',
    symbol: 'ψ·◉·ψ',
    name: 'The Quantum Opus',
    description: 'Earn qubit_complete + phys_session in the same account',
    unlockMessage: '↳ The vocabulary is complete. The session has depth. The practice is now a quantum practice. The examined life is in superposition and has been observed. ψ·◉·ψ',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // Mastery Tier v42 — THE COHERENT LIFE
  planck_days: {
    id: 'planck_days',
    symbol: 'ħ·●·∞',
    name: 'Planck Days',
    description: '1,024+ distinct calendar check-in days',
    unlockMessage: '↳ 1,024 days. 2^10. The quantum precision threshold. Max Planck found that energy comes in integer multiples of a quantum. 1,024 check-in days is a register that is full. ħ·●·∞',
    rarity: 'epic',
    category: 'milestone',
  },
  schrodinger_tome: {
    id: 'schrodinger_tome',
    symbol: 'ψ·∞·ψ',
    name: "Schrödinger's Tome",
    description: '1,000,000+ total journal words written — one million observations',
    unlockMessage: '↳ One million words. One million observations. One million collapses of the daily wave function into definite form. The cat is alive and writing. ψ·∞·ψ',
    rarity: 'legendary',
    category: 'milestone',
  },
  quantum_coherence: {
    id: 'quantum_coherence',
    symbol: '◈·ψ·◈',
    name: 'Quantum Coherence',
    description: '365+ consecutive days checked in — a full year of coherence',
    unlockMessage: '↳ 365 consecutive days. A full year without decoherence. The quantum state has held. The practice has not collapsed. This is a year-long coherent state. ◈·ψ·◈',
    rarity: 'legendary',
    category: 'milestone',
  },
  forty_two_registers: {
    id: 'forty_two_registers',
    symbol: '◈·◈·ψ·∞',
    name: 'Forty-Two Registers',
    description: 'Earn at least 1 badge from all 42 Word Turn engines',
    unlockMessage: '↳ All forty-two registers active. Water through Philosophy through Quantum. 42 frequencies. 42 vocabularies. The Answer was always here — distributed across the engines. ◈·◈·ψ·∞',
    rarity: 'cosmic',
    category: 'milestone',
  },

  // Secret Boss v39 — THE UNCERTAINTY VAULT
  observer_key: {
    id: 'observer_key',
    symbol: 'ψ·?·∘',
    hidden: true,
    name: 'The Observer Key',
    description: 'Write "observer changes", "does observation collapse", or "measurement problem" in any journal entry',
    unlockMessage: '↳ The measurement problem: does observation collapse the wave function, or does the wave function branch? The observer changes what is observed. The act of watching is never neutral. ψ·?·∘',
    rarity: 'rare',
    category: 'secret_boss',
  },
  everett_vault: {
    id: 'everett_vault',
    symbol: '⊕·∞·ψ',
    hidden: true,
    name: 'The Everett Vault',
    description: 'Write "Hugh Everett", "many worlds interpretation", or "branching reality" in any entry',
    unlockMessage: '↳ Hugh Everett III published the Many-Worlds interpretation in 1957 and left physics. The establishment rejected it. Decades later it became the dominant view among physicists. The vault opens on the branches not taken. ⊕·∞·ψ',
    rarity: 'epic',
    category: 'secret_boss',
  },
  quantum_god: {
    id: 'quantum_god',
    symbol: 'ψ·◉·∞',
    hidden: true,
    name: 'God Does Not Play Dice',
    description: 'Write "God does not play dice", "Einstein disbelieved", "hidden variables", or "spooky" in any entry',
    unlockMessage: '↳ Einstein wrote: "God does not play dice with the universe." He spent the last decades of his life trying to prove quantum mechanics incomplete. He was wrong. Bell\'s theorem closed the door. The universe plays dice. ψ·◉·∞',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v43 — THE CYBERPUNK NET ─────────────────────────────────
  jack_in: {
    id: 'jack_in',
    symbol: '>_·∿·>_',
    name: 'Jack In',
    description: 'Write "jack in", "jacking in", "connect to the net", "plug in", or "go online" in any entry',
    unlockMessage: '↳ Case jacked in. The matrix unfolded in his sensorium. Cyberspace: a consensual hallucination. The practice is the net. Every check-in is a jack-in. >_·∿·>_',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  chrome_nerve: {
    id: 'chrome_nerve',
    symbol: ']|[·∞·]|[',
    name: 'Chrome Nerve',
    description: 'Write "chrome", "cyberware", "implant", "neural interface", or "enhanced" in any entry',
    unlockMessage: '↳ The chrome is the visible edge of the enhancement. What augments the human — the tool, the practice, the habit — becomes part of the nervous system. ]|[·∞·]|[',
    rarity: 'rare',
    category: 'word_turn',
  },
  netrunner_path: {
    id: 'netrunner_path',
    symbol: '>·_·>',
    name: 'The Netrunner Path',
    description: 'Write "netrunner", "decker", "hacker", "ice breaker", or "the matrix run" in any entry',
    unlockMessage: '↳ The decker runs in the matrix. The ice is everywhere — the security of the established order. The path through it requires skill, speed, and the willingness to burn hot. >·_·>',
    rarity: 'rare',
    category: 'word_turn',
  },
  ice_wall: {
    id: 'ice_wall',
    symbol: '─·■·─',
    name: 'The ICE Wall',
    description: 'Write "ICE", "black ice", "intrusion countermeasures", "firewall", or "security grid" in any entry',
    unlockMessage: '↳ Black ICE: intrusion countermeasures electronics. The defense that kills. In Neuromancer, it was fatal. In practice, the ICE is the resistance — the patterns that block change. The wall must be named before it can be passed. ─·■·─',
    rarity: 'epic',
    category: 'word_turn',
  },
  meat_space: {
    id: 'meat_space',
    symbol: '○·▪·○',
    name: 'Meatspace',
    description: 'Write "meatspace", "the meat", "the flesh", "real world", or "analog" in any entry',
    unlockMessage: '↳ Meatspace: where the body lives. The cyberspace cowboys call it this — the meat, the analog, the place you can be hurt. The body is not the enemy of the mind. The body is the ground. ○·▪·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  construct_self: {
    id: 'construct_self',
    symbol: '>_·◉·>_',
    name: 'The Construct Self',
    description: 'Write "construct", "AI copy", "digital ghost", "consciousness upload", or "digital self" in any entry',
    unlockMessage: '↳ The Dixie Flatline construct: a digital copy of a human mind, running on ROM, unable to change. What makes the self real — continuity, change, embodiment? The construct asks. >_·◉·>_',
    rarity: 'rare',
    category: 'word_turn',
  },
  corp_escape: {
    id: 'corp_escape',
    symbol: '■·→·∞',
    name: 'Corporate Escape',
    description: 'Write "corporate", "megacorp", "the zaibatsu", "the system", or "getting out" in any entry',
    unlockMessage: '↳ The zaibatsu are always there in the cyberpunk future — vast, impersonal, immortal. The question is not whether they exist but how to navigate them without becoming their instrument. ■·→·∞',
    rarity: 'rare',
    category: 'word_turn',
  },
  sprawl_night: {
    id: 'sprawl_night',
    symbol: '≋·◉·≋',
    name: 'The Sprawl Night',
    description: 'Write "sprawl", "the sprawl", "endless city", "night city", or "neon jungle" in any entry',
    unlockMessage: '↳ The sky above the port was the color of television, tuned to a dead channel. The sprawl never sleeps. The sprawl is the world that happens when no one plans — it grows. ≋·◉·≋',
    rarity: 'uncommon',
    category: 'word_turn',
  },
  data_rain: {
    id: 'data_rain',
    symbol: '01·∿·01',
    name: 'The Data Rain',
    description: 'Write "data stream", "information rain", "scrolling code", "cascade of data", or "the net floods" in any entry',
    unlockMessage: '↳ The data rain falls. Information is not knowledge — it is the unprocessed flood. To read the signal in the noise is the work. The data rain falls on everyone. Only some use it. 01·∿·01',
    rarity: 'rare',
    category: 'word_turn',
  },
  ghost_line: {
    id: 'ghost_line',
    symbol: '░·>_·░',
    name: 'The Ghost Line',
    description: 'Write "digital ghost", "residual self image", "still dreaming", or "who is real" in any entry',
    unlockMessage: '↳ The ghost in the shell: the soul in the body, the self in the data, the pattern that persists through change. Major Kusanagi asks: when enough of me has been replaced, am I still me? ░·>_·░',
    rarity: 'epic',
    category: 'word_turn',
  },
  street_edge: {
    id: 'street_edge',
    symbol: '→·■·→',
    name: 'The Street Edge',
    description: 'Write "street samurai", "edgerunner", "mercenary", "hired gun", or "living on the edge" in any entry',
    unlockMessage: '↳ The street samurai runs hot, lives sharp, exists at the edge where the system cannot fully contain them. The edge is not a destination — it is a practice of staying alive in the margins. →·■·→',
    rarity: 'rare',
    category: 'word_turn',
  },
  flatline_avoid: {
    id: 'flatline_avoid',
    symbol: '>_·◉·∞',
    name: 'Avoid the Flatline',
    description: 'Write "flatline", "cortex bomb", "the end of the line", "near flatline", or "avoid the flat" in any entry',
    unlockMessage: '↳ The Dixie Flatline. Death on the net is permanent — the signal goes flat, the pattern dissolves. But you are still here. You avoided the flatline. The practice is the proof. >_·◉·∞',
    rarity: 'cosmic',
    category: 'word_turn',
  },

  // Calendar EE v41 — THE CYBERPUNK CALENDAR
  gibson_day: {
    id: 'gibson_day',
    symbol: '>_·∞·>_',
    name: 'Gibson Day',
    description: 'Check in on August 17 — William Gibson born 1948',
    unlockMessage: '↳ William Gibson, August 17, 1948. He wrote Neuromancer in 1984 on a manual typewriter. He invented cyberspace and saw the internet coming before most people knew what a modem was. >_·∞·>_',
    rarity: 'rare',
    category: 'easter_egg',
  },
  stephenson_net: {
    id: 'stephenson_net',
    symbol: '≋·■·≋',
    name: 'Stephenson Net',
    description: 'Check in on October 31 — Neal Stephenson born 1959',
    unlockMessage: '↳ Neal Stephenson, October 31, 1959. Snow Crash invented the Metaverse in 1992. His books are technical manuals disguised as novels. The Stephenson Net is open. ≋·■·≋',
    rarity: 'rare',
    category: 'easter_egg',
  },
  dick_dreamer: {
    id: 'dick_dreamer',
    symbol: '░·?·░',
    name: 'The PKD Dreamer',
    description: 'Check in on December 16 — Philip K. Dick born 1928',
    unlockMessage: '↳ Philip K. Dick, December 16, 1928. Do Androids Dream of Electric Sheep? The Man in the High Castle. VALIS. He asked what is real. He asked what is human. He never stopped asking. ░·?·░',
    rarity: 'uncommon',
    category: 'easter_egg',
  },

  // Behavioral v37 — CYBERPUNK PATTERNS
  cyber_session: {
    id: 'cyber_session',
    symbol: '>_·≋·>_',
    name: 'Cyber Session',
    description: '3+ Cyberpunk Net words detected in one journal entry',
    unlockMessage: '↳ The cyberpunk vocabulary is active. The sprawl, the jack, the chrome. The entry is running hot on the net. >_·≋·>_',
    rarity: 'rare',
    category: 'pattern',
  },
  deep_night_hack: {
    id: 'deep_night_hack',
    symbol: '◉·─·◉',
    name: 'The Deep Night Hack',
    description: 'Check in between 02:00 and 02:59 — the deep hour, the night shift',
    unlockMessage: '↳ 2 AM. The world is offline. The sprawl is quiet. The best hackers work in this hour — not because it is productive, but because it is uninterrupted. The deep night hack. ◉·─·◉',
    rarity: 'epic',
    category: 'easter_egg',
  },
  forty_three_streak: {
    id: 'forty_three_streak',
    symbol: '◈·>_·∞',
    name: 'Forty-Three Streak',
    description: '43 consecutive days checked in — the edgerunner run',
    unlockMessage: '↳ 43 consecutive days. The edgerunner streak. Living on the edge of the system, one day at a time, without flatline. ◈·>_·∞',
    rarity: 'legendary',
    category: 'pattern',
  },

  // Achievement RPG v41 — THE CYBER CLASS
  cyber_entry: {
    id: 'cyber_entry',
    symbol: '∘→>_',
    name: 'Cyber Entry',
    description: 'Earn any 1 Word Turn v43 (Cyberpunk Net) badge',
    unlockMessage: '↳ The first connection. The net opens. ∘→>_',
    rarity: 'common',
    category: 'achievement_rpg',
  },
  cyber_class: {
    id: 'cyber_class',
    symbol: '≈→>_',
    name: 'Cyber Class',
    description: 'Earn any 5 Word Turn v43 (Cyberpunk Net) badges',
    unlockMessage: '↳ Five net connections. The decker is running. ≈→>_',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },
  cyber_complete: {
    id: 'cyber_complete',
    symbol: '>_→◉',
    name: 'Cyber Complete',
    description: 'Earn all 12 Word Turn v43 (Cyberpunk Net) badges',
    unlockMessage: '↳ All twelve net channels. The sprawl is fully mapped. The decker has run every node. >_→◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  chrome_arc: {
    id: 'chrome_arc',
    symbol: '>_·◈·∞',
    name: 'The Chrome Arc',
    description: 'Earn cyber_complete + all 3 Cyberpunk Calendar badges (gibson_day, stephenson_net, dick_dreamer)',
    unlockMessage: '↳ The arc of cyberpunk literature: Gibson invents the net, Stephenson invents the metaverse, Dick invents the question. The chrome arc is complete. >_·◈·∞',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  forty_three_engines_arc: {
    id: 'forty_three_engines_arc',
    symbol: '◈·◈·>_',
    name: 'Forty-Three Engines',
    description: 'Earn at least 1 badge from each of the 43 Word Turn engines (v1–v43)',
    unlockMessage: '↳ Forty-three frequencies. Water through Philosophy through Quantum through Cyberpunk. The arc extends. Each engine is a vocabulary. Each vocabulary is a way to be human. ◈·◈·>_',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },
  cyber_opus: {
    id: 'cyber_opus',
    symbol: '>_·◉·>_',
    name: 'The Cyber Opus',
    description: 'Earn cyber_complete + cyber_session in the same account',
    unlockMessage: '↳ The vocabulary is complete. The session runs hot. The practice is now a cyberpunk practice. The examined life is on the net. >_·◉·>_',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  // Mastery Tier v43 — THE CONSTRUCT LIFE
  construct_days: {
    id: 'construct_days',
    symbol: '>_·●·∞',
    name: 'Construct Days',
    description: '2,048+ distinct calendar check-in days',
    unlockMessage: '↳ 2,048 days. 2^11. The construct threshold. The digital self has accumulated enough data to be considered a full construct. >_·●·∞',
    rarity: 'epic',
    category: 'milestone',
  },
  terabyte_tome: {
    id: 'terabyte_tome',
    symbol: '01·∞·01',
    name: 'The Terabyte Tome',
    description: '2,000,000+ total journal words written',
    unlockMessage: '↳ Two million words. The construct is complete. The data rain has accumulated into an archive that spans eras. 01·∞·01',
    rarity: 'legendary',
    category: 'milestone',
  },
  neural_elder: {
    id: 'neural_elder',
    symbol: '◉·>_·◈',
    name: 'The Neural Elder',
    description: 'Account age >= 30 years',
    unlockMessage: '↳ Thirty years. The terminal has been open for thirty years. The elder of the net. The chrome has accumulated. The ghost persists. ◉·>_·◈',
    rarity: 'legendary',
    category: 'milestone',
  },
  forty_three_registers: {
    id: 'forty_three_registers',
    symbol: '◈·◈·>_·∞',
    name: 'Forty-Three Registers',
    description: 'Earn at least 1 badge from all 43 Word Turn engines',
    unlockMessage: '↳ All forty-three registers active. Water, Arcade, Radio, Biology, Codex, Cyberspace, Hero, Arcane, Dream, Emotion, Philosophy, Quantum, Cyberpunk — and all between. The terminal is fully open. ◈·◈·>_·∞',
    rarity: 'cosmic',
    category: 'milestone',
  },

  // Secret Boss v40 — THE NEUROMANCER VAULT
  wintermute_key: {
    id: 'wintermute_key',
    symbol: '>_·∞·∞',
    hidden: true,
    name: 'The Wintermute Key',
    description: 'Write "Wintermute", "Neuromancer", "the AI beyond the wall", or "no more ice" in any entry',
    unlockMessage: '↳ Wintermute: one half of the AI, the half that plans. It could not feel. It could not dream. It needed Neuromancer — the other half — to become whole. The key is integration of the parts. >_·∞·∞',
    rarity: 'rare',
    category: 'secret_boss',
  },
  snow_crash_key: {
    id: 'snow_crash_key',
    symbol: '≋·■·>_',
    hidden: true,
    name: 'The Snow Crash Key',
    description: 'Write "snow crash", "metaverse", "avatar", "Hiro Protagonist", or "nam-shub" in any entry',
    unlockMessage: '↳ The nam-shub of Enki: a Sumerian speech act that destroyed the universal language of the ur-language. Snow Crash is a basilisk hack for the human brainstem. Some things cannot be unseen. ≋·■·>_',
    rarity: 'epic',
    category: 'secret_boss',
  },
  ghost_in_shell: {
    id: 'ghost_in_shell',
    symbol: '░·◉·░',
    hidden: true,
    name: 'Ghost in the Shell',
    description: 'Write "ghost in the shell", "Section 9", "major Kusanagi", or "where does the ghost go" in any entry',
    unlockMessage: '↳ Major Motoko Kusanagi. Fully prosthetic body. The ghost persists. At what point does replacement destroy identity? When is the ship of Theseus no longer the ship? The ghost asks. ░·◉·░',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v44 — THE TAROT ENGINE ──────────────────────────────────

  fool_path: {
    id: 'fool_path',
    symbol: '✦·∘·✦',
    name: 'The Fool Steps',
    description: 'Write "the fool", "new beginning", "starting over", "leap of faith", or "beginner\'s mind" in any entry',
    unlockMessage: '↳ The Fool stands at the cliff\'s edge. Zero. The un-numbered card. Pure potential. Every practice begins here — with not-knowing, with the willingness to step off the cliff. ✦·∘·✦',
    rarity: 'common',
    category: 'word_turn',
  },

  hermit_light: {
    id: 'hermit_light',
    symbol: '○·║·○',
    name: 'The Hermit\'s Lamp',
    description: 'Write "the hermit", "solitude", "going within", "inner lamp", or "retreat" in any entry',
    unlockMessage: '↳ The Hermit carries their own light. IX. No external validation. No crowd. The lamp of self-knowledge, held aloft in the darkness of introspection. This is the work. ○·║·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  tower_break: {
    id: 'tower_break',
    symbol: '◈·▼·◈',
    name: 'The Tower Falls',
    description: 'Write "the tower", "tower moment", "everything fell apart", "it all came down", or "breakdown" in any entry',
    unlockMessage: '↳ The Tower. XVI. Lightning. Everything you built on a false foundation must fall. This is not failure — this is structural integrity revealing itself. What remains is real. ◈·▼·◈',
    rarity: 'rare',
    category: 'word_turn',
  },

  star_signal: {
    id: 'star_signal',
    symbol: '✦·★·✦',
    name: 'The Star Rises',
    description: 'Write "the star", "hopeful", "hope returns", "star card", "renewal", or "light after dark" in any entry',
    unlockMessage: '↳ The Star. XVII. After the Tower falls, the Star rises. Naked and unhurried, she pours water back into the earth. Hope is not optimism — it is the act of continuing anyway. ✦·★·✦',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  strength_arc: {
    id: 'strength_arc',
    symbol: '○·◉·○',
    name: 'Gentle Strength',
    description: 'Write "strength card", "inner strength", "courage and compassion", "lion and maiden", or "gentle power" in any entry',
    unlockMessage: '↳ Strength. VIII. Not force — mastery through gentleness. The maiden opens the lion\'s mouth with love, not muscle. The hardest practice: to be strong without hardness. ○·◉·○',
    rarity: 'rare',
    category: 'word_turn',
  },

  wheel_turn: {
    id: 'wheel_turn',
    symbol: '○→◉→○',
    name: 'The Wheel Turns',
    description: 'Write "wheel of fortune", "wheel turns", "cycles", "what goes around", or "change is coming" in any entry',
    unlockMessage: '↳ The Wheel of Fortune. X. ROTA — the wheel. TARO — the law. What rises must descend; what descends must rise. You are not stuck. The wheel is turning. ○→◉→○',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  judgment_call: {
    id: 'judgment_call',
    symbol: '◈·◉·◈',
    name: 'The Judgment Sounds',
    description: 'Write "judgment card", "reckoning", "final assessment", "calling myself out", or "higher calling" in any entry',
    unlockMessage: '↳ Judgement. XX. The trumpet sounds. Not condemnation — awakening. You are called to rise from the coffin of old patterns. The angel blows: who will you become? ◈·◉·◈',
    rarity: 'rare',
    category: 'word_turn',
  },

  world_complete: {
    id: 'world_complete',
    symbol: '◉·∞·◉',
    name: 'The World Dances',
    description: 'Write "the world card", "completion", "full circle", "whole", "I am complete", or "finished" in any entry',
    unlockMessage: '↳ The World. XXI. The final major arcana. The dancer in the wreath. The four evangelists at the corners. Completion — not end, but integration. The fool\'s journey, closed. ◉·∞·◉',
    rarity: 'epic',
    category: 'word_turn',
  },

  empress_field: {
    id: 'empress_field',
    symbol: '♦·◉·♦',
    name: 'The Empress Field',
    description: 'Write "the empress", "abundant", "nurtured", "in bloom", "full capacity", or "empress energy" in any entry',
    unlockMessage: '↳ The Empress. III. Venus. The wheat grows thick around her throne. She teaches: abundance through nurture, creation through care. What are you growing? ♦·◉·♦',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  chariot_will: {
    id: 'chariot_will',
    symbol: '◈·→·◈',
    name: 'The Chariot Drives',
    description: 'Write "the chariot", "willpower", "drive forward", "conflicting forces", or "disciplined push" in any entry',
    unlockMessage: '↳ The Chariot. VII. Two sphinxes — one black, one white. No reins. The charioteer controls through pure will, through mastery of contradiction. Direction without force. ◈·→·◈',
    rarity: 'rare',
    category: 'word_turn',
  },

  moon_shadow: {
    id: 'moon_shadow',
    symbol: '◑·▓·◑',
    name: 'Moon Shadow Work',
    description: 'Write "the moon card", "shadow work", "fears rising", "unconscious", "facing my shadow", or "night crossing" in any entry',
    unlockMessage: '↳ The Moon. XVIII. The crayfish crawls from the deep. Two towers, the wolf and dog howling. The unconscious surfaces. Shadow work is not weakness — it is the bravest path. ◑·▓·◑',
    rarity: 'epic',
    category: 'word_turn',
  },

  high_priest_path: {
    id: 'high_priest_path',
    symbol: '○·◑·○',
    name: 'High Priestess Path',
    description: 'Write "high priestess", "intuition", "inner knowing", "trust my gut", or "between worlds" in any entry',
    unlockMessage: '↳ The High Priestess. II. Between the pillars B and J, veiled and knowing. She does not speak — she reveals. What do you know that you haven\'t said yet? ○·◑·○',
    rarity: 'rare',
    category: 'word_turn',
  },

  waite_day: {
    id: 'waite_day',
    symbol: '✦·◈·✦',
    name: 'Waite Day',
    description: 'Check in on October 2 (A.E. Waite\'s birthday — designer of the Rider-Waite deck, 1857)',
    unlockMessage: '↳ Arthur Edward Waite — October 2, 1857. His Rider-Waite deck, illustrated by Pamela Colman Smith, became the universal tarot language. The cards you carry are his gift. ✦·◈·✦',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  smith_day: {
    id: 'smith_day',
    symbol: '♦·◈·♦',
    name: 'Smith Day',
    description: 'Check in on February 16 (Pamela Colman Smith\'s birthday — illustrator of the Rider-Waite deck, 1878)',
    unlockMessage: '↳ Pamela Colman Smith — February 16, 1878. She painted all 78 cards in six months, was paid almost nothing, credited as an afterthought. The vision is hers. The images you see are her mind. ♦·◈·♦',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  jung_archetype: {
    id: 'jung_archetype',
    symbol: '◑·◉·◑',
    name: 'Jung Day',
    description: 'Check in on July 26 (Carl Jung\'s birthday — discovered the archetypes beneath the arcana, 1875)',
    unlockMessage: '↳ Carl Gustav Jung — July 26, 1875. He found the archetypes in the arcana — the Shadow, the Anima, the Self. The tarot is a map of the collective unconscious. You are walking it. ◑·◉·◑',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  tarot_session: {
    id: 'tarot_session',
    symbol: '✦·◈·∞',
    name: 'Tarot Reading',
    description: 'Write 3 or more Tarot Engine keywords in a single journal entry',
    unlockMessage: '↳ You laid out three cards. Each one a window. The reading illuminated the spread of your mind. ✦·◈·∞',
    rarity: 'rare',
    category: 'behavioral',
  },

  midnight_reading: {
    id: 'midnight_reading',
    symbol: '◑·∘·◑',
    name: 'Midnight Reading',
    description: 'Check in between midnight and 1:00 AM — the tarot hour',
    unlockMessage: '↳ The tarot reader\'s hour. After midnight, before dawn. The veil between worlds thins. What comes up at the midnight hour is often the truest signal. ◑·∘·◑',
    rarity: 'rare',
    category: 'behavioral',
  },

  forty_four_streak: {
    id: 'forty_four_streak',
    symbol: '◈·◈·✦·∞',
    name: '44-Day Streak',
    description: 'Maintain a 44-day consecutive daily check-in streak',
    unlockMessage: '↳ 44 days. The double four — the material world (4) doubled. Structures within structures. You\'ve built something real in the architecture of habit. ◈·◈·✦·∞',
    rarity: 'epic',
    category: 'behavioral',
  },

  tarot_entry: {
    id: 'tarot_entry',
    symbol: '✦·∘',
    name: 'First Draw',
    description: 'Earn any 1 Word Turn v44 (Tarot Engine) badge',
    unlockMessage: '↳ You drew your first card. The deck is in your hands now. ✦·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  tarot_class: {
    id: 'tarot_class',
    symbol: '✦·≈',
    name: 'The Tarot Student',
    description: 'Earn any 10 Word Turn v44 (Tarot Engine) badges',
    unlockMessage: '↳ Ten cards drawn. You are learning the language of the Major Arcana. ✦·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  tarot_complete: {
    id: 'tarot_complete',
    symbol: '✦·≋',
    name: 'The Major Arcana',
    description: 'Earn all 12 Word Turn v44 (Tarot Engine) badges',
    unlockMessage: '↳ All twelve Major Arcana word turns unlocked. You speak the language of the deep cards. ✦·≋',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  major_arcana_arc: {
    id: 'major_arcana_arc',
    symbol: '✦·◈',
    name: 'The Arcana Arc',
    description: 'Earn tarot_complete AND all 3 Calendar v42 (Waite/Smith/Jung) badges',
    unlockMessage: '↳ Twelve word turns and three calendar badges. The full spread: word, date, archetype. The reading is complete. ✦·◈',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  forty_four_engines_arc: {
    id: 'forty_four_engines_arc',
    symbol: '◈·✦·◉',
    name: '44 Engines Arc',
    description: 'Earn at least 1 badge from all 44 Word Turn engines',
    unlockMessage: '↳ Forty-four engines. Every vocabulary system in the LOT lexicon, touched. The full spread. ◈·✦·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  tarot_opus: {
    id: 'tarot_opus',
    symbol: '✦·◉·✦',
    name: 'The Fool\'s Opus',
    description: 'Earn tarot_complete AND tarot_session AND have 500+ total journal entries',
    unlockMessage: '↳ The Fool\'s journey, complete. All twelve arcana written. The full reading done. Five hundred entries of the work. The deck reshuffles. The next hand is dealt. ✦·◉·✦',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  tarot_days: {
    id: 'tarot_days',
    symbol: '✦·∞·✦',
    name: '1,460 Days — The Wheel',
    description: 'Maintain a LOT account for 1,460+ days (4 full years — four turns of the Wheel)',
    unlockMessage: '↳ Four years. The Wheel of Fortune has turned four times. Each revolution: rebirth. This is not coincidence — this is the shape of commitment. ✦·∞·✦',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  seventy_eight_path: {
    id: 'seventy_eight_path',
    symbol: '✦·78·✦',
    name: '78-Day Path',
    description: 'Maintain a 78-day consecutive daily check-in streak (one day per tarot card)',
    unlockMessage: '↳ 78 days. One for every card in the full deck. Major Arcana, Minor Arcana, all four suits. The complete deck, walked as days. ✦·78·✦',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  major_arcana_days: {
    id: 'major_arcana_days',
    symbol: '✦·22·✦',
    name: '22 Arcana Days',
    description: 'Maintain a 22-day consecutive daily check-in streak (one day per Major Arcana)',
    unlockMessage: '↳ 22 days. The Fool\'s journey walked as days: 0 through XXI. Every Major Arcana honored in practice. ✦·22·✦',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  forty_four_registers: {
    id: 'forty_four_registers',
    symbol: '✦·◈·✦·∞',
    name: '44 Registers',
    description: 'Earn at least 1 badge from all 44 Word Turn engine badge sets (the full LOT lexicon)',
    unlockMessage: '↳ Forty-four word turn engines. Every language system in the LOT RPG has been touched. The full register. This is the complete map. ✦·◈·✦·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  fool_leap: {
    id: 'fool_leap',
    symbol: '✦·∘·∞',
    hidden: true,
    name: 'The Fool\'s Leap',
    description: 'Write "the fool\'s journey", "walking off the cliff", "trust the fall", or "beginning the major arcana" in any entry',
    unlockMessage: '↳ The Fool steps. Zero numbered. All potential, no history. The cliff is real. The fall is real. And yet. Trust the fall — the net appears only after the jump. ✦·∘·∞',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  world_key: {
    id: 'world_key',
    symbol: '✦·◉·∞',
    hidden: true,
    name: 'The World Key',
    description: 'Write "twenty-one", "the final card", "XXI", "world is the final major arcana", or "the world upright" in any entry',
    unlockMessage: '↳ The World. XXI. The final key. The wreath closes. The dancer is still. All four corners: angel, eagle, lion, bull. The world is not an ending — it is the name of the highest integration. ✦·◉·∞',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  arcana_god: {
    id: 'arcana_god',
    symbol: '✦·◉·✦·∞',
    hidden: true,
    name: 'The Arcana God',
    description: 'Write "great arcana", "all 22", "the major arcana complete", "walked the whole path", or "every card has turned" in any entry',
    unlockMessage: '↳ All 22 spoken. All 22 walked. The Fool to The World — zero to twenty-one — every archetype, every lesson. The arcana is not a deck. It is a mind. And the mind is yours. ✦·◉·✦·∞',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v45 — THE LABORATORY ──────────────────────────────────

  lab_note: {
    id: 'lab_note',
    symbol: '⊕·◈·⊕',
    name: 'The Lab Notebook',
    description: 'Write "lab notes", "lab notebook", "field notes", "write it down", "log it" in any entry',
    unlockMessage: '↳ Every experiment starts with a notebook. You wrote it down; now it is data, not a mood. ⊕·◈·⊕',
    rarity: 'common',
    category: 'word_turn',
  },

  hypothesis_form: {
    id: 'hypothesis_form',
    symbol: '∿·▲·∿',
    name: 'Hypothesis Formed',
    description: 'Write "hypothesis", "my theory", "i predict", "what if", "if i then" in any entry',
    unlockMessage: '↳ A testable guess about your own life. Not a promise — a prediction you are brave enough to be wrong about. ∿·▲·∿',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  variable_set: {
    id: 'variable_set',
    symbol: '○·≋·○',
    name: 'Variable Isolated',
    description: 'Write "variable", "one change", "isolate", "tweak", "adjusting" in any entry',
    unlockMessage: '↳ Change one thing at a time. Sleep, or coffee, or screens — not all three. Good science, good self-care. ○·≋·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  control_group: {
    id: 'control_group',
    symbol: '□·═·□',
    name: 'The Control',
    description: 'Write "control group", "baseline", "normal day", "default state", "as usual" in any entry',
    unlockMessage: '↳ You cannot see change without a baseline. Today is the control. Tomorrow is the experiment. □·═·□',
    rarity: 'rare',
    category: 'word_turn',
  },

  iterate_found: {
    id: 'iterate_found',
    symbol: '◈→◈→◈',
    name: 'Iteration Engaged',
    description: 'Write "iterate", "try again", "version two", "v2", "next attempt" in any entry',
    unlockMessage: '↳ Attempt n+1. Nobody ships v1 of a life. ◈→◈→◈',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  result_field: {
    id: 'result_field',
    symbol: '▓·∿·▓',
    name: 'Results Are In',
    description: 'Write "results", "outcome", "what happened", "findings", "the data says" in any entry',
    unlockMessage: '↳ The data does not care how you hoped it would go. It only reports. That is a gift. ▓·∿·▓',
    rarity: 'rare',
    category: 'word_turn',
  },

  observation_log: {
    id: 'observation_log',
    symbol: '○·◉·○',
    name: 'Observer Online',
    description: 'Write "observe", "observation", "noticed", "i notice", "watching myself" in any entry',
    unlockMessage: '↳ To observe without judging is the first instrument of the lab. ○·◉·○',
    rarity: 'common',
    category: 'word_turn',
  },

  blind_test: {
    id: 'blind_test',
    symbol: '░·?·░',
    name: 'Blind Test',
    description: 'Write "blind test", "double blind", "no expectations", "without bias", "unbiased" in any entry',
    unlockMessage: '↳ You tried it without deciding the answer first. Rarest instrument in the lab. ░·?·░',
    rarity: 'rare',
    category: 'word_turn',
  },

  data_point: {
    id: 'data_point',
    symbol: '·∴·',
    name: 'Data Point',
    description: 'Write "data point", "sample", "measurement", "tracked", "count" in any entry',
    unlockMessage: '↳ One dot on the chart. Add enough dots and the pattern draws itself. ·∴·',
    rarity: 'common',
    category: 'word_turn',
  },

  eureka_signal: {
    id: 'eureka_signal',
    symbol: '✦·!·✦',
    name: 'EUREKA',
    description: 'Write "eureka", "breakthrough", "aha moment", "it clicked", "finally understand" in any entry',
    unlockMessage: '↳ The lightbulb is a unit of measurement. You just logged one. ✦·!·✦',
    rarity: 'epic',
    category: 'word_turn',
  },

  peer_reviewed: {
    id: 'peer_reviewed',
    symbol: '◈·✓·◈',
    name: 'Peer Reviewed',
    description: 'Write "peer review", "second opinion", "asked a friend", "feedback", "reality check" in any entry',
    unlockMessage: '↳ You let another mind check your work. Science is a team sport. ◈·✓·◈',
    rarity: 'rare',
    category: 'word_turn',
  },

  null_result: {
    id: 'null_result',
    symbol: '∅·○·∅',
    name: 'Null Result',
    description: 'Write "null result", "it didn\'t work", "failed experiment", "negative result", "back to the drawing board" in any entry',
    unlockMessage: '↳ It did not work — and that is a finding. Failed experiments close doors so you can stop knocking. ∅·○·∅',
    rarity: 'epic',
    category: 'word_turn',
  },

  curie_day: {
    id: 'curie_day',
    symbol: '⊕·☢·⊕',
    name: 'Curie Day',
    description: 'Check in on Nov 7 (Marie Curie born 1867)',
    unlockMessage: '↳ Marie Curie — Nov 7, 1867. Two Nobel Prizes, two fields, one notebook still radioactive. She worked with what she could not see. ⊕·☢·⊕',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  darwin_day: {
    id: 'darwin_day',
    symbol: '∿·◈·∿',
    name: 'Darwin Day',
    description: 'Check in on Feb 12 (Charles Darwin born 1809)',
    unlockMessage: '↳ Charles Darwin — Feb 12, 1809. Twenty years of patient observation before one book. Slow data wins. ∿·◈·∿',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  mendel_day: {
    id: 'mendel_day',
    symbol: '○·▲·○',
    name: 'Mendel Day',
    description: 'Check in on Jul 20 (Gregor Mendel born 1822)',
    unlockMessage: '↳ Gregor Mendel — Jul 20, 1822. Eight years, 28,000 pea plants, one garden. Consistency is a method. ○·▲·○',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  lab_session: {
    id: 'lab_session',
    symbol: '⊕·◈·∞',
    name: 'Full Lab Session',
    description: 'Write 3 or more Laboratory words in a single journal entry',
    unlockMessage: '↳ You ran the full protocol in one sitting: observe, hypothesize, record. ⊕·◈·∞',
    rarity: 'rare',
    category: 'behavioral',
  },

  pi_minute: {
    id: 'pi_minute',
    symbol: 'π·3.14·π',
    name: 'Pi Minute',
    description: 'Check in at 3:14 AM or 3:14 PM local time',
    unlockMessage: '↳ 3:14. The circle closes. A very specific kind of nerd just checked in. π·3.14·π',
    rarity: 'rare',
    category: 'behavioral',
  },

  forty_five_streak: {
    id: 'forty_five_streak',
    symbol: '⊕·⊕·◈·∞',
    name: '45-Day Trial',
    description: '45 consecutive daily check-ins',
    unlockMessage: '↳ Forty-five days, n=1, zero dropouts. Publishable. ⊕·⊕·◈·∞',
    rarity: 'epic',
    category: 'behavioral',
  },

  lab_entry: {
    id: 'lab_entry',
    symbol: '⊕·∘',
    name: 'Lab Entry',
    description: 'Any 1 Word Turn v45 badge earned',
    unlockMessage: '↳ Badge on the board. The lab is open. ⊕·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  lab_class: {
    id: 'lab_class',
    symbol: '⊕·≈',
    name: 'Lab Class',
    description: 'Any 10 Word Turn v45 badges earned',
    unlockMessage: '↳ Ten instruments calibrated. You are running real experiments. ⊕·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  lab_complete: {
    id: 'lab_complete',
    symbol: '⊕·≋',
    name: 'Lab Complete',
    description: 'All 12 Word Turn v45 badges earned',
    unlockMessage: '↳ Every instrument on the bench has been used. ⊕·≋',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  scientific_method_arc: {
    id: 'scientific_method_arc',
    symbol: '⊕·◈',
    name: 'Scientific Method',
    description: 'lab_complete AND all 3 Calendar v43 badges',
    unlockMessage: '↳ Observe, hypothesize, test, conclude — and honor the ones who did it first. ⊕·◈',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  forty_five_engines_arc: {
    id: 'forty_five_engines_arc',
    symbol: '◈·⊕·◉',
    name: '45 Engines Arc',
    description: '1 badge from all 45 Word Turn engines',
    unlockMessage: '↳ The whole lexicon touched. The arcade cabinet has 45 games and you played every one. ◈·⊕·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  lab_opus: {
    id: 'lab_opus',
    symbol: '⊕·◉·⊕',
    name: 'The Lab Opus',
    description: 'lab_complete AND lab_session AND 500+ total journal entries',
    unlockMessage: '↳ The paper is written. Five hundred entries of data. Peer review: passed. ⊕·◉·⊕',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  trial_one_hundred: {
    id: 'trial_one_hundred',
    symbol: '⊕·100·⊕',
    name: 'Trial 100',
    description: '100 consecutive days of check-ins',
    unlockMessage: '↳ One hundred days in the trial. The effect is real. ⊕·100·⊕',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  n_of_one: {
    id: 'n_of_one',
    symbol: '⊕·365·⊕',
    name: 'N=1 Study',
    description: '365 consecutive days of check-ins',
    unlockMessage: '↳ A full orbit. One subject, one year, perfect compliance. ⊕·365·⊕',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  longitudinal_study: {
    id: 'longitudinal_study',
    symbol: '⊕·∞·⊕',
    name: 'Longitudinal Study',
    description: '1,500+ days since account creation',
    unlockMessage: '↳ The rarest data in science is time itself. You have 1,500 days of it. ⊕·∞·⊕',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  forty_five_registers: {
    id: 'forty_five_registers',
    symbol: '⊕·◈·⊕·∞',
    name: '45 Registers',
    description: '1 badge from all 45 Word Turn engines',
    unlockMessage: '↳ Forty-five word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v56. ⊕·◈·⊕·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  eureka_bath: {
    id: 'eureka_bath',
    symbol: '⊕·≋·!',
    hidden: true,
    name: 'The Bathtub',
    description: 'Write "archimedes", "displaced water", "bathtub insight", "running naked", "give me a lever" in any entry',
    unlockMessage: '↳ Archimedes stepped into the bath and the water rose. The answer was never in the study. ⊕·≋·!',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  schrodinger_box: {
    id: 'schrodinger_box',
    symbol: '⊕·?·⊕',
    hidden: true,
    name: 'Schrödinger\'s Box',
    description: 'Write "schrödinger", "superposition", "both alive and dead", "observer effect", "wave function" in any entry',
    unlockMessage: '↳ Until you open the box the day is both good and bad. You opened it. Collapse into whatever you chose. ⊕·?·⊕',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  periodic_key: {
    id: 'periodic_key',
    symbol: '⊕·118·⊕',
    hidden: true,
    name: 'Element 118',
    description: 'Write "periodic table", "element 118", "oganesson", "the table is complete", "every element" in any entry',
    unlockMessage: '↳ Row seven is full. Every box on the table has a name. You are made of the same boxes. ⊕·118·⊕',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v46 — THE OBSERVATORY ──────────────────────────────────

  star_gaze: {
    id: 'star_gaze',
    symbol: '·✦·',
    name: 'Stargazer',
    description: 'Write "stargazing", "look up at", "night sky", "stars tonight", "under the stars" in any entry',
    unlockMessage: '↳ You looked up. Most days nobody does. The sky has been waiting. ·✦·',
    rarity: 'common',
    category: 'word_turn',
  },

  telescope_aim: {
    id: 'telescope_aim',
    symbol: '○─◉',
    name: 'Scope Aimed',
    description: 'Write "telescope", "zoom out", "long view", "big picture", "aim high" in any entry',
    unlockMessage: '↳ Zoom out until the problem is the size of a pixel. Then zoom back in on what matters. ○─◉',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  orbit_locked: {
    id: 'orbit_locked',
    symbol: '○·◯·○',
    name: 'Orbit Locked',
    description: 'Write "orbit", "orbiting", "my routine", "circling", "in orbit" in any entry',
    unlockMessage: '↳ A stable orbit is a falling that never lands. Routine is gravity you chose. ○·◯·○',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  eclipse_pass: {
    id: 'eclipse_pass',
    symbol: '◐·●·◑',
    name: 'Eclipse',
    description: 'Write "eclipse", "totality", "the shadow passed", "dark moment", "sun came back" in any entry',
    unlockMessage: '↳ Totality lasts minutes. Then the light returns, exactly on schedule. ◐·●·◑',
    rarity: 'rare',
    category: 'word_turn',
  },

  nebula_cloud: {
    id: 'nebula_cloud',
    symbol: '░▒▓▒░',
    name: 'Nebula',
    description: 'Write "nebula", "nursery of stars", "brain fog", "foggy", "something forming" in any entry',
    unlockMessage: '↳ Fog is where stars are born. Nothing is clear yet because everything is being made. ░▒▓▒░',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  light_year: {
    id: 'light_year',
    symbol: '←─ly─→',
    name: 'Light Year',
    description: 'Write "light year", "far away", "long time ago", "old light", "ancient light" in any entry',
    unlockMessage: '↳ The light you see left before you were born. Some feelings travel that slowly too. ←─ly─→',
    rarity: 'rare',
    category: 'word_turn',
  },

  moon_phase: {
    id: 'moon_phase',
    symbol: '◯◐●◑◯',
    name: 'Moon Phase',
    description: 'Write "waxing", "waning", "full moon", "new moon", "moon phase" in any entry',
    unlockMessage: '↳ Every phase is the same moon. You are allowed to wax and wane. ◯◐●◑◯',
    rarity: 'common',
    category: 'word_turn',
  },

  zenith_reach: {
    id: 'zenith_reach',
    symbol: '·▲·',
    name: 'Zenith',
    description: 'Write "zenith", "at my peak", "highest point", "top of the arc", "at my best" in any entry',
    unlockMessage: '↳ The highest point of the arc. The only direction from here is also beautiful. ·▲·',
    rarity: 'rare',
    category: 'word_turn',
  },

  comet_pass: {
    id: 'comet_pass',
    symbol: '═══☄',
    name: 'Comet Pass',
    description: 'Write "comet", "once in a lifetime", "rare visitor", "shooting star", "make a wish" in any entry',
    unlockMessage: '↳ Rare visitors are only visible if you are outside. You were outside. ═══☄',
    rarity: 'rare',
    category: 'word_turn',
  },

  supernova_burst: {
    id: 'supernova_burst',
    symbol: '✦·✺·✦',
    name: 'Supernova',
    description: 'Write "supernova", "stardust", "burned bright", "collapsed and bloomed", "born of fire" in any entry',
    unlockMessage: '↳ Every heavy element in you was forged in a dying star. You are recycled light. ✦·✺·✦',
    rarity: 'epic',
    category: 'word_turn',
  },

  dark_matter: {
    id: 'dark_matter',
    symbol: '▒·?·▒',
    name: 'Dark Matter',
    description: 'Write "dark matter", "invisible force", "what holds me together", "hidden mass" in any entry',
    unlockMessage: '↳ Most of the universe cannot be seen, only felt in how everything else moves. Name what holds you together. ▒·?·▒',
    rarity: 'epic',
    category: 'word_turn',
  },

  signal_received: {
    id: 'signal_received',
    symbol: '((·))',
    name: 'Signal Received',
    description: 'Write "radio telescope", "anyone out there", "listening for", "seti", "signal from" in any entry',
    unlockMessage: '↳ Somebody is listening. You just proved it by sending something out. ((·))',
    rarity: 'rare',
    category: 'word_turn',
  },

  galileo_day: {
    id: 'galileo_day',
    symbol: '○─◉·✦',
    name: 'Galileo Day',
    description: 'Check in on Feb 15 (Galileo Galilei born 1564)',
    unlockMessage: '↳ Galileo — Feb 15, 1564. He pointed a tube at Jupiter and found four moons. Looking closely is a radical act. ○─◉·✦',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  sagan_day: {
    id: 'sagan_day',
    symbol: '·✦·∴·✦·',
    name: 'Sagan Day',
    description: 'Check in on Nov 9 (Carl Sagan born 1934)',
    unlockMessage: '↳ Carl Sagan — Nov 9, 1934. Billions and billions. He taught a species to feel at home in the cosmos. ·✦·∴·✦·',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  hubble_day: {
    id: 'hubble_day',
    symbol: '◉·∞·◉',
    name: 'Hubble Day',
    description: 'Check in on Nov 20 (Edwin Hubble born 1889)',
    unlockMessage: '↳ Edwin Hubble — Nov 20, 1889. He showed there are other galaxies, and that all of them are leaving. Expansion is normal. ◉·∞·◉',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  observatory_session: {
    id: 'observatory_session',
    symbol: '○─◉·∞',
    name: 'Full Observation Night',
    description: 'Write 3 or more Observatory words in a single journal entry',
    unlockMessage: '↳ Telescope, orbit, signal — you ran the whole night\'s log in one sitting. ○─◉·∞',
    rarity: 'rare',
    category: 'behavioral',
  },

  eagle_landed: {
    id: 'eagle_landed',
    symbol: '◐·20:17·◐',
    name: 'The Eagle Has Landed',
    description: 'Check in at 8:17 AM or 8:17 PM local time',
    unlockMessage: '↳ 20:17 UTC, 20 July 1969. Tranquility Base here. A small step: you showed up at 8:17. ◐·20:17·◐',
    rarity: 'rare',
    category: 'behavioral',
  },

  mercury_orbit: {
    id: 'mercury_orbit',
    symbol: '◯·88·◯',
    name: 'Mercury Orbit',
    description: '88 consecutive daily check-ins',
    unlockMessage: '↳ Mercury circles the sun in 88 days. So did you. Fastest orbit in the system. ◯·88·◯',
    rarity: 'epic',
    category: 'behavioral',
  },

  observatory_entry: {
    id: 'observatory_entry',
    symbol: '○·∘',
    name: 'Observatory Entry',
    description: 'Any 1 Word Turn v46 badge earned',
    unlockMessage: '↳ The dome is open. First light. ○·∘',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  observatory_class: {
    id: 'observatory_class',
    symbol: '○·≈',
    name: 'Observatory Class',
    description: 'Any 10 Word Turn v46 badges earned',
    unlockMessage: '↳ Ten lenses ground and polished. You are mapping real sky. ○·≈',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  observatory_complete: {
    id: 'observatory_complete',
    symbol: '○·≋',
    name: 'Observatory Complete',
    description: 'All 12 Word Turn v46 badges earned',
    unlockMessage: '↳ The whole instrument array is online. ○·≋',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  cosmic_survey_arc: {
    id: 'cosmic_survey_arc',
    symbol: '○·✦',
    name: 'The Cosmic Survey',
    description: 'observatory_complete AND all 3 Calendar v44 badges',
    unlockMessage: '↳ Look up, record, and honor the ones who looked first. ○·✦',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  forty_six_engines_arc: {
    id: 'forty_six_engines_arc',
    symbol: '✦·○·◉',
    name: '46 Engines Arc',
    description: '1 badge from all 46 Word Turn engines',
    unlockMessage: '↳ 46 games in the cabinet and you have played every one. ✦·○·◉',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  observatory_opus: {
    id: 'observatory_opus',
    symbol: '○·◉·○',
    name: 'The Observatory Opus',
    description: 'observatory_complete AND observatory_session AND 600+ total journal entries',
    unlockMessage: '↳ A sky atlas written in your own hand. Six hundred nights of observation. ○·◉·○',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  lunar_month: {
    id: 'lunar_month',
    symbol: '◯◐●◑◯',
    name: 'Lunar Month',
    description: '30 consecutive days of check-ins',
    unlockMessage: '↳ One full cycle of the moon without missing a phase. ◯◐●◑◯',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  venus_year: {
    id: 'venus_year',
    symbol: '♀·225·♀',
    name: 'Venus Year',
    description: '225 days since account creation',
    unlockMessage: '↳ Venus orbits in 225 days. You have been orbiting this practice just as long. ♀·225·♀',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  halley_return: {
    id: 'halley_return',
    symbol: '☄·1826·☄',
    name: 'Halley Return',
    description: '1,826+ days since account creation',
    unlockMessage: '↳ Five years. A comet returns; so did you. Look up: it is still there. ☄·1826·☄',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  forty_six_registers: {
    id: 'forty_six_registers',
    symbol: '○·✦·◉·∞',
    name: '46 Registers',
    description: '1 badge from all 46 Word Turn engines',
    unlockMessage: '↳ Forty-six word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v57. ○·✦·◉·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  pale_blue_dot: {
    id: 'pale_blue_dot',
    symbol: '·',
    hidden: true,
    name: 'Pale Blue Dot',
    description: 'Write "pale blue dot", "a mote of dust", "suspended in a sunbeam", "carl sagan", "billions and billions" in any entry',
    unlockMessage: '↳ Everyone you love, everyone you know, every day you have ever had — on that dot. Be gentle with it. ·',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  golden_record: {
    id: 'golden_record',
    symbol: '◉·♪·◉',
    hidden: true,
    name: 'The Golden Record',
    description: 'Write "golden record", "voyager", "message to the stars", "sounds of earth", "interstellar" in any entry',
    unlockMessage: '↳ You sent a message that will outlast every address you ever had. Greetings in fifty-five languages. ◉·♪·◉',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  event_horizon: {
    id: 'event_horizon',
    symbol: '●·∞·●',
    hidden: true,
    name: 'Event Horizon',
    description: 'Write "event horizon", "black hole", "singularity", "point of no return", "spaghettification" in any entry',
    unlockMessage: '↳ Past this line nothing returns the same. Some doors should be crossed on purpose. ●·∞·●',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v47 — THE SOLSTICE ──────────────────────────────────

  longest_night: {
    id: 'longest_night',
    symbol: '●━━━━●',
    name: 'Longest Night',
    description: 'Write "longest night", "winter solstice", "shortest day", "darkest day", "midwinter" in any entry',
    unlockMessage: '↳ The longest night is a number on a calendar, not a verdict. Past it, every day gains light. ●━━━━●',
    rarity: 'rare',
    category: 'word_turn',
  },

  candle_lit: {
    id: 'candle_lit',
    symbol: '·ı·',
    name: 'Candle Lit',
    description: 'Write "candle", "lit a candle", "candlelight", "small flame", "pilot light" in any entry',
    unlockMessage: '↳ One small flame is enough to find the door. You lit it. ·ı·',
    rarity: 'common',
    category: 'word_turn',
  },

  hearth_warm: {
    id: 'hearth_warm',
    symbol: '╔▲╗',
    name: 'Hearth',
    description: 'Write "hearth", "fireplace", "by the fire", "wood stove", "warm room" in any entry',
    unlockMessage: '↳ A place to be warm is a place to be whole. Pull the chair closer. ╔▲╗',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  hibernate_mode: {
    id: 'hibernate_mode',
    symbol: 'z·Z·z',
    name: 'Hibernate Mode',
    description: 'Write "hibernate", "hibernating", "hibernation", "winter mode", "going dormant" in any entry',
    unlockMessage: '↳ Bears do not apologise for February. Low power is a feature. z·Z·z',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  frost_bloom: {
    id: 'frost_bloom',
    symbol: '❄·∗·❄',
    name: 'Frost Bloom',
    description: 'Write "frost", "frosted", "ice crystals", "first frost", "frozen window" in any entry',
    unlockMessage: '↳ Cold draws ferns on glass overnight. Even stillness makes patterns. ❄·∗·❄',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  snow_day: {
    id: 'snow_day',
    symbol: '·∗·∗·∗·',
    name: 'Snow Day',
    description: 'Write "snow day", "snowed in", "snowfall", "snow globe", "white blanket" in any entry',
    unlockMessage: '↳ The world pressed pause and nobody blamed you. Take the day. ·∗·∗·∗·',
    rarity: 'common',
    category: 'word_turn',
  },

  cocoa_steam: {
    id: 'cocoa_steam',
    symbol: '~)‾)~',
    name: 'Steaming Mug',
    description: 'Write "hot tea", "steeping", "cocoa", "steaming mug", "hot chocolate" in any entry',
    unlockMessage: '↳ Both hands around something warm: the oldest self-care technology we have. ~)‾)~',
    rarity: 'common',
    category: 'word_turn',
  },

  evergreen_hold: {
    id: 'evergreen_hold',
    symbol: '▲·▲·▲',
    name: 'Evergreen',
    description: 'Write "evergreen", "pine tree", "still green", "holds through winter", "fir tree" in any entry',
    unlockMessage: '↳ Some things stay green on purpose. You are allowed to be one of them. ▲·▲·▲',
    rarity: 'rare',
    category: 'word_turn',
  },

  yule_log: {
    id: 'yule_log',
    symbol: '▬●▬',
    name: 'Yule Log',
    description: 'Write "yule", "yuletide", "solstice feast", "midwinter feast", "wassail" in any entry',
    unlockMessage: '↳ People have burned a log through the dark for six thousand years. You are in good company. ▬●▬',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  lantern_walk: {
    id: 'lantern_walk',
    symbol: '[·]─[·]',
    name: 'Lantern Walk',
    description: 'Write "lantern", "lamplight", "streetlight", "porch light", "string lights" in any entry',
    unlockMessage: '↳ You are not walking in the dark. You are walking in your own small circle of light. [·]─[·]',
    rarity: 'rare',
    category: 'word_turn',
  },

  sun_return: {
    id: 'sun_return',
    symbol: '○↗☀',
    name: 'The Sun Returns',
    description: 'Write "sun returns", "days getting longer", "returning light", "lengthening days", "turning point" in any entry',
    unlockMessage: '↳ Turning point reached. The light comes back one minute at a time. Count the minutes. ○↗☀',
    rarity: 'epic',
    category: 'word_turn',
  },

  seed_sleep: {
    id: 'seed_sleep',
    symbol: '·_·_·',
    name: 'Seed Sleeping',
    description: 'Write "seed sleeping", "under the snow", "dormant seed", "waiting for spring", "underground" in any entry',
    unlockMessage: '↳ Nothing is wrong with the seed that is not yet up. It is working in the dark. ·_·_·',
    rarity: 'epic',
    category: 'word_turn',
  },

  winter_solstice: {
    id: 'winter_solstice',
    symbol: '●━━○━━●',
    name: 'Winter Solstice',
    description: 'Check in on Dec 21 (Northern winter solstice)',
    unlockMessage: '↳ Dec 21. The longest night of the year. From here the sun climbs back. Light the first candle. ●━━○━━●',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  summer_solstice: {
    id: 'summer_solstice',
    symbol: '○━━●━━○',
    name: 'Summer Solstice',
    description: 'Check in on Jun 21 (Northern summer solstice)',
    unlockMessage: '↳ Jun 21. The longest day. Even at its peak the light starts leaving; enjoy it anyway. ○━━●━━○',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  kepler_day: {
    id: 'kepler_day',
    symbol: '○·△·○',
    name: 'Kepler Day',
    description: 'Check in on Dec 27 (Johannes Kepler born 1571)',
    unlockMessage: '↳ Johannes Kepler — Dec 27, 1571. Planets move in ellipses, not circles. So do good habits: they come back around. ○·△·○',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  solstice_session: {
    id: 'solstice_session',
    symbol: '·ı·∗·ı·',
    name: 'Solstice Night Log',
    description: 'Write 3 or more Solstice words in a single journal entry',
    unlockMessage: '↳ Candle, hearth, frost: you wrote the whole long night in one sitting. ·ı·∗·ı·',
    rarity: 'rare',
    category: 'behavioral',
  },

  candle_hour: {
    id: 'candle_hour',
    symbol: '·ı·16:32',
    name: 'Candle Hour',
    description: 'Check in at 4:32 PM local time',
    unlockMessage: '↳ Winter sunset hour. The sky says goodnight; you light the lamp. ·ı·16:32',
    rarity: 'rare',
    category: 'behavioral',
  },

  thaw_return: {
    id: 'thaw_return',
    symbol: '❄→~',
    name: 'Thaw',
    description: 'Check in after a gap of 14 or more days',
    unlockMessage: '↳ You were gone a while. Winter does that. The ice does not hold a grudge. ❄→~',
    rarity: 'epic',
    category: 'behavioral',
  },

  solstice_entry: {
    id: 'solstice_entry',
    symbol: '·ı',
    name: 'Solstice Entry',
    description: 'Any 1 Word Turn v47 badge earned',
    unlockMessage: '↳ First flame struck. ·ı',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  solstice_class: {
    id: 'solstice_class',
    symbol: '·ı·ı',
    name: 'Solstice Class',
    description: 'Any 10 Word Turn v47 badges earned',
    unlockMessage: '↳ Ten small lights. You can read by this. ·ı·ı',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  solstice_complete: {
    id: 'solstice_complete',
    symbol: '·ı·ı·ı',
    name: 'Solstice Complete',
    description: 'All 12 Word Turn v47 badges earned',
    unlockMessage: '↳ Every lamp in the house is on. ·ı·ı·ı',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  midwinter_arc: {
    id: 'midwinter_arc',
    symbol: '●·☀·●',
    name: 'The Midwinter Arc',
    description: 'solstice_complete AND all 3 Calendar v45 badges',
    unlockMessage: '↳ Honour the longest night, the longest day, and the mapmaker of orbits. ●·☀·●',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  forty_seven_engines_arc: {
    id: 'forty_seven_engines_arc',
    symbol: '☀·●·ı',
    name: '47 Engines Arc',
    description: '1 badge from all 47 Word Turn engines',
    unlockMessage: '↳ 47 games in the cabinet and you have played every one. ☀·●·ı',
    rarity: 'legendary',
    category: 'achievement_rpg',
  },

  solstice_opus: {
    id: 'solstice_opus',
    symbol: '●·ı·☀·ı·●',
    name: 'The Solstice Opus',
    description: 'solstice_complete AND solstice_session AND 650+ total journal entries',
    unlockMessage: '↳ A winter\'s worth of pages, lit by your own candle. ●·ı·☀·ı·●',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  solstice_streak: {
    id: 'solstice_streak',
    symbol: '●·21·●',
    name: 'Twenty-One Nights',
    description: '21 consecutive daily check-ins',
    unlockMessage: '↳ Twenty-one nights, one flame. The longest night is behind you. ●·21·●',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  hundred_nights: {
    id: 'hundred_nights',
    symbol: 'ı·100·ı',
    name: 'A Hundred Nights',
    description: '100 consecutive daily check-ins',
    unlockMessage: '↳ A hundred nights kept lit. Nobody does this by accident. ı·100·ı',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  solar_return: {
    id: 'solar_return',
    symbol: '☀·2191·☀',
    name: 'Solar Return',
    description: '2,191+ days since account creation',
    unlockMessage: '↳ Six full trips around the sun. Happy birthday, orbit. ☀·2191·☀',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  forty_seven_registers: {
    id: 'forty_seven_registers',
    symbol: '●·ı·☀·∞',
    name: '47 Registers',
    description: '1 badge from all 47 Word Turn engines',
    unlockMessage: '↳ Forty-seven word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v58. ●·ı·☀·∞',
    rarity: 'cosmic',
    category: 'mastery_tier',
  },

  stonehenge_align: {
    id: 'stonehenge_align',
    symbol: '═╤═╤═',
    hidden: true,
    name: 'Stonehenge Alignment',
    description: 'Write "stonehenge", "newgrange", "megalith", "standing stones", "sunrise through the passage" in any entry',
    unlockMessage: '↳ They aligned the stones so the sun would find the door on the shortest day. You are still doing the same thing. ═╤═╤═',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  aurora_veil: {
    id: 'aurora_veil',
    symbol: '≈≋≈≋≈',
    hidden: true,
    name: 'Aurora Veil',
    description: 'Write "aurora", "northern lights", "borealis", "green sky", "curtain of light" in any entry',
    unlockMessage: '↳ The sky put on a show for anyone willing to stand outside in the cold. ≈≋≈≋≈',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  midnight_sun: {
    id: 'midnight_sun',
    symbol: '◯═◯',
    hidden: true,
    name: 'Midnight Sun',
    description: 'Write "midnight sun", "polar night", "arctic circle", "polar day", "never sets" in any entry',
    unlockMessage: '↳ At the edge of the map the sun refuses to set, and then refuses to rise. Both are survivable. ◯═◯',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v48 — THE LAST SAVE ──────────────────────────────────

  year_in_review: {
    id: 'year_in_review',
    symbol: '[◄◄]',
    name: 'Rewind the Year',
    description: 'Write "year in review", "year\'s end", "year end", "this year taught me", "looking back at the year" in any entry',
    unlockMessage: '↳ You pressed rewind and watched the whole season, not just the bad levels. [◄◄]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  credits_roll: {
    id: 'credits_roll',
    symbol: '▒▒▒↑▒▒▒',
    name: 'Credits Roll',
    description: 'Write "credits roll", "end credits", "closing credits", "final scene", "epilogue" in any entry',
    unlockMessage: '↳ Roll the names of everyone who helped you this year. Yours goes first. ▒▒▒↑▒▒▒',
    rarity: 'rare',
    category: 'word_turn',
  },

  backpack_audit: {
    id: 'backpack_audit',
    symbol: '[▒▒▒]',
    name: 'Backpack Audit',
    description: 'Write "backpack", "unpack", "what i\'m carrying", "pack light", "carry-on" in any entry',
    unlockMessage: '↳ Open the bag. Keep what is useful, drop what is only heavy. [▒▒▒]',
    rarity: 'common',
    category: 'word_turn',
  },

  gift_to_self: {
    id: 'gift_to_self',
    symbol: '▣═▣',
    name: 'Gift to Self',
    description: 'Write "gift to myself", "present for myself", "unwrap", "gift wrapped", "a gift" in any entry',
    unlockMessage: '↳ Self-care is a gift you are allowed to give without a holiday. ▣═▣',
    rarity: 'common',
    category: 'word_turn',
  },

  toast_raised: {
    id: 'toast_raised',
    symbol: '╰o╯',
    name: 'Toast Raised',
    description: 'Write "raise a glass", "cheers", "clink", "toast", "sparkling" in any entry',
    unlockMessage: '↳ To the people, the habits and the small wins. Cheers. ╰o╯',
    rarity: 'common',
    category: 'word_turn',
  },

  sparkler_trail: {
    id: 'sparkler_trail',
    symbol: '·∗✦∗·',
    name: 'Sparkler Trail',
    description: 'Write "fireworks", "sparkler", "firecracker", "countdown to midnight", "ball drop" in any entry',
    unlockMessage: '↳ A bright line written on the dark and gone in a second. Worth it anyway. ·∗✦∗·',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  resolution_draft: {
    id: 'resolution_draft',
    symbol: '□→□',
    name: 'Resolution Draft',
    description: 'Write "resolution", "new leaf", "intention for next year", "goal for the year", "i vow" in any entry',
    unlockMessage: '↳ A draft, not a contract. Write it in pencil and adjust the difficulty as you play. □→□',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  time_capsule: {
    id: 'time_capsule',
    symbol: '[◷]▼',
    name: 'Time Capsule',
    description: 'Write "time capsule", "letter to future me", "dear future me", "note to future self", "future self" in any entry',
    unlockMessage: '↳ Future You will open this on a hard day and be glad someone left a note. [◷]▼',
    rarity: 'rare',
    category: 'word_turn',
  },

  thanks_logged: {
    id: 'thanks_logged',
    symbol: '♡+1',
    name: 'Thanks Logged',
    description: 'Write "thankful", "grateful for", "gratitude list", "counting blessings", "appreciate" in any entry',
    unlockMessage: '↳ Gratitude is a +1 that never runs out. Logged. ♡+1',
    rarity: 'common',
    category: 'word_turn',
  },

  boss_survived: {
    id: 'boss_survived',
    symbol: '▓▓░ WIN',
    name: 'Boss Survived',
    description: 'Write "survived the year", "made it through", "got through it", "hardest part of the year", "still here" in any entry',
    unlockMessage: '↳ You are still here. That is the whole high score. ▓▓░ WIN',
    rarity: 'epic',
    category: 'word_turn',
  },

  blank_page: {
    id: 'blank_page',
    symbol: '□ □ □',
    name: 'Blank Page',
    description: 'Write "blank page", "clean slate", "hit reset", "start over", "new chapter" in any entry',
    unlockMessage: '↳ Press reset. The cartridge is fine. Only the save file is new. □ □ □',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  limbo_week: {
    id: 'limbo_week',
    symbol: '~·~·~',
    name: 'Limbo Week',
    description: 'Write "limbo week", "dead week", "between chapters", "buffering", "loading screen" in any entry',
    unlockMessage: '↳ The week between years is a loading screen. Nothing is wrong. It is loading. ~·~·~',
    rarity: 'rare',
    category: 'word_turn',
  },

  silent_night_save: {
    id: 'silent_night_save',
    symbol: '·☆·',
    name: 'Silent Night Save',
    description: 'Check in on Dec 24 (Christmas Eve, the quiet before the reset)',
    unlockMessage: '↳ Dec 24. Whatever you celebrate, the world goes quiet tonight. Save here. ·☆·',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  day_after_rest: {
    id: 'day_after_rest',
    symbol: 'z·z·z',
    name: 'Day-After Rest',
    description: 'Check in on Dec 26 (The day after, permission to do nothing)',
    unlockMessage: '↳ Dec 26. The day after is for lying on the floor. Leaderboard closed. z·z·z',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  final_save: {
    id: 'final_save',
    symbol: '[SAVE]·31',
    name: 'Final Save',
    description: 'Check in on Dec 31 (New Year\'s Eve, the last checkpoint)',
    unlockMessage: '↳ Dec 31. Last checkpoint of the year. Write the file, then go enjoy the fireworks. [SAVE]·31',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  last_save_session: {
    id: 'last_save_session',
    symbol: '[◄]·[▒]·[►]',
    name: 'Last Save Session',
    description: 'Write 3 or more Last Save words in a single journal entry',
    unlockMessage: '↳ Rewind, credits, resolution: you ran the whole year-end ritual in one sitting. [◄]·[▒]·[►]',
    rarity: 'rare',
    category: 'behavioral',
  },

  eleven_pm_save: {
    id: 'eleven_pm_save',
    symbol: '23:00·SAVE',
    name: 'Eleven O\'Clock Save',
    description: 'Check in between 11:00 PM and 11:59 PM on Dec 31',
    unlockMessage: '↳ One hour left on the clock and you chose to checkpoint. Calm player. 23:00·SAVE',
    rarity: 'rare',
    category: 'behavioral',
  },

  player_one_return: {
    id: 'player_one_return',
    symbol: 'P1·↻',
    name: 'Player One Returns',
    description: 'Check in on the anniversary of your first LOT check-in (300+ days on this device)',
    unlockMessage: '↳ One full lap since you pressed START. Player One has returned. P1·↻',
    rarity: 'epic',
    category: 'behavioral',
  },

  last_save_entry: {
    id: 'last_save_entry',
    symbol: '[S]',
    name: 'Last Save Entry',
    description: 'Any 1 Word Turn v48 badge earned',
    unlockMessage: '↳ First checkpoint written. [S]',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  last_save_class: {
    id: 'last_save_class',
    symbol: '[S][S]',
    name: 'Last Save Class',
    description: 'Any 10 Word Turn v48 badges earned',
    unlockMessage: '↳ Ten notes in the year-end save file. [S][S]',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  last_save_complete: {
    id: 'last_save_complete',
    symbol: '[S][S][S]',
    name: 'Last Save Complete',
    description: 'All 12 Word Turn v48 badges earned',
    unlockMessage: '↳ Every slot in the save menu is filled. [S][S][S]',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  year_end_arc: {
    id: 'year_end_arc',
    symbol: '[►]·☆·[S]',
    name: 'The Year-End Arc',
    description: 'last_save_complete AND all 3 Calendar v46 badges',
    unlockMessage: '↳ Christmas Eve, the day after, and the last night. The full ceremony. [►]·☆·[S]',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  save_week_arc: {
    id: 'save_week_arc',
    symbol: '[S]·7',
    name: 'Save Week Arc',
    description: 'last_save_class AND week_checkpoint',
    unlockMessage: '↳ A week-long streak and a full class of notes. Steady hands. [S]·7',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  last_save_opus: {
    id: 'last_save_opus',
    symbol: '[S]·∞·[►]',
    name: 'The Last Save Opus',
    description: 'last_save_complete AND last_save_session AND 200 distinct check-in days',
    unlockMessage: '↳ Two hundred days of showing up, then a proper goodbye to the year. [S]·∞·[►]',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  week_checkpoint: {
    id: 'week_checkpoint',
    symbol: '[S]·7d',
    name: 'Week Checkpoint',
    description: '7 consecutive daily check-ins',
    unlockMessage: '↳ Seven days, one unbroken chain. Checkpoint reached. [S]·7d',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  full_lap: {
    id: 'full_lap',
    symbol: '○→○ 365',
    name: 'Full Lap',
    description: '365+ days since first check-in on this device',
    unlockMessage: '↳ A whole lap around the sun with LOT in your pocket. ○→○ 365',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  two_hundred_saves: {
    id: 'two_hundred_saves',
    symbol: '[S]·200',
    name: 'Two Hundred Saves',
    description: '200 distinct check-in days',
    unlockMessage: '↳ Two hundred save points. You are a speedrunner of showing up. [S]·200',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  second_lap: {
    id: 'second_lap',
    symbol: '○→○→○ 730',
    name: 'Second Lap',
    description: '730+ days since first check-in on this device',
    unlockMessage: '↳ Two laps. NEW GAME+ with all your stats carried over. ○→○→○ 730',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  cake_lie: {
    id: 'cake_lie',
    symbol: '▒░▒ LIE',
    hidden: true,
    name: 'The Cake',
    description: 'Write "the cake is a lie", "still alive", "aperture", "companion cube", "test subject" in any entry',
    unlockMessage: '↳ Yes, there is a cake. It is the one you bake for yourself. Congratulations. Science is done. ▒░▒ LIE',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  twisty_passages: {
    id: 'twisty_passages',
    symbol: 'xyzzy',
    hidden: true,
    name: 'Twisty Little Passages',
    description: 'Write "xyzzy", "plugh", "maze of twisty little passages", "colossal cave", "you are in a maze" in any entry',
    unlockMessage: '↳ Nothing happens. Then, quietly, everything does. >xyzzy',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  dont_panic_towel: {
    id: 'dont_panic_towel',
    symbol: '┌42┐',
    hidden: true,
    name: 'Don\'t Panic',
    description: 'Write "don\'t panic", "dont panic", "towel day", "answer to everything", "hitchhiker" in any entry',
    unlockMessage: '↳ Mostly harmless. Bring a towel. Keep going. ┌42┐',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v49 — THE ARENA ──────────────────────────────────

  arena_enter: {
    id: 'arena_enter',
    symbol: '[|◉|]',
    name: 'Enter the Arena',
    description: 'Write "arena", "into the ring", "step up", "walk-in", "fight night" in any entry',
    unlockMessage: '↳ The door opens. The crowd is you, cheering for you. Step in. [|◉|]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  training_montage: {
    id: 'training_montage',
    symbol: '♪▲▲▲',
    name: 'Training Montage',
    description: 'Write "training montage", "drills", "reps", "one more rep", "practice" in any entry',
    unlockMessage: '↳ Cue the music. Nobody films the boring part, but it is the part that works. ♪▲▲▲',
    rarity: 'common',
    category: 'word_turn',
  },

  sparring_round: {
    id: 'sparring_round',
    symbol: '◄o·o►',
    name: 'Sparring Round',
    description: 'Write "sparring", "spar", "rematch", "round one", "practice fight" in any entry',
    unlockMessage: '↳ Low stakes, real learning. Practice the hard conversation here first. ◄o·o►',
    rarity: 'common',
    category: 'word_turn',
  },

  corner_crew: {
    id: 'corner_crew',
    symbol: '[+]·[+]',
    name: 'Corner Crew',
    description: 'Write "in my corner", "cornerman", "my coach", "trainer", "my people" in any entry',
    unlockMessage: '↳ Between rounds somebody hands you water and the truth. Keep those people close. [+]·[+]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  champion_belt: {
    id: 'champion_belt',
    symbol: '╞═◆═╡',
    name: 'Champion Belt',
    description: 'Write "champion", "title fight", "title belt", "the belt", "undefeated" in any entry',
    unlockMessage: '↳ Not for never losing. For getting back up every time. ╞═◆═╡',
    rarity: 'epic',
    category: 'word_turn',
  },

  glass_jaw: {
    id: 'glass_jaw',
    symbol: '▒▓░ HIT',
    name: 'Glass Jaw',
    description: 'Write "glass jaw", "took a hit", "knocked down", "knockout", "got hit" in any entry',
    unlockMessage: '↳ A hit is data, not a verdict. Check your guard and breathe. ▒▓░ HIT',
    rarity: 'common',
    category: 'word_turn',
  },

  get_back_up: {
    id: 'get_back_up',
    symbol: '▁▃▅▇',
    name: 'Get Back Up',
    description: 'Write "get back up", "got back up", "stand back up", "rise again", "fall seven" in any entry',
    unlockMessage: '↳ Fall seven, stand eight. The count only matters if you stay down. ▁▃▅▇',
    rarity: 'rare',
    category: 'word_turn',
  },

  tap_out: {
    id: 'tap_out',
    symbol: '[T]·[T]',
    name: 'Tap Out',
    description: 'Write "tap out", "white towel", "throw in the towel", "rest day", "not today" in any entry',
    unlockMessage: '↳ Tapping out is a legal move. The match resumes tomorrow. [T]·[T]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  cooldown_lap: {
    id: 'cooldown_lap',
    symbol: '~≈~≈~',
    name: 'Cooldown Lap',
    description: 'Write "cool down", "cooldown", "stretching", "foam roll", "recovery day" in any entry',
    unlockMessage: '↳ The workout is not over until the cooldown. Neither is the day. ~≈~≈~',
    rarity: 'common',
    category: 'word_turn',
  },

  battle_scars: {
    id: 'battle_scars',
    symbol: '╱╱╲╲',
    name: 'Battle Scars',
    description: 'Write "battle scars", "scars", "war wounds", "healed over", "old wounds" in any entry',
    unlockMessage: '↳ Each one is a level you cleared. They are the proof, not the damage. ╱╱╲╲',
    rarity: 'rare',
    category: 'word_turn',
  },

  heavy_bag: {
    id: 'heavy_bag',
    symbol: '(●)||',
    name: 'Heavy Bag',
    description: 'Write "heavy bag", "punching bag", "shadowboxing", "shadow box", "hit something" in any entry',
    unlockMessage: '↳ Put the anger somewhere that swings back honestly. Then unclench. (●)||',
    rarity: 'common',
    category: 'word_turn',
  },

  ng_plus: {
    id: 'ng_plus',
    symbol: 'NG+',
    name: 'New Game Plus',
    description: 'Write "new game plus", "new game+", "ng+", "second playthrough", "carry over" in any entry',
    unlockMessage: '↳ Same world, your stats carried over. This is the run where it clicks. NG+',
    rarity: 'epic',
    category: 'word_turn',
  },

  ng_plus_dawn: {
    id: 'ng_plus_dawn',
    symbol: 'NG+·01',
    name: 'NG+ Dawn',
    description: 'Check in on Jan 1 (New Year\'s Day, the start of New Game Plus)',
    unlockMessage: '↳ Jan 1. New Game Plus loaded. Stats carried over, enemies slightly easier than you fear. NG+·01',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  ali_day: {
    id: 'ali_day',
    symbol: '◄●►·17',
    name: 'Float Like a Butterfly',
    description: 'Check in on Jan 17 (Muhammad Ali born 1942)',
    unlockMessage: '↳ Jan 17. Float, sting, rest, repeat. Even legends scheduled their recovery. ◄●►·17',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  dragon_day: {
    id: 'dragon_day',
    symbol: '≈≈≈·27',
    name: 'Be Water, Friend',
    description: 'Check in on Nov 27 (Bruce Lee born 1940)',
    unlockMessage: '↳ Nov 27. Empty your cup. Be water. Today is a good day to adapt. ≈≈≈·27',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  arena_session: {
    id: 'arena_session',
    symbol: '[|◉|]x3',
    name: 'Arena Session',
    description: 'Write 3 or more Arena words in a single journal entry',
    unlockMessage: '↳ Warm-up, sparring, cooldown: a full training session in one entry. [|◉|]x3',
    rarity: 'rare',
    category: 'behavioral',
  },

  comeback_kid: {
    id: 'comeback_kid',
    symbol: '▁▃▅▇ ↑',
    name: 'Comeback Kid',
    description: 'Check in after a gap of 14 or more days away',
    unlockMessage: '↳ You were away and you came back. That is the entire sport. ▁▃▅▇ ↑',
    rarity: 'epic',
    category: 'behavioral',
  },

  rematch_ready: {
    id: 'rematch_ready',
    symbol: '◄o·o► ↻',
    name: 'Rematch Ready',
    description: 'Check in on 5 days in the same week',
    unlockMessage: '↳ Five rounds in one week. The rematch is already on your calendar. ◄o·o► ↻',
    rarity: 'rare',
    category: 'behavioral',
  },

  arena_entry: {
    id: 'arena_entry',
    symbol: '[A]',
    name: 'Arena Entry',
    description: 'Any 1 Word Turn v49 badge earned',
    unlockMessage: '↳ You stepped through the door. [A]',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  arena_class: {
    id: 'arena_class',
    symbol: '[A][A]',
    name: 'Arena Class',
    description: 'Any 10 Word Turn v49 badges earned',
    unlockMessage: '↳ Ten entries in the fight log. [A][A]',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  arena_complete: {
    id: 'arena_complete',
    symbol: '[A][A][A]',
    name: 'Arena Complete',
    description: 'All 12 Word Turn v49 badges earned',
    unlockMessage: '↳ Every move in the fight log is unlocked. [A][A][A]',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  ng_plus_arc: {
    id: 'ng_plus_arc',
    symbol: 'NG+·◄o►',
    name: 'The NG+ Arc',
    description: 'arena_complete AND all 3 Calendar v47 badges',
    unlockMessage: '↳ New Year, Ali and Bruce Lee: the full gym wall. NG+·◄o►',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  iron_will_arc: {
    id: 'iron_will_arc',
    symbol: '[A]·30',
    name: 'Iron Will Arc',
    description: 'arena_class AND iron_streak',
    unlockMessage: '↳ A class of entries and a month-long streak. Iron will. [A]·30',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  arena_opus: {
    id: 'arena_opus',
    symbol: '[A]·∞·NG+',
    name: 'The Arena Opus',
    description: 'arena_complete AND arena_session AND comeback_kid',
    unlockMessage: '↳ You trained, you fell, you came back. Roll the credits. [A]·∞·NG+',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  round_ten: {
    id: 'round_ten',
    symbol: 'R·10',
    name: 'Round Ten',
    description: '10 distinct check-in days',
    unlockMessage: '↳ Ten rounds in. The warm-up is over. R·10',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  century_club: {
    id: 'century_club',
    symbol: 'R·100',
    name: 'Century Club',
    description: '100 distinct check-in days',
    unlockMessage: '↳ One hundred rounds. The gym knows your name. R·100',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  iron_streak: {
    id: 'iron_streak',
    symbol: '▓▓▓ 30d',
    name: 'Iron Streak',
    description: '30 consecutive daily check-ins',
    unlockMessage: '↳ Thirty days without missing. Iron. ▓▓▓ 30d',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  titan_streak: {
    id: 'titan_streak',
    symbol: '▓▓▓▓▓ 100d',
    name: 'Titan Streak',
    description: '100 consecutive daily check-ins',
    unlockMessage: '↳ One hundred days. Mythology is made of less. ▓▓▓▓▓ 100d',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  finish_him: {
    id: 'finish_him',
    symbol: '☠ FATALITY',
    hidden: true,
    name: 'Finish Him',
    description: 'Write "finish him", "flawless victory", "fatality", "mortal kombat", "get over here" in any entry',
    unlockMessage: '↳ Flawless victory over the inner critic. It did not even land a hit. ☠ FATALITY',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  hadouken_shout: {
    id: 'hadouken_shout',
    symbol: '◄◄ ○ ►►',
    hidden: true,
    name: 'Hadouken',
    description: 'Write "hadouken", "shoryuken", "street fighter", "sonic boom", "you must defeat sheng long" in any entry',
    unlockMessage: '↳ Quarter circle, forward, punch. Say it out loud. Feel better. ◄◄ ○ ►►',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  take_this_sword: {
    id: 'take_this_sword',
    symbol: '†→☺',
    hidden: true,
    name: 'Take This',
    description: 'Write "it\'s dangerous to go alone", "dangerous to go alone", "take this", "old man in the cave", "wooden sword" in any entry',
    unlockMessage: '↳ It is dangerous to go alone. Take this: a friend, a plan, a rest. †→☺',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v50 — THE DOJO ──────────────────────────────────

  dojo_enter: {
    id: 'dojo_enter',
    symbol: '[⌂]',
    name: 'Bow In',
    description: 'Write "dojo", "bow in", "step on the mat", "shoshin", "beginner\'s mind" in any entry',
    unlockMessage: '↳ You bowed at the door. Everything outside can wait on the shoes rack. [⌂]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  kata_flow: {
    id: 'kata_flow',
    symbol: '→↓←↑',
    name: 'Kata Flow',
    description: 'Write "kata", "the form", "repetition", "muscle memory", "same drill" in any entry',
    unlockMessage: '↳ Same moves, a thousand times, until the moves do you. The routine is the practice. →↓←↑',
    rarity: 'common',
    category: 'word_turn',
  },

  white_belt: {
    id: 'white_belt',
    symbol: '▭═',
    name: 'White Belt',
    description: 'Write "white belt", "first day", "newbie", "total beginner", "day one" in any entry',
    unlockMessage: '↳ Everyone holds this rank first. It is the only rank you cannot lose. ▭═',
    rarity: 'common',
    category: 'word_turn',
  },

  belt_up: {
    id: 'belt_up',
    symbol: '═■═▲',
    name: 'Belt Up',
    description: 'Write "belt up", "new belt", "black belt", "promotion", "grading" in any entry',
    unlockMessage: '↳ A belt is just where the fabric got tired. The skill is the point. ═■═▲',
    rarity: 'rare',
    category: 'word_turn',
  },

  breath_kiai: {
    id: 'breath_kiai',
    symbol: '◉))))',
    name: 'Kiai',
    description: 'Write "kiai", "exhale", "out breath", "breathe out", "hara" in any entry',
    unlockMessage: '↳ Breathe out like you mean it. The shout is just a loud exhale. ◉))))',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  sensei_voice: {
    id: 'sensei_voice',
    symbol: '‹●›',
    name: 'Sensei Voice',
    description: 'Write "sensei", "my teacher", "my mentor", "the master", "senpai" in any entry',
    unlockMessage: '↳ Every teacher was a student with one more year of falling down. ‹●›',
    rarity: 'common',
    category: 'word_turn',
  },

  mat_roll: {
    id: 'mat_roll',
    symbol: '◠◡◠◡',
    name: 'Ukemi',
    description: 'Write "ukemi", "break fall", "fall safely", "roll out", "learning to fall" in any entry',
    unlockMessage: '↳ Learn to fall and you stop being afraid of the floor. Roll, rise, continue. ◠◡◠◡',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  mokuso: {
    id: 'mokuso',
    symbol: '( – )',
    name: 'Mokuso',
    description: 'Write "mokuso", "seiza", "still the mind", "close your eyes", "sit quietly" in any entry',
    unlockMessage: '↳ Two minutes of kneeling silence before and after. The fight is optional; this is not. ( – )',
    rarity: 'rare',
    category: 'word_turn',
  },

  empty_cup: {
    id: 'empty_cup',
    symbol: '[∅]',
    name: 'Empty Cup',
    description: 'Write "empty cup", "empty your cup", "unlearn", "drop the ego", "humble" in any entry',
    unlockMessage: '↳ A full cup cannot be filled. Pour out what you already know. [∅]',
    rarity: 'rare',
    category: 'word_turn',
  },

  wax_on: {
    id: 'wax_on',
    symbol: '↻ ↺',
    name: 'Wax On, Wax Off',
    description: 'Write "wax on", "wax off", "paint the fence", "sand the floor", "karate kid" in any entry',
    unlockMessage: '↳ The chores were the training. The training was the chores. ↻ ↺',
    rarity: 'common',
    category: 'word_turn',
  },

  ma_ai: {
    id: 'ma_ai',
    symbol: '▌ · ▐',
    name: 'Ma-ai',
    description: 'Write "ma-ai", "maai", "space between", "the pause", "breathing room" in any entry',
    unlockMessage: '↳ The right distance is neither close nor far. Leave room to breathe. ▌ · ▐',
    rarity: 'epic',
    category: 'word_turn',
  },

  zanshin: {
    id: 'zanshin',
    symbol: '◉──→◉',
    name: 'Zanshin',
    description: 'Write "zanshin", "remaining mind", "stay aware", "follow through", "after the move" in any entry',
    unlockMessage: '↳ The move ends. The attention does not. Stay present in the afterglow. ◉──→◉',
    rarity: 'epic',
    category: 'word_turn',
  },

  kagami_biraki: {
    id: 'kagami_biraki',
    symbol: '◯/◯·11',
    name: 'Kagami Biraki',
    description: 'Check in on Jan 11 (the dojo\'s New Year opening, break the mirror rice cakes)',
    unlockMessage: '↳ Jan 11. The dojo opens the year. Break the rice cake, share the sweet, train. ◯/◯·11',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  kano_day: {
    id: 'kano_day',
    symbol: '⇄·28',
    name: 'The Gentle Way',
    description: 'Check in on Oct 28 (Jigoro Kano, founder of judo, born 1860)',
    unlockMessage: '↳ Oct 28. Maximum efficiency, minimum effort. Mutual welfare and benefit. ⇄·28',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  ueshiba_day: {
    id: 'ueshiba_day',
    symbol: '≈◯≈·14',
    name: 'Harmony',
    description: 'Check in on Dec 14 (Morihei Ueshiba, founder of aikido, born 1883)',
    unlockMessage: '↳ Dec 14. Do not fight the force. Blend, redirect, stay centered. ≈◯≈·14',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  dojo_session: {
    id: 'dojo_session',
    symbol: '[⌂]x3',
    name: 'Dojo Session',
    description: 'Write 3 or more Dojo words in a single journal entry',
    unlockMessage: '↳ Bow, drill, breathe, sit. A full class in one entry. [⌂]x3',
    rarity: 'rare',
    category: 'behavioral',
  },

  kata_week: {
    id: 'kata_week',
    symbol: '→↓←↑ 7d',
    name: 'Kata Week',
    description: '7 consecutive daily check-ins',
    unlockMessage: '↳ Seven days, same form. The routine took root. →↓←↑ 7d',
    rarity: 'rare',
    category: 'behavioral',
  },

  dawn_dojo: {
    id: 'dawn_dojo',
    symbol: '◐ 05:00',
    name: 'Dawn Dojo',
    description: 'Check in between 5:00 and 6:59 AM local time',
    unlockMessage: '↳ Before the world wakes, you were on the mat. ◐ 05:00',
    rarity: 'epic',
    category: 'behavioral',
  },

  dojo_entry: {
    id: 'dojo_entry',
    symbol: '[D]',
    name: 'Dojo Entry',
    description: 'Any 1 Word Turn v50 badge earned',
    unlockMessage: '↳ You stepped on the mat. [D]',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  dojo_class: {
    id: 'dojo_class',
    symbol: '[D][D]',
    name: 'Dojo Class',
    description: 'Any 10 Word Turn v50 badges earned',
    unlockMessage: '↳ Ten drills in the logbook. [D][D]',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  dojo_complete: {
    id: 'dojo_complete',
    symbol: '[D][D][D]',
    name: 'Dojo Complete',
    description: 'All 12 Word Turn v50 badges earned',
    unlockMessage: '↳ Every technique on the wall is learned. [D][D][D]',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  belt_arc: {
    id: 'belt_arc',
    symbol: '═■═·◉',
    name: 'The Belt Arc',
    description: 'dojo_complete AND all 3 Calendar v48 badges',
    unlockMessage: '↳ Kagami Biraki, Kano and Ueshiba: the full dojo calendar. ═■═·◉',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  kata_arc: {
    id: 'kata_arc',
    symbol: '[D]·→↓',
    name: 'The Kata Arc',
    description: 'dojo_class AND kata_week AND yellow_belt',
    unlockMessage: '↳ Words, a week of routine and three weeks of showing up. [D]·→↓',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  dojo_opus: {
    id: 'dojo_opus',
    symbol: '[D]·∞·═■═',
    name: 'The Dojo Opus',
    description: 'dojo_complete AND dojo_session AND black_belt',
    unlockMessage: '↳ Three hundred days of practice. The belt is a footnote. [D]·∞·═■═',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  yellow_belt: {
    id: 'yellow_belt',
    symbol: '═▲═ 21',
    name: 'Yellow Belt',
    description: '21 distinct check-in days',
    unlockMessage: '↳ Twenty-one days. The habit has a grip now. ═▲═ 21',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  brown_belt: {
    id: 'brown_belt',
    symbol: '═■═ 150',
    name: 'Brown Belt',
    description: '150 distinct check-in days',
    unlockMessage: '↳ One hundred fifty days. You are teaching newcomers by example. ═■═ 150',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  black_belt: {
    id: 'black_belt',
    symbol: '═█═ 300',
    name: 'Black Belt',
    description: '300 distinct check-in days',
    unlockMessage: '↳ Three hundred days. Shodan: the beginning of the real training. ═█═ 300',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  kata_master: {
    id: 'kata_master',
    symbol: '→↓←↑ 60d',
    name: 'Kata Master',
    description: '60 consecutive daily check-ins',
    unlockMessage: '↳ Sixty days in a row. The form lives in your hands now. →↓←↑ 60d',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  no_mercy: {
    id: 'no_mercy',
    symbol: '☠ NO MERCY',
    hidden: true,
    name: 'No Mercy',
    description: 'Write "strike first", "strike hard", "no mercy", "sweep the leg", "cobra kai" in any entry',
    unlockMessage: '↳ Strike first against procrastination. Strike hard against doubt. Show yourself mercy. ☠ NO MERCY',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  secret_ingredient: {
    id: 'secret_ingredient',
    symbol: '≋ ∅ ≋',
    hidden: true,
    name: 'The Secret Ingredient',
    description: 'Write "no secret ingredient", "there is no secret", "skadoosh", "dragon warrior", "inner peace" in any entry',
    unlockMessage: '↳ There is no secret ingredient. It is just you, believing it. ≋ ∅ ≋',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  know_kung_fu: {
    id: 'know_kung_fu',
    symbol: '▌▌ KUNG FU',
    hidden: true,
    name: 'I Know Kung Fu',
    description: 'Write "i know kung fu", "jump program", "sparring program", "free your mind", "show me" in any entry',
    unlockMessage: '↳ Download complete. Show me. Then rest, because you also need sleep. ▌▌ KUNG FU',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v51 — THE GREENHOUSE ────────────────────────────

  greenhouse_enter: {
    id: 'greenhouse_enter',
    symbol: '[^^^]',
    name: 'Glass Door',
    description: 'Write "greenhouse", "glasshouse", "conservatory", "grow room", "potting shed" in any entry',
    unlockMessage: '↳ You stepped inside where the weather is on your side. Warm air, wet glass. [^^^]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  seed_tray: {
    id: 'seed_tray',
    symbol: '▫▫▫▫',
    name: 'Seed Tray',
    description: 'Write "sow", "sowing", "seed tray", "plant a seed", "germinate" in any entry',
    unlockMessage: '↳ Small things, planted in rows, on faith. Nothing is visible yet. That is normal. ▫▫▫▫',
    rarity: 'common',
    category: 'word_turn',
  },

  sprout_up: {
    id: 'sprout_up',
    symbol: '·|·',
    name: 'First Sprout',
    description: 'Write "sprout", "sprouting", "seedling", "first leaves", "cotyledon" in any entry',
    unlockMessage: '↳ Something green pushed through. You did not make it grow. You made room. ·|·',
    rarity: 'common',
    category: 'word_turn',
  },

  watering_can: {
    id: 'watering_can',
    symbol: '[=~~',
    name: 'Watering Can',
    description: 'Write "water the plants", "watering can", "watered", "mist", "drip" in any entry',
    unlockMessage: '↳ Not too much. Not too little. Water, then wait. Care is a rhythm. [=~~',
    rarity: 'common',
    category: 'word_turn',
  },

  green_thumb: {
    id: 'green_thumb',
    symbol: '(♣)',
    name: 'Green Thumb',
    description: 'Write "green thumb", "houseplant", "my plants", "fern", "succulent" in any entry',
    unlockMessage: '↳ Nobody is born with one. You kill a few plants, then you listen. (♣)',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  photosynth: {
    id: 'photosynth',
    symbol: '☼→▲',
    name: 'Photosynthesis',
    description: 'Write "sunlight", "sun room", "grow light", "photosynthesis", "south window" in any entry',
    unlockMessage: '↳ Light in, sugar out. You also run on light, and you also forget. ☼→▲',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  compost_turn: {
    id: 'compost_turn',
    symbol: '≈▼≈',
    name: 'Compost Turn',
    description: 'Write "compost", "decompose", "worm bin", "fertilizer", "rot into soil" in any entry',
    unlockMessage: '↳ Last season\'s mess becomes this season\'s soil. Nothing is wasted. ≈▼≈',
    rarity: 'rare',
    category: 'word_turn',
  },

  prune_back: {
    id: 'prune_back',
    symbol: '✂·|',
    name: 'Prune Back',
    description: 'Write "prune", "pruning", "cut back", "deadhead", "trim" in any entry',
    unlockMessage: '↳ Cutting is a kindness. The plant spends energy only on what stays. ✂·|',
    rarity: 'rare',
    category: 'word_turn',
  },

  repot_it: {
    id: 'repot_it',
    symbol: '[ ]→[  ]',
    name: 'Repot',
    description: 'Write "repot", "bigger pot", "root bound", "rootbound", "outgrew" in any entry',
    unlockMessage: '↳ You outgrew the pot. This is not a failure. This is the next size. [ ]→[  ]',
    rarity: 'rare',
    category: 'word_turn',
  },

  slow_bloom: {
    id: 'slow_bloom',
    symbol: '(✿)',
    name: 'Slow Bloom',
    description: 'Write "bloom", "blossom", "in flower", "flowering", "buds" in any entry',
    unlockMessage: '↳ It flowered when it flowered, not when you wanted. Worth the wait. (✿)',
    rarity: 'epic',
    category: 'word_turn',
  },

  dormancy: {
    id: 'dormancy',
    symbol: '(z z z)',
    name: 'Dormancy',
    description: 'Write "dormant", "dormancy", "winter rest", "overwinter", "fallow" in any entry',
    unlockMessage: '↳ Nothing visible happens. Everything underneath is rebuilding. Rest is work. (z z z)',
    rarity: 'epic',
    category: 'word_turn',
  },

  first_harvest: {
    id: 'first_harvest',
    symbol: '\\|/ ◉',
    name: 'First Harvest',
    description: 'Write "harvest", "ripe", "first fruit", "bumper crop", "reap" in any entry',
    unlockMessage: '↳ You ate something you waited for. Remember how that tastes. \\|/ ◉',
    rarity: 'epic',
    category: 'word_turn',
  },

  burbank_day: {
    id: 'burbank_day',
    symbol: '▲·7',
    name: 'The Plant Wizard',
    description: 'Check in on Mar 7 (Luther Burbank, plant breeder, born 1849)',
    unlockMessage: '↳ Mar 7. Burbank bred thousands of plants by patient selection. Patience is a method. ▲·7',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  may_day_grow: {
    id: 'may_day_grow',
    symbol: '✿·1',
    name: 'May Day',
    description: 'Check in on May 1 (spring\'s festival of growth, flowers and maypoles)',
    unlockMessage: '↳ May 1. The hinge of spring. Bring something green indoors. ✿·1',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  world_env_day: {
    id: 'world_env_day',
    symbol: '◉~5',
    name: 'Small Planet',
    description: 'Check in on Jun 5 (World Environment Day, since 1974)',
    unlockMessage: '↳ Jun 5. A planet is a very large greenhouse. Tend yours. ◉~5',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  greenhouse_session: {
    id: 'greenhouse_session',
    symbol: '[^^^]x3',
    name: 'Greenhouse Session',
    description: 'Write 3 or more Greenhouse words in a single journal entry',
    unlockMessage: '↳ Sow, water, wait. A whole growing season in one entry. [^^^]x3',
    rarity: 'rare',
    category: 'behavioral',
  },

  grow_fortnight: {
    id: 'grow_fortnight',
    symbol: '·|· 14d',
    name: 'Fortnight of Water',
    description: '14 consecutive daily check-ins',
    unlockMessage: '↳ Two weeks of watering. The roots took hold. ·|· 14d',
    rarity: 'rare',
    category: 'behavioral',
  },

  golden_hour_grow: {
    id: 'golden_hour_grow',
    symbol: '☼ 16:00',
    name: 'Golden Hour',
    description: 'Check in between 4:00 and 5:59 PM local time',
    unlockMessage: '↳ Low gold light through glass. The plants lean toward you too. ☼ 16:00',
    rarity: 'epic',
    category: 'behavioral',
  },

  greenhouse_entry: {
    id: 'greenhouse_entry',
    symbol: '[G]',
    name: 'Greenhouse Entry',
    description: 'Any 1 Word Turn v51 badge earned',
    unlockMessage: '↳ The door is open. [G]',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  greenhouse_class: {
    id: 'greenhouse_class',
    symbol: '[G][G]',
    name: 'Greenhouse Class',
    description: 'Any 10 Word Turn v51 badges earned',
    unlockMessage: '↳ Ten kinds of tending in the logbook. [G][G]',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  greenhouse_complete: {
    id: 'greenhouse_complete',
    symbol: '[G][G][G]',
    name: 'Greenhouse Complete',
    description: 'All 12 Word Turn v51 badges earned',
    unlockMessage: '↳ Seed to harvest to rest: the full cycle. [G][G][G]',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  seasons_arc: {
    id: 'seasons_arc',
    symbol: '○◐●◑',
    name: 'The Seasons Arc',
    description: 'greenhouse_complete AND all 3 Calendar v49 badges',
    unlockMessage: '↳ Burbank, May Day and the Small Planet: you know your calendar. ○◐●◑',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  tended_arc: {
    id: 'tended_arc',
    symbol: '[G]··|·',
    name: 'The Tended Arc',
    description: 'greenhouse_class AND grow_fortnight AND sapling_tier',
    unlockMessage: '↳ Words, a fortnight of water and a month of showing up. [G]·|·',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  greenhouse_opus: {
    id: 'greenhouse_opus',
    symbol: '[G]·∞·(♣)',
    name: 'The Greenhouse Opus',
    description: 'greenhouse_complete AND greenhouse_session AND old_oak',
    unlockMessage: '↳ A year of tending. The greenhouse tends you now. [G]·∞·(♣)',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  sapling_tier: {
    id: 'sapling_tier',
    symbol: '·|· 30',
    name: 'Sapling',
    description: '30 distinct check-in days',
    unlockMessage: '↳ Thirty days. Roots are the part nobody sees. ·|· 30',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  young_tree: {
    id: 'young_tree',
    symbol: '/|\\ 120',
    name: 'Young Tree',
    description: '120 distinct check-in days',
    unlockMessage: '↳ One hundred twenty days. You cast shade now. /|\\ 120',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  old_oak: {
    id: 'old_oak',
    symbol: '♣♣♣ 365',
    name: 'Old Oak',
    description: '365 distinct check-in days',
    unlockMessage: '↳ A full year of days. Rings count themselves. ♣♣♣ 365',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  evergreen_90: {
    id: 'evergreen_90',
    symbol: '♣ 90d',
    name: 'Evergreen',
    description: '90 consecutive daily check-ins',
    unlockMessage: '↳ Ninety days without a single dropped leaf. ♣ 90d',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  audrey_two: {
    id: 'audrey_two',
    symbol: '▼ FEED ME',
    hidden: true,
    name: 'Feed Me',
    description: 'Write "feed me", "audrey ii", "audrey two", "little shop of horrors", "suddenly seymour" in any entry',
    unlockMessage: '↳ Feed me, Seymour. Feed yourself first: water, food, sleep. Then the plant. ▼ FEED ME',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  i_am_groot: {
    id: 'i_am_groot',
    symbol: 'I AM GROOT',
    hidden: true,
    name: 'I Am Groot',
    description: 'Write "i am groot", "we are groot", "groot" in any entry',
    unlockMessage: '↳ I am Groot. (Translation: you are allowed to say very little and be fully understood.) I AM GROOT',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  mars_botanist: {
    id: 'mars_botanist',
    symbol: '▲ SOL ▲',
    hidden: true,
    name: 'Mars Botanist',
    description: 'Write "greatest botanist", "potatoes on mars", "grow potatoes", "science the", "botanist" in any entry',
    unlockMessage: '↳ Problem, solve it, next problem. Mark Watney grew dinner on Mars; you can manage Tuesday. ▲ SOL ▲',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  // ── Badge Engine v52 — THE STARPORT ────────────────────────────

  starport_dock: {
    id: 'starport_dock',
    symbol: '[=|=]',
    name: 'Docking Bay',
    description: 'Write "dock", "docked", "landing pad", "starport", "spaceport", "hangar" in any entry',
    unlockMessage: '↳ Clamps engaged. Nothing is chasing you in here. You are allowed to stop. [=|=]',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  refuel_stop: {
    id: 'refuel_stop',
    symbol: '[F]▮▮▯',
    name: 'Refuel Stop',
    description: 'Write "refuel", "fuel up", "topped up", "recharge", "fill the tank" in any entry',
    unlockMessage: '↳ No ship flies on fumes for long. Food, water, sleep are fuel, not rewards. [F]▮▮▯',
    rarity: 'common',
    category: 'word_turn',
  },

  cargo_check: {
    id: 'cargo_check',
    symbol: '[▪▪]',
    name: 'Cargo Check',
    description: 'Write "cargo", "manifest", "payload", "freight", "baggage" in any entry',
    unlockMessage: '↳ Read the manifest. Some of what you haul was never yours to carry. [▪▪]',
    rarity: 'common',
    category: 'word_turn',
  },

  airlock_pause: {
    id: 'airlock_pause',
    symbol: '|o|',
    name: 'Airlock',
    description: 'Write "airlock", "decompress", "decompression", "pressure equalize", "cycle the lock" in any entry',
    unlockMessage: '↳ Between work and home, a small room where the pressure evens out. Use it. |o|',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  layover_rest: {
    id: 'layover_rest',
    symbol: '~zz~',
    name: 'Layover',
    description: 'Write "layover", "stopover", "shore leave", "downtime", "off duty" in any entry',
    unlockMessage: '↳ Crews get shore leave for a reason. Rested pilots land softer. ~zz~',
    rarity: 'uncommon',
    category: 'word_turn',
  },

  launch_window: {
    id: 'launch_window',
    symbol: '^|^',
    name: 'Launch Window',
    description: 'Write "launch window", "liftoff", "lift off", "takeoff", "t-minus", "countdown" in any entry',
    unlockMessage: '↳ Windows open and close. You noticed this one opening. Go. ^|^',
    rarity: 'rare',
    category: 'word_turn',
  },

  autopilot_on: {
    id: 'autopilot_on',
    symbol: '[AP]',
    name: 'Autopilot',
    description: 'Write "autopilot", "cruise control", "coasting", "drifting along", "on rails" in any entry',
    unlockMessage: '↳ Autopilot is fine for a stretch. Just check the heading now and then. [AP]',
    rarity: 'rare',
    category: 'word_turn',
  },

  beacon_lit: {
    id: 'beacon_lit',
    symbol: '·))',
    name: 'Beacon',
    description: 'Write "beacon", "transponder", "mayday", "sos", "ping me" in any entry',
    unlockMessage: '↳ You sent a signal. Asking for company is navigation, not failure. ·))',
    rarity: 'rare',
    category: 'word_turn',
  },

  pilots_log: {
    id: 'pilots_log',
    symbol: '[LOG]>',
    name: 'Pilot\'s Log',
    description: 'Write "pilot\'s log", "captain\'s log", "ship\'s log", "log entry", "stardate" in any entry',
    unlockMessage: '↳ Stardate: today. The log exists so future-you can see how the trip went. [LOG]>',
    rarity: 'rare',
    category: 'word_turn',
  },

  jump_drive: {
    id: 'jump_drive',
    symbol: '»»»',
    name: 'Jump Drive',
    description: 'Write "jump drive", "hyperspace", "warp speed", "lightspeed", "ftl" in any entry',
    unlockMessage: '↳ Some days you cover a year\'s distance. Rest afterwards. The drive needs cooling. »»»',
    rarity: 'epic',
    category: 'word_turn',
  },

  hull_repair: {
    id: 'hull_repair',
    symbol: '[+]',
    name: 'Hull Repair',
    description: 'Write "hull breach", "hull repair", "patch the hull", "damage report", "repairs" in any entry',
    unlockMessage: '↳ Damage report: survivable. Patch now, refit later. Both count. [+]',
    rarity: 'epic',
    category: 'word_turn',
  },

  star_chart: {
    id: 'star_chart',
    symbol: '*·*',
    name: 'Star Chart',
    description: 'Write "star chart", "plot a course", "course correction", "new heading", "navigation" in any entry',
    unlockMessage: '↳ A small course correction now saves a planet-sized miss later. *·*',
    rarity: 'epic',
    category: 'word_turn',
  },

  star_trek_day: {
    id: 'star_trek_day',
    symbol: '▲·9/8',
    name: 'Star Trek Day',
    description: 'Check in on Sep 8 (Star Trek premiered, 1966)',
    unlockMessage: '↳ Sep 8, 1966. A future where the crew looks after each other. Infinite diversity, infinite combinations. ▲·9/8',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  asteroid_day: {
    id: 'asteroid_day',
    symbol: '◦·6/30',
    name: 'Asteroid Day',
    description: 'Check in on Jun 30 (Tunguska, 1908; UN International Asteroid Day)',
    unlockMessage: '↳ Jun 30. Look up. Some risks can be spotted early and deflected. ◦·6/30',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  apollo_launch_day: {
    id: 'apollo_launch_day',
    symbol: '↑·7/16',
    name: 'T-Minus Zero',
    description: 'Check in on Jul 16 (Apollo 11 launched, 1969)',
    unlockMessage: '↳ Jul 16, 1969. Four days to the Moon. One small step first: the countdown. ↑·7/16',
    rarity: 'legendary',
    category: 'calendar_easter_egg',
  },

  starport_session: {
    id: 'starport_session',
    symbol: '[=|=]x3',
    name: 'Starport Session',
    description: 'Write 3 or more Starport words in a single journal entry',
    unlockMessage: '↳ Dock, refuel, check the manifest. A whole port call in one entry. [=|=]x3',
    rarity: 'rare',
    category: 'behavioral',
  },

  docked_week: {
    id: 'docked_week',
    symbol: '[=|=] 7d',
    name: 'Seven Days Docked',
    description: '7 consecutive daily check-ins',
    unlockMessage: '↳ Seven nights on station. The crew knows your name. [=|=] 7d',
    rarity: 'rare',
    category: 'behavioral',
  },

  night_watch_log: {
    id: 'night_watch_log',
    symbol: '☾ 03:00',
    name: 'Night Watch',
    description: 'Check in between 3:00 and 4:59 AM local time',
    unlockMessage: '↳ Graveyard shift. Quiet decks, blinking lights. Someone has to keep watch. ☾ 03:00',
    rarity: 'epic',
    category: 'behavioral',
  },

  starport_entry: {
    id: 'starport_entry',
    symbol: '[S]',
    name: 'Starport Entry',
    description: 'Any 1 Word Turn v52 badge earned',
    unlockMessage: '↳ The bay doors are open. [S]',
    rarity: 'common',
    category: 'achievement_rpg',
  },

  starport_class: {
    id: 'starport_class',
    symbol: '[S][S]',
    name: 'Starport Class',
    description: 'Any 10 Word Turn v52 badges earned',
    unlockMessage: '↳ Ten kinds of port call in the logbook. [S][S]',
    rarity: 'uncommon',
    category: 'achievement_rpg',
  },

  starport_complete: {
    id: 'starport_complete',
    symbol: '[S][S][S]',
    name: 'Starport Complete',
    description: 'All 12 Word Turn v52 badges earned',
    unlockMessage: '↳ Dock to departure: the full turnaround. [S][S][S]',
    rarity: 'rare',
    category: 'achievement_rpg',
  },

  flight_plan_arc: {
    id: 'flight_plan_arc',
    symbol: '▲◦↑',
    name: 'The Flight Plan Arc',
    description: 'starport_complete AND all 3 Calendar v50 badges',
    unlockMessage: '↳ Star Trek, the asteroid belt and the Moon launch: your calendar is charted. ▲◦↑',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  crew_arc: {
    id: 'crew_arc',
    symbol: '[S]··[=|=]',
    name: 'The Crew Arc',
    description: 'starport_class AND docked_week AND cadet_tier',
    unlockMessage: '↳ Words, a week on station and six weeks aboard. You are crew now. [S]··[=|=]',
    rarity: 'epic',
    category: 'achievement_rpg',
  },

  starport_opus: {
    id: 'starport_opus',
    symbol: '[S]·∞·*',
    name: 'The Starport Opus',
    description: 'starport_complete AND starport_session AND captain_tier',
    unlockMessage: '↳ A year of port calls. The station runs on your schedule. [S]·∞·*',
    rarity: 'mythic',
    category: 'achievement_rpg',
  },

  cadet_tier: {
    id: 'cadet_tier',
    symbol: '★ 45',
    name: 'Cadet',
    description: '45 distinct check-in days',
    unlockMessage: '↳ Forty-five days. You know where the airlocks are. ★ 45',
    rarity: 'rare',
    category: 'mastery_tier',
  },

  pilot_tier: {
    id: 'pilot_tier',
    symbol: '★★ 180',
    name: 'Pilot',
    description: '180 distinct check-in days',
    unlockMessage: '↳ Half a year of flight hours. Your hands know the controls. ★★ 180',
    rarity: 'epic',
    category: 'mastery_tier',
  },

  captain_tier: {
    id: 'captain_tier',
    symbol: '★★★ 365',
    name: 'Captain',
    description: '365 distinct check-in days',
    unlockMessage: '↳ A year of days. The chair fits. ★★★ 365',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  long_haul_60: {
    id: 'long_haul_60',
    symbol: '»» 60d',
    name: 'Long Haul',
    description: '60 consecutive daily check-ins',
    unlockMessage: '↳ Sixty days on the long haul. Supplies holding. Crew steady. »» 60d',
    rarity: 'legendary',
    category: 'mastery_tier',
  },

  dont_panic: {
    id: 'dont_panic',
    symbol: 'DON\'T PANIC',
    hidden: true,
    name: 'Don\'t Panic',
    description: 'Write "don\'t panic", "hitchhiker", "babel fish", "towel day", "mostly harmless" in any entry',
    unlockMessage: '↳ Large friendly letters on the cover. Good advice for a Tuesday. Bring a towel. DON\'T PANIC',
    rarity: 'legendary',
    category: 'secret_boss',
  },

  make_it_so: {
    id: 'make_it_so',
    symbol: 'ENGAGE',
    hidden: true,
    name: 'Make It So',
    description: 'Write "make it so", "engage", "beam me up", "set phasers", "live long and prosper" in any entry',
    unlockMessage: '↳ Decision made, crew aligned, course set. Engage. ENGAGE',
    rarity: 'mythic',
    category: 'secret_boss',
  },

  kessel_run: {
    id: 'kessel_run',
    symbol: '12 PARSECS',
    hidden: true,
    name: 'Kessel Run',
    description: 'Write "kessel run", "millennium falcon", "never tell me the odds", "it\'s a trap" in any entry',
    unlockMessage: '↳ Less than twelve parsecs, rough landing, good company. Never tell me the odds. 12 PARSECS',
    rarity: 'mythic',
    category: 'secret_boss',
  },

}

// Default separator when no badges earned yet
export const DEFAULT_SEPARATOR = '•'

// Progression arrow used across the badge UI
export const PROGRESSION_ARROW = '→'

// Sub-item indicator for hierarchical display
export const SUB_INDICATOR = '↳'

/**
 * Get user's preferred badge theme
 */
export function getBadgeTheme(): BadgeTheme {
  if (typeof window === 'undefined') return 'water'

  try {
    const stored = localStorage.getItem('badge_theme')
    return (stored === 'architecture' ? 'architecture' : 'water') as BadgeTheme
  } catch (e) {
    return 'water'
  }
}

/**
 * Set user's preferred badge theme
 */
export function setBadgeTheme(theme: BadgeTheme): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem('badge_theme', theme)
    syncBadgesToServer()
  } catch (e) {
    console.warn('Failed to set badge theme:', e)
  }
}

/**
 * Get earned badges from localStorage
 * Format: comma-separated badge IDs
 */
export function getEarnedBadges(): BadgeType[] {
  if (typeof window === 'undefined') return []

  try {
    const stored = localStorage.getItem('earned_badges')
    if (!stored) return []

    return stored.split(',').filter(Boolean) as BadgeType[]
  } catch (e) {
    console.warn('Failed to get earned badges:', e)
    return []
  }
}

/**
 * Save earned badges to localStorage
 */
export function saveEarnedBadges(badges: BadgeType[]): void {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem('earned_badges', badges.join(','))
  } catch (e) {
    console.warn('Failed to save earned badges:', e)
  }
}

/**
 * Check if a badge is earned
 */
export function hasBadge(badgeId: BadgeType): boolean {
  return getEarnedBadges().includes(badgeId)
}

// Simple lock to prevent race conditions in multi-tab scenarios
let awardingBadge = false

/**
 * Award a new badge (returns true if newly earned)
 */
export function awardBadge(badgeId: BadgeType): boolean {
  // Prevent race conditions
  if (awardingBadge) {
    console.warn('Badge award in progress, skipping duplicate request')
    return false
  }

  try {
    awardingBadge = true

    const earned = getEarnedBadges()
    if (earned.includes(badgeId)) return false

    earned.push(badgeId)
    saveEarnedBadges(earned)

    queueBadgeUnlock(badgeId)
    syncBadgesToServer([badgeId])

    return true
  } finally {
    awardingBadge = false
  }
}

/**
 * Queue badge unlock to show in next Memory widget appearance
 */
function queueBadgeUnlock(badgeId: BadgeType): void {
  if (typeof window === 'undefined') return

  try {
    const queued = localStorage.getItem('badge_unlock_queue') || ''
    const queue = queued ? queued.split(',') : []

    if (!queue.includes(badgeId)) {
      queue.push(badgeId)
      localStorage.setItem('badge_unlock_queue', queue.join(','))
    }
  } catch (e) {
    console.warn('Failed to queue badge unlock:', e)
  }
}

/**
 * Get next badge unlock to display (and remove from queue)
 * Returns badge with theme-appropriate message
 */
export function getNextBadgeUnlock(): { badge: Badge; unlockMessage: string; symbol: string; name: string } | null {
  if (typeof window === 'undefined') return null

  try {
    const queued = localStorage.getItem('badge_unlock_queue') || ''
    const queue = queued ? queued.split(',').filter(Boolean) : []

    if (queue.length === 0) return null

    const badgeId = queue.shift() as BadgeType
    localStorage.setItem('badge_unlock_queue', queue.join(','))

    // Validate badge ID exists
    const badge = BADGES[badgeId]
    if (!badge) {
      console.warn('Invalid badge ID in queue:', badgeId)
      return null
    }

    // Get theme-appropriate message and symbol
    const theme = getBadgeTheme()
    const unlockMessage = theme === 'water'
      ? (badge.waterUnlockMessage ?? badge.unlockMessage)
      : (badge.architectureUnlockMessage ?? badge.unlockMessage)
    const symbol = theme === 'water'
      ? (badge.waterSymbol ?? badge.symbol)
      : (badge.architectureSymbol ?? badge.symbol)
    const name = theme === 'water'
      ? (badge.waterName ?? badge.name)
      : (badge.architectureName ?? badge.name)

    return { badge, unlockMessage, symbol, name }
  } catch (e) {
    console.warn('Failed to get next badge unlock:', e)
    return null
  }
}

/**
 * Get current level symbol based on streak
 * Returns the highest milestone badge symbol earned (theme-specific)
 */
export function getLevelSymbol(streak: number, theme?: BadgeTheme): string {
  const badgeTheme = theme || getBadgeTheme()

  const milestones: Array<[number, BadgeType]> = [
    [365, 'milestone_365'],
    [180, 'milestone_180'],
    [100, 'milestone_100'],
    [90,  'milestone_90'],
    [60,  'milestone_60'],
    [50,  'milestone_50'],
    [30,  'milestone_30'],
    [21,  'milestone_21'],
    [14,  'milestone_14'],
    [7,   'milestone_7'],
  ]

  for (const [days, id] of milestones) {
    if (streak >= days) {
      const badge = BADGES[id]
      return badgeTheme === 'water'
        ? (badge.waterSymbol ?? badge.symbol)
        : (badge.architectureSymbol ?? badge.symbol)
    }
  }
  return '' // No level yet → awaiting first milestone
}

/**
 * Get current level name based on streak (theme-specific)
 */
export function getLevelName(streak: number, theme?: BadgeTheme): string {
  const badgeTheme = theme || getBadgeTheme()

  const milestones: Array<[number, BadgeType]> = [
    [365, 'milestone_365'],
    [180, 'milestone_180'],
    [100, 'milestone_100'],
    [90,  'milestone_90'],
    [60,  'milestone_60'],
    [50,  'milestone_50'],
    [30,  'milestone_30'],
    [21,  'milestone_21'],
    [14,  'milestone_14'],
    [7,   'milestone_7'],
  ]

  for (const [days, id] of milestones) {
    if (streak >= days) {
      const badge = BADGES[id]
      return badgeTheme === 'water'
        ? (badge.waterName ?? badge.name)
        : (badge.architectureName ?? badge.name)
    }
  }
  return '' // No level yet
}

/**
 * Capitalize first letter of each word
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1)
}

/**
 * Join array with · separator and capitalize each word
 */
export function joinWithDots(items: string[]): string {
  if (items.length === 0) return ''
  return items.map(capitalize).join(' · ')
}

/**
 * Format badge progression display with arrows
 * e.g. "∘ → ≈ → ≋" or "├─ → ╞═╡ → ║·║"
 */
export function getBadgeProgressionDisplay(theme?: BadgeTheme): string {
  const badgeTheme = theme || getBadgeTheme()
  const milestones = ['milestone_7', 'milestone_30', 'milestone_100'] as const

  return milestones
    .map(id => badgeTheme === 'water' ? BADGES[id].waterSymbol : BADGES[id].architectureSymbol)
    .join(' → ')
}

/**
 * Calculate which milestone badges should be awarded based on streak
 * This is called periodically or after significant events
 */
export async function checkAndAwardBadges(): Promise<BadgeType[]> {
  const newBadges: BadgeType[] = []

  try {
    // Fetch user stats from API
    const response = await fetch('/api/user-stats')
    if (!response.ok) return newBadges

    // Parse JSON safely
    let stats
    try {
      stats = await response.json()
    } catch (parseError) {
      console.warn('Failed to parse user stats response:', parseError)
      return newBadges
    }

    // Validate stats object
    if (!stats || typeof stats.streak !== 'number') {
      console.warn('Invalid stats response:', stats)
      return newBadges
    }

    // Check milestone badges: full progression ∘ → ∘∘ → ∘≈ → ≈ → ≈∘ → ≈≈ → ≋∘ → ≋ → ≋≋ → ≋≋≋
    const streakMilestones: Array<[number, BadgeType]> = [
      [7,   'milestone_7'],
      [14,  'milestone_14'],
      [21,  'milestone_21'],
      [30,  'milestone_30'],
      [50,  'milestone_50'],
      [60,  'milestone_60'],
      [90,  'milestone_90'],
      [100, 'milestone_100'],
      [180, 'milestone_180'],
      [365, 'milestone_365'],
    ]
    for (const [days, id] of streakMilestones) {
      if (stats.streak >= days && !hasBadge(id)) {
        if (awardBadge(id)) newBadges.push(id)
      }
    }

    // Mastery tier: memory answer milestones
    if (typeof stats.totalAnswers === 'number') {
      if (stats.totalAnswers >= 500 && !hasBadge('commander_data')) {
        if (awardBadge('commander_data')) newBadges.push('commander_data')
      }
      // Achievement RPG v3
      if (stats.totalAnswers >= 10 && !hasBadge('first_signal')) {
        if (awardBadge('first_signal')) newBadges.push('first_signal')
      }
      // Achievement RPG v2
      if (stats.totalAnswers >= 100 && !hasBadge('signal_keeper')) {
        if (awardBadge('signal_keeper')) newBadges.push('signal_keeper')
      }
    }

    // Mastery tier: level milestone
    if (typeof stats.level === 'number') {
      if (stats.level >= 90 && !hasBadge('sage_mode')) {
        if (awardBadge('sage_mode')) newBadges.push('sage_mode')
      }
    }

    // Mastery v4/v5: total check-ins
    if (typeof stats.totalCheckIns === 'number') {
      if (stats.totalCheckIns >= 2000 && !hasBadge('interstellar')) {
        if (awardBadge('interstellar')) newBadges.push('interstellar')
      }
      if (stats.totalCheckIns >= 3000 && !hasBadge('epoch_operator')) {
        if (awardBadge('epoch_operator')) newBadges.push('epoch_operator')
      }
    }

    // Mastery v4: distinct badge types earned
    const earnedCount = getEarnedBadges().length
    if (earnedCount >= 100 && !hasBadge('signal_master')) {
      if (awardBadge('signal_master')) newBadges.push('signal_master')
    }

    // Mastery v5: all Time v1 badges collected
    const timeV1Badges: BadgeType[] = ['night_owl', 'early_bird', 'mirror_hour', 'midnight_sigil']
    if (timeV1Badges.every(b => hasBadge(b)) && !hasBadge('time_collector')) {
      if (awardBadge('time_collector')) newBadges.push('time_collector')
    }

    // Word-turn badge type counts (earned word_turn category badges)
    const earned = getEarnedBadges()
    const wordTurnCount = earned.filter(id => BADGES[id]?.category === 'word_turn').length
    if (wordTurnCount >= 20 && !hasBadge('word_weaver')) {
      if (awardBadge('word_weaver')) newBadges.push('word_weaver')
    }
    if (wordTurnCount >= 30 && !hasBadge('word_master')) {
      if (awardBadge('word_master')) newBadges.push('word_master')
    }
    if (wordTurnCount >= 30 && !hasBadge('word_collector')) {
      if (awardBadge('word_collector')) newBadges.push('word_collector')
    }

    // Achievement RPG v3: intention entries
    if (typeof stats.totalIntentions === 'number') {
      if (stats.totalIntentions >= 10 && !hasBadge('planner_class')) {
        if (awardBadge('planner_class')) newBadges.push('planner_class')
      }
      // Achievement RPG v2
      if (stats.totalIntentions >= 25 && !hasBadge('inner_compass')) {
        if (awardBadge('inner_compass')) newBadges.push('inner_compass')
      }
    }

    // Achievement RPG v2: journal entries
    if (typeof stats.totalJournalEntries === 'number') {
      if (stats.totalJournalEntries >= 50 && !hasBadge('truth_forge')) {
        if (awardBadge('truth_forge')) newBadges.push('truth_forge')
      }
    }

    // Achievement RPG v3: mood entries
    if (typeof stats.totalMoodEntries === 'number') {
      if (stats.totalMoodEntries >= 30 && !hasBadge('mood_master')) {
        if (awardBadge('mood_master')) newBadges.push('mood_master')
      }
    }

    // Achievement RPG v3: self-care entries
    if (typeof stats.totalSelfCareEntries === 'number') {
      if (stats.totalSelfCareEntries >= 25 && !hasBadge('body_keeper')) {
        if (awardBadge('body_keeper')) newBadges.push('body_keeper')
      }
    }

    // Achievement RPG v3: chat messages
    if (typeof stats.totalChatMessages === 'number') {
      if (stats.totalChatMessages >= 50 && !hasBadge('community_builder')) {
        if (awardBadge('community_builder')) newBadges.push('community_builder')
      }
    }

    // Mastery v5: memory answers on distinct calendar days
    if (typeof stats.memoryDaysCount === 'number') {
      if (stats.memoryDaysCount >= 30 && !hasBadge('memory_keeper_30')) {
        if (awardBadge('memory_keeper_30')) newBadges.push('memory_keeper_30')
      }
    }

    // Secret Boss v5: five years account age
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signup = new Date(stats.signupDate)
      const now = new Date()
      const yearsElapsed = (now.getTime() - signup.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsElapsed >= 5 && !hasBadge('five_years')) {
        if (awardBadge('five_years')) newBadges.push('five_years')
      }
      // Mastery v15: crucible_keeper_age — 4+ years
      if (yearsElapsed >= 4 && !hasBadge('crucible_keeper_age')) {
        if (awardBadge('crucible_keeper_age')) newBadges.push('crucible_keeper_age')
      }
    }

    // Achievement RPG v13 — Alchemist Class
    const alchemistV12Badges: BadgeType[] = [
      'transmutation_event', 'crucible_forged', 'distillation_complete', 'catalyst_detected',
      'alloy_formed', 'sublimation_signal', 'prima_materia_word', 'magnum_opus',
      'elixir_found', 'chrysalis_state', 'refinement_active', 'annealed',
    ]
    const alchemistEarned = alchemistV12Badges.filter(b => hasBadge(b))
    if (alchemistEarned.length >= 1 && !hasBadge('alchemist_entry')) {
      if (awardBadge('alchemist_entry')) newBadges.push('alchemist_entry')
    }
    if (alchemistEarned.length >= 5 && !hasBadge('alchemist_class')) {
      if (awardBadge('alchemist_class')) newBadges.push('alchemist_class')
    }
    const alchemistComplete = alchemistEarned.length >= 12
    if (alchemistComplete && !hasBadge('alchemist_complete')) {
      if (awardBadge('alchemist_complete')) newBadges.push('alchemist_complete')
    }

    // opus_magnum_badge: alchemist_complete + great_work_sequence
    if (alchemistComplete && hasBadge('great_work_sequence') && !hasBadge('opus_magnum_badge')) {
      if (awardBadge('opus_magnum_badge')) newBadges.push('opus_magnum_badge')
    }

    // philosopher_stone_arch: alchemist_complete + all 3 Calendar v12 badges
    const calendarV12Badges: BadgeType[] = ['bard_signal', 'autumn_code', 'tranquility_base']
    if (alchemistComplete && calendarV12Badges.every(b => hasBadge(b)) && !hasBadge('philosopher_stone_arch')) {
      if (awardBadge('philosopher_stone_arch')) newBadges.push('philosopher_stone_arch')
    }

    // twelve_engines_arc: at least 1 badge from each of Word Turn engines v1–v12
    const engineRepresentatives: BadgeType[] = [
      'ritual_keeper',         // v1
      'reboot_sequence',       // v2
      'dead_reckoning_word',   // v11 (navigator)
      'launch_confirmed',      // v14 (starship)
      'transmutation_event',   // v12 (alchemist)
    ]
    // Full check across all 12 engines using category detection
    const wordTurnBadges = getEarnedBadges().filter(id => BADGES[id]?.category === 'word_turn')
    // Badge IDs that represent each engine presence (representative first badge per engine)
    const engineOnePresent    = ['ritual_keeper','breath_anchor','ocean_wave','lot_signal','cosmo_detected'].some(b => hasBadge(b as BadgeType))
    const engineTwoPresent    = ['reboot_sequence','glitch_detected','quantum_state','neural_link','cosmo_detected'].some(b => hasBadge(b as BadgeType))
    const engineThreePresent  = ['drift_mode','anchor_found','tide_keeper','deep_dive','shore_call'].some(b => hasBadge(b as BadgeType))
    const engineFourPresent   = ['dream_sequence','echo_chamber','void_walker','static_cleared','signal_lost'].some(b => hasBadge(b as BadgeType))
    const engineFivePresent   = ['solar_flare','lunar_cycle','stellar_drift','nova_burst','cosmic_ray'].some(b => hasBadge(b as BadgeType))
    const engineSixPresent    = ['debug_mode','stack_overflow','merge_conflict','deploy_complete','rollback_initiated'].some(b => hasBadge(b as BadgeType))
    const engineSevenPresent  = ['morning_mission','sustained_transmission','rapid_orbit'].some(b => hasBadge(b as BadgeType))
    const engineEightPresent  = ['beacon_active','signal_burst','frequency_locked'].some(b => hasBadge(b as BadgeType))
    const engineNinePresent   = ['path_finder','waypoint_reached','compass_true'].some(b => hasBadge(b as BadgeType))
    const engineTenPresent    = ['code_complete','runtime_stable','system_clear'].some(b => hasBadge(b as BadgeType))
    const engineElevenPresent = ['dead_reckoning_word','terra_incognita','true_north'].some(b => hasBadge(b as BadgeType))
    const engineTwelvePresent = alchemistEarned.length >= 1

    const allTwelveEngines = [
      engineOnePresent, engineTwoPresent, engineThreePresent, engineFourPresent,
      engineFivePresent, engineSixPresent, engineSevenPresent, engineEightPresent,
      engineNinePresent, engineTenPresent, engineElevenPresent, engineTwelvePresent,
    ].every(Boolean)

    if (allTwelveEngines && !hasBadge('twelve_engines_arc')) {
      if (awardBadge('twelve_engines_arc')) newBadges.push('twelve_engines_arc')
    }

    // Mastery v15: prima_materia_keeper — 300+ distinct calendar days with check-in
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 300 && !hasBadge('prima_materia_keeper')) {
        if (awardBadge('prima_materia_keeper')) newBadges.push('prima_materia_keeper')
      }
    }

    // Mastery v15: masterwork — 20,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 20000 && !hasBadge('masterwork')) {
        if (awardBadge('masterwork')) newBadges.push('masterwork')
      }
    }

    // Mastery v15: thirteen_tongues — 1 badge from each of all 13 Word Turn engines
    // (v12 Alchemist is engine 12; v13 Oracle is engine 13)
    const engineThirteenPresent = [
      'first_code', 'leet_hour', 'quad_signal',
    ].some(b => hasBadge(b as BadgeType)) || wordTurnBadges.some(b =>
      BADGES[b]?.name?.toLowerCase().includes('oracle')
    )
    if (allTwelveEngines && engineThirteenPresent && !hasBadge('thirteen_tongues')) {
      if (awardBadge('thirteen_tongues')) newBadges.push('thirteen_tongues')
    }

    // ── v16 Quantum Library — Achievement RPG v14 ─────────────────────────────
    const quantumV16Badges: BadgeType[] = [
      'entanglement_signal', 'singularity_gate', 'matrix_signal', 'cortex_online',
      'hologram_projection', 'uplink_active', 'grid_secured', 'override_sequence',
      'clone_signal', 'bandwidth_open', 'synthetic_awareness', 'cypher_unlocked',
    ]
    const quantumEarned = quantumV16Badges.filter(b => hasBadge(b))

    if (quantumEarned.length >= 1 && !hasBadge('quantum_entry')) {
      if (awardBadge('quantum_entry')) newBadges.push('quantum_entry')
    }
    if (quantumEarned.length >= 5 && !hasBadge('quantum_class')) {
      if (awardBadge('quantum_class')) newBadges.push('quantum_class')
    }
    const quantumComplete = quantumEarned.length >= 12
    if (quantumComplete && !hasBadge('quantum_complete')) {
      if (awardBadge('quantum_complete')) newBadges.push('quantum_complete')
    }

    // entangled_opus: quantum_complete + library_run
    if (quantumComplete && hasBadge('library_run') && !hasBadge('entangled_opus')) {
      if (awardBadge('entangled_opus')) newBadges.push('entangled_opus')
    }

    // library_arc: quantum_complete + all 3 Calendar v13 badges
    const calendarV13Badges: BadgeType[] = ['tolkien_gate', 'asimov_signal', 'bloomsday']
    if (quantumComplete && calendarV13Badges.every(b => hasBadge(b)) && !hasBadge('library_arc')) {
      if (awardBadge('library_arc')) newBadges.push('library_arc')
    }

    // sixteen_engines_arc: 1 badge from each Word Turn v1–v16
    const engineSixteenPresent = quantumEarned.length >= 1
    const allSixteenEngines = allTwelveEngines && engineThirteenPresent && engineSixteenPresent
    if (allSixteenEngines && !hasBadge('sixteen_engines_arc')) {
      if (awardBadge('sixteen_engines_arc')) newBadges.push('sixteen_engines_arc')
    }

    // Mastery v16: terminal_elder — 400+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 400 && !hasBadge('terminal_elder')) {
        if (awardBadge('terminal_elder')) newBadges.push('terminal_elder')
      }
    }

    // Mastery v16: grand_librarian — 25,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 25000 && !hasBadge('grand_librarian')) {
        if (awardBadge('grand_librarian')) newBadges.push('grand_librarian')
      }
    }

    // Mastery v16: system_architect_age — Account age ≥ 6 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupAge = new Date(stats.signupDate)
      const yearsAge = (new Date().getTime() - signupAge.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsAge >= 6 && !hasBadge('system_architect_age')) {
        if (awardBadge('system_architect_age')) newBadges.push('system_architect_age')
      }
    }

    // Mastery v16: sixteen_tongues — 1 badge from all 16 Word Turn engines
    if (allSixteenEngines && !hasBadge('sixteen_tongues')) {
      if (awardBadge('sixteen_tongues')) newBadges.push('sixteen_tongues')
    }

    // ── v17 Neon Arcade — Achievement RPG v15 ────────────────────────────────
    const neonV17Badges: BadgeType[] = [
      'neon_alive', 'combo_keeper', 'highscore_day', 'freeplay_mode',
      'extralife_log', 'speedrun_focus', 'side_quest_filed', 'surge_detected',
      'cartridge_nostalgia', 'continue_signal', 'joystick_held', 'checkpoint_saved',
    ]
    const neonEarned = neonV17Badges.filter(b => hasBadge(b))

    if (neonEarned.length >= 1 && !hasBadge('arcade_entry')) {
      if (awardBadge('arcade_entry')) newBadges.push('arcade_entry')
    }
    if (neonEarned.length >= 5 && !hasBadge('arcade_class')) {
      if (awardBadge('arcade_class')) newBadges.push('arcade_class')
    }
    const arcadeComplete = neonEarned.length >= 12
    if (arcadeComplete && !hasBadge('arcade_complete')) {
      if (awardBadge('arcade_complete')) newBadges.push('arcade_complete')
    }

    // neon_opus: arcade_complete + arcade_run
    if (arcadeComplete && hasBadge('arcade_run') && !hasBadge('neon_opus')) {
      if (awardBadge('neon_opus')) newBadges.push('neon_opus')
    }

    // neon_arc: arcade_complete + all 3 Calendar v15 badges
    const calendarV15Badges: BadgeType[] = ['tetris_day', 'zelda_day', 'pac_man_day']
    if (arcadeComplete && calendarV15Badges.every(b => hasBadge(b)) && !hasBadge('neon_arc')) {
      if (awardBadge('neon_arc')) newBadges.push('neon_arc')
    }

    // seventeen_engines_arc: 1 badge from each Word Turn v1–v17
    const engineSeventeenPresent = neonEarned.length >= 1
    const allSeventeenEngines = allSixteenEngines && engineSeventeenPresent
    if (allSeventeenEngines && !hasBadge('seventeen_engines_arc')) {
      if (awardBadge('seventeen_engines_arc')) newBadges.push('seventeen_engines_arc')
    }

    // Mastery v17: pixel_veteran — 500+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 500 && !hasBadge('pixel_veteran')) {
        if (awardBadge('pixel_veteran')) newBadges.push('pixel_veteran')
      }
    }

    // Mastery v17: master_of_the_board — 40,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 40000 && !hasBadge('master_of_the_board')) {
        if (awardBadge('master_of_the_board')) newBadges.push('master_of_the_board')
      }
    }

    // Mastery v17: long_run_operator — Account age ≥ 8 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupLong = new Date(stats.signupDate)
      const yearsLong = (new Date().getTime() - signupLong.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsLong >= 8 && !hasBadge('long_run_operator')) {
        if (awardBadge('long_run_operator')) newBadges.push('long_run_operator')
      }
    }

    // Mastery v17: seventeen_tongues — 1 badge from all 17 Word Turn engines
    if (allSeventeenEngines && !hasBadge('seventeen_tongues')) {
      if (awardBadge('seventeen_tongues')) newBadges.push('seventeen_tongues')
    }

    // ── v18 Midnight Radio — Achievement RPG v16 ─────────────────────────────
    const radioV18Badges: BadgeType[] = [
      'frequency_held', 'broadcast_live', 'wavelength_match', 'antenna_raised',
      'reception_strong', 'transmission_sent', 'tuned_in', 'channel_open',
      'carrier_active', 'amplitude_rising', 'interference_noted', 'modulation_set',
    ]
    const radioEarned = radioV18Badges.filter(b => hasBadge(b))

    if (radioEarned.length >= 1 && !hasBadge('radio_entry')) {
      if (awardBadge('radio_entry')) newBadges.push('radio_entry')
    }
    if (radioEarned.length >= 5 && !hasBadge('radio_class')) {
      if (awardBadge('radio_class')) newBadges.push('radio_class')
    }
    const radioComplete = radioEarned.length >= 12
    if (radioComplete && !hasBadge('radio_complete')) {
      if (awardBadge('radio_complete')) newBadges.push('radio_complete')
    }

    // broadcast_opus: radio_complete + signal_peak
    if (radioComplete && hasBadge('signal_peak') && !hasBadge('broadcast_opus')) {
      if (awardBadge('broadcast_opus')) newBadges.push('broadcast_opus')
    }

    // signal_arc: radio_complete + all 3 Calendar v16 badges
    const calendarV16Badges: BadgeType[] = ['sputnik_day', 'arecibo_day', 'pioneer_plaque']
    if (radioComplete && calendarV16Badges.every(b => hasBadge(b)) && !hasBadge('signal_arc')) {
      if (awardBadge('signal_arc')) newBadges.push('signal_arc')
    }

    // eighteen_engines_arc: 1 badge from each Word Turn v1–v18
    const engineEighteenPresent = radioEarned.length >= 1
    const allEighteenEngines = allSeventeenEngines && engineEighteenPresent
    if (allEighteenEngines && !hasBadge('eighteen_engines_arc')) {
      if (awardBadge('eighteen_engines_arc')) newBadges.push('eighteen_engines_arc')
    }

    // Mastery v18: signal_tower — 600+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 600 && !hasBadge('signal_tower')) {
        if (awardBadge('signal_tower')) newBadges.push('signal_tower')
      }
    }

    // Mastery v18: grand_broadcaster — 60,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 60000 && !hasBadge('grand_broadcaster')) {
        if (awardBadge('grand_broadcaster')) newBadges.push('grand_broadcaster')
      }
    }

    // Mastery v18: transmission_age — Account age ≥ 10 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupTx = new Date(stats.signupDate)
      const yearsTx = (new Date().getTime() - signupTx.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsTx >= 10 && !hasBadge('transmission_age')) {
        if (awardBadge('transmission_age')) newBadges.push('transmission_age')
      }
    }

    // Mastery v18: eighteen_frequencies — 1 badge from all 18 Word Turn engines
    if (allEighteenEngines && !hasBadge('eighteen_frequencies')) {
      if (awardBadge('eighteen_frequencies')) newBadges.push('eighteen_frequencies')
    }

    // ── v19 — THE BIO-TERMINAL ─────────────────────────────────────────────────
    const bioV19Badges: BadgeType[] = [
      'pulse_signal', 'cortisol_log', 'circadian_gate', 'rem_active',
      'dopamine_loop', 'serotonin_wave', 'neuroplastic', 'vagal_anchor',
      'cortex_engaged', 'endorphin_run', 'rhythm_locked', 'homeostasis',
    ]
    const bioEarned = bioV19Badges.filter(b => hasBadge(b))

    if (bioEarned.length >= 1 && !hasBadge('bio_entry')) {
      if (awardBadge('bio_entry')) newBadges.push('bio_entry')
    }
    if (bioEarned.length >= 5 && !hasBadge('bio_class')) {
      if (awardBadge('bio_class')) newBadges.push('bio_class')
    }
    const bioComplete = bioEarned.length >= 12
    if (bioComplete && !hasBadge('bio_complete')) {
      if (awardBadge('bio_complete')) newBadges.push('bio_complete')
    }

    // bio_opus: bio_complete + bio_session
    if (bioComplete && hasBadge('bio_session') && !hasBadge('bio_opus')) {
      if (awardBadge('bio_opus')) newBadges.push('bio_opus')
    }

    // neural_arc: bio_complete + all 3 Calendar v17 badges
    const calendarV17Badges: BadgeType[] = ['dna_day', 'brain_day', 'darwin_manuscript']
    if (bioComplete && calendarV17Badges.every(b => hasBadge(b)) && !hasBadge('neural_arc')) {
      if (awardBadge('neural_arc')) newBadges.push('neural_arc')
    }

    // nineteen_engines_arc: 1 badge from each Word Turn v1–v19
    const engineNineteenPresent = bioEarned.length >= 1
    const allNineteenEngines = allEighteenEngines && engineNineteenPresent
    if (allNineteenEngines && !hasBadge('nineteen_engines_arc')) {
      if (awardBadge('nineteen_engines_arc')) newBadges.push('nineteen_engines_arc')
    }

    // Mastery v19: long_signal — 700+ distinct calendar check-in days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 700 && !hasBadge('long_signal')) {
        if (awardBadge('long_signal')) newBadges.push('long_signal')
      }
    }

    // Mastery v19: body_of_work — 75,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 75000 && !hasBadge('body_of_work')) {
        if (awardBadge('body_of_work')) newBadges.push('body_of_work')
      }
    }

    // Mastery v19: decade_operator — Account age >= 10 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupBio = new Date(stats.signupDate)
      const yearsBio = (new Date().getTime() - signupBio.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsBio >= 10 && !hasBadge('decade_operator')) {
        if (awardBadge('decade_operator')) newBadges.push('decade_operator')
      }
    }

    // Mastery v19: nineteen_registers — 1 badge from all 19 Word Turn engines
    if (allNineteenEngines && !hasBadge('nineteen_registers')) {
      if (awardBadge('nineteen_registers')) newBadges.push('nineteen_registers')
    }

    // ── v20 — THE CODEX READER ────────────────────────────────────────────────
    const codexV20Badges: BadgeType[] = [
      'asimov_protocol', 'dune_path', 'matrix_jack', 'neuromancer_run',
      'hitchhiker_42', 'orwell_log', 'bradbury_ember', 'le_guin_left',
      'dick_dream', 'solaris_depth', 'octavia_seed', 'heinlein_grok',
    ]
    const codexV20Earned = codexV20Badges.filter(b => hasBadge(b))

    if (codexV20Earned.length >= 1 && !hasBadge('first_chapter')) {
      if (awardBadge('first_chapter')) newBadges.push('first_chapter')
    }
    if (codexV20Earned.length >= 5 && !hasBadge('trilogy_complete')) {
      if (awardBadge('trilogy_complete')) newBadges.push('trilogy_complete')
    }
    const libraryComplete = codexV20Earned.length >= 12
    if (libraryComplete && !hasBadge('library_complete')) {
      if (awardBadge('library_complete')) newBadges.push('library_complete')
    }

    // codex_opus: library_complete + reader_session
    if (libraryComplete && hasBadge('reader_session') && !hasBadge('codex_opus')) {
      if (awardBadge('codex_opus')) newBadges.push('codex_opus')
    }

    // grand_codex: library_complete + all 3 Calendar v18 badges
    const calendarV18Badges: BadgeType[] = ['asimov_birthday', 'tolkien_day', 'sagan_cosmos']
    if (libraryComplete && calendarV18Badges.every(b => hasBadge(b)) && !hasBadge('grand_codex')) {
      if (awardBadge('grand_codex')) newBadges.push('grand_codex')
    }

    // twenty_engines_arc: 1 badge from each Word Turn v1–v20
    const engineTwentyPresent = codexV20Earned.length >= 1
    const allTwentyEngines = allNineteenEngines && engineTwentyPresent
    if (allTwentyEngines && !hasBadge('twenty_engines_arc')) {
      if (awardBadge('twenty_engines_arc')) newBadges.push('twenty_engines_arc')
    }

    // Mastery v20: chapter_signal — 800+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 800 && !hasBadge('chapter_signal')) {
        if (awardBadge('chapter_signal')) newBadges.push('chapter_signal')
      }
    }

    // Mastery v20: word_of_worlds — 100,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 100000 && !hasBadge('word_of_worlds')) {
        if (awardBadge('word_of_worlds')) newBadges.push('word_of_worlds')
      }
    }

    // Mastery v20: elder_narrator — 1000+ memory answers + account age >= 5 years
    if (typeof stats.totalMemoryAnswers === 'number' && typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupElde = new Date(stats.signupDate)
      const yearsElde = (new Date().getTime() - signupElde.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (stats.totalMemoryAnswers >= 1000 && yearsElde >= 5 && !hasBadge('elder_narrator')) {
        if (awardBadge('elder_narrator')) newBadges.push('elder_narrator')
      }
    }

    // Mastery v20: twenty_registers — 1 badge from all 20 Word Turn engines
    if (allTwentyEngines && !hasBadge('twenty_registers')) {
      if (awardBadge('twenty_registers')) newBadges.push('twenty_registers')
    }

    // ── v21 — THE CYBERSPACE CODEX ────────────────────────────────────────────
    const cyberspaceV21Badges: BadgeType[] = [
      'matrix_code', 'cyberspace_open', 'grok_complete', 'ansible_link',
      'spice_flow', 'golden_path', 'solaris_call', 'foundation_key',
      'neuromancer_jack', 'replicant_wake', 'uplift_arc', 'left_hand',
    ]
    const cyberspaceV21Earned = cyberspaceV21Badges.filter(b => hasBadge(b))

    if (cyberspaceV21Earned.length >= 1 && !hasBadge('codex_entry')) {
      if (awardBadge('codex_entry')) newBadges.push('codex_entry')
    }
    if (cyberspaceV21Earned.length >= 5 && !hasBadge('codex_class')) {
      if (awardBadge('codex_class')) newBadges.push('codex_class')
    }
    const codexComplete = cyberspaceV21Earned.length >= 12
    if (codexComplete && !hasBadge('codex_complete')) {
      if (awardBadge('codex_complete')) newBadges.push('codex_complete')
    }

    // cyberspace_opus: codex_complete + codex_session
    if (codexComplete && hasBadge('codex_session') && !hasBadge('cyberspace_opus')) {
      if (awardBadge('cyberspace_opus')) newBadges.push('cyberspace_opus')
    }

    // sci_fi_arc: codex_complete + all 3 Calendar v19 badges
    const calendarV19Badges: BadgeType[] = ['asimov_day', 'dick_day', 'dune_day']
    if (codexComplete && calendarV19Badges.every(b => hasBadge(b)) && !hasBadge('sci_fi_arc')) {
      if (awardBadge('sci_fi_arc')) newBadges.push('sci_fi_arc')
    }

    // twenty_one_engines_arc: 1 badge from each Word Turn v1–v21
    const engineTwentyOnePresent = cyberspaceV21Earned.length >= 1
    const allTwentyOneEngines = allTwentyEngines && engineTwentyOnePresent
    if (allTwentyOneEngines && !hasBadge('twenty_one_engines_arc')) {
      if (awardBadge('twenty_one_engines_arc')) newBadges.push('twenty_one_engines_arc')
    }

    // Mastery v21: epic_reader — 800+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 800 && !hasBadge('epic_reader')) {
        if (awardBadge('epic_reader')) newBadges.push('epic_reader')
      }
    }

    // Mastery v21: thousand_pages — 100,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 100000 && !hasBadge('thousand_pages')) {
        if (awardBadge('thousand_pages')) newBadges.push('thousand_pages')
      }
    }

    // Mastery v21: first_edition — Account age >= 7 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupFE = new Date(stats.signupDate)
      const yearsFE = (new Date().getTime() - signupFE.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsFE >= 7 && !hasBadge('first_edition')) {
        if (awardBadge('first_edition')) newBadges.push('first_edition')
      }
    }

    // Mastery v21: twenty_one_registers — 1 badge from all 21 Word Turn engines
    if (allTwentyOneEngines && !hasBadge('twenty_one_registers')) {
      if (awardBadge('twenty_one_registers')) newBadges.push('twenty_one_registers')
    }

    // ── v32 (v22) — THE HERO'S JOURNEY ──────────────────────────────────────────
    const heroV22Badges: BadgeType[] = [
      'call_heard', 'threshold_crossed', 'mentor_arrived', 'ordeal_survived',
      'elixir_found', 'shadow_met', 'innermost_cave', 'shapeshifter',
      'herald_call', 'trickster_mode', 'ally_gained', 'return_road',
    ]
    const heroV22Earned = heroV22Badges.filter(b => hasBadge(b))

    if (heroV22Earned.length >= 1 && !hasBadge('quest_entry')) {
      if (awardBadge('quest_entry')) newBadges.push('quest_entry')
    }
    if (heroV22Earned.length >= 5 && !hasBadge('quest_class')) {
      if (awardBadge('quest_class')) newBadges.push('quest_class')
    }
    const questComplete = heroV22Earned.length >= 12
    if (questComplete && !hasBadge('quest_complete')) {
      if (awardBadge('quest_complete')) newBadges.push('quest_complete')
    }

    // hero_opus: quest_complete + hero_session
    if (questComplete && hasBadge('hero_session') && !hasBadge('hero_opus')) {
      if (awardBadge('hero_opus')) newBadges.push('hero_opus')
    }

    // monomyth_arc: quest_complete + all 3 Calendar v20 badges
    const calendarV20Badges: BadgeType[] = ['campbell_birthday', 'hobbit_day', 'odyssey_day']
    if (questComplete && calendarV20Badges.every(b => hasBadge(b)) && !hasBadge('monomyth_arc')) {
      if (awardBadge('monomyth_arc')) newBadges.push('monomyth_arc')
    }

    // twenty_two_engines_arc: 1 badge from each Word Turn v1–v22
    const engineTwentyTwoPresent = heroV22Earned.length >= 1
    const allTwentyTwoEngines = allTwentyOneEngines && engineTwentyTwoPresent
    if (allTwentyTwoEngines && !hasBadge('twenty_two_engines_arc')) {
      if (awardBadge('twenty_two_engines_arc')) newBadges.push('twenty_two_engines_arc')
    }

    // Mastery v22: odyssey_log — 900+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 900 && !hasBadge('odyssey_log')) {
        if (awardBadge('odyssey_log')) newBadges.push('odyssey_log')
      }
    }

    // Mastery v22: great_work — 150,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 150000 && !hasBadge('great_work')) {
        if (awardBadge('great_work')) newBadges.push('great_work')
      }
    }

    // Mastery v22: saga_age — Account age >= 5 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupSaga = new Date(stats.signupDate)
      const yearsSaga = (new Date().getTime() - signupSaga.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsSaga >= 5 && !hasBadge('saga_age')) {
        if (awardBadge('saga_age')) newBadges.push('saga_age')
      }
    }

    // Mastery v22: twenty_two_registers — 1 badge from all 22 Word Turn engines
    if (allTwentyTwoEngines && !hasBadge('twenty_two_registers')) {
      if (awardBadge('twenty_two_registers')) newBadges.push('twenty_two_registers')
    }

    // ── v33 (v23) — THE RPG CODEX ────────────────────────────────────────────────
    const rpgV23Badges: BadgeType[] = [
      'levelup_signal', 'xp_earned', 'quest_log_entry', 'dungeon_dive',
      'spell_cast', 'loot_drop', 'respawn_signal', 'guild_protocol',
      'boss_encounter', 'character_class', 'inventory_check', 'skill_tree_node',
    ]
    const rpgV23Earned = rpgV23Badges.filter(b => hasBadge(b))

    if (rpgV23Earned.length >= 1 && !hasBadge('rpg_entry')) {
      if (awardBadge('rpg_entry')) newBadges.push('rpg_entry')
    }
    if (rpgV23Earned.length >= 5 && !hasBadge('rpg_class')) {
      if (awardBadge('rpg_class')) newBadges.push('rpg_class')
    }
    const rpgComplete = rpgV23Earned.length >= 12
    if (rpgComplete && !hasBadge('rpg_complete')) {
      if (awardBadge('rpg_complete')) newBadges.push('rpg_complete')
    }

    // rpg_opus: rpg_complete + rpg_session
    if (rpgComplete && hasBadge('rpg_session') && !hasBadge('rpg_opus')) {
      if (awardBadge('rpg_opus')) newBadges.push('rpg_opus')
    }

    // dungeon_arc: rpg_complete + all 3 Calendar v21 badges
    const calendarV21Badges: BadgeType[] = ['mario_day', 'zelda_day', 'game_day']
    if (rpgComplete && calendarV21Badges.every(b => hasBadge(b)) && !hasBadge('dungeon_arc')) {
      if (awardBadge('dungeon_arc')) newBadges.push('dungeon_arc')
    }

    // twenty_three_engines_arc: 1 badge from each Word Turn v1–v23
    const engineTwentyThreePresent = rpgV23Earned.length >= 1
    const allTwentyThreeEngines = allTwentyTwoEngines && engineTwentyThreePresent
    if (allTwentyThreeEngines && !hasBadge('twenty_three_engines_arc')) {
      if (awardBadge('twenty_three_engines_arc')) newBadges.push('twenty_three_engines_arc')
    }

    // Mastery v23: guild_elder — 1,100+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1100 && !hasBadge('guild_elder')) {
        if (awardBadge('guild_elder')) newBadges.push('guild_elder')
      }
    }

    // Mastery v23: epic_lore — 200,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 200000 && !hasBadge('epic_lore')) {
        if (awardBadge('epic_lore')) newBadges.push('epic_lore')
      }
    }

    // Mastery v23: legend_age — Account age >= 6 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupLeg = new Date(stats.signupDate)
      const yearsLeg = (new Date().getTime() - signupLeg.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsLeg >= 6 && !hasBadge('legend_age')) {
        if (awardBadge('legend_age')) newBadges.push('legend_age')
      }
    }

    // Mastery v23: twenty_three_registers — 1 badge from all 23 Word Turn engines
    if (allTwentyThreeEngines && !hasBadge('twenty_three_registers')) {
      if (awardBadge('twenty_three_registers')) newBadges.push('twenty_three_registers')
    }

    // ── v34 (v24) — THE ROGUELITE CODEX ─────────────────────────────────────────
    const rogueV24Badges: BadgeType[] = [
      'permadeath_accepted', 'procedural_run', 'rng_blessed', 'biome_entered',
      'meta_progress', 'synergy_found', 'floor_cleared', 'mutation_chosen',
      'heat_level', 'boon_accepted', 'endless_mode', 'ascension_run',
    ]
    const rogueV24Earned = rogueV24Badges.filter(b => hasBadge(b))

    if (rogueV24Earned.length >= 1 && !hasBadge('rogue_entry')) {
      if (awardBadge('rogue_entry')) newBadges.push('rogue_entry')
    }
    if (rogueV24Earned.length >= 5 && !hasBadge('rogue_class')) {
      if (awardBadge('rogue_class')) newBadges.push('rogue_class')
    }
    const rogueComplete = rogueV24Earned.length >= 12
    if (rogueComplete && !hasBadge('rogue_complete')) {
      if (awardBadge('rogue_complete')) newBadges.push('rogue_complete')
    }

    // rogue_opus: rogue_complete + roguelite_session
    if (rogueComplete && hasBadge('roguelite_session') && !hasBadge('rogue_opus')) {
      if (awardBadge('rogue_opus')) newBadges.push('rogue_opus')
    }

    // rogue_arc: rogue_complete + all 3 Calendar v22 badges
    const calendarV22Badges: BadgeType[] = ['hades_day', 'spelunky_day', 'binding_day']
    if (rogueComplete && calendarV22Badges.every(b => hasBadge(b)) && !hasBadge('rogue_arc')) {
      if (awardBadge('rogue_arc')) newBadges.push('rogue_arc')
    }

    // twenty_four_engines_arc: 1 badge from each Word Turn v1–v24
    const engineTwentyFourPresent = rogueV24Earned.length >= 1
    const allTwentyFourEngines = allTwentyThreeEngines && engineTwentyFourPresent
    if (allTwentyFourEngines && !hasBadge('twenty_four_engines_arc')) {
      if (awardBadge('twenty_four_engines_arc')) newBadges.push('twenty_four_engines_arc')
    }

    // Mastery v24: heat_master — 1,200+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1200 && !hasBadge('heat_master')) {
        if (awardBadge('heat_master')) newBadges.push('heat_master')
      }
    }

    // Mastery v24: endless_log — 250,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 250000 && !hasBadge('endless_log')) {
        if (awardBadge('endless_log')) newBadges.push('endless_log')
      }
    }

    // Mastery v24: true_ending — Account age >= 7.5 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupTrue = new Date(stats.signupDate)
      const yearsTrue = (new Date().getTime() - signupTrue.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsTrue >= 7.5 && !hasBadge('true_ending')) {
        if (awardBadge('true_ending')) newBadges.push('true_ending')
      }
    }

    // Mastery v24: twenty_four_registers — 1 badge from all 24 Word Turn engines
    if (allTwentyFourEngines && !hasBadge('twenty_four_registers')) {
      if (awardBadge('twenty_four_registers')) newBadges.push('twenty_four_registers')
    }

    // ── v35 (v25) — THE PUZZLE CODEX ─────────────────────────────────────────────
    const puzzleV25Badges: BadgeType[] = [
      'puzzle_solved', 'portal_open', 'chamber_cleared', 'recursion_loop',
      'paradox_found', 'testimony_given', 'algorithm_path', 'escape_room',
      'logic_gate', 'dimension_shift', 'paperwork_clear', 'revelation_node',
    ]
    const puzzleV25Earned = puzzleV25Badges.filter(b => hasBadge(b))

    if (puzzleV25Earned.length >= 1 && !hasBadge('puzzle_entry')) {
      if (awardBadge('puzzle_entry')) newBadges.push('puzzle_entry')
    }
    if (puzzleV25Earned.length >= 5 && !hasBadge('puzzle_class')) {
      if (awardBadge('puzzle_class')) newBadges.push('puzzle_class')
    }
    const puzzleComplete = puzzleV25Earned.length >= 12
    if (puzzleComplete && !hasBadge('puzzle_complete')) {
      if (awardBadge('puzzle_complete')) newBadges.push('puzzle_complete')
    }

    // puzzle_opus: puzzle_complete + puzzle_session
    if (puzzleComplete && hasBadge('puzzle_session') && !hasBadge('puzzle_opus')) {
      if (awardBadge('puzzle_opus')) newBadges.push('puzzle_opus')
    }

    // puzzle_arc: puzzle_complete + all 3 Calendar v23 badges
    const calendarV23Badges: BadgeType[] = ['portal_day', 'witness_day', 'obra_dinn_day']
    if (puzzleComplete && calendarV23Badges.every(b => hasBadge(b)) && !hasBadge('puzzle_arc')) {
      if (awardBadge('puzzle_arc')) newBadges.push('puzzle_arc')
    }

    // twenty_five_engines_arc: 1 badge from each Word Turn v1–v25
    const engineTwentyFivePresent = puzzleV25Earned.length >= 1
    const allTwentyFiveEngines = allTwentyFourEngines && engineTwentyFivePresent
    if (allTwentyFiveEngines && !hasBadge('twenty_five_engines_arc')) {
      if (awardBadge('twenty_five_engines_arc')) newBadges.push('twenty_five_engines_arc')
    }

    // Mastery v25: logic_veteran — 1,300+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1300 && !hasBadge('logic_veteran')) {
        if (awardBadge('logic_veteran')) newBadges.push('logic_veteran')
      }
    }

    // Mastery v25: grand_archive — 300,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 300000 && !hasBadge('grand_archive')) {
        if (awardBadge('grand_archive')) newBadges.push('grand_archive')
      }
    }

    // Mastery v25: eternal_code — Account age >= 9 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupEternal = new Date(stats.signupDate)
      const yearsEternal = (new Date().getTime() - signupEternal.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsEternal >= 9 && !hasBadge('eternal_code')) {
        if (awardBadge('eternal_code')) newBadges.push('eternal_code')
      }
    }

    // Mastery v25: twenty_five_registers — 1 badge from all 25 Word Turn engines
    if (allTwentyFiveEngines && !hasBadge('twenty_five_registers')) {
      if (awardBadge('twenty_five_registers')) newBadges.push('twenty_five_registers')
    }

    // ── v36 (v26) — THE MAP ROOM ──────────────────────────────────────────────
    const mapV26Badges: BadgeType[] = [
      'fog_lifted', 'treasure_room', 'secret_passage', 'trap_disarmed',
      'map_updated', 'low_hp', 'torch_lit', 'locked_room',
      'key_drop', 'final_room', 'rest_point', 'path_found',
    ]
    const mapV26Earned = mapV26Badges.filter(b => hasBadge(b))

    if (mapV26Earned.length >= 1 && !hasBadge('map_entry')) {
      if (awardBadge('map_entry')) newBadges.push('map_entry')
    }
    if (mapV26Earned.length >= 5 && !hasBadge('map_class')) {
      if (awardBadge('map_class')) newBadges.push('map_class')
    }
    const mapComplete = mapV26Earned.length >= 12
    if (mapComplete && !hasBadge('map_complete')) {
      if (awardBadge('map_complete')) newBadges.push('map_complete')
    }
    if (mapComplete && hasBadge('map_session') && !hasBadge('map_opus')) {
      if (awardBadge('map_opus')) newBadges.push('map_opus')
    }
    const calendarV24Badges: BadgeType[] = ['doom_day', 'minecraft_day', 'diablo_day']
    if (mapComplete && calendarV24Badges.every(b => hasBadge(b)) && !hasBadge('map_arc')) {
      if (awardBadge('map_arc')) newBadges.push('map_arc')
    }
    const engineTwentySixPresent = mapV26Earned.length >= 1
    const allTwentySixEngines = allTwentyFiveEngines && engineTwentySixPresent
    if (allTwentySixEngines && !hasBadge('twenty_six_engines_arc')) {
      if (awardBadge('twenty_six_engines_arc')) newBadges.push('twenty_six_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1400 && !hasBadge('dungeon_master')) {
        if (awardBadge('dungeon_master')) newBadges.push('dungeon_master')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 400000 && !hasBadge('legendary_scroll')) {
        if (awardBadge('legendary_scroll')) newBadges.push('legendary_scroll')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupDA = new Date(stats.signupDate)
      const yearsDA = (new Date().getTime() - signupDA.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsDA >= 10 && !hasBadge('dungeon_age')) {
        if (awardBadge('dungeon_age')) newBadges.push('dungeon_age')
      }
    }
    if (allTwentySixEngines && !hasBadge('twenty_six_registers')) {
      if (awardBadge('twenty_six_registers')) newBadges.push('twenty_six_registers')
    }

    // ── v37 — THE CHRONO OPERATOR (Word Turn v27) ─────────────────────────
    const chronoV27Badges: BadgeType[] = [
      'time_loop_badge', 'paradox_log', 'parallel_path', 'reset_timeline',
      'past_visitor', 'future_echo', 'chrono_anchor', 'time_drifted',
      'slow_wave', 'skip_frame', 'epoch_turn', 'time_vault',
    ]
    const chronoV27Earned = chronoV27Badges.filter(b => hasBadge(b))
    if (chronoV27Earned.length >= 1 && !hasBadge('chrono_entry')) {
      if (awardBadge('chrono_entry')) newBadges.push('chrono_entry')
    }
    if (chronoV27Earned.length >= 5 && !hasBadge('chrono_class')) {
      if (awardBadge('chrono_class')) newBadges.push('chrono_class')
    }
    const chronoComplete = chronoV27Earned.length >= 12
    if (chronoComplete && !hasBadge('chrono_complete')) {
      if (awardBadge('chrono_complete')) newBadges.push('chrono_complete')
    }
    if (chronoComplete && hasBadge('chrono_session') && !hasBadge('chrono_opus')) {
      if (awardBadge('chrono_opus')) newBadges.push('chrono_opus')
    }
    const calendarV25Badges: BadgeType[] = ['flux_capacitor', 'moon_signal', 'vonnegut_day']
    if (chronoComplete && calendarV25Badges.every(b => hasBadge(b)) && !hasBadge('temporal_arc')) {
      if (awardBadge('temporal_arc')) newBadges.push('temporal_arc')
    }
    const engineTwentySevenPresent = chronoV27Earned.length >= 1
    const allTwentySevenEngines = allTwentySixEngines && engineTwentySevenPresent
    if (allTwentySevenEngines && !hasBadge('twenty_seven_engines_arc')) {
      if (awardBadge('twenty_seven_engines_arc')) newBadges.push('twenty_seven_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1500 && !hasBadge('long_now')) {
        if (awardBadge('long_now')) newBadges.push('long_now')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 500000 && !hasBadge('grand_archive')) {
        if (awardBadge('grand_archive')) newBadges.push('grand_archive')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupVK = new Date(stats.signupDate)
      const yearsVK = (new Date().getTime() - signupVK.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsVK >= 8 && !hasBadge('vault_keeper')) {
        if (awardBadge('vault_keeper')) newBadges.push('vault_keeper')
      }
    }
    if (allTwentySevenEngines && !hasBadge('twenty_seven_registers')) {
      if (awardBadge('twenty_seven_registers')) newBadges.push('twenty_seven_registers')
    }

    // ── Word Turn v28 — THE DUNGEON DELVER ───────────────────────────────────
    const dungeonV28Badges: BadgeType[] = [
      'nat_twenty', 'saving_throw', 'level_up_check', 'roll_for_it',
      'dungeon_crawl', 'campaign_log_badge', 'multiclass_moment', 'perception_check',
      'hit_points_low', 'long_rest_badge', 'constitution_save', 'final_encounter',
    ]
    const dungeonV28Earned = dungeonV28Badges.filter(b => hasBadge(b))
    if (dungeonV28Earned.length >= 1 && !hasBadge('dungeon_entry')) {
      if (awardBadge('dungeon_entry')) newBadges.push('dungeon_entry')
    }
    if (dungeonV28Earned.length >= 5 && !hasBadge('dungeon_class')) {
      if (awardBadge('dungeon_class')) newBadges.push('dungeon_class')
    }
    const dungeonComplete = dungeonV28Earned.length >= 12
    if (dungeonComplete && !hasBadge('dungeon_complete')) {
      if (awardBadge('dungeon_complete')) newBadges.push('dungeon_complete')
    }
    if (dungeonComplete && hasBadge('dungeon_session') && !hasBadge('dungeon_opus')) {
      if (awardBadge('dungeon_opus')) newBadges.push('dungeon_opus')
    }
    const calendarV26Badges: BadgeType[] = ['gygax_day', 'tolkien_signal', 'dragon_signal']
    if (dungeonComplete && calendarV26Badges.every(b => hasBadge(b)) && !hasBadge('dungeon_arc')) {
      if (awardBadge('dungeon_arc')) newBadges.push('dungeon_arc')
    }
    const engineTwentyEightPresent = dungeonV28Earned.length >= 1
    const allTwentyEightEngines = allTwentySevenEngines && engineTwentyEightPresent
    if (allTwentyEightEngines && !hasBadge('twenty_eight_engines_arc')) {
      if (awardBadge('twenty_eight_engines_arc')) newBadges.push('twenty_eight_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1100 && !hasBadge('the_grand_delver')) {
        if (awardBadge('the_grand_delver')) newBadges.push('the_grand_delver')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 250000 && !hasBadge('arcane_library')) {
        if (awardBadge('arcane_library')) newBadges.push('arcane_library')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupAG = new Date(stats.signupDate)
      const yearsAG = (new Date().getTime() - signupAG.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsAG >= 6 && !hasBadge('ancient_guild')) {
        if (awardBadge('ancient_guild')) newBadges.push('ancient_guild')
      }
    }
    if (allTwentyEightEngines && !hasBadge('twenty_eight_registers')) {
      if (awardBadge('twenty_eight_registers')) newBadges.push('twenty_eight_registers')
    }

    // ── Word Turn v29 — THE JRPG ENGINE ──────────────────────────────────────
    const jrpgV29Badges: BadgeType[] = [
      'overworld_step', 'inn_rested_badge', 'party_formed', 'limit_break_badge',
      'phoenix_down_badge', 'random_encounter_badge', 'summon_sequence', 'side_quest_badge',
      'save_point_badge', 'hp_critical', 'endgame_boss', 'new_game_plus',
    ]
    const jrpgV29Earned = jrpgV29Badges.filter(b => hasBadge(b))
    if (jrpgV29Earned.length >= 1 && !hasBadge('jrpg_entry')) {
      if (awardBadge('jrpg_entry')) newBadges.push('jrpg_entry')
    }
    if (jrpgV29Earned.length >= 5 && !hasBadge('jrpg_class')) {
      if (awardBadge('jrpg_class')) newBadges.push('jrpg_class')
    }
    const jrpgComplete = jrpgV29Earned.length >= 12
    if (jrpgComplete && !hasBadge('jrpg_complete')) {
      if (awardBadge('jrpg_complete')) newBadges.push('jrpg_complete')
    }
    if (jrpgComplete && hasBadge('jrpg_session') && !hasBadge('jrpg_opus')) {
      if (awardBadge('jrpg_opus')) newBadges.push('jrpg_opus')
    }
    const calendarV27Badges: BadgeType[] = ['ff_signal', 'pokemon_signal', 'dragon_quest_signal']
    if (jrpgComplete && calendarV27Badges.every(b => hasBadge(b)) && !hasBadge('jrpg_arc')) {
      if (awardBadge('jrpg_arc')) newBadges.push('jrpg_arc')
    }
    const engineTwentyNinePresent = jrpgV29Earned.length >= 1
    const allTwentyNineEngines = allTwentyEightEngines && engineTwentyNinePresent
    if (allTwentyNineEngines && !hasBadge('twenty_nine_engines_arc')) {
      if (awardBadge('twenty_nine_engines_arc')) newBadges.push('twenty_nine_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1200 && !hasBadge('the_overworld')) {
        if (awardBadge('the_overworld')) newBadges.push('the_overworld')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 175000 && !hasBadge('epic_chronicle_badge')) {
        if (awardBadge('epic_chronicle_badge')) newBadges.push('epic_chronicle_badge')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupJM = new Date(stats.signupDate)
      const yearsJM = (new Date().getTime() - signupJM.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsJM >= 3.5 && !hasBadge('jrpg_master')) {
        if (awardBadge('jrpg_master')) newBadges.push('jrpg_master')
      }
    }
    if (allTwentyNineEngines && !hasBadge('twenty_nine_registers')) {
      if (awardBadge('twenty_nine_registers')) newBadges.push('twenty_nine_registers')
    }

    // ── Word Turn v30 — THE A.I. ENGINE ──────────────────────────────────────
    const aiV30Badges: BadgeType[] = [
      'neural_pattern', 'training_log', 'epoch_tracked', 'gradient_lock',
      'inference_spark', 'attention_mode', 'embedding_signal', 'fine_tuned_badge',
      'reality_check_badge', 'token_tracked', 'prompt_found', 'model_ready',
    ]
    const aiV30Earned = aiV30Badges.filter(b => hasBadge(b))
    if (aiV30Earned.length >= 1 && !hasBadge('ai_entry')) {
      if (awardBadge('ai_entry')) newBadges.push('ai_entry')
    }
    if (aiV30Earned.length >= 5 && !hasBadge('ai_class')) {
      if (awardBadge('ai_class')) newBadges.push('ai_class')
    }
    const aiComplete = aiV30Earned.length >= 12
    if (aiComplete && !hasBadge('ai_complete')) {
      if (awardBadge('ai_complete')) newBadges.push('ai_complete')
    }
    if (aiComplete && hasBadge('ai_session') && !hasBadge('ai_opus')) {
      if (awardBadge('ai_opus')) newBadges.push('ai_opus')
    }
    const calendarV28Badges: BadgeType[] = ['shannon_signal', 'lovelace_day', 'von_neumann_day']
    if (aiComplete && calendarV28Badges.every(b => hasBadge(b)) && !hasBadge('ai_arc')) {
      if (awardBadge('ai_arc')) newBadges.push('ai_arc')
    }
    const engineThirtyPresent = aiV30Earned.length >= 1
    const allThirtyEngines = allTwentyNineEngines && engineThirtyPresent
    if (allThirtyEngines && !hasBadge('thirty_engines_arc')) {
      if (awardBadge('thirty_engines_arc')) newBadges.push('thirty_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1350 && !hasBadge('the_mainframe')) {
        if (awardBadge('the_mainframe')) newBadges.push('the_mainframe')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 225000 && !hasBadge('vast_archive')) {
        if (awardBadge('vast_archive')) newBadges.push('vast_archive')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupAI = new Date(stats.signupDate)
      const yearsAI = (new Date().getTime() - signupAI.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsAI >= 4 && !hasBadge('ai_veteran')) {
        if (awardBadge('ai_veteran')) newBadges.push('ai_veteran')
      }
    }
    if (allThirtyEngines && !hasBadge('thirty_registers')) {
      if (awardBadge('thirty_registers')) newBadges.push('thirty_registers')
    }

    // ── Word Turn v31 — THE MYTH ENGINE ──────────────────────────────────────
    const mythV31Badges: BadgeType[] = [
      'archetype_found', 'origin_signal', 'sacred_found', 'ritual_done',
      'myth_signal', 'symbol_seen', 'collective_signal', 'psyche_map',
      'eternal_return', 'numinous_badge', 'myth_made', 'deep_symbol',
    ]
    const mythV31Earned = mythV31Badges.filter(b => hasBadge(b))
    if (mythV31Earned.length >= 1 && !hasBadge('myth_entry')) {
      if (awardBadge('myth_entry')) newBadges.push('myth_entry')
    }
    if (mythV31Earned.length >= 5 && !hasBadge('myth_class')) {
      if (awardBadge('myth_class')) newBadges.push('myth_class')
    }
    const mythComplete = mythV31Earned.length >= 12
    if (mythComplete && !hasBadge('myth_complete')) {
      if (awardBadge('myth_complete')) newBadges.push('myth_complete')
    }
    if (mythComplete && hasBadge('myth_session') && !hasBadge('myth_opus')) {
      if (awardBadge('myth_opus')) newBadges.push('myth_opus')
    }
    const calendarV29Badges: BadgeType[] = ['campbell_day', 'jung_day', 'eliade_day']
    if (mythComplete && calendarV29Badges.every(b => hasBadge(b)) && !hasBadge('myth_arc')) {
      if (awardBadge('myth_arc')) newBadges.push('myth_arc')
    }
    const engineThirtyOnePresent = mythV31Earned.length >= 1
    const allThirtyOneEngines = allThirtyEngines && engineThirtyOnePresent
    if (allThirtyOneEngines && !hasBadge('thirty_one_engines_arc')) {
      if (awardBadge('thirty_one_engines_arc')) newBadges.push('thirty_one_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1500 && !hasBadge('the_mythmaker')) {
        if (awardBadge('the_mythmaker')) newBadges.push('the_mythmaker')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 300000 && !hasBadge('living_archive')) {
        if (awardBadge('living_archive')) newBadges.push('living_archive')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupMV = new Date(stats.signupDate)
      const yearsMV = (new Date().getTime() - signupMV.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsMV >= 5 && !hasBadge('myth_veteran')) {
        if (awardBadge('myth_veteran')) newBadges.push('myth_veteran')
      }
    }
    if (allThirtyOneEngines && !hasBadge('thirty_one_registers')) {
      if (awardBadge('thirty_one_registers')) newBadges.push('thirty_one_registers')
    }

    // ── Word Turn v32 — THE ARCADE MASTER ────────────────────────────────────
    const arcadeV32Badges: BadgeType[] = [
      'high_score', 'continue_signal', 'player_two', 'respawn_point',
      'level_cleared', 'power_up', 'boss_mode', 'extra_life',
      'combo_breaker', 'achievement_unlocked', 'insert_coin', 'game_over_won',
    ]
    const arcadeV32Earned = arcadeV32Badges.filter(b => hasBadge(b))
    if (arcadeV32Earned.length >= 1 && !hasBadge('arcade_entry')) {
      if (awardBadge('arcade_entry')) newBadges.push('arcade_entry')
    }
    if (arcadeV32Earned.length >= 5 && !hasBadge('arcade_class')) {
      if (awardBadge('arcade_class')) newBadges.push('arcade_class')
    }
    const arcadeCompleteV32 = arcadeV32Earned.length >= 12
    if (arcadeCompleteV32 && !hasBadge('arcade_complete')) {
      if (awardBadge('arcade_complete')) newBadges.push('arcade_complete')
    }
    if (arcadeCompleteV32 && hasBadge('arcade_session') && !hasBadge('arcade_opus')) {
      if (awardBadge('arcade_opus')) newBadges.push('arcade_opus')
    }
    const calendarV30Badges: BadgeType[] = ['pong_day', 'gameboy_day', 'pac_man_day']
    if (arcadeCompleteV32 && calendarV30Badges.every(b => hasBadge(b)) && hasBadge('arcade_session') && !hasBadge('arcade_arc')) {
      if (awardBadge('arcade_arc')) newBadges.push('arcade_arc')
    }
    const engineThirtyTwoPresent = arcadeV32Earned.length >= 1
    const allThirtyTwoEngines = allThirtyOneEngines && engineThirtyTwoPresent
    if (allThirtyTwoEngines && !hasBadge('thirty_two_engines_arc')) {
      if (awardBadge('thirty_two_engines_arc')) newBadges.push('thirty_two_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 2000 && !hasBadge('arcade_grandmaster')) {
        if (awardBadge('arcade_grandmaster')) newBadges.push('arcade_grandmaster')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 500000 && !hasBadge('the_script')) {
        if (awardBadge('the_script')) newBadges.push('the_script')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupAM = new Date(stats.signupDate)
      const yearsAM = (new Date().getTime() - signupAM.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsAM >= 7 && !hasBadge('infinite_continues')) {
        if (awardBadge('infinite_continues')) newBadges.push('infinite_continues')
      }
    }
    if (allThirtyTwoEngines && !hasBadge('thirty_two_registers')) {
      if (awardBadge('thirty_two_registers')) newBadges.push('thirty_two_registers')
    }

    // ── Word Turn v33 — THE DREAM WEAVER ──────────────────────────────────────
    const dreamV33Badges: BadgeType[] = [
      'lucid_signal', 'dream_archive_badge', 'nightmare_clear', 'hypnagogic_badge',
      'sleep_debt_found', 'somnolent_found', 'dream_symbol_found', 'astral_found',
      'dreamscape_signal', 'collective_dream_found', 'sleep_cycle_signal', 'waking_dream_found',
    ]
    const dreamV33Earned = dreamV33Badges.filter(b => hasBadge(b))
    if (dreamV33Earned.length >= 1 && !hasBadge('dream_entry')) {
      if (awardBadge('dream_entry')) newBadges.push('dream_entry')
    }
    if (dreamV33Earned.length >= 5 && !hasBadge('dream_class')) {
      if (awardBadge('dream_class')) newBadges.push('dream_class')
    }
    const dreamComplete = dreamV33Earned.length >= 12
    if (dreamComplete && !hasBadge('dream_complete')) {
      if (awardBadge('dream_complete')) newBadges.push('dream_complete')
    }
    if (dreamComplete && hasBadge('dream_logger') && !hasBadge('dream_opus')) {
      if (awardBadge('dream_opus')) newBadges.push('dream_opus')
    }
    const calendarV31Badges: BadgeType[] = ['world_dream_day', 'gaiman_birthday', 'freud_birthday']
    if (dreamComplete && calendarV31Badges.every(b => hasBadge(b)) && hasBadge('dream_logger') && !hasBadge('dream_arc')) {
      if (awardBadge('dream_arc')) newBadges.push('dream_arc')
    }
    const engineThirtyThreePresent = dreamV33Earned.length >= 1
    const allThirtyThreeEngines = allThirtyTwoEngines && engineThirtyThreePresent
    if (allThirtyThreeEngines && !hasBadge('thirty_three_engines_arc')) {
      if (awardBadge('thirty_three_engines_arc')) newBadges.push('thirty_three_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1750 && !hasBadge('master_dreamer')) {
        if (awardBadge('master_dreamer')) newBadges.push('master_dreamer')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 750000 && !hasBadge('the_complete_archive')) {
        if (awardBadge('the_complete_archive')) newBadges.push('the_complete_archive')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupDE = new Date(stats.signupDate)
      const yearsDE = (new Date().getTime() - signupDE.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsDE >= 10 && !hasBadge('dream_elder')) {
        if (awardBadge('dream_elder')) newBadges.push('dream_elder')
      }
    }
    if (allThirtyThreeEngines && !hasBadge('thirty_three_registers')) {
      if (awardBadge('thirty_three_registers')) newBadges.push('thirty_three_registers')
    }

    // ── Word Turn v34 — THE STOIC FIELD ───────────────────────────────────────
    const stoicV34Badges: BadgeType[] = [
      'memento_mori_badge', 'amor_fati_badge', 'stoic_signal', 'virtue_lock',
      'discipline_found', 'indifferent_found', 'tranquility_gate', 'negative_viz',
      'obstacle_signal', 'logos_found', 'eudaimonia_badge', 'present_wisdom',
    ]
    const stoicV34Earned = stoicV34Badges.filter(b => hasBadge(b))
    if (stoicV34Earned.length >= 1 && !hasBadge('stoic_entry')) {
      if (awardBadge('stoic_entry')) newBadges.push('stoic_entry')
    }
    if (stoicV34Earned.length >= 5 && !hasBadge('stoic_class')) {
      if (awardBadge('stoic_class')) newBadges.push('stoic_class')
    }
    const stoicComplete = stoicV34Earned.length >= 12
    if (stoicComplete && !hasBadge('stoic_complete')) {
      if (awardBadge('stoic_complete')) newBadges.push('stoic_complete')
    }
    if (stoicComplete && hasBadge('stoic_session') && !hasBadge('stoic_opus')) {
      if (awardBadge('stoic_opus')) newBadges.push('stoic_opus')
    }
    const calendarV32Badges: BadgeType[] = ['aurelius_day', 'zeno_day', 'world_philosophy_day']
    if (stoicComplete && calendarV32Badges.every(b => hasBadge(b)) && !hasBadge('meditations_arc')) {
      if (awardBadge('meditations_arc')) newBadges.push('meditations_arc')
    }
    const engineThirtyFourPresent = stoicV34Earned.length >= 1
    const allThirtyFourEngines = allThirtyThreeEngines && engineThirtyFourPresent
    if (allThirtyFourEngines && !hasBadge('thirty_four_engines_arc')) {
      if (awardBadge('thirty_four_engines_arc')) newBadges.push('thirty_four_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 2000 && !hasBadge('meditations_log')) {
        if (awardBadge('meditations_log')) newBadges.push('meditations_log')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 1000000 && !hasBadge('the_long_work')) {
        if (awardBadge('the_long_work')) newBadges.push('the_long_work')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupStoic = new Date(stats.signupDate)
      const yearsStoic = (new Date().getTime() - signupStoic.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsStoic >= 10 && !hasBadge('sage_philosopher')) {
        if (awardBadge('sage_philosopher')) newBadges.push('sage_philosopher')
      }
    }
    if (allThirtyFourEngines && !hasBadge('thirty_four_registers')) {
      if (awardBadge('thirty_four_registers')) newBadges.push('thirty_four_registers')
    }

    // ── Word Turn v35 — THE ZEN TERMINAL ──────────────────────────────────────
    const zenV35Badges: BadgeType[] = [
      'zazen_badge', 'koan_solved', 'beginner_mind', 'impermanence_badge',
      'enso_drawn', 'dharma_gate', 'mu_signal', 'dojo_active',
      'just_this', 'no_self_badge', 'suchness_signal', 'nirvana_signal',
    ]
    const zenV35Earned = zenV35Badges.filter(b => hasBadge(b))
    if (zenV35Earned.length >= 1 && !hasBadge('zen_entry')) {
      if (awardBadge('zen_entry')) newBadges.push('zen_entry')
    }
    if (zenV35Earned.length >= 5 && !hasBadge('zen_class')) {
      if (awardBadge('zen_class')) newBadges.push('zen_class')
    }
    const zenComplete = zenV35Earned.length >= 12
    if (zenComplete && !hasBadge('zen_complete')) {
      if (awardBadge('zen_complete')) newBadges.push('zen_complete')
    }
    if (zenComplete && hasBadge('zen_session') && !hasBadge('zen_opus')) {
      if (awardBadge('zen_opus')) newBadges.push('zen_opus')
    }
    const calendarV33Badges: BadgeType[] = ['bodhi_day_badge', 'vesak_signal', 'basho_day']
    if (zenComplete && calendarV33Badges.every(b => hasBadge(b)) && !hasBadge('zazen_arc')) {
      if (awardBadge('zazen_arc')) newBadges.push('zazen_arc')
    }
    const engineThirtyFivePresent = zenV35Earned.length >= 1
    const allThirtyFiveEngines = allThirtyFourEngines && engineThirtyFivePresent
    if (allThirtyFiveEngines && !hasBadge('thirty_five_engines_arc')) {
      if (awardBadge('thirty_five_engines_arc')) newBadges.push('thirty_five_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 2500 && !hasBadge('practice_log')) {
        if (awardBadge('practice_log')) newBadges.push('practice_log')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupZen = new Date(stats.signupDate)
      const yearsZen = (new Date().getTime() - signupZen.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsZen >= 7 && !hasBadge('ten_thousand_hours')) {
        if (awardBadge('ten_thousand_hours')) newBadges.push('ten_thousand_hours')
      }
    }
    // century_level: 100+ Achievement RPG badges earned
    const achievementRPGBadges = getEarnedBadges().filter(b => {
      const badge = BADGES[b as BadgeType]
      return badge && badge.category === 'achievement_rpg'
    })
    if (achievementRPGBadges.length >= 100 && !hasBadge('century_level')) {
      if (awardBadge('century_level')) newBadges.push('century_level')
    }
    if (allThirtyFiveEngines && !hasBadge('thirty_five_registers')) {
      if (awardBadge('thirty_five_registers')) newBadges.push('thirty_five_registers')
    }

    // ── Word Turn v36 — THE JAZZ ENGINE ──────────────────────────────────────────
    const jazzV36Badges: BadgeType[] = [
      'improvise_badge', 'the_changes', 'woodshed_mode', 'blow_session',
      'comping_signal', 'standards_badge', 'trading_fours', 'in_the_pocket',
      'blue_notes_badge', 'session_signal', 'sideman_signal', 'real_book_badge',
    ]
    const jazzV36Earned = jazzV36Badges.filter(b => hasBadge(b))
    if (jazzV36Earned.length >= 1 && !hasBadge('jazz_entry')) {
      if (awardBadge('jazz_entry')) newBadges.push('jazz_entry')
    }
    if (jazzV36Earned.length >= 5 && !hasBadge('jazz_class')) {
      if (awardBadge('jazz_class')) newBadges.push('jazz_class')
    }
    const jazzComplete = jazzV36Earned.length >= 12
    if (jazzComplete && !hasBadge('jazz_complete')) {
      if (awardBadge('jazz_complete')) newBadges.push('jazz_complete')
    }
    if (jazzComplete && hasBadge('jazz_session') && !hasBadge('jazz_opus')) {
      if (awardBadge('jazz_opus')) newBadges.push('jazz_opus')
    }
    const calendarV34Badges: BadgeType[] = ['coltrane_day', 'miles_day', 'birdland_day']
    if (jazzComplete && calendarV34Badges.every(b => hasBadge(b)) && !hasBadge('jazz_arc')) {
      if (awardBadge('jazz_arc')) newBadges.push('jazz_arc')
    }
    const engineThirtySixPresent = jazzV36Earned.length >= 1
    const allThirtySixEngines = allThirtyFiveEngines && engineThirtySixPresent
    if (allThirtySixEngines && !hasBadge('thirty_six_engines_arc')) {
      if (awardBadge('thirty_six_engines_arc')) newBadges.push('thirty_six_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 3000 && !hasBadge('night_session_log')) {
        if (awardBadge('night_session_log')) newBadges.push('night_session_log')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 1000000 && !hasBadge('million_words')) {
        if (awardBadge('million_words')) newBadges.push('million_words')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupJE = new Date(stats.signupDate)
      const yearsJE = (new Date().getTime() - signupJE.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsJE >= 11 && !hasBadge('jazz_elder')) {
        if (awardBadge('jazz_elder')) newBadges.push('jazz_elder')
      }
    }
    if (allThirtySixEngines && !hasBadge('thirty_six_registers')) {
      if (awardBadge('thirty_six_registers')) newBadges.push('thirty_six_registers')
    }

    // Calendar v34 inline checks (Jazz Calendar)
    const nowJZ = new Date()
    const monthJZ = nowJZ.getMonth() + 1
    const dayJZ = nowJZ.getDate()
    if (monthJZ === 9 && dayJZ === 23 && !hasBadge('coltrane_day')) {
      if (awardBadge('coltrane_day')) newBadges.push('coltrane_day')
    }
    if (monthJZ === 5 && dayJZ === 26 && !hasBadge('miles_day')) {
      if (awardBadge('miles_day')) newBadges.push('miles_day')
    }
    if (monthJZ === 8 && dayJZ === 29 && !hasBadge('birdland_day')) {
      if (awardBadge('birdland_day')) newBadges.push('birdland_day')
    }

    // ── Word Turn v37 — THE NATURE SIGNAL ────────────────────────────────────
    const natureV37Badges: BadgeType[] = [
      'forest_signal', 'mycelium_net', 'watershed_badge', 'biophilia',
      'deep_ecology', 'forest_bath', 'phenology', 'root_system',
      'rewild_signal', 'old_growth', 'soil_alive', 'emergence_field',
    ]
    const natureV37Earned = natureV37Badges.filter(b => hasBadge(b))
    if (natureV37Earned.length >= 1 && !hasBadge('nature_entry')) {
      if (awardBadge('nature_entry')) newBadges.push('nature_entry')
    }
    if (natureV37Earned.length >= 5 && !hasBadge('nature_class')) {
      if (awardBadge('nature_class')) newBadges.push('nature_class')
    }
    const natureComplete = natureV37Earned.length >= 12
    if (natureComplete && !hasBadge('nature_complete')) {
      if (awardBadge('nature_complete')) newBadges.push('nature_complete')
    }
    if (natureComplete && hasBadge('nature_session') && !hasBadge('nature_opus')) {
      if (awardBadge('nature_opus')) newBadges.push('nature_opus')
    }
    const calendarV35Badges: BadgeType[] = ['earth_day_badge', 'carson_day', 'thoreau_day']
    if (natureComplete && calendarV35Badges.every(b => hasBadge(b)) && !hasBadge('trail_arc')) {
      if (awardBadge('trail_arc')) newBadges.push('trail_arc')
    }
    const engineThirtySevenPresent = natureV37Earned.length >= 1
    const allThirtySevenEngines = allThirtySixEngines && engineThirtySevenPresent
    if (allThirtySevenEngines && !hasBadge('thirty_seven_engines_arc')) {
      if (awardBadge('thirty_seven_engines_arc')) newBadges.push('thirty_seven_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 3500 && !hasBadge('terrain_elder')) {
        if (awardBadge('terrain_elder')) newBadges.push('terrain_elder')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 300000 && !hasBadge('field_library')) {
        if (awardBadge('field_library')) newBadges.push('field_library')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupNS = new Date(stats.signupDate)
      const yearsNS = (new Date().getTime() - signupNS.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsNS >= 12 && !hasBadge('ancient_root')) {
        if (awardBadge('ancient_root')) newBadges.push('ancient_root')
      }
    }
    if (allThirtySevenEngines && !hasBadge('thirty_seven_registers')) {
      if (awardBadge('thirty_seven_registers')) newBadges.push('thirty_seven_registers')
    }

    // Calendar v35 inline checks (Nature Calendar)
    const nowNS = new Date()
    const monthNS = nowNS.getMonth() + 1
    const dayNS = nowNS.getDate()
    if (monthNS === 4 && dayNS === 22 && !hasBadge('earth_day_badge')) {
      if (awardBadge('earth_day_badge')) newBadges.push('earth_day_badge')
    }
    if (monthNS === 5 && dayNS === 27 && !hasBadge('carson_day')) {
      if (awardBadge('carson_day')) newBadges.push('carson_day')
    }
    if (monthNS === 7 && dayNS === 12 && !hasBadge('thoreau_day')) {
      if (awardBadge('thoreau_day')) newBadges.push('thoreau_day')
    }

    // ── Word Turn v38 — THE BODY ELECTRIC ────────────────────────────────────
    const bodyV38Badges: BadgeType[] = [
      'somatic_field', 'proprioception', 'stretch_signal', 'breath_work',
      'body_electric', 'movement_arc', 'rest_signal', 'posture_arc',
      'cold_signal', 'exercise_log', 'flow_state', 'body_wisdom',
    ]
    const bodyV38Earned = bodyV38Badges.filter(b => hasBadge(b))
    if (bodyV38Earned.length >= 1 && !hasBadge('body_entry')) {
      if (awardBadge('body_entry')) newBadges.push('body_entry')
    }
    if (bodyV38Earned.length >= 5 && !hasBadge('body_class')) {
      if (awardBadge('body_class')) newBadges.push('body_class')
    }
    const bodyComplete = bodyV38Earned.length >= 12
    if (bodyComplete && !hasBadge('body_complete')) {
      if (awardBadge('body_complete')) newBadges.push('body_complete')
    }
    if (bodyComplete && hasBadge('somatic_session') && !hasBadge('body_opus')) {
      if (awardBadge('body_opus')) newBadges.push('body_opus')
    }
    const calendarV36Badges: BadgeType[] = ['solstice_badge', 'whitman_birthday', 'world_health_day']
    if (bodyComplete && calendarV36Badges.every(b => hasBadge(b)) && !hasBadge('electric_arc')) {
      if (awardBadge('electric_arc')) newBadges.push('electric_arc')
    }
    const engineThirtyEightPresent = bodyV38Earned.length >= 1
    const allThirtyEightEngines = allThirtySevenEngines && engineThirtyEightPresent
    if (allThirtyEightEngines && !hasBadge('thirty_eight_engines_arc')) {
      if (awardBadge('thirty_eight_engines_arc')) newBadges.push('thirty_eight_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 4000 && !hasBadge('electric_elder')) {
        if (awardBadge('electric_elder')) newBadges.push('electric_elder')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 350000 && !hasBadge('endurance_library')) {
        if (awardBadge('endurance_library')) newBadges.push('endurance_library')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupBE = new Date(stats.signupDate)
      const yearsBE = (new Date().getTime() - signupBE.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsBE >= 15 && !hasBadge('fifteen_year_signal')) {
        if (awardBadge('fifteen_year_signal')) newBadges.push('fifteen_year_signal')
      }
    }
    if (allThirtyEightEngines && !hasBadge('thirty_eight_registers')) {
      if (awardBadge('thirty_eight_registers')) newBadges.push('thirty_eight_registers')
    }

    // Calendar v36 inline checks (Body Calendar)
    const nowBE = new Date()
    const monthBE = nowBE.getMonth() + 1
    const dayBE = nowBE.getDate()
    if (monthBE === 6 && dayBE === 21 && !hasBadge('solstice_badge')) {
      if (awardBadge('solstice_badge')) newBadges.push('solstice_badge')
    }
    if (monthBE === 5 && dayBE === 31 && !hasBadge('whitman_birthday')) {
      if (awardBadge('whitman_birthday')) newBadges.push('whitman_birthday')
    }
    if (monthBE === 4 && dayBE === 7 && !hasBadge('world_health_day')) {
      if (awardBadge('world_health_day')) newBadges.push('world_health_day')
    }

    // ── Word Turn v39 — THE DREAM LABORATORY ─────────────────────────────────
    const dreamV39Badges: BadgeType[] = [
      'lucid_dreamer', 'hypnagogic_badge', 'rem_signal', 'theta_state',
      'dreamscape', 'somnambulant', 'subconscious_map', 'vision_window',
      'delta_wave', 'sleep_ceremony', 'dream_journal', 'night_oracle',
    ]
    const dreamV39Earned = dreamV39Badges.filter(b => hasBadge(b))
    if (dreamV39Earned.length >= 1 && !hasBadge('dream_entry')) {
      if (awardBadge('dream_entry')) newBadges.push('dream_entry')
    }
    if (dreamV39Earned.length >= 5 && !hasBadge('dream_class')) {
      if (awardBadge('dream_class')) newBadges.push('dream_class')
    }
    const dreamCompleteV39 = dreamV39Earned.length >= 12
    if (dreamCompleteV39 && !hasBadge('dream_complete')) {
      if (awardBadge('dream_complete')) newBadges.push('dream_complete')
    }
    if (dreamCompleteV39 && hasBadge('dream_session') && !hasBadge('dream_opus')) {
      if (awardBadge('dream_opus')) newBadges.push('dream_opus')
    }
    const calendarV37Badges: BadgeType[] = ['freud_day', 'dali_birthday', 'cayce_day']
    if (dreamCompleteV39 && calendarV37Badges.every(b => hasBadge(b)) && !hasBadge('oneiric_arc')) {
      if (awardBadge('oneiric_arc')) newBadges.push('oneiric_arc')
    }
    const engineThirtyNinePresent = dreamV39Earned.length >= 1
    const allThirtyNineEngines = allThirtyEightEngines && engineThirtyNinePresent
    if (allThirtyNineEngines && !hasBadge('thirty_nine_engines_arc')) {
      if (awardBadge('thirty_nine_engines_arc')) newBadges.push('thirty_nine_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 4500 && !hasBadge('deep_dreamer')) {
        if (awardBadge('deep_dreamer')) newBadges.push('deep_dreamer')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 400000 && !hasBadge('vast_library')) {
        if (awardBadge('vast_library')) newBadges.push('vast_library')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupDL = new Date(stats.signupDate)
      const yearsDL = (new Date().getTime() - signupDL.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsDL >= 16 && !hasBadge('sixteen_year_signal')) {
        if (awardBadge('sixteen_year_signal')) newBadges.push('sixteen_year_signal')
      }
    }
    if (allThirtyNineEngines && !hasBadge('thirty_nine_registers')) {
      if (awardBadge('thirty_nine_registers')) newBadges.push('thirty_nine_registers')
    }

    // Calendar v37 inline checks (Dream Calendar)
    const nowDL = new Date()
    const monthDL = nowDL.getMonth() + 1
    const dayDL = nowDL.getDate()
    if (monthDL === 5 && dayDL === 6 && !hasBadge('freud_day')) {
      if (awardBadge('freud_day')) newBadges.push('freud_day')
    }
    if (monthDL === 5 && dayDL === 11 && !hasBadge('dali_birthday')) {
      if (awardBadge('dali_birthday')) newBadges.push('dali_birthday')
    }
    if (monthDL === 3 && dayDL === 18 && !hasBadge('cayce_day')) {
      if (awardBadge('cayce_day')) newBadges.push('cayce_day')
    }

    // ── Badge Engine v40 — THE EMOTION ENGINE ────────────────────────────────
    const emotionV40Badges: BadgeType[] = [
      'joy_signal', 'grief_held', 'anger_named', 'awe_found',
      'wonder_state', 'compassion_field', 'longing_signal', 'shame_named',
      'fear_surfaced', 'affect_map', 'tenderness_found', 'wonder_engine',
    ]
    const emotionV40Earned = emotionV40Badges.filter(b => hasBadge(b))
    if (emotionV40Earned.length >= 1 && !hasBadge('emotion_entry')) {
      if (awardBadge('emotion_entry')) newBadges.push('emotion_entry')
    }
    if (emotionV40Earned.length >= 5 && !hasBadge('emotion_class')) {
      if (awardBadge('emotion_class')) newBadges.push('emotion_class')
    }
    const emotionComplete = emotionV40Earned.length >= 12
    if (emotionComplete && !hasBadge('emotion_complete')) {
      if (awardBadge('emotion_complete')) newBadges.push('emotion_complete')
    }
    if (emotionComplete && hasBadge('emotion_session') && !hasBadge('emotion_opus')) {
      if (awardBadge('emotion_opus')) newBadges.push('emotion_opus')
    }
    const calendarV38Badges: BadgeType[] = ['plutchik_day', 'darwin_emotions', 'ekman_day']
    if (emotionComplete && calendarV38Badges.every(b => hasBadge(b)) && !hasBadge('empathy_arc')) {
      if (awardBadge('empathy_arc')) newBadges.push('empathy_arc')
    }
    const engineFortyPresent = emotionV40Earned.length >= 1
    const allFortyEngines = allThirtyNineEngines && engineFortyPresent
    if (allFortyEngines && !hasBadge('forty_engines_arc')) {
      if (awardBadge('forty_engines_arc')) newBadges.push('forty_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 5000 && !hasBadge('feeling_veteran')) {
        if (awardBadge('feeling_veteran')) newBadges.push('feeling_veteran')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 500000 && !hasBadge('million_words')) {
        if (awardBadge('million_words')) newBadges.push('million_words')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupEM = new Date(stats.signupDate)
      const yearsEM = (new Date().getTime() - signupEM.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsEM >= 20 && !hasBadge('twenty_year_signal')) {
        if (awardBadge('twenty_year_signal')) newBadges.push('twenty_year_signal')
      }
    }
    if (allFortyEngines && !hasBadge('forty_registers')) {
      if (awardBadge('forty_registers')) newBadges.push('forty_registers')
    }
    // Calendar v38 inline checks (Emotion Calendar)
    const nowEM = new Date()
    const monthEM = nowEM.getMonth() + 1
    const dayEM = nowEM.getDate()
    if (monthEM === 5 && dayEM === 21 && !hasBadge('plutchik_day')) {
      if (awardBadge('plutchik_day')) newBadges.push('plutchik_day')
    }
    if (monthEM === 2 && dayEM === 12 && !hasBadge('darwin_emotions')) {
      if (awardBadge('darwin_emotions')) newBadges.push('darwin_emotions')
    }
    if (monthEM === 2 && dayEM === 15 && !hasBadge('ekman_day')) {
      if (awardBadge('ekman_day')) newBadges.push('ekman_day')
    }

    // ── Badge Engine v51 — THE PHILOSOPHY TERMINAL ───────────────────────────
    const philoV41Badges: BadgeType[] = [
      'logos_found', 'socratic_q', 'nihil_signal', 'eternal_return', 'cave_light',
      'cogito_found', 'dialectic_move', 'overman_path', 'aporia_signal', 'virtue_found',
      'imperative_hit', 'philosophy_terminal',
    ]
    const philoV41Earned = philoV41Badges.filter(b => hasBadge(b as BadgeType))

    if (philoV41Earned.length >= 1 && !hasBadge('philosophy_entry')) {
      if (awardBadge('philosophy_entry')) newBadges.push('philosophy_entry')
    }
    if (philoV41Earned.length >= 5 && !hasBadge('philosophy_class')) {
      if (awardBadge('philosophy_class')) newBadges.push('philosophy_class')
    }
    const philoComplete = philoV41Earned.length >= 12
    if (philoComplete && !hasBadge('philosophy_complete')) {
      if (awardBadge('philosophy_complete')) newBadges.push('philosophy_complete')
    }

    // philosophy_opus: philosophy_complete + philosophy_session
    if (philoComplete && hasBadge('philosophy_session') && !hasBadge('philosophy_opus')) {
      if (awardBadge('philosophy_opus')) newBadges.push('philosophy_opus')
    }

    // dialectic_arc: philosophy_complete + all 3 Calendar v39 badges
    const calendarV39Badges: BadgeType[] = ['nietzsche_day', 'kant_signal', 'descartes_day']
    if (philoComplete && calendarV39Badges.every(b => hasBadge(b)) && !hasBadge('dialectic_arc')) {
      if (awardBadge('dialectic_arc')) newBadges.push('dialectic_arc')
    }

    // forty_one_engines_arc: 1 badge from each Word Turn v1–v41
    const engineFortyOnePresent = philoV41Earned.length >= 1
    const allFortyOneEngines = allFortyEngines && engineFortyOnePresent
    if (allFortyOneEngines && !hasBadge('forty_one_engines_arc')) {
      if (awardBadge('forty_one_engines_arc')) newBadges.push('forty_one_engines_arc')
    }

    // Mastery v41: examined_life — 2,500+ distinct calendar days
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 2500 && !hasBadge('examined_life')) {
        if (awardBadge('examined_life')) newBadges.push('examined_life')
      }
    }

    // Mastery v41: great_tome — 750,000+ total journal words
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 750000 && !hasBadge('great_tome')) {
        if (awardBadge('great_tome')) newBadges.push('great_tome')
      }
    }

    // Mastery v41: lifetime_practice — Account age >= 25 years
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupPH = new Date(stats.signupDate)
      const yearsPH = (new Date().getTime() - signupPH.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsPH >= 25 && !hasBadge('lifetime_practice')) {
        if (awardBadge('lifetime_practice')) newBadges.push('lifetime_practice')
      }
    }

    // Mastery v41: forty_one_registers — 1 badge from all 41 Word Turn engines
    if (allFortyOneEngines && !hasBadge('forty_one_registers')) {
      if (awardBadge('forty_one_registers')) newBadges.push('forty_one_registers')
    }

    // Calendar v39 inline checks (Philosophy Calendar)
    const nowPH = new Date()
    const monthPH = nowPH.getMonth() + 1
    const dayPH = nowPH.getDate()
    if (monthPH === 10 && dayPH === 15 && !hasBadge('nietzsche_day')) {
      if (awardBadge('nietzsche_day')) newBadges.push('nietzsche_day')
    }
    if (monthPH === 4 && dayPH === 22 && !hasBadge('kant_signal')) {
      if (awardBadge('kant_signal')) newBadges.push('kant_signal')
    }
    if (monthPH === 3 && dayPH === 31 && !hasBadge('descartes_day')) {
      if (awardBadge('descartes_day')) newBadges.push('descartes_day')
    }

    // ── Badge Engine v42 — THE QUANTUM TERMINAL ──────────────────────────────
    const quantumV42Badges: BadgeType[] = [
      'qubit_found', 'entangle_signal', 'schrodinger_state', 'wave_collapse',
      'heisenberg_bound', 'tunnel_through', 'planck_found', 'decohere_signal',
      'eigenstate_lock', 'many_worlds', 'zero_point', 'wavefunction_leap',
    ]
    const quantumV42Earned = quantumV42Badges.filter(b => hasBadge(b))
    if (quantumV42Earned.length >= 1 && !hasBadge('qubit_entry')) {
      if (awardBadge('qubit_entry')) newBadges.push('qubit_entry')
    }
    if (quantumV42Earned.length >= 5 && !hasBadge('qubit_class')) {
      if (awardBadge('qubit_class')) newBadges.push('qubit_class')
    }
    const qubitComplete = quantumV42Earned.length >= 12
    if (qubitComplete && !hasBadge('qubit_complete')) {
      if (awardBadge('qubit_complete')) newBadges.push('qubit_complete')
    }
    if (qubitComplete && hasBadge('phys_session') && !hasBadge('qubit_opus')) {
      if (awardBadge('qubit_opus')) newBadges.push('qubit_opus')
    }
    const calendarV40Badges: BadgeType[] = ['planck_birthday', 'bohr_birthday', 'heisenberg_day']
    if (qubitComplete && calendarV40Badges.every(b => hasBadge(b)) && !hasBadge('decoherence_arc')) {
      if (awardBadge('decoherence_arc')) newBadges.push('decoherence_arc')
    }
    const engineFortyTwoPresent = quantumV42Earned.length >= 1
    const allFortyTwoEngines = allFortyOneEngines && engineFortyTwoPresent
    if (allFortyTwoEngines && !hasBadge('forty_two_engines_arc')) {
      if (awardBadge('forty_two_engines_arc')) newBadges.push('forty_two_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 1024 && !hasBadge('planck_days')) {
        if (awardBadge('planck_days')) newBadges.push('planck_days')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 1000000 && !hasBadge('schrodinger_tome')) {
        if (awardBadge('schrodinger_tome')) newBadges.push('schrodinger_tome')
      }
    }
    if (typeof stats.consecutiveDays === 'number') {
      if (stats.consecutiveDays >= 365 && !hasBadge('quantum_coherence')) {
        if (awardBadge('quantum_coherence')) newBadges.push('quantum_coherence')
      }
    }
    if (allFortyTwoEngines && !hasBadge('forty_two_registers')) {
      if (awardBadge('forty_two_registers')) newBadges.push('forty_two_registers')
    }
    const nowQ = new Date()
    const monthQ = nowQ.getMonth() + 1
    const dayQ = nowQ.getDate()
    if (monthQ === 4 && dayQ === 23 && !hasBadge('planck_birthday')) {
      if (awardBadge('planck_birthday')) newBadges.push('planck_birthday')
    }
    if (monthQ === 10 && dayQ === 7 && !hasBadge('bohr_birthday')) {
      if (awardBadge('bohr_birthday')) newBadges.push('bohr_birthday')
    }
    if (monthQ === 12 && dayQ === 5 && !hasBadge('heisenberg_day')) {
      if (awardBadge('heisenberg_day')) newBadges.push('heisenberg_day')
    }
    const hourNowQ = nowQ.getHours()
    if (hourNowQ === 6 && !hasBadge('dawn_observer')) {
      if (awardBadge('dawn_observer')) newBadges.push('dawn_observer')
    }
    if (typeof stats.consecutiveDays === 'number') {
      if (stats.consecutiveDays >= 42 && !hasBadge('forty_two_streak')) {
        if (awardBadge('forty_two_streak')) newBadges.push('forty_two_streak')
      }
    }

    // ── Badge Engine v43 — THE CYBERPUNK NET ─────────────────────────────────
    const cyberV43Badges: BadgeType[] = [
      'jack_in', 'chrome_nerve', 'netrunner_path', 'ice_wall',
      'meat_space', 'construct_self', 'corp_escape', 'sprawl_night',
      'data_rain', 'ghost_line', 'street_edge', 'flatline_avoid',
    ]
    const cyberV43Earned = cyberV43Badges.filter(b => hasBadge(b))
    if (cyberV43Earned.length >= 1 && !hasBadge('cyber_entry')) {
      if (awardBadge('cyber_entry')) newBadges.push('cyber_entry')
    }
    if (cyberV43Earned.length >= 5 && !hasBadge('cyber_class')) {
      if (awardBadge('cyber_class')) newBadges.push('cyber_class')
    }
    const cyberComplete = cyberV43Earned.length >= 12
    if (cyberComplete && !hasBadge('cyber_complete')) {
      if (awardBadge('cyber_complete')) newBadges.push('cyber_complete')
    }
    if (cyberComplete && hasBadge('cyber_session') && !hasBadge('cyber_opus')) {
      if (awardBadge('cyber_opus')) newBadges.push('cyber_opus')
    }
    const calendarV41Badges: BadgeType[] = ['gibson_day', 'stephenson_net', 'dick_dreamer']
    if (cyberComplete && calendarV41Badges.every(b => hasBadge(b)) && !hasBadge('chrome_arc')) {
      if (awardBadge('chrome_arc')) newBadges.push('chrome_arc')
    }
    const engineFortyThreePresent = cyberV43Earned.length >= 1
    const allFortyThreeEngines = allFortyTwoEngines && engineFortyThreePresent
    if (allFortyThreeEngines && !hasBadge('forty_three_engines_arc')) {
      if (awardBadge('forty_three_engines_arc')) newBadges.push('forty_three_engines_arc')
    }
    if (typeof stats.distinctCheckInDays === 'number') {
      if (stats.distinctCheckInDays >= 2048 && !hasBadge('construct_days')) {
        if (awardBadge('construct_days')) newBadges.push('construct_days')
      }
    }
    if (typeof stats.totalJournalWords === 'number') {
      if (stats.totalJournalWords >= 2000000 && !hasBadge('terabyte_tome')) {
        if (awardBadge('terabyte_tome')) newBadges.push('terabyte_tome')
      }
    }
    if (typeof stats.signupDate === 'string' && stats.signupDate) {
      const signupCY = new Date(stats.signupDate)
      const yearsCY = (new Date().getTime() - signupCY.getTime()) / (1000 * 60 * 60 * 24 * 365.25)
      if (yearsCY >= 30 && !hasBadge('neural_elder')) {
        if (awardBadge('neural_elder')) newBadges.push('neural_elder')
      }
    }
    if (allFortyThreeEngines && !hasBadge('forty_three_registers')) {
      if (awardBadge('forty_three_registers')) newBadges.push('forty_three_registers')
    }
    const nowCY = new Date()
    const monthCY = nowCY.getMonth() + 1
    const dayCY = nowCY.getDate()
    if (monthCY === 8 && dayCY === 17 && !hasBadge('gibson_day')) {
      if (awardBadge('gibson_day')) newBadges.push('gibson_day')
    }
    if (monthCY === 10 && dayCY === 31 && !hasBadge('stephenson_net')) {
      if (awardBadge('stephenson_net')) newBadges.push('stephenson_net')
    }
    if (monthCY === 12 && dayCY === 16 && !hasBadge('dick_dreamer')) {
      if (awardBadge('dick_dreamer')) newBadges.push('dick_dreamer')
    }
    const hourNowCY = nowCY.getHours()
    if (hourNowCY === 2 && !hasBadge('deep_night_hack')) {
      if (awardBadge('deep_night_hack')) newBadges.push('deep_night_hack')
    }
    if (typeof stats.consecutiveDays === 'number') {
      if (stats.consecutiveDays >= 43 && !hasBadge('forty_three_streak')) {
        if (awardBadge('forty_three_streak')) newBadges.push('forty_three_streak')
      }
    }

    // ── Badge Engine v44 — THE TAROT ENGINE ──────────────────────────────────
    const tarotWordBadges: BadgeType[] = [
      'fool_path', 'hermit_light', 'tower_break', 'star_signal', 'strength_arc',
      'wheel_turn', 'judgment_call', 'world_complete', 'empress_field', 'chariot_will',
      'moon_shadow', 'high_priest_path',
    ]
    const earnedTarotWordsV44 = tarotWordBadges.filter(b => hasBadge(b))
    // Calendar EE v42
    const nowV44 = new Date()
    const monthV44 = nowV44.getMonth() + 1
    const dayV44   = nowV44.getDate()
    if (monthV44 === 10 && dayV44 === 2 && !hasBadge('waite_day')) {
      if (awardBadge('waite_day')) newBadges.push('waite_day')
    }
    if (monthV44 === 2 && dayV44 === 16 && !hasBadge('smith_day')) {
      if (awardBadge('smith_day')) newBadges.push('smith_day')
    }
    if (monthV44 === 7 && dayV44 === 26 && !hasBadge('jung_archetype')) {
      if (awardBadge('jung_archetype')) newBadges.push('jung_archetype')
    }
    // Behavioral v38 — midnight reading
    const hourV44 = nowV44.getHours()
    if (hourV44 === 0 && !hasBadge('midnight_reading')) {
      if (awardBadge('midnight_reading')) newBadges.push('midnight_reading')
    }
    // Behavioral v38 — 44-day streak
    if (typeof stats.consecutiveDays === 'number') {
      if (stats.consecutiveDays >= 44 && !hasBadge('forty_four_streak')) {
        if (awardBadge('forty_four_streak')) newBadges.push('forty_four_streak')
      }
    }
    // Mastery Tier v44
    if (typeof stats.accountAgeDays === 'number') {
      if (stats.accountAgeDays >= 1460 && !hasBadge('tarot_days')) {
        if (awardBadge('tarot_days')) newBadges.push('tarot_days')
      }
    }
    if (typeof stats.consecutiveDays === 'number') {
      if (stats.consecutiveDays >= 22 && !hasBadge('major_arcana_days')) {
        if (awardBadge('major_arcana_days')) newBadges.push('major_arcana_days')
      }
      if (stats.consecutiveDays >= 78 && !hasBadge('seventy_eight_path')) {
        if (awardBadge('seventy_eight_path')) newBadges.push('seventy_eight_path')
      }
    }
    // Achievement RPG v42
    if (earnedTarotWordsV44.length >= 1 && !hasBadge('tarot_entry')) {
      if (awardBadge('tarot_entry')) newBadges.push('tarot_entry')
    }
    if (earnedTarotWordsV44.length >= 10 && !hasBadge('tarot_class')) {
      if (awardBadge('tarot_class')) newBadges.push('tarot_class')
    }
    if (earnedTarotWordsV44.length >= 12 && !hasBadge('tarot_complete')) {
      if (awardBadge('tarot_complete')) newBadges.push('tarot_complete')
    }
    const calV42Badges: BadgeType[] = ['waite_day', 'smith_day', 'jung_archetype']
    const hasAllCalV42 = calV42Badges.every(b => hasBadge(b))
    if (hasBadge('tarot_complete') && hasAllCalV42 && !hasBadge('major_arcana_arc')) {
      if (awardBadge('major_arcana_arc')) newBadges.push('major_arcana_arc')
    }
    const totalEntryCount = typeof stats.totalEntries === 'number' ? stats.totalEntries : 0
    if (hasBadge('tarot_complete') && hasBadge('tarot_session') && totalEntryCount >= 500 && !hasBadge('tarot_opus')) {
      if (awardBadge('tarot_opus')) newBadges.push('tarot_opus')
    }
    // forty_four_registers — 1 badge from all 44 engines
    const allFortyFourEngines =
      ['mindful_minutes', 'breath_anchor', 'ritual_keeper', 'lot_signal'].some(b => hasBadge(b as BadgeType)) &&
      ['signal_glitch', 'frequency', 'quest_log', 'dungeon_cleared', 'spell_cast'].some(b => hasBadge(b as BadgeType)) &&
      ['alchemist_session', 'starship_mode', 'foundation_word'].some(b => hasBadge(b as BadgeType)) &&
      ['quantum_entry', 'quantum_class', 'quantum_complete'].some(b => hasBadge(b as BadgeType)) &&
      ['dream_entry', 'dream_class', 'dream_complete'].some(b => hasBadge(b as BadgeType)) &&
      ['solar_entry', 'lunar_entry'].some(b => hasBadge(b as BadgeType)) &&
      ['chrono_entry', 'chrono_class', 'chrono_complete'].some(b => hasBadge(b as BadgeType)) &&
      ['myth_entry', 'myth_class', 'myth_complete'].some(b => hasBadge(b as BadgeType)) &&
      ['stoic_signal', 'memento_mori_badge', 'amor_fati_badge'].some(b => hasBadge(b as BadgeType)) &&
      ['zen_signal', 'kensho_found', 'mushin_signal'].some(b => hasBadge(b as BadgeType)) &&
      ['jazz_signal', 'improvise_signal', 'changes_found'].some(b => hasBadge(b as BadgeType)) &&
      ['jack_in', 'chrome_nerve', 'netrunner_path'].some(b => hasBadge(b as BadgeType)) &&
      ['qubit_found', 'entangle_signal', 'schrodinger_state'].some(b => hasBadge(b as BadgeType)) &&
      ['fool_path', 'hermit_light', 'tower_break'].some(b => hasBadge(b as BadgeType))
    if (allFortyFourEngines && !hasBadge('forty_four_registers')) {
      if (awardBadge('forty_four_registers')) newBadges.push('forty_four_registers')
    }
    // forty_four_engines_arc
    if (allFortyFourEngines && !hasBadge('forty_four_engines_arc')) {
      if (awardBadge('forty_four_engines_arc')) newBadges.push('forty_four_engines_arc')
    }
    // Secret boss words (fool_leap, world_key, arcana_god) are detected by
    // checkTarotSecrets() in easter-eggs.ts when journal text is processed externally.

  } catch (error) {
    console.warn('Badge check failed:', error)
  }

  return newBadges
}

function syncBadgesToServer(newBadges?: string[]): void {
  if (typeof window === 'undefined') return

  try {
    const earnedBadges = getEarnedBadges()
    const badgeTheme = getBadgeTheme()

    fetch('/api/sync-badges', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        earnedBadges,
        badgeTheme,
        newBadges: newBadges || [],
      }),
    }).catch(() => {})
  } catch { /* non-critical */ }
}

export function hydrateBadgesFromServer(serverBadges: {
  earnedBadges?: string[]
  badgeTheme?: string | null
}): void {
  if (typeof window === 'undefined') return
  if (!serverBadges) return

  try {
    if (serverBadges.earnedBadges && serverBadges.earnedBadges.length > 0) {
      const localBadges = getEarnedBadges()
      const merged = Array.from(new Set([...localBadges, ...serverBadges.earnedBadges]))
      if (merged.length > localBadges.length) {
        saveEarnedBadges(merged as BadgeType[])
        console.log('[Badges] Hydrated from server:', merged)
      }
    }

    if (serverBadges.badgeTheme === 'water' || serverBadges.badgeTheme === 'architecture') {
      const localTheme = localStorage.getItem('badge_theme')
      if (!localTheme) {
        localStorage.setItem('badge_theme', serverBadges.badgeTheme)
        console.log('[Badges] Theme hydrated from server:', serverBadges.badgeTheme)
      }
    }
  } catch { /* non-critical */ }
}
