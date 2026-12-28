#!/usr/bin/env python3
"""LOT Badge Engine v60 — THE DOJO (kata, belts, breath, zanshin). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("dojo_enter","[⌂]","Bow In","uncommon",["dojo","bow in","step on the mat","shoshin","beginner's mind"],
  r"dojo|bow(ed)? in|step(ped)? on(to)? the mat|shoshin|beginner'?s mind",
  "You bowed at the door. Everything outside can wait on the shoes rack. [⌂]"),
 ("kata_flow","→↓←↑","Kata Flow","common",["kata","the form","repetition","muscle memory","same drill"],
  r"kata|the form|repetition|muscle memory|same drill",
  "Same moves, a thousand times, until the moves do you. The routine is the practice. →↓←↑"),
 ("white_belt","▭═","White Belt","common",["white belt","first day","newbie","total beginner","day one"],
  r"white belt|first day|newbie|total beginner|day one",
  "Everyone holds this rank first. It is the only rank you cannot lose. ▭═"),
 ("belt_up","═■═▲","Belt Up","rare",["belt up","new belt","black belt","promotion","grading"],
  r"belt up|new belt|black belt|promotion|grading",
  "A belt is just where the fabric got tired. The skill is the point. ═■═▲"),
 ("breath_kiai","◉))))","Kiai","uncommon",["kiai","exhale","out breath","breathe out","hara"],
  r"kiai|exhale|out breath|breathe out|hara",
  "Breathe out like you mean it. The shout is just a loud exhale. ◉))))"),
 ("sensei_voice","‹●›","Sensei Voice","common",["sensei","my teacher","my mentor","the master","senpai"],
  r"sensei|my teacher|my mentor|the master|senpai",
  "Every teacher was a student with one more year of falling down. ‹●›"),
 ("mat_roll","◠◡◠◡","Ukemi","uncommon",["ukemi","break fall","fall safely","roll out","learning to fall"],
  r"ukemi|break.?fall|fall safely|roll out|learning to fall",
  "Learn to fall and you stop being afraid of the floor. Roll, rise, continue. ◠◡◠◡"),
 ("mokuso","( – )","Mokuso","rare",["mokuso","seiza","still the mind","close your eyes","sit quietly"],
  r"mokuso|seiza|still the mind|close your eyes|sit quietly",
  "Two minutes of kneeling silence before and after. The fight is optional; this is not. ( – )"),
 ("empty_cup","[∅]","Empty Cup","rare",["empty cup","empty your cup","unlearn","drop the ego","humble"],
  r"empty (your )?cup|unlearn|drop the ego|humble",
  "A full cup cannot be filled. Pour out what you already know. [∅]"),
 ("wax_on","↻ ↺","Wax On, Wax Off","common",["wax on","wax off","paint the fence","sand the floor","karate kid"],
  r"wax on|wax off|paint the fence|sand the floor|karate kid",
  "The chores were the training. The training was the chores. ↻ ↺"),
 ("ma_ai","▌ · ▐","Ma-ai","epic",["ma-ai","maai","space between","the pause","breathing room"],
  r"ma.?ai|space between|the pause|breathing room",
  "The right distance is neither close nor far. Leave room to breathe. ▌ · ▐"),
 ("zanshin","◉──→◉","Zanshin","epic",["zanshin","remaining mind","stay aware","follow through","after the move"],
  r"zanshin|remaining mind|stay aware|follow.?through|after the move",
  "The move ends. The attention does not. Stay present in the afterglow. ◉──→◉"),
]
CAL = [
 ("kagami_biraki","◯/◯·11","Kagami Biraki","legendary","Jan 11","the dojo's New Year opening, break the mirror rice cakes","Jan 11. The dojo opens the year. Break the rice cake, share the sweet, train. ◯/◯·11"),
 ("kano_day","⇄·28","The Gentle Way","legendary","Oct 28","Jigoro Kano, founder of judo, born 1860","Oct 28. Maximum efficiency, minimum effort. Mutual welfare and benefit. ⇄·28"),
 ("ueshiba_day","≈◯≈·14","Harmony","legendary","Dec 14","Morihei Ueshiba, founder of aikido, born 1883","Dec 14. Do not fight the force. Blend, redirect, stay centered. ≈◯≈·14"),
]
BEH = [
 ("dojo_session","[⌂]x3","Dojo Session","rare","Write 3 or more Dojo words in a single journal entry","Bow, drill, breathe, sit. A full class in one entry. [⌂]x3"),
 ("kata_week","→↓←↑ 7d","Kata Week","rare","7 consecutive daily check-ins","Seven days, same form. The routine took root. →↓←↑ 7d"),
 ("dawn_dojo","◐ 05:00","Dawn Dojo","epic","Check in between 5:00 and 6:59 AM local time","Before the world wakes, you were on the mat. ◐ 05:00"),
]
ACH = [
 ("dojo_entry","[D]","Dojo Entry","common","Any 1 Word Turn v50 badge earned","You stepped on the mat. [D]"),
 ("dojo_class","[D][D]","Dojo Class","uncommon","Any 10 Word Turn v50 badges earned","Ten drills in the logbook. [D][D]"),
 ("dojo_complete","[D][D][D]","Dojo Complete","rare","All 12 Word Turn v50 badges earned","Every technique on the wall is learned. [D][D][D]"),
 ("belt_arc","═■═·◉","The Belt Arc","epic","dojo_complete AND all 3 Calendar v48 badges","Kagami Biraki, Kano and Ueshiba: the full dojo calendar. ═■═·◉"),
 ("kata_arc","[D]·→↓","The Kata Arc","epic","dojo_class AND kata_week AND yellow_belt","Words, a week of routine and three weeks of showing up. [D]·→↓"),
 ("dojo_opus","[D]·∞·═■═","The Dojo Opus","mythic","dojo_complete AND dojo_session AND black_belt","Three hundred days of practice. The belt is a footnote. [D]·∞·═■═"),
]
MAS = [
 ("yellow_belt","═▲═ 21","Yellow Belt","rare","21 distinct check-in days","Twenty-one days. The habit has a grip now. ═▲═ 21"),
 ("brown_belt","═■═ 150","Brown Belt","epic","150 distinct check-in days","One hundred fifty days. You are teaching newcomers by example. ═■═ 150"),
 ("black_belt","═█═ 300","Black Belt","legendary","300 distinct check-in days","Three hundred days. Shodan: the beginning of the real training. ═█═ 300"),
 ("kata_master","→↓←↑ 60d","Kata Master","legendary","60 consecutive daily check-ins","Sixty days in a row. The form lives in your hands now. →↓←↑ 60d"),
]
SEC = [
 ("no_mercy","☠ NO MERCY","No Mercy","legendary",["strike first","strike hard","no mercy","sweep the leg","cobra kai"],
  r"strike first|strike hard|no mercy|sweep the leg|cobra kai",
  "Strike first against procrastination. Strike hard against doubt. Show yourself mercy. ☠ NO MERCY"),
 ("secret_ingredient","≋ ∅ ≋","The Secret Ingredient","mythic",["no secret ingredient","there is no secret","skadoosh","dragon warrior","inner peace"],
  r"no secret ingredient|there is no secret|skadoosh|dragon warrior|inner peace",
  "There is no secret ingredient. It is just you, believing it. ≋ ∅ ≋"),
 ("know_kung_fu","▌▌ KUNG FU","I Know Kung Fu","mythic",["i know kung fu","jump program","sparring program","free your mind","show me"],
  r"i know kung fu|jump program|sparring program|free your mind|show me",
  "Download complete. Show me. Then rest, because you also need sleep. ▌▌ KUNG FU"),
]
