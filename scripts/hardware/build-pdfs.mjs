// Render docs/hardware/*.md to docs/hardware/pdf/*.pdf (pandoc → HTML → Chromium PDF)
import { execFileSync } from 'node:child_process'
import { readdirSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join, basename } from 'node:path'
import { createRequire } from 'node:module'
const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const dir = join(process.cwd(), 'docs/hardware')
const out = join(dir, 'pdf')
mkdirSync(out, { recursive: true })
const css = `body{font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;color:#111;max-width:none;margin:0}
h1{font-size:20pt;border-bottom:1px solid #111;padding-bottom:4px}h2{font-size:13pt;margin-top:18px}
table{border-collapse:collapse;width:100%;font-size:9pt;margin:8px 0}th,td{border:1px solid #bbb;padding:3px 5px;vertical-align:top}
th{background:#eee}pre,code{font-family:Menlo,Consolas,monospace;font-size:8.5pt}pre{background:#f5f5f5;padding:8px;white-space:pre}
blockquote{border-left:3px solid #999;margin:8px 0;padding:2px 10px;color:#444}a{color:#111}`
const files = readdirSync(dir).filter(f => /^\d\d-.*\.md$/.test(f)).sort()
const browser = await chromium.launch()
const page = await browser.newPage()
for (const f of files) {
  const html = execFileSync('pandoc', [join(dir, f), '-f', 'gfm', '-t', 'html', '--standalone',
    '--metadata', `title=${basename(f, '.md')}`, '--metadata', 'pagetitle= '], { encoding: 'utf8' })
    .replace('</head>', `<style>${css}</style></head>`).replace(/<header[\s\S]*?<\/header>/, '')
  const tmp = join(out, `.${f}.html`)
  writeFileSync(tmp, html)
  await page.goto('file://' + tmp)
  await page.pdf({ path: join(out, basename(f, '.md') + '.pdf'), format: 'A4',
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' }, printBackground: true,
    displayHeaderFooter: true, headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;font-family:Arial">LOT Systems · LOT Pager · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' })
  rmSync(tmp)
  console.log('pdf', f)
}
await browser.close()
