#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v57 — THE SOLSTICE. Generates MD + PDF from badge_v57_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v57_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1352, 1383, 1556, 1587
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v47') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v45') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v41') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v45') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v47') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v44') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v56 → v57", tbl([("Word Turn v47 (Solstice)","+12"),("Calendar EE v45 (Solstices/Kepler)","+3"),("Behavioral v41 (Night-log patterns)","+3"),
  ("Achievement RPG v45 (Solstice class)","+6"),("Mastery Tier v47 (The Long Nights)","+4"),("Secret Boss v44 (The Standing Stones)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE SOLSTICE",
'''"The longest night is a number on a calendar, not a verdict.
 Light one candle. Pull the chair closer to the fire.
 Hibernate without apology. The seed under the snow is working.
 From tonight every day gains a minute. Count the minutes."

Self-care as winter survival, played as an arcade game:
CANDLE = tiny power-up · HEARTH = safe room · HIBERNATE = low-power mode
FROST = pattern drawn by stillness · THAW = comeback bonus · INSERT COIN = light the lamp'''))
S.append(("WORD TURN v47 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v45 — THE SOLSTICE CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","HONOREE"))))
S.append(("BEHAVIORAL v41 — NIGHT-LOG PATTERNS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v45 — SOLSTICE CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v47 — THE LONG NIGHTS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v44 — THE STANDING STONES [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║  L O N G   N I G H T   SCORES     ║        ║          BOSS  SELECT             ║
  ║  1. SOLAR RETURN .... 2191 DAYS   ║        ║   [ ] STONEHENGE ALIGNMENT        ║
  ║  2. A HUNDRED NIGHTS . 100 DAYS   ║        ║   [ ] AURORA VEIL                 ║
  ║  3. TWENTY-ONE NIGHTS .. 21 DAYS  ║        ║   [ ] MIDNIGHT SUN                ║
  ║       INSERT COIN TO CONTINUE     ║        ║        ??? ENTER THE PHRASE ???   ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        ·ı·   LIGHT THE LAMP          ❄→~  THAW = COMEBACK AFTER 14+ DAYS
        ●━━━━●  LONGEST NIGHT = BOSS THAT ENDS     ·ı·16:32  CHECK IN AT 4:32 PM'''))
S.append(("FLAVOR TEXT — THE LONG NIGHT SPEAKS",
'''"One small flame is enough to find the door."                 — the Candle
"Bears do not apologise for February."                        — Hibernate Mode
"Nothing is wrong with the seed that is not yet up."          — Seed Sleeping
"Turning point reached. Count the minutes."                   — The Sun Returns'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v47 engine)
• src/client/utils/easter-eggs.ts  checkSolsticeEngine / Secrets / Session / Calendar / CandleHour
• NEW  checkSolsticeProgress(): solstice_entry/class/complete, midwinter_arc, solstice_opus,
        solstice_streak (21), hundred_nights (100), solar_return (2,191 days), thaw_return (14+ day gap)
• NEW  runSolsticeCheckIn() hooked into runCheckInEasterEggs next to runObservatoryCheckIn
• TEST 7 runtime assertions (regex hits/misses, calendar, 16:32, gap, progress) PASS under tsx
• NOTE streak / account-age / gap are computed from a device-local ledger (localStorage), not the server
• OPEN forty_seven_engines_arc and forty_seven_registers (all-47-engines) still have no award logic;
        same gap as the v46 equivalents. Needs an engine-to-badge map.'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v56 doc)","1,556"),("Codex-claimed total (v57)","1,587"),
     ("Unique ids in badges.ts BEFORE v57","1,352"),("Unique ids in badges.ts AFTER v57","1,383"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("New tsc errors vs baseline","0 (271 pre-existing both sides)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v57\n  THE SOLSTICE\n  2026-12-23\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v57", "## THE SOLSTICE", "### Badge Engine v47 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v57 — THE SOLSTICE — 2026-12-23*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v57.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v57 · THE SOLSTICE")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v57.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v57 — The Solstice",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE SOLSTICE",T),Paragraph("MASTER CODEX v57 · BADGE ENGINE v47 · +31 BADGES · 2026-12-23",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v57.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v57.pdf'))
print("ok")
