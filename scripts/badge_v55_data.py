#!/usr/bin/env python3
"""LOT Badge Engine v55 — THE LABORATORY. Single source of truth for TS/MD/PDF generation."""
# (id, symbol, name, rarity, description-quoted-words, regex, unlockMessage)
WORD = [
 ("lab_note","⊕·◈·⊕","The Lab Notebook","common",["lab notes","lab notebook","field notes","write it down","log it"],
  r"lab notes?|lab notebook|field notes|write it down|log it|logged it",
  "Every experiment starts with a notebook. You wrote it down; now it is data, not a mood. ⊕·◈·⊕"),
 ("hypothesis_form","∿·▲·∿","Hypothesis Formed","uncommon",["hypothesis","my theory","i predict","what if","if i then"],
  r"hypothesis|hypothes[iz]e|my theory|i predict|what if i|if i .{1,30} then",
  "A testable guess about your own life. Not a promise — a prediction you are brave enough to be wrong about. ∿·▲·∿"),
 ("variable_set","○·≋·○","Variable Isolated","uncommon",["variable","one change","isolate","tweak","adjusting"],
  r"variables?|one change|isolate[ds]?|tweak(ed|ing)?|adjusting",
  "Change one thing at a time. Sleep, or coffee, or screens — not all three. Good science, good self-care. ○·≋·○"),
 ("control_group","□·═·□","The Control","rare",["control group","baseline","normal day","default state","as usual"],
  r"control group|baseline|normal day|default state|business as usual",
  "You cannot see change without a baseline. Today is the control. Tomorrow is the experiment. □·═·□"),
 ("iterate_found","◈→◈→◈","Iteration Engaged","uncommon",["iterate","try again","version two","v2","next attempt"],
  r"iterat(e|ed|ing|ion)|try again|version two|next attempt|second attempt",
  "Attempt n+1. Nobody ships v1 of a life. ◈→◈→◈"),
 ("result_field","▓·∿·▓","Results Are In","rare",["results","outcome","what happened","findings","the data says"],
  r"results are in|the results|findings|the data says|outcome was",
  "The data does not care how you hoped it would go. It only reports. That is a gift. ▓·∿·▓"),
 ("observation_log","○·◉·○","Observer Online","common",["observe","observation","noticed","i notice","watching myself"],
  r"observation|observed|i notice[d]?|watching myself|noticing",
  "To observe without judging is the first instrument of the lab. ○·◉·○"),
 ("blind_test","░·?·░","Blind Test","rare",["blind test","double blind","no expectations","without bias","unbiased"],
  r"blind test|double.blind|no expectations|without bias|unbiased",
  "You tried it without deciding the answer first. Rarest instrument in the lab. ░·?·░"),
 ("data_point","·∴·","Data Point","common",["data point","sample","measurement","tracked","count"],
  r"data points?|sample size|measurement|tracked it|metrics",
  "One dot on the chart. Add enough dots and the pattern draws itself. ·∴·"),
 ("eureka_signal","✦·!·✦","EUREKA","epic",["eureka","breakthrough","aha moment","it clicked","finally understand"],
  r"eureka|breakthrough|aha moment|it clicked|finally understand",
  "The lightbulb is a unit of measurement. You just logged one. ✦·!·✦"),
 ("peer_reviewed","◈·✓·◈","Peer Reviewed","rare",["peer review","second opinion","asked a friend","feedback","reality check"],
  r"peer review|second opinion|asked a friend|got feedback|reality check",
  "You let another mind check your work. Science is a team sport. ◈·✓·◈"),
 ("null_result","∅·○·∅","Null Result","epic",["null result","it didn't work","failed experiment","negative result","back to the drawing board"],
  r"null result|didn'?t work|failed experiment|negative result|back to the drawing board",
  "It did not work — and that is a finding. Failed experiments close doors so you can stop knocking. ∅·○·∅"),
]
CAL = [
 ("curie_day","⊕·☢·⊕","Curie Day","legendary","Nov 7","Marie Curie born 1867","Marie Curie — Nov 7, 1867. Two Nobel Prizes, two fields, one notebook still radioactive. She worked with what she could not see. ⊕·☢·⊕"),
 ("darwin_day","∿·◈·∿","Darwin Day","legendary","Feb 12","Charles Darwin born 1809","Charles Darwin — Feb 12, 1809. Twenty years of patient observation before one book. Slow data wins. ∿·◈·∿"),
 ("mendel_day","○·▲·○","Mendel Day","legendary","Jul 20","Gregor Mendel born 1822","Gregor Mendel — Jul 20, 1822. Eight years, 28,000 pea plants, one garden. Consistency is a method. ○·▲·○"),
]
BEH = [
 ("lab_session","⊕·◈·∞","Full Lab Session","rare","Write 3 or more Laboratory words in a single journal entry","You ran the full protocol in one sitting: observe, hypothesize, record. ⊕·◈·∞"),
 ("pi_minute","π·3.14·π","Pi Minute","rare","Check in at 3:14 AM or 3:14 PM local time","3:14. The circle closes. A very specific kind of nerd just checked in. π·3.14·π"),
 ("forty_five_streak","⊕·⊕·◈·∞","45-Day Trial","epic","45 consecutive daily check-ins","Forty-five days, n=1, zero dropouts. Publishable. ⊕·⊕·◈·∞"),
]
ACH = [
 ("lab_entry","⊕·∘","Lab Entry","common","Any 1 Word Turn v45 badge earned","Badge on the board. The lab is open. ⊕·∘"),
 ("lab_class","⊕·≈","Lab Class","uncommon","Any 10 Word Turn v45 badges earned","Ten instruments calibrated. You are running real experiments. ⊕·≈"),
 ("lab_complete","⊕·≋","Lab Complete","rare","All 12 Word Turn v45 badges earned","Every instrument on the bench has been used. ⊕·≋"),
 ("scientific_method_arc","⊕·◈","Scientific Method","epic","lab_complete AND all 3 Calendar v43 badges","Observe, hypothesize, test, conclude — and honor the ones who did it first. ⊕·◈"),
 ("forty_five_engines_arc","◈·⊕·◉","45 Engines Arc","legendary","1 badge from all 45 Word Turn engines","The whole lexicon touched. The arcade cabinet has 45 games and you played every one. ◈·⊕·◉"),
 ("lab_opus","⊕·◉·⊕","The Lab Opus","mythic","lab_complete AND lab_session AND 500+ total journal entries","The paper is written. Five hundred entries of data. Peer review: passed. ⊕·◉·⊕"),
]
MAS = [
 ("trial_one_hundred","⊕·100·⊕","Trial 100","rare","100 consecutive days of check-ins","One hundred days in the trial. The effect is real. ⊕·100·⊕"),
 ("n_of_one","⊕·365·⊕","N=1 Study","epic","365 consecutive days of check-ins","A full orbit. One subject, one year, perfect compliance. ⊕·365·⊕"),
 ("longitudinal_study","⊕·∞·⊕","Longitudinal Study","legendary","1,500+ days since account creation","The rarest data in science is time itself. You have 1,500 days of it. ⊕·∞·⊕"),
 ("forty_five_registers","⊕·◈·⊕·∞","45 Registers","cosmic","1 badge from all 45 Word Turn engines","Forty-five word engines. The complete register. GAME COMPLETE — INSERT COIN FOR v56. ⊕·◈·⊕·∞"),
]
SEC = [
 ("eureka_bath","⊕·≋·!","The Bathtub","legendary",["archimedes","displaced water","bathtub insight","running naked","give me a lever"],
  r"archimedes|displaced water|bathtub insight|give me a lever",
  "Archimedes stepped into the bath and the water rose. The answer was never in the study. ⊕·≋·!"),
 ("schrodinger_box","⊕·?·⊕","Schrödinger's Box","mythic",["schrödinger","superposition","both alive and dead","observer effect","wave function"],
  r"schr[oö]dinger|superposition|both alive and dead|observer effect|wave function",
  "Until you open the box the day is both good and bad. You opened it. Collapse into whatever you chose. ⊕·?·⊕"),
 ("periodic_key","⊕·118·⊕","Element 118","mythic",["periodic table","element 118","oganesson","the table is complete","every element"],
  r"periodic table|element 118|oganesson|the table is complete|every element",
  "Row seven is full. Every box on the table has a name. You are made of the same boxes. ⊕·118·⊕"),
]
