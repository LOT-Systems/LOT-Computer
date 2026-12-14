#!/usr/bin/env bash
# Render every HC-1 doc to PDF: pandoc (md -> standalone html) + Chromium (html -> pdf).
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p pdf .build
CSS=tools/print.css
for md in 0*.md; do
  name="${md%.md}"
  pandoc "$md" -s --metadata pagetitle="$name" --css "../$CSS" -o ".build/$name.html"
done
node tools/html-to-pdf.mjs .build pdf
rm -rf .build
ls -1 pdf
