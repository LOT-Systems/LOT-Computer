/**
 * LOT SYSTEMS CORPORATION — Calendar live check: real server + real Postgres + Chromium.
 *
 * Creates throwaway users, so run it against a DISPOSABLE local database only:
 *   DATABASE_URL=postgres://…@127.0.0.1/lot BASE_URL=http://127.0.0.1:4455 \
 *     [SHOTS=dir] node scripts/tests/calendar-live.cjs [api|alerts|devices|clock|repeat|series|lead|v10|v11|v12|waiting|hidden|longterm|v14|v15|widgets|phone …]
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
const OTHER_FEEDS =
  /\/api\/(stats|community-emotion|memory|narrative|weather|user-stats|quantum-intent|os\/|system\/|cohorts|patterns|pattern-evolution|user-profile|emotional-checkins|theme-change)/
const PARTS = process.argv.length > 2 ? process.argv.slice(2) : ['api', 'alerts', 'devices', 'clock', 'repeat', 'series', 'lead', 'v10', 'v11', 'v12', 'waiting', 'hidden', 'longterm', 'v14', 'v15', 'widgets', 'phone']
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

async function longterm() {
  console.log('\nLONG TERM')
  // Definitions first, then more daily rows than the old 3,000-row feed could hold.
  const u = await makeUser()
  const ago = (d) => new Date(Date.now() - d * 86400000)
  const day = (d) => dateKey(ago(d))
  const series = await addLog(u.id, 'calendar_entry', { date: day(900), time: '09:00', text: 'Old series', entryType: 'task', repeat: 'daily' }, ago(900))
  const ended = await addLog(u.id, 'calendar_entry', { date: day(900), time: '09:00', text: 'Ended series', entryType: 'task', repeat: 'daily' }, ago(900))
  await addLog(u.id, 'calendar_edit', { entryId: series, reason: 'edit', editFrom: day(800), set: { time: '10:00' }, date: day(800), time: '10:00' }, ago(800))
  await addLog(u.id, 'calendar_status', { entryId: ended, status: 'cancelled', endFrom: day(800), date: day(800) }, ago(800))
  const far = await addLog(u.id, 'calendar_entry', { date: day(-30), text: 'Far', entryType: 'task' }, ago(900))
  await addLog(u.id, 'calendar_status', { entryId: far, status: 'cancelled', date: day(-30) }, ago(890))
  await db.query(
    `insert into logs (id,"userId",event,text,metadata,"createdAt","updatedAt")
     select gen_random_uuid(), $1, 'calendar_status', 'x', jsonb_build_object('entryId', $2 || '#' || d, 'status', 'done', 'date', d), t, t
     from (select to_char(now() - (i % 700 + 61) * interval '1 day', 'YYYY-MM-DD') d, now() - (i % 700 + 61) * interval '1 day' t from generate_series(1, 3500) i) x`,
    [u.id, String(series)]
  )
  await addLog(u.id, 'calendar_status', { entryId: `${series}#${day(1)}`, status: 'done', date: day(1) })
  const started = Date.now()
  const feed = await fetch(`${BASE}/api/calendar`, { headers: { cookie: `auth_token=${u.token}` } }).then((r) => r.json())
  console.log(`  note  ${feed.length} rows in ${Date.now() - started} ms`)
  const has = (event, id, extra = () => true) => feed.some((l) => l.event === event && (l.id === id || l.metadata.entryId === id) && extra(l.metadata))
  check('after 3,500 daily rows: the series is still there', has('calendar_entry', series))
  check('… with its series edit', has('calendar_edit', series, (m) => m.set?.time === '10:00'))
  check('… an ended series stays ended', has('calendar_status', ended, (m) => !!m.endFrom))
  check('… a cancelled future entry stays cancelled', has('calendar_status', far, (m) => m.status === 'cancelled'))
  check('… yesterday is still done', has('calendar_status', `${series}#${day(1)}`))
  check('feed stays oldest first, no row twice', feed.every((l, i) => !i || feed[i - 1].createdAt <= l.createdAt) && new Set(feed.map((l) => l.id)).size === feed.length)
}

async function open(browser, user, viewport, timezoneId = Intl.DateTimeFormat().resolvedOptions().timeZone) {
  const ctx = await browser.newContext({
    viewport,
    deviceScaleFactor: 2,
    // The service worker's own requests bypass page.route, which would defeat the simulated outage.
    serviceWorkers: 'block',
    ...(timezoneId ? { timezoneId } : {}),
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
  await page.route(OTHER_FEEDS, (r) => r.abort())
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
  // The default headless shell refuses notifications; the full browser does not.
  const browser = await chromium.launch(part === 'v12' ? { channel: 'chromium' } : {})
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

      // Another device logged the alert first (an unattended laptop). Seconds ago: this one must
      // still show it. Minutes ago: it is not repeated.
      for (const [ago, shown] of [[5, true], [180, false]]) {
        const e = await makeUser()
        const id = await addEntry(e.id, 'Dial in', inMin(-4))
        await post(e.token, { text: '[FLASH] T-0', event: 'calendar_alert', metadata: { entryId: id, stage: 't0', text: 'Dial in' } })
        await db.query(`update logs set "createdAt"=$2 where "userId"=$1 and event='calendar_alert'`, [e.id, new Date(Date.now() - ago * 1000)])
        const late = await open(browser, e, { width: 1280, height: 900 })
        await late.page.goto(BASE)
        await late.page.getByText('Calendar:').first().waitFor({ timeout: 20000 })
        const seen = await until(() => late.page.locator('[role=alert]').count(), shown ? 8000 : 3000)
        check(`logged by another device ${ago} s ago: ${shown ? 'still shown here' : 'not repeated'}`, !!seen === shown, seen)
        await late.page.waitForTimeout(1000)
        check('… one Log row', (await rows(e.id, 'calendar_alert')).length === 1)
        await late.ctx.close()
      }
    }
    if (part === 'clock') {
      const u = await makeUser()
      const callId = await addEntry(u.id, 'Call Dmitri', now)
      const briefId = await addEntry(u.id, 'Write brief', inMin(3 * 24 * 60), 'task')
      const tracks = () => rows(u.id, 'calendar_track')
      const stops = async () => (await tracks()).filter((r) => r.metadata.action === 'stop')
      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      let down = false
      await page.route('**/api/logs', (r) =>
        down && r.request().method() === 'POST' ? r.fulfill({ status: 503, body: '{}' }) : r.fallback()
      )
      await page.goto(BASE)
      const flash = page.locator('[role=alert]', { hasText: 'CAL // FLASH' })
      await flash.waitFor({ timeout: 20000 })
      if (SHOTS) {
        await page.waitForTimeout(400)
        await flash.screenshot({ path: path.join(SHOTS, 'alert-start.png') })
      }
      await flash.getByRole('button', { name: 'START' }).click()
      const clock = page.getByText(/On clock \d\d:\d\d:\d\d/i)
      await clock.waitFor({ timeout: 10000 })
      check('alert START closes the alert and starts the clock', !(await flash.count()) && (await tracks()).length === 1)
      const t1 = await clock.innerText()
      await page.waitForTimeout(2200)
      check('clock ticks', (await clock.innerText()) !== t1, t1)
      await page.reload()
      await clock.waitFor({ timeout: 20000 })
      check('clock survives a reload', !/00:00:0[01]/.test(await clock.innerText()), await clock.innerText())

      const row = page.locator('button', { hasText: 'Write brief' }).first()
      const act = (name) => row.locator('xpath=..').getByRole('button', { name, exact: true })
      await row.click()
      await act('Start').click()
      await until(async () => (await tracks()).length === 3)
      const [first] = await stops()
      check(
        'starting another entry stops the first and logs its duration',
        first?.metadata.entryId === callId && first.metadata.sec >= 2 && /^\[TRACKED\] CALL: Call Dmitri · 00:00:\d\d · DTG /.test(first.text),
        first
      )
      await page.waitForTimeout(1500)
      check('only one clock is shown, without a Start on its row', (await clock.count()) === 1 && !(await act('Start').count()))
      if (SHOTS) await clock.locator('xpath=ancestor::div[contains(@class,"w-full")][1]').screenshot({ path: path.join(SHOTS, 'widget-clock.png') })

      down = true
      const stopBtn = page.getByRole('button', { name: 'Stop', exact: true })
      await stopBtn.click()
      await page.getByText('Not saved — retry').waitFor({ timeout: 5000 }).catch(() => {})
      check('server down: Stop says "Not saved" and the clock keeps running', (await page.getByText('Not saved — retry').isVisible()) && (await clock.isVisible()))
      down = false
      await act('Done').click()
      await until(async () => (await rows(u.id, 'calendar_status')).length === 1)
      const second = (await stops()).find((r) => r.metadata.entryId === briefId)
      check('Done stops the clock first', !!second && !(await clock.count()), await stops())
      check('"Tracked today" shows the total', await page.getByText('Tracked today').isVisible())

      // Same stop sent again (second device): the first one stands.
      const again = await post(u.token, { text: 'x', event: 'calendar_track', metadata: { ...second.metadata, sec: 99999 } })
      check('a second stop returns the first', again.body.id === second.id && (await stops()).length === 2, again)

      await page.goto(`${BASE}/log`)
      const logged = await until(async () => /TRACKED\s+00:00:\d\d/i.test(await page.locator('body').innerText()))
      check('Log shows the tracked time', logged)
      if (SHOTS && logged)
        await page.getByText('CAL-CLOCK:').first().locator('xpath=ancestor::div[3]').screenshot({ path: path.join(SHOTS, 'log-clock.png') })
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'v14') {
      const u = await makeUser()
      const day = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n, 9)
      for (let i = 1; i <= 12; i++) await addEntry(u.id, `Plan ${i}`, day(i), 'task', false)
      for (let i = 1; i <= 6; i++) await addEntry(u.id, `Late ${i}`, day(-i), 'task', false)
      const far = new Date(now.getFullYear() + 2, 0, 6, 9)
      const v = await makeUser()
      await addEntry(v.id, 'Passport', far, 'task', false)

      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      await page.goto(BASE)
      const row = (text) => page.locator('button').filter({ hasText: new RegExp(`${text}$`) })
      await row('Plan 1').first().waitFor({ timeout: 20000 })
      const more = page.getByRole('button', { name: /^\+\d+ more$/ })
      check('lists say how many rows they leave out', (await more.allInnerTexts()).join() === '+1 more,+2 more', await more.allInnerTexts())
      check('… overdue keeps the most recent, upcoming the soonest', !(await row('Late 6').count()) && !(await row('Plan 11').count()))
      await more.first().click()
      await more.first().click()
      check('… and unfold', (await row('Late 6').count()) === 1 && (await row('Plan 12').count()) === 1)
      await page.getByRole('button', { name: 'Show less' }).last().click()
      check('… and fold again', await until(async () => !(await row('Plan 12').count())))

      // Monthly and yearly through the form, on today.
      await page.getByRole('button', { name: 'Add date' }).click()
      await page.locator('button.font-bold', { hasText: new RegExp(`^[MTWFS]${now.getDate()}$`) }).click()
      for (const repeat of ['monthly', 'yearly']) {
        await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
        await page.getByRole('button', { name: /^task$/i }).click()
        await page.getByRole('button', { name: new RegExp(`^${repeat}$`, 'i') }).click()
        await page.getByPlaceholder('Add task...').fill(`Pay ${repeat}`)
        if (SHOTS && repeat === 'yearly') await page.getByPlaceholder('Add task...').locator('xpath=ancestor::div[contains(@class,"w-full")][1]').screenshot({ path: path.join(SHOTS, 'v14-form.png') })
        await page.getByRole('button', { name: 'Add', exact: true }).click()
        const saved = await until(async () => (await rows(u.id, 'calendar_entry')).find((r) => r.metadata.text === `Pay ${repeat}`))
        check(`form saves a ${repeat} entry`, saved?.metadata.repeat === repeat, saved)
        await page.getByPlaceholder('Add task...').waitFor({ state: 'detached' })
      }
      await page.getByRole('button', { name: 'Close', exact: true }).click()
      await row('Pay yearly').first().click()
      await row('Pay yearly').first().locator('xpath=..').getByRole('button', { name: 'Done', exact: true }).click()
      await page.getByRole('button', { name: /^\+\d+ more$/ }).last().click()
      const next = `${now.getFullYear() + 1}`
      check('Done moves a yearly entry to next year', await until(async () => (await row('Pay yearly').first().innerText()).includes(next)), await row('Pay yearly').allInnerTexts())
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()

      const phone = await open(browser, v, { width: 375, height: 812 })
      await phone.page.goto(BASE)
      const passport = phone.page.locator('button', { hasText: 'Passport' }).first()
      await passport.waitFor({ timeout: 20000 })
      check('phone: a date in another year shows the year', (await passport.innerText()).includes(`Jan 6, ${far.getFullYear()}`), await passport.innerText())
      check('System "Next" shows it too', await until(async () => (await phone.page.locator('body').innerText()).replace(/\s+/g, ' ').includes(`January 6, ${far.getFullYear()} — Passport`)))
      if (SHOTS) await passport.locator('xpath=ancestor::div[contains(@class,"w-full")][1]').screenshot({ path: path.join(SHOTS, 'v14-phone-year.png') })
      await phone.page.getByRole('button', { name: 'Add date' }).click()
      await phone.page.locator('button.font-bold', { hasText: new RegExp(`^[MTWFS]?${now.getDate()}$`) }).click()
      await phone.page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      const right = await phone.page.getByRole('button', { name: /^yearly$/i }).evaluate((e) => e.getBoundingClientRect().right)
      check('phone: the five repeat choices fit', right <= 375, right)
      await phone.ctx.close()
    }
    if (part === 'repeat') {
      const u = await makeUser()
      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      await page.goto(BASE)
      // Create a daily task through the form, starting today, all day.
      await page.getByRole('button', { name: 'Add date' }).click({ timeout: 20000 })
      await page.locator('button.font-bold', { hasText: new RegExp(`^[MTWFS]${now.getDate()}$`) }).click()
      await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      await page.getByRole('button', { name: /^task$/i }).click()
      await page.getByRole('button', { name: /^daily$/i }).click()
      await page.getByPlaceholder('Add task...').fill('Stretch')
      if (SHOTS) await page.getByPlaceholder('Add task...').locator('xpath=ancestor::div[contains(@class,"w-full")][1]').screenshot({ path: path.join(SHOTS, 'repeat-form.png') })
      await page.getByRole('button', { name: 'Add', exact: true }).click()
      const [series] = (await until(async () => ((await rows(u.id, 'calendar_entry')).length ? rows(u.id, 'calendar_entry') : null))) || []
      check('form saves a daily entry', series?.metadata.repeat === 'daily' && /· daily\)$/.test(series.text), series)
      await page.getByRole('button', { name: 'Close', exact: true }).click()

      const row = page.locator('button', { hasText: 'Stretch' })
      await row.first().waitFor()
      check('upcoming lists the series once', (await row.count()) === 1, await row.allInnerTexts())
      const today = dateKey(now)
      const tomorrow = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1))
      const label = (key) => new Date(`${key}T12:00:00`).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      const act = (name) => row.first().locator('xpath=..').getByRole('button', { name, exact: true })
      await row.first().click()
      if (SHOTS) await row.first().locator('xpath=ancestor::div[contains(@class,"w-full")][1]').screenshot({ path: path.join(SHOTS, 'repeat-row.png') })
      await act('Done').click()
      check('Done rolls on to the next day', await until(async () => (await row.first().innerText()).includes(label(tomorrow))), await row.allInnerTexts())
      const [st] = await rows(u.id, 'calendar_status')
      check('… and logs only that day', st?.metadata.entryId === `${series.id}#${today}` && st.metadata.status === 'done', st)

      await row.first().click()
      await act('End series').click()
      check('End series asks first', (await act('Confirm end').isVisible()) && (await rows(u.id, 'calendar_status')).length === 1)
      await act('Confirm end').click()
      check('ended series leaves the list', await until(async () => !(await row.count())))
      const end = (await rows(u.id, 'calendar_status')).find((r) => r.metadata.endFrom)
      check('… from the day it was ended on', end?.metadata.entryId === series.id && end.metadata.endFrom === tomorrow, end)
      await page.goto(`${BASE}/log`)
      check('Log shows SERIES ENDED', await until(async () => /SERIES ENDED/i.test(await page.locator('body').innerText())))
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()

      // Alerts: a timed daily entry due now, unattended for days, plus a clock left on.
      const v = await makeUser()
      const back = new Date(now.getTime() - 5 * 86400000)
      const daily = await addLog(v.id, 'calendar_entry', { date: dateKey(back), text: 'Stand-up', entryType: 'call', repeat: 'daily', time: timeKey(now) }, new Date(back.getTime() - 86400000))
      const taskId = await addEntry(v.id, 'Forgotten task', inMin(3 * 24 * 60), 'task')
      const runId = await addLog(v.id, 'calendar_track', { action: 'start', entryId: taskId, at: inMin(-300).toISOString(), text: 'Forgotten task', entryType: 'task' }, inMin(-300))
      const w = await open(browser, v, { width: 1280, height: 900 })
      await w.page.goto(BASE)
      const flash = w.page.locator('.lot-cal-in', { hasText: 'CAL // FLASH' })
      const checkCard = w.page.locator('.lot-cal-in', { hasText: 'CLOCK CHECK' })
      await flash.waitFor({ timeout: 20000 })
      await checkCard.waitFor({ timeout: 10000 })
      await w.page.waitForTimeout(400)
      check('due series: one FLASH, no pile of missed days', (await w.page.locator('.lot-cal-in').count()) === 2, await w.page.locator('.lot-cal-in').allInnerTexts())
      if (SHOTS) await checkCard.screenshot({ path: path.join(SHOTS, 'clock-check.png') })
      const alerts = (await until(async () => ((await rows(v.id, 'calendar_alert')).length === 2 ? rows(v.id, 'calendar_alert') : null))) || []
      check('both alerts are in Log, the FLASH for today only', alerts.some((r) => r.metadata.entryId === `${daily}#${today}` && r.metadata.stage === 't0') && alerts.some((r) => r.metadata.stage === 'clock' && r.metadata.rev === runId), alerts)
      await w.page.reload()
      await checkCard.waitFor({ timeout: 20000 })
      await checkCard.getByRole('button', { name: 'STOP' }).click()
      const stopped = await until(async () => (await rows(v.id, 'calendar_track')).find((r) => r.metadata.action === 'stop'))
      check('CLOCK CHECK survives a reload; STOP logs the time', stopped?.metadata.trackId === runId && stopped.metadata.sec >= 18000 && !(await checkCard.count()), stopped)
      check('… and it is logged once', (await rows(v.id, 'calendar_alert')).length === 2)
      check('no page errors', !w.page.errors.length, w.page.errors)
      await w.ctx.close()
    }
    if (part === 'series') {
      const u = await makeUser()
      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      let down = false
      await page.route('**/api/logs', (r) =>
        down && r.request().method() === 'POST' ? r.fulfill({ status: 503, body: '{}' }) : r.fallback()
      )
      await page.goto(BASE)
      // Weekly task from today, through the form.
      await page.getByRole('button', { name: 'Add date' }).click({ timeout: 20000 })
      await page.locator('button.font-bold', { hasText: new RegExp(`^[MTWFS]${now.getDate()}$`) }).click()
      await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      await page.getByRole('button', { name: /^task$/i }).click()
      await page.getByRole('button', { name: /^weekly$/i }).click()
      await page.getByPlaceholder('Add task...').fill('Review')
      await page.getByRole('button', { name: 'Add', exact: true }).click()
      const [series] = (await until(async () => ((await rows(u.id, 'calendar_entry')).length ? rows(u.id, 'calendar_entry') : null))) || []
      check('form saves a weekly entry', series?.metadata.repeat === 'weekly', series)
      await page.getByRole('button', { name: 'Close', exact: true }).click()

      const plus = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)
      const label = (d) => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
      const row = page.locator('button', { hasText: /Review|Audit/ })
      const box = row.first().locator('xpath=..')
      const act = (name) => box.getByRole('button', { name, exact: true })
      const shows = (...parts) => until(async () => { const t = await row.first().innerText().catch(() => ''); return parts.every((p) => t.includes(p)) })
      const edits = () => rows(u.id, 'calendar_edit')
      await row.first().click()
      await act('Skip day').click()
      check('Skip day rolls on to next week', await shows(label(plus(7))), await row.allInnerTexts())
      const [skip] = await rows(u.id, 'calendar_status')
      check('… and logs SKIPPED for that day only', skip?.metadata.entryId === `${series.id}#${dateKey(now)}` && skip.text.startsWith('[SKIPPED]'), skip)

      // One day: moved by a day.
      await row.first().click()
      await act('Edit').click()
      await box.getByLabel('Date', { exact: true }).fill(dateKey(plus(8)))
      await box.getByLabel('Time (optional)').fill('10:00')
      await act('Save').click()
      check('This day: moves that day only', (await shows(label(plus(8)), '10:00')) && (await edits())[0]?.metadata.entryId === `${series.id}#${dateKey(plus(7))}`, await row.allInnerTexts())

      // Whole series, first with the server down.
      if (!(await act('Edit').count())) await row.first().click()
      await act('Edit').click()
      await act('This and later').click()
      check('This and later: no date field', !(await box.getByLabel('Date', { exact: true }).count()))
      await box.getByLabel('Entry text').fill('Audit')
      await box.getByLabel('Time (optional)').fill('14:00')
      if (SHOTS) {
        await box.evaluate((e) => e.scrollIntoView({ block: 'center' })) // clear of the fixed tab bar
        await box.screenshot({ path: path.join(SHOTS, 'series-edit.png') })
      }
      down = true
      await act('Save').click()
      check('server down: form stays open with the input', await until(async () => (await box.getByText('Not saved — retry').count()) && (await box.getByLabel('Entry text').inputValue()) === 'Audit'))
      down = false
      await act('Save').click()
      check('retry saves; the moved day keeps its date', await shows(label(plus(8)), '14:00', 'Audit'), await row.allInnerTexts())
      const se = (await edits()).find((r) => r.metadata.editFrom)
      check('… as one series row in Log', (await edits()).length === 2 && se?.metadata.entryId === series.id && se.metadata.editFrom === dateKey(plus(7)) && se.text.startsWith('[SERIES AMENDED]'), se)
      if (!(await act('Done').count())) await row.first().click()
      await act('Done').click()
      check('the week after has the new text and time', await shows(label(plus(14)), '14:00', 'Audit'), await row.allInnerTexts())
      await page.goto(`${BASE}/log`)
      check('Log shows SERIES AMENDED', await until(async () => /SERIES AMENDED\s+Audit\s+from \S+ · 10:00 → 14:00/i.test(await page.locator('body').innerText())))
      if (SHOTS) await page.getByText('SERIES AMENDED').first().locator('xpath=ancestor::div[3]').screenshot({ path: path.join(SHOTS, 'log-series.png') })
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'v10') {
      const u = await makeUser()
      const start = inMin(-5 * 60)
      const taskId = await addEntry(u.id, 'Night shift', inMin(24 * 60), 'task')
      await addLog(u.id, 'calendar_track', { action: 'start', entryId: taskId, at: start.toISOString(), text: 'Night shift', entryType: 'task' }, start)
      // Opens at the next full minute that is at least 12 s away: longer than loading, unaligned with the poll.
      const at = new Date(Math.ceil((Date.now() + 12000) / 60000) * 60000)
      const flashId = await addEntry(u.id, 'On the dot', at)
      await addLog(u.id, 'calendar_alert', { entryId: flashId, stage: 't15' }, inMin(-5)) // long enough ago to stay quiet here
      const { ctx, page } = await open(browser, u, { width: 375, height: 812 })
      await page.goto(BASE)

      // Clock left running: enter when it really stopped.
      const stopAt = page.getByRole('button', { name: 'Stop at', exact: true })
      await stopAt.click({ timeout: 20000 })
      const input = page.getByLabel('Stopped at')
      const save = page.getByRole('button', { name: 'Save', exact: true })
      await input.fill(timeKey(inMin(120)))
      await save.click()
      check('Stop at: a time still ahead is refused', (await page.getByText(/^Outside \d\d:\d\d – now$/).isVisible()) && (await rows(u.id, 'calendar_track')).length === 1)
      const wide = await input.locator('xpath=..').evaluate((e) => [...e.children].filter((c) => c.getBoundingClientRect().right > innerWidth).length)
      check('phone 375px: the row fits', !wide, wide)
      await input.fill(timeKey(new Date(start.getTime() + 90 * 60000)))
      if (SHOTS) await input.locator('xpath=../..').screenshot({ path: path.join(SHOTS, 'stop-at.png') })
      await save.click()
      const stop = await until(async () => (await rows(u.id, 'calendar_track')).find((r) => r.metadata.action === 'stop'))
      check('Stop at: logs 01:30:00, not 5 hours', stop?.metadata.sec === 5400 && / · 01:30:00 · stopped at \d\d:\d\d · DTG /.test(stop.text), stop)
      check('… and the clock is gone', await until(async () => !(await page.getByText(/On clock/i).count())))

      // Reply lost after the server saved the entry: the retry must not add it twice.
      let lost = 0
      await page.route('**/api/logs', async (r) => {
        const body = r.request().postData() || ''
        // Only the entry itself: its ROUTINE alert carries the same text.
        if (!/calendar_entry/.test(body) || !/Lost reply/.test(body) || lost++) return r.fallback()
        await r.fetch()
        return r.abort()
      })
      await page.getByRole('button', { name: 'Add date' }).click()
      await page.locator('button.font-bold', { hasText: /^[MTWFS]?\d+$/ }).first().click()
      await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      const add = page.getByPlaceholder('Add note...')
      const made = async (text) => (await rows(u.id, 'calendar_entry')).filter((r) => r.metadata.text === text).length
      await add.fill('Lost reply')
      await add.press('Enter')
      await page.getByText('Not saved — retry').waitFor({ timeout: 10000 })
      check('lost reply: the entry is saved, the form asks to retry', (await made('Lost reply')) === 1)
      await add.press('Enter')
      await add.waitFor({ state: 'detached', timeout: 10000 })
      check('… the retry closes the form, still one entry', lost === 2 && (await made('Lost reply')) === 1, lost)
      // The same text again, on purpose, is a new entry.
      await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      await add.fill('Lost reply')
      await add.press('Enter')
      await add.waitFor({ state: 'detached', timeout: 10000 })
      check('adding the same text again on purpose works', (await made('Lost reply')) === 2)

      const flash = page.locator('[role=alert]', { hasText: 'On the dot' })
      await flash.waitFor({ timeout: 75000 })
      const fired = await until(async () => (await rows(u.id, 'calendar_alert')).find((r) => r.metadata.entryId === flashId && r.metadata.stage === 't0'))
      const lateMs = fired ? new Date(fired.createdAt) - at : null
      console.log(`  note  FLASH logged ${lateMs} ms after its time`)
      check('FLASH is in the Log within 1.5 s of its time', lateMs !== null && lateMs >= 0 && lateMs < 1500, lateMs)

      await page.goto(`${BASE}/log`)
      check('Log shows the corrected stop', await until(async () => /TRACKED\s+01:30:00[\s\S]*stopped at \d\d:\d\d/i.test(await page.locator('body').innerText())))
      if (SHOTS) await page.getByText('CAL-CLOCK:').first().locator('xpath=ancestor::div[3]').screenshot({ path: path.join(SHOTS, 'log-stop-at.png') })
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'v11') {
      const u = await makeUser()
      const phone = { width: 375, height: 812 }
      const at = new Date(Math.ceil((Date.now() + 3 * 3600000) / 60000) * 60000)
      const inZone = (d, timeZone) => d.toLocaleTimeString('en-GB', { timeZone, hour: '2-digit', minute: '2-digit' })
      const [ny, tokyo] = [inZone(at, 'America/New_York'), inZone(at, 'Asia/Tokyo')]
      // Written with the test machine's clock, opened in New York. The second one is due now.
      const callId = await addEntry(u.id, 'Board call', at)
      const due = inMin(-1)
      await addEntry(u.id, 'Due call', due)
      const { ctx, page } = await open(browser, u, phone, null)
      // One CDP session for both zones: Playwright's own override could not be changed later.
      const cdp = await ctx.newCDPSession(page)
      await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'America/New_York' })
      await page.goto(BASE)
      const row = page.locator('button', { hasText: 'Board call' })
      await row.waitFor({ timeout: 20000 })
      check('opened in New York: the row shows New York time', (await row.innerText()).includes(ny), [await row.innerText(), ny])
      const card = page.locator('[role=alert] .lot-cal-in', { hasText: 'Due call' })
      await card.waitFor({ timeout: 20000 })
      check('… and so does the FLASH', (await card.innerText()).includes(inZone(due, 'America/New_York')), await card.innerText())
      await card.getByRole('button', { name: 'ACK' }).click()

      const box = row.locator('xpath=..')
      await row.click()
      await box.getByRole('button', { name: 'Edit', exact: true }).click()
      check('… and the edit form', (await box.getByLabel('Time (optional)').inputValue()) === ny)
      await box.getByLabel('Entry text').fill('Board call B')
      await box.getByRole('button', { name: 'Save', exact: true }).click()
      const ed = await until(async () => (await rows(u.id, 'calendar_edit'))[0])
      check('renaming abroad does not move the call', ed?.metadata.entryId === callId && ed.metadata.at === at.toISOString() && ed.text.startsWith('[AMENDED]'), ed)

      // Time zone changes under an open tab.
      await cdp.send('Emulation.setTimezoneOverride', { timezoneId: 'Asia/Tokyo' })
      check('open tab, zone changes to Tokyo: the row follows', await until(async () => (await row.innerText()).includes(tokyo), 35000), [await row.innerText(), tokyo])
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()

      // Week total, on a pinned Wednesday.
      const w = await makeUser()
      const taskId = await addEntry(w.id, 'Report', new Date('2027-01-08T12:00:00Z'), 'task')
      const run = (from, to) =>
        addLog(w.id, 'calendar_track', { action: 'stop', trackId: randomUUID(), entryId: taskId, startedAt: from, endedAt: to, sec: 1, text: 'Report', entryType: 'task' }, new Date())
      await run('2027-01-03T09:00:00Z', '2027-01-03T14:00:00Z') // Sunday: last week
      await run('2027-01-04T09:00:00Z', '2027-01-04T11:30:00Z')
      const week = await open(browser, w, phone, 'UTC')
      await week.page.clock.setFixedTime(new Date('2027-01-06T15:00:00Z'))
      await week.page.goto(BASE)
      const line = week.page.getByText('This week', { exact: true }).locator('xpath=..')
      await line.waitFor({ timeout: 20000 })
      check('week total: 02:30:00, last Sunday left out', (await line.innerText()).includes('02:30:00') && !(await week.page.getByText('Tracked today').count()), await line.innerText())
      await run('2027-01-06T09:00:00Z', '2027-01-06T10:15:00Z')
      await week.page.reload()
      const total = line.locator('xpath=..')
      check('with today: both lines', await until(async () => /Tracked today\s+01:15:00\s+This week\s+03:45:00/.test(await total.innerText().catch(() => ''))), await total.innerText())
      if (SHOTS) await total.locator('xpath=..').screenshot({ path: path.join(SHOTS, 'week-total.png') })
      check('no page errors', !week.page.errors.length, week.page.errors)
      await week.ctx.close()
    }
    if (part === 'lead') {
      const u = await makeUser()
      // Due in 40 min: T-60 is already open, T-15 is not.
      const soon = inMin(40)
      const plain = await addEntry(u.id, 'Plain call', soon)
      const { ctx, page } = await open(browser, u, { width: 375, height: 812 })
      await page.goto(BASE)
      await page.getByRole('button', { name: 'Add date' }).click({ timeout: 20000 })
      // Near midnight on the last day of a month, that is a day of the next one.
      if (soon.getMonth() !== now.getMonth()) await page.getByRole('button', { name: '—>' }).click()
      const day = page.locator('button', { hasText: new RegExp(`^[MTWFS]?${soon.getDate()}$`) }).locator('visible=true')
      await (soon.getDate() > 15 ? day.last() : day.first()).click()
      await page.getByRole('button', { name: 'Note / Task / Call' }).locator('visible=true').click()
      await page.getByRole('button', { name: /^call$/i }).click()
      const add = page.getByPlaceholder('Add call...')
      await add.fill('Board call')
      const picker = page.getByRole('group', { name: 'Alert' })
      check('no time, no alert choice', !(await picker.count()))
      await page.getByLabel('Time (optional)').fill(timeKey(soon))
      check('a time brings the choice, T-15 preset', (await picker.getByRole('button', { name: 'T-15' }).getAttribute('aria-pressed')) === 'true')
      await picker.getByRole('button', { name: 'T-60' }).click()
      const over = await picker.evaluate((e) => [...e.children].filter((c) => c.getBoundingClientRect().right > innerWidth).length)
      check('phone 375px: the choice fits', !over, over)
      if (SHOTS) {
        const form = add.locator('xpath=ancestor::div[contains(@class,"mt-8")][1]')
        await form.evaluate((e) => e.scrollIntoView({ block: 'center' }))
        await form.screenshot({ path: path.join(SHOTS, 'lead-form.png') })
      }
      await page.getByRole('button', { name: 'Add', exact: true }).click()
      const entryRow = await until(async () => (await rows(u.id, 'calendar_entry')).find((r) => r.metadata.text === 'Board call'))
      check('entry keeps its lead', entryRow?.metadata.lead === 60, entryRow)
      const card = page.locator('.lot-cal-in', { hasText: 'Board call' })
      await card.waitFor({ timeout: 20000 })
      check('PRIORITY T-60 fires 40 min ahead', /CAL \/\/ PRIORITY/i.test(await card.innerText()) && /T-60 · CALL/i.test(await card.innerText()), await card.innerText())
      await page.waitForTimeout(400)
      if (SHOTS) await card.screenshot({ path: path.join(SHOTS, 'alert-t60.png') })
      check('… and the T-15 entry stays silent', (await page.locator('.lot-cal-in').count()) === 1)
      const [al] = (await until(async () => ((await rows(u.id, 'calendar_alert')).length ? rows(u.id, 'calendar_alert') : null))) || []
      check('Log row names T-60', al?.metadata.lead === 60 && al.text.startsWith('[PRIORITY] T-60 · CALL: Board call'), al)

      // Change only the lead of the other entry.
      await card.getByRole('button', { name: 'ACK' }).click()
      await page.getByRole('button', { name: 'Close', exact: true }).click()
      const row = page.locator('button', { hasText: 'Plain call' }).first()
      const box = row.locator('xpath=..')
      await row.click()
      await box.getByRole('button', { name: 'Edit', exact: true }).click()
      await box.getByRole('button', { name: 'T-5', exact: true }).click()
      await box.getByRole('button', { name: 'Save', exact: true }).click()
      const ed = await until(async () => (await rows(u.id, 'calendar_edit'))[0])
      check('lead-only edit saves as AMENDED', ed?.metadata.entryId === plain && ed.metadata.lead === 5 && /^\[AMENDED\].* · alert T-5 · /.test(ed.text), ed)
      check('row shows the new lead', await until(async () => (await box.innerText()).includes('CALL · T-5')), await box.innerText())
      await page.goto(`${BASE}/log`)
      const log = () => page.locator('body').innerText()
      check('Log shows the T-60 alert and the lead change', await until(async () => /PRIORITY\s+T-60/i.test(await log()) && /AMENDED\s+Plain call\s+.*alert T-5/i.test(await log())), (await log()).slice(0, 600))
      if (SHOTS) await page.getByText('PRIORITY').first().locator('xpath=ancestor::div[3]').screenshot({ path: path.join(SHOTS, 'log-t60.png') })
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'v12') {
      // Six alerts at once: four on screen, the rest counted. A phone, with system alerts on.
      const u = await makeUser()
      await addEntry(u.id, 'Water plants', now, 'note', false)
      const ids = []
      for (let i = 0; i < 6; i++) ids.push(await addEntry(u.id, `Call ${i + 1}`, inMin(-i), 'call'))
      const ctx = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, permissions: ['notifications'] })
      await ctx.addCookies([{ name: 'auth_token', value: u.token, url: BASE }])
      // Android Chrome: the constructor throws, only the service worker may notify.
      await ctx.addInitScript(() => {
        window.Notification = class {
          static permission = 'granted'
          static requestPermission = async () => 'granted'
          constructor() {
            throw new TypeError('Illegal constructor')
          }
        }
        localStorage.setItem('lot_calendar_system_alerts', '1')
      })
      // Install the worker first, so its takeover does not reload the app mid-test.
      const page = await ctx.newPage()
      page.errors = []
      page.on('pageerror', (e) => page.errors.push(e.message))
      await page.goto(`${BASE}/error.html`)
      await page.evaluate(async () => {
        const ready = new Promise((r) => navigator.serviceWorker.addEventListener('controllerchange', r))
        await navigator.serviceWorker.register('/sw.js')
        await ready
      })
      const tags = () => page.evaluate(async () => (await (await navigator.serviceWorker.getRegistration()).getNotifications()).map((n) => `${n.title} | ${n.body}`))
      await page.goto(BASE)
      const cards = page.locator('.lot-cal-in')
      const box = page.locator('[role=alert]')
      await box.getByText('CAL // FLASH').first().waitFor({ timeout: 20000 })
      check('six FLASH: four on screen, the rest counted', (await cards.count()) === 4 && /\+[23] waiting/i.test(await box.innerText()), await box.innerText())
      check('… no ROUTINE alert takes a place', !/ROUTINE/.test(await box.innerText()))
      const flashes = async () => (await tags()).filter((t) => t.includes('FLASH'))
      check('phone: system notifications raised through the service worker', await until(async () => (await flashes()).length === 6), await tags())
      check('… named like the alert', (await flashes()).some((t) => /^LOT \/\/ FLASH \/\/ T-0 \| CALL: Call 1 · \d\d:\d\d$/.test(t)), await flashes())
      await page.waitForTimeout(400)
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'cal-v12-waiting.png') })
      check('tab title names the alert', /^\(6\) FLASH · Call \d$/.test(await page.title()), await page.title())

      await page.setViewportSize({ width: 375, height: 667 })
      check('small phone: ACK ALL is on screen', await page.getByRole('button', { name: 'ACK ALL' }).evaluate((e) => e.getBoundingClientRect().bottom <= innerHeight))
      await page.setViewportSize({ width: 375, height: 812 })

      const first = (await cards.first().innerText()).match(/Call \d/)[0]
      await cards.first().getByRole('button', { name: 'ACK' }).click()
      check('ACK: the next one moves up at once', (await cards.count()) === 4 && !(await cards.allInnerTexts()).some((t) => t.includes(first)), await cards.allInnerTexts())
      check('… and its notification closes', await until(async () => (await flashes()).length === 5 && !(await flashes()).some((t) => t.includes(first))), await flashes())

      // Closed on another device: gone here too once this one looks at the feed again
      // (on focus after 30 s, otherwise the 2-minute poll).
      const other = (await cards.first().innerText()).match(/Call (\d)/)
      const remote = await post(u.token, { text: '[DONE]', event: 'calendar_status', metadata: { entryId: ids[other[1] - 1], status: 'done', text: other[0] } })
      await page.waitForTimeout(31000)
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      const synced = await until(async () => (await flashes()).length === 4 && !(await flashes()).some((t) => t.includes(other[0])))
      check('done on another device: card and notification close', remote.status === 200 && synced && !(await cards.allInnerTexts()).some((t) => t.includes(other[0])), await flashes())

      // A click on the notification brings LOT forward.
      const sw = ctx.serviceWorkers()[0]
      const clicked = await sw.evaluate(async () => {
        let focused = 0
        WindowClient.prototype.focus = async function () {
          focused++
          return this
        }
        const [notification] = await self.registration.getNotifications()
        self.dispatchEvent(new NotificationEvent('notificationclick', { notification }))
        await new Promise((r) => setTimeout(r, 500))
        return focused
      })
      check('a click on the notification focuses the LOT window', clicked === 1, clicked)

      const ackAll = page.getByRole('button', { name: 'ACK ALL' })
      if (await ackAll.count()) await ackAll.click()
      else while (await cards.count()) await cards.first().getByRole('button', { name: 'ACK' }).click()
      check('all acknowledged: no card, no notification, title restored', !(await cards.count()) && (await until(async () => !(await tags()).length)) && !/FLASH/.test(await page.title()), [await tags(), await page.title()])
      check('all six are in the Log', await until(async () => (await rows(u.id, 'calendar_alert')).filter((r) => r.metadata.stage === 't0').length === 6), (await rows(u.id, 'calendar_alert')).length)
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    } else if (part === 'waiting') {
      // Desktop: ACK ALL, and notifications blocked in the browser.
      const v = await makeUser()
      for (let i = 0; i < 6; i++) await addEntry(v.id, `Brief ${i + 1}`, inMin(-i), 'call')
      const w = await open(browser, v, { width: 1280, height: 900 })
      await w.page.addInitScript(() => {
        window.Notification = class {
          static permission = 'denied'
        }
      })
      await w.page.goto(BASE)
      const all = w.page.getByRole('button', { name: 'ACK ALL' })
      await all.waitFor({ timeout: 20000 })
      if (SHOTS) await w.page.locator('[role=alert]').screenshot({ path: path.join(SHOTS, 'cal-v12-ack-all.png') })
      await all.click()
      check('ACK ALL closes the hidden ones too', await until(async () => !(await w.page.locator('.lot-cal-in').count())))
      await w.page.reload()
      await w.page.getByRole('button', { name: 'Add date' }).click({ timeout: 20000 })
      check('… also after a reload', !(await w.page.locator('.lot-cal-in').count()))
      check('blocked in the browser: the setting says so', await w.page.getByText('System alerts: Blocked by browser').isVisible())
      check('no page errors', !w.page.errors.length, w.page.errors)
      await w.ctx.close()
    }
    if (part === 'v15') {
      const u = await makeUser()
      const make = (text, at) =>
        post(u.token, { text, event: 'calendar_entry', metadata: { date: dateKey(at), time: timeKey(at), at: at.toISOString(), text, entryType: 'call' } })
      await make('Already held', inMin(-20))
      await make('Starts now', inMin(0))
      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      await page.addInitScript(() => {
        // Chosen earlier, then reset in the browser's site settings.
        if (!sessionStorage.seeded) localStorage.setItem('lot_calendar_system_alerts', '1')
        sessionStorage.seeded = '1'
        window.__asked = 0
        window.Notification = class {
          static permission = 'default'
          static async requestPermission() {
            window.__asked++
            return (this.permission = window.__answer)
          }
          close() {}
        }
      })
      await page.goto(BASE)
      const cards = page.locator('.lot-cal-in')
      await cards.first().waitFor({ timeout: 20000 })
      check('entry for now: FLASH', /Starts now/.test(await cards.first().innerText()))
      await until(async () => (await rows(u.id, 'calendar_alert')).length)
      const logged = await rows(u.id, 'calendar_alert')
      check('entry for 20 minutes ago: no alert on screen or in the Log', (await cards.count()) === 1 && logged.length === 1 && logged[0].metadata.text === 'Starts now', logged)
      await page.getByRole('button', { name: 'Add date' }).click()
      const setting = (v) => page.getByRole('button', { name: `System alerts: ${v}` })
      check('… it is still in the list', await page.getByText('Already held').first().isVisible())
      check('permission reset in the browser: the setting says Off', await setting('Off').isVisible())
      await page.evaluate(() => (window.__answer = 'granted'))
      await setting('Off').click()
      check('one click asks again and turns it On', await until(async () => (await setting('On').isVisible()) && (await page.evaluate(() => window.__asked)) === 1, 3000))
      await setting('On').click()
      check('… and one more turns it Off', await until(() => setting('Off').isVisible(), 3000))
      await page.evaluate(() => { window.Notification.permission = 'default'; window.__answer = 'denied' })
      await setting('Off').click()
      check('refused: says Blocked at once', await until(() => setting('Blocked by browser').isVisible(), 3000))
      check('no page errors', !page.errors.length, page.errors)
      await ctx.close()
    }
    if (part === 'hidden') {
      // Playwright keeps every tab visible, so a hidden tab is simulated: the page reports itself
      // hidden, and page timers run at most once every 20 s (Chrome: once a minute after 5 min).
      const hide = (slow) => {
        window.__hidden = true
        Object.defineProperty(Document.prototype, 'hidden', { configurable: true, get: () => window.__hidden })
        Object.defineProperty(Document.prototype, 'visibilityState', { configurable: true, get: () => (window.__hidden ? 'hidden' : 'visible') })
        window.__show = () => {
          window.__hidden = false
          document.dispatchEvent(new Event('visibilitychange'))
        }
        const interval = window.setInterval
        const timeout = window.setTimeout
        if (slow) {
          window.setInterval = (fn, ms, ...a) => interval(fn, Math.max(ms || 0, 20000), ...a)
          window.setTimeout = (fn, ms, ...a) => timeout(fn, ms > 1000 ? Math.max(ms, 20000) + 5000 : ms, ...a)
        } else window.setInterval = (fn, ms, ...a) => interval(fn, ms === 120000 ? 4000 : ms, ...a) // the feed poll, sooner
      }
      const size = { width: 1280, height: 900 }
      const timing = async () => {
        const u = await makeUser()
        const at = new Date(Date.now() + 14000)
        const id = await addLog(u.id, 'calendar_entry', { date: dateKey(at), time: timeKey(at), at: at.toISOString(), text: 'On the dot', entryType: 'call', lead: 0 })
        const { ctx, page } = await open(browser, u, size)
        await page.addInitScript(hide, true)
        await page.goto(BASE)
        const row = await until(async () => (await rows(u.id, 'calendar_alert')).find((r) => r.metadata.entryId === id), 40000)
        const late = row ? new Date(row.createdAt) - at : null
        check('hidden tab, slowed timers: FLASH within 1.5 s of T-0', late !== null && late >= 0 && late < 1500, late)
        check('no page errors', !page.errors.length, page.errors)
        await ctx.close()
      }
      const sync = async () => {
        const u = await makeUser()
        const { ctx, page } = await open(browser, u, size)
        await page.addInitScript(hide, false)
        const loaded = page.waitForResponse((r) => r.url().endsWith('/api/calendar'))
        await page.goto(BASE)
        await loaded
        await page.waitForTimeout(1000)
        const id = await addEntry(u.id, 'Added on the phone', now)
        const flash = page.locator('.lot-cal-in', { hasText: 'Added on the phone' })
        const shown = await until(async () => !!(await flash.count()), 22000)
        check('hidden tab: an entry added on another device alerts here', shown)
        await addLog(u.id, 'calendar_status', { entryId: id, status: 'done', date: dateKey(now) }, new Date())
        check('… and closes when done there', shown && (await until(async () => !(await flash.count()), 22000)))
        await ctx.close()
      }
      const unseen = async () => {
        // The 08:00 alert of an all-day entry, in a time zone where it is due now.
        const h = new Date().getUTCHours()
        const offset = (12 - h + 24) % 24 > 12 ? ((12 - h + 24) % 24) - 24 : (12 - h + 24) % 24
        const zone = `Etc/GMT${offset > 0 ? '-' : '+'}${Math.abs(offset)}`
        const local = new Date(Date.now() + offset * 3600000).toISOString().slice(0, 10)
        const u = await makeUser()
        await addLog(u.id, 'calendar_entry', { date: local, text: 'All-day note', entryType: 'note' })
        const { ctx, page } = await open(browser, u, size, offset ? zone : 'UTC')
        await page.addInitScript(hide, false)
        await page.goto(BASE)
        const card = page.locator('.lot-cal-in', { hasText: 'All-day note' })
        await card.waitFor({ timeout: 20000 })
        await page.waitForTimeout(33000)
        const kept = await card.count()
        check('hidden tab: a ROUTINE alert waits until it is seen', kept === 1)
        await page.evaluate(() => window.__show())
        await page.waitForTimeout(5000)
        check('… and stays readable once the tab is opened', (await card.count()) === 1)
        check('… then leaves by itself', kept === 1 && (await until(async () => !(await card.count()), 30000)))
        await ctx.close()
      }
      await Promise.all([timing(), sync(), unseen()])
    }
    if (part === 'widgets') {
      // Other System widgets must not crash and take the Calendar down with them.
      const u = await makeUser()
      await addEntry(u.id, 'Dentist', inMin(26 * 60))
      const { ctx, page } = await open(browser, u, { width: 1280, height: 900 })
      await page.unroute(OTHER_FEEDS)
      await page.route(/\/api\/(stats|community-emotion|memory|weather|user-stats|quantum-intent)/, (r) => r.abort())
      // Slow Log feed: the state in which a render loop used to start.
      await page.route(/\/api\/logs(\?|$)/, async (r) => { await new Promise((f) => setTimeout(f, 3000)); await r.fallback() })
      const crashes = []
      page.on('console', (m) => /error boundary|Maximum update depth|Rendered (more|fewer) hooks|WidgetError|Minified React error/i.test(m.text()) && crashes.push(m.text().slice(0, 200)))
      await page.goto(BASE)
      await page.getByText('Dentist').first().waitFor({ timeout: 20000 })
      await page.waitForTimeout(6000)
      check('no widget crashes on a Usership account', !crashes.length && !page.errors.length, [...crashes, ...page.errors])
      await page.getByRole('button', { name: 'Add date' }).click()
      check('Calendar still responds', await page.getByRole('button', { name: 'Close', exact: true }).isVisible())
      await ctx.close()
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
      await phone.ctx.close()

      // Discard, at phone width.
      const q = await makeUser()
      const taskId = await addEntry(q.id, 'Forgotten task', inMin(24 * 60), 'task')
      await addLog(q.id, 'calendar_track', { action: 'start', entryId: taskId, at: inMin(-900).toISOString(), text: 'Forgotten task', entryType: 'task' })
      const small = await open(browser, q, { width: 375, height: 812 })
      await small.page.goto(BASE)
      await small.page.getByText(/On clock 15:0/i).waitFor({ timeout: 20000 })
      await small.page.getByRole('button', { name: 'Discard', exact: true }).click()
      const gone = await until(async () => !(await small.page.getByText(/On clock/i).count()))
      check('… and its CLOCK CHECK alert closes too', await until(async () => !(await small.page.locator('[role=alert]').count())))
      const [disc] = (await rows(q.id, 'calendar_track')).filter((r) => r.metadata.action === 'stop')
      check('Discard ends the clock and counts nothing', gone && disc?.metadata.discarded === true && !(await small.page.getByText('Tracked today').count()), disc)
      await small.ctx.close()
    }
  } finally {
    await browser.close()
  }
}

;(async () => {
  await db.connect()
  try {
    for (const part of PARTS) await (part === 'api' ? api() : part === 'longterm' ? longterm() : ui(part))
  } finally {
    await db.end()
  }
  console.log(`\n${total - failed}/${total} PASS`)
  process.exit(failed ? 1 : 0)
})().catch((e) => {
  console.error(e)
  process.exit(1)
})
