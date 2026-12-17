#!/usr/bin/env python3
"""
LOT Systems — Badges & Achievements Master Codex v54
THE TAROT ENGINE — 1,494 badges · 44 Word Turn engines
Author: Vadim Marmeladov, CEO & Founder, LOT Systems
© 2026 LOT Systems. All rights reserved.
"""

import os
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas as pdf_canvas
from reportlab.lib.colors import HexColor

W, H = A4
M  = 16 * mm
CW = W - 2 * M

# ── Palette — Arcana Dark ─────────────────────────────────────────────────────
BG      = HexColor("#06040f")   # deep arcana midnight
FG      = HexColor("#e8e0f8")   # near-white text
FG2     = HexColor("#9988cc")   # dimmed text
FG3     = HexColor("#221133")   # very dim
VIOLET  = HexColor("#c47ef8")   # primary arcana violet
GOLD    = HexColor("#f5d842")   # legendary gold
ROSE    = HexColor("#e84077")   # mythic rose
GREEN   = HexColor("#52e881")   # common growth
TEAL    = HexColor("#22d4b8")   # connection teal
STAR    = HexColor("#fff8c0")   # star card yellow-white
MOON    = HexColor("#8899ee")   # moon blue
TOWER   = HexColor("#f5924e")   # tower orange
FOOL    = HexColor("#78e8d8")   # fool's fresh teal
BRD     = HexColor("#100820")   # panel border
PANEL   = HexColor("#0c0618")   # panel fill
PANEL2  = HexColor("#07031a")   # darker panel
ACCENT  = HexColor("#130e22")   # subtle row highlight
ARCANA  = HexColor("#b03aff")   # major arcana purple (bright)
ARCANA2 = HexColor("#7e28cc")   # darker arcana purple
WORLD   = HexColor("#44eeaa")   # the world — completion green
WORLD2  = HexColor("#2a9966")   # darker world

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'badges',
                   'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v54.pdf')

def mono(c, size=8): c.setFont("Courier", size)
def bold(c, size=8): c.setFont("Courier-Bold", size)
def ital(c, size=8): c.setFont("Courier-Oblique", size)

def bg(c):
    c.setFillColor(BG); c.rect(0, 0, W, H, fill=1, stroke=0)

def header(c, page_n):
    c.setFillColor(PANEL)
    c.rect(0, H - 20*mm, W, 20*mm, fill=1, stroke=0)
    c.setFillColor(ARCANA)
    c.rect(0, H - 20*mm, W, 1, fill=1, stroke=0)
    bold(c, 9); c.setFillColor(ARCANA)
    c.drawString(M, H - 11*mm, "LOT SYSTEMS  \xb7  BADGES & ACHIEVEMENTS MASTER CODEX v54  \xb7  THE TAROT ENGINE")
    mono(c, 7); c.setFillColor(FG2)
    c.drawRightString(W - M, H - 11*mm, f"1,494 BADGES  \xb7  WORD TURN v44  \xb7  PAGE {page_n}")
    mono(c, 7); c.setFillColor(FG3)
    c.drawString(M, H - 16*mm, "LOT\xae \xe2\x80\x94 THE RPG & ARCADE OF SELF-CARE  \xb7  brand.lot-systems.com")

def footer(c):
    c.setFillColor(BRD); c.rect(0, 0, W, 12*mm, fill=1, stroke=0)
    c.setFillColor(ARCANA); c.rect(0, 12*mm, W, 0.5, fill=1, stroke=0)
    mono(c, 6); c.setFillColor(FG3)
    c.drawCentredString(W/2, 4*mm,
        "\xa9 2026 LOT SYSTEMS CORPORATION  \xb7  ALL RIGHTS RESERVED  \xb7  Vadim Marmeladov, CEO & Founder")

def row(c, y, label, sym, rarity, desc, col=ARCANA):
    c.setFillColor(ACCENT)
    c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7); c.setFillColor(col)
    c.drawString(M + 2*mm, y + 1*mm, label)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 52*mm, y + 1*mm, sym)
    mono(c, 6); c.setFillColor(FG3)
    c.drawString(M + 74*mm, y + 1*mm, rarity)
    mono(c, 6.5); c.setFillColor(FG)
    c.drawString(M + 100*mm, y + 1*mm, desc[:55])

def section(c, y, title, accent=ARCANA):
    c.setFillColor(accent)
    c.rect(M, y - 1*mm, CW, 6*mm, fill=1, stroke=0)
    bold(c, 8); c.setFillColor(BG)
    c.drawString(M + 3*mm, y + 2*mm, title)
    return y - 10*mm

def text_block(c, y, lines, col=FG2, size=7):
    mono(c, size); c.setFillColor(col)
    for line in lines:
        c.drawString(M + 4*mm, y, line)
        y -= 4.5*mm
    return y

def new_page(c, page_n):
    c.showPage()
    bg(c)
    header(c, page_n)
    footer(c)
    return H - 28*mm

# ─────────────────────────────────────────────────────────────────────────────

c = pdf_canvas.Canvas(OUT, pagesize=A4)
c.setTitle("LOT Badges & Achievements Master Codex v54 — The Tarot Engine")
c.setAuthor("Vadim Marmeladov, LOT Systems")
c.setSubject("1,494 badges · 44 Word Turn engines · December 17, 2026")

page = 1
bg(c); header(c, page); footer(c)
y = H - 28*mm

# ── PAGE 1: TITLE & OVERVIEW ──────────────────────────────────────────────────
bold(c, 18); c.setFillColor(ARCANA)
c.drawCentredString(W/2, y, "THE TAROT ENGINE")
y -= 9*mm
bold(c, 10); c.setFillColor(GOLD)
c.drawCentredString(W/2, y, "BADGES & ACHIEVEMENTS MASTER CODEX v54")
y -= 6*mm
mono(c, 8); c.setFillColor(FG2)
c.drawCentredString(W/2, y, "1,494 BADGES  \xb7  44 WORD TURN ENGINES  \xb7  DECEMBER 17, 2026")
y -= 4*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO & Founder")
y -= 10*mm

# ASCII title box
c.setFillColor(PANEL); c.rect(M, y - 36*mm, CW, 36*mm, fill=1, stroke=0)
c.setStrokeColor(ARCANA); c.setLineWidth(0.5)
c.rect(M, y - 36*mm, CW, 36*mm, fill=0, stroke=1)
box_lines = [
    "╔══════════════════════════════════════════════════════╗",
    "║  LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX v54  ║",
    "║               THE TAROT ENGINE                       ║",
    "║                                                       ║",
    "║  Word Turn v44  — fool/tower/star/moon/world          ║",
    "║  Calendar EE v42 — Waite / Pamela Smith / Jung        ║",
    "║  Behavioral v38  — tarot_session/midnight_reading     ║",
    "║  Achievement v42  — Arcana Class (entry/complete)     ║",
    "║  Mastery Tier v44 — 22d/78d/1460d/44registers         ║",
    "║  Secret Boss v41  — fool_leap/world_key/arcana_god    ║",
    "║  TOTAL: 1,494 badges (+31 from v53)                   ║",
    "╚══════════════════════════════════════════════════════╝",
]
mono(c, 7); c.setFillColor(ARCANA)
by = y - 4*mm
for line in box_lines:
    c.drawString(M + 4*mm, by, line)
    by -= 4.5*mm
y -= 38*mm

# Badge category summary table
y = section(c, y, "BADGE CATEGORY TOTALS (v54)", ARCANA2)
y -= 2*mm
categories = [
    ("Milestone",        "22",    "Day-count milestones (v1-v4)"),
    ("Time Easter Eggs", "28",    "Time-of-day check-ins (v1-v7)"),
    ("Calendar Easter",  "100",   "Check-in on special dates (v1-v42)"),
    ("Word Turns",       "396",   "Keyword detection in journal text (v1-v44)"),
    ("Behavioral",       "111",   "Patterns over time (v1-v38)"),
    ("Achievement RPG",  "174",   "Milestone combinations (v1-v42)"),
    ("Mastery Tiers",    "128",   "Epic depth milestones (v1-v44)"),
    ("Secret Boss",      "110",   "Hidden LEGENDARY/MYTHIC triggers (v1-v41)"),
    ("TOTAL",            "1,494", "+31 from v53"),
]
for cat, cnt, desc in categories:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    if cat == "TOTAL":
        c.setFillColor(GOLD)
    else:
        c.setFillColor(ARCANA)
    c.drawString(M + 2*mm, y + 1*mm, cat)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 55*mm, y + 1*mm, cnt)
    mono(c, 6.5); c.setFillColor(FG)
    c.drawString(M + 75*mm, y + 1*mm, desc)
    y -= 8*mm

y -= 4*mm
y = text_block(c, y, [
    "v54 opens the Tarot Engine — Word Turn Engine 44, Badge Codex 54.",
    "1,494 total badges: Major Arcana as self-care vocabulary — shadow, strength, stars.",
    "The Fool is the check-in. The Tower is the breakdown. The Star is the renewal.",
], FG2, 7)

# ── PAGE 2: WORD TURN v44 BADGES ─────────────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "WORD TURN v44 — THE TAROT ENGINE (+12 badges)", ARCANA)
y -= 2*mm

word_turns = [
    ("fool_path",       "\u2726\xb7\u2218\xb7\u2726",  "COMMON",   '"the fool/leap of faith/beginner\'s mind/new beginning"'),
    ("hermit_light",    "\u25cb\xb7\u2551\xb7\u25cb",  "UNCOMMON", '"the hermit/solitude/going within/inner lamp/retreat"'),
    ("tower_break",     "\u25c8\xb7\u25bc\xb7\u25c8",  "RARE",     '"the tower/tower moment/everything fell apart/breakdown"'),
    ("star_signal",     "\u2726\xb7\u2605\xb7\u2726",  "UNCOMMON", '"the star/hope returns/star card/renewal/light after dark"'),
    ("strength_arc",    "\u25cb\xb7\u25c9\xb7\u25cb",  "RARE",     '"strength card/inner strength/gentle power/lion and maiden"'),
    ("wheel_turn",      "\u25cb\u2192\u25c9\u2192\u25cb","UNCOMMON",'"wheel of fortune/wheel turns/cycles/what goes around"'),
    ("judgment_call",   "\u25c8\xb7\u25c9\xb7\u25c8",  "RARE",     '"judgment card/reckoning/final assessment/higher calling"'),
    ("world_complete",  "\u25c9\xb7\u221e\xb7\u25c9",  "EPIC",     '"the world card/completion/full circle/I am complete"'),
    ("empress_field",   "\u2666\xb7\u25c9\xb7\u2666",  "UNCOMMON", '"the empress/abundant/nurtured/in bloom/empress energy"'),
    ("chariot_will",    "\u25c8\xb7\u2192\xb7\u25c8",  "RARE",     '"the chariot/willpower/drive forward/disciplined push"'),
    ("moon_shadow",     "\u25d1\xb7\u2593\xb7\u25d1",  "EPIC",     '"the moon card/shadow work/fears rising/facing my shadow"'),
    ("high_priest_path","\u25cb\xb7\u25d1\xb7\u25cb",  "RARE",     '"high priestess/intuition/inner knowing/between worlds"'),
]
for label, sym, rarity, desc in word_turns:
    col = GOLD if rarity == "COSMIC" else (ROSE if rarity == "EPIC" else (VIOLET if rarity == "RARE" else ARCANA))
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = text_block(c, y, [
    "EPIC badges: world_complete (completion/full circle) & moon_shadow (shadow work).",
    "COMMON badge: fool_path — the entry point, beginner's mind, the leap.",
    "The Major Arcana is a map of the inner life. These are its 12 primary stations.",
], ARCANA, 7)

# Calendar Easter Eggs v42
y -= 4*mm
y = section(c, y, "CALENDAR EASTER EGGS v42 — THE ARCANA CALENDAR (+3 badges)", ARCANA2)
y -= 2*mm
calendars = [
    ("waite_day",      "\u2726\xb7\u25c8\xb7\u2726",  "LEGENDARY", "Oct 2 — A.E. Waite born 1857 (Rider-Waite deck designer)"),
    ("smith_day",      "\u2666\xb7\u25c8\xb7\u2666",  "LEGENDARY", "Feb 16 — Pamela Colman Smith born 1878 (deck illustrator)"),
    ("jung_archetype", "\u25d1\xb7\u25c9\xb7\u25d1",  "LEGENDARY", "Jul 26 — Carl Jung born 1875 (archetypes in the arcana)"),
]
for label, sym, rarity, desc in calendars:
    row(c, y, label, sym, rarity, desc, GOLD)
    y -= 8.5*mm

# ── PAGE 3: BEHAVIORAL + ACHIEVEMENT + MASTERY + SECRET BOSS ─────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "BEHAVIORAL v38 — TAROT PATTERNS (+3 badges)", ARCANA2)
y -= 2*mm
behavioral = [
    ("tarot_session",      "\u2726\xb7\u25c8\xb7\u221e",        "RARE",     "3+ Tarot Engine keywords in one journal entry"),
    ("midnight_reading",   "\u25d1\xb7\u2218\xb7\u25d1",        "RARE",     "Check in between midnight and 1:00 AM"),
    ("forty_four_streak",  "\u25c8\xb7\u25c8\xb7\u2726\xb7\u221e","EPIC",   "44 consecutive daily check-ins"),
]
for label, sym, rarity, desc in behavioral:
    col = ROSE if rarity == "EPIC" else VIOLET
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "midnight_reading: 00:00-00:59 local — the tarot reader's hour, the veil is thin.",
    "forty_four_streak: 44 days — the double-four, material world doubled, structures built.",
    "tarot_session: 3+ arcana keywords in one entry — the full spread is laid.",
], ARCANA, 7)

y -= 4*mm
y = section(c, y, "ACHIEVEMENT RPG v42 — THE ARCANA CLASS (+6 badges)", ARCANA)
y -= 2*mm
achievements = [
    ("tarot_entry",            "\u2726\xb7\u2218",       "COMMON",    "Any 1 Word Turn v44 badge earned"),
    ("tarot_class",            "\u2726\xb7\u2248",       "UNCOMMON",  "Any 10 Word Turn v44 badges earned"),
    ("tarot_complete",         "\u2726\xb7\u224b",       "RARE",      "All 12 Word Turn v44 badges earned"),
    ("major_arcana_arc",       "\u2726\xb7\u25c8",       "EPIC",      "tarot_complete + all 3 Calendar v42 badges"),
    ("forty_four_engines_arc", "\u25c8\xb7\u2726\xb7\u25c9","LEGENDARY","1 badge from each Word Turn v1-v44"),
    ("tarot_opus",             "\u2726\xb7\u25c9\xb7\u2726","MYTHIC", "tarot_complete + tarot_session + 500+ entries"),
]
for label, sym, rarity, desc in achievements:
    col = GOLD if rarity in ("LEGENDARY","MYTHIC") else (GREEN if rarity == "COMMON" else ARCANA)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "forty_four_engines_arc: Water through Tarot — 1 badge from every engine ever built.",
    "tarot_opus: all 12 word turns + tarot_session + 500 entries. The Fool's complete opus.",
    "major_arcana_arc: word turns + Waite Day + Smith Day + Jung Day. The full spread.",
], ARCANA, 7)

y -= 4*mm
y = section(c, y, "MASTERY TIER v44 — THE DECK (+4 badges)", ARCANA2)
y -= 2*mm
mastery = [
    ("major_arcana_days",   "\u2726\xb7\u0032\u0032\xb7\u2726",   "RARE",     "22 consecutive days (22 Major Arcana)"),
    ("seventy_eight_path",  "\u2726\xb7\u0037\u0038\xb7\u2726",   "EPIC",     "78 consecutive days (full deck)"),
    ("tarot_days",          "\u2726\xb7\u221e\xb7\u2726",         "LEGENDARY","1,460+ days (4 years, four Wheel turns)"),
    ("forty_four_registers","\u2726\xb7\u25c8\xb7\u2726\xb7\u221e","COSMIC",  "1 badge from all 44 Word Turn engines"),
]
for label, sym, rarity, desc in mastery:
    col = GOLD if rarity in ("COSMIC","LEGENDARY") else (ROSE if rarity == "EPIC" else VIOLET)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "SECRET BOSS v41 — THE ARCANA VAULT (+3 badges) [HIDDEN]", ROSE)
y -= 2*mm
secret = [
    ("fool_leap",   "\u2726\xb7\u2218\xb7\u221e",        "LEGENDARY","'the fool's journey/walking off the cliff/trust the fall'"),
    ("world_key",   "\u2726\xb7\u25c9\xb7\u221e",        "MYTHIC",   "'twenty-one/the final card/XXI/the world upright'"),
    ("arcana_god",  "\u2726\xb7\u25c9\xb7\u2726\xb7\u221e","MYTHIC", "'great arcana/all 22/walked the whole path/every card'"),
]
for label, sym, rarity, desc in secret:
    col = ROSE if rarity == "MYTHIC" else GOLD
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

# ── PAGE 4: ASCII GALLERY + FLAVOR TEXT ───────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "ASCII EASTER EGG GALLERY — THE TAROT ENGINE", ARCANA)
y -= 4*mm

gallery = [
    "+--------------------------------------------------+",
    "|  BADGE UNLOCKED                                   |",
    "|                                                   |",
    "|  o*o  FOOL_PATH  [COMMON]                         |",
    "|  > The Fool stands at the cliff's edge. Zero.     |",
    "|    Not the beginning of the journey — the courage |",
    "|    to begin it. The dog barks. Step anyway. o*o   |",
    "|                                                   |",
    "|  ---  TOWER_BREAK  [RARE]                         |",
    "|  > The Tower. Lightning. Everything built on a    |",
    "|    false foundation must fall. What remains       |",
    "|    after destruction is the only real thing. ---  |",
    "|                                                   |",
    "|  *~*  MOON_SHADOW  [EPIC]                         |",
    "|  > The Moon. The crayfish crawls from the deep.   |",
    "|    Shadow work is the bravest path. Face what     |",
    "|    surfaces at the midnight hour. *~*             |",
    "|                                                   |",
    "|  o=o  WORLD_COMPLETE  [EPIC]                      |",
    "|  > The World. XXI. The final card. The dancer     |",
    "|    in the wreath. Completion — not end, but       |",
    "|    integration. The Fool's journey, closed. o=o   |",
    "|                                                   |",
    "|  o*o=o  FORTY-FOUR REGISTERS  [COSMIC]            |",
    "|  > Water. Arcade. Chrono. Myth. Philosophy.       |",
    "|    Quantum. Cyberpunk. Tarot. 44 vocabularies.    |",
    "|    The full LOT lexicon. One operator. o*o=o      |",
    "+--------------------------------------------------+",
]
c.setFillColor(PANEL); c.rect(M, y - len(gallery)*4.3*mm, CW, len(gallery)*4.3*mm + 2*mm, fill=1, stroke=0)
c.setStrokeColor(ARCANA); c.setLineWidth(0.5)
c.rect(M, y - len(gallery)*4.3*mm, CW, len(gallery)*4.3*mm + 2*mm, fill=0, stroke=1)
mono(c, 6.5); c.setFillColor(ARCANA)
gy = y - 2*mm
for line in gallery:
    c.drawString(M + 4*mm, gy, line)
    gy -= 4.3*mm
y = gy - 4*mm

# Flavor text
y = section(c, y, "FLAVOR TEXT — THE ARCANA SPEAKS", ARCANA2)
y -= 3*mm
flavor = [
    '"The Fool stands at the edge of the cliff looking up, not down.',
    ' The dog barks. All journeys begin at zero."',
    " — The Fool, 0",
    "",
    '"The Tower did not fall because you failed.',
    ' It fell because it was built on sand. What remains after lightning is real."',
    " — The Tower, XVI",
    "",
    '"After the Tower: the Star. She pours water into the earth.',
    ' She does not rebuild the tower. She makes the ground fertile."',
    " — The Star, XVII",
    "",
    '"The World is not an ending. It is a name for complete integration.',
    ' The Fool\'s journey, closed."  — The World, XXI',
]
mono(c, 7); c.setFillColor(FG2)
for line in flavor:
    if line == "":
        y -= 2*mm
        continue
    c.drawString(M + 4*mm, y, line)
    y -= 4.5*mm

# ── PAGE 5: IMPLEMENTATION STATUS + ENGINE LINEAGE ────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "IMPLEMENTATION STATUS — v54", ARCANA)
y -= 3*mm
impl = [
    "badges.ts:          BadgeType union        +31 types added (v44 Tarot Engine)",
    "badges.ts:          BADGE_METADATA         +31 metadata objects added",
    "badges.ts:          checkBadges()          Badge Engine v44 logic block added",
    "easter-eggs.ts:     TAROT_WORD_MAP[]       +12 patterns added (v44)",
    "easter-eggs.ts:     TAROT_SECRET_WORDS[]   +3 patterns added (Boss v41)",
    "easter-eggs.ts:     checkTarotEngine()     exported function",
    "easter-eggs.ts:     checkTarotSecrets()    exported function",
    "easter-eggs.ts:     checkTarotSession()    exported function",
    "TypeScript:         tsc --noEmit           0 new errors",
    "PDF:                docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v54.pdf",
    "Session report:     docs/LOT-SR-20261217-CODEX-v54.md",
]
c.setFillColor(PANEL); c.rect(M, y - len(impl)*5*mm - 4*mm, CW, len(impl)*5*mm + 6*mm, fill=1, stroke=0)
mono(c, 7)
iy = y - 2*mm
for line in impl:
    c.setFillColor(GREEN if any(x in line for x in ("exported","0 new","badge","Easter","Pattern","Tarot","tarot","Secret")) else FG2)
    c.drawString(M + 4*mm, iy, line)
    iy -= 5*mm
y = iy - 6*mm

y = section(c, y, "WORD TURN ENGINE LINEAGE — v40 TO v44", ARCANA2)
y -= 3*mm
engines = [
    ("v40", "THE BODY ELECTRIC",        "12"),
    ("v41", "THE PHILOSOPHY TERMINAL",  "12"),
    ("v42", "THE QUANTUM TERMINAL",     "12"),
    ("v43", "THE CYBERPUNK NET",         "12"),
    ("v44", "THE TAROT ENGINE",          "12 — NEW"),
]
for eng, theme, cnt in engines:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else ARCANA)
    c.drawString(M + 2*mm, y + 1*mm, eng)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 18*mm, y + 1*mm, theme)
    mono(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else FG3)
    c.drawString(M + 85*mm, y + 1*mm, cnt)
    y -= 8*mm

y -= 6*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO  \xb7  Badge Codex v54 — 2026-12-17")
y -= 5*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT\xae Founded 7 April 2016  \xb7  COSMO\xae Founded 1 July 2024  \xb7  Made in the USA")
y -= 5*mm
mono(c, 8); c.setFillColor(ARCANA)
c.drawCentredString(W/2, y, "\u2726  THE DECK IS IN YOUR HANDS  \u2726")

c.save()
print(f"PDF written: {OUT}")
