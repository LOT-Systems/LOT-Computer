# LOT BADGES & ACHIEVEMENTS — MASTER CODEX v34
## THE DREAM LABORATORY — WORD TURN v24 (+ v33 ARCANE TERMINAL CODE BACKFILL)

```
╔═══════════════════════════════════════════════════════════════════╗
║         LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX            ║
║                        VERSION 34                                 ║
║  Word Turn v23 — THE ARCANE TERMINAL   (code backfill, 31 badges) ║
║  Word Turn v24 — THE DREAM LABORATORY  (new,           31 badges) ║
║  RPG + ARCADE + COMPUTER + SCI-FI BOOK  ::  SELF-CARE PROTOCOL    ║
╚═══════════════════════════════════════════════════════════════════╝
```

---

## 1. ACCOUNTING — ALL BADGE & ACHIEVEMENT SYSTEMS IN LOT

```
LAYER                         LOCATION                                  STATE
────────────────────────────  ────────────────────────────────────────  ──────────
Badge registry (BADGES)       src/client/utils/badges.ts                695 entries
Badge type union (BadgeType)  src/client/utils/badges.ts                695 ids
Award / unlock logic          badges.ts  checkAndAwardBadges()          streak, days, words,
                                                                        age, engine arcs
Easter-egg detectors          src/client/utils/easter-eggs.ts           time, calendar, behavioral,
                                                                        word turns (WORD_TURNS)
Entry points                  runJournalEasterEggs()  (Logs.tsx)        journal text + time
                              runMemoryAnswerEasterEggs() (MemoryWidget) answer text
Persistence                   localStorage  earned_badges               client
Server sync                   POST /api/sync-badges  (routes/api.ts)    server, per user
Hydration                     hydrateBadgesFromServer()                 merge, server->client
Themes                        badge_theme: water | architecture         milestone symbols
Docs                          docs/badges/*.md  (codex v10..v34, guides)
PDFs                          docs/badges/*.pdf, docs/LOT_BADGE_CODEX_*.pdf
```

### 1a. Code-verified registry census (post v34)

```
RARITY      COUNT          HIDDEN (secret) badges: 278
──────────  ─────
common         38          CATEGORY (as written in code)
uncommon      197          ──────────────────────────────
rare          218          word_turn          257
epic          108          achievement_rpg    166
legendary      95          easter_egg         152
mythic         25          secret_boss         58
cosmic         14          pattern             20
──────────  ─────          milestone           10
TOTAL         695          legacy labels       32   (behavioral 9, calendar 6,
                                                    achievement 6, mastery 8,
                                                    calendar_easter_egg 3)
```

> **Ledger note.** Earlier codexes (v10-v33) count 843 badges cumulative. The code registry
> held 633 entries before this session (docs-only increments in some sessions).
> This session adds 62 code-verified badges. The registry above is the source of truth.

---

## 2. THE LOOP — HOW A BADGE IS EARNED

```
  [ INPUT ] ──► [ SCAN ] ──► [ AWARD ] ──► [ QUEUE ] ──► [ SYNC ]
  journal /     WORD_TURNS    awardBadge()  Memory widget  /api/sync-badges
  memory /      calendar      localStorage  shows ↳ line   server merge
  clock         behavioral
```

Every unlock prints one terminal line starting with `↳` and ends with the badge sigil.
Self-care framing: the *vocabulary* is the game. Naming a state in words is the move.

### Symbol legend

```
∘ ·    seed / signal       ≈ ≋    water / flow        ◈ ◉ ●   core / sun / node
░ ▒ ▓ █  fill levels (HP)  ╔═╗ [■]  walls / ward       → ∿ ∞   path / wave / loop
θ δ    brainwave bands     ¤     rune                 ✧ ☀     spark / dawn
```

---

## 2. BADGE ENGINE v33 — THE ARCANE TERMINAL (Word Turn v23)

Status: **code backfill.** The v33 session report and codex listed these 31 badges, but the commit contained docs only. This session implements them in code. Two ids collided with older v12 badges and were renamed: `grimoire_open`→`spellbook_open`, `arcane_entry/class/complete`→`adept_entry/class/complete`.

### Word Turns (12)

```
SIGIL     ID                     RARITY    TRIGGER
──────────────────────────────────────────────────
◈·∿       arcane_signal          uncommon  "arcane", "occult" or "esoteric"
▒·□       spellbook_open         uncommon  "grimoire", "spellbook" or "book of shadows"
∿·●       incantation_cast       common    "incantation", "spell" or "enchant"
[■]       ward_placed            uncommon  "ward", "protection circle" or "boundary spell"
◈→◉       transmute_active       rare      "transmute", "transmutation" or "base metal"
▓·◇       sigil_carved           uncommon  "sigil", "glyph" or "talisman"
○·◈       familiar_bound         uncommon  "familiar", "spirit animal" or "daemon"
╔═╗       sanctum_found          rare      "sanctum", "sacred space" or "inner temple"
◉→●       alchemy_process        rare      "alchemy", "nigredo" or "athanor"
▒·≋       cipher_broken          rare      "cipher", "decode" or "cryptic"
¤·□       rune_inscribed         uncommon  "rune", "futhark" or "inscription"
◈·◈·◈     nexus_activated        epic      "nexus", "ley line" or "convergence"
```

### Calendar Easter Eggs (3)

```
SIGIL     ID               RARITY  DATE   EVENT
───────────────────────────────────────────────
∘→◉       alchemy_day      rare     9/25  Paracelsus born 1493
◆·∞       newton_stone     rare     1/4   Isaac Newton born 1643 (Gregorian 1643-01-04)
◉·▓       dee_day          epic     7/13  John Dee born 1527
```

### Behavioral (3)

```
SIGIL     ID                 RARITY  RULE
─────────────────────────────────────────
◈·■·◈     arcane_session     rare    Write 3+ Arcane Terminal (v23) trigger words in one journal entry
○·●·○     midnight_ritual    rare    Write a journal entry between 23:45 and 00:15 local
▓·666     long_spell         epic    Write a journal entry of 666+ characters
```

### Achievement RPG (6)

```
SIGIL     ID                         RARITY     RULE
────────────────────────────────────────────────────
∘→◈       adept_entry                COMMON     any 1 of 12 word turns
≈→◈       adept_class                UNCOMMON   any 5 of 12
≋→◈       adept_complete             LEGENDARY  all 12
◈·◉       alchemy_arc                LEGENDARY  complete + 3 calendar badges
◈·◈·◉     twenty_three_engines_arc   LEGENDARY  1 badge from each of 23 engines
◉·●·◉     arcane_opus                LEGENDARY  complete + arcane_session
```

### Mastery Tier (4)

```
SIGIL      ID                       RARITY     RULE
───────────────────────────────────────────────────
∿·∞·∿·◈    archive_deep             epic       1000+ distinct calendar days with at least one check-in
●·∞·◈      tome_of_ages             legendary  200,000+ total journal words written
╔═╗·◈      ancient_one              legendary  Account age >= 6 years (2,190+ days since signup)
◈·◈·◈·∞    twenty_three_registers   cosmic     Earn at least 1 badge from all 23 Word Turn engines
```

### Secret Boss (3, hidden)

```
SIGIL     ID               RARITY  TRIGGER
──────────────────────────────────────────
◈·░       paracelsus_key   rare    "paracelsus" or "the dose makes the poison"
◉·▓·◉     dee_cipher       epic    "john dee", "enochian" or "scrying mirror"
▒·◈·▒     emerald_tablet   mythic  "emerald tablet", "as above so below" or "hermes trismegistus"
```

---

## 3. BADGE ENGINE v34 — THE DREAM LABORATORY (Word Turn v24)

Status: **new.** Sleep, dream and brainwave vocabulary for the self-care RPG: logging dreams as loot, sleep as the nightly maintenance patch.

### Word Turns (12)

```
SIGIL     ID                     RARITY    TRIGGER
──────────────────────────────────────────────────
◉·✧       lucid_spark            rare      "lucid", "lucid dream" or "dream control"
∿·░       hypnagogic_drift       rare      "hypnagogic", "hypnopompic" or "drifting off"
░·□       dream_logged           common    "dream journal", "i dreamed" or "last night i dreamt"
~·θ       theta_wave             uncommon  "theta", "theta wave" or "daydream"
≋·δ       delta_deep             uncommon  "delta wave", "deep sleep" or "slow wave"
◉·≈       rem_cycle              uncommon  "rem sleep", "sleep cycle" or "sleep stages"
▒·○       somatic_scan           uncommon  "somatic", "body scan" or "felt sense"
░→●       subconscious_surfaced  rare      "subconscious", "unconscious mind" or "id ego"
∞·░       recurring_dream        rare      "recurring dream", "same dream" or "dream again"
▓·◉       nightmare_faced        rare      "nightmare", "night terror" or "bad dream"
○·●·○     sleep_debt_paid        uncommon  "sleep debt", "caught up on sleep" or "slept in"
◈·░·◈     dreamscape_entered     epic      "dreamscape", "dreamworld" or "oneiric"
```

### Calendar Easter Eggs (3)

```
SIGIL     ID               RARITY  DATE   EVENT
───────────────────────────────────────────────
◉·░       freud_day        rare     5/6   Sigmund Freud born 1856
◈·○       jung_day         rare     7/26  Carl Jung born 1875
░·→·░     nemo_day         epic    10/15  Little Nemo in Slumberland debuted 1905
```

### Behavioral (3)

```
SIGIL     ID                 RARITY  RULE
─────────────────────────────────────────
░·◈·░     dream_session      rare    Write 3+ Dream Laboratory (v24) trigger words in one journal entry
◉·03      witching_log       rare    Write a journal entry between 03:00 and 03:59 local
▒·☀       morning_capture    rare    Write a dream-lab word in a journal entry before 09:00 local
```

### Achievement RPG (6)

```
SIGIL     ID                         RARITY     RULE
────────────────────────────────────────────────────
∘→░       dream_entry                COMMON     any 1 of 12 word turns
≈→░       dream_class                UNCOMMON   any 5 of 12
≋→░       dream_complete             LEGENDARY  all 12
░·◉       oneiric_arc                LEGENDARY  complete + 3 calendar badges
◈·◈·░     twenty_four_engines_arc    LEGENDARY  1 badge from each of 24 engines
░·◉·░     dream_opus                 LEGENDARY  complete + dream_session
```

### Mastery Tier (4)

```
SIGIL      ID                       RARITY     RULE
───────────────────────────────────────────────────
∿·∞·░      lucid_log                epic       1100+ distinct calendar days with at least one check-in
●·∞·░      dream_tome               legendary  250,000+ total journal words written
╔═╗·░      long_sleep               legendary  Account age >= 7 years (2,555+ days since signup)
◈·◈·░·∞    twenty_four_registers    cosmic     Earn at least 1 badge from all 24 Word Turn engines
```

### Secret Boss (3, hidden)

```
SIGIL     ID               RARITY  TRIGGER
──────────────────────────────────────────
◆·○       inception_totem  rare    "inception", "my totem" or "is this a dream"
░·→·◉     nemo_slumber     epic    "slumberland", "little nemo" or "winsor mccay"
█·░·█     morpheus_gate    mythic  "morpheus", "the sandman" or "dreaming realm"
```

---

## 4. SIDE FIXES THIS SESSION

```
[+] checkHeroSession / checkLongQuest / checkThresholdMoment (v19-v22 behaviorals)
    existed in easter-eggs.ts but were never called. Now wired into
    runJournalEasterEggs() so hero_session, long_quest, threshold_moment can unlock.
[+] v33/v34 behaviorals wired in the same entry point.
```

## 5. KNOWN GAPS (not fixed here)

```
[!] Registry has 32 badges using legacy category labels not in the Badge type
    (behavioral/calendar/achievement/mastery/calendar_easter_egg) -> baseline tsc errors (unchanged by this session).
[!] One duplicate object key at badges.ts (TS1117) pre-dates this session.
[!] Older behaviorals (codex session etc.) were not audited for wiring.
```

## 6. NEXT ENGINE — v35 candidates

```
THE ARCADE OF HABITS  (extra lives / combo / boss-rush / high-score / continue? 10..1)
THE GALAXY GUIDE      (don't panic / towel / babel fish / mostly harmless / heart of gold)
THE FIELD STATION     (ranger / trailhead / cairn / camp / forage / canopy / tide-pool)
```

`> PRESS START TO CONTINUE ░░▒▒▓▓██`
