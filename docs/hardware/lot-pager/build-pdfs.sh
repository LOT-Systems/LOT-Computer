#!/usr/bin/env bash
# Build PDF manuals from the HW-xx markdown docs. Requires pandoc + Node with playwright (chromium).
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p pdf .build
CSS='body{font-family:"IBM Plex Mono","DejaVu Sans Mono",monospace;font-size:10.5px;line-height:1.45;color:#111;max-width:none;margin:0}
h1{font-size:20px;border-bottom:2px solid #111;padding-bottom:6px;letter-spacing:.02em}h2{font-size:14px;margin-top:22px;border-bottom:1px solid #bbb}h3{font-size:12px}
table{border-collapse:collapse;width:100%;margin:8px 0;font-size:9.5px}th,td{border:1px solid #999;padding:3px 5px;vertical-align:top;text-align:left}th{background:#eee}
pre{background:#f4f4f4;border:1px solid #ddd;padding:8px;font-size:8.5px;line-height:1.25;white-space:pre;overflow:hidden}code{font-size:.95em}
blockquote{border-left:3px solid #111;margin:8px 0;padding:2px 10px;background:#f7f7f7}a{color:#111}
header#title-block-header{border:1px solid #111;padding:10px 14px;margin-bottom:16px}header .title{font-size:18px;margin:0;border:0}header .subtitle{margin:4px 0 0;color:#555}'
echo "$CSS" > .build/style.css
for f in [0-9][0-9]-*.md; do
  n=${f%%-*}; base=${f%.md}; out="pdf/HW-${n}-${base#*-}.pdf"
  pandoc "$f" -s --metadata pagetitle="$base" -c style.css -o ".build/${base}.html"
  node -e '
    const { chromium } = require("playwright");
    (async () => {
      const b = await chromium.launch(); const p = await b.newPage();
      await p.goto("file://" + process.argv[1]);
      await p.pdf({ path: process.argv[2], format: "A4", printBackground: true,
        margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" },
        displayHeaderFooter: true, headerTemplate: "<span></span>",
        footerTemplate: "<div style=\"font-size:7px;width:100%;text-align:center;font-family:monospace\">LOT Pager P1 · " + process.argv[3] + " · <span class=pageNumber></span>/<span class=totalPages></span></div>" });
      await b.close();
    })();' "$PWD/.build/${base}.html" "$out" "HW-${n}"
  echo "built $out"
done
rm -rf .build
