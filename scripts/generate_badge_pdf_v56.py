#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v56 — THE OBSERVATORY. Generates MD + PDF from badge_v56_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v56_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1321, 1352, 1525, 1556
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v46') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v44') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v40') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v44') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v46') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v43') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v55 → v56", tbl([("Word Turn v46 (Observatory)","+12"),("Calendar EE v44 (Galileo/Sagan/Hubble)","+3"),("Behavioral v40 (Observing patterns)","+3"),
  ("Achievement RPG v44 (Observatory class)","+6"),("Mastery Tier v46 (The Orbits)","+4"),("Secret Boss v43 (Deep Field Vault)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE OBSERVATORY",
'''"You are a small instrument pointed at a very large sky.
 Look up. Zoom out. Log what you see.
 Every dark moment is an eclipse: it has a schedule, and it ends.
 Every habit is an orbit: a fall that never lands.
 The atoms in you were forged in dying stars. Be gentle with the dot."

Self-care as stargazing, played as an arcade game:
ORBIT = daily loop · ECLIPSE = boss that passes · SUPERNOVA = bonus stage
SIGNAL = co-op ping · EVENT HORIZON = secret level · INSERT COIN = look up'''))
S.append(("WORD TURN v46 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v44 — THE SKY CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","HONOREE"))))
S.append(("BEHAVIORAL v40 — OBSERVING PATTERNS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v44 — OBSERVATORY CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v46 — THE ORBITS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v43 — THE DEEP FIELD VAULT [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║  O B S E R V A T O R Y  SCORES    ║        ║          BOSS  SELECT             ║
  ║  1. HALLEY RETURN ..... 1826 DAYS ║        ║   [ ] PALE BLUE DOT (Sagan)       ║
  ║  2. VENUS YEAR ........ 225 DAYS  ║        ║   [ ] GOLDEN RECORD (Voyager)     ║
  ║  3. MERCURY ORBIT ...... 88 DAYS  ║        ║   [ ] EVENT HORIZON (Black hole)  ║
  ║       INSERT COIN TO CONTINUE     ║        ║        ??? ENTER THE PHRASE ???   ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        ·✦·   LOOK UP                 ◐·●·◑   ECLIPSE = BOSS THAT ENDS
        ✦·✺·✦  SUPERNOVA = BONUS      ◐·20:17·◐  CHECK IN AT 8:17 (AM/PM)'''))
S.append(("FLAVOR TEXT — THE SKY SPEAKS",
'''"The cosmos is within us. We are made of star-stuff."         — Carl Sagan
"Zoom out until the problem is the size of a pixel."          — the Scope
"Totality lasts minutes. Then the light returns."             — the Eclipse
"Fog is where stars are born."                                — the Nebula'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v46 engine)
• src/client/utils/easter-eggs.ts  checkObservatoryEngine / Secrets / Session / Calendar / EagleLanded
• NEW  checkObservatoryProgress(): awards observatory_entry/class/complete, cosmic_survey_arc,
        observatory_opus, lunar_month, mercury_orbit, venus_year, halley_return
• NEW  runObservatoryCheckIn() hooked into runCheckInEasterEggs; also wires the v55 pi_minute
        (3:14) badge, which previously had no caller
• FIX  'ocean_wave' (not a BadgeType) removed from two arc lists -> tsc error closed
• NOTE streak / account-age are computed from a device-local ledger (localStorage), not the server'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v55 doc)","1,525"),("Codex-claimed total (v56)","1,556"),
     ("Unique ids in badges.ts BEFORE v56","1,321"),("Unique ids in badges.ts AFTER v56","1,352"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("Unknown id ocean_wave in arc lists","0 (fixed)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v56\n  THE OBSERVATORY\n  2026-12-21\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v56", "## THE OBSERVATORY", "### Badge Engine v46 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v56 — THE OBSERVATORY — 2026-12-21*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v56.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v56 · THE OBSERVATORY")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v56.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v56 — The Observatory",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE OBSERVATORY",T),Paragraph("MASTER CODEX v56 · BADGE ENGINE v46 · +31 BADGES · 2026-12-21",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v56.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v56.pdf'))
print("ok")
