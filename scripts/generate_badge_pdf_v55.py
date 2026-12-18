#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v55 — THE LABORATORY. Generates MD + PDF from badge_v55_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v55_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1290, 1321, 1494, 1525
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v45') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v43') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v39') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v43') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v45') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v42') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v54 → v55", tbl([("Word Turn v45 (Laboratory)","+12"),("Calendar EE v43 (Curie/Darwin/Mendel)","+3"),("Behavioral v39 (Lab patterns)","+3"),
  ("Achievement RPG v43 (Lab class)","+6"),("Mastery Tier v45 (The Longitudinal)","+4"),("Secret Boss v42 (Eureka Vault)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE LABORATORY",
'''"Every day is an experiment with n = 1.
 You are the lab, the subject, and the journal.
 Nothing is a failure. It is a result.
 Write the hypothesis. Change one variable.
 Log the data. Iterate."

Self-care as scientific method, played as an arcade game:
HYPOTHESIS = quest accepted · VARIABLE = power-up · NULL RESULT = honorable death
EUREKA = bonus stage · PEER REVIEW = co-op mode'''))
S.append(("WORD TURN v45 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v43 — THE LAB CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","HONOREE"))))
S.append(("BEHAVIORAL v39 — LAB PATTERNS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v43 — LAB CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v45 — THE LONGITUDINAL",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v42 — THE EUREKA VAULT [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║   L A B   —  H I G H  S C O R E   ║        ║          BOSS  SELECT             ║
  ║   1. N=1 STUDY ........ 365 DAYS  ║        ║   [ ] BATHTUB      (Archimedes)   ║
  ║   2. TRIAL 100 ........ 100 DAYS  ║        ║   [ ] THE BOX      (Schrödinger)  ║
  ║   3. 45-DAY TRIAL ...... 45 DAYS  ║        ║   [ ] ELEMENT 118  (Oganesson)    ║
  ║       INSERT COIN TO CONTINUE     ║        ║        ??? ENTER THE PHRASE ???   ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        ⊕·◈·⊕   LAB NOTEBOOK        ∅·○·∅   NULL RESULT = HONORABLE DEATH
        ✦·!·✦   EUREKA = BONUS STAGE      π·3.14·π  CHECK IN AT 3:14 (AM/PM)'''))
S.append(("FLAVOR TEXT — THE LAB SPEAKS",
'''"I have not failed. I've just found 10,000 ways that won't work."  — the Null Result
"Change one thing. Only one. Then watch."                          — the Variable
"The data does not care how you hoped it would go."               — the Result
"Open the box. Collapse into the day you choose."                 — Schrödinger's Box'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts   +31 BadgeType ids, +31 BADGES records (v45 engine)
• src/client/utils/easter-eggs.ts  checkLabEngine / checkLabSecrets / checkLabSession / checkPiMinute
• FIX  runEngineWordTurns(): v39–v45 word engines (Dream, Emotion, Philosophy, Quantum,
        Cyber, Tarot, Laboratory) were defined but never called and several returned
        matches without awarding. Now wired into runJournalEasterEggs + runMemoryAnswerEasterEggs.
• FIX  Badge.category union widened (behavioral/calendar/mastery_tier/... were used but untyped)
• FIX  duplicate export checkLeetHour removed; second checkLiminalHour renamed checkLiminalHourDeep
        (duplicate exports fail the esbuild bundle)
• FIX  duplicate const arcadeComplete / dreamComplete in one scope renamed (…V32 / …V39)'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v54 doc)","1,494"),("Codex-claimed total (v55)","1,525"),
     ("Unique ids in badges.ts BEFORE v55","1,290"),("Unique ids in badges.ts AFTER v55","1,321"),
     ("Gap, docs vs code","204"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("Unknown id 'ocean_wave' in twelve_engines_arc list","1 (open)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v55\n  THE LABORATORY\n  2026-12-18\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v55", "## THE LABORATORY", "### Badge Engine v45 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v55 — THE LABORATORY — 2026-12-18*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v55.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v55 · THE LABORATORY")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v55.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v55 — The Laboratory",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE LABORATORY",T),Paragraph("MASTER CODEX v55 · BADGE ENGINE v45 · +31 BADGES · 2026-12-18",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v55.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v55.pdf'))
print("ok")
