#!/usr/bin/env python3
"""LOT Badges & Achievements Master Codex v58 — THE LAST SAVE. Generates MD + PDF from badge_v58_data.py."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from badge_v58_data import *
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Preformatted, PageBreak, Table, TableStyle
from reportlab.lib.styles import ParagraphStyle

ROOT = os.path.join(os.path.dirname(__file__), '..', 'docs')
UNIQUE_BEFORE, UNIQUE_AFTER, CLAIMED_BEFORE, CLAIMED_AFTER = 1383, 1414, 1587, 1618
R = {"common":"COMMON","uncommon":"UNCOMMON","rare":"RARE","epic":"EPIC","legendary":"LEGENDARY","mythic":"MYTHIC","cosmic":"COSMIC"}
allb = [(t[0],t[1],t[3],'Word Turn v48') for t in WORD]+[(t[0],t[1],t[3],'Calendar EE v46') for t in CAL]+\
       [(t[0],t[1],t[3],'Behavioral v42') for t in BEH]+[(t[0],t[1],t[3],'Achievement RPG v46') for t in ACH]+\
       [(t[0],t[1],t[3],'Mastery Tier v48') for t in MAS]+[(t[0],t[1],t[3],'Secret Boss v45') for t in SEC]
assert len(allb) == 31

def tbl(rows, hdr):
    w = [max(len(str(r[i])) for r in rows+[hdr]) for i in range(len(hdr))]
    f = lambda r: "  ".join(str(r[i]).ljust(w[i]) for i in range(len(hdr)))
    return "\n".join([f(hdr), "  ".join("─"*x for x in w)] + [f(r) for r in rows])

# ---- sections as (title, ascii text) shared by MD & PDF
S = []
S.append(("DELTA v57 → v58", tbl([("Word Turn v48 (Last Save)","+12"),("Calendar EE v46 (Dec 24 / 26 / 31)","+3"),("Behavioral v42 (Year-end rituals)","+3"),
  ("Achievement RPG v46 (Save class)","+6"),("Mastery Tier v48 (Laps & Saves)","+4"),("Secret Boss v45 (Easter-egg cabinet)","+3"),("TOTAL","+31")],("CATEGORY","DELTA"))))
S.append(("THEME — THE LAST SAVE",
'''"Before the year ends, press SAVE. Rewind the tape. Roll the credits.
 Open the backpack, keep what is useful. Write a letter to Future You.
 Raise a glass. The week between years is a loading screen: nothing is wrong.
 Hit reset on the cartridge; only the save file is new."

Self-care as a year-end checkpoint, played as an arcade game:
SAVE = write it down · CREDITS = thank the cast · BACKPACK = audit what you carry
LIMBO WEEK = loading screen · NEW GAME+ = keep your stats, raise the difficulty gently'''))
S.append(("WORD TURN v48 — type any phrase in a journal entry or memory answer",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in WORD],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("CALENDAR EASTER EGGS v46 — THE YEAR-END CALENDAR",
  tbl([(t[0],t[4],t[1],R[t[3]],t[5]) for t in CAL],("BADGE ID","DATE","SYMBOL","RARITY","OCCASION"))))
S.append(("BEHAVIORAL v42 — YEAR-END RITUALS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in BEH],("BADGE ID","SYMBOL","RARITY","TRIGGER"))))
S.append(("ACHIEVEMENT RPG v46 — SAVE CLASS",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in ACH],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("MASTERY TIERS v48 — LAPS & SAVES",
  tbl([(t[0],t[1],R[t[3]],t[4]) for t in MAS],("BADGE ID","SYMBOL","RARITY","REQUIREMENT"))))
S.append(("SECRET BOSS v45 — THE EASTER-EGG CABINET [HIDDEN]",
  tbl([(t[0],t[1],R[t[3]]," / ".join(t[4])) for t in SEC],("BADGE ID","SYMBOL","RARITY","TRIGGERS"))))
S.append(("ARCADE SCREENS",
'''  ╔═══════════════════════════════════╗        ╔═══════════════════════════════════╗
  ║  S A V E   F I L E   S C O R E S  ║        ║      SECRET  CABINET              ║
  ║  1. SECOND LAP ...... 730 DAYS    ║        ║   [ ] THE CAKE                    ║
  ║  2. FULL LAP ........ 365 DAYS    ║        ║   [ ] TWISTY LITTLE PASSAGES      ║
  ║  3. TWO HUNDRED SAVES . 200 DAYS  ║        ║   [ ] DON'T PANIC                 ║
  ║  4. WEEK CHECKPOINT ..... 7 DAYS  ║        ║      >_ TYPE THE PHRASE           ║
  ╚═══════════════════════════════════╝        ╚═══════════════════════════════════╝

        [S] SAVE            [◄◄] REWIND THE YEAR      ▒▒▒↑▒▒▒ CREDITS ROLL
        ·☆·  DEC 24 QUIET NIGHT    z·z·z  DEC 26 REST DAY    [SAVE]·31  DEC 31 FINAL SAVE
        23:00·SAVE  CHECK IN DURING THE LAST HOUR OF THE YEAR (11 PM, DEC 31)'''))
S.append(("FLAVOR TEXT — THE SAVE MENU SPEAKS",
'''"Press reset. The cartridge is fine. Only the save file is new."   — Blank Page
"You are still here. That is the whole high score."             — Boss Survived
"The week between years is a loading screen."                   — Limbo Week
"Nothing happens. Then, quietly, everything does. >xyzzy"       — Twisty Passages'''))
S.append(("WIRING — WHAT SHIPPED THIS SESSION",
'''• src/client/utils/badges.ts      +31 BadgeType ids, +31 BADGES records (v48 engine)
• src/client/utils/easter-eggs.ts  checkLastSaveEngine / Secrets / Session / Calendar / ElevenPmSave
• NEW  checkLastSaveProgress(): last_save_entry/class/complete, year_end_arc, save_week_arc,
        last_save_opus, week_checkpoint (7d), full_lap (365d), second_lap (730d), two_hundred_saves,
        player_one_return (first-check-in anniversary)
• NEW  runLastSaveCheckIn() hooked into runCheckInEasterEggs after runSolsticeCheckIn
• NEW  countCheckInDays() / isFirstCheckInAnniversary(): read the device-local ledger
• DESIGN every v58 badge is earnable in-app (no journalEntries or all-engines dependency)
• NOTE streak / age / anniversary come from a device-local ledger (localStorage), not the server'''))
S.append(("ACCOUNTING — BADGE SYSTEMS (honest count)",
tbl([("Codex-claimed total (v57 doc)","1,587"),("Codex-claimed total (v58)","1,618"),
     ("Unique ids in badges.ts BEFORE v58","1,383"),("Unique ids in badges.ts AFTER v58","1,414"),
     ("Gap, docs vs code","204 (unchanged, pre-existing)"),("Duplicate object keys in badges.ts (pre-existing)","27"),
     ("New tsc errors vs baseline","0 (diffed vs baseline)")],("ITEM","VALUE"))))

# ---- MARKDOWN
md = ["<!--\n  LOT SYSTEMS CORPORATION\n  Badge & Achievements Master Codex v58\n  THE LAST SAVE\n  2026-12-24\n-->\n",
      "# LOT BADGES & ACHIEVEMENTS MASTER CODEX v58", "## THE LAST SAVE", "### Badge Engine v48 · +31 badges · RPG & Arcade of Self-Care\n"]
for t, b in S: md += [f"---\n\n## {t}\n", "```", b, "```\n"]
md += ["---\n\n## UNLOCK MESSAGES\n", "```"]
for t in WORD+SEC: md.append(f"{t[0]}: ↳ {t[-1]}")
md += ["```\n", "*LOT SYSTEMS CORPORATION — Badge Codex v58 — THE LAST SAVE — 2026-12-24*\n"]
open(os.path.join(ROOT,'badges','LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v58.md'),'w',encoding='utf-8').write("\n".join(md))

# ---- PDF
pdfmetrics.registerFont(TTFont('M','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'))
pdfmetrics.registerFont(TTFont('MB','/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'))
BG,FG,AC,GD,DIM = HexColor("#050b10"),HexColor("#dff6ee"),HexColor("#3df0c0"),HexColor("#f5d842"),HexColor("#6f9a90")
def page(c, d):
    c.saveState(); c.setFillColor(BG); c.rect(0,0,A4[0],A4[1],fill=1,stroke=0)
    c.setFillColor(AC); c.rect(0,A4[1]-14*mm,A4[0],0.6,fill=1,stroke=0)
    c.setFont('MB',7.5); c.drawString(14*mm,A4[1]-9*mm,"LOT SYSTEMS · BADGES & ACHIEVEMENTS MASTER CODEX v58 · THE LAST SAVE")
    c.setFillColor(DIM); c.setFont('M',6.5); c.drawString(14*mm,7*mm,"© 2026 LOT SYSTEMS CORPORATION · THE RPG & ARCADE OF SELF-CARE")
    c.drawRightString(A4[0]-14*mm,7*mm,f"PAGE {d.page}"); c.restoreState()
H = ParagraphStyle('h',fontName='MB',fontSize=10,textColor=AC,spaceBefore=8,spaceAfter=5)
T = ParagraphStyle('t',fontName='MB',fontSize=20,leading=26,textColor=GD,alignment=1,spaceAfter=6)
Sub = ParagraphStyle('s',fontName='M',fontSize=8.5,textColor=DIM,alignment=1,spaceAfter=10)
doc = SimpleDocTemplate(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v58.pdf'),pagesize=A4,
    leftMargin=10*mm,rightMargin=10*mm,topMargin=19*mm,bottomMargin=13*mm,
    title="LOT Badges & Achievements Master Codex v58 — The Solstice",author="LOT Systems")
st=[Spacer(1,6*mm),Paragraph("THE LAST SAVE",T),Paragraph("MASTER CODEX v58 · BADGE ENGINE v48 · +31 BADGES · 2026-12-24",Sub)]
for i,(t,b) in enumerate(S):
    pass
    st.append(Paragraph(t.replace("&","&amp;"),H))
    sz = 5.4 if max(len(l) for l in b.split("\n"))>118 else (6.0 if max(len(l) for l in b.split("\n"))>100 else 7.2)
    st.append(Preformatted(b,ParagraphStyle('p',fontName='M',fontSize=sz,leading=sz+2.4,textColor=FG)))
doc.build(st,onFirstPage=page,onLaterPages=page)
import shutil; shutil.copy(os.path.join(ROOT,'badges','LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v58.pdf'),os.path.join(ROOT,'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v58.pdf'))
print("ok")
