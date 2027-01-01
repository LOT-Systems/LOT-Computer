/**
 * Phone test (390 px, ~40s): every tab opens, no widget crashes, and nothing
 * forces sideways scrolling. Also checks that System and Portrait name the same
 * week on 1 January.
 *
 *   APP_HOST=http://localhost:4400 TOKEN=<sessions.token> USER_ID=<users.id> \
 *     node scripts/tests/phone-width.cjs [screenshot.png]
 *
 * Exits 1 on any failed check. Run against a local database only.
 */
const { chromium } = require('playwright')
const HOST = process.env.APP_HOST || 'http://localhost:4400'

;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' })
  await ctx.addCookies([{ name: 'auth_token', value: process.env.TOKEN || '', url: HOST }])
  await ctx.addInitScript(() => {
    if (localStorage.getItem('intention-signals')) return
    const src = ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'log', 'energy', 'cohort']
    localStorage.setItem('intention-signals', JSON.stringify(Array.from({ length: 200 }, (_, i) => (
      { timestamp: Date.now() - (200 - i) * 17 * 60000, source: src[i % src.length], signal: 'seed_' + (i % 7), metadata: {} }))))
  })
  let failed = 0
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`) }

  const page = await ctx.newPage()
  const errors = new Set()
  page.on('pageerror', (e) => errors.add(e.message.slice(0, 160)))
  // `slack` forgives sub-pixel rounding
  const inspect = () => page.evaluate((slack) => {
    const width = document.documentElement.clientWidth
    const wide = [...document.querySelectorAll('body *')].filter((e) => {
      const r = e.getBoundingClientRect()
      if (!r.width || r.right <= width + slack) return false
      for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) {
        if (getComputedStyle(p).overflowX !== 'visible') return false
      }
      return ![...e.children].some((c) => c.getBoundingClientRect().right > width + slack)
    })
    const text = document.body.innerText
    // A short word cut in two inside a narrow cell
    const split = [...document.querySelectorAll('span')].filter((e) => e.children.length === 0 &&
      /^\S{2,14}$/.test(e.textContent.trim()) && new Set([...(() => { const r = document.createRange(); r.selectNodeContents(e); return r.getClientRects() })()].map((r) => Math.round(r.top))).size > 1)
      .map((e) => e.textContent.trim())
    return {
      split,
      scrolls: document.documentElement.scrollWidth - width,
      wide: [...new Set(wide.map((e) => `"${(e.textContent || e.tagName).trim().slice(0, 40)}"`))].slice(0, 6),
      crashed: /Something went wrong|Failed to load\./.test(text),
    }
  }, 2)

  for (const path of ['/', '/log', '/sync', '/settings', '/api', `/u/${process.env.USER_ID}`]) {
    await page.goto(HOST + path, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(2000)
    for (let i = 0; i < 40; i++) {
      const done = await page.evaluate(() => { window.scrollBy(0, 800); return innerHeight + scrollY >= document.body.scrollHeight - 2 })
      await page.waitForTimeout(100)
      if (done) break
    }
    await page.waitForTimeout(800)
    const r = await inspect()
    r.at = new URL(page.url()).pathname // a redirect means the tab cannot be reloaded
    check(`${path.replace(process.env.USER_ID, '<id>')} opens and fits`, !r.crashed && !r.split.length && r.scrolls <= 2 && r.at === path, JSON.stringify(r))
    if (path === '/' && process.argv[2]) await page.screenshot({ path: process.argv[2], fullPage: true })
  }

  const week = async (path) => {
    const p = await ctx.newPage()
    // Only the calls that carry the page header, to stay under 100 requests a minute
    await p.route('**/api/**', (r) => /\/api\/(me|public)/.test(r.request().url()) ? r.continue() : r.abort())
    await p.clock.setFixedTime(new Date('2027-01-01T12:00:00'))
    await p.goto(HOST + path, { waitUntil: 'domcontentloaded' })
    const text = await p.locator('text=/Week \\d+/').first().textContent({ timeout: 10000 }).catch(() => '')
    await p.close()
    return (text.match(/Week (\d+)/) || [])[1]
  }
  const weeks = [await week('/'), await week(`/u/${process.env.USER_ID}`)]
  check('System and Portrait agree on the week', weeks[0] === '53' && weeks[1] === '53', weeks.join(' / '))
  check('no page errors', errors.size === 0, [...errors].join(' | '))
  await browser.close()
  process.exit(failed ? 1 : 0)
})()
