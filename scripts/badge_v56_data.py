#!/usr/bin/env python3
"""LOT Badge Engine v56 — THE OBSERVATORY. Single source of truth for TS/MD/PDF generation."""
# (id, symbol, name, rarity, description-quoted-words, regex, unlockMessage)
WORD = [
 ("star_gaze","·✦·","Stargazer","common",["stargazing","look up at","night sky","stars tonight","under the stars"],
  r"star.?gaz(e|ed|ing)|look(ed|ing)? up at|night sky|stars tonight|under the stars",
  "You looked up. Most days nobody does. The sky has been waiting. ·✦·"),
 ("telescope_aim","○─◉","Scope Aimed","uncommon",["telescope","zoom out","long view","big picture","aim high"],
  r"telescopes?|zoom(ed|ing)? out|long view|big picture|aim high",
  "Zoom out until the problem is the size of a pixel. Then zoom back in on what matters. ○─◉"),
 ("orbit_locked","○·◯·○","Orbit Locked","uncommon",["orbit","orbiting","my routine","circling","in orbit"],
  r"orbit(s|ed|ing)?|my routine|circling|in orbit",
  "A stable orbit is a falling that never lands. Routine is gravity you chose. ○·◯·○"),
 ("eclipse_pass","◐·●·◑","Eclipse","rare",["eclipse","totality","the shadow passed","dark moment","sun came back"],
  r"eclipse|totality|shadow passed|dark moment|sun came back",
  "Totality lasts minutes. Then the light returns, exactly on schedule. ◐·●·◑"),
 ("nebula_cloud","░▒▓▒░","Nebula","uncommon",["nebula","nursery of stars","brain fog","foggy","something forming"],
  r"nebula|nursery of stars|brain fog|foggy|something is forming|something forming",
  "Fog is where stars are born. Nothing is clear yet because everything is being made. ░▒▓▒░"),
 ("light_year","←─ly─→","Light Year","rare",["light year","far away","long time ago","old light","ancient light"],
  r"light.?years?|far away|long time ago|old light|ancient light",
  "The light you see left before you were born. Some feelings travel that slowly too. ←─ly─→"),
 ("moon_phase","◯◐●◑◯","Moon Phase","common",["waxing","waning","full moon","new moon","moon phase"],
  r"waxing|waning|full moon|new moon|moon phase",
  "Every phase is the same moon. You are allowed to wax and wane. ◯◐●◑◯"),
 ("zenith_reach","·▲·","Zenith","rare",["zenith","at my peak","highest point","top of the arc","at my best"],
  r"zenith|highest point|top of the arc|at my best|at my peak",
  "The highest point of the arc. The only direction from here is also beautiful. ·▲·"),
 ("comet_pass","═══☄","Comet Pass","rare",["comet","once in a lifetime","rare visitor","shooting star","make a wish"],
  r"comets?|once in a lifetime|rare visitor|shooting star|make a wish",
  "Rare visitors are only visible if you are outside. You were outside. ═══☄"),
 ("supernova_burst","✦·✺·✦","Supernova","epic",["supernova","stardust","burned bright","collapsed and bloomed","born of fire"],
  r"supernova|stardust|burned so bright|burned bright|collapsed and bloomed|born of fire",
  "Every heavy element in you was forged in a dying star. You are recycled light. ✦·✺·✦"),
 ("dark_matter","▒·?·▒","Dark Matter","epic",["dark matter","invisible force","what holds me together","hidden mass"],
  r"dark matter|invisible force|what holds me together|hidden mass",
  "Most of the universe cannot be seen, only felt in how everything else moves. Name what holds you together. ▒·?·▒"),
 ("signal_received","((·))","Signal Received","rare",["radio telescope","anyone out there","listening for","seti","signal from"],
  r"radio telescope|anyone out there|listening for|\bseti\b|signal from",
  "Somebody is listening. You just proved it by sending something out. ((·))"),
]
CAL = [
 ("galileo_day","○─◉·✦","Galileo Day","legendary","Feb 15","Galileo Galilei born 1564","Galileo — Feb 15, 1564. He pointed a tube at Jupiter and found four moons. Looking closely is a radical act. ○─◉·✦"),
 ("sagan_day","·✦·∴·✦·","Sagan Day","legendary","Nov 9","Carl Sagan born 1934","Carl Sagan — Nov 9, 1934. Billions and billions. He taught a species to feel at home in the cosmos. ·✦·∴·✦·"),
 ("hubble_day","◉·∞·◉","Hubble Day","legendary","Nov 20","Edwin Hubble born 1889","Edwin Hubble — Nov 20, 1889. He showed there are other galaxies, and that all of them are leaving. Expansion is normal. ◉·∞·◉"),
]
BEH = [
 ("observatory_session","○─◉·∞","Full Observation Night","rare","Write 3 or more Observatory words in a single journal entry","Telescope, orbit, signal — you ran the whole night's log in one sitting. ○─◉·∞"),
 ("eagle_landed","◐·20:17·◐","The Eagle Has Landed","rare","Check in at 8:17 AM or 8:17 PM local time","20:17 UTC, 20 July 1969. Tranquility Base here. A small step: you showed up at 8:17. ◐·20:17·◐"),
 ("mercury_orbit","◯·88·◯","Mercury Orbit","epic","88 consecutive daily check-ins","Mercury circles the sun in 88 days. So did you. Fastest orbit in the system. ◯·88·◯"),
]
ACH = [
 ("observatory_entry","○·∘","Observatory Entry","common","Any 1 Word Turn v46 badge earned","The dome is open. First light. ○·∘"),
 ("observatory_class","○·≈","Observatory Class","uncommon","Any 10 Word Turn v46 badges earned","Ten lenses ground and polished. You are mapping real sky. ○·≈"),
 ("observatory_complete","○·≋","Observatory Complete","rare","All 12 Word Turn v46 badges earned","The whole instrument array is online. ○·≋"),
 ("cosmic_survey_arc","○·✦","The Cosmic Survey","epic","observatory_complete AND all 3 Calendar v44 badges","Look up, record, and honor the ones who looked first. ○·✦"),
 ("forty_six_engines_arc","✦·○·◉","46 Engines Arc","legendary","1 badge from all 46 Word Turn engines","46 games in the cabinet and you have played every one. ✦·○·◉"),
 ("observatory_opus","○·◉·○","The Observatory Opus","mythic","observatory_complete AND observatory_session AND 600+ total journal entries","A sky atlas written in your own hand. Six hundred nights of observation. ○·◉·○"),
]
MAS = [
 ("lunar_month","◯◐●◑◯","Lunar Month","rare","30 consecutive days of check-ins","One full cycle of the moon without missing a phase. ◯◐●◑◯"),
 ("venus_year","♀·225·♀","Venus Year","epic","225 days since account creation","Venus orbits in 225 days. You have been orbiting this practice just as long. ♀·225·♀"),
 ("halley_return","☄·1826·☄","Halley Return","legendary","1,826+ days since account creation","Five years. A comet returns; so did you. Look up: it is still there. ☄·1826·☄"),
 ("forty_six_registers","○·✦·◉·∞","46 Registers","cosmic","1 badge from all 46 Word Turn engines","Forty-six word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v57. ○·✦·◉·∞"),
]
SEC = [
 ("pale_blue_dot","·","Pale Blue Dot","legendary",["pale blue dot","a mote of dust","suspended in a sunbeam","carl sagan","billions and billions"],
  r"pale blue dot|mote of dust|suspended in a sunbeam|carl sagan|billions and billions",
  "Everyone you love, everyone you know, every day you have ever had — on that dot. Be gentle with it. ·"),
 ("golden_record","◉·♪·◉","The Golden Record","mythic",["golden record","voyager","message to the stars","sounds of earth","interstellar"],
  r"golden record|voyager|message to the stars|sounds of earth|interstellar",
  "You sent a message that will outlast every address you ever had. Greetings in fifty-five languages. ◉·♪·◉"),
 ("event_horizon","●·∞·●","Event Horizon","mythic",["event horizon","black hole","singularity","point of no return","spaghettification"],
  r"event horizon|black hole|singularity|point of no return|spaghettification",
  "Past this line nothing returns the same. Some doors should be crossed on purpose. ●·∞·●"),
]
