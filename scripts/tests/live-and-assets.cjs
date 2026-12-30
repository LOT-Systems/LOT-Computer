/**
 * Live direct messages, note cleanup page, and script delivery.
 *
 *   APP_HOST=http://localhost:4400 TOKEN_A=<sessions.token> TOKEN_B=<sessions.token> \
 *     TOKEN_C=<sessions.token> node scripts/tests/live-and-assets.cjs
 *
 * Three different accounts, A and B with the Usership tag. Needs a production build
 * and NODE_ENV=production. Exits 1 on any failed check.
 * Run against a local database only: it sends messages and deletes empty notes.
 */
const { chromium } = require('playwright')
const HOST = process.env.APP_HOST || 'http://localhost:4400'
const cookie = (t) => ({ cookie: `auth_token=${process.env['TOKEN_' + t]}` })
const get = (path, headers = {}, init = {}) => fetch(HOST + path, { headers, ...init })

;(async () => {
  let failed = 0
  const check = (name, ok, detail = '') => { if (!ok) failed++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}  ${detail}`) }
  const [a, b] = await Promise.all(['A', 'B'].map(async (t) => (await get('/api/me', cookie(t))).json()))

  // A third account keeps its live stream open: the message must not reach it
  const abort = new AbortController()
  let seenByC = ''
  const stream = await get('/api/sync', cookie('C'), { signal: abort.signal })
  ;(async () => { for await (const chunk of stream.body) seenByC += Buffer.from(chunk) })().catch(() => {})

  const browser = await chromium.launch()
  const open = async (t, path) => {
    const ctx = await browser.newContext({ serviceWorkers: 'block' })
    await ctx.addCookies([{ name: 'auth_token', value: process.env['TOKEN_' + t], url: HOST }])
    const page = await ctx.newPage()
    await page.goto(HOST + path)
    return page
  }
  const [pageA, pageB] = await Promise.all([open('A', `/dm/${b.id}`), open('B', `/dm/${a.id}`)])
  const direct = await Promise.all(['/api', `/dm/${b.id}`].map((p) => get(p, cookie('A')).then((r) => r.status)))
  check('API and message pages open by address', direct.every((x) => x === 200), direct.join(' '))
  await Promise.all([pageA, pageB].map((p) => p.waitForSelector('textarea', { timeout: 10000 }).catch(() => {})))
  await pageA.waitForTimeout(1500) // live connection opens
  const text = `signal ${Date.now()}`
  await pageA.fill('textarea', text).catch(() => {})
  await pageA.press('textarea', 'Enter').catch(() => {})
  const shows = (p) => p.getByText(text).waitFor({ timeout: 4000 }).then(() => true, () => false)
  const [mine, theirs] = await Promise.all([shows(pageA), shows(pageB)])
  check('sent message appears in the thread of the sender', mine)
  check('message reaches the receiver without a reload', theirs)
  check('message does not reach a third account', seenByC.includes('users_online') && !seenByC.includes(text))
  abort.abort()

  const r = await get('/api/logs/cleanup-now', cookie('A'), { redirect: 'manual' })
  check('visiting cleanup-now only redirects', r.status === 302, `status=${r.status}`)
  const page = await open('A', '/api/logs/cleanup-page')
  await page.click('#cleanupBtn')
  const done = await page.getByText('Cleanup Complete').waitFor({ timeout: 4000 }).then(() => true, () => false)
  check('cleanup button works', done, (await page.textContent('#result')).trim())
  await browser.close()

  for (const enc of ['br', 'gzip']) {
    const js = await get('/js/app.js', { 'accept-encoding': enc })
    check(`app.js served as ${enc}`, js.headers.get('content-encoding') === enc && (js.headers.get('content-type') || '').includes('javascript') && (await js.text()).length > 1e5, `${js.headers.get('content-length')} bytes, ${js.headers.get('cache-control')}`)
  }
  const plain = await get('/js/app.js', { 'accept-encoding': 'identity' })
  const chunk = (await plain.text()).match(/chunk-[A-Z0-9]{8}\.js/)[0]
  check('app.js is rechecked on each load', !plain.headers.get('content-encoding') && plain.headers.get('cache-control') === 'public, max-age=0')
  const c = await get(`/js/${chunk}`, { 'accept-encoding': 'br' })
  check('hashed chunks are cached for good', c.status === 200 && /immutable/.test(c.headers.get('cache-control')), c.headers.get('cache-control'))
  const css = await get('/css/index.css', { 'accept-encoding': 'br' })
  check('css served compressed', css.headers.get('content-encoding') === 'br' && (css.headers.get('content-type') || '').includes('css'))
  process.exit(failed ? 1 : 0)
})()
