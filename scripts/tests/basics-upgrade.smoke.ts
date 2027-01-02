/**
 * LOT-FM-001 / UPGRADE PATH smoke — the Month 2 EXIT in a real browser.
 *
 * Loads the real app bundle (dist/client/js/app.js) at /basics in headless
 * Chromium. Every /api call is answered in-process: /api/me returns a
 * Usership operator (S-2 admin, so the dispatch queue renders); /api/basics/*
 * is answered by the SAME shared engine the server route uses
 * (applyEvent / validateRoster / normalizeRecord / nextIssueCard), mirroring
 * src/server/routes/basics.ts line for line. No DB, no network.
 *
 * Asserts, by clicking the UI:
 *   1. USERSHIP baseline: NOT ON STRENGTH, UPGRADE visible.
 *   2. UPGRADE -> PENDING: roster intake renders.
 *   3. Empty roster rejected with field errors; state stays PENDING.
 *   4. Valid roster -> ON STRENGTH, billing LEDGERED USD 100.00, NEXT ISSUE set.
 *   5. Reload: state rehydrates from GET /api/basics (persisted record).
 *   6. S-2 DISPATCH with tracking -> STEADY STATE, NEXT ISSUE advances 1 month.
 *   7. STAND DOWN -> CONFIRM: back to USERSHIP / AI, ration dropped, billing CANCELLED.
 *   8. Phone 390px: no horizontal scroll. Zero page errors throughout.
 *
 * Run after `npm run client:build`:  npm run basics:upgrade-smoke
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import type { Page } from 'playwright'
import {
  amendRoster, applyEvent, baselineState, confirmPayment, correctTracking, normalizeRecord, setHolds, shippedRows, voidPayment, validateRoster, addMonth,
  type BasicRecord, type RationEvent,
} from '../../src/shared/basics/engine.ts'
import { nextIssueCard } from '../../src/shared/basics/card.ts'

// Playwright is resolved via require (global install / NODE_PATH), as in basics-open-tab.smoke.cjs.
const { chromium } = createRequire(import.meta.url)('playwright') as typeof import('playwright')

const ROOT = path.resolve(import.meta.dirname, '../../dist/client')
const PUBLIC = path.resolve(import.meta.dirname, '../../public')
const HTML =
  '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<link rel="stylesheet" href="/css/index.css"></head><body><div id="root"></div>' +
  '<script type="module" src="/js/app.js"></script></body></html>'
const TYPES: Record<string, string> = { '.js': 'text/javascript', '.css': 'text/css' }

let failed = 0
const fail = (m: string) => { console.error('basics-upgrade: FAIL ' + m); failed++ }
const step = (m: string) => console.log('  ok  ' + m)

// ── in-process stand-in for src/server/routes/basics.ts ─────────────────────
const USER_ID = '00000000-basic-smoke-0000-000000000001'
const user = {
  id: USER_ID, firstName: 'SMOKE', lastName: 'OPERATOR', email: 'smoke@example.invalid',
  tags: ['Usership'], isAdmin: true, metadata: {} as Record<string, unknown>,
  timeChime: false,
}
let stored: Partial<BasicRecord> | null = null
let clock = new Date()
const load = (): BasicRecord => normalizeRecord(stored, baselineState(true))
const view = (r: BasicRecord) => ({ basic: r, card: nextIssueCard(r) })

let extraRows: any[] = [] // more operators in the S-2 queue
let down = false // simulate a failing Basics API
const api = (method: string, url: string, body: any): [number, unknown] => {
  if (down && url.startsWith('/api/basics')) return [500, { error: 'x' }]
  if (url === '/api/me') return [200, user]
  if (url === '/api/basics' && method === 'GET') return [200, view(load())]
  const ev: Record<string, RationEvent> = {
    '/api/basics/upgrade': 'UPGRADE',
    '/api/basics/roster': 'ROSTER_COMPLETE',
    '/api/basics/stand-down': 'STAND_DOWN',
  }
  if (method === 'POST' && ev[url]) {
    const rec = load()
    let roster
    if (ev[url] === 'ROSTER_COMPLETE') {
      const v = validateRoster(body ?? {}, clock)
      if (!v.ok) return [400, { ok: false, errors: v.errors }]
      roster = v.roster
    }
    const r = applyEvent(rec, ev[url], { now: clock, hasUsership: true, roster })
    if (!r.ok) return [409, { ok: false, error: r.error, ...view(rec) }]
    stored = r.record
    return [200, { ok: true, ...view(r.record) }]
  }
  if (url === '/api/basics/roster/amend' && method === 'POST') {
    const a = amendRoster(load(), body ?? {}, clock)
    if (!a.ok) return [400, { ok: false, errors: a.errors }]
    stored = a.record
    return [200, { ok: true, ...view(a.record) }]
  }
  if (url === '/api/basics/admin/queue') {
    const r = load()
    if (r.state !== 'ON_STRENGTH' && r.state !== 'STEADY_STATE') return [200, []]
    const today = clock.toISOString().slice(0, 10)
    return [200, [{ userId: USER_ID, issue: r.issuesDispatched + 1, rosterRev: r.rosterRev, nextIssue: r.nextIssue,
      due: !!r.nextIssue && r.nextIssue <= today, lapsed: !user.tags.length && !r.finalIssue, paid: r.paid, finalIssue: r.finalIssue, unsized: !r.roster?.sizing, holds: r.roster?.holds ?? [], card: nextIssueCard(r) },
      ...extraRows]]
  }
  if (url === '/api/basics/admin/dispatch' && method === 'POST') {
    const r = applyEvent(load(), 'ISSUE_DISPATCHED', { now: clock, hasUsership: true, issue: body?.issue, tracking: body?.tracking, payment: body?.payment, rosterRev: body?.rosterRev })
    if (!r.ok) return [409, { ok: false, error: r.error }]
    stored = r.record
    return [200, { ok: true, basic: r.record }]
  }
  if (url === '/api/basics/admin/payment' && method === 'POST') {
    const r = body?.void === true ? voidPayment(load(), body?.issue, clock) : confirmPayment(load(), body?.payment, body?.issue, clock)
    if (!r.ok) return [409, { ok: false, error: r.error }]
    stored = r.record
    return [200, { ok: true, basic: r.record }]
  }
  if (url === '/api/basics/admin/holds' && method === 'POST') {
    const r = setHolds(load(), body?.holds, body?.rosterRev, clock)
    if (!r.ok) return [409, { ok: false, error: r.error }]
    stored = r.record
    return [200, { ok: true, basic: r.record }]
  }
  if (url === '/api/basics/admin/shipped') return [200, shippedRows([{ userId: USER_ID, record: load() }])]
  if (url === '/api/basics/admin/tracking' && method === 'POST') {
    const r = correctTracking(load(), body?.issue, body?.was, body?.tracking, clock)
    if (!r.ok) return [409, { ok: false, error: r.error }]
    stored = r.record
    return [200, { ok: true, basic: r.record }]
  }
  // Everything else the shell touches on boot (weather, memory, sync, ...):
  // answer empty so the app shell renders. Not under test here.
  return [200, {}]
}

const srv = http.createServer((req, res) => {
  const u = (req.url || '/').split('?')[0]
  if (u === '/basics' || u === '/') { res.setHeader('content-type', 'text/html'); return res.end(HTML) }
  if (u === '/api/sync') { res.statusCode = 204; return res.end() }
  if (u.startsWith('/api/')) {
    let raw = ''
    req.on('data', (c) => (raw += c))
    req.on('end', () => {
      let body: any = undefined
      try { body = raw ? JSON.parse(raw) : undefined } catch {}
      const [code, payload] = api(req.method || 'GET', u, body)
      res.statusCode = code
      res.setHeader('content-type', 'application/json')
      res.end(JSON.stringify(payload))
    })
    return
  }
  const root = u.startsWith('/fonts/') ? PUBLIC : ROOT
  const f = path.join(root, path.normalize(u))
  if (f.startsWith(root) && fs.existsSync(f) && fs.statSync(f).isFile()) {
    res.setHeader('content-type', TYPES[path.extname(f)] || 'application/octet-stream')
    return res.end(fs.readFileSync(f))
  }
  res.statusCode = 404; res.end()
})

const btn = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const body = (page: Page) => page.innerText('body')
const expectText = async (page: Page, s: string, label: string) => {
  try { await page.getByText(s, { exact: false }).first().waitFor({ timeout: 5000 }); step(label) }
  catch { fail(`${label} — "${s}" not shown`) }
}

srv.listen(0, async () => {
  const base = `http://localhost:${(srv.address() as any).port}`
  const browser = await chromium.launch()
  const pageErrors: string[] = []
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    page.on('pageerror', (e) => pageErrors.push(e.message))
    await page.goto(base + '/basics')

    // 1. baseline
    await expectText(page, 'NOT ON STRENGTH', '1 USERSHIP baseline: NOT ON STRENGTH')
    try { await btn(page, 'UPGRADE → BASIC').waitFor({ timeout: 5000 }); step('1 UPGRADE control offered') }
    catch { fail('1 UPGRADE control missing') }

    // 2. upgrade
    await btn(page, 'UPGRADE → BASIC').click()
    await expectText(page, 'ROSTER INTAKE', '2 UPGRADE -> PENDING, roster intake shown')

    // 2b. the AI plan lapses while PENDING
    user.tags = []
    await page.reload()
    await expectText(page, 'PENDING — USERSHIP / AI LAPSED', '2b lapsed while PENDING: status line says so')
    user.tags = ['Usership']
    await page.reload()
    await expectText(page, 'PENDING — ROSTER INTAKE REQUIRED', '2b Usership back: intake resumes')

    // 3. empty roster rejected
    await btn(page, 'CONFIRM — ON STRENGTH').click()
    await page.waitForTimeout(300)
    if (!/^! /m.test(await body(page))) fail('3 empty roster: no field errors shown')
    else if (load().state !== 'PENDING') fail(`3 empty roster changed state to ${load().state}`)
    else step('3 empty roster rejected, state PENDING')

    // 3b. the form is left open past month end: the refusal names a valid date and the form offers it
    {
      const late = await browser.newPage()
      await late.goto(base + '/basics')
      const field = late.getByLabel('FIRST ISSUE (YYYY-MM-01)', { exact: true })
      const shown = await field.inputValue() // the earliest date today
      const earliest = addMonth(shown)
      clock = new Date(shown + 'T00:10:00Z')
      await late.clock.setFixedTime(clock)
      await btn(late, 'CONFIRM — ON STRENGTH').click()
      await expectText(late, `FIRST ISSUE: NO EARLIER THAN ${earliest}`, '3b month rolled over: refusal names the earliest date')
      if ((await field.inputValue()) !== earliest) fail(`3b form still offers ${await field.inputValue()}`)
      else step('3b form offers the new earliest date')
      await late.close()
      clock = new Date()
    }

    // 4. valid roster
    await page.getByLabel('NAME', { exact: true }).fill('Smoke Operator')
    await page.getByLabel('ADDRESS 1', { exact: true }).fill('1 Main St')
    await page.getByLabel('ADDRESS 2', { exact: true }).fill('Apt 4')
    await page.getByLabel('CITY', { exact: true }).fill('Austin')
    await page.getByLabel('STATE (US)', { exact: true }).fill('TX')
    await page.getByLabel('ZIP', { exact: true }).fill('78701')
    for (const [k, v] of [['TEE', 'L'], ['BRIEF', 'M'], ['SOCK', 'XL']])
      await page.getByRole('group', { name: `SIZE ${k}` }).getByRole('button', { name: v, exact: true }).click()
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-roster.png'), fullPage: true })
    await btn(page, 'CONFIRM — ON STRENGTH').click()
    await expectText(page, 'ON STRENGTH — FIRST ISSUE PENDING', '4 roster -> ON STRENGTH')
    const t4 = await body(page)
    if (!/1 main st, apt 4, austin tx 78701/i.test(t4)) fail('4 SHIP TO omits part of the address')
    else step('4 SHIP TO shows the whole address')
    if (!t4.includes('USD 100.00 / MO — LEDGERED')) fail('4 billing line not LEDGERED USD 100.00')
    if (!t4.includes('2 PR XL') || !t4.includes('1 EA M')) fail('4 sizes missing from the manifest card')
    else step('4 sizes on roster and card')
    const first = load().nextIssue
    if (!first || !t4.includes(first)) fail(`4 NEXT ISSUE ${first} not shown`)
    else step(`4 billing LEDGERED USD 100.00, NEXT ISSUE ${first}`)

    // 5. reload rehydrates
    await page.reload()
    await expectText(page, 'ON STRENGTH — FIRST ISSUE PENDING', '5 reload: state rehydrated from GET /api/basics')

    // 5b. amend roster: form is prefilled, one size changes, card is recut
    await btn(page, 'AMEND ROSTER').click()
    if ((await page.getByLabel('ADDRESS 1', { exact: true }).inputValue()) !== '1 Main St') fail('5b amend form not prefilled')
    await page.getByRole('group', { name: 'SIZE SOCK' }).getByRole('button', { name: 'S', exact: true }).click()
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-amend.png'), fullPage: true })
    await btn(page, 'CONFIRM AMENDMENT').click()
    await expectText(page, 'SOCK XL TO S', '5b AMEND ROSTER: change logged')
    if (!(await body(page)).includes('ROSTER REV 02') || load().roster?.sizing?.sock !== 'S') fail('5b card not recut')
    else step('5b card recut at ROSTER REV 02')

    // 5c. a failed read must never look like NOT ON STRENGTH or an empty queue
    down = true
    await page.reload()
    await expectText(page, 'QUEUE NOT READ', '5c API down: queue says NOT READ')
    await expectText(page, 'RECORD NOT READ', '5c API down: operator record says NOT READ')
    const t5 = await body(page)
    if (t5.includes('NOT ON STRENGTH') || t5.includes('NO OPERATORS ON STRENGTH')) fail('5c failed read shown as empty state')
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-down.png') })
    down = false
    await btn(page, 'RETRY RECORD').click()
    await btn(page, 'RETRY QUEUE').click()
    await expectText(page, 'ON STRENGTH — FIRST ISSUE PENDING', '5c RETRY recovers the record')
    await btn(page, 'DISPATCH').waitFor({ timeout: 5000 })
    if ((await body(page)).includes('NOT READ')) fail('5c NOT READ still shown after recovery')

    // 6. S-2 dispatch on the due date
    clock = new Date(first + 'T12:00:00Z')
    // Usership lapsed: operator sees the hold, S-2 cannot press DISPATCH.
    user.tags = []
    await page.reload()
    await expectText(page, 'ISSUE HELD — USERSHIP / AI LAPSED', '6 lapsed Usership: operator sees ISSUE HELD')
    await expectText(page, 'USERSHIP LAPSED, DO NOT SHIP', '6 lapsed Usership: queue says DO NOT SHIP')
    if (await btn(page, 'DISPATCH').isEnabled()) fail('6 DISPATCH enabled for a lapsed operator')
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-lapsed.png'), fullPage: true })
    user.tags = ['Usership']

    // 6p. PRINT: due cards only, one per page, nothing else on the paper
    const row = { userId: USER_ID, issue: 1, rosterRev: 1, nextIssue: first, due: true, lapsed: false, unsized: false, paid: null, finalIssue: false, holds: [] }
    const mine = nextIssueCard(load())!
    extraRows = [
      { ...row, userId: '2', card: mine.replace('SMOKE OPERATOR', 'SECOND <B>OPERATOR') },
      { ...row, userId: '3', lapsed: true, card: 'LAPSED CARD' },
      { ...row, userId: '4', unsized: true, card: 'UNSIZED CARD' },
      { ...row, userId: '5', due: false, card: 'EARLY CARD' },
    ]
    await page.reload()
    await expectText(page, 'SIZES NOT ON ROSTER, DO NOT PACK', '6p unsized roster held in the queue')
    await page.evaluate(() => { (window as any).prints = 0; window.print = () => { (window as any).prints++ } })
    await btn(page, 'PRINT DUE CARDS (2)').click()
    await page.waitForFunction(() => (window as any).prints === 1)
    await page.emulateMedia({ media: 'print' })
    const paper = await page.innerText('body')
    if (!paper.includes('SMOKE OPERATOR') || !paper.includes('SECOND <B>OPERATOR')) fail('6p due card missing from paper')
    if (/LAPSED CARD|UNSIZED CARD|EARLY CARD|DISPATCH|DOCTRINE|UPGRADE/.test(paper)) fail('6p something other than due cards on paper')
    // 4in less two 0.2in margins = 345.6 CSS px
    const wide = await page.evaluate(() => {
      const r = document.createRange(); r.selectNodeContents(document.querySelector('#ration-print pre')!)
      return r.getBoundingClientRect().width
    })
    if (!(wide > 0 && wide <= 345.6)) fail(`6p card is ${wide}px wide, over a 4in label`)
    for (const [size, opt] of [['4x6', { width: '4in', height: '6in' }], ['Letter', { format: 'Letter' }]] as const) {
      if (size === 'Letter') { // page.pdf() fires a real afterprint, which cleared the first sheet
        await page.emulateMedia({ media: null })
        await btn(page, 'PRINT DUE CARDS (2)').click()
        await page.waitForFunction(() => (window as any).prints === 2)
      }
      const pdf = await page.pdf({ ...opt, margin: { top: '0.2in', bottom: '0.2in', left: '0.2in', right: '0.2in' }, path: path.resolve(import.meta.dirname, `../../dist/basics-cards-${size}.pdf`) })
      const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page\b/g) || []).length
      if (pages !== 2) fail(`6p ${size}: ${pages} pages for 2 cards`)
      else step(`6p ${size}: 2 due cards, 2 pages`)
    }
    await page.emulateMedia({ media: null })
    if (await page.locator('#ration-print').count()) fail('6p print sheet left in the page')
    else step('6p print sheet removed after printing')
    extraRows = []

    await page.reload()
    await expectText(page, '— DUE', '6a dispatch queue shows issue 01 DUE')
    // HOLDS: a bad line is refused and stays typed; a typed list blocks DISPATCH until it is set
    const holds = page.getByLabel('HOLD LINES')
    await holds.fill('5')
    await btn(page, 'SET HOLDS').click()
    await expectText(page, 'NOT A LINE NO.', '6h bad hold line refused')
    if ((await holds.inputValue()) !== '5') fail('6h typed hold lost on refusal')
    await holds.fill('005')
    await page.getByPlaceholder('TRACKING').fill('1Z999SMOKE01')
    await btn(page, 'DISPATCH').click()
    await expectText(page, 'HOLDS TYPED, NOT SET', '6h unset hold blocks DISPATCH')
    await btn(page, 'SET HOLDS').click()
    await expectText(page, 'LINES 005 — NOT ISSUED', '6h hold set, operator sees it without reload')
    if (!/PASTE, TOOTH, TUBE +HOLD/.test(nextIssueCard(load())!)) fail('6h card does not print HOLD')
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-holds.png'), fullPage: true })
    await btn(page, 'DISPATCH').click()
    await expectText(page, 'PAYMENT REF REQUIRED: DO NOT SHIP UNPAID', '6a unpaid issue refused')
    if (load().issuesDispatched !== 0) fail('6 unpaid issue dispatched')
    await page.getByPlaceholder('PAYMENT REF').fill('in_smoke01')
    await page.setViewportSize({ width: 390, height: 844 })
    const qw = await page.evaluate(() => document.documentElement.scrollWidth)
    if (qw > 390) fail(`6 phone queue horizontal scroll ${qw}>390`)
    await btn(page, 'DISPATCH').scrollIntoViewIfNeeded()
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-queue-phone.png') })
    await page.setViewportSize({ width: 1280, height: 900 })
    // The operator amends after S-2's screen loaded: the stale card must be refused, then re-read.
    const a = amendRoster(load(), { shipping: load().roster!.shipping, sizing: { ...load().roster!.sizing!, tee: 'XL' } }, clock)
    if (a.ok) stored = a.record; else fail('6 amend setup')
    await btn(page, 'DISPATCH').click()
    await expectText(page, 'ROSTER CHANGED', '6a stale card refused')
    if (load().issuesDispatched !== 0) fail('6 stale card dispatched')
    await page.getByText('ROSTER REV 04').first().waitFor({ timeout: 5000 })
    await btn(page, 'DISPATCH').click()
    await expectText(page, 'DISPATCHED', '6b DISPATCH accepted')
    // No reload: operator view must re-read after S-2 dispatch (F2, SR-20261201).
    await expectText(page, 'STEADY STATE', '6c operator -> STEADY STATE without reload')
    if (load().dispatches[0]?.payment !== 'IN_SMOKE01') fail('6 payment ref not recorded')
    if (await page.getByPlaceholder('PAYMENT REF').inputValue() !== '') fail('6 payment ref carried into the next issue')
    const t6 = await body(page)
    if (load().nextIssue !== addMonth(first!)) fail(`6 NEXT ISSUE ${load().nextIssue} != ${addMonth(first!)}`)
    else if (!t6.includes('1Z999SMOKE01')) fail('6 tracking missing from ISSUE LOG')
    else step(`6d NEXT ISSUE advanced to ${load().nextIssue}, tracking logged`)

    // 7. stand down
    await btn(page, 'STAND DOWN').click()
    await expectText(page, 'OFF STRENGTH. AI PLAN RETAINED.', '7a STAND DOWN asks for confirmation')
    await btn(page, 'CONFIRM').click()
    await expectText(page, 'NOT ON STRENGTH', '7b STAND DOWN -> USERSHIP / AI')
    const rec = load()
    if (rec.state !== 'USERSHIP' || rec.billing.status !== 'CANCELLED' || rec.roster !== null)
      fail(`7 record after STAND DOWN: ${rec.state} / ${rec.billing.status} / roster ${rec.roster ? 'kept' : 'dropped'}`)
    else step('7c ration dropped, billing CANCELLED, AI plan retained')
    try { await btn(page, 'UPGRADE → BASIC').waitFor({ timeout: 5000 }); step('7d UPGRADE offered again') }
    catch { fail('7 UPGRADE not offered again after STAND DOWN') }
    // No reload: S-2 queue must drop the stood-down operator (F1, SR-20261201).
    await expectText(page, 'NO OPERATORS ON STRENGTH', '7e S-2 queue cleared without reload')

    // 7f. §6.4: paid, then STAND DOWN. The box ships first, then OFF STRENGTH.
    const re = applyEvent({ ...load(), state: 'PENDING' }, 'ROSTER_COMPLETE', { now: clock, hasUsership: true,
      roster: (validateRoster({ shipping: { name: 'Smoke Operator', line1: '1 Main St', city: 'Austin', region: 'TX', postal: '78701' },
        sizing: { tee: 'L', brief: 'M', sock: 'XL' }, cadenceStart: addMonth(first!) }, clock) as any).roster })
    if (re.ok) stored = re.record; else fail('7f setup')
    clock = new Date(addMonth(first!) + 'T12:00:00Z')
    await page.reload()
    await page.getByPlaceholder('PAYMENT REF').fill('in_typo')
    await btn(page, 'CONFIRM PAYMENT').click()
    await expectText(page, 'PAID IN_TYPO', '7f payment confirmed ahead of dispatch')
    await btn(page, 'VOID PAYMENT').click()
    await page.getByPlaceholder('PAYMENT REF').fill('in_final')
    await btn(page, 'CONFIRM PAYMENT').click()
    await expectText(page, 'PAID IN_FINAL', '7f typo voided, right payment confirmed')
    await btn(page, 'STAND DOWN').click()
    await expectText(page, 'PAID ISSUE 01 SHIPS', '7f confirmation says the paid issue ships first')
    await btn(page, 'CONFIRM').click()
    await expectText(page, 'STANDING DOWN — FINAL ISSUE SHIPS', '7f operator sees STANDING DOWN')
    await expectText(page, '— FINAL ISSUE', '7f S-2 queue keeps the box, marked FINAL ISSUE')
    if (await btn(page, 'STAND DOWN').count()) fail('7f STAND DOWN offered twice')
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-final.png'), fullPage: true })
    await page.setViewportSize({ width: 390, height: 844 })
    const fw = await page.evaluate(() => document.documentElement.scrollWidth)
    if (fw > 390) fail(`7f phone horizontal scroll ${fw}>390`)
    await page.setViewportSize({ width: 1280, height: 900 })
    await page.getByPlaceholder('TRACKING').fill('1Z999FINAL')
    await btn(page, 'DISPATCH').click()
    await expectText(page, 'NO OPERATORS ON STRENGTH', '7f final box dispatched, queue cleared')
    await expectText(page, '1Z999FINAL', '7f operator still sees the tracking number')
    if (load().state !== 'USERSHIP' || load().roster) fail('7f stand-down not completed by the final dispatch')

    // 7g. the final box went out under a wrong number; its operator is already off the queue
    await btn(page, 'CORRECT').click()
    const fix = page.getByLabel('CORRECT TRACKING')
    if ((await fix.inputValue()) !== '1Z999FINAL') fail('7g number not prefilled')
    await fix.fill(' ')
    await btn(page, 'SET TRACKING').click()
    await expectText(page, 'TRACKING REQUIRED', '7g blank number refused')
    await fix.fill('1Z999FIXED')
    await btn(page, 'SET TRACKING').click()
    await expectText(page, 'ISSUE 1 1Z999FIXED', '7g final box corrected, operator log shows it without reload')
    if (load().dispatches[0]?.tracking !== '1Z999FIXED' || load().state !== 'USERSHIP') fail('7g correction not stored cleanly')
    // Entries that share a timestamp must each show once: no ghost rows
    const shown = ((await body(page)).match(/PAYMENT CONFIRMED/g) || []).length
    const kept = load().issueLog.slice(-12).filter((e) => e.event === 'PAYMENT_CONFIRMED').length
    if (shown !== kept) fail(`7g issue log shows ${shown} PAYMENT CONFIRMED rows, record has ${kept}`)
    else step('7g issue log rows match the record')
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-dispatched.png'), fullPage: true })
    await btn(page, 'CORRECT').click() // leave the form open for the phone width check

    // 8. phone width
    await page.setViewportSize({ width: 390, height: 844 })
    await page.waitForTimeout(200)
    const sw = await page.evaluate(() => document.documentElement.scrollWidth)
    if (sw > 390) fail(`8 phone horizontal scroll ${sw}>390`)
    else step(`8 phone 390px scrollW ${sw}`)
    await page.screenshot({ path: path.resolve(import.meta.dirname, '../../dist/basics-upgrade-phone.png'), fullPage: true })

    if (pageErrors.length) fail(`page errors ${JSON.stringify(pageErrors)}`)
  } catch (e: any) {
    fail(e.message)
  }
  await browser.close()
  srv.close()
  if (failed) process.exit(1)
  console.log('basics-upgrade: ALL PASS')
})
