/**
 * LOT-FM-001 / BASIC — LIVE test: the real built server on a real Postgres.
 *
 * Starts a throwaway Postgres cluster in a temp dir, runs migrations/*.cjs,
 * seeds two operators with sessions, starts dist/server, then drives the HTTP
 * API: public ledger, auth gates, UPGRADE -> roster -> dispatch -> STAND DOWN,
 * persistence across a server restart, and that no member metadata reaches the log.
 * Never touches a configured database: every DB_* value is set here.
 *
 * Run after `npm run build`:  npm run basics:live
 * Needs Postgres server binaries (PG_BIN, default /usr/lib/postgresql/16/bin).
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { execFileSync, spawn, type ChildProcess } from 'node:child_process'
import { Sequelize } from 'sequelize'
import { Umzug, SequelizeStorage } from 'umzug'

const ROOT = path.resolve(import.meta.dirname, '../..')
const BIN = process.env.PG_BIN || '/usr/lib/postgresql/16/bin'
const PG_PORT = 20000 + (process.pid % 10000) * 2 // even: two runs never share a port
const PORT = PG_PORT + 1
const BASE = `http://127.0.0.1:${PORT}`
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lot-basics-pg-'))
const step = (m: string) => console.log('  ok  ' + m)

// Postgres refuses to run as root; drop to the postgres user when we are root.
const root = process.getuid?.() === 0
const pg = (cmd: string, args: string[]) =>
  root
    ? execFileSync('runuser', ['-u', 'postgres', '--', path.join(BIN, cmd), ...args], { cwd: '/', stdio: 'ignore' })
    : execFileSync(path.join(BIN, cmd), args, { stdio: 'ignore' })

let server: ChildProcess | null = null
let serverLog = ''
const startServer = async () => {
  server = spawn('node', ['dist/server/server/index.js'], {
    cwd: ROOT,
    // Explicit env only: no real credentials or API keys reach this process.
    env: {
      PATH: process.env.PATH, HOME: process.env.HOME, NODE_ENV: 'production', PORT: String(PORT), APP_HOST: BASE,
      DB_HOST: '127.0.0.1', DB_PORT: String(PG_PORT), DB_NAME: 'postgres', DB_USER: 'postgres',
      DB_PASSWORD: 'local-only', DB_SSL: 'false', JWT_SECRET: 'local-test-only-local-test-only-0000',
      ADMIN_EMAILS: 's2@example.invalid',
    },
  })
  server.stdout!.on('data', (d) => (serverLog += d))
  server.stderr!.on('data', (d) => (serverLog += d))
  for (let i = 0; i < 100; i++) {
    if (await fetch(BASE + '/health').then((r) => r.ok, () => false)) return
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error('server did not start:\n' + serverLog.slice(-3000))
}
const stopServer = async () => {
  if (!server || server.exitCode !== null) return
  const gone = new Promise((r) => server!.once('exit', r))
  server.kill('SIGKILL')
  await gone
}

const call = async (method: string, url: string, token?: string, body?: unknown) => {
  const res = await fetch(BASE + url, {
    method,
    redirect: 'manual',
    headers: {
      ...(token ? { cookie: `auth_token=${token}` } : {}),
      ...(body !== undefined ? { 'content-type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let json: any = null
  try { json = JSON.parse(text) } catch {}
  return { status: res.status, text, json }
}

let db: Sequelize | null = null
try {
  if (root) execFileSync('chown', ['postgres', dir])
  pg('initdb', ['-D', dir + '/data', '-U', 'postgres', '-A', 'trust'])
  pg('pg_ctl', ['-D', dir + '/data', '-w', '-l', dir + '/pg.log', '-o', `-p ${PG_PORT} -k ${dir} -c listen_addresses=127.0.0.1`, 'start'])
  db = new Sequelize(`postgres://postgres@127.0.0.1:${PG_PORT}/postgres`, { logging: false })
  await new Umzug({
    migrations: { glob: path.join(ROOT, 'migrations/*.cjs') },
    context: db.getQueryInterface(),
    storage: new SequelizeStorage({ sequelize: db }),
    logger: undefined,
  }).up()
  step('migrations applied to an empty Postgres')

  const seed = async (email: string, tags: string[], metadata: object) => {
    const id = randomUUID(), token = randomUUID()
    await db!.query(
      `INSERT INTO users (id, email, "firstName", tags, metadata, "createdAt", "updatedAt", "joinedAt")
       VALUES (:id, :email, 'TEST', ARRAY[:tags]::varchar[], :meta, now(), now(), now())`,
      { replacements: { id, email, tags, meta: JSON.stringify(metadata) } })
    await db!.query(
      `INSERT INTO sessions (token, "userId", "createdAt", "expiresAt") VALUES (:token, :id, now(), now() + interval '1 day')`,
      { replacements: { token, id } })
    return { id, token }
  }
  const op = await seed('op@example.invalid', ['Usership'], { theme: 'keep-me', privacy: { isPublicProfile: true } })
  const free = await seed('free@example.invalid', ['none'], {})
  const s2 = await seed('s2@example.invalid', ['none'], {})
  await startServer()

  // Month 1 EXIT: a stranger reads the ledger
  const open = await call('GET', '/api/public/basics')
  assert.equal(open.status, 200); assert.equal(open.json.manifest.length, 23)
  assert(!/cogs|cents|margin|supplier/i.test(open.text), 'COGS leak')
  assert((await call('GET', '/open-tab')).text.includes('/js/open-tab.js'))
  const font = await fetch(BASE + '/fonts/LiberationMono-Bold.ttf')
  assert.equal(font.status, 200); assert.equal((await font.arrayBuffer()).byteLength, fs.statSync(path.join(ROOT, 'public/fonts/LiberationMono-Bold.ttf')).size)
  assert.equal((await call('GET', '/basics', op.token)).status, 200)
  step('OPEN TAB: public JSON + page, no session, no COGS')

  // gates
  assert.equal((await call('GET', '/api/basics')).status, 401)
  assert.equal((await call('POST', '/api/basics/upgrade', free.token, {})).status, 409)
  for (const u of ['queue', 'envelope']) assert.equal((await call('GET', '/api/basics/admin/' + u, op.token)).status, 403)
  assert.equal((await call('POST', '/api/basics/admin/dispatch', op.token, { userId: op.id, tracking: 'X' })).status, 403)
  step('gates: stranger 401, no Usership 409, non-admin 403')

  // Month 2 EXIT: ON STRENGTH and back OFF
  assert.equal((await call('POST', '/api/basics/upgrade', op.token, {})).json.basic.state, 'PENDING')
  const shipping = { name: 'Test Operator', line1: '77 Leakcheck Road', city: 'Austin', region: 'TX', postal: '78701' }
  const d = new Date()
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString().slice(0, 10)
  const unsized = await call('POST', '/api/basics/roster', op.token, { shipping, cadenceStart: start })
  assert.equal(unsized.status, 400); assert.equal(unsized.json.errors.length, 3)
  const on = await call('POST', '/api/basics/roster', op.token,
    { shipping, sizing: { tee: 'L', brief: 'M', sock: 'XL' }, cadenceStart: start })
  assert.equal(on.json.basic.state, 'ON_STRENGTH'); assert(on.json.card.includes('2 PR XL'))
  step('UPGRADE -> roster (unsized rejected) -> ON STRENGTH')

  await stopServer(); await startServer()
  const back = await call('GET', '/api/basics', op.token)
  assert.equal(back.json.basic.state, 'ON_STRENGTH'); assert.deepEqual(back.json.basic.roster.sizing, { tee: 'L', brief: 'M', sock: 'XL' })
  step('record survives a server restart')

  // AMEND ROSTER: gate, validation, persistence
  const amend = (token: string | undefined, body: unknown) => call('POST', '/api/basics/roster/amend', token, body)
  const moved = { ...shipping, line1: '78 Leakcheck Road' }
  assert.equal((await amend(undefined, {})).status, 401)
  assert.equal((await amend(free.token, { shipping, sizing: { tee: 'L', brief: 'M', sock: 'XL' } })).status, 400)
  assert.equal((await amend(op.token, { shipping: moved })).status, 400)
  assert.equal((await amend(op.token, { shipping: moved, sizing: { tee: 'S', brief: 'M', sock: 'S' } })).status, 200)
  const amended = (await call('GET', '/api/basics', op.token)).json
  assert.equal(amended.basic.rosterRev, 2); assert.equal(amended.basic.nextIssue, start)
  assert(amended.card.includes('2 PR S') && amended.card.includes('78 LEAKCHECK'))
  step('AMEND ROSTER: gated, validated, stored, card recut')

  // HOLDS: S-2 only, stored, shown to the operator, survives an operator amendment
  const hold = (token: string, holds: unknown, rosterRev = 2) => call('POST', '/api/basics/admin/holds', token, { userId: op.id, holds, rosterRev })
  assert.equal((await hold(op.token, '005')).status, 403)
  assert.equal((await hold(s2.token, '5')).status, 409)
  const both = await Promise.all([hold(s2.token, '005'), hold(s2.token, '008')])
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 409], 'one S-2 screen overwrote the other')
  assert.equal((await hold(s2.token, '005 007', 3)).status, 200)
  assert.equal((await amend(op.token, { shipping: moved, sizing: { tee: 'M', brief: 'M', sock: 'S' } })).status, 200)
  const heldView = (await call('GET', '/api/basics', op.token)).json
  assert.deepEqual(heldView.basic.roster.holds, ['005', '007']); assert(/SOAP, BAR +HOLD/.test(heldView.card), heldView.card)
  step('HOLDS: S-2 only, bad line refused, simultaneous edits cannot overwrite, amendment keeps them')

  // Month 3 engine
  const dispatch = (userId: string, tracking = 'TRK1', payment = 'PAY ' + tracking, issue = 1) => call('POST', '/api/basics/admin/dispatch', s2.token, { userId, issue, tracking, payment })
  assert.equal((await dispatch('not-a-uuid')).status, 404)
  assert.equal((await dispatch(op.id)).status, 409) // not due
  await db.query(`UPDATE users SET metadata = jsonb_set(metadata, '{basics,nextIssue}', to_jsonb(to_char(date_trunc('month', now() at time zone 'utc'), 'YYYY-MM-DD'))) WHERE id = :id`, { replacements: { id: op.id } })
  const q = await call('GET', '/api/basics/admin/queue', s2.token)
  assert.equal(q.json.length, 1); assert.equal(q.json[0].due, true)
  const stale = await call('POST', '/api/basics/admin/dispatch', s2.token, { userId: op.id, issue: 1, tracking: 'OLD', payment: 'OLD', rosterRev: 1 })
  assert.equal(stale.status, 409); assert(/ROSTER CHANGED/.test(stale.json.error))
  // An overdue box leaves the next issue due at once: a stale or absent issue number must be refused.
  for (const issue of [undefined, 2]) {
    const r = await call('POST', '/api/basics/admin/dispatch', s2.token, { userId: op.id, issue, tracking: 'X', payment: 'X' })
    assert.equal(r.status, 409); assert(/ISSUE CHANGED/.test(r.json.error), r.text)
  }
  // Many clicks at once must ship one box.
  const unpaid = await dispatch(op.id, 'U', '')
  assert.equal(unpaid.status, 409); assert(/PAYMENT REF REQUIRED/.test(unpaid.json.error), unpaid.text)
  // A reference spent by another operator cannot pay for this box.
  await db.query(`UPDATE users SET metadata = '{"basics":{"paymentsUsed":["PAY SPENT"]}}' WHERE id = :id`, { replacements: { id: s2.id } })
  const spent = await dispatch(op.id, 'S', 'pay  spent')
  assert.equal(spent.status, 409); assert(/ANOTHER OPERATOR/.test(spent.json.error), spent.text)
  step('dispatch without payment refused; payment spent by another operator refused')
  // Two due operators, one payment, 10 simultaneous dispatches: one box leaves.
  const [[due]] = (await db.query('SELECT metadata FROM users WHERE id = :id', { replacements: { id: op.id } })) as any
  const pair = [await seed('p1@example.invalid', ['Usership'], due.metadata), await seed('p2@example.invalid', ['Usership'], due.metadata)]
  const shared = await Promise.all(Array.from({ length: 10 }, (_, i) => dispatch(pair[i % 2].id, 'P' + i, 'PAY SHARED')))
  assert.equal(shared.filter((r) => r.status === 200).length, 1, 'one payment, two boxes: ' + shared.map((r) => r.status))
  await db.query('DELETE FROM users WHERE id IN (:ids)', { replacements: { ids: pair.map((p) => p.id) } })
  step('one payment raced across two operators ships one box')
  const burst = await Promise.all(Array.from({ length: 12 }, (_, i) => dispatch(op.id, 'T' + i)))
  assert.equal(burst.filter((r) => r.status === 200).length, 1, 'double dispatch: ' + burst.map((r) => r.status))
  const after = (await call('GET', '/api/basics', op.token)).json.basic
  assert.equal(after.state, 'STEADY_STATE'); assert.equal(after.issuesDispatched, 1); assert.equal(after.nextIssue, start)
  step('dispatch: bad id 404, early 409, 12 concurrent ship once, NEXT ISSUE advances')

  // The profile view reads metadata; the roster must reach neither the page nor the log.
  const prof = await call('GET', '/api/public/profile/' + op.id)
  assert.equal(prof.status, 200)
  assert(!/Leakcheck/i.test(prof.text), 'address in public profile')
  assert(!/Leakcheck/i.test(serverLog), 'address in server log')
  // console.log truncates nested objects, so also check a shallow metadata value.
  assert(!/keep-me|STEADY_STATE/.test(serverLog), 'user metadata in server log')
  step('public profile view: no address in the response, no metadata in the server log')

  // AI plan lapsed: nothing ships until Usership is back.
  const setDue = () => db!.query(`UPDATE users SET metadata = jsonb_set(metadata, '{basics,nextIssue}', '"2026-01-01"') WHERE id = :id`, { replacements: { id: op.id } })
  const setTags = (t: string) => db!.query('UPDATE users SET tags = ARRAY[:t]::varchar[] WHERE id = :id', { replacements: { t, id: op.id } })
  await setDue(); await setTags('none')
  assert.equal((await call('GET', '/api/basics/admin/queue', s2.token)).json[0].lapsed, true)
  const lapsed = await dispatch(op.id, 'LAPSED', 'PAY LAPSED', 2)
  assert.equal(lapsed.status, 409); assert(/LAPSED/.test(lapsed.json.error))
  await setTags('Usership')
  const again1 = await dispatch(op.id, 'AGAIN', 'PAY AGAIN', 1) // issue 1 shipped, issue 2 already due
  assert.equal(again1.status, 409); assert(/ISSUE CHANGED/.test(again1.json.error), again1.text)
  step('lapsed Usership: queue flags it, dispatch refused')

  // Other features save a whole copy of user.metadata read earlier. Force the bad order:
  // hold the row, queue a Basics write, then queue another save that has already read the
  // old metadata. On release Basics commits first and the stale save lands last.
  const waiting = async (n: number) => {
    for (let i = 0; i < 100; i++) {
      const [[r]] = (await db!.query(`SELECT count(*)::int AS n FROM pg_stat_activity WHERE wait_event_type = 'Lock'`)) as any
      if (r.n >= n) return
      await new Promise((ok) => setTimeout(ok, 50))
    }
    throw new Error(`race setup: ${n} blocked writers not seen`)
  }
  const saveTheme = (theme: string) => () => call('POST', '/api/theme-change', op.token, { theme, customThemeEnabled: false })
  const staleSaveAfter = async (staleSave: () => ReturnType<typeof call>, basicsWrite: () => ReturnType<typeof call>) => {
    const hold = await db!.transaction()
    try {
      await db!.query('SELECT 1 FROM users WHERE id = :id FOR UPDATE', { replacements: { id: op.id }, transaction: hold })
      const first = basicsWrite(); await waiting(1)
      const second = staleSave(); await waiting(2)
      await hold.commit()
      const [a, b] = await Promise.all([first, second])
      assert.equal(a.status, 200, a.text); assert.equal(b.status, 200, b.text)
      return a
    } catch (e) { await hold.rollback().catch(() => {}); throw e }
  }
  const stored = async () => ((await db!.query('SELECT metadata FROM users WHERE id = :id', { replacements: { id: op.id } })) as any)[0][0].metadata
  await staleSaveAfter(saveTheme('race-1'), () => dispatch(op.id, 'RACE', 'PAY RACE', 2))
  const m1 = await stored()
  assert.equal(m1.basics.issuesDispatched, 2, 'dispatch erased by a stale metadata save')
  assert.equal(m1.theme.theme, 'race-1')
  await setDue()
  await staleSaveAfter(() => call('GET', '/api/public/profile/' + op.id), () => dispatch(op.id, 'RACE2', 'PAY RACE2', 3))
  const m2 = await stored()
  assert.equal(m2.basics.issuesDispatched, 3, 'dispatch erased by a public profile view')
  assert.equal(m2.profileVisits, (m1.profileVisits ?? 0) + 1)
  step('stale metadata save (theme change, public profile view) cannot erase a dispatch, and its own change is kept')

  const down = await staleSaveAfter(saveTheme('keep-me'), () => call('POST', '/api/basics/stand-down', op.token, {}))
  assert.equal(down.json.basic.state, 'USERSHIP'); assert.equal(down.json.basic.roster, null)
  const [[u]] = (await db.query('SELECT tags, metadata FROM users WHERE id = :id', { replacements: { id: op.id } })) as any
  assert.deepEqual(u.tags, ['Usership']); assert.equal(u.metadata.theme.theme, 'keep-me')
  assert.equal(JSON.stringify(u.metadata).includes('Leakcheck'), false)
  step('STAND DOWN: Usership kept, other metadata kept, address deleted and not restored by a stale save')

  await call('POST', '/api/basics/upgrade', op.token, {})
  const again = await call('POST', '/api/basics/roster', op.token, { shipping, sizing: { tee: 'L', brief: 'M', sock: 'XL' }, cadenceStart: start })
  assert.equal(again.status, 200); assert(again.json.card.includes('ISSUE 01') && !again.json.card.includes('HANDLE, RAZOR'))
  step('rejoin: razor handle not issued twice')

  // §6.4: paid, then STAND DOWN: the box still ships, then OFF STRENGTH
  const pay = (token: string, body: object) => call('POST', '/api/basics/admin/payment', token, { userId: op.id, issue: 1, ...body })
  assert.equal((await pay(op.token, { payment: 'FINAL' })).status, 403)
  assert.equal((await pay(s2.token, { payment: 'pay spent' })).status, 409) // spent by another operator
  assert.equal((await pay(s2.token, { payment: 'FINAL', issue: 2 })).status, 409)
  const pays = await Promise.all(Array.from({ length: 8 }, (_, i) => pay(s2.token, { payment: 'FINAL ' + i })))
  assert.equal(pays.filter((r) => r.status === 200).length, 1, 'one issue paid twice: ' + pays.map((r) => r.status))
  assert.equal((await pay(s2.token, { void: true })).status, 200)
  assert.equal((await pay(s2.token, { payment: 'FINAL' })).status, 200)
  const leaving = (await call('POST', '/api/basics/stand-down', op.token, {})).json
  assert.equal(leaving.basic.finalIssue, true); assert(leaving.card.includes('NEXT ISSUE NONE'))
  await setDue(); await setTags('none') // the member dropped the AI plan as well
  const lastRow = (await call('GET', '/api/basics/admin/queue', s2.token)).json[0]
  assert.equal(lastRow.finalIssue, true); assert.equal(lastRow.lapsed, false); assert.equal(lastRow.paid, 'FINAL')
  const last = await call('POST', '/api/basics/admin/dispatch', s2.token, { userId: op.id, issue: 1, tracking: 'LAST' })
  assert.equal(last.status, 200, last.text); assert.equal(last.json.basic.state, 'USERSHIP')
  assert(!JSON.stringify(await stored()).includes('Leakcheck'))
  assert.equal((await call('GET', '/api/basics/admin/queue', s2.token)).json.length, 0)
  // The final box went out under a wrong number; its operator is no longer in the queue.
  const fix = (token: string, body: object) => call('POST', '/api/basics/admin/tracking', token, { userId: op.id, issue: 1, was: 'LAST', ...body })
  assert.equal((await call('GET', '/api/basics/admin/shipped', op.token)).status, 403)
  assert.equal((await fix(op.token, { tracking: 'MINE' })).status, 403)
  assert.equal((await fix(s2.token, { tracking: 7 })).status, 409)
  const sent = (await call('GET', '/api/basics/admin/shipped', s2.token)).json
  assert.equal(sent.length, 1); assert.equal(sent[0].tracking, 'LAST')
  assert.deepEqual(Object.keys(sent[0]).sort(), ['issue', 'tracking', 'ts', 'userId'])
  const fixes = await Promise.all(['A', 'B', 'C'].map((t) => fix(s2.token, { tracking: 'FIXED ' + t })))
  assert.deepEqual(fixes.map((r) => r.status).sort(), [200, 409, 409], 'a stale screen overwrote a correction')
  const fixed = (await call('GET', '/api/basics', op.token)).json.basic
  assert(/^FIXED/.test(fixed.dispatches[0].tracking)); assert.equal(fixed.roster, null)
  step('TRACKING: S-2 only, corrected after the final box, simultaneous edits cannot overwrite')
  step('paid then STAND DOWN: gated, one payment per issue, final box ships, then OFF STRENGTH, address deleted')
  // Off strength with the AI plan gone: the tab must not claim Usership; it returns with the tag.
  assert.equal((await call('GET', '/api/basics', op.token)).json.basic.state, 'NONE')
  await setTags('Usership')
  assert.equal((await call('POST', '/api/basics/upgrade', op.token, {})).json.basic.state, 'PENDING')
  await setTags('none')
  const noPlan = await call('POST', '/api/basics/roster', op.token, { shipping, sizing: { tee: 'L', brief: 'M', sock: 'XL' }, cadenceStart: start })
  assert.equal(noPlan.status, 409); assert(/REQUIRED AS BASE LAYER/.test(noPlan.json.error), noPlan.text)
  step('Usership lapsed: off-strength tier reads NONE, roster intake refused')
  console.log('basics-live: ALL PASS')
} catch (e) {
  console.error('basics-live: FAIL', e)
  process.exitCode = 1
} finally {
  await stopServer()
  await db?.close().catch(() => {})
  try { pg('pg_ctl', ['-D', dir + '/data', '-m', 'immediate', 'stop']) } catch {}
  fs.rmSync(dir, { recursive: true, force: true })
}
