#!/usr/bin/env bash
# Render hardware/docs/*.md → hardware/manuals/*.pdf (pandoc → HTML → Chromium/Playwright).
set -euo pipefail
HW="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
CSS="$TMP/lot.css"
cat > "$CSS" <<'CSS'
@page { size: A4; margin: 18mm 16mm; }
body { font-family: Arial, Helvetica, sans-serif; font-size: 10.5pt; color: #111; line-height: 1.45; }
h1 { font-size: 18pt; font-weight: normal; border-bottom: 1px solid #111; padding-bottom: 6px; }
h2 { font-size: 13pt; font-weight: normal; margin-top: 22px; }
h3 { font-size: 11pt; font-weight: normal; text-decoration: underline; }
table { border-collapse: collapse; width: 100%; font-size: 8.5pt; margin: 8px 0; }
th, td { border: 0.5px solid #999; padding: 3px 5px; text-align: left; vertical-align: top; }
th { background: #eee; font-weight: normal; }
pre { background: #f4f4f4; padding: 8px; font-size: 7.5pt; line-height: 1.25; white-space: pre; overflow: hidden; }
code { font-family: Menlo, Consolas, monospace; font-size: 8.5pt; }
a { color: #111; }
blockquote { border-left: 2px solid #111; margin-left: 0; padding-left: 10px; color: #444; }
.lotfoot { position: fixed; bottom: 0; font-size: 7pt; color: #777; }
CSS
for md in "$HW"/docs/*.md; do
  name="$(basename "$md" .md)"
  pandoc "$md" -f gfm -t html5 -s --metadata pagetitle="LOT-HW-01 $name" --css "$CSS" --embed-resources -o "$TMP/$name.html" 2>/dev/null \
    || pandoc "$md" -f gfm -t html5 -s --metadata pagetitle="LOT-HW-01 $name" -H <(printf '<style>%s</style>' "$(cat "$CSS")") -o "$TMP/$name.html"
done
NODE_PATH="$(npm root -g)" node - "$TMP" "$HW/manuals" <<'JS'
const { chromium } = require('playwright')
const fs = require('fs'), path = require('path')
const [src, dst] = process.argv.slice(2)
;(async () => {
  const browser = await chromium.launch()
  const page = await browser.newPage()
  for (const f of fs.readdirSync(src).filter((f) => f.endsWith('.html')).sort()) {
    await page.goto('file://' + path.join(src, f))
    const out = path.join(dst, f.replace(/\.html$/, '.pdf'))
    await page.pdf({ path: out, format: 'A4', printBackground: true,
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:7px;width:100%;padding:0 16mm;color:#777;font-family:Arial">LOT Systems · LOT-HW-01 · ' + f.replace('.html','') + '<span style="float:right"><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>',
      margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' } })
    console.log('PDF', path.relative(process.cwd(), out))
  }
  await browser.close()
})()
JS
rm -rf "$TMP"
