// Renders docs/hardware Markdown manuals to PDF: pandoc (md→html) + Playwright Chromium (html→pdf).
// Usage: node docs/hardware/build-pdf.cjs
const { execFileSync } = require('child_process')
const path = require('path'), fs = require('fs')
const { chromium } = require('playwright')
const dir = __dirname, out = path.join(dir, 'manuals', 'pdf')
const CSS = `body{font-family:Helvetica,Arial,sans-serif;font-size:11pt;line-height:1.5;color:#111;max-width:none;margin:0}
h1,h2,h3{font-weight:normal;letter-spacing:.02em} h1{border-bottom:1px solid #999;padding-bottom:4px}
header#title-block-header{margin-bottom:28px} .title{font-size:24pt;border:0} .subtitle{color:#666}
table{border-collapse:collapse;width:100%;font-size:9.5pt;margin:10px 0} th,td{border:1px solid #bbb;padding:4px 6px;text-align:left;vertical-align:top}
th{background:#eee} code,pre{font-family:Menlo,Consolas,monospace;font-size:8.5pt} pre{background:#f4f4f4;padding:8px;white-space:pre-wrap}`
const docs = [
  ['manuals/USER-MANUAL.md', 'LOT-Tile-User-Manual.pdf'],
  ['manuals/FIRMWARE-MANUAL.md', 'LOT-Tile-Firmware-Manual.pdf'],
  [['01-PLAN.md','02-BOM.md','03-MECHANICAL.md','04-ELECTRONICS.md','05-FIRMWARE.md','06-LOT-API-CONNECTOR.md','07-SOFTWARE-COMPANION.md','08-PCBWAY-ORDER.md','09-CHARGER.md'], 'LOT-Tile-Engineering-Pack.pdf'],
]
;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const browser = await chromium.launch()
  for (const [src, pdf] of docs) {
    const inputs = [].concat(src).map((s) => path.join(dir, s))
    const meta = Array.isArray(src) ? ['--metadata', 'title=LOT Tile Engineering Pack'] : []
    const html = execFileSync('pandoc', [...inputs, '-s', '--metadata', 'lang=en', ...meta, '-t', 'html5'], { encoding: 'utf8' })
      .replace('</head>', `<style>${CSS}</style></head>`)
    const page = await browser.newPage()
    await page.setContent(html, { waitUntil: 'load' })
    await page.pdf({ path: path.join(out, pdf), format: 'A5', margin: { top: '14mm', bottom: '16mm', left: '12mm', right: '12mm' },
      displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="font-size:7pt;width:100%;text-align:center;color:#888">LOT Tile · <span class="pageNumber"></span>/<span class="totalPages"></span></div>' })
    await page.close(); console.log('PDF', pdf)
  }
  await browser.close()
})()
