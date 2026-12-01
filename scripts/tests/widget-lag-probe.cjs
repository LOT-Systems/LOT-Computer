/**
 * Widget lag probe — headless Chromium against a running LOT server.
 * Measures per-tab load (TTFB/DCL/LCP/long tasks/API calls), button click
 * latency, tab switch time, and collects widget crashes + failed requests.
 *
 *   LAG_BASE=http://localhost:4455 LAG_TOKEN=<session token> \
 *     node scripts/tests/widget-lag-probe.cjs > lag.json
 *
 * LAG_TOKEN must be a row in `sessions` for a paid (usership) test user.
 * Waits 62s between tabs so the 100 req/min limiter doesn't skew results.
 * Used by the widget health routine (docs/diagnostics/WIDGET-HEALTH-*.md).
 */
const { chromium } = require('playwright')
const BASE = process.env.LAG_BASE || 'http://localhost:4455'
;(async () => {
  const b = await chromium.launch()
  const reqLog = []
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } })
  await ctx.addCookies([{ name: 'auth_token', value: process.env.LAG_TOKEN, url: BASE }])
  const out = { pages: {}, clicks: [], errors: [], failed: [] }
  const p = await ctx.newPage()
  p.on('pageerror', (e) => out.errors.push(String(e.message).slice(0, 200)))
  p.on('console', (m) => { if (m.type() === 'error') out.errors.push('console: ' + m.text().slice(0, 200)) })
  p.on('request', (r) => reqLog.push({t: Date.now(), u: r.url().replace(BASE,'')}))
  p.on('response', (r) => { if (r.status() >= 400) out.failed.push(r.status() + ' ' + r.url().replace(BASE, '')) })
  await p.addInitScript(() => {
    window.__lt = []
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration) }).observe({ type: 'longtask', buffered: true })
    window.__lcp = 0
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
    window.__ev = []
    try {
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__ev.push({ n: e.name, d: e.duration, t: e.target && e.target.textContent && e.target.textContent.slice(0, 30) }) }).observe({ type: 'event', buffered: true, durationThreshold: 16 })
    } catch (e) {}
  })
  for (const path of ['/', '/log', '/sync', '/settings']) {
    const reqs = []
    const h = (r) => reqs.push(r.url())
    p.on('request', h)
    const t0 = Date.now()
    await p.goto(BASE + path, { waitUntil: 'networkidle', timeout: 60000 }).catch((e) => out.errors.push('goto ' + path + ' ' + e.message.slice(0, 100)))
    const wall = Date.now() - t0
    await p.waitForTimeout(1500)
    const m = await p.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0]
      const res = performance.getEntriesByType('resource')
      const api = res.filter((r) => r.name.includes('/api/'))
      return {
        ttfb: Math.round(n.responseStart), dcl: Math.round(n.domContentLoadedEventEnd), load: Math.round(n.loadEventEnd), lcp: Math.round(window.__lcp),
        longTasks: window.__lt.length, longTaskMs: Math.round(window.__lt.reduce((a, b) => a + b, 0)), maxLongTask: Math.round(Math.max(0, ...window.__lt)),
        jsKB: Math.round(res.filter((r) => r.name.endsWith('.js')).reduce((a, r) => a + (r.decodedBodySize || 0), 0) / 1024),
        apiCalls: api.length,
        slowestApi: api.sort((a, b) => b.duration - a.duration).slice(0, 6).map((r) => r.name.replace(location.origin, '').slice(0, 60) + ' ' + Math.round(r.duration) + 'ms'),
        heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null,
        domNodes: document.getElementsByTagName('*').length,
      }
    })
    out.pages[path] = { wallToNetworkIdle: wall, requests: reqs.length, ...m }
    p.off('request', h)
    await p.waitForTimeout(62000)
  }
  await p.goto(BASE + '/', { waitUntil: 'networkidle' })
  await p.waitForTimeout(1000)
  out.statusOfRepeatLoad = 'ok'
  if (process.env.LAG_SCREENSHOT) await p.screenshot({ path: process.env.LAG_SCREENSHOT, fullPage: true })
  const btns = await p.$$('button')
  out.buttonCount = btns.length
  for (const bt of btns.slice(0, 60)) {
    try {
      if (!(await bt.isVisible())) continue
      const label = ((await bt.textContent()) || '').trim().slice(0, 28)
      const ms = await bt.evaluate(async (el) => {
        const t = performance.now()
        el.click()
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)))
        return Math.round((performance.now() - t) * 10) / 10
      })
      out.clicks.push({ label, ms })
      if (p.url() !== BASE + '/') { await p.goBack().catch(()=>{}); }
    } catch (e) {}
  }
  out.eventTiming = await p.evaluate(() => window.__ev.sort((a, b) => b.d - a.d).slice(0, 10))
  const links = await p.$$eval('a[href^="/"]', (as) => as.map((a) => a.getAttribute('href')).filter((v, i, s) => s.indexOf(v) === i).slice(0, 8))
  out.tabSwitch = []
  for (const href of links) {
    const t = Date.now()
    try {
      await p.click(`a[href="${href}"]`, { timeout: 3000 })
      await p.waitForLoadState('networkidle', { timeout: 15000 })
      out.tabSwitch.push({ href, ms: Date.now() - t })
    } catch (e) { out.tabSwitch.push({ href, err: e.message.slice(0, 60) }) }
  }
  out.errors = [...new Set(out.errors)].slice(0, 30)
  out.failed = [...new Set(out.failed)].slice(0, 30)
  out.reqByPath = {}; for (const r of reqLog) { const k = r.u.split('?')[0].replace(/-[A-Z0-9]{8}\.js$/,'-*.js'); out.reqByPath[k]=(out.reqByPath[k]||0)+1 }
  console.log(JSON.stringify(out, null, 1))
  await b.close()
})()
