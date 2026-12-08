#!/usr/bin/env python3
"""Generate LOT Badges & Achievements Master Codex v34 PDF — The Signal Forest"""

from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Preformatted, HRFlowable, PageBreak
)
from reportlab.lib.enums import TA_CENTER
import os

OUTPUT_PATH = "/home/user/LOT-Computer/docs/badges/LOT-BADGES-ACHIEVEMENTS-MASTER-CODEX-v34.pdf"
MD_PATH = "/home/user/LOT-Computer/docs/badges/LOT_BADGES_ACHIEVEMENTS_MASTER_CODEX_v34.md"

BLACK        = colors.HexColor("#000000")
WHITE        = colors.HexColor("#ffffff")
GRAY_DARK    = colors.HexColor("#1a1a1a")
GRAY_MID     = colors.HexColor("#333333")
GRAY_LIGHT   = colors.HexColor("#888888")
ACCENT       = colors.HexColor("#cccccc")
GOLD         = colors.HexColor("#bb8800")
FOREST_DARK  = colors.HexColor("#1a3a1a")   # deep forest green
FOREST_MID   = colors.HexColor("#2d5a2d")   # mid forest green
FOREST_LIGHT = colors.HexColor("#4a7c4a")   # lighter forest
EARTH        = colors.HexColor("#6b4c2a")   # earthy brown
MOSS         = colors.HexColor("#e8f0e8")   # moss tint background


def build_styles():
    title = ParagraphStyle('LotTitle', fontName='Courier-Bold', fontSize=16,
        leading=20, textColor=WHITE, backColor=BLACK, spaceAfter=6,
        alignment=TA_CENTER)
    subtitle = ParagraphStyle('LotSubtitle', fontName='Courier', fontSize=9,
        leading=12, textColor=GRAY_MID, spaceAfter=3, alignment=TA_CENTER)
    h1 = ParagraphStyle('LotH1', fontName='Courier-Bold', fontSize=12,
        leading=15, textColor=GOLD, spaceBefore=14, spaceAfter=5)
    h2 = ParagraphStyle('LotH2', fontName='Courier-Bold', fontSize=10,
        leading=13, textColor=FOREST_MID, spaceBefore=10, spaceAfter=3)
    h3 = ParagraphStyle('LotH3', fontName='Courier-Bold', fontSize=9,
        leading=12, textColor=EARTH, spaceBefore=7, spaceAfter=2)
    body = ParagraphStyle('LotBody', fontName='Courier', fontSize=8,
        leading=11, textColor=GRAY_DARK, spaceAfter=3)
    meta = ParagraphStyle('LotMeta', fontName='Courier', fontSize=7,
        leading=9, textColor=GRAY_LIGHT, spaceAfter=2, alignment=TA_CENTER)
    return {'title': title, 'subtitle': subtitle, 'h1': h1, 'h2': h2,
            'h3': h3, 'body': body, 'meta': meta}


def make_pre(text):
    return Preformatted(text, ParagraphStyle('Pre', fontName='Courier',
        fontSize=7, leading=9, textColor=GRAY_DARK,
        backColor=MOSS,
        spaceAfter=5, spaceBefore=5, leftIndent=6, rightIndent=6))


def parse_md(styles):
    with open(MD_PATH, 'r', encoding='utf-8') as f:
        lines = f.readlines()
    story = []
    in_code = False
    buf = []

    def flush():
        if buf:
            text = ''.join(buf).rstrip('\n')
            story.append(make_pre(text))
            buf.clear()

    for raw in lines:
        line = raw.rstrip('\n')
        if line.strip().startswith('<!--') or line.strip() == '-->':
            continue
        if line.strip().startswith('```'):
            if in_code:
                flush()
            in_code = not in_code
            continue
        if in_code:
            buf.append(raw)
            continue

        stripped = line.strip()
        if not stripped:
            story.append(Spacer(1, 4))
            continue
        if stripped == '---':
            story.append(HRFlowable(width='100%', thickness=0.5,
                                    color=FOREST_LIGHT, spaceAfter=4, spaceBefore=4))
            continue

        if stripped.startswith('# '):
            story.append(Paragraph(stripped[2:], styles['title']))
        elif stripped.startswith('## '):
            story.append(Paragraph(stripped[3:], styles['h1']))
        elif stripped.startswith('### '):
            story.append(Paragraph(stripped[4:], styles['h2']))
        elif stripped.startswith('#### '):
            story.append(Paragraph(stripped[5:], styles['h3']))
        elif stripped.startswith('> '):
            story.append(Paragraph(stripped[2:], styles['body']))
        elif stripped.startswith('**') and stripped.endswith('**'):
            story.append(Paragraph(stripped.strip('*'), styles['h3']))
        else:
            story.append(Paragraph(stripped, styles['body']))

    flush()
    return story


def build_pdf():
    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    doc = SimpleDocTemplate(
        OUTPUT_PATH,
        pagesize=letter,
        leftMargin=0.75 * inch,
        rightMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
    )
    styles = build_styles()
    story = parse_md(styles)

    story.insert(0, Paragraph(
        'LOT SYSTEMS CORPORATION — BADGE &amp; ACHIEVEMENT MASTER CODEX v34',
        styles['title']
    ))
    story.insert(1, Paragraph(
        'THE SIGNAL FOREST + THE ARCANE TERMINAL | 905 Total Badges | 2026-12-08',
        styles['subtitle']
    ))
    story.insert(2, Spacer(1, 10))

    story.append(Spacer(1, 20))
    story.append(HRFlowable(width='100%', thickness=1, color=FOREST_DARK))
    story.append(Spacer(1, 6))
    story.append(Paragraph(
        'LOT Systems Corporation — Vadim Marmeladov, CEO | '
        'LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024 | '
        'Made in the USA | brand.lot-systems.com',
        styles['meta']
    ))

    doc.build(story)
    size_kb = os.path.getsize(OUTPUT_PATH) // 1024
    print(f"PDF generated: {OUTPUT_PATH} ({size_kb}KB)")


if __name__ == '__main__':
    build_pdf()
