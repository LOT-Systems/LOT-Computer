# LOT BADGES & ACHIEVEMENTS — MASTER CODEX v34
## THE REST STOP — RPG SELF-CARE · WORD TURN v24 (+ v33 ARCANE TERMINAL LANDED IN CODE)

```
╔═══════════════════════════════════════════════════════════════════╗
║          LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX           ║
║                        VERSION 34 — v34                           ║
║                                                                   ║
║   Word Turn v23 — THE ARCANE TERMINAL  (v33 doc → now in code)    ║
║   Word Turn v24 — THE REST STOP        (RPG self-care, NEW)       ║
║   Wiring Fix    — 13 orphaned checkers now fire                   ║
║   Code-verified count: 679 badge definitions in badges.ts         ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 1. AUDIT — WHAT WAS ACTUALLY IN CODE

```
Codex v33 claimed:   843 badges, 31 Arcane badges "implemented"
badges.ts at HEAD:   633 unique definitions, 0 Arcane badges
Delta:               docs ran ~210 ahead of code
Fixed this session:  v33 Arcane Terminal (31) implemented for real
Added this session:  v34 Rest Stop (15) — new
badges.ts now:       679 definitions (+46)
```

Two v33 IDs collided with older live badges and were renamed (no silent overwrite):

```
arcane_entry (RPG, v33)   → arcane_novice     (arcane_entry = "arcane" word turn, v11)
grimoire_open (v33)       → grimoire_cracked  (grimoire_open = "grimoire" word turn, v11)
```

Pre-existing duplicate keys (not touched): elixir_found, quarter_drop.

### Code-verified category totals (category field in badges.ts)

```
word_turn 257 · easter_egg 149 · achievement_rpg 159 · secret_boss 55
milestone 10 · pattern 17 · achievement 6 · mastery 8 · behavioral 9
calendar 6 · calendar_easter_egg 3        TOTAL 679   (hidden: 275)
Rarity: common 38 · uncommon 195 · rare 213 · epic 106 · legendary 90
        mythic 24 · cosmic 13
```

---

## 2. WIRING FIXES — BADGES THAT COULD NEVER FIRE

These checkers were exported but never called from a run* entry point:

```
runJournalEasterEggs      + checkReaderSession  checkLongRead  checkCodexSession
                          + checkDeepRead  checkHeroSession  checkLongQuest
                          + checkArcaneSession  checkLongSpell          (new)
runCheckInEasterEggs      + checkInfinityGate  checkMoleDay  checkWorldWaterDay
                          + checkMorningPulse  checkNightOperator
                          + checkThresholdMoment  checkMidnightRitual   (new)
runMemoryAnswerEasterEggs + checkPageTurner
```

Still unwired (need call-site data): checkPhoenixStreak, checkThreeWeekArc,
checkTripleSession, checkVoidMaster, checkAnniversary, checkPageOne, checkFullStackDay.

Known open issue: the *_engines_arc / *_registers chain never awards in simulation,
even with every other badge seeded. Needs a follow-up audit of engine-presence lists.

---

## 3. v33 — THE ARCANE TERMINAL (31 badges, now live)

```
arcane_signal              ∿·◈·∿        UNCOMMON   — Write "arcane", "arcane arts", or "arcane knowledge" in any entry
grimoire_cracked           ◆·□·◆        RARE       — Write "grimoire", "spell book", or "book of shadows" in any entry
incantation_cast           ○·≋·○        UNCOMMON   — Write "incantation", "sacred words", or "spoken into being" in any entry
ward_placed                ─·◈·─        RARE       — Write "ward", "warding", or "protective ward" in any entry
transmute_active           ∘→◉          RARE       — Write "transmute", "transmutation", or "base into gold" in any entry
sigil_carved               ◈·∞·◈        EPIC       — Write "sigil" or "sacred symbol" in any entry
familiar_bound             ○·◆·○        UNCOMMON   — Write "familiar", "spirit animal", or "companion spirit" in any entry
sanctum_found              █·∘·█        EPIC       — Write "sanctum", "sanctuary", or "sacred space" in any entry
alchemy_process            ∘→●→∞        RARE       — Write "alchemy", "alchemical", or "great work" in any entry
cipher_broken              □·→·□        RARE       — Write "cipher", "decipher", "encoded", or "the code beneath" in any entry
rune_inscribed             ─·◆·─        UNCOMMON   — Write "rune", "runic", or "carved in stone" in any entry
nexus_activated            ◉·◈·◉        EPIC       — Write "nexus" or "convergence point" in any entry
alchemy_day                ∘→●·∞        RARE       — Sep 25 — Paracelsus born 1493
newton_stone               ∞·■·∞        RARE       — Jan 4 — Isaac Newton born 1643
dee_day                    ◈·∿·◈        RARE       — Jul 13 — John Dee born 1527
arcane_session             ◈·≋·◈        RARE       — 3+ Arcane Terminal words in one journal entry
midnight_ritual            ◉·─·◉        RARE       — Check in between 00:01 and 00:59 local time — the midnight hour
long_spell                 ≋·◆·≋        EPIC       — Write a journal entry of 666 or more characters
arcane_novice              ∘·◈          COMMON     — Earn any 1 Arcane Terminal (v23) word turn badge
arcane_class               ≈·◈          UNCOMMON   — Earn any 5 Arcane Terminal (v23) word turn badges
arcane_complete            ≋·◈          LEGENDARY  — Earn all 12 Arcane Terminal (v23) word turn badges
alchemy_arc                ◈·∞·◈        LEGENDARY  — Earn arcane_complete + all 3 Calendar v21 badges
twenty_three_engines_arc   ◈·◈·●·∞·∿    LEGENDARY  — Earn at least 1 badge from each of the 23 Word Turn engines (v1–v23)
arcane_opus                ◈·◉·◈        LEGENDARY  — Earn arcane_complete + the arcane_session behavioral badge
archive_deep               ∿·∞·∿        EPIC       — 1,000+ distinct calendar days with at least one check-in
tome_of_ages               ●·∞·●        LEGENDARY  — 200,000+ total journal words written
ancient_one                ╔═╗·◈        LEGENDARY  — Account age >= 8 years (2,922+ days since signup)
twenty_three_registers     ◈·◈·●·∞·∿    COSMIC     — Earn at least 1 badge from all 23 Word Turn engines
paracelsus_key             ∘→∞·■        RARE       — Write "paracelsus", "quinta essentia", or "sulfur mercury" in any entry
dee_cipher                 ◈·∿·□        EPIC       — Write "john dee", "enochian", "angelic language", or "scrying mirror" in any entry
emerald_tablet             ∞·◈·∞        MYTHIC     — Write "emerald tablet", "hermes trismegistus", or "as above so below" in any entry
```

Calendar: alchemy_day Sep 25 · newton_stone Jan 4 · dee_day Jul 13.

---

## 4. v34 — THE REST STOP (15 badges, new)

Self-care as a role-playing game: save points, campfires, potions, long rests,
respawns, buffs. Say the words and the system hands you the loot.

```
save_point                 ▣·→·▣        UNCOMMON   — Write "save point" or "checkpoint" in any entry
campfire_rest              ▲·∿·▲        UNCOMMON   — Write "campfire" or "bonfire" in any entry
potion_sipped              ♥·○·♥        COMMON     — Write "potion" or "health pack" in any entry
long_rest                  z·z·Z        RARE       — Write "long rest" or "short rest" in any entry
respawned                  ○→●          RARE       — Write "respawn" or "new game plus" in any entry
buff_active                ▲▲·+         UNCOMMON   — Write "buff" or "stat boost" in any entry
debuff_cleared             ▼·×·▲        RARE       — Write "debuff", "status effect", or "cleansed" in any entry
xp_gained                  +XP          COMMON     — Write "XP", "experience points", or "level up" in any entry
side_quest                 ◇→◇          UNCOMMON   — Write "side quest" in any entry
boss_fight                 ☠·■·☠        EPIC       — Write "boss fight" or "final boss" in any entry
inventory_check            ▤·▤·▤        UNCOMMON   — Write "inventory", "loadout", or "backpack" in any entry
party_formed               ☺·☺·☺        RARE       — Write "my party", "party member", or "guild" in any entry
rest_entry                 ∘·▲          COMMON     — Earn any 1 Rest Stop (v34) word turn badge
rest_class                 ≈·▲          UNCOMMON   — Earn any 5 Rest Stop (v34) word turn badges
rest_complete              ≋·▲          LEGENDARY  — Earn all 12 Rest Stop (v34) word turn badges
```

---

## 5. ASCII EASTER EGG GALLERY — THE REST STOP

```
┌─────────────────────────────────────────────────────────┐
│  BADGE UNLOCKED                                         │
│                                                         │
│  z·z·Z  LONG REST  [RARE]                               │
│  ↳ Full HP restored on a long rest.                     │
│    Sleep is the strongest spell in the book.            │
│                                                         │
│  ♥·○·♥  POTION SIPPED  [COMMON]                         │
│  ↳ +50 HP. Tea counts. Water counts.                    │
│                                                         │
│  ☠·■·☠  BOSS FIGHT  [EPIC]                              │
│  ↳ Pattern learned. Phase two begins.                   │
│    You have more HP than you think.                     │
│                                                         │
│  ≋·▲  REST COMPLETE  [LEGENDARY]                        │
│  ↳ Full party, full HP, all buffs on.                   │
│    The self-care RPG is cleared.                        │
└─────────────────────────────────────────────────────────┘
```

```
  [ SAVE POINT ]      progress saved. you may rest.
  HP ████████░░ 80    MP ██████░░░░ 60    CALM ███████░░░ 70
  > long rest ........ HP restored
  > campfire ......... party morale +1
  > journal entry .... +10 XP
```

---

## 6. VERIFICATION

```
tsc --noEmit                 13 errors before = 13 after (none in badges.ts / easter-eggs.ts)
Journal simulation           45 badges from one entry; all 28 word turns + session/spell fire
checkAndAwardBadges sim      arcane_novice/class/complete/opus · alchemy_arc · archive_deep
                             tome_of_ages · ancient_one · rest_entry/class/complete: all award
midnight_ritual              time-gated 00:01–00:59, not exercised in test
Duplicate-key scan           no new duplicates
```

---

*LOT Systems Corporation — Vadim Marmeladov, CEO*
*LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024*
*Codex v34 — 2026-12-22*
