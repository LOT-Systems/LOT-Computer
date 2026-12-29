/**
 * Widget usage log test: clicks are counted, and each finished day is filed to
 * the Log as exactly one SITREP, even with two tabs open.
 *
 *   APP_HOST=http://localhost:4400 TOKEN=<sessions.token> \
 *     [TOKEN_ADMIN=<sessions.token>] node scripts/tests/widget-sitrep.cjs
 *
 * The admin must be listed in ADMIN_EMAILS. Exits 1 on any failed check.
 * Run against a local database only: it adds entries to the account's Log.
 */
const { chromium } = require('playwright')
const HOST = process.env.APP_HOST || 'http://localhost:4400'

;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ serviceWorkers: 'block' })
  await ctx.addCookies([{ name: 'auth_token', value: process.env.TOKEN || '', url: HOST }])
  let failed = 0
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`) }
  const get = async (path, token = process.env.TOKEN) =>
    (await fetch(HOST + path, { headers: { cookie: `auth_token=${token}` } })).json()

  // Unique per run, so an entry left by an earlier run cannot pass the test
  const widget = `Test ${Date.now()}`
  const { id } = await get('/api/me')
  const key = `widget-usage-${id}`
  const blank = await ctx.newPage()
  await blank.route('**/*', (r) => r.fulfill({ body: '<p>', contentType: 'text/html' }))
  await blank.goto(HOST + '/')
  await blank.evaluate(([k, w]) => {
    localStorage.setItem(k, JSON.stringify([{ date: '2026-01-02', counts: { [w]: 5, Energy: 2 }, firstAt: '0702', lastAt: '2140' }]))
  }, [key, widget])
  await blank.close()

  // Only what this test needs, to stay under the 100/min limit
  await ctx.route('**/api/**', (route) =>
    /\/api\/(me|logs|sync)(\?|$)/.test(route.request().url()) ? route.continue() : route.abort())
  // Hold each SITREP request a while, so a second tab would overlap it
  await ctx.route('**/api/logs', async (route) => {
    if (route.request().method() === 'POST') await new Promise((r) => setTimeout(r, 1500))
    await route.continue()
  })
  const [page] = await Promise.all([ctx.newPage(), ctx.newPage()].map(async (p) => {
    const tab = await p
    await tab.goto(HOST + '/', { waitUntil: 'domcontentloaded' })
    await tab.waitForSelector('text=Users online', { timeout: 15000 })
    return tab
  }))
  await page.waitForTimeout(5000)

  const filed = (await get('/api/logs')).filter((l) => l.event === 'widget_sitrep' && l.metadata?.counts?.[widget])
  check('one SITREP filed with two tabs open', filed.length === 1, `rows=${filed.length}`)
  check('SITREP carries totals and context', filed[0]?.metadata.actions === 7 && Object.keys(filed[0]?.context || {}).length > 0)

  await page.locator('text=Users online:').first().click()
  const today = await page.evaluate((k) => JSON.parse(localStorage.getItem(k) || '[]'), key)
  check('filed day removed, click counted for today', today.length === 1 && today[0].counts['Users online'] === 1, JSON.stringify(today))

  await page.goto(HOST + '/log', { waitUntil: 'domcontentloaded' })
  const shown = await page.waitForSelector(`text=${widget} 5`, { timeout: 10000 }).then(() => true, () => false)
  check('SITREP shown in the Log', shown)

  if (process.env.TOKEN_ADMIN) {
    const usage = await get('/admin-api/widget-usage?days=1', process.env.TOKEN_ADMIN)
    const row = usage.clicks?.find((c) => c.name === widget)
    check('admin usage report includes the clicks', row?.count === 5 && row?.users === 1, JSON.stringify(row))
  }
  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
