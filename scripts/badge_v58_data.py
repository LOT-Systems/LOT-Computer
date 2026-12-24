#!/usr/bin/env python3
"""LOT Badge Engine v58 — THE LAST SAVE (year-end checkpoint / New Game+). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("year_in_review","[◄◄]","Rewind the Year","uncommon",["year in review","year's end","year end","this year taught me","looking back at the year"],
  r"year in review|year'?s end|year.?end|this year taught me|looking back at the year",
  "You pressed rewind and watched the whole season, not just the bad levels. [◄◄]"),
 ("credits_roll","▒▒▒↑▒▒▒","Credits Roll","rare",["credits roll","end credits","closing credits","final scene","epilogue"],
  r"credits roll|end credits|closing credits|final scene|epilogue",
  "Roll the names of everyone who helped you this year. Yours goes first. ▒▒▒↑▒▒▒"),
 ("backpack_audit","[▒▒▒]","Backpack Audit","common",["backpack","unpack","what i'm carrying","pack light","carry-on"],
  r"backpacks?|unpack(ed|ing)?|what i'?m carrying|pack light|carry.?on",
  "Open the bag. Keep what is useful, drop what is only heavy. [▒▒▒]"),
 ("gift_to_self","▣═▣","Gift to Self","common",["gift to myself","present for myself","unwrap","gift wrapped","a gift"],
  r"gift to myself|present for myself|unwrap(ped|ping)?|gift.?wrapped|a gift",
  "Self-care is a gift you are allowed to give without a holiday. ▣═▣"),
 ("toast_raised","╰o╯","Toast Raised","common",["raise a glass","cheers","clink","toast","sparkling"],
  r"raise a glass|cheers|clink(ed|ing)?|toast(ed|ing)? to|sparkling",
  "To the people, the habits and the small wins. Cheers. ╰o╯"),
 ("sparkler_trail","·∗✦∗·","Sparkler Trail","uncommon",["fireworks","sparkler","firecracker","countdown to midnight","ball drop"],
  r"fireworks|sparklers?|firecrackers?|countdown to midnight|ball drop",
  "A bright line written on the dark and gone in a second. Worth it anyway. ·∗✦∗·"),
 ("resolution_draft","□→□","Resolution Draft","uncommon",["resolution","new leaf","intention for next year","goal for the year","i vow"],
  r"resolutions?|new leaf|intentions? for next year|goals? for the year|i vow",
  "A draft, not a contract. Write it in pencil and adjust the difficulty as you play. □→□"),
 ("time_capsule","[◷]▼","Time Capsule","rare",["time capsule","letter to future me","dear future me","note to future self","future self"],
  r"time capsule|letter to future me|dear future me|note to future self|future self",
  "Future You will open this on a hard day and be glad someone left a note. [◷]▼"),
 ("thanks_logged","♡+1","Thanks Logged","common",["thankful","grateful for","gratitude list","counting blessings","appreciate"],
  r"thankful|grateful for|gratitude list|counting blessings|appreciate",
  "Gratitude is a +1 that never runs out. Logged. ♡+1"),
 ("boss_survived","▓▓░ WIN","Boss Survived","epic",["survived the year","made it through","got through it","hardest part of the year","still here"],
  r"survived the year|made it through|got through it|hardest part of the year|still here",
  "You are still here. That is the whole high score. ▓▓░ WIN"),
 ("blank_page","□ □ □","Blank Page","uncommon",["blank page","clean slate","hit reset","start over","new chapter"],
  r"blank page|clean slate|hit reset|start over|new chapter",
  "Press reset. The cartridge is fine. Only the save file is new. □ □ □"),
 ("limbo_week","~·~·~","Limbo Week","rare",["limbo week","dead week","between chapters","buffering","loading screen"],
  r"limbo week|dead week|between chapters|buffering|loading screen",
  "The week between years is a loading screen. Nothing is wrong. It is loading. ~·~·~"),
]
CAL = [
 ("silent_night_save","·☆·","Silent Night Save","legendary","Dec 24","Christmas Eve, the quiet before the reset","Dec 24. Whatever you celebrate, the world goes quiet tonight. Save here. ·☆·"),
 ("day_after_rest","z·z·z","Day-After Rest","legendary","Dec 26","The day after, permission to do nothing","Dec 26. The day after is for lying on the floor. Leaderboard closed. z·z·z"),
 ("final_save","[SAVE]·31","Final Save","legendary","Dec 31","New Year's Eve, the last checkpoint","Dec 31. Last checkpoint of the year. Write the file, then go enjoy the fireworks. [SAVE]·31"),
]
BEH = [
 ("last_save_session","[◄]·[▒]·[►]","Last Save Session","rare","Write 3 or more Last Save words in a single journal entry","Rewind, credits, resolution: you ran the whole year-end ritual in one sitting. [◄]·[▒]·[►]"),
 ("eleven_pm_save","23:00·SAVE","Eleven O'Clock Save","rare","Check in between 11:00 PM and 11:59 PM on Dec 31","One hour left on the clock and you chose to checkpoint. Calm player. 23:00·SAVE"),
 ("player_one_return","P1·↻","Player One Returns","epic","Check in on the anniversary of your first LOT check-in (300+ days on this device)","One full lap since you pressed START. Player One has returned. P1·↻"),
]
ACH = [
 ("last_save_entry","[S]","Last Save Entry","common","Any 1 Word Turn v48 badge earned","First checkpoint written. [S]"),
 ("last_save_class","[S][S]","Last Save Class","uncommon","Any 10 Word Turn v48 badges earned","Ten notes in the year-end save file. [S][S]"),
 ("last_save_complete","[S][S][S]","Last Save Complete","rare","All 12 Word Turn v48 badges earned","Every slot in the save menu is filled. [S][S][S]"),
 ("year_end_arc","[►]·☆·[S]","The Year-End Arc","epic","last_save_complete AND all 3 Calendar v46 badges","Christmas Eve, the day after, and the last night. The full ceremony. [►]·☆·[S]"),
 ("save_week_arc","[S]·7","Save Week Arc","epic","last_save_class AND week_checkpoint","A week-long streak and a full class of notes. Steady hands. [S]·7"),
 ("last_save_opus","[S]·∞·[►]","The Last Save Opus","mythic","last_save_complete AND last_save_session AND 200 distinct check-in days","Two hundred days of showing up, then a proper goodbye to the year. [S]·∞·[►]"),
]
MAS = [
 ("week_checkpoint","[S]·7d","Week Checkpoint","rare","7 consecutive daily check-ins","Seven days, one unbroken chain. Checkpoint reached. [S]·7d"),
 ("full_lap","○→○ 365","Full Lap","epic","365+ days since first check-in on this device","A whole lap around the sun with LOT in your pocket. ○→○ 365"),
 ("two_hundred_saves","[S]·200","Two Hundred Saves","epic","200 distinct check-in days","Two hundred save points. You are a speedrunner of showing up. [S]·200"),
 ("second_lap","○→○→○ 730","Second Lap","legendary","730+ days since first check-in on this device","Two laps. NEW GAME+ with all your stats carried over. ○→○→○ 730"),
]
SEC = [
 ("cake_lie","▒░▒ LIE","The Cake","legendary",["the cake is a lie","still alive","aperture","companion cube","test subject"],
  r"the cake is a lie|still alive|aperture|companion cube|test subject",
  "Yes, there is a cake. It is the one you bake for yourself. Congratulations. Science is done. ▒░▒ LIE"),
 ("twisty_passages","xyzzy","Twisty Little Passages","mythic",["xyzzy","plugh","maze of twisty little passages","colossal cave","you are in a maze"],
  r"xyzzy|plugh|maze of twisty little passages|colossal cave|you are in a maze",
  "Nothing happens. Then, quietly, everything does. >xyzzy"),
 ("dont_panic_towel","┌42┐","Don't Panic","mythic",["don't panic","dont panic","towel day","answer to everything","hitchhiker"],
  r"don'?t panic|towel day|answer to everything|hitchhiker",
  "Mostly harmless. Bring a towel. Keep going. ┌42┐"),
]
