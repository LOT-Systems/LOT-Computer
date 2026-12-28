#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v60 — THE DOJO. Generates MD + PDF from badge_v60_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v60_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1445, 1476, 1649, 1680
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v50') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v48') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v44') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v48') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v50') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v47') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v59 → v60", tbl([("Word Turn v50 (The Dojo)","+12"),("Calendar EE v48 (Jan 11 / Oct 28 / Dec 14)","+3"),("Behavioral v44 (Practice habits)","+3"),
  ("Achievement RPG v48 (Dojo class)","+6"),("Mastery Tier v50 (Belts & Kata)","+4"),("Secret Boss v47 (Hidden dojo)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE DOJO",
'''"Take your shoes off. Bow at the door. Nobody here is better than you
 and nobody is worse. Do the form. Do it again. Breathe out like you mean it.
 Learn to fall. Empty your cup. Keep your attention after the move ends.
 Belts are just fabric that got tired. The practice is the point."

Self-care as martial-arts training, played as an RPG skill tree:
DOJO = the place you practice · KATA = the routine · BELT = proof of showing up
KIAI = loud exhale · UKEMI = falling safely · MA-AI = room to breathe · ZANSHIN = lingering attention'''))
S.append(("WORD TURN v50 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v48 — THE DOJO CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","OCCASION"))))
S.append(("BEHAVIORAL v44 — PRACTICE HABITS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v48 — DOJO CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v50 — BELTS & KATA",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v47 — THE HIDDEN DOJO [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║      B E L T   L A D D E R        ║        ║      SECRET  DOJO                 ║
  ║  ▭═  WHITE .......... DAY ONE     ║        ║   [ ] NO MERCY                    ║
  ║  ═▲═ YELLOW ........ 21 DAYS      ║        ║   [ ] SECRET INGREDIENT           ║
  ║  ═■═ BROWN ........ 150 DAYS      ║        ║   [ ] I KNOW KUNG FU              ║
  ║  ═█═ BLACK ........ 300 DAYS      ║        ║      >_ TYPE THE PHRASE           ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        [⌂] BOW IN     ◉)))) KIAI     ◠◡◠◡ LEARN TO FALL     ◉──→◉ ZANSHIN
        ◯/◯·11 JAN 11 KAGAMI BIRAKI   ⇄·28 OCT 28 KANO   ≈◯≈·14 DEC 14 UESHIBA
        ◐ 05:00  DAWN DOJO: CHECK IN BETWEEN 5:00 AND 6:59 AM'''))
S.append(("FLAVOR TEXT — THE SENSEI SPEAKS",
'''"A belt is just where the fabric got tired. The skill is the point."   — Belt Up
"Learn to fall and you stop being afraid of the floor."                   — Ukemi
"There is no secret ingredient. It is just you, believing it."            — The Secret Ingredient
"Black belt is where you finally learn the basics."                       — The Belt Arc'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v50 engine)
• src/client/utils/easter-eggs.ts  checkDojoEngine / Secrets / Session / Calendar
• NEW  checkDojoProgress(): dojo_entry/class/complete, belt_arc, kata_arc, dojo_opus,
        yellow_belt (21d), brown_belt (150d), black_belt (300d), kata_week (7d), kata_master (60d)
• NEW  checkDawnDojo(): check in 05:00-06:59 local
• NEW  runDojoCheckIn() hooked into runCheckInEasterEggs after runArenaCheckIn
• DESIGN every v60 badge is earnable in-app (no journalEntries or all-engines dependency)
• TEST  scripts/test_badge_v60.ts, 29/29 PASS (tsx, stubbed localStorage)
• NOTE ledger keeps the last 400 days; it is device-local (localStorage), not server data'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v59 doc)","1,649"),("Codex-claimed total (v60)","1,680"),
     ("Unique ids in badges.ts BEFORE v60","1,445"),("Unique ids in badges.ts AFTER v60","1,476"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("New tsc errors vs baseline","0 (271 before, 271 after)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v60\n  THE DOJO\n  2026-12-28\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v60", "## THE DOJO", "### Badge Engine v50 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v60 — THE DOJO — 2026-12-28*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v60.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v60 · THE DOJO")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v60 — The Dojo",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE DOJO",T),Paragraph("MASTER CODEX v60 · BADGE ENGINE v50 · +31 BADGES · 2026-12-28",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v60.pdf'))
print("ok")
