/**
 * Render docs/hardware/lot-pager/*.md → docs/hardware/lot-pager/pdf/*.pdf
 * Requires: pandoc (md → html) and playwright chromium (html → pdf).
 *   node scripts/build-hardware-pdfs.mjs
 */
import { execFileSync } from 'child_process'
import fs from 'fs'
import path from 'path'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright')

const DIR = path.resolve('docs/hardware/lot-pager')
const OUT = path.join(DIR, 'pdf')
fs.mkdirSync(OUT, { recursive: true })

const CSS = `
  @page { margin: 16mm 14mm 18mm 14mm; }
  html, body { max-width: none !important; margin: 0 !important; padding: 0 !important; }
  body { font-family: "Helvetica Neue", Helvetica, Arial, sans-serif; font-size: 9.6pt; color: #111; line-height: 1.45; }
  h1 { font-size: 18pt; letter-spacing: .04em; text-transform: uppercase; border-bottom: 2px solid #111; padding-bottom: 6px; }
  h2 { font-size: 12pt; letter-spacing: .06em; text-transform: uppercase; margin-top: 18px; border-bottom: 1px solid #bbb; padding-bottom: 3px; }
  h3 { font-size: 10.5pt; text-transform: uppercase; letter-spacing: .05em; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0; font-size: 8.4pt; page-break-inside: auto; }
  th, td { border: 1px solid #ccc; padding: 3px 5px; vertical-align: top; text-align: left; overflow-wrap: break-word; word-break: normal; }
  th { background: #f1f1f1; text-transform: uppercase; font-size: 7.6pt; letter-spacing: .05em; }
  tr { page-break-inside: avoid; }
  pre { background: #f6f6f6; border: 1px solid #ddd; padding: 8px; font-size: 7.6pt; line-height: 1.25; white-space: pre; overflow: hidden; page-break-inside: avoid; }
  td code { white-space: normal; overflow-wrap: break-word; font-size: 7.4pt; }
  code { font-family: "SF Mono", Menlo, Consolas, monospace; font-size: 8pt; }
  blockquote { border-left: 3px solid #999; margin: 8px 0; padding: 2px 10px; color: #444; }
  a { color: #111; }
`

const files = fs.readdirSync(DIR).filter((f) => /^\d\d-.*\.md$/.test(f)).sort()
const browser = await chromium.launch()
const page = await browser.newPage()
for (const f of files) {
  const html = execFileSync('pandoc', [path.join(DIR, f), '-f', 'gfm', '-t', 'html5', '--standalone',
    '--metadata', `title=${f.replace(/\.md$/, '')}`, '--metadata', 'pagetitle=LOT Pager'], { encoding: 'utf8' })
    .replace(/<header id="title-block-header">[\s\S]*?<\/header>/, '')
    .replace('</head>', `<style>${CSS}</style></head>`)
  await page.setContent(html, { waitUntil: 'load' })
  const pdf = path.join(OUT, f.replace(/\.md$/, '.pdf'))
  await page.pdf({
    path: pdf, format: 'A4', landscape: f.startsWith('02-'), printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<div style="font-size:7px;width:100%;padding:0 14mm;color:#777;letter-spacing:.1em">LOT SYSTEMS CORPORATION — LOT PAGER HW-01</div>',
    footerTemplate: `<div style="font-size:7px;width:100%;padding:0 14mm;color:#777;display:flex;justify-content:space-between"><span>${f.replace(/\.md$/, '')} · brand.lot-systems.com</span><span><span class="pageNumber"></span>/<span class="totalPages"></span></span></div>`,
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
  })
  console.log('✓', path.relative(process.cwd(), pdf))
}
await browser.close()
