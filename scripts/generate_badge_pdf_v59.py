#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v59 — THE ARENA. Generates MD + PDF from badge_v59_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v59_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1414, 1445, 1618, 1649
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v49') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v47') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v43') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v47') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v49') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v46') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v58 → v59", tbl([("Word Turn v49 (The Arena)","+12"),("Calendar EE v47 (Jan 1 / Jan 17 / Nov 27)","+3"),("Behavioral v43 (Training habits)","+3"),
  ("Achievement RPG v47 (Arena class)","+6"),("Mastery Tier v49 (Rounds & Streaks)","+4"),("Secret Boss v46 (Fighting-game cabinet)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE ARENA",
'''"Step into the ring. Nobody is watching but you, and you are on your side.
 Training montage: the boring reps are the part that works.
 Take a hit, check your guard, breathe. Fall seven, stand eight.
 Tap out when you need to. Cool down. Come back. NEW GAME+."

Self-care as a training arc, played as an arcade fighter:
ARENA = the place you show up · SPARRING = rehearse the hard thing · CORNER = your people
TAP OUT = legal move · COOLDOWN = part of the workout · NG+ = keep your stats, play again'''))
S.append(("WORD TURN v49 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v47 — THE GYM WALL",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","OCCASION"))))
S.append(("BEHAVIORAL v43 — TRAINING HABITS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v47 — ARENA CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v49 — ROUNDS & STREAKS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v46 — THE FIGHTING-GAME CABINET [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║    F I G H T   L O G   S C O R E  ║        ║      SECRET  CABINET              ║
  ║  1. TITAN STREAK .... 100 DAYS    ║        ║   [ ] FINISH HIM                  ║
  ║  2. CENTURY CLUB .... 100 ROUNDS  ║        ║   [ ] HADOUKEN                    ║
  ║  3. IRON STREAK ...... 30 DAYS    ║        ║   [ ] TAKE THIS                   ║
  ║  4. ROUND TEN ........ 10 ROUNDS  ║        ║      >_ TYPE THE PHRASE           ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        [|◉|] ENTER THE ARENA     ▁▃▅▇ GET BACK UP      ╞═◆═╡ CHAMPION
        NG+·01  JAN 1   ◄●►·17  JAN 17 ALI   龍·27  NOV 27 BRUCE LEE
        ▁▃▅▇ ↑  COMEBACK KID: CHECK IN AFTER 14+ DAYS AWAY'''))
S.append(("FLAVOR TEXT — THE CORNER SPEAKS",
'''"A hit is data, not a verdict. Check your guard and breathe."   — Glass Jaw
"Tapping out is a legal move. The match resumes tomorrow."      — Tap Out
"The workout is not over until the cooldown."                   — Cooldown Lap
"It is dangerous to go alone. Take this."                       — Take This'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v49 engine)
• src/client/utils/easter-eggs.ts  checkArenaEngine / Secrets / Session / Calendar
• NEW  checkArenaProgress(): arena_entry/class/complete, ng_plus_arc, iron_will_arc, arena_opus,
        round_ten, century_club, iron_streak (30d), titan_streak (100d), comeback_kid, rematch_ready
• NEW  runArenaCheckIn() hooked into runCheckInEasterEggs after runLastSaveCheckIn
• NEW  maxCheckInsInWeek() / daysAwayBeforeToday(): read the device-local ledger
• DESIGN every v59 badge is earnable in-app (no journalEntries or all-engines dependency)
• NOTE ledger keeps the last 400 days; it is device-local (localStorage), not server data'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v58 doc)","1,618"),("Codex-claimed total (v59)","1,649"),
     ("Unique ids in badges.ts BEFORE v59","1,414"),("Unique ids in badges.ts AFTER v59","1,445"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("New tsc errors vs baseline","0 (271 before, 271 after)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v59\n  THE ARENA\n  2026-12-25\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v59", "## THE ARENA", "### Badge Engine v49 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v59 — THE ARENA — 2026-12-25*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v59.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v59 · THE ARENA")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v59.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v59 — The Arena",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE ARENA",T),Paragraph("MASTER CODEX v59 · BADGE ENGINE v49 · +31 BADGES · 2026-12-25",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v59.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v59.pdf'))
print("ok")
