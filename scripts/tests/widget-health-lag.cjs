/**
 * Widget health + lag probe for the System tab (headless Chromium, ~30s).
 *
 *   APP_HOST=http://localhost:4400 AUTH_TOKEN=<sessions.token> \
 *     node scripts/tests/widget-health-lag.cjs [screenshot.png]
 *
 * SEED=0 skips seeding 500 Quantum Intent signals into localStorage (an active
 * user has them; the QIE analysis path only runs with signals present).
 * Scrolls the whole tab so viewport-deferred widgets mount, then reports app or
 * widget crashes, failed API calls, console errors, long tasks, click-to-paint
 * latency, and script time while Breathe runs. Exits 1 on any crash or 5xx.
 * Run against a local database only: the page writes logs as the test user.
 */
const { chromium } = require('playwright')
const HOST = process.env.APP_HOST || 'http://localhost:4400'

;(async () => {
  const browser = await chromium.launch()
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' })
  await ctx.addCookies([{ name: 'auth_token', value: process.env.AUTH_TOKEN || '', url: HOST }])
  await ctx.addInitScript((seed) => {
    window.__lt = []
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ type: 'longtask', buffered: true })
    if (!seed || localStorage.getItem('__seeded')) return
    const src = ['mood', 'memory', 'planner', 'intentions', 'selfcare', 'journal', 'calculator', 'log', 'energy', 'cohort', 'recipe', 'goals', 'badges', 'astrology']
    const now = Date.now()
    const sig = Array.from({ length: 500 }, (_, i) => ({ timestamp: now - i * 17 * 60000, source: src[i % src.length], signal: 'seed_' + (i % 7), metadata: { hour: i % 24 } }))
    localStorage.setItem('intention-signals', JSON.stringify(sig))
    localStorage.setItem('__seeded', '1')
  }, process.env.SEED !== '0')

  const page = await ctx.newPage()
  const errors = new Set()
  const failed = {}
  let requests = 0
  let memoryUrl = null
  page.on('pageerror', (e) => errors.add(e.message.slice(0, 200)))
  page.on('console', (m) => { if (m.type() === 'error' && !/Content Security|Failed to load resource/.test(m.text())) errors.add('console: ' + m.text().slice(0, 220)) })
  page.on('request', (r) => { requests++; if (r.url().includes('/api/memory?')) memoryUrl = r.url().replace(HOST, '') })
  page.on('response', (r) => { if (r.status() >= 400) { const k = r.status() + ' ' + r.url().replace(HOST, '').split('?')[0]; failed[k] = (failed[k] || 0) + 1 } })

  const t0 = Date.now()
  await page.goto(HOST + '/', { waitUntil: 'domcontentloaded' })
  await page.waitForSelector('text=Users online', { timeout: 10000 }).catch(() => {})
  const visibleMs = Date.now() - t0
  await page.waitForTimeout(3000)
  for (let i = 0; i < 40; i++) {
    const done = await page.evaluate(() => { window.scrollBy(0, 700); return window.innerHeight + window.scrollY >= document.body.scrollHeight - 2 })
    await page.waitForTimeout(150)
    if (done) break
  }
  await page.waitForTimeout(2500)

  const state = await page.evaluate(() => {
    const text = document.body.innerText
    return {
      appCrash: /Something went wrong/.test(text) ? text.slice(0, 160) : null,
      brokenWidgets: (text.match(/[^\n]*\n+Failed to load\./g) || []).map((s) => s.split('\n')[0]),
      labels: [...new Set(text.match(/^[A-Z][A-Za-z0-9®'’ \-/]{1,28}:/gm) || [])],
      appJsKB: Math.round(performance.getEntriesByType('resource').filter((r) => r.name.endsWith('.js')).reduce((a, r) => a + r.decodedBodySize, 0) / 1024),
      longTasks: window.__lt.length,
      longTaskMs: Math.round(window.__lt.reduce((a, b) => a + b, 0)),
    }
  })

  // Block handlers sit on the value cell, not the label, so click the value
  const valueOf = async (name) => {
    const label = page.locator(`text=${name}`).first()
    if (!(await label.count())) return null
    return (await label.evaluateHandle((e) => {
      let n = e
      while (n && !n.nextElementSibling) n = n.parentElement
      const cell = n && n.nextElementSibling
      return cell && (cell.querySelector('*') || cell)
    })).asElement()
  }
  const clicks = {}
  for (const name of ['Users online:', 'Astrology:', 'Mirror:', 'Breathe:']) {
    const el = await valueOf(name)
    if (!el) { clicks[name] = null; continue }
    const samples = []
    for (let k = 0; k < 6; k++) {
      samples.push(await el.evaluate((node) => new Promise((res) => {
        const t = performance.now(); node.click()
        requestAnimationFrame(() => setTimeout(() => res(performance.now() - t), 0))
      })).catch(() => NaN))
      await page.waitForTimeout(120)
    }
    samples.sort((a, b) => a - b)
    clicks[name] = { p50: +samples[3].toFixed(1), max: +samples[5].toFixed(1) }
  }

  // Script time per second, idle vs Breathe on: exposes whole-tab re-render loops
  const cdp = await ctx.newCDPSession(page)
  await cdp.send('Performance.enable')
  const script = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'ScriptDuration').value * 1000
  const over = async (ms) => { const a = await script(); await page.waitForTimeout(ms); return +(((await script()) - a) / (ms / 1000)).toFixed(1) }
  const idleScriptMsPerSec = await over(4000)
  const breathe = await valueOf('Breathe:')
  if (breathe) await breathe.evaluate((n) => n.click())
  const breatheScriptMsPerSec = await over(4000)

  if (process.argv[2]) await page.screenshot({ path: process.argv[2], fullPage: true })
  const crashed = !!state.appCrash || state.brokenWidgets.length > 0
  const has5xx = Object.keys(failed).some((k) => k.startsWith('5'))
  console.log(JSON.stringify({ host: HOST, visibleMs, requests, ...state, widgets: state.labels.length, failed, clicks, idleScriptMsPerSec, breatheScriptMsPerSec, memoryUrl, errors: [...errors].slice(0, 15) }, null, 1))
  await browser.close()
  process.exit(crashed || has5xx ? 1 : 0)
})()
