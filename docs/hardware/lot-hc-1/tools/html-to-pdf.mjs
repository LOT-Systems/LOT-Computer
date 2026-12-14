// Convert every .html in <in> to an A4 PDF in <out> using the preinstalled Chromium.
import { createRequire } from 'node:module'
const { chromium } = createRequire(import.meta.url)('playwright')
import fs from 'node:fs'
import path from 'node:path'

const [inDir, outDir] = process.argv.slice(2)
const browser = await chromium.launch()
const page = await browser.newPage()
for (const f of fs.readdirSync(inDir).filter((f) => f.endsWith('.html')).sort()) {
  await page.goto('file://' + path.resolve(inDir, f), { waitUntil: 'load' })
  await page.pdf({
    path: path.join(outDir, f.replace(/\.html$/, '.pdf')),
    format: 'A4',
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<div style="font:8px monospace;width:100%;text-align:right;padding-right:14mm;color:#777">LOT HC-1 · LOT Systems · Internal / Build</div>',
    footerTemplate: '<div style="font:8px monospace;width:100%;text-align:center;color:#777"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
  })
}
await browser.close()
