#!/usr/bin/env python3
"""
LOT Systems — Badges & Achievements Master Codex v51
THE PHILOSOPHY TERMINAL — 1,401 badges · 41 Word Turn engines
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
BG      = HexColor("#080810")   # deep space black
FG      = HexColor("#e4e4f4")   # near-white text
FG2     = HexColor("#9999bb")   # dimmed text
FG3     = HexColor("#444466")   # very dim
TEAL    = HexColor("#42d4c8")   # primary accent
GOLD    = HexColor("#f5c842")   # milestone / achievement
VIOLET  = HexColor("#a67fe8")   # rare / depth
GREEN   = HexColor("#72e891")   # common / growth
ROSE    = HexColor("#e86575")   # legendary / secret
CYAN    = HexColor("#5bc4f5")   # connection / water
ORANGE  = HexColor("#f5924e")   # courage / warning
BRD     = HexColor("#1a1a2e")   # panel border
PANEL   = HexColor("#0d0d1a")   # panel fill
PANEL2  = HexColor("#0a0a14")   # darker panel
ACCENT  = HexColor("#1e1e3e")   # subtle row highlight
PHILO   = HexColor("#c8b4f0")   # philosophy purple-white
PHILO2  = HexColor("#7a5cb5")   # darker philosophy accent

OUT = os.path.join(os.path.dirname(__file__), '..', 'docs', 'badges',
                   'LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v51.pdf')

def mono(c, size=8): c.setFont("Courier", size)
def bold(c, size=8): c.setFont("Courier-Bold", size)
def ital(c, size=8): c.setFont("Courier-Oblique", size)

def bg(c):
    c.setFillColor(BG); c.rect(0, 0, W, H, fill=1, stroke=0)

def header(c, page_n):
    c.setFillColor(PANEL)
    c.rect(0, H - 20*mm, W, 20*mm, fill=1, stroke=0)
    c.setFillColor(PHILO)
    c.rect(0, H - 20*mm, W, 1, fill=1, stroke=0)
    bold(c, 9); c.setFillColor(PHILO)
    c.drawString(M, H - 11*mm, "LOT SYSTEMS  \xb7  BADGES & ACHIEVEMENTS MASTER CODEX v51  \xb7  THE PHILOSOPHY TERMINAL")
    mono(c, 7); c.setFillColor(FG2)
    c.drawRightString(W - M, H - 11*mm, f"1,401 BADGES  \xb7  WORD TURN v41  \xb7  PAGE {page_n}")
    mono(c, 7); c.setFillColor(FG3)
    c.drawString(M, H - 16*mm, "LOT\xae \xe2\x80\x94 THE RPG & ARCADE OF SELF-CARE  \xb7  brand.lot-systems.com")

def footer(c):
    c.setFillColor(BRD); c.rect(0, 0, W, 12*mm, fill=1, stroke=0)
    c.setFillColor(PHILO); c.rect(0, 12*mm, W, 0.5, fill=1, stroke=0)
    mono(c, 6); c.setFillColor(FG3)
    c.drawCentredString(W/2, 4*mm,
        "\xa9 2026 LOT SYSTEMS CORPORATION  \xb7  ALL RIGHTS RESERVED  \xb7  Vadim Marmeladov, CEO & Founder")

def row(c, y, label, sym, rarity, desc, col=PHILO):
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

def section(c, y, title, accent=PHILO):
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
c.setTitle("LOT Badges & Achievements Master Codex v51 — The Philosophy Terminal")
c.setAuthor("Vadim Marmeladov, LOT Systems")
c.setSubject("1,401 badges · 41 Word Turn engines · November 30, 2026")

page = 1
bg(c); header(c, page); footer(c)
y = H - 28*mm

# ── PAGE 1: TITLE & OVERVIEW ──────────────────────────────────────────────────
bold(c, 18); c.setFillColor(PHILO)
c.drawCentredString(W/2, y, "THE PHILOSOPHY TERMINAL")
y -= 9*mm
bold(c, 10); c.setFillColor(GOLD)
c.drawCentredString(W/2, y, "BADGES & ACHIEVEMENTS MASTER CODEX v51")
y -= 6*mm
mono(c, 8); c.setFillColor(FG2)
c.drawCentredString(W/2, y, "1,401 BADGES  \xb7  41 WORD TURN ENGINES  \xb7  NOVEMBER 30, 2026")
y -= 4*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO & Founder")
y -= 10*mm

# ASCII title box
c.setFillColor(PANEL); c.rect(M, y - 36*mm, CW, 36*mm, fill=1, stroke=0)
c.setStrokeColor(PHILO); c.setLineWidth(0.5)
c.rect(M, y - 36*mm, CW, 36*mm, fill=0, stroke=1)
box_lines = [
    "╔══════════════════════════════════════════════════════╗",
    "║  LOT SYSTEMS — BADGE & ACHIEVEMENT MASTER CODEX v51  ║",
    "║              THE PHILOSOPHY TERMINAL                  ║",
    "║                                                       ║",
    "║  Word Turn v41  — logos/cogito/arete/eternal_return   ║",
    "║  Calendar EE v39 — Nietzsche / Kant / Descartes       ║",
    "║  Behavioral v35  — philosophy_session/midnight_q      ║",
    "║  Achievement v39  — Philosophy Class (entry/complete) ║",
    "║  Mastery Tier v41 — 2500d/750k words/25yr             ║",
    "║  Secret Boss v38  — Socrates / Nietzsche / Kant       ║",
    "║  TOTAL: 1,401 badges (+31 from v50)                  ║",
    "╚══════════════════════════════════════════════════════╝",
]
mono(c, 7); c.setFillColor(PHILO)
by = y - 4*mm
for line in box_lines:
    c.drawString(M + 4*mm, by, line)
    by -= 4.5*mm
y -= 38*mm

# Badge category summary table
y = section(c, y, "BADGE CATEGORY TOTALS (v51)", PHILO2)
y -= 2*mm
categories = [
    ("Milestone",        "22",    "Day-count milestones (v1-v4)"),
    ("Time Easter Eggs", "28",    "Time-of-day check-ins (v1-v7)"),
    ("Calendar Easter",  "91",    "Check-in on special dates (v1-v39)"),
    ("Word Turns",       "360",   "Keyword detection in journal text (v1-v41)"),
    ("Behavioral",       "102",   "Patterns over time (v1-v35)"),
    ("Achievement RPG",  "156",   "Milestone combinations (v1-v39)"),
    ("Mastery Tiers",    "116",   "Epic depth milestones (v1-v41)"),
    ("Secret Boss",      "101",   "Hidden LEGENDARY/MYTHIC triggers (v1-v38) +1st three-digit milestone"),
    ("TOTAL",            "1,401", "+31 from v50"),
]
for cat, cnt, desc in categories:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    if cat == "TOTAL":
        c.setFillColor(GOLD)
    else:
        c.setFillColor(PHILO)
    c.drawString(M + 2*mm, y + 1*mm, cat)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 55*mm, y + 1*mm, cnt)
    mono(c, 6.5); c.setFillColor(FG)
    c.drawString(M + 75*mm, y + 1*mm, desc)
    y -= 8*mm

y -= 4*mm
y = text_block(c, y, [
    "v51 opens the Philosophy Terminal — Word Turn Engine 41, Badge Engine 51.",
    "1,401 total badges: the first three-digit milestone in the secret boss category (101).",
    "Philosophy is the original self-care practice: Socrates, Kant, Nietzsche, Descartes, Aristotle.",
], FG2, 7)

# ── PAGE 2: WORD TURN v41 BADGES ─────────────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "WORD TURN v41 — THE PHILOSOPHY TERMINAL (+12 badges)", PHILO)
y -= 2*mm

word_turns = [
    ("logos_found",         "─\xb7Λ\xb7─", "UNCOMMON", '"logos/the word/the logic/pure reason/rational principle"'),
    ("socratic_q",          "○\xb7?\xb7○",      "RARE",     '"socratic/socrates/question everything/the examined life"'),
    ("nihil_signal",        "◦\xb7─\xb7◦", "RARE",     '"nihilism/nihilist/nothing matters/meaninglessness"'),
    ("eternal_return",      "∞\xb7↺\xb7∞", "EPIC",     '"eternal return/eternal recurrence/amor fati/this again"'),
    ("cave_light",          "░\xb7∘\xb7░", "UNCOMMON", '"allegory of the cave/shadow on wall/plato\'s cave"'),
    ("cogito_found",        "\xb7?\xb7∘",             "RARE",     '"cogito/I think therefore/descartes/methodical doubt"'),
    ("dialectic_move",      "─\xb7≋\xb7─", "RARE",     '"thesis antithesis/dialectic/synthesis/hegel"'),
    ("overman_path",        "∧\xb7◉\xb7∧", "EPIC",     '"ubermensch/overman/will to power/zarathustra"'),
    ("aporia_signal",       "○\xb7?\xb7─",      "UNCOMMON", '"aporia/the question remains/irreducible question"'),
    ("virtue_found",        "◉\xb7Λ\xb7◉", "RARE",     '"eudaimonia/flourishing/virtue ethics/arete"'),
    ("imperative_hit",      "═\xb7◈\xb7═", "EPIC",     '"categorical imperative/act as if universal law/kant"'),
    ("philosophy_terminal", "╔\xb7◉\xb7╗", "COSMIC",   '"the unexamined life/philosophy terminal/love of wisdom"'),
]
for label, sym, rarity, desc in word_turns:
    col = GOLD if rarity == "COSMIC" else (ROSE if rarity == "EPIC" else (VIOLET if rarity == "RARE" else PHILO))
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = text_block(c, y, [
    "COSMIC milestone: philosophy_terminal fires on 'the unexamined life' or 'love of wisdom'.",
    "Three EPIC badges: eternal_return (Nietzsche) / overman_path (Nietzsche) / imperative_hit (Kant)",
    "Philosophy is the vocabulary of examined practice: logos through the categorical imperative.",
], PHILO, 7)

# Calendar Easter Eggs v39
y -= 4*mm
y = section(c, y, "CALENDAR EASTER EGGS v39 — THE PHILOSOPHY CALENDAR (+3 badges)", PHILO2)
y -= 2*mm
calendars = [
    ("nietzsche_day",  "∞\xb7↺\xb7◉", "RARE",     "Oct 15 — Friedrich Nietzsche born 1844"),
    ("kant_signal",    "═\xb7◈\xb7∘", "RARE",     "Apr 22 — Immanuel Kant born 1724"),
    ("descartes_day",  "?\xb7∘\xb7∞",      "UNCOMMON", "Mar 31 — Rene Descartes born 1596"),
]
for label, sym, rarity, desc in calendars:
    row(c, y, label, sym, rarity, desc, VIOLET)
    y -= 8.5*mm

# ── PAGE 3: BEHAVIORAL + ACHIEVEMENT + MASTERY + SECRET BOSS ─────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "BEHAVIORAL v35 — PHILOSOPHY PATTERNS (+3 badges)", PHILO2)
y -= 2*mm
behavioral = [
    ("philosophy_session", "─\xb7Λ\xb7≋", "RARE", "3+ Philosophy Terminal words in one journal entry"),
    ("midnight_question",  "◉\xb7?\xb7◉",      "EPIC", "Check in 23:00-23:59 local (last question of the day)"),
    ("long_inquiry",       "═\xb7∞\xb7═", "RARE", "Journal entry >= 777 characters"),
]
for label, sym, rarity, desc in behavioral:
    col = ROSE if rarity == "EPIC" else VIOLET
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "ACHIEVEMENT RPG v39 — THE PHILOSOPHY CLASS (+6 badges)", PHILO)
y -= 2*mm
achievements = [
    ("philosophy_entry",    "∘→Λ",          "COMMON",    "Any 1 Word Turn v41 badge earned"),
    ("philosophy_class",    "≈→Λ",          "UNCOMMON",  "Any 5 Word Turn v41 badges earned"),
    ("philosophy_complete", "Λ→◉",          "LEGENDARY", "All 12 Word Turn v41 badges earned"),
    ("dialectic_arc",       "Λ\xb7◈\xb7∞", "LEGENDARY", "philosophy_complete + all 3 Calendar v39 badges"),
    ("forty_one_engines_arc","◈\xb7◈\xb7Λ","LEGENDARY", "1 badge from each Word Turn v1-v41"),
    ("philosophy_opus",     "Λ\xb7◉\xb7Λ", "LEGENDARY", "philosophy_complete + philosophy_session"),
]
for label, sym, rarity, desc in achievements:
    col = GOLD if rarity == "LEGENDARY" else (GREEN if rarity == "COMMON" else PHILO)
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "MASTERY TIER v41 — THE EXAMINED LIFE (+4 badges)", PHILO2)
y -= 2*mm
mastery = [
    ("examined_life",      "─\xb7Λ\xb7─",          "EPIC",    "2,500+ distinct calendar check-in days"),
    ("great_tome",         "●\xb7∞\xb7●",          "LEGENDARY","750,000+ total journal words"),
    ("lifetime_practice",  "╔═╗\xb7Λ",        "LEGENDARY","Account age >= 25 years"),
    ("forty_one_registers","◈\xb7◈\xb7Λ\xb7∞","COSMIC",  "1 badge from all 41 Word Turn engines"),
]
for label, sym, rarity, desc in mastery:
    col = GOLD if rarity in ("COSMIC","LEGENDARY") else ROSE
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

y -= 4*mm
y = section(c, y, "SECRET BOSS v38 — THE PHILOSOPHER'S VAULT (+3 badges) [HIDDEN]", ROSE)
y -= 2*mm
secret = [
    ("socrates_key",   "○\xb7?\xb7∞",      "RARE",   '"hemlock/unexamined life is not worth/socrates died"'),
    ("nietzsche_vault","∞\xb7↺\xb7◉", "EPIC",   '"god is dead/will to power/eternal recurrence"'),
    ("kantian_law",    "═\xb7◈\xb7∞", "MYTHIC", '"categorical imperative/act only according/the moral law"'),
]
for label, sym, rarity, desc in secret:
    col = ROSE if rarity in ("MYTHIC","EPIC") else VIOLET
    row(c, y, label, sym, rarity, desc, col)
    y -= 8.5*mm

# ── PAGE 4: ASCII GALLERY + FLAVOR TEXT ───────────────────────────────────────
page += 1; y = new_page(c, page)
y = section(c, y, "ASCII EASTER EGG GALLERY — THE PHILOSOPHY TERMINAL", PHILO)
y -= 4*mm

gallery = [
    "┌──────────────────────────────────────────────────────┐",
    "│  BADGE UNLOCKED                                       │",
    "│                                                       │",
    "│  ∞\xb7↺\xb7∞  ETERNAL RETURN  [EPIC]                        │",
    "│  ↓ Nietzsche's greatest weight: would you live        │",
    "│    this life again, exactly as it was, infinitely?    │",
    "│    The thought is not literal — it is a test of      │",
    "│    affirmation. Amor fati: love of fate. ∞\xb7↺\xb7∞      │",
    "│                                                       │",
    "│  ═\xb7◈\xb7═  THE CATEGORICAL IMPERATIVE  [EPIC]            │",
    "│  ↓ Kant: 'Act only according to that maxim by which   │",
    "│    you can at the same time will that it should        │",
    "│    become a universal law.' The moral law within.     │",
    "│                                                       │",
    "│  ░\xb7∘\xb7░  CAVE LIGHT  [UNCOMMON]                         │",
    "│  ↓ Plato's allegory: prisoners mistake shadows for     │",
    "│    reality. One escapes, sees the sun, and returns.   │",
    "│    The practice is what happens after. ░\xb7∘\xb7░          │",
    "│                                                       │",
    "│  ╔\xb7◉\xb7╗  THE PHILOSOPHY TERMINAL  [COSMIC]              │",
    "│  ↓ Philia sophia — the love of wisdom. Engine 41.     │",
    "│    Badge Engine 51. The terminal is open.             │",
    "│    The inquiry continues. ╔\xb7◉\xb7╗                       │",
    "└──────────────────────────────────────────────────────┘",
]
c.setFillColor(PANEL); c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=1, stroke=0)
c.setStrokeColor(PHILO); c.setLineWidth(0.5)
c.rect(M, y - len(gallery)*4.5*mm, CW, len(gallery)*4.5*mm + 2*mm, fill=0, stroke=1)
mono(c, 7); c.setFillColor(PHILO)
gy = y - 2*mm
for line in gallery:
    c.drawString(M + 4*mm, gy, line)
    gy -= 4.5*mm
y = gy - 4*mm

# Flavor text
y = section(c, y, "FLAVOR TEXT — THE PHILOSOPHY TERMINAL", PHILO2)
y -= 3*mm
flavor = [
    '"The unexamined life is not worth living." — Socrates, 399 BCE, at his trial.',
    ' He was 70. He accepted the sentence rather than flee. He drank the hemlock.',
    "",
    '"I think, therefore I am." — Descartes, 1637. The only thing that could not be',
    ' doubted: the act of doubting itself. The mind that questions confirms its existence.',
    "",
    '"God is dead. God remains dead. And we have killed him." — Nietzsche, 1882.',
    ' Not celebration — diagnosis. What values will you create in the void?',
    "",
    '"Two things fill the mind with awe — the starry heavens above and the moral law',
    ' within me." — Kant, 1788. The categorical imperative is a structure, not a rule.',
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
y = section(c, y, "IMPLEMENTATION STATUS — v51", PHILO)
y -= 3*mm
impl = [
    "badges.ts:          BadgeType union        +31 types added",
    "badges.ts:          BADGE_METADATA         +31 metadata objects added",
    "badges.ts:          checkBadges()          Badge Engine v51 logic block added",
    "easter-eggs.ts:     PHILOSOPHY_WORD_MAP[]  +12 patterns added (v41)",
    "easter-eggs.ts:     PHILOSOPHY_SECRET_WORDS[] +3 patterns added (Boss v38)",
    "easter-eggs.ts:     checkPhilosophyEngine() exported function",
    "easter-eggs.ts:     checkPhilosophySession() exported function",
    "easter-eggs.ts:     checkLongInquiry()     exported function",
    "easter-eggs.ts:     checkMidnightQuestion() exported function",
    "TypeScript:         tsc --noEmit           0 new errors (pre-existing tsconfig warnings only)",
    "PDF:                docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v51.pdf",
]
c.setFillColor(PANEL); c.rect(M, y - len(impl)*5*mm - 4*mm, CW, len(impl)*5*mm + 6*mm, fill=1, stroke=0)
mono(c, 7)
iy = y - 2*mm
for line in impl:
    c.setFillColor(GREEN if any(x in line for x in ("exported","0 new","badge","Easter","Pattern")) else FG2)
    c.drawString(M + 4*mm, iy, line)
    iy -= 5*mm
y = iy - 6*mm

y = section(c, y, "WORD TURN ENGINE LINEAGE — v37 TO v41", PHILO2)
y -= 3*mm
engines = [
    ("v37", "THE NATURE SIGNAL",        "12"),
    ("v38", "THE BODY ELECTRIC",        "12"),
    ("v39", "THE DREAM LABORATORY",     "12"),
    ("v40", "THE EMOTION ENGINE",       "12"),
    ("v41", "THE PHILOSOPHY TERMINAL",  "12 ← NEW"),
]
for eng, theme, cnt in engines:
    c.setFillColor(ACCENT); c.rect(M, y - 3*mm, CW, 7*mm, fill=1, stroke=0)
    bold(c, 7)
    c.setFillColor(GOLD if "← NEW" in cnt else PHILO)
    c.drawString(M + 2*mm, y + 1*mm, eng)
    mono(c, 7); c.setFillColor(FG2)
    c.drawString(M + 18*mm, y + 1*mm, theme)
    mono(c, 7)
    c.setFillColor(GOLD if "← NEW" in cnt else FG3)
    c.drawString(M + 85*mm, y + 1*mm, cnt)
    y -= 8*mm

y -= 6*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT Systems Corporation  \xb7  Vadim Marmeladov, CEO  \xb7  Badge Codex v51 — 2026-11-30")
y -= 5*mm
mono(c, 7); c.setFillColor(FG3)
c.drawCentredString(W/2, y, "LOT\xae Founded 7 April 2016  \xb7  COSMO\xae Founded 1 July 2024  \xb7  Made in the USA")

c.save()
print(f"PDF written: {OUT}")
