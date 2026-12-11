#!/usr/bin/env node
/**
 * LOT SYSTEMS CORPORATION — build PDF manuals for LOT-P1 hardware docs.
 * Markdown → HTML (pandoc) → PDF (Playwright Chromium).
 * Usage: node scripts/hardware/build-manuals.mjs
 * Output: docs/hardware/pdf/<name>.pdf
 */
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const ROOT = process.cwd()
const SRC = path.join(ROOT, 'docs/hardware')
const OUT = path.join(SRC, 'pdf')
fs.mkdirSync(OUT, { recursive: true })

const CSS = `
  @page { size: A4; margin: 18mm 16mm; }
  body { font-family: Helvetica, Arial, sans-serif; font-size: 10.5pt; color: #111; line-height: 1.45; }
  h1 { font-size: 20pt; font-weight: 400; letter-spacing: .02em; border-bottom: 1px solid #111; padding-bottom: 6px; }
  h2 { font-size: 13pt; font-weight: 400; margin-top: 22px; text-transform: uppercase; letter-spacing: .08em; }
  h3 { font-size: 11pt; font-weight: 600; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0 14px; font-size: 9pt; }
  th, td { border: 1px solid #bbb; padding: 4px 6px; vertical-align: top; text-align: left; }
  th { background: #f1f1f1; font-weight: 600; }
  code, pre { font-family: Menlo, Consolas, monospace; font-size: 8.5pt; }
  pre { background: #f6f6f6; padding: 8px; white-space: pre-wrap; border: 1px solid #ddd; }
  blockquote { border-left: 3px solid #999; margin: 8px 0; padding: 2px 10px; color: #444; }
  a { color: #111; }
  .lot-foot { margin-top: 28px; font-size: 8pt; color: #666; border-top: 1px solid #ccc; padding-top: 6px; }
`

const files = fs.readdirSync(SRC).filter((f) => /^\d\d-.*\.md$/.test(f)).sort()
const browser = await chromium.launch()
const page = await browser.newPage()
for (const file of files) {
  const md = fs.readFileSync(path.join(SRC, file), 'utf8').replace(/<!--[\s\S]*?-->/, '')
  const body = execFileSync('pandoc', ['-f', 'gfm', '-t', 'html5'], { input: md }).toString()
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>${CSS}</style></head>
    <body>${body}<div class="lot-foot">LOT SYSTEMS CORPORATION · LOT® · COSMO® · brand.lot-systems.com · ${file}</div></body></html>`
  await page.setContent(html, { waitUntil: 'load' })
  const out = path.join(OUT, file.replace(/\.md$/, '.pdf'))
  await page.pdf({ path: out, format: 'A4', printBackground: true })
  console.log('PDF', path.relative(ROOT, out))
}
await browser.close()
