/**
 * LOT-FM-001 / OPEN TAB smoke. Serves dist/client, loads the public page in
 * headless Chromium at desktop + phone width, asserts: 23 manifest lines,
 * price line, no horizontal scroll, no console/page errors, no COGS leak.
 * Also asserts /basics is a known client route (direct load must not bounce).
 * Run after `npm run client:build`:  npm run basics:smoke
 */
const http = require('http')
const fs = require('fs')
const path = require('path')
const { chromium } = require('playwright')

const ROOT = path.resolve(__dirname, '../../dist/client')
const PUBLIC = path.resolve(__dirname, '../../public')
const SERVER = fs.readFileSync(path.resolve(__dirname, '../../src/server/index.ts'), 'utf8')
const fail = (m) => { console.error('basics-open-tab: FAIL ' + m); process.exitCode = 1 }

const routes = SERVER.match(/const KNOWN_CLIENT_ROUTES = \[([^\]]*)\]/)
if (!routes || !routes[1].includes("'/basics'")) fail('/basics missing from KNOWN_CLIENT_ROUTES')

const HTML = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/css/index.css"></head><body><div id="root"></div><script type="module" src="/js/open-tab.js"></script></body></html>'
const TYPES = { '.js': 'text/javascript', '.css': 'text/css' }

const srv = http.createServer((req, res) => {
  const u = req.url.split('?')[0]
  if (u === '/open-tab') { res.setHeader('content-type', 'text/html'); return res.end(HTML) }
  const root = u.startsWith('/fonts/') ? PUBLIC : ROOT
  const f = path.join(root, path.normalize(u))
  if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
    res.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream')
    return res.end(fs.readFileSync(f))
  }
  res.statusCode = 404; res.end()
})

srv.listen(0, async () => {
  const base = `http://localhost:${srv.address().port}`
  const browser = await chromium.launch()
  try {
    for (const [name, width] of [['desktop', 1280], ['phone', 390]]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      const errs = []
      page.on('pageerror', (e) => errs.push(e.message))
      page.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
      await page.goto(base + '/open-tab')
      await page.waitForSelector('text=RATION MANIFEST', { timeout: 5000 })
      const text = await page.innerText('body')
      const lines = new Set((text.match(/^0(0[1-9]|1\d|2[0-3])$/gm) || []).map((s) => s.trim()))
      const sw = await page.evaluate(() => document.documentElement.scrollWidth)
      if (!text.includes('RATION MANIFEST — 23 LINES')) fail(`${name}: manifest header`)
      if (lines.size !== 23) fail(`${name}: ${lines.size}/23 manifest rows`)
      if (!text.includes('USD 100.00 / MO')) fail(`${name}: price line`)
      if (!text.includes('NEXT ISSUE: -- | TIER: PUBLIC')) fail(`${name}: status line (§4.3)`)
      if (!text.includes('RETURN WHEN SPENT')) fail(`${name}: terms (§5.3)`)
      if (!text.includes('SOCK, COTTON, CREW') || !text.includes('CARD, MANIFEST, PRINTED')) fail(`${name}: REV A register`)
      if (/COGS|LANDED \d|UNIT COST/i.test(text)) fail(`${name}: COGS leak`)
      // House style: the bundled face really loads, no rounded corners, no rule thinner than 2px.
      const style = await page.evaluate(async () => {
        await document.fonts.ready
        const all = [...document.querySelectorAll('#root *')].map((e) => getComputedStyle(e))
        return {
          face: [...document.fonts].some((f) => f.family.includes('LOT Ration') && f.status === 'loaded'),
          fonts: all.filter((c) => !c.fontFamily.includes('LOT Ration')).length,
          thin: all.filter((c) => c.borderBottomWidth === '1px' || c.borderTopWidth === '1px').length,
          round: all.filter((c) => c.borderRadius !== '0px').length,
        }
      })
      if (!style.face || style.fonts || style.thin || style.round) fail(`${name}: house style ${JSON.stringify(style)}`)
      if (sw > width) fail(`${name}: horizontal scroll ${sw}>${width}`)
      if (errs.length) fail(`${name}: errors ${JSON.stringify(errs)}`)
      console.log(`${name.padEnd(8)} ${width}px  chars ${text.length}  rows ${lines.size}  scrollW ${sw}`)
      await page.close()
    }
  } catch (e) { fail(e.message) }
  await browser.close(); srv.close()
  if (!process.exitCode) console.log('basics-open-tab: ALL PASS')
})
