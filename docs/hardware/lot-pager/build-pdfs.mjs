#!/usr/bin/env node
// Build pdf/*.pdf from the numbered .md docs: pandoc (md→html) + Playwright Chromium (html→pdf).
import { execFileSync } from 'node:child_process'
import { readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')

const dir = dirname(fileURLToPath(import.meta.url))
const out = join(dir, 'pdf')
mkdirSync(out, { recursive: true })
const css = `body{font:10.5pt/1.5 -apple-system,"Helvetica Neue",Arial,sans-serif;color:#111;max-width:none;margin:0}
h1{font-size:20pt;border-bottom:2px solid #111;padding-bottom:6px}h2{font-size:14pt;margin-top:22px}h3{font-size:11.5pt}
table{border-collapse:collapse;width:100%;font-size:9pt;margin:8px 0}th,td{border:1px solid #bbb;padding:4px 6px;vertical-align:top;text-align:left}
th{background:#f1f1f1}code{font:8.5pt Menlo,Consolas,monospace;background:#f4f4f4;padding:0 2px}pre{background:#f6f6f6;padding:8px;font-size:8pt;overflow:hidden;white-space:pre-wrap}
a{color:#0067D9;word-break:break-all}blockquote{border-left:3px solid #43aff3;margin:0;padding-left:10px;color:#333}`
const docs = readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort()
const browser = await chromium.launch()
const page = await browser.newPage()
for (const f of docs) {
  const body = execFileSync('pandoc', [join(dir, f), '-f', 'gfm', '-t', 'html5'], { encoding: 'utf8' })
  const tmp = join(out, '.tmp.html')
  writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><title>${f}</title><style>${css}</style>${body}`)
  await page.goto('file://' + tmp)
  const pdf = join(out, f.replace(/\.md$/, '.pdf'))
  await page.pdf({ path: pdf, format: 'A4', margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: `<div style="font-size:7pt;width:100%;text-align:center;color:#888">LOT Pager · SQUARE-01 · ${f.replace(/\.md$/, '')} · <span class="pageNumber"></span>/<span class="totalPages"></span></div>` })
  console.log('✓', pdf)
}
rmSync(join(out, '.tmp.html'), { force: true })
await browser.close()
