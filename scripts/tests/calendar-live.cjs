/**
 * LOT SYSTEMS CORPORATION — Calendar live check: real server + real Postgres + Chromium.
 *
 * Creates throwaway users, so run it against a DISPOSABLE local database only:
 *   DATABASE_URL=postgres://…@127.0.0.1/lot BASE_URL=http://127.0.0.1:4455 \
 *     [SHOTS=dir] node scripts/tests/calendar-live.cjs [api|alerts|devices|phone …]
 * Needs the built server running (NODE_ENV not "production") and Playwright installed.
 */
const { randomUUID } = require('crypto')
const path = require('path')
const { Client } = require('pg')
const { chromium } = require('playwright')

const BASE = process.env.BASE_URL || 'http://127.0.0.1:4455'
const SHOTS = process.env.SHOTS
// The server allows 100 requests/min per IP (static files included), so run one part per
// server start, or wait a minute between parts.
const PARTS = process.argv.length > 2 ? process.argv.slice(2) : ['api', 'alerts', 'devices', 'phone']
const dbUrl = new URL(process.env.DATABASE_URL)
if (!['127.0.0.1', 'localhost'].includes(dbUrl.hostname)) throw new Error('Refusing: DATABASE_URL is not local')

const db = new Client({ connectionString: process.env.DATABASE_URL })
let failed = 0
let total = 0
const check = (name, ok, detail) => {
  total++
  if (!ok) failed++
  console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  → ${JSON.stringify(detail)}`}`)
}
const pad = (n) => String(n).padStart(2, '0')
const dateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const timeKey = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`
const until = async (fn, ms = 15000) => {
  const end = Date.now() + ms
  for (;;) {
    const v = await fn()
    if (v || Date.now() > end) return v
    await new Promise((r) => setTimeout(r, 200))
  }
}

async function makeUser() {
  const id = randomUUID()
  const token = randomUUID()
  await db.query(
    `insert into users (id,email,"firstName",tags,"timeZone","joinedAt","createdAt","updatedAt") values ($1,$2,'Test','{Usership}','UTC',now(),now(),now())`,
    [id, `${id}@example.test`]
  )
  await db.query(`insert into sessions (token,"userId","createdAt","expiresAt") values ($1,$2,now(),now() + interval '1 day')`, [
    token,
    id,
  ])
  return { id, token }
}
async function addLog(userId, event, metadata, createdAt = new Date(Date.now() - 86400000)) {
  const id = randomUUID()
  await db.query(`insert into logs (id,"userId",event,text,metadata,"createdAt","updatedAt") values ($1,$2,$3,$4,$5,$6,$6)`, [
    id,
    userId,
    event,
    metadata.text || event,
    metadata,
    createdAt,
  ])
  return id
}
const addEntry = (userId, text, at, entryType = 'call', timed = true) =>
  addLog(userId, 'calendar_entry', {
    date: dateKey(at),
    text,
    entryType,
    ...(timed ? { time: timeKey(at), at: at.toISOString() } : {}),
  })
const rows = async (userId, event) => (await db.query('select * from logs where "userId"=$1 and event=$2', [userId, event])).rows
const post = (token, body) =>
  fetch(`${BASE}/api/logs`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie: `auth_token=${token}` },
    body: JSON.stringify(body),
  }).then(async (r) => ({ status: r.status, body: await r.json() }))

async function api() {
  console.log('\nAPI')
  const a = await makeUser()
  const b = await makeUser()
  const alert = (extra = {}) => ({
    text: '[FLASH] T-0',
    event: 'calendar_alert',
    metadata: { entryId: 'e1', stage: 't0', ...extra },
  })
  const burst = await Promise.all(Array.from({ length: 12 }, () => post(a.token, alert())))
  check(
    '12 simultaneous identical alerts: all 200',
    burst.every((r) => r.status === 200),
    burst.map((r) => r.status)
  )
  check('… all return the same row', new Set(burst.map((r) => r.body.id)).size === 1)
  check('… one row in Postgres', (await rows(a.id, 'calendar_alert')).length === 1)
  await post(a.token, alert({ rev: 'r2' }))
  await post(a.token, alert({ stage: 't15' }))
  check('new revision and new stage are separate rows', (await rows(a.id, 'calendar_alert')).length === 3)
  await post(b.token, alert())
  check('another user gets their own row', (await rows(b.id, 'calendar_alert')).length === 1)
  await post(a.token, { text: 'x' })
  await post(a.token, { text: 'x' })
  check('ordinary notes are not deduplicated', (await rows(a.id, 'note')).length === 2)

  await addLog(a.id, 'calendar_alert', { entryId: 'old', stage: 't0' }, new Date(Date.now() - 30 * 86400000))
  await addLog(
    a.id,
    'calendar_entry',
    { date: '2030-01-01', text: 'Far', entryType: 'note' },
    new Date(Date.now() - 400 * 86400000)
  )
  const feed = await fetch(`${BASE}/api/calendar`, { headers: { cookie: `auth_token=${a.token}` } }).then((r) => r.json())
  check(
    'feed: 30-day-old alert left out, 400-day-old entry kept',
    !feed.some((l) => l.metadata.entryId === 'old') && feed.some((l) => l.metadata.text === 'Far'),
    feed
  )
  check("feed holds only this user's rows", feed.filter((l) => l.event === 'calendar_alert').length === 3)
  check('feed needs a session', (await fetch(`${BASE}/api/calendar`)).status === 401)
}

async function open(browser, user, viewport) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    // The service worker's own requests bypass page.route, which would defeat the simulated outage.
    serviceWorkers: 'block',
    timezoneId: Intl.DateTimeFormat().resolvedOptions().timeZone,
  })
  await ctx.addCookies([{ name: 'auth_token', value: user.token, url: BASE }])
  return { ctx, page: await newPage(ctx) }
}

async function newPage(ctx) {
  const page = await ctx.newPage()
  page.errors = []
  page.on('pageerror', (e) => page.errors.push(e.message))
  page.on('response', (r) => r.status() === 429 && console.log(`  note  rate limited: ${r.url()}`))
  // Unrelated widgets' feeds are skipped, for the same reason.
  await page.route(/\/api\/(stats|community-emotion|memory|narrative|weather|user-stats|quantum-intent)/, (r) => r.abort())
  // Static files come from disk: they count against the server's 100 req/min limit too.
  await page.route(/\/(js|css)\//, (r) =>
    r.fulfill({ path: path.join(__dirname, '../../dist/client', new URL(r.request().url()).pathname) })
  )
  // Pages stay offline except for the server under test.
  await page.route(
    (u) => u.origin !== new URL(BASE).origin,
    (r) => r.abort()
  )
  return page
}

async function ui(part) {
  console.log(`\nUI · ${part}`)
  const browser = await chromium.launch()
  try {
    const now = new Date()
    now.setSeconds(0, 0)
    const inMin = (m) => new Date(now.getTime() + m * 60000)
    if (part === 'alerts') {
      const u = await makeUser()
      const callId = await addEntry(u.id, 'Call Dmitri', now)
      const scrubbed = await addEntry(u.id, 'Scrubbed review', inMin(24 * 60), 'task')
      await addLog(u.id, 'calendar_status', { entryId: scrubbed, status: 'cancelled' })
      const moved = await addEntry(u.id, 'Ship parcel', inMin(2 * 24 * 60), 'task')
      const target = inMin(3 * 24 * 60)
      await addLog(u.id, 'calendar_edit', {
        entryId: moved,
        text: 'Ship parcel',
        date: dateKey(target),
        time: timeKey(target),
        at: target.toISOString(),
      })

      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      // Server rejects every write until `down` is cleared.
      let down = true
      await page.route('**/api/logs', (r) =>
        down && r.request().method() === 'POST' ? r.fulfill({ status: 503, body: '{}' }) : r.fallback()
      )
      await page.goto(BASE)
      const flash = page.locator('[role=alert]', { hasText: 'CAL // FLASH' })
      await flash.waitFor({ timeout: 20000 })
      check('FLASH T-0 shows on a real page load', (await flash.innerText()).includes('Call Dmitri'))
      await page.waitForTimeout(400) // entrance animation
      if (SHOTS) await flash.screenshot({ path: path.join(SHOTS, 'alert-flash.png') })
      await page.waitForTimeout(600)
      const stored = () => page.evaluate(() => JSON.parse(localStorage.getItem('lot_calendar_alert_outbox') || '[]').length)
      check('server down: alert is queued, not in Log', (await stored()) === 1 && !(await rows(u.id, 'calendar_alert')).length)

      await flash.getByRole('button', { name: 'DONE' }).click()
      await flash
        .getByText('Not saved — retry')
        .waitFor({ timeout: 5000 })
        .catch(() => {})
      check('server down: DONE comes back as "Not saved — retry"', await flash.getByText('Not saved — retry').isVisible())
      if (SHOTS) await flash.screenshot({ path: path.join(SHOTS, 'alert-unsaved.png') })

      const blink = await flash.locator('.lot-cal-blink').evaluate((e) => getComputedStyle(e).animationName)
      check('FLASH blink is live under the production CSP', blink === 'lot-cal-blink', blink)

      // A different account in the same browser must not send this user's queued alert.
      const other = await makeUser()
      down = false
      await ctx.addCookies([{ name: 'auth_token', value: other.token, url: BASE }])
      await page.reload()
      await page.waitForResponse((r) => r.url().endsWith('/api/calendar')).catch(() => {})
      await page.waitForTimeout(1500)
      check(
        'shared browser: other account sends nothing',
        !(await rows(other.id, 'calendar_alert')).length && (await stored()) === 1
      )

      await ctx.addCookies([{ name: 'auth_token', value: u.token, url: BASE }])
      await page.reload()
      const landed = await until(async () => (await rows(u.id, 'calendar_alert')).length)
      check('after reload the queued alert lands in Log once', landed === 1, landed)
      check(
        'unacknowledged FLASH survives reloads',
        await flash.waitFor({ timeout: 10000 }).then(
          () => true,
          () => false
        )
      )
      check('queue is empty again', await until(async () => (await stored()) === 0))
      const [row] = await rows(u.id, 'calendar_alert')
      check(
        'row keeps entry, stage and DTG',
        row?.metadata.entryId === callId && row?.metadata.stage === 't0' && /J [A-Z]{3} \d\d$/.test(row?.metadata.dtg),
        row
      )

      const body = () => page.locator('body').innerText()
      await page.getByText('Calendar:').first().waitFor({ timeout: 20000 })
      const next = await until(async () => /Next:\s*\n?.*Call Dmitri/.test(await body()))
      check(
        'System "Next:" shows the open entry with its time',
        next && (await body()).includes(`${timeKey(now)} — Call Dmitri`),
        (await body()).match(/Next:[^\n]*\n?[^\n]*/)?.[0]
      )
      check('cancelled entry appears nowhere', !(await body()).includes('Scrubbed review'))

      // Two quick status changes from the widget: both must save.
      const line = page.locator('button', { hasText: 'Call Dmitri' }).first()
      await line.click()
      await line.locator('xpath=..').getByRole('button', { name: 'Done', exact: true }).click()
      await page.locator('button', { hasText: 'Ship parcel' }).first().click()
      await page
        .locator('button', { hasText: 'Ship parcel' })
        .first()
        .locator('xpath=..')
        .getByRole('button', { name: 'Cancel', exact: true })
        .click()
      const saved = await until(async () => (await rows(u.id, 'calendar_status')).length === 3)
      check('widget Done + Cancel both saved', saved)
      check('… the FLASH closes with its entry', await until(async () => !(await flash.count())))
      check('… and "Next:" clears', await until(async () => !/Next:\s*\w{3}, \w+ \d+/.test(await body())))
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'devices') {
      // Two devices, same account, same moment: one Log row.
      const d = await makeUser()
      await addEntry(d.id, 'Stand-up', now, 'task')
      const devices = await Promise.all([0, 1].map(() => open(browser, d, { width: 1280, height: 900 })))
      await Promise.all(devices.map(({ page }) => page.goto(BASE)))
      await Promise.all(devices.map(({ page }) => page.locator('[role=alert]').waitFor({ timeout: 20000 })))
      await until(async () => (await rows(d.id, 'calendar_alert')).length)
      await devices[0].page.waitForTimeout(2000)
      check('two devices: alert shown on both, logged once', (await rows(d.id, 'calendar_alert')).length === 1)
      const twin = await newPage(devices[0].ctx)
      await twin.goto(BASE)
      await twin.locator('[role=alert]').waitFor({ timeout: 20000 })
      await twin.getByRole('button', { name: 'ACK' }).click()
      check(
        'ACK in one tab closes the alert in the other',
        await until(async () => !(await devices[0].page.locator('[role=alert]').count()))
      )
      await twin.reload()
      await twin.getByText('Calendar:').first().waitFor({ timeout: 20000 })
      await twin.waitForTimeout(1500)
      check('acknowledged alert stays closed after reload', !(await twin.locator('[role=alert]').count()))
      await Promise.all(devices.map(({ ctx }) => ctx.close()))
    }
    if (part === 'phone') {
      // Phone: open calendar + add form must fit.
      const p = await makeUser()
      await addEntry(p.id, 'Dentist', inMin(26 * 60))
      await addEntry(p.id, 'Quarterly report with a long descriptive title for the board', inMin(50 * 60), 'task')
      const phone = await open(browser, p, { width: 375, height: 812 })
      await phone.page.goto(BASE)
      if (process.env.DEBUG_SHOT) {
        await phone.page.waitForTimeout(4000)
        await phone.page.screenshot({ path: process.env.DEBUG_SHOT, fullPage: true })
      }
      await phone.page.getByRole('button', { name: 'Add date' }).click({ timeout: 10000 })
      await phone.page
        .getByRole('button', { name: /^[MTWFS]?15$/ })
        .first()
        .click()
      await phone.page.getByRole('button', { name: 'Note / Task / Call' }).click()
      await phone.page.getByPlaceholder('Add note...').scrollIntoViewIfNeeded()
      const fit = await phone.page.evaluate(() => {
        const root = [...document.querySelectorAll('*')].find(
          (e) => e.childElementCount === 0 && e.textContent.trim() === 'Calendar:'
        )
        let box = root
        while (box && !box.querySelector('input[type=time]')) box = box.parentElement
        return [...box.querySelectorAll('button,input,span')]
          .filter((e) => e.getBoundingClientRect().right > window.innerWidth + 0.5)
          .map((e) => `${e.textContent || e.getAttribute('aria-label')}@${Math.round(e.getBoundingClientRect().right)}`)
      })
      if (SHOTS) await phone.page.screenshot({ path: path.join(SHOTS, 'widget-phone.png') })
      check('phone 375px: nothing runs off screen', !fit.length, fit)
    }
  } finally {
    await browser.close()
  }
}

;(async () => {
  await db.connect()
  try {
    for (const part of PARTS) await (part === 'api' ? api() : ui(part))
  } finally {
    await db.end()
  }
  console.log(`\n${total - failed}/${total} PASS`)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
