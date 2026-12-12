#!/usr/bin/env python3
"""
Build the LOT·PAGER PDF manuals from docs/hardware/LOT-PAGER-*.md  (requirement 7 + 11).

    python3 hardware/lot-pager/tools/build_manuals.py
    → docs/hardware/pdf/LOT-PAGER-0X-*.pdf   (one PDF per document)

Requires: reportlab. Uses DejaVu fonts when present (Unicode: · ≈ → ≤ box drawing).
Minimal Markdown subset: #/##/### headings, paragraphs, - / 1. lists, | tables |, ``` code ```.
"""
import glob
import os
import re
import sys

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (Paragraph, Preformatted, SimpleDocTemplate, Spacer, Table,
                                TableStyle)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
SRC = os.path.join(ROOT, "docs", "hardware")
OUT = os.path.join(SRC, "pdf")

FONT, BOLD, MONO = "Helvetica", "Helvetica-Bold", "Courier"
_dj = "/usr/share/fonts/truetype/dejavu/"
if os.path.exists(_dj + "DejaVuSans.ttf"):
    pdfmetrics.registerFont(TTFont("DJ", _dj + "DejaVuSans.ttf"))
    pdfmetrics.registerFont(TTFont("DJB", _dj + "DejaVuSans-Bold.ttf"))
    pdfmetrics.registerFont(TTFont("DJM", _dj + "DejaVuSansMono.ttf"))
    FONT, BOLD, MONO = "DJ", "DJB", "DJM"

INK = colors.HexColor("#111111")
MUTE = colors.HexColor("#777777")
RULE = colors.HexColor("#cccccc")

S = {
    "h1": ParagraphStyle("h1", fontName=BOLD, fontSize=16, leading=20, spaceAfter=8, textColor=INK),
    "h2": ParagraphStyle("h2", fontName=BOLD, fontSize=12, leading=16, spaceBefore=10, spaceAfter=4, textColor=INK),
    "h3": ParagraphStyle("h3", fontName=BOLD, fontSize=10, leading=14, spaceBefore=6, spaceAfter=2, textColor=INK),
    "p": ParagraphStyle("p", fontName=FONT, fontSize=8.5, leading=12, alignment=TA_LEFT, textColor=INK, spaceAfter=4),
    "li": ParagraphStyle("li", fontName=FONT, fontSize=8.5, leading=12, leftIndent=10, bulletIndent=2, textColor=INK),
    "td": ParagraphStyle("td", fontName=FONT, fontSize=6.8, leading=8.6, textColor=INK),
    "th": ParagraphStyle("th", fontName=BOLD, fontSize=6.8, leading=8.6, textColor=INK),
    "code": ParagraphStyle("code", fontName=MONO, fontSize=6.4, leading=7.8, textColor=INK,
                           backColor=colors.HexColor("#f3f3f3"), borderPadding=4, spaceBefore=4, spaceAfter=6),
}


def inline(t):
    t = t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"`([^`]+)`", rf'<font name="{MONO}">\1</font>', t)
    t = re.sub(r"(https?://[^\s|)]+)", r'<link href="\1" color="#0b5cad">\1</link>', t)
    return t


def table(rows, width):
    data = []
    for i, r in enumerate(rows):
        data.append([Paragraph(inline(c.strip()), S["th"] if i == 0 else S["td"]) for c in r])
    n = max(len(r) for r in rows)
    # column width ∝ sqrt(longest cell), so "#"/"Qty" stay narrow and prose columns breathe
    weight = [max(len(r[c].strip()) if c < len(r) else 0 for r in rows) ** 0.5 + 1.5 for c in range(n)]
    total = sum(weight)
    t = Table(data, colWidths=[width * w / total for w in weight], repeatRows=1)
    t.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, 0), 0.6, INK),
        ("LINEBELOW", (0, 1), (-1, -1), 0.25, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 2), ("RIGHTPADDING", (0, 0), (-1, -1), 2),
    ]))
    return t


def build(md_path):
    lines = open(md_path, encoding="utf-8").read().splitlines()
    width = A4[0] - 30 * mm
    flow, i = [], 0
    while i < len(lines):
        ln = lines[i]
        if ln.strip().startswith("<!--"):
            while i < len(lines) and "-->" not in lines[i]:
                i += 1
            i += 1
            continue
        if ln.startswith("```"):
            buf = []
            i += 1
            while i < len(lines) and not lines[i].startswith("```"):
                buf.append(lines[i]); i += 1
            flow.append(Preformatted("\n".join(buf), S["code"]))
            i += 1
            continue
        if ln.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                cells = lines[i].strip().strip("|").split("|")
                if not all(re.fullmatch(r"\s*:?-{2,}:?\s*", c) for c in cells):
                    rows.append(cells)
                i += 1
            flow.append(table(rows, width)); flow.append(Spacer(1, 4))
            continue
        m = re.match(r"^(#{1,3})\s+(.*)", ln)
        if m:
            flow.append(Paragraph(inline(m.group(2)), S["h%d" % len(m.group(1))]))
        elif re.match(r"^\s*([-*]|\d+\.)\s+", ln):
            bullet = "•" if re.match(r"^\s*[-*]", ln) else re.match(r"^\s*(\d+\.)", ln).group(1)
            text = re.sub(r"^\s*([-*]|\d+\.)\s+", "", ln)
            flow.append(Paragraph(inline(text), S["li"], bulletText=bullet))
        elif ln.strip() == "---":
            flow.append(Spacer(1, 6))
        elif ln.strip():
            flow.append(Paragraph(inline(ln), S["p"]))
        i += 1

    name = os.path.splitext(os.path.basename(md_path))[0]
    out = os.path.join(OUT, name + ".pdf")

    def footer(c, d):
        c.saveState()
        c.setFont(FONT, 6.5); c.setFillColor(MUTE)
        c.drawString(15 * mm, 10 * mm, f"LOT SYSTEMS · {name} · Made in the USA · brand.lot-systems.com")
        c.drawRightString(A4[0] - 15 * mm, 10 * mm, f"{d.page}")
        c.restoreState()

    doc = SimpleDocTemplate(out, pagesize=A4, leftMargin=15 * mm, rightMargin=15 * mm,
                            topMargin=15 * mm, bottomMargin=18 * mm, title=name,
                            author="LOT Systems", subject="LOT·PAGER hardware manual")
    doc.build(flow, onFirstPage=footer, onLaterPages=footer)
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    files = sorted(glob.glob(os.path.join(SRC, "LOT-PAGER-0*.md")))
    if not files:
        sys.exit("no LOT-PAGER-0*.md sources found")
    for f in files:
        print("built", os.path.relpath(build(f), ROOT))


if __name__ == "__main__":
    main()
