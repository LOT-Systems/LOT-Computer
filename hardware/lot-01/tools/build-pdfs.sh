#!/usr/bin/env bash
# Build docs/hardware/pdf/*.pdf from docs/hardware/*.md (pandoc → HTML → Chromium PDF).
# Requires: pandoc, node + playwright (Chromium). Run from anywhere.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../../.." && pwd)"
SRC="$ROOT/docs/hardware"; OUT="$SRC/pdf"; TOOLS="$ROOT/hardware/lot-01/tools"
TMP="$(mktemp -d)"; trap 'rm -rf "$TMP"' EXIT
mkdir -p "$OUT"
render() { # $1 = output name, rest = md files
  local name="$1"; shift
  pandoc "$@" --resource-path="$SRC" -f gfm -t html5 -s --metadata title="LOT-01 · ${name}" --css "$TOOLS/pdf.css" --embed-resources \
    -V pagetitle="LOT-01 · ${name}" -o "$TMP/$name.html" 2>/dev/null \
  || pandoc "$@" --resource-path="$SRC" -f gfm -t html5 -s --metadata title="LOT-01 · ${name}" -c "$TOOLS/pdf.css" --self-contained -o "$TMP/$name.html"
  # pandoc's title block duplicates our H1 — hide it
  sed -i 's#<header id="title-block-header">#<header id="title-block-header" style="display:none">#' "$TMP/$name.html"
  node "$TOOLS/md2pdf.cjs" "$TMP/$name.html" "$OUT/$name.pdf"
  echo "  ✓ pdf/$name.pdf"
}
# Four at a time. Each job is waited for by its id, so one failed PDF fails the script.
pids=()
for f in "$SRC"/[0-9][0-9]-*.md; do
  render "$(basename "${f%.md}")" "$f" & pids+=($!)
  if [ ${#pids[@]} -ge 4 ]; then wait "${pids[0]}"; pids=("${pids[@]:1}"); fi
done
render "LOT-01-COMPLETE-MANUAL" "$SRC"/[0-9][0-9]-*.md & pids+=($!)
for p in "${pids[@]}"; do wait "$p"; done
