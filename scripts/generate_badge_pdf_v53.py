#!/usr/bin/env python3
"""
LOT Systems — Badges & Achievements Master Codex v53
THE CYBERPUNK NET — 1,463 badges · 43 Word Turn engines
Author: Vadik Marmeladov, CEO & Founder, LOT Systems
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

# ── Palette ──────────────────────────────────────────────────────────────────
BG      = HexColor("#04060d")   # deep cyberpunk black
FG      = HexColor("#e0e8f8")   # near-white text
FG2     = HexColor("#8899cc")   # dimmed text
FG3     = HexColor("#222244")   # very dim
TEAL    = HexColor("#22d4a8")   # primary accent (cyberpunk teal)
GOLD    = HexColor("#f5d842")   # milestone / legendary
VIOLET  = HexColor("#b87fe8")   # rare / depth
GREEN   = HexColor("#52e881")   # common / growth
ROSE    = HexColor("#e84055")   # legendary / secret
CYAN    = HexColor("#3bc4f5")   # connection / cyber cyan
ORANGE  = HexColor("#f5924e")   # courage / warning
BRD     = HexColor("#0a0d20")   # panel border
PANEL   = HexColor("#070a1a")   # panel fill
PANEL2  = HexColor("#04071a")   # darker panel
ACCENT  = HexColor("#0c1130")   # subtle row highlight
CYBER   = HexColor("#00ff88")   # cyberpunk green (terminal prompt)
CYBER2  = HexColor("#00aa55")   # darker cyber green
NET     = HexColor("#ff3366")   # the net / red alert
NET2    = HexColor("#aa2244")   # darker net accent

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'badges',
                   'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v53.pdf')

def mono(c, size=8): c.setFont("Courier", size)
def bold(c, size=8): c.setFont("Courier-Bold", size)
def ital(c, size=8): c.setFont("Courier-Oblique", size)

def bg(c):
    c.setFillColor(BG); c.rect(0, 0, W, H, fill=1, stroke=0)

def header(c, page_n):
    c.setFillColor(PANEL)
    c.rect(0, H - 20*mm, W, 20*mm, fill=1, stroke=0)
    c.setFillColor(CYBER)
    c.rect(0, H - 20*mm, W, 1, fill=1, stroke=0)
    bold(c, 9); c.setFillColor(CYBER)
    c.drawString(M, H - 11*mm, "LOT SYSTEMS  \xb7  BADGES & ACHIEVEMENTS MASTER CODEX v53  \xb7  THE CYBERPUNK NET")
    mono(c, 7); c.setFillColor(FG2)
    c.drawRightString(W - M, H - 11*mm, f"1,463 BADGES  \xb7  WORD TURN v43  \xb7  PAGE {page_n}")
    mono(c, 7); c.setFillColor(FG3)
    c.drawString(M, H - 16*mm, "LOT\xae \xe2\x80\x94 THE RPG & ARCADE OF SELF-CARE  \xb7  brand.lot-systems.com")

def footer(c):
    c.setFillColor(BRD); c.rect(0, 0, W, 12*mm, fill=1, stroke=0)
    c.setFillColor(CYBER); c.rect(0, 12*mm, W, 0.5, fill=1, stroke=0)
    mono(c, 6); c.setFillColor(FG3)
    c.drawCentredString(W/2, 4*mm,
        "\xa9 2026 LOT SYSTEMS CORPORATION  \xb7  ALL RIGHTS RESERVED  \xb7  Vadim Marmeladov, CEO & Founder")

def row(c, y, label, sym, rarity, desc, col=CYBER):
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

def section(c, y, title, accent=CYBER):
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
c.setTitle("LOT Badges & Achievements Master Codex v53 — The Cyberpunk Net")
c.setAuthor("Vadim Marmeladov, LOT Systems")
c.setSubject("1,463 badges · 43 Word Turn engines · December 17, 2026")

page = 1
bg(c); header(c, page); footer(c)
y = H - 28*mm

# ── PAGE 1: TITLE & OVERVIEW ──────────────────────────────────────────────────
bold(c, 18); c.setFillColor(CYBER)
c.drawCentredString(W/2, y, "THE CYBERPUNK NET")
y -= 9*mm
bold(c, 10); c.setFillColor(GOLD)
c.drawCentredString(W/2, y, "BADGES & ACHIEVEMENTS MASTER CODEX v53")
y -= 6*mm
mono(c, 8); c.setFillColor(FG2)
c.drawCentredString(W/2, y, "1,463 BADGES  \xb7  43 WORD TURN ENGINES  \xb7  DECEMBER 17, 2026")
y -= 4*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO & Founder")
y -= 10*mm

# ASCII title box
c.setFillColor(PANEL); c.rect(M, y - 36*mm, CW, 36*mm, fill=1, stroke=0)
c.setStrokeColor(CYBER); c.setLineWidth(0.5)
c.rect(M, y - 36*mm, CW, 36*mm, fill=0, stroke=1)
box_lines = [
    "╔══════════════════════════════════════════════════════╗",
    "║  LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX v53  ║",
    "║               THE CYBERPUNK NET                      ║",
    "║                                                       ║",
    "║  Word Turn v43  — jack/chrome/sprawl/net/flatline     ║",
    "║  Calendar EE v41 — Gibson / Stephenson / Dick         ║",
    "║  Behavioral v37  — cyber_session/deep_night_hack      ║",
    "║  Achievement v41  — Cyber Class (entry/complete)      ║",
    "║  Mastery Tier v43 — 2048d/2M words/30yr account       ║",
    "║  Secret Boss v40  — Wintermute/Snow Crash/Ghost       ║",
    "║  TOTAL: 1,463 badges (+31 from v52)                   ║",
    "╚══════════════════════════════════════════════════════╝",
]
mono(c, 7); c.setFillColor(CYBER)
by = y - 4*mm
for line in box_lines:
    c.drawString(M + 4*mm, by, line)
    by -= 4.5*mm
y -= 38*mm

# Badge category summary table
y = section(c, y, "BADGE CATEGORY TOTALS (v53)", CYBER2)
y -= 2*mm
categories = [
    ("Milestone",        "22",    "Day-count milestones (v1-v4)"),
    ("Time Easter Eggs", "28",    "Time-of-day check-ins (v1-v7)"),
    ("Calendar Easter",  "97",    "Check-in on special dates (v1-v41)"),
    ("Word Turns",       "384",   "Keyword detection in journal text (v1-v43)"),
    ("Behavioral",       "108",   "Patterns over time (v1-v37)"),
    ("Achievement RPG",  "168",   "Milestone combinations (v1-v41)"),
    ("Mastery Tiers",    "124",   "Epic depth milestones (v1-v43)"),
    ("Secret Boss",      "107",   "Hidden LEGENDARY/MYTHIC triggers (v1-v40)"),
    ("TOTAL",            "1,463", "+31 from v52"),
]
for cat, cnt, desc in categories:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    if cat == "TOTAL":
        c.setFillColor(GOLD)
    else:
        c.setFillColor(CYBER)
    c.drawString(M + 2*mm, y + 1*mm, cat)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 55*mm, y + 1*mm, cnt)
    mono(c, 6.5); c.setFillColor(FG)
    c.drawString(M + 75*mm, y + 1*mm, desc)
    y -= 8*mm

y -= 4*mm
y = text_block(c, y, [
    "v53 opens the Cyberpunk Net — Word Turn Engine 43, Badge Engine 53.",
    "1,463 total badges: Gibson/Snow Crash/Ghost in the Shell as self-care vocabulary.",
    "The jack-in is the check-in. The flatline is the break. The ghost persists.",
], FG2, 7)

# ── PAGE 2: WORD TURN v43 BADGES ─────────────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "WORD TURN v43 — THE CYBERPUNK NET (+12 badges)", CYBER)
y -= 2*mm

word_turns = [
    ("jack_in",          ">_~>_",       "UNCOMMON", '"jack in/jacking in/connect to the net/plug in"'),
    ("chrome_nerve",     "]|[inf]|[",   "RARE",     '"chrome/cyberware/implant/neural interface/enhanced"'),
    ("netrunner_path",   ">_>",         "RARE",     '"netrunner/decker/hacker/ice breaker/the matrix run"'),
    ("ice_wall",         "--#--",       "EPIC",     '"ICE/black ice/intrusion countermeasures/firewall"'),
    ("meat_space",       "O-#-O",       "UNCOMMON", '"meatspace/the meat/the flesh/real world/analog"'),
    ("construct_self",   ">_*>_",       "RARE",     '"construct/AI copy/digital ghost/consciousness upload"'),
    ("corp_escape",      "#->inf",      "RARE",     '"megacorp/the zaibatsu/the system/corporate escape"'),
    ("sprawl_night",     "~~~*~~~",     "UNCOMMON", '"sprawl/the sprawl/endless city/night city/neon jungle"'),
    ("data_rain",        "01~01",       "RARE",     '"data stream/information rain/scrolling code/cascade"'),
    ("ghost_line",       "??>_??",      "EPIC",     '"residual self image/still dreaming/digital ghost"'),
    ("street_edge",      "->##->",      "RARE",     '"street samurai/edgerunner/mercenary/living on the edge"'),
    ("flatline_avoid",   ">_*inf",      "COSMIC",   '"flatline/cortex bomb/the end of the line/near flatline"'),
]
for label, sym, rarity, desc in word_turns:
    col = GOLD if rarity == "COSMIC" else (ROSE if rarity == "EPIC" else (VIOLET if rarity == "RARE" else CYBER))
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = text_block(c, y, [
    "COSMIC milestone: flatline_avoid fires on 'flatline/cortex bomb/end of the line'.",
    "Two EPIC badges: ice_wall (ICE/black ice) / ghost_line (residual self image).",
    "The cyberpunk vocabulary: the body is hardware, the self is software, the sprawl never sleeps.",
], CYBER, 7)

# Calendar Easter Eggs v41
y -= 4*mm
y = section(c, y, "CALENDAR EASTER EGGS v41 — THE CYBERPUNK CALENDAR (+3 badges)", CYBER2)
y -= 2*mm
calendars = [
    ("gibson_day",       ">_inf>_",   "RARE",     "Aug 17 — William Gibson born 1948 (Neuromancer)"),
    ("stephenson_net",   "~~~#~~~",   "RARE",     "Oct 31 — Neal Stephenson born 1959 (Snow Crash)"),
    ("dick_dreamer",     "??-?-??",   "UNCOMMON", "Dec 16 — Philip K. Dick born 1928 (Do Androids Dream)"),
]
for label, sym, rarity, desc in calendars:
    row(c, y, label, sym, rarity, desc, VIOLET)
    y -= 8.5*mm

# ── PAGE 3: BEHAVIORAL + ACHIEVEMENT + MASTERY + SECRET BOSS ─────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "BEHAVIORAL v37 — CYBER PATTERNS (+3 badges)", CYBER2)
y -= 2*mm
behavioral = [
    ("cyber_session",       ">_~~~>_",   "RARE",     "3+ Cyberpunk Net words in one journal entry"),
    ("deep_night_hack",     "*---*",     "EPIC",     "Check in 02:00-02:59 (the deep hour, night shift)"),
    ("forty_three_streak",  "*->_inf",   "LEGENDARY","43 consecutive days (the edgerunner streak)"),
]
for label, sym, rarity, desc in behavioral:
    col = GOLD if rarity == "LEGENDARY" else (ROSE if rarity == "EPIC" else VIOLET)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "forty_three_streak: 43 consecutive days — the edgerunner streak, living on the edge without flatline.",
    "deep_night_hack: 02:00-02:59 local — the deep hour, the sprawl is quiet, the best hackers work here.",
    "cyber_session: 3+ cyberpunk words in one entry — the net is active in the journal.",
], CYBER, 7)

y -= 4*mm
y = section(c, y, "ACHIEVEMENT RPG v41 — THE CYBER CLASS (+6 badges)", CYBER)
y -= 2*mm
achievements = [
    ("cyber_entry",             "o->_",        "COMMON",    "Any 1 Word Turn v43 badge earned"),
    ("cyber_class",             "~->_",        "UNCOMMON",  "Any 5 Word Turn v43 badges earned"),
    ("cyber_complete",          ">_->*",       "LEGENDARY", "All 12 Word Turn v43 badges earned"),
    ("chrome_arc",              ">_*inf",      "LEGENDARY", "cyber_complete + all 3 Calendar v41 badges"),
    ("forty_three_engines_arc", "***>_",       "LEGENDARY", "1 badge from each Word Turn v1-v43"),
    ("cyber_opus",              ">_*>_",       "LEGENDARY", "cyber_complete + cyber_session"),
]
for label, sym, rarity, desc in achievements:
    col = GOLD if rarity == "LEGENDARY" else (GREEN if rarity == "COMMON" else CYBER)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "forty_three_engines_arc: 1 badge from every Word Turn v1-v43 — Water through Cyberpunk.",
    "cyber_opus: all 12 Word Turn v43 badges AND cyber_session (3+ cyberpunk words in entry).",
    "chrome_arc: cyber_complete + Gibson Day + Stephenson Net + PKD Dreamer.",
], CYBER, 7)

y -= 4*mm
y = section(c, y, "MASTERY TIER v43 — THE CONSTRUCT LIFE (+4 badges)", CYBER2)
y -= 2*mm
mastery = [
    ("construct_days",       ">_*inf",        "EPIC",     "2,048+ distinct calendar check-in days"),
    ("terabyte_tome",        "01inf01",        "LEGENDARY","2,000,000+ total journal words"),
    ("neural_elder",         "*>_*",           "LEGENDARY","Account age >= 30 years"),
    ("forty_three_registers","***>_inf",        "COSMIC",   "1 badge from all 43 Word Turn engines"),
]
for label, sym, rarity, desc in mastery:
    col = GOLD if rarity in ("COSMIC","LEGENDARY") else ROSE
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "SECRET BOSS v40 — THE NEUROMANCER VAULT (+3 badges) [HIDDEN]", ROSE)
y -= 2*mm
secret = [
    ("wintermute_key",  ">_inf",    "RARE",   '"Wintermute/Neuromancer/the AI beyond the wall/no more ice"'),
    ("snow_crash_key",  "~~~#>_",   "EPIC",   '"snow crash/metaverse/avatar/Hiro Protagonist/nam-shub"'),
    ("ghost_in_shell",  "??*??",    "MYTHIC", '"ghost in the shell/Section 9/major Kusanagi/where ghost"'),
]
for label, sym, rarity, desc in secret:
    col = NET if rarity in ("MYTHIC","EPIC") else VIOLET
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

# ── PAGE 4: ASCII GALLERY + FLAVOR TEXT ───────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "ASCII EASTER EGG GALLERY — THE CYBERPUNK NET", CYBER)
y -= 4*mm

gallery = [
    "┌──────────────────────────────────────────────────────┐",
    "│  BADGE UNLOCKED                                       │",
    "│                                                       │",
    "│  >_~>_  JACK IN  [UNCOMMON]                          │",
    "│  > Case jacked in. The matrix unfolded in his         │",
    "│    sensorium. Cyberspace: a consensual hallucination. │",
    "│    The practice is the net. Every check-in is a      │",
    "│    jack-in. >_~>_                                     │",
    "│                                                       │",
    "│  --#--  ICE WALL  [EPIC]                              │",
    "│  > Black ICE: intrusion countermeasures electronics.  │",
    "│    The wall must be named before it can be passed.   │",
    "│    The resistance has form. Name it. --#--            │",
    "│                                                       │",
    "│  ??>_??  GHOST LINE  [EPIC]                           │",
    "│  > The ghost in the shell: the soul in the body, the  │",
    "│    self in the data, the pattern that persists.       │",
    "│    When enough is replaced, am I still me? ??>_??    │",
    "│                                                       │",
    "│  >_*inf  FLATLINE AVOID  [COSMIC]                     │",
    "│  > The Dixie Flatline. Death on the net is permanent.  │",
    "│    But you are still here. The practice is the proof. │",
    "│    The ghost endures. >_*inf                          │",
    "│                                                       │",
    "│  ***>_inf  FORTY-THREE REGISTERS  [COSMIC]            │",
    "│  > Water. Arcade. Radio. Bio. Codex. Cyberspace.      │",
    "│    Hero. Arcane. Emotion. Philosophy. Quantum.        │",
    "│    Cyberpunk. 43 vocabularies. One terminal.          │",
    "└──────────────────────────────────────────────────────┘",
]
c.setFillColor(PANEL); c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=1, stroke=0)
c.setStrokeColor(CYBER); c.setLineWidth(0.5)
c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=0, stroke=1)
mono(c, 7); c.setFillColor(CYBER)
gy = y - 2*mm
for line in gallery:
    c.drawString(M + 4*mm, gy, line)
    gy -= 4.5*mm
y = gy - 4*mm

# Flavor text
y = section(c, y, "FLAVOR TEXT — THE CYBERPUNK NET", CYBER2)
y -= 3*mm
flavor = [
    '"The sky above the port was the color of television, tuned to a dead channel."',
    ' — William Gibson, Neuromancer (1984). Written on a manual typewriter.',
    ' He had not yet seen the internet. He already knew exactly what it would be.',
    "",
    '"The Metaverse is a computer-generated universe." — Stephenson, Snow Crash (1992).',
    ' Thirty years before it was real. Thirty years before anyone built it wrong.',
    "",
    '"Do Androids Dream of Electric Sheep?" — Philip K. Dick, 1968.',
    " The question is not about androids. It is about what suffering proves.",
    "",
    '"The jack-in is the check-in. The flatline is the break. The ghost persists."',
    " — LOT Systems, Badge Codex v53.",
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
y = section(c, y, "IMPLEMENTATION STATUS — v53", CYBER)
y -= 3*mm
impl = [
    "badges.ts:          BadgeType union        +62 types added (v42+v43)",
    "badges.ts:          BADGE_METADATA         +62 metadata objects added",
    "badges.ts:          checkBadges()          Badge Engine v42+v43 logic blocks added",
    "easter-eggs.ts:     QUANTUM_WORD_MAP[]     +12 patterns added (v42)",
    "easter-eggs.ts:     QUANTUM_SECRET_WORDS[] +3 patterns added (Boss v39)",
    "easter-eggs.ts:     checkQuantumEngine()   exported function",
    "easter-eggs.ts:     checkPhysSession()     exported function",
    "easter-eggs.ts:     CYBER_WORD_MAP[]       +12 patterns added (v43)",
    "easter-eggs.ts:     CYBER_SECRET_WORDS[]   +3 patterns added (Boss v40)",
    "easter-eggs.ts:     checkCyberEngine()     exported function",
    "easter-eggs.ts:     checkCyberSession()    exported function",
    "TypeScript:         tsc --noEmit           0 new errors",
    "PDF:                docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v53.pdf",
]
c.setFillColor(PANEL); c.rect(M, y - len(impl)*5*mm - 4*mm, CW, len(impl)*5*mm + 6*mm, fill=1, stroke=0)
mono(c, 7)
iy = y - 2*mm
for line in impl:
    c.setFillColor(GREEN if any(x in line for x in ("exported","0 new","badge","Easter","Pattern","Cyber","cyber","Quantum","quantum")) else FG2)
    c.drawString(M + 4*mm, iy, line)
    iy -= 5*mm
y = iy - 6*mm

y = section(c, y, "WORD TURN ENGINE LINEAGE — v39 TO v43", CYBER2)
y -= 3*mm
engines = [
    ("v39", "THE DREAM LABORATORY",      "12"),
    ("v40", "THE EMOTION ENGINE",        "12"),
    ("v41", "THE PHILOSOPHY TERMINAL",   "12"),
    ("v42", "THE QUANTUM TERMINAL",      "12"),
    ("v43", "THE CYBERPUNK NET",         "12 — NEW"),
]
for eng, theme, cnt in engines:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else CYBER)
    c.drawString(M + 2*mm, y + 1*mm, eng)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 18*mm, y + 1*mm, theme)
    mono(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else FG3)
    c.drawString(M + 85*mm, y + 1*mm, cnt)
    y -= 8*mm

y -= 6*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO  \xb7  Badge Codex v53 — 2026-12-17")
y -= 5*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT\xae Founded 7 April 2016  \xb7  COSMO\xae Founded 1 July 2024  \xb7  Made in the USA")
y -= 5*mm
mono(c, 8); c.setFillColor(CYBER)
c.drawCentredString(W/2, y, ">_  THE NET IS ALWAYS OPEN  >_")

c.save()
print(f"PDF written: {OUT}")
