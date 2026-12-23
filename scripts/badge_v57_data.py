#!/usr/bin/env python3
"""LOT Badge Engine v57 — THE SOLSTICE (longest night / the sun returns). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("longest_night","●━━━━●","Longest Night","rare",["longest night","winter solstice","shortest day","darkest day","midwinter"],
  r"longest night|winter solstice|shortest day|darkest day|midwinter",
  "The longest night is a number on a calendar, not a verdict. Past it, every day gains light. ●━━━━●"),
 ("candle_lit","·ı·","Candle Lit","common",["candle","lit a candle","candlelight","small flame","pilot light"],
  r"candles?|candle.?light|small flame|pilot light",
  "One small flame is enough to find the door. You lit it. ·ı·"),
 ("hearth_warm","╔▲╗","Hearth","uncommon",["hearth","fireplace","by the fire","wood stove","warm room"],
  r"hearth|fireplace|by the fire|wood stove|warm room",
  "A place to be warm is a place to be whole. Pull the chair closer. ╔▲╗"),
 ("hibernate_mode","z·Z·z","Hibernate Mode","uncommon",["hibernate","hibernating","hibernation","winter mode","going dormant"],
  r"hibernat(e|es|ed|ing|ion)|winter mode|going dormant",
  "Bears do not apologise for February. Low power is a feature. z·Z·z"),
 ("frost_bloom","❄·∗·❄","Frost Bloom","uncommon",["frost","frosted","ice crystals","first frost","frozen window"],
  r"frost(ed|y)?|ice crystals|frozen window",
  "Cold draws ferns on glass overnight. Even stillness makes patterns. ❄·∗·❄"),
 ("snow_day","·∗·∗·∗·","Snow Day","common",["snow day","snowed in","snowfall","snow globe","white blanket"],
  r"snow day|snowed in|snowfall|snow globe|white blanket",
  "The world pressed pause and nobody blamed you. Take the day. ·∗·∗·∗·"),
 ("cocoa_steam","~)‾)~","Steaming Mug","common",["hot tea","steeping","cocoa","steaming mug","hot chocolate"],
  r"hot tea|steeping|cocoa|steaming mug|hot chocolate",
  "Both hands around something warm: the oldest self-care technology we have. ~)‾)~"),
 ("evergreen_hold","▲·▲·▲","Evergreen","rare",["evergreen","pine tree","still green","holds through winter","fir tree"],
  r"evergreens?|pine tree|still green|holds? through winter|fir tree",
  "Some things stay green on purpose. You are allowed to be one of them. ▲·▲·▲"),
 ("yule_log","▬●▬","Yule Log","uncommon",["yule","yuletide","solstice feast","midwinter feast","wassail"],
  r"\byule(tide)?\b|solstice feast|midwinter feast|wassail",
  "People have burned a log through the dark for six thousand years. You are in good company. ▬●▬"),
 ("lantern_walk","[·]─[·]","Lantern Walk","rare",["lantern","lamplight","streetlight","porch light","string lights"],
  r"lanterns?|lamp.?light|streetlight|porch light|string lights",
  "You are not walking in the dark. You are walking in your own small circle of light. [·]─[·]"),
 ("sun_return","○↗☀","The Sun Returns","epic",["sun returns","days getting longer","returning light","lengthening days","turning point"],
  r"sun returns|days (are )?getting longer|returning light|lengthening days|turning point",
  "Turning point reached. The light comes back one minute at a time. Count the minutes. ○↗☀"),
 ("seed_sleep","·_·_·","Seed Sleeping","epic",["seed sleeping","under the snow","dormant seed","waiting for spring","underground"],
  r"seeds? sleeping|under the snow|dormant seeds?|waiting for spring|underground",
  "Nothing is wrong with the seed that is not yet up. It is working in the dark. ·_·_·"),
]
CAL = [
 ("winter_solstice","●━━○━━●","Winter Solstice","legendary","Dec 21","Northern winter solstice","Dec 21. The longest night of the year. From here the sun climbs back. Light the first candle. ●━━○━━●"),
 ("summer_solstice","○━━●━━○","Summer Solstice","legendary","Jun 21","Northern summer solstice","Jun 21. The longest day. Even at its peak the light starts leaving; enjoy it anyway. ○━━●━━○"),
 ("kepler_day","○·△·○","Kepler Day","legendary","Dec 27","Johannes Kepler born 1571","Johannes Kepler — Dec 27, 1571. Planets move in ellipses, not circles. So do good habits: they come back around. ○·△·○"),
]
BEH = [
 ("solstice_session","·ı·∗·ı·","Solstice Night Log","rare","Write 3 or more Solstice words in a single journal entry","Candle, hearth, frost: you wrote the whole long night in one sitting. ·ı·∗·ı·"),
 ("candle_hour","·ı·16:32","Candle Hour","rare","Check in at 4:32 PM local time","Winter sunset hour. The sky says goodnight; you light the lamp. ·ı·16:32"),
 ("thaw_return","❄→~","Thaw","epic","Check in after a gap of 14 or more days","You were gone a while. Winter does that. The ice does not hold a grudge. ❄→~"),
]
ACH = [
 ("solstice_entry","·ı","Solstice Entry","common","Any 1 Word Turn v47 badge earned","First flame struck. ·ı"),
 ("solstice_class","·ı·ı","Solstice Class","uncommon","Any 10 Word Turn v47 badges earned","Ten small lights. You can read by this. ·ı·ı"),
 ("solstice_complete","·ı·ı·ı","Solstice Complete","rare","All 12 Word Turn v47 badges earned","Every lamp in the house is on. ·ı·ı·ı"),
 ("midwinter_arc","●·☀·●","The Midwinter Arc","epic","solstice_complete AND all 3 Calendar v45 badges","Honour the longest night, the longest day, and the mapmaker of orbits. ●·☀·●"),
 ("forty_seven_engines_arc","☀·●·ı","47 Engines Arc","legendary","1 badge from all 47 Word Turn engines","47 games in the cabinet and you have played every one. ☀·●·ı"),
 ("solstice_opus","●·ı·☀·ı·●","The Solstice Opus","mythic","solstice_complete AND solstice_session AND 650+ total journal entries","A winter's worth of pages, lit by your own candle. ●·ı·☀·ı·●"),
]
MAS = [
 ("solstice_streak","●·21·●","Twenty-One Nights","rare","21 consecutive daily check-ins","Twenty-one nights, one flame. The longest night is behind you. ●·21·●"),
 ("hundred_nights","ı·100·ı","A Hundred Nights","epic","100 consecutive daily check-ins","A hundred nights kept lit. Nobody does this by accident. ı·100·ı"),
 ("solar_return","☀·2191·☀","Solar Return","legendary","2,191+ days since account creation","Six full trips around the sun. Happy birthday, orbit. ☀·2191·☀"),
 ("forty_seven_registers","●·ı·☀·∞","47 Registers","cosmic","1 badge from all 47 Word Turn engines","Forty-seven word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v58. ●·ı·☀·∞"),
]
SEC = [
 ("stonehenge_align","═╤═╤═","Stonehenge Alignment","legendary",["stonehenge","newgrange","megalith","standing stones","sunrise through the passage"],
  r"stonehenge|newgrange|megaliths?|standing stones|sunrise through the passage",
  "They aligned the stones so the sun would find the door on the shortest day. You are still doing the same thing. ═╤═╤═"),
 ("aurora_veil","≈≋≈≋≈","Aurora Veil","mythic",["aurora","northern lights","borealis","green sky","curtain of light"],
  r"auroras?|northern lights|borealis|green sky|curtain of light",
  "The sky put on a show for anyone willing to stand outside in the cold. ≈≋≈≋≈"),
 ("midnight_sun","◯═◯","Midnight Sun","mythic",["midnight sun","polar night","arctic circle","polar day","never sets"],
  r"midnight sun|polar night|arctic circle|polar day|never sets",
  "At the edge of the map the sun refuses to set, and then refuses to rise. Both are survivable. ◯═◯"),
]
