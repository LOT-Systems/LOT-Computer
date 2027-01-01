#!/usr/bin/env python3
"""LOT Badge Engine v52 — THE STARPORT (dock, refuel, check the cargo, launch). Single source of truth for TS/MD/PDF."""
# (id, symbol, name, rarity, trigger-words, regex, unlockMessage)
WORD = [
 ("starport_dock","[=|=]","Docking Bay","uncommon",["dock","docked","landing pad","starport","spaceport","hangar"],
  r"dock(s|ed|ing)?|landing pad|star ?port|space ?port|hangar",
  "Clamps engaged. Nothing is chasing you in here. You are allowed to stop. [=|=]"),
 ("refuel_stop","[F]▮▮▯","Refuel Stop","common",["refuel","fuel up","topped up","recharge","fill the tank"],
  r"refuel(s|ed|ing)?|fuel(l?ed)? up|topped up|recharg(e|ed|ing)|fill(ed)? the tank",
  "No ship flies on fumes for long. Food, water, sleep are fuel, not rewards. [F]▮▮▯"),
 ("cargo_check","[▪▪]","Cargo Check","common",["cargo","manifest","payload","freight","baggage"],
  r"cargo|manifest|payload|freight|baggage",
  "Read the manifest. Some of what you haul was never yours to carry. [▪▪]"),
 ("airlock_pause","|o|","Airlock","uncommon",["airlock","decompress","decompression","pressure equalize","cycle the lock"],
  r"air ?lock|decompress(ed|ing|ion)?|pressure equali[sz]e|cycle the lock",
  "Between work and home, a small room where the pressure evens out. Use it. |o|"),
 ("layover_rest","~zz~","Layover","uncommon",["layover","stopover","shore leave","downtime","off duty"],
  r"layover|stop ?over|shore leave|down ?time|off duty",
  "Crews get shore leave for a reason. Rested pilots land softer. ~zz~"),
 ("launch_window","^|^","Launch Window","rare",["launch window","liftoff","lift off","takeoff","t-minus","countdown"],
  r"launch window|lift ?off|take ?off|t-minus|count ?down",
  "Windows open and close. You noticed this one opening. Go. ^|^"),
 ("autopilot_on","[AP]","Autopilot","rare",["autopilot","cruise control","coasting","drifting along","on rails"],
  r"auto ?pilot|cruise control|coasting|drifting along|on rails",
  "Autopilot is fine for a stretch. Just check the heading now and then. [AP]"),
 ("beacon_lit","·))","Beacon","rare",["beacon","transponder","mayday","sos","ping me"],
  r"beacon|transponder|may ?day|\bsos\b|ping me",
  "You sent a signal. Asking for company is navigation, not failure. ·))"),
 ("pilots_log","[LOG]>","Pilot's Log","rare",["pilot's log","captain's log","ship's log","log entry","stardate"],
  r"pilot'?s log|captain'?s log|ship'?s log|log entry|star ?date",
  "Stardate: today. The log exists so future-you can see how the trip went. [LOG]>"),
 ("jump_drive","»»»","Jump Drive","epic",["jump drive","hyperspace","warp speed","lightspeed","ftl"],
  r"jump drive|hyper ?space|warp speed|light ?speed|\bftl\b",
  "Some days you cover a year's distance. Rest afterwards. The drive needs cooling. »»»"),
 ("hull_repair","[+]","Hull Repair","epic",["hull breach","hull repair","patch the hull","damage report","repairs"],
  r"hull breach|hull repair|patch(ed)? the hull|damage report|repairs?",
  "Damage report: survivable. Patch now, refit later. Both count. [+]"),
 ("star_chart","*·*","Star Chart","epic",["star chart","plot a course","course correction","new heading","navigation"],
  r"star chart|plot(ted)? a course|course correction|new heading|navigation",
  "A small course correction now saves a planet-sized miss later. *·*"),
]
CAL = [
 ("star_trek_day","▲·9/8","Star Trek Day","legendary","Sep 8","Star Trek premiered, 1966","Sep 8, 1966. A future where the crew looks after each other. Infinite diversity, infinite combinations. ▲·9/8"),
 ("asteroid_day","◦·6/30","Asteroid Day","legendary","Jun 30","Tunguska, 1908; UN International Asteroid Day","Jun 30. Look up. Some risks can be spotted early and deflected. ◦·6/30"),
 ("apollo_launch_day","↑·7/16","T-Minus Zero","legendary","Jul 16","Apollo 11 launched, 1969","Jul 16, 1969. Four days to the Moon. One small step first: the countdown. ↑·7/16"),
]
BEH = [
 ("starport_session","[=|=]x3","Starport Session","rare","Write 3 or more Starport words in a single journal entry","Dock, refuel, check the manifest. A whole port call in one entry. [=|=]x3"),
 ("docked_week","[=|=] 7d","Seven Days Docked","rare","7 consecutive daily check-ins","Seven nights on station. The crew knows your name. [=|=] 7d"),
 ("night_watch_log","☾ 03:00","Night Watch","epic","Check in between 3:00 and 4:59 AM local time","Graveyard shift. Quiet decks, blinking lights. Someone has to keep watch. ☾ 03:00"),
]
ACH = [
 ("starport_entry","[S]","Starport Entry","common","Any 1 Word Turn v52 badge earned","The bay doors are open. [S]"),
 ("starport_class","[S][S]","Starport Class","uncommon","Any 10 Word Turn v52 badges earned","Ten kinds of port call in the logbook. [S][S]"),
 ("starport_complete","[S][S][S]","Starport Complete","rare","All 12 Word Turn v52 badges earned","Dock to departure: the full turnaround. [S][S][S]"),
 ("flight_plan_arc","▲◦↑","The Flight Plan Arc","epic","starport_complete AND all 3 Calendar v50 badges","Star Trek, the asteroid belt and the Moon launch: your calendar is charted. ▲◦↑"),
 ("crew_arc","[S]··[=|=]","The Crew Arc","epic","starport_class AND docked_week AND cadet_tier","Words, a week on station and six weeks aboard. You are crew now. [S]··[=|=]"),
 ("starport_opus","[S]·∞·*","The Starport Opus","mythic","starport_complete AND starport_session AND captain_tier","A year of port calls. The station runs on your schedule. [S]·∞·*"),
]
MAS = [
 ("cadet_tier","★ 45","Cadet","rare","45 distinct check-in days","Forty-five days. You know where the airlocks are. ★ 45"),
 ("pilot_tier","★★ 180","Pilot","epic","180 distinct check-in days","Half a year of flight hours. Your hands know the controls. ★★ 180"),
 ("captain_tier","★★★ 365","Captain","legendary","365 distinct check-in days","A year of days. The chair fits. ★★★ 365"),
 ("long_haul_60","»» 60d","Long Haul","legendary","60 consecutive daily check-ins","Sixty days on the long haul. Supplies holding. Crew steady. »» 60d"),
]
SEC = [
 ("dont_panic","DON'T PANIC","Don't Panic","legendary",["don't panic","hitchhiker","babel fish","towel day","mostly harmless"],
  r"don'?t panic|hitchhiker|babel fish|towel day|mostly harmless",
  "Large friendly letters on the cover. Good advice for a Tuesday. Bring a towel. DON'T PANIC"),
 ("make_it_so","ENGAGE","Make It So","mythic",["make it so","engage","beam me up","set phasers","live long and prosper"],
  r"make it so|\bengage\b|beam me up|set phasers|live long and prosper",
  "Decision made, crew aligned, course set. Engage. ENGAGE"),
 ("kessel_run","12 PARSECS","Kessel Run","mythic",["kessel run","millennium falcon","never tell me the odds","it's a trap"],
  r"kessel run|millennium falcon|never tell me the odds|it'?s a trap",
  "Less than twelve parsecs, rough landing, good company. Never tell me the odds. 12 PARSECS"),
]
