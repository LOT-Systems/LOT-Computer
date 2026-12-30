#!/usr/bin/env python3
"""LOT Badge Engine v61 — THE GREENHOUSE (sow, water, prune, wait, harvest). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("greenhouse_enter","[^^^]","Glass Door","uncommon",["greenhouse","glasshouse","conservatory","grow room","potting shed"],
  r"green ?house|glass ?house|conservatory|grow room|potting shed",
  "You stepped inside where the weather is on your side. Warm air, wet glass. [^^^]"),
 ("seed_tray","▫▫▫▫","Seed Tray","common",["sow","sowing","seed tray","plant a seed","germinate"],
  r"sow(s|ed|n|ing)?|seed tray|plant(ed)? a seed|germinat(e|ed|ing|ion)",
  "Small things, planted in rows, on faith. Nothing is visible yet. That is normal. ▫▫▫▫"),
 ("sprout_up","·|·","First Sprout","common",["sprout","sprouting","seedling","first leaves","cotyledon"],
  r"sprout(s|ed|ing)?|seedlings?|first leaves|cotyledons?",
  "Something green pushed through. You did not make it grow. You made room. ·|·"),
 ("watering_can","[=~~","Watering Can","common",["water the plants","watering can","watered","mist","drip"],
  r"water(ed|ing)? the (plants?|garden|ferns?)|watering can|i watered|misting|mist the",
  "Not too much. Not too little. Water, then wait. Care is a rhythm. [=~~"),
 ("green_thumb","(♣)","Green Thumb","uncommon",["green thumb","houseplant","my plants","fern","succulent"],
  r"green thumb|house ?plants?|my plants?|ferns?|succulents?",
  "Nobody is born with one. You kill a few plants, then you listen. (♣)"),
 ("photosynth","☼→▲","Photosynthesis","uncommon",["sunlight","sun room","grow light","photosynthesis","south window"],
  r"sunlight|sun ?room|grow lights?|photosynthesis|south.?facing window",
  "Light in, sugar out. You also run on light, and you also forget. ☼→▲"),
 ("compost_turn","≈▼≈","Compost Turn","rare",["compost","decompose","worm bin","fertilizer","rot into soil"],
  r"compost(s|ed|ing)?|decompos(e|ed|ing)|worm bin|fertili[sz]er|rot(s|ted)? into (the )?soil",
  "Last season's mess becomes this season's soil. Nothing is wasted. ≈▼≈"),
 ("prune_back","✂·|","Prune Back","rare",["prune","pruning","cut back","deadhead","trim"],
  r"prun(e|ed|ing)|cut(ting)? back|deadhead(ing)?|trim(med|ming)? the",
  "Cutting is a kindness. The plant spends energy only on what stays. ✂·|"),
 ("repot_it","[ ]→[  ]","Repot","rare",["repot","bigger pot","root bound","rootbound","outgrew"],
  r"repot(ted|ting)?|bigger pot|root.?bound|outgrew",
  "You outgrew the pot. This is not a failure. This is the next size. [ ]→[  ]"),
 ("slow_bloom","(✿)","Slow Bloom","epic",["bloom","blossom","in flower","flowering","buds"],
  r"bloom(s|ed|ing)?|blossom(s|ed|ing)?|in flower|flowering|\bbuds?\b",
  "It flowered when it flowered, not when you wanted. Worth the wait. (✿)"),
 ("dormancy","(z z z)","Dormancy","epic",["dormant","dormancy","winter rest","overwinter","fallow"],
  r"dormant|dormancy|winter rest|overwinter(ed|ing)?|fallow",
  "Nothing visible happens. Everything underneath is rebuilding. Rest is work. (z z z)"),
 ("first_harvest","\\|/ ◉","First Harvest","epic",["harvest","ripe","first fruit","bumper crop","reap"],
  r"harvest(s|ed|ing)?|ripe(ned)?|first fruits?|bumper crop|reap(ed|ing)?",
  "You ate something you waited for. Remember how that tastes. \\|/ ◉"),
]
CAL = [
 ("burbank_day","▲·7","The Plant Wizard","legendary","Mar 7","Luther Burbank, plant breeder, born 1849","Mar 7. Burbank bred thousands of plants by patient selection. Patience is a method. ▲·7"),
 ("may_day_grow","✿·1","May Day","legendary","May 1","spring's festival of growth, flowers and maypoles","May 1. The hinge of spring. Bring something green indoors. ✿·1"),
 ("world_env_day","◉~5","Small Planet","legendary","Jun 5","World Environment Day, since 1974","Jun 5. A planet is a very large greenhouse. Tend yours. ◉~5"),
]
BEH = [
 ("greenhouse_session","[^^^]x3","Greenhouse Session","rare","Write 3 or more Greenhouse words in a single journal entry","Sow, water, wait. A whole growing season in one entry. [^^^]x3"),
 ("grow_fortnight","·|· 14d","Fortnight of Water","rare","14 consecutive daily check-ins","Two weeks of watering. The roots took hold. ·|· 14d"),
 ("golden_hour_grow","☼ 16:00","Golden Hour","epic","Check in between 4:00 and 5:59 PM local time","Low gold light through glass. The plants lean toward you too. ☼ 16:00"),
]
ACH = [
 ("greenhouse_entry","[G]","Greenhouse Entry","common","Any 1 Word Turn v51 badge earned","The door is open. [G]"),
 ("greenhouse_class","[G][G]","Greenhouse Class","uncommon","Any 10 Word Turn v51 badges earned","Ten kinds of tending in the logbook. [G][G]"),
 ("greenhouse_complete","[G][G][G]","Greenhouse Complete","rare","All 12 Word Turn v51 badges earned","Seed to harvest to rest: the full cycle. [G][G][G]"),
 ("seasons_arc","○◐●◑","The Seasons Arc","epic","greenhouse_complete AND all 3 Calendar v49 badges","Burbank, May Day and the Small Planet: you know your calendar. ○◐●◑"),
 ("tended_arc","[G]··|·","The Tended Arc","epic","greenhouse_class AND grow_fortnight AND sapling_tier","Words, a fortnight of water and a month of showing up. [G]·|·"),
 ("greenhouse_opus","[G]·∞·(♣)","The Greenhouse Opus","mythic","greenhouse_complete AND greenhouse_session AND old_oak","A year of tending. The greenhouse tends you now. [G]·∞·(♣)"),
]
MAS = [
 ("sapling_tier","·|· 30","Sapling","rare","30 distinct check-in days","Thirty days. Roots are the part nobody sees. ·|· 30"),
 ("young_tree","/|\\ 120","Young Tree","epic","120 distinct check-in days","One hundred twenty days. You cast shade now. /|\\ 120"),
 ("old_oak","♣♣♣ 365","Old Oak","legendary","365 distinct check-in days","A full year of days. Rings count themselves. ♣♣♣ 365"),
 ("evergreen_90","♣ 90d","Evergreen","legendary","90 consecutive daily check-ins","Ninety days without a single dropped leaf. ♣ 90d"),
]
SEC = [
 ("audrey_two","▼ FEED ME","Feed Me","legendary",["feed me","audrey ii","audrey two","little shop of horrors","suddenly seymour"],
  r"feed me|audrey (ii|two)|little shop of horrors|suddenly seymour",
  "Feed me, Seymour. Feed yourself first: water, food, sleep. Then the plant. ▼ FEED ME"),
 ("i_am_groot","I AM GROOT","I Am Groot","mythic",["i am groot","we are groot","groot"],
  r"i am groot|we are groot|\bgroot\b",
  "I am Groot. (Translation: you are allowed to say very little and be fully understood.) I AM GROOT"),
 ("mars_botanist","▲ SOL ▲","Mars Botanist","mythic",["greatest botanist","potatoes on mars","grow potatoes","science the","botanist"],
  r"greatest botanist|potatoes on mars|grow potatoes|science the|botanist",
  "Problem, solve it, next problem. Mark Watney grew dinner on Mars; you can manage Tuesday. ▲ SOL ▲"),
]
