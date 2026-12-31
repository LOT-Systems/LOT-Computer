// End-to-end test of src/server/routes/device-api.ts: the real routes on a real Fastify server, with a fake clock, a fake
// user record and a simulated LOT-01 that behaves like firmware/src/main.cpp. No database, no network. (Session 14)
// Run: node hardware/lot-01/tests/connector.e2e.test.mjs          add --day to print every note of the simulated days
import * as esbuild from 'esbuild'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..')
process.chdir(root)
const out = path.join(root, 'node_modules/.cache/lot01/device-api.e2e.mjs')
await esbuild.build({
  stdin: { resolveDir: path.join(root, 'src/server/routes'), contents: "export * from './device-api.ts'; export * from './device-firmware.ts'" },
  bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error',
  external: ['dayjs', 'dayjs/*', 'sequelize', 'fastify'],
  plugins: [{ name: 'stub', setup(b) {
    b.onResolve({ filter: /^#server\// }, (a) => ({ path: a.path, namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ loader: 'js', contents: `
      export const sequelize = { query: async (_sql, o) => globalThis.T.query(o) }
      export const aiEngineManager = { getEngine: () => ({ generateCompletion: async () => { globalThis.T.ai++; return 'Look at the sky.' } }) }
      export const getLogContext = async () => ({ temperature: 280 })` }))
  } }],
})
const fwDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lot01-fw-'))
process.env.LOT_FW_DIR = fwDir
const m = await import(out)
const Fastify = (await import('fastify')).default

// ---- fake clock (Date only; timers stay real)
const RealDate = Date
let clock = 0
globalThis.Date = class extends RealDate {
  constructor(...a) { a.length ? super(...a) : super(clock) }
  static now() { return clock }
}
const at = (iso) => { clock = RealDate.parse(iso) }

// ---- fake database: one user, saved as JSON so nothing is shared by reference
async function world({ timeZone = 'UTC' } = {}) {
  const db = { metadata: {}, logs: [] }
  const load = () => ({
    id: 'u1', timeZone, metadata: structuredClone(db.metadata),
    set(v) { Object.assign(this, v); return this },
    async save() { db.metadata = JSON.parse(JSON.stringify(this.metadata)) },
  })
  globalThis.T = { ai: 0, query: (o) => {
    const h = JSON.parse(o.replacements.q)[0].h
    return (db.metadata.lotDevices || []).some((d) => d.h === h) ? [{ id: 'u1' }] : []
  } }
  const app = Fastify()
  app.decorate('models', { User: { findByPk: async () => load() }, Log: { create: async (r) => { db.logs.push(r); return { id: 'log' + db.logs.length } } } })
  app.decorateReply('throw', null)
  app.addHook('onRequest', async (req, reply) => {
    req.user = req.headers['x-owner'] ? load() : null
    const f = (c) => (message) => reply.status(c).send({ message })
    reply.throw = { badParams: f(400), notFound: f(404), conflict: f(409) }
  })
  app.register(m.deviceRoutes, { prefix: '/api/device/v1' })
  app.register(m.deviceOwnerRoutes, { prefix: '/api/devices' })
  await app.ready()
  const owner = async (method, url, payload) => (await app.inject({ method, url: '/api/devices' + url, payload, headers: { 'x-owner': '1' } })).json()
  const { token, id } = await owner('POST', '/pair', { name: 'T' })
  const dev = (method, url, payload, t = token) => app.inject({ method, url: '/api/device/v1' + url, payload, headers: { authorization: 'Bearer ' + t } })
  return { app, db, owner, dev, id }
}

// ---- a LOT-01: same order of calls and same "new id?" rule as main.cpp
function device(w, fw = '0.1.8') {
  const d = { lastId: '', buzzes: [], n: 900, u: undefined }
  d.wake = async (tel, { loseReply = false } = {}) => {
    await w.dev('POST', '/telemetry', { ...tel, fw })
    const r = (await w.dev('GET', `/pull?ai=1&last=${encodeURIComponent(d.lastId)}`)).json()
    if (loseReply) return null
    d.n = r.n; d.u = r.u
    if (r.m && r.m.id !== d.lastId) { d.lastId = r.m.id; d.buzzes.push([new RealDate(clock).toISOString().slice(11, 16), r.m.t]) }
    return r
  }
  return d
}
async function day(tel, date = '2027-01-12', opts) {
  const w = await world(opts), d = device(w)
  for (let i = 0; i < 96; i++) {
    clock = RealDate.parse(date + 'T00:05:00Z') + i * 900e3
    await d.wake(typeof tel === 'function' ? tel(i) : tel)
  }
  if (process.argv.includes('--day')) console.log(d.buzzes.map((b) => b.join(' ')).join('\n'), '\n')
  return { ...d, w, count: (t) => d.buzzes.filter((b) => b[1] === t).length, ai: globalThis.T.ai }
}

let n = 0
const t = async (name, fn) => { await fn(); n++; console.log('ok', name) }
const NORMAL = { t: 22, h: 45, p: 1015, b: 80 }
const night = (d) => d.buzzes.filter(([h]) => h < '06:30' || h >= '22:00')

await t('normal day: each of the 6 daily notes once, AI at most hourly, silent at night', async () => {
  const d = await day(NORMAL)
  for (const s of ['Good morning. Water first.', 'Coffee time!', 'Lunch. Step away.', 'Stretch. Breathe.', 'Walk outside?', 'Wind down. Screens off.'])
    assert.equal(d.count(s), 1, s)
  assert.deepEqual(night(d), [])
  assert.ok(d.ai <= 16 && d.buzzes.length <= 22, `${d.ai} AI calls, ${d.buzzes.length} buzzes`)
})
await t('dry room: one dry-air note a day, and "Coffee time!" still arrives', async () => {
  const d = await day({ ...NORMAL, h: 20 })
  assert.equal(d.count('Dry air. Drink water.'), 1)
  assert.equal(d.count('Coffee time!'), 1)
  assert.deepEqual(night(d), [])
})
await t('at altitude (840 hPa, steady): no rain note', async () => {
  assert.equal((await day({ ...NORMAL, p: 840 })).count('Pressure falling. Rain likely.'), 0)
})
await t('fast pressure fall (1.5 hPa per hour from 09:00 to 15:00): one rain note', async () => {
  const d = await day((i) => ({ ...NORMAL, p: 1015 - 1.5 * Math.min(6, Math.max(0, i / 4 - 9)) }))
  assert.equal(d.count('Pressure falling. Rain likely.'), 1)
})
await t('slow pressure fall (0.5 hPa per hour all day): no rain note', async () => {
  assert.equal((await day((i) => ({ ...NORMAL, p: 1015 - i / 8 }))).count('Pressure falling. Rain likely.'), 0)
})
await t('the quiet hours follow the owner time zone', async () => {
  const d = await day(NORMAL, '2027-01-12', { timeZone: 'America/New_York' })
  assert.equal(d.buzzes.find((b) => b[1] === 'Coffee time!')[0], '15:05')   // 10:05 in New York
  assert.ok(d.buzzes.every(([h]) => h >= '11:30' || h < '03:00'))
})
await t('a note from the owner arrives at night, and survives a lost reply', async () => {
  at('2027-01-12T02:00:00Z')
  const w = await world(), d = device(w)
  await w.owner('POST', '/notify', { t: 'Call home.', p: 2 })
  await d.wake(NORMAL, { loseReply: true }); clock += 900e3
  await d.wake(NORMAL)
  assert.deepEqual(d.buzzes.map((b) => b[1]), ['Call home.'])
  clock += 900e3; const r = await d.wake(NORMAL)
  assert.equal(r.m, undefined); assert.equal(d.buzzes.length, 1)
  assert.equal(w.db.metadata.lotDevices[0].q.length, 0)
})
await t('two queued notes: 60 s poll while one is waiting, each shown once', async () => {
  at('2027-01-12T11:00:00Z')
  const w = await world(), d = device(w)
  await w.owner('POST', '/notify', { t: 'One' }); clock += 1000; await w.owner('POST', '/notify', { t: 'Two' })
  const ns = []
  for (let i = 0; i < 3; i++) { clock += 60e3; ns.push((await d.wake(NORMAL)).n) }
  assert.deepEqual(d.buzzes.map((b) => b[1]).slice(0, 2), ['One', 'Two']); assert.deepEqual(ns, [60, 900, 900])
})
await t('firmware 0.1.5 (sends no "last") still gets a queued note once', async () => {
  at('2027-01-12T02:00:00Z')
  const w = await world()
  await w.owner('POST', '/notify', { t: 'Hi' })
  assert.equal((await w.dev('GET', '/pull?ai=1')).json().m.t, 'Hi')
  assert.equal((await w.dev('GET', '/pull?ai=1')).json().m, undefined)
})
await t('Copy writes a device_copy log entry; a wrong or revoked token gets 401', async () => {
  at('2027-01-12T11:00:00Z')
  const w = await world()
  assert.equal((await w.dev('POST', '/copy', { id: 'x', t: 'Coffee time!' })).statusCode, 200)
  assert.equal(w.db.logs[0].event, 'device_copy'); assert.equal(w.db.logs[0].text, 'Coffee time!')
  for (const u of ['/pull', '/fw', '/fw/bin']) assert.equal((await w.dev('GET', u, undefined, 'lot1_' + '0'.repeat(48))).statusCode, 401)
  await w.owner('DELETE', '/' + w.id)
  assert.equal((await w.dev('GET', '/pull')).statusCode, 401)
})

// ---- Copy presses that waited (FW-20). `send` is sendCopies() of main.cpp: oldest first, an entry leaves on 200 or 400.
const press = (i) => 'c-' + String(i).padStart(16, '0')
async function send(w, q, { loseReply = () => false } = {}) {
  while (q.length) {
    const r = await w.dev('POST', '/copy', q[0])
    if (loseReply() || ![200, 400].includes(r.statusCode)) return
    q.shift()
  }
}
await t('three presses without Wi-Fi: all in the Log tab once, in order, at the time of the press', async () => {
  at('2027-01-12T18:00:00Z')
  const w = await world(), now = clock / 1000, q = [4, 3, 2].map((h, i) => ({ id: 'q-1', t: 'Note ' + i, c: press(i), at: now - h * 3600 }))
  await send(w, q)
  assert.equal(q.length, 0)
  assert.deepEqual(w.db.logs.map((l) => [l.text, l.createdAt.toISOString().slice(11, 16)]), [['Note 0', '14:00'], ['Note 1', '15:00'], ['Note 2', '16:00']])
  assert.deepEqual(w.db.logs[0].context, {})             // the weather of now is not the weather of then
})
await t('the reply is lost on every second try: still one log entry per press', async () => {
  at('2027-01-12T18:00:00Z')
  const w = await world(), q = Array.from({ length: 8 }, (_, i) => ({ id: 'q-1', t: 'Same note', c: press(i), at: clock / 1000 }))
  let k = 0
  for (let i = 0; i < 20 && q.length; i++) { clock += 900e3; await send(w, q, { loseReply: () => k++ % 2 === 0 }) }
  assert.equal(q.length, 0); assert.equal(w.db.logs.length, 8)
  assert.equal(new Set(w.db.logs.map((l) => l.text)).size, 1)
})
await t('a refused entry does not block the next one', async () => {
  const w = await world(), q = [{ id: 'x', t: ' ', c: press(1) }, { id: 'x', t: 'Good', c: press(2) }]
  await send(w, q); assert.equal(q.length, 0); assert.deepEqual(w.db.logs.map((l) => l.text), ['Good'])
})
await t('a fresh press keeps its context; an impossible time is replaced by the time of arrival', async () => {
  at('2027-01-12T18:00:00Z')
  const w = await world(), now = clock / 1000
  await w.dev('POST', '/copy', { t: 'fresh', c: press(1), at: now - 5 })
  assert.equal(w.db.logs[0].context.temperature, 280); assert.equal(+w.db.logs[0].createdAt, (now - 5) * 1000)
  await w.dev('POST', '/copy', { t: 'slightly fast clock', c: press(2), at: now + 60 })
  assert.equal(+w.db.logs[1].createdAt, now * 1000)
  for (const [i, bad] of [now + 3600, now - 8 * 86400, 0, 1.5, 'x', null, {}].entries()) {
    assert.equal((await w.dev('POST', '/copy', { t: 'n', c: press(10 + i), at: bad })).statusCode, 200)
    assert.equal(w.db.logs.at(-1).createdAt, undefined, String(bad))
  }
})
await t('firmware before 0.1.7 sends no press id: every Copy is logged, as before', async () => {
  const w = await world()
  for (let i = 0; i < 2; i++) await w.dev('POST', '/copy', { id: 'x', t: 'Coffee time!' })
  assert.equal(w.db.logs.length, 2); assert.equal(w.db.metadata.lotDevices[0].cp, undefined)
})

// ---- firmware updates (FW-06)
const bin = Buffer.concat([Buffer.from([0xe9]), crypto.randomBytes(200_000)])
const release = (o = {}) => {
  fs.writeFileSync(path.join(fwDir, 'firmware.bin'), bin)
  fs.writeFileSync(path.join(fwDir, 'release.json'), JSON.stringify({
    v: '0.1.8', size: bin.length, sha: crypto.createHash('sha256').update(bin).digest('hex'), sig: 'ab'.repeat(35), pct: 100, ...o }) + ' '.repeat(release.n = (release.n || 0) + 1))
}
await t('no release: nothing offered', async () => {
  const w = await world(), d = device(w); await d.wake(NORMAL)
  assert.equal(d.u, undefined); assert.equal((await w.dev('GET', '/fw')).statusCode, 204); assert.equal((await w.dev('GET', '/fw/bin')).statusCode, 404)
})
await t('release: offered to older firmware, download is byte-exact with a Content-Length, shown to the owner', async () => {
  release()
  const w = await world(), d = device(w); await d.wake(NORMAL)
  assert.equal(d.u, '0.1.8')
  const f = (await w.dev('GET', '/fw')).json(), b = await w.dev('GET', '/fw/bin')
  assert.deepEqual(Object.keys(f), ['v', 'size', 'sha', 'sig'])
  assert.equal(Number(b.headers['content-length']), f.size); assert.ok(b.rawPayload.equals(bin))
  assert.equal((await w.owner('GET', '/'))[0].update, '0.1.8')
})
await t('not offered to the same or newer firmware, or before the device reported its version', async () => {
  const w = await world()
  assert.equal((await w.dev('GET', '/pull')).json().u, undefined)
  for (const fw of ['0.1.8', '0.2.0', 'sim']) { const d = device(w, fw); await d.wake(NORMAL); assert.equal(d.u, undefined, fw) }
})
await t('damaged releases are ignored', async () => {
  for (const o of [{ sha: '0'.repeat(64) }, { size: 1 }, { sig: 'zz' }, { sig: undefined }, { v: 'latest' }, { pct: undefined }, { pct: 0 }]) {
    release(o); const d = device(await world()); await d.wake(NORMAL); assert.equal(d.u, undefined, JSON.stringify(o))
  }
})
await t('rollout share: 5 % reaches 3 to 7 % of 5,000 ids, and growing the share only adds devices', () => {
  const ids = Array.from({ length: 5000 }, () => crypto.randomUUID())
  const at = (pct) => new Set(ids.filter((i) => m.rolloutBucket(i, '0.1.7') < pct))
  const a = at(5), b = at(50)
  assert.ok(a.size > 150 && a.size < 350, String(a.size)); assert.ok([...a].every((i) => b.has(i))); assert.equal(at(100).size, 5000)
})
fs.rmSync(fwDir, { recursive: true })
console.log(`\n${n} tests passed`)
