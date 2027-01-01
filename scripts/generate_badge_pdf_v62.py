#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v62 — THE STARPORT. Generates MD + PDF from badge_v62_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v62_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1507, 1538, 1711, 1742
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v52') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v50') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v46') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v50') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v52') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v49') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v61 → v62", tbl([("Word Turn v52 (The Starport)","+12"),("Calendar EE v50 (Sep 8 / Jun 30 / Jul 16)","+3"),("Behavioral v46 (Station habits)","+3"),
  ("Achievement RPG v50 (Starport class)","+6"),("Mastery Tier v52 (Crew ranks)","+4"),("Secret Boss v49 (Hidden channel)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE STARPORT",
'''"Every ship needs a port. Clamps engaged, engines cooling, the manifest in your hand.
 Nobody here is in a hurry. Refuel before you leave. Read what you are carrying,
 and put down what was never yours. Sleep on shore leave. When the window opens, go.
 The log remembers how the trip went, so you do not have to."

Self-care as running a starport, played as a sci-fi RPG:
DOCK = stop · REFUEL = nourish · CARGO = what you carry · AIRLOCK = decompress · LAYOVER = rest
BEACON = ask for company · LOG = reflect · JUMP = big days, then cooldown
Crew ranks: CADET (45 days) · PILOT (180) · CAPTAIN (365) · LONG HAUL (60-day streak)'''))
S.append(("WORD TURN v52 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v50 — THE STARPORT CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","OCCASION"))))
S.append(("BEHAVIORAL v46 — STATION HABITS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v50 — STARPORT CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v52 — CREW RANKS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v49 — THE HIDDEN CHANNEL [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║      C R E W   R A N K S          ║        ║      HIDDEN  CHANNEL              ║
  ║  ★     CADET ......... 45 DAYS    ║        ║   [ ] DON'T PANIC                 ║
  ║  ★★    PILOT ........ 180 DAYS    ║        ║   [ ] ENGAGE                      ║
  ║  ★★★   CAPTAIN ...... 365 DAYS    ║        ║   [ ] 12 PARSECS                  ║
  ║  »»    LONG HAUL ..... 60 STREAK  ║        ║      >_ TYPE THE PHRASE           ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        [=|=] DOCKING BAY   [F]▮▮▯ REFUEL   [▪▪] CARGO   |o| AIRLOCK   ~zz~ LAYOVER
        ▲·9/8 STAR TREK DAY    ◦·6/30 ASTEROID DAY    ↑·7/16 T-MINUS ZERO
        ☾ 03:00  NIGHT WATCH: CHECK IN BETWEEN 3:00 AND 4:59 AM'''))
S.append(("FLAVOR TEXT — THE HARBORMASTER SPEAKS",
'''"Nothing is chasing you in here. You are allowed to stop."      — Docking Bay
"Some of what you haul was never yours to carry."              — Cargo Check
"Asking for company is navigation, not failure."               — Beacon
"A small course correction now saves a planet-sized miss later." — Star Chart'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v52 engine)
• src/client/utils/easter-eggs.ts  checkStarportEngine / Secrets / Session / Calendar
• NEW  checkStarportProgress(): starport_entry/class/complete, flight_plan_arc, crew_arc,
        starport_opus, cadet_tier (45d), pilot_tier (180d), captain_tier (365d),
        docked_week (7-day streak), long_haul_60 (60-day streak)
• NEW  checkNightWatchLog(): check in 03:00-04:59 local
• NEW  runStarportCheckIn() hooked into runCheckInEasterEggs after runGreenhouseCheckIn
• DESIGN every v62 badge is earnable in-app (no journalEntries or all-engines dependency)
• TEST  scripts/test_badge_v62.ts, 44/44 PASS (tsx, stubbed localStorage); v61 suite 33/33 still PASS
• NOTE ledger keeps the last 400 days; it is device-local (localStorage), not server data'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v61 doc)","1,711"),
     ("Codex-claimed total (v62)","1,742"),
     ("Unique ids in badges.ts BEFORE v62","1,507"),("Unique ids in badges.ts AFTER v62","1,538"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("word_turn / achievement_rpg / easter_egg / secret_boss","585 / 349 / 209 / 140"),
     ("pattern / mastery_tier / behavioral / calendar_easter_egg","54 / 55 / 48 / 36"),
     ("milestone / achievement / mastery / calendar(+legacy)","28 / 12 / 12 / 10"),
     ("Rarity: common/uncommon/rare/epic/legendary/mythic/cosmic","112/327/466/261/253/72/47"),
     ("Full tsc","not meaningful: node_modules absent in this container")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v62\n  THE STARPORT\n  2027-01-01\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v62", "## THE STARPORT", "### Badge Engine v52 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v62 — THE STARPORT — 2027-01-01*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v62.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v62 · THE STARPORT")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2027 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v62.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v62 — The Starport",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE STARPORT",T),Paragraph("MASTER CODEX v62 · BADGE ENGINE v52 · +31 BADGES · 2027-01-01",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v62.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v62.pdf'))
print("ok")
