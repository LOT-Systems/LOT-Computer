#!/usr/bin/env python3
"""LOT Badge Engine v59 — THE ARENA (training, sparring, comeback, NEW GAME+). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("arena_enter","[|◉|]","Enter the Arena","uncommon",["arena","into the ring","step up","walk-in","fight night"],
  r"arena|into the ring|step(ped)? up|walk.?in|fight night",
  "The door opens. The crowd is you, cheering for you. Step in. [|◉|]"),
 ("training_montage","♪▲▲▲","Training Montage","common",["training montage","drills","reps","one more rep","practice"],
  r"training montage|drills?|reps|one more rep|practice",
  "Cue the music. Nobody films the boring part, but it is the part that works. ♪▲▲▲"),
 ("sparring_round","◄o·o►","Sparring Round","common",["sparring","spar","rematch","round one","practice fight"],
  r"sparring|spar|rematch|round one|practice fight",
  "Low stakes, real learning. Practice the hard conversation here first. ◄o·o►"),
 ("corner_crew","[+]·[+]","Corner Crew","uncommon",["in my corner","cornerman","my coach","trainer","my people"],
  r"in my corner|corner ?man|my coach|trainer|my people",
  "Between rounds somebody hands you water and the truth. Keep those people close. [+]·[+]"),
 ("champion_belt","╞═◆═╡","Champion Belt","epic",["champion","title fight","title belt","the belt","undefeated"],
  r"champions?|title fight|title belt|the belt|undefeated",
  "Not for never losing. For getting back up every time. ╞═◆═╡"),
 ("glass_jaw","▒▓░ HIT","Glass Jaw","common",["glass jaw","took a hit","knocked down","knockout","got hit"],
  r"glass jaw|took a hit|knocked down|knockout|got hit",
  "A hit is data, not a verdict. Check your guard and breathe. ▒▓░ HIT"),
 ("get_back_up","▁▃▅▇","Get Back Up","rare",["get back up","got back up","stand back up","rise again","fall seven"],
  r"get back up|got back up|stand back up|rise again|fall seven",
  "Fall seven, stand eight. The count only matters if you stay down. ▁▃▅▇"),
 ("tap_out","[T]·[T]","Tap Out","uncommon",["tap out","white towel","throw in the towel","rest day","not today"],
  r"tap out|white towel|throw in the towel|rest day|not today",
  "Tapping out is a legal move. The match resumes tomorrow. [T]·[T]"),
 ("cooldown_lap","~≈~≈~","Cooldown Lap","common",["cool down","cooldown","stretching","foam roll","recovery day"],
  r"cool.?down|stretching|foam roll(er|ing)?|recovery day",
  "The workout is not over until the cooldown. Neither is the day. ~≈~≈~"),
 ("battle_scars","╱╱╲╲","Battle Scars","rare",["battle scars","scars","war wounds","healed over","old wounds"],
  r"battle scars?|scars?|war wounds?|healed over|old wounds?",
  "Each one is a level you cleared. They are the proof, not the damage. ╱╱╲╲"),
 ("heavy_bag","(●)||","Heavy Bag","common",["heavy bag","punching bag","shadowboxing","shadow box","hit something"],
  r"heavy bag|punching bag|shadow.?box(ing)?|hit something",
  "Put the anger somewhere that swings back honestly. Then unclench. (●)||"),
 ("ng_plus","NG+","New Game Plus","epic",["new game plus","new game+","ng+","second playthrough","carry over"],
  r"new game plus|new game\+|ng\+|second playthrough|carry over",
  "Same world, your stats carried over. This is the run where it clicks. NG+"),
]
CAL = [
 ("ng_plus_dawn","NG+·01","NG+ Dawn","legendary","Jan 1","New Year's Day, the start of New Game Plus","Jan 1. New Game Plus loaded. Stats carried over, enemies slightly easier than you fear. NG+·01"),
 ("ali_day","◄●►·17","Float Like a Butterfly","legendary","Jan 17","Muhammad Ali born 1942","Jan 17. Float, sting, rest, repeat. Even legends scheduled their recovery. ◄●►·17"),
 ("dragon_day","≈≈≈·27","Be Water, Friend","legendary","Nov 27","Bruce Lee born 1940","Nov 27. Empty your cup. Be water. Today is a good day to adapt. ≈≈≈·27"),
]
BEH = [
 ("arena_session","[|◉|]x3","Arena Session","rare","Write 3 or more Arena words in a single journal entry","Warm-up, sparring, cooldown: a full training session in one entry. [|◉|]x3"),
 ("comeback_kid","▁▃▅▇ ↑","Comeback Kid","epic","Check in after a gap of 14 or more days away","You were away and you came back. That is the entire sport. ▁▃▅▇ ↑"),
 ("rematch_ready","◄o·o► ↻","Rematch Ready","rare","Check in on 5 days in the same week","Five rounds in one week. The rematch is already on your calendar. ◄o·o► ↻"),
]
ACH = [
 ("arena_entry","[A]","Arena Entry","common","Any 1 Word Turn v49 badge earned","You stepped through the door. [A]"),
 ("arena_class","[A][A]","Arena Class","uncommon","Any 10 Word Turn v49 badges earned","Ten entries in the fight log. [A][A]"),
 ("arena_complete","[A][A][A]","Arena Complete","rare","All 12 Word Turn v49 badges earned","Every move in the fight log is unlocked. [A][A][A]"),
 ("ng_plus_arc","NG+·◄o►","The NG+ Arc","epic","arena_complete AND all 3 Calendar v47 badges","New Year, Ali and Bruce Lee: the full gym wall. NG+·◄o►"),
 ("iron_will_arc","[A]·30","Iron Will Arc","epic","arena_class AND iron_streak","A class of entries and a month-long streak. Iron will. [A]·30"),
 ("arena_opus","[A]·∞·NG+","The Arena Opus","mythic","arena_complete AND arena_session AND comeback_kid","You trained, you fell, you came back. Roll the credits. [A]·∞·NG+"),
]
MAS = [
 ("round_ten","R·10","Round Ten","rare","10 distinct check-in days","Ten rounds in. The warm-up is over. R·10"),
 ("century_club","R·100","Century Club","epic","100 distinct check-in days","One hundred rounds. The gym knows your name. R·100"),
 ("iron_streak","▓▓▓ 30d","Iron Streak","epic","30 consecutive daily check-ins","Thirty days without missing. Iron. ▓▓▓ 30d"),
 ("titan_streak","▓▓▓▓▓ 100d","Titan Streak","legendary","100 consecutive daily check-ins","One hundred days. Mythology is made of less. ▓▓▓▓▓ 100d"),
]
SEC = [
 ("finish_him","☠ FATALITY","Finish Him","legendary",["finish him","flawless victory","fatality","mortal kombat","get over here"],
  r"finish him|flawless victory|fatality|mortal kombat|get over here",
  "Flawless victory over the inner critic. It did not even land a hit. ☠ FATALITY"),
 ("hadouken_shout","◄◄ ○ ►►","Hadouken","mythic",["hadouken","shoryuken","street fighter","sonic boom","you must defeat sheng long"],
  r"hadouken|shoryuken|street fighter|sonic boom|sheng long",
  "Quarter circle, forward, punch. Say it out loud. Feel better. ◄◄ ○ ►►"),
 ("take_this_sword","†→☺","Take This","mythic",["it's dangerous to go alone","dangerous to go alone","take this","old man in the cave","wooden sword"],
  r"it'?s dangerous to go alone|dangerous to go alone|take this|old man in the cave|wooden sword",
  "It is dangerous to go alone. Take this: a friend, a plan, a rest. †→☺"),
]
