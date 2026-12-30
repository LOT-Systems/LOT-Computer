#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v61 — THE GREENHOUSE. Generates MD + PDF from badge_v61_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v61_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1476, 1507, 1680, 1711
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v51') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v49') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v45') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v49') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v51') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v48') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v60 → v61", tbl([("Word Turn v51 (The Greenhouse)","+12"),("Calendar EE v49 (Mar 7 / May 1 / Jun 5)","+3"),("Behavioral v45 (Tending habits)","+3"),
  ("Achievement RPG v49 (Greenhouse class)","+6"),("Mastery Tier v51 (Growth tiers)","+4"),("Secret Boss v48 (Hidden garden)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE GREENHOUSE",
'''"Glass walls, wet air, and weather that is on your side. Sow something small.
 Water it. Do not dig it up to check. Cut back what is dead so the rest can grow.
 When it outgrows the pot, give it a bigger one. When it goes dormant, let it.
 Nothing here is fast. Everything here is alive."

Self-care as tending a greenhouse, played as an RPG skill tree:
SOW = begin · WATER = routine · PRUNE = let go · REPOT = outgrow · DORMANCY = rest · HARVEST = reward
Growth tiers: SAPLING (30 days) · YOUNG TREE (120) · OLD OAK (365) · EVERGREEN (90-day streak)'''))
S.append(("WORD TURN v51 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v49 — THE GREENHOUSE CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","OCCASION"))))
S.append(("BEHAVIORAL v45 — TENDING HABITS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v49 — GREENHOUSE CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v51 — GROWTH TIERS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v48 — THE HIDDEN GARDEN [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║      G R O W T H   L A D D E R    ║        ║      HIDDEN  GARDEN               ║
  ║  ·|·  SAPLING ........ 30 DAYS   ║        ║   [ ] FEED ME                     ║
  ║  /|\\  YOUNG TREE .... 120 DAYS   ║        ║   [ ] I AM GROOT                  ║
  ║  ♣♣♣  OLD OAK ....... 365 DAYS    ║        ║   [ ] MARS BOTANIST               ║
  ║  ♣    EVERGREEN ..... 90 STREAK   ║        ║      >_ TYPE THE PHRASE           ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        [^^^] GLASS DOOR   ▫▫▫▫ SEED TRAY   ·|· SPROUT   [=~~ WATER   ✂·| PRUNE
        ▲·7 MAR 7 BURBANK    ✿·1 MAY 1 MAY DAY    ◉~5 JUN 5 SMALL PLANET
        ☼ 16:00  GOLDEN HOUR: CHECK IN BETWEEN 4:00 AND 5:59 PM'''))
S.append(("FLAVOR TEXT — THE GARDENER SPEAKS",
'''"You did not make it grow. You made room."                  — First Sprout
"Cutting is a kindness."                                    — Prune Back
"Nothing visible happens. Everything underneath is rebuilding." — Dormancy
"A planet is a very large greenhouse. Tend yours."          — Small Planet'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v51 engine)
• src/client/utils/easter-eggs.ts  checkGreenhouseEngine / Secrets / Session / Calendar
• NEW  checkGreenhouseProgress(): greenhouse_entry/class/complete, seasons_arc, tended_arc,
        greenhouse_opus, sapling_tier (30d), young_tree (120d), old_oak (365d),
        grow_fortnight (14-day streak), evergreen_90 (90-day streak)
• NEW  checkGoldenHourGrow(): check in 16:00-17:59 local
• NEW  runGreenhouseCheckIn() hooked into runCheckInEasterEggs after runDojoCheckIn
• DESIGN every v61 badge is earnable in-app (no journalEntries or all-engines dependency)
• TEST  scripts/test_badge_v61.ts, 33/33 PASS (tsx, stubbed localStorage); v60 suite 29/29 still PASS
• NOTE ledger keeps the last 400 days; it is device-local (localStorage), not server data'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v60 doc)","1,680"),
     ("Codex-claimed total (v61)","1,711"),
     ("Unique ids in badges.ts BEFORE v61","1,476"),("Unique ids in badges.ts AFTER v61","1,507"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("Full tsc","not meaningful: node_modules absent in this container")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v61\n  THE GREENHOUSE\n  2026-12-30\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v61", "## THE GREENHOUSE", "### Badge Engine v51 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v61 — THE GREENHOUSE — 2026-12-30*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v61.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v61 · THE GREENHOUSE")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v61 — The Greenhouse",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE GREENHOUSE",T),Paragraph("MASTER CODEX v61 · BADGE ENGINE v51 · +31 BADGES · 2026-12-30",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v61.pdf'))
print("ok")
