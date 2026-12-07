#!/usr/bin/env python3
"""Render the SQUARE-01 manuals and spec book to PDF.

Needs: python `markdown` package, Node + Playwright (Chromium).
Usage: python3 tools/build_pdfs.py   (run from hardware/lot-pager/)
"""
import json, os, pathlib, subprocess, sys, tempfile
import markdown

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "pdf"
DOCS = sorted((ROOT / "docs").glob("0*.md"))

BOOKS = [
    ("LOT-SQ01-M01-User-Manual.pdf", "M-01 · User Manual", [ROOT / "manuals/USER-MANUAL.md"]),
    ("LOT-SQ01-M02-Firmware-Manual.pdf", "M-02 · Firmware & Host Software", [ROOT / "docs/05-FIRMWARE.md"]),
    ("LOT-SQ01-M03-Assembly-Test-Manual.pdf", "M-03 · Assembly & Test", [ROOT / "manuals/ASSEMBLY-TEST-MANUAL.md", ROOT / "docs/08-MANUFACTURING-100.md"]),
    ("LOT-SQ01-M04-LOT-API-Connector.pdf", "M-04 · LOT API Connector", [ROOT / "docs/06-LOT-API-CONNECTOR.md"]),
    ("LOT-SQ01-Specification-Book.pdf", "Specification Book (HW-01 … HW-09)", DOCS),
]

CSS = """
@page { size: A4; margin: 18mm 16mm 20mm 16mm; }
body { font: 10pt/1.45 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #111; }
h1 { font-size: 20pt; letter-spacing: .02em; border-bottom: 2px solid #111; padding-bottom: 4pt; margin-top: 0; }
h2 { font-size: 13pt; margin-top: 18pt; text-transform: uppercase; letter-spacing: .06em; }
h3 { font-size: 11pt; margin-top: 12pt; }
table { border-collapse: collapse; width: 100%; margin: 8pt 0; font-size: 8.6pt; page-break-inside: auto; }
th, td { border: 0.6pt solid #999; padding: 3pt 5pt; vertical-align: top; text-align: left; }
th { background: #eee; }
tr { page-break-inside: avoid; }
code { font: 8.6pt "DejaVu Sans Mono", Menlo, monospace; background: #f3f3f3; padding: 0 2pt; }
pre { background: #f6f6f6; border: 0.6pt solid #ccc; padding: 6pt; font-size: 7.8pt; line-height: 1.25; overflow: hidden; white-space: pre; page-break-inside: avoid; }
pre code { background: none; padding: 0; font-size: inherit; }
blockquote { border-left: 3pt solid #111; margin: 8pt 0; padding: 2pt 8pt; background: #fafafa; }
a { color: #111; }
.cover { height: 250mm; display: flex; flex-direction: column; justify-content: center; page-break-after: always; }
.cover .sq { width: 40mm; height: 40mm; border-radius: 4mm; background: linear-gradient(135deg,#fafafa,#bdbdbd 45%,#f2f2f2 55%,#9e9e9e); border: .6pt solid #888; margin-bottom: 14mm; }
.cover h1 { border: none; font-size: 30pt; margin: 0; }
.cover p { margin: 2pt 0; font-size: 11pt; }
.doc { page-break-before: always; }
"""

def render(title, files):
    parts = []
    for i, f in enumerate(files):
        html = markdown.markdown(f.read_text(encoding="utf-8"), extensions=["tables", "fenced_code", "sane_lists"])
        parts.append(f'<section class="{"doc" if i else ""}">{html}</section>')
    cover = (f'<div class="cover"><div class="sq"></div><h1>LOT Pager · SQUARE-01</h1>'
             f'<p><b>{title}</b></p><p>Model SQ01 · Rev 0.1 · 2026-12-07 · Pre-production</p>'
             f'<p>LOT SYSTEMS CORPORATION · brand.lot-systems.com</p></div>')
    return f'<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head><body>{cover}{"".join(parts)}</body></html>'

def main():
    OUT.mkdir(exist_ok=True)
    jobs = []
    tmp = pathlib.Path(tempfile.mkdtemp(prefix="sq01-pdf-"))
    for name, title, files in BOOKS:
        h = tmp / (name + ".html")
        h.write_text(render(title, files), encoding="utf-8")
        jobs.append({"html": str(h), "pdf": str(OUT / name), "title": title})
    js = """
const { chromium } = require('playwright');
(async () => {
  const jobs = JSON.parse(process.argv[1]);
  const b = await chromium.launch();
  const p = await b.newPage();
  for (const j of jobs) {
    await p.goto('file://' + j.html);
    await p.pdf({ path: j.pdf, format: 'A4', printBackground: true, displayHeaderFooter: true,
      headerTemplate: '<span></span>',
      footerTemplate: `<div style="font:7pt Arial;width:100%;padding:0 16mm;display:flex;justify-content:space-between;color:#666"><span>LOT Pager SQ01 · ${j.title}</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
      margin: { top: '16mm', bottom: '18mm', left: '0', right: '0' } });
    console.log('wrote', j.pdf);
  }
  await b.close();
})();
"""
    subprocess.run(["node", "-e", js, json.dumps(jobs)], check=True, cwd=tmp)

if __name__ == "__main__":
    sys.exit(main())
