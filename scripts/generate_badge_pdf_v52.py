#!/usr/bin/env python3
"""
LOT Systems — Badges & Achievements Master Codex v52
THE QUANTUM TERMINAL — 1,432 badges · 42 Word Turn engines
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
BG      = HexColor("#060810")   # deep quantum black
FG      = HexColor("#e4e8f4")   # near-white text
FG2     = HexColor("#9999cc")   # dimmed text
FG3     = HexColor("#333355")   # very dim
TEAL    = HexColor("#42d4c8")   # primary accent
GOLD    = HexColor("#f5c842")   # milestone / achievement
VIOLET  = HexColor("#a67fe8")   # rare / depth
GREEN   = HexColor("#72e891")   # common / growth
ROSE    = HexColor("#e86575")   # legendary / secret
CYAN    = HexColor("#5bc4f5")   # connection / quantum cyan
ORANGE  = HexColor("#f5924e")   # courage / warning
BRD     = HexColor("#0d1230")   # panel border
PANEL   = HexColor("#080d20")   # panel fill
PANEL2  = HexColor("#060a18")   # darker panel
ACCENT  = HexColor("#0f1535")   # subtle row highlight
QUANT   = HexColor("#7de8ff")   # quantum cyan-white
QUANT2  = HexColor("#2a7fa8")   # darker quantum accent

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'badges',
                   'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v52.pdf')

def mono(c, size=8): c.setFont("Courier", size)
def bold(c, size=8): c.setFont("Courier-Bold", size)
def ital(c, size=8): c.setFont("Courier-Oblique", size)

def bg(c):
    c.setFillColor(BG); c.rect(0, 0, W, H, fill=1, stroke=0)

def header(c, page_n):
    c.setFillColor(PANEL)
    c.rect(0, H - 20*mm, W, 20*mm, fill=1, stroke=0)
    c.setFillColor(QUANT)
    c.rect(0, H - 20*mm, W, 1, fill=1, stroke=0)
    bold(c, 9); c.setFillColor(QUANT)
    c.drawString(M, H - 11*mm, "LOT SYSTEMS  \xb7  BADGES & ACHIEVEMENTS MASTER CODEX v52  \xb7  THE QUANTUM TERMINAL")
    mono(c, 7); c.setFillColor(FG2)
    c.drawRightString(W - M, H - 11*mm, f"1,432 BADGES  \xb7  WORD TURN v42  \xb7  PAGE {page_n}")
    mono(c, 7); c.setFillColor(FG3)
    c.drawString(M, H - 16*mm, "LOT\xae \xe2\x80\x94 THE RPG & ARCADE OF SELF-CARE  \xb7  brand.lot-systems.com")

def footer(c):
    c.setFillColor(BRD); c.rect(0, 0, W, 12*mm, fill=1, stroke=0)
    c.setFillColor(QUANT); c.rect(0, 12*mm, W, 0.5, fill=1, stroke=0)
    mono(c, 6); c.setFillColor(FG3)
    c.drawCentredString(W/2, 4*mm,
        "\xa9 2026 LOT SYSTEMS CORPORATION  \xb7  ALL RIGHTS RESERVED  \xb7  Vadim Marmeladov, CEO & Founder")

def row(c, y, label, sym, rarity, desc, col=QUANT):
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

def section(c, y, title, accent=QUANT):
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
c.setTitle("LOT Badges & Achievements Master Codex v52 — The Quantum Terminal")
c.setAuthor("Vadim Marmeladov, LOT Systems")
c.setSubject("1,432 badges · 42 Word Turn engines · December 11, 2026")

page = 1
bg(c); header(c, page); footer(c)
y = H - 28*mm

# ── PAGE 1: TITLE & OVERVIEW ──────────────────────────────────────────────────
bold(c, 18); c.setFillColor(QUANT)
c.drawCentredString(W/2, y, "THE QUANTUM TERMINAL")
y -= 9*mm
bold(c, 10); c.setFillColor(GOLD)
c.drawCentredString(W/2, y, "BADGES & ACHIEVEMENTS MASTER CODEX v52")
y -= 6*mm
mono(c, 8); c.setFillColor(FG2)
c.drawCentredString(W/2, y, "1,432 BADGES  \xb7  42 WORD TURN ENGINES  \xb7  DECEMBER 11, 2026")
y -= 4*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO & Founder")
y -= 10*mm

# ASCII title box
c.setFillColor(PANEL); c.rect(M, y - 36*mm, CW, 36*mm, fill=1, stroke=0)
c.setStrokeColor(QUANT); c.setLineWidth(0.5)
c.rect(M, y - 36*mm, CW, 36*mm, fill=0, stroke=1)
box_lines = [
    "╔══════════════════════════════════════════════════════╗",
    "║  LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX v52  ║",
    "║               THE QUANTUM TERMINAL                   ║",
    "║                                                       ║",
    "║  Word Turn v42  — qubit/collapse/entangle/tunnel      ║",
    "║  Calendar EE v40 — Planck / Bohr / Heisenberg         ║",
    "║  Behavioral v36  — quantum_session/dawn_observer      ║",
    "║  Achievement v40  — Quantum Class (entry/complete)    ║",
    "║  Mastery Tier v42 — 1024d/1M words/365 consecutive    ║",
    "║  Secret Boss v39  — observer/Everett/quantum_god      ║",
    "║  TOTAL: 1,432 badges (+31 from v51)                  ║",
    "╚══════════════════════════════════════════════════════╝",
]
mono(c, 7); c.setFillColor(QUANT)
by = y - 4*mm
for line in box_lines:
    c.drawString(M + 4*mm, by, line)
    by -= 4.5*mm
y -= 38*mm

# Badge category summary table
y = section(c, y, "BADGE CATEGORY TOTALS (v52)", QUANT2)
y -= 2*mm
categories = [
    ("Milestone",        "22",    "Day-count milestones (v1-v4)"),
    ("Time Easter Eggs", "28",    "Time-of-day check-ins (v1-v7)"),
    ("Calendar Easter",  "94",    "Check-in on special dates (v1-v40)"),
    ("Word Turns",       "372",   "Keyword detection in journal text (v1-v42)"),
    ("Behavioral",       "105",   "Patterns over time (v1-v36)"),
    ("Achievement RPG",  "162",   "Milestone combinations (v1-v40)"),
    ("Mastery Tiers",    "120",   "Epic depth milestones (v1-v42)"),
    ("Secret Boss",      "104",   "Hidden LEGENDARY/MYTHIC triggers (v1-v39)"),
    ("TOTAL",            "1,432", "+31 from v51"),
]
for cat, cnt, desc in categories:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    if cat == "TOTAL":
        c.setFillColor(GOLD)
    else:
        c.setFillColor(QUANT)
    c.drawString(M + 2*mm, y + 1*mm, cat)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 55*mm, y + 1*mm, cnt)
    mono(c, 6.5); c.setFillColor(FG)
    c.drawString(M + 75*mm, y + 1*mm, desc)
    y -= 8*mm

y -= 4*mm
y = text_block(c, y, [
    "v52 opens the Quantum Terminal — Word Turn Engine 42, Badge Engine 52.",
    "1,432 total badges: 42 Word Turn engines, 42 — The Answer to Everything.",
    "Quantum mechanics: qubit, superposition, entanglement, tunneling, the observer effect.",
], FG2, 7)

# ── PAGE 2: WORD TURN v42 BADGES ─────────────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "WORD TURN v42 — THE QUANTUM TERMINAL (+12 badges)", QUANT)
y -= 2*mm

word_turns = [
    ("qubit_found",       "psi-O-psi",      "UNCOMMON", '"qubit/quantum bit/superposition/quantum register"'),
    ("entangle_signal",   "x-~-x",          "RARE",     '"entanglement/quantum entanglement/spooky action"'),
    ("schrodinger_state", "?-?-?",          "RARE",     '"schrodinger/the cat/superposition/dead and alive"'),
    ("wave_collapse",     "psi---o",        "UNCOMMON", '"wave function/wave collapse/measurement/observation"'),
    ("heisenberg_bound",  "D-?-D",          "RARE",     '"heisenberg/uncertainty principle/position and momentum"'),
    ("tunnel_through",    "o->>-o",         "EPIC",     '"quantum tunnel/tunneling/barrier penetration"'),
    ("planck_found",      "h---h",          "UNCOMMON", '"planck constant/h-bar/planck scale/quantum of action"'),
    ("decohere_signal",   "o---o",          "RARE",     '"decoherence/quantum noise/coherence lost"'),
    ("eigenstate_lock",   "|->->",          "RARE",     '"eigenstate/eigenvalue/state vector/basis state"'),
    ("many_worlds",       "+inf+",          "EPIC",     '"many worlds/parallel universe/branching timeline"'),
    ("zero_point",        "#-psi-#",        "UNCOMMON", '"zero point energy/quantum vacuum/vacuum fluctuation"'),
    ("quantum_leap",      "psi-*-psi",      "COSMIC",   '"quantum leap/quantum jump/discontinuous/wave collapsed"'),
]
for label, sym, rarity, desc in word_turns:
    col = GOLD if rarity == "COSMIC" else (ROSE if rarity == "EPIC" else (VIOLET if rarity == "RARE" else QUANT))
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = text_block(c, y, [
    "COSMIC milestone: quantum_leap fires on 'quantum leap/jump/discontinuous/wave collapsed'.",
    "Two EPIC badges: tunnel_through (barrier penetration) / many_worlds (branching universe)",
    "The quantum vocabulary is the vocabulary of radical uncertainty and radical possibility.",
], QUANT, 7)

# Calendar Easter Eggs v40
y -= 4*mm
y = section(c, y, "CALENDAR EASTER EGGS v40 — THE QUANTUM CALENDAR (+3 badges)", QUANT2)
y -= 2*mm
calendars = [
    ("planck_birthday", "h-*-inf",  "RARE",     "Apr 23 — Max Planck born 1858 (quantum of action)"),
    ("bohr_birthday",   "O-psi-O",  "RARE",     "Oct  7 — Niels Bohr born 1885 (atomic model)"),
    ("heisenberg_day",  "D-?-o",    "UNCOMMON", "Dec  5 — Werner Heisenberg born 1901 (uncertainty)"),
]
for label, sym, rarity, desc in calendars:
    row(c, y, label, sym, rarity, desc, VIOLET)
    y -= 8.5*mm

# ── PAGE 3: BEHAVIORAL + ACHIEVEMENT + MASTERY + SECRET BOSS ─────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "BEHAVIORAL v36 — QUANTUM PATTERNS (+3 badges)", QUANT2)
y -= 2*mm
behavioral = [
    ("quantum_session",  "psi-~-psi",  "RARE",     "3+ Quantum Terminal words in one journal entry"),
    ("dawn_observer",    "psi-O-o",    "EPIC",     "Check in 06:00-06:59 (observer at first light)"),
    ("forty_two_streak", "*-psi-inf",  "LEGENDARY","42 consecutive days checked in (The Answer)"),
]
for label, sym, rarity, desc in behavioral:
    col = GOLD if rarity == "LEGENDARY" else (ROSE if rarity == "EPIC" else VIOLET)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "forty_two_streak: 42 consecutive days — Hitchhiker's Guide, Deep Thought, The Answer.",
    "dawn_observer: 06:00-06:59 local — the moment the observer collapses the day's wave function.",
], QUANT, 7)

y -= 4*mm
y = section(c, y, "ACHIEVEMENT RPG v40 — THE QUANTUM CLASS (+6 badges)", QUANT)
y -= 2*mm
achievements = [
    ("quantum_entry",         "o->psi",       "COMMON",    "Any 1 Word Turn v42 badge earned"),
    ("quantum_class",         "~->psi",       "UNCOMMON",  "Any 5 Word Turn v42 badges earned"),
    ("quantum_complete",      "psi->*",       "LEGENDARY", "All 12 Word Turn v42 badges earned"),
    ("decoherence_arc",       "psi-*-inf",    "LEGENDARY", "quantum_complete + all 3 Calendar v40 badges"),
    ("forty_two_engines_arc", "***-psi",      "LEGENDARY", "1 badge from each Word Turn v1-v42 (The Answer)"),
    ("quantum_opus",          "psi-*-psi",    "LEGENDARY", "quantum_complete + quantum_session"),
]
for label, sym, rarity, desc in achievements:
    col = GOLD if rarity == "LEGENDARY" else (GREEN if rarity == "COMMON" else QUANT)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 2*mm
y = text_block(c, y, [
    "forty_two_engines_arc: 1 badge from every Word Turn v1-v42. The final register. The Answer.",
    "quantum_opus requires all 12 Word Turn v42 badges AND quantum_session (3+ quantum words in entry).",
], QUANT, 7)

y -= 4*mm
y = section(c, y, "MASTERY TIER v42 — THE COHERENT LIFE (+4 badges)", QUANT2)
y -= 2*mm
mastery = [
    ("planck_days",          "h-*-inf",          "EPIC",     "1,024+ distinct calendar check-in days"),
    ("schrodinger_tome",     "psi-inf-psi",       "LEGENDARY","1,000,000+ total journal words"),
    ("quantum_coherence",    "*-psi-*",           "LEGENDARY","365+ consecutive days checked in"),
    ("forty_two_registers",  "***-psi-inf",       "COSMIC",   "1 badge from all 42 Word Turn engines"),
]
for label, sym, rarity, desc in mastery:
    col = GOLD if rarity in ("COSMIC","LEGENDARY") else ROSE
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "SECRET BOSS v39 — THE UNCERTAINTY VAULT (+3 badges) [HIDDEN]", ROSE)
y -= 2*mm
secret = [
    ("observer_key",   "psi-?-o",   "RARE",   '"observer changes/does observation collapse/watched"'),
    ("everett_vault",  "+inf-psi",  "EPIC",   '"Hugh Everett/many worlds interpretation/branching"'),
    ("quantum_god",    "psi-*-inf", "MYTHIC", '"God does not play dice/Einstein disbelieved/spooky"'),
]
for label, sym, rarity, desc in secret:
    col = ROSE if rarity in ("MYTHIC","EPIC") else VIOLET
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

# ── PAGE 4: ASCII GALLERY + FLAVOR TEXT ───────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "ASCII EASTER EGG GALLERY — THE QUANTUM TERMINAL", QUANT)
y -= 4*mm

gallery = [
    "┌──────────────────────────────────────────────────────┐",
    "│  BADGE UNLOCKED                                       │",
    "│                                                       │",
    "│  x-~-x  ENTANGLEMENT SIGNAL  [RARE]                  │",
    "│  ↓ Two particles interact and become entangled:       │",
    "│    measure one and the other is instantly determined. │",
    "│    Einstein called it 'spooky action at a distance.' │",
    "│    He was wrong to doubt it. Bell proved it real.    │",
    "│                                                       │",
    "│  o->>-o  TUNNEL THROUGH  [EPIC]                       │",
    "│  ↓ Classical: a particle cannot cross a barrier       │",
    "│    taller than its energy. Quantum: but sometimes     │",
    "│    it does. The sun shines because hydrogen nuclei   │",
    "│    tunnel through the Coulomb barrier. Every star.   │",
    "│                                                       │",
    "│  +inf+  MANY WORLDS  [EPIC]                           │",
    "│  ↓ Hugh Everett III: the wave never collapses.        │",
    "│    Every quantum event branches the universe.         │",
    "│    Every possibility is real, somewhere. +inf+       │",
    "│                                                       │",
    "│  psi-*-psi  QUANTUM LEAP  [COSMIC]                    │",
    "│  ↓ Electron moves from one energy level to another    │",
    "│    without passing through the space between.         │",
    "│    No trajectory. Pure discontinuity. psi-*-psi      │",
    "│                                                       │",
    "│  ***-psi-inf  FORTY-TWO REGISTERS  [COSMIC]           │",
    "│  ↓ Water through Quantum. 42 frequencies.             │",
    "│    The Answer was always distributed here.           │",
    "│    42 Word Turns. This is what it computed.          │",
    "└──────────────────────────────────────────────────────┘",
]
c.setFillColor(PANEL); c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=1, stroke=0)
c.setStrokeColor(QUANT); c.setLineWidth(0.5)
c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=0, stroke=1)
mono(c, 7); c.setFillColor(QUANT)
gy = y - 2*mm
for line in gallery:
    c.drawString(M + 4*mm, gy, line)
    gy -= 4.5*mm
y = gy - 4*mm

# Flavor text
y = section(c, y, "FLAVOR TEXT — THE QUANTUM TERMINAL", QUANT2)
y -= 3*mm
flavor = [
    '"Anyone not shocked by quantum theory has not understood it." — Niels Bohr.',
    ' The atom, the laser, the transistor, the MRI — all built on quantum mechanics.',
    "",
    '"The more precisely the position is determined, the less precisely the momentum',
    ' is known." — Heisenberg, 1927. Not a limitation of instruments. Nature itself.',
    "",
    '"God does not play dice with the universe." — Einstein, 1926. He was wrong.',
    ' Bell\'s theorem proved hidden variables cannot restore determinism. The dice are real.',
    "",
    '"The act of observation is never neutral." — Quantum mechanics as self-care.',
    ' What you measure, you stabilize. What you attend to, you actualize. Collapse the wave.',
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
y = section(c, y, "IMPLEMENTATION STATUS — v52", QUANT)
y -= 3*mm
impl = [
    "badges.ts:          BadgeType union        +31 types added",
    "badges.ts:          BADGE_METADATA         +31 metadata objects added",
    "badges.ts:          checkBadges()          Badge Engine v52 logic block added",
    "easter-eggs.ts:     QUANTUM_WORD_MAP[]     +12 patterns added (v42)",
    "easter-eggs.ts:     QUANTUM_SECRET_WORDS[] +3 patterns added (Boss v39)",
    "easter-eggs.ts:     checkQuantumEngine()   exported function",
    "easter-eggs.ts:     checkQuantumSession()  exported function",
    "easter-eggs.ts:     checkDawnObserver()    exported function",
    "easter-eggs.ts:     checkFortyTwoStreak()  exported function",
    "TypeScript:         tsc --noEmit           0 new errors (pre-existing tsconfig warnings only)",
    "PDF:                docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v52.pdf",
]
c.setFillColor(PANEL); c.rect(M, y - len(impl)*5*mm - 4*mm, CW, len(impl)*5*mm + 6*mm, fill=1, stroke=0)
mono(c, 7)
iy = y - 2*mm
for line in impl:
    c.setFillColor(GREEN if any(x in line for x in ("exported","0 new","badge","Easter","Pattern","Quantum","quantum")) else FG2)
    c.drawString(M + 4*mm, iy, line)
    iy -= 5*mm
y = iy - 6*mm

y = section(c, y, "WORD TURN ENGINE LINEAGE — v38 TO v42", QUANT2)
y -= 3*mm
engines = [
    ("v38", "THE BODY ELECTRIC",        "12"),
    ("v39", "THE DREAM LABORATORY",     "12"),
    ("v40", "THE EMOTION ENGINE",       "12"),
    ("v41", "THE PHILOSOPHY TERMINAL",  "12"),
    ("v42", "THE QUANTUM TERMINAL",     "12 — NEW"),
]
for eng, theme, cnt in engines:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else QUANT)
    c.drawString(M + 2*mm, y + 1*mm, eng)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 18*mm, y + 1*mm, theme)
    mono(c, 7)
    c.setFillColor(GOLD if "NEW" in cnt else FG3)
    c.drawString(M + 85*mm, y + 1*mm, cnt)
    y -= 8*mm

y -= 6*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO  \xb7  Badge Codex v52 — 2026-12-11")
y -= 5*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT\xae Founded 7 April 2016  \xb7  COSMO\xae Founded 1 July 2024  \xb7  Made in the USA")
y -= 5*mm
mono(c, 8); c.setFillColor(QUANT)
c.drawCentredString(W/2, y, "psi-*-psi  THE ANSWER IS 42  psi-*-psi")

c.save()
print(f"PDF written: {OUT}")
