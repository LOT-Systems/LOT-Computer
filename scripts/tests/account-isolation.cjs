/**
 * Shared-browser test: one account's local data must never reach another account.
 *
 *   APP_HOST=http://localhost:4400 TOKEN_A=<sessions.token> TOKEN_B=<sessions.token> \
 *     node scripts/tests/account-isolation.cjs
 *
 * Both accounts need the Usership tag. Logs in as A, then B, then A again in one
 * browser, plus a tab left open across the switch. Exits 1 on any failed check.
 * Run against a local database only: the page writes logs as the test users.
 */
const { chromium } = require('playwright')
const HOST = process.env.APP_HOST || 'http://localhost:4400'

;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ serviceWorkers: 'block' })
  let account = 'A'
  let failed = 0
  const uploads = []
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? '  ' + detail : ''}`) }
  const login = async (name) => {
    account = name
    await ctx.addCookies([{ name: 'auth_token', value: process.env['TOKEN_' + name] || '', url: HOST }])
  }
  ctx.on('request', (r) => {
    if (r.method() === 'POST' && r.url().endsWith('/api/quantum-intent/sync')) uploads.push({ account, body: r.postData() || '' })
  })
  // Only what this test needs: six full System tab loads would hit the 100/min limit
  await ctx.route('**/api/**', (route) =>
    /\/api\/(me|logs|quantum-intent\/sync)(\?|$)/.test(route.request().url()) ? route.continue() : route.abort())
  const open = async () => {
    const page = await ctx.newPage()
    await page.goto(HOST + '/', { waitUntil: 'domcontentloaded' })
    await page.waitForSelector('text=Users online', { timeout: 15000 })
    await page.waitForTimeout(2500)
    return page
  }
  const read = (page) => page.evaluate(() => ({
    signals: localStorage.getItem('intention-signals') || '',
    intention: localStorage.getItem('current-intention'),
  }))

  await login('A')
  const tabA = await open()
  await tabA.evaluate(() => {
    const now = Date.now()
    const signals = Array.from({ length: 199 }, (_, i) => ({ timestamp: now - i * 60000, source: 'mood', signal: 'private_a', metadata: {} }))
    localStorage.setItem('intention-signals', JSON.stringify(signals))
    localStorage.setItem('current-intention', 'intention of A')
  })
  await tabA.close()
  const keptTab = await open()
  let s = await read(keptTab)
  check('A keeps own data on reload', s.signals.includes('private_a') && s.intention === 'intention of A')

  await login('B')
  const tabB = await open()
  s = await read(tabB)
  check('B does not see signals of A', !s.signals.includes('private_a'))
  check('B does not see the intention of A', s.intention === null, String(s.intention))
  check('tab left open by A reloaded as B', !(await read(keptTab)).signals.includes('private_a') && !(await keptTab.evaluate(() => document.body.innerText)).includes('Something went wrong'))
  await tabB.evaluate(() => localStorage.setItem('current-intention', 'intention of B'))
  await tabB.waitForTimeout(1500)
  await tabB.close()

  await login('A')
  await keptTab.close()
  const back = await open()
  s = await read(back)
  check('A gets own data back', s.signals.includes('private_a') && s.intention === 'intention of A', String(s.intention))
  const leaked = uploads.filter((u) => u.account === 'B' && u.body.includes('private_a'))
  check('no signals of A uploaded to B', leaked.length === 0, `${uploads.length} uploads seen`)
  check('signals of A do upload for A', uploads.some((u) => u.account === 'A' && u.body.includes('private_a')))

  await browser.close()
  process.exit(failed ? 1 : 0)
})().catch((e) => { console.error(e); process.exit(1) })
