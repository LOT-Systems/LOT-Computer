#!/usr/bin/env node
// LOT Pager P1 — device simulator / reference client for LOT API Connector v1 (HW-06).
// Zero dependencies. Node 18+.
//
//   node lot-device-sim.mjs --mock-server          # self-test against a built-in mock server
//   node lot-device-sim.mjs pair --base URL --code 123456
//   node lot-device-sim.mjs sync --base URL
//   node lot-device-sim.mjs copy --base URL [--id NOTIFICATION_ID]
//   node lot-device-sim.mjs telemetry --base URL

import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import crypto from 'node:crypto'

const STATE_FILE = path.join(os.homedir(), '.lot-device-sim.json')
const FW = '0.1.0-sim'
const HW = 'P1-SIM'

// ---------- tiny arg parser ----------
const argv = process.argv.slice(2)
const flag = (name, def) => {
  const i = argv.indexOf(`--${name}`)
  if (i === -1) return def
  const v = argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}
const cmd = argv[0] && !argv[0].startsWith('--') ? argv[0] : 'help'

// ---------- device state ----------
const loadState = (file) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')) } catch { return {} }
}
const saveState = (file, s) => fs.writeFileSync(file, JSON.stringify(s, null, 2), { mode: 0o600 })

// ---------- fake sensors (BME688 + MAX17048) ----------
function readSensors() {
  const t = +(20 + Math.random() * 3).toFixed(1)
  return { w: { t, h: 40 + Math.round(Math.random() * 5), p: 1013, q: 50 + Math.round(Math.random() * 10) }, b: 81 }
}

// ---------- 128x128 Memory LCD rendered as 4 lines x 16 chars ----------
function wrap(text, width = 16, lines = 4) {
  const words = String(text).split(/\s+/)
  const out = ['']
  for (const w of words) {
    const cur = out[out.length - 1]
    if ((cur + (cur ? ' ' : '') + w).length <= width) out[out.length - 1] = cur + (cur ? ' ' : '') + w
    else out.push(w.slice(0, width))
  }
  while (out.length < lines) out.push('')
  return out.slice(0, lines)
}
function renderScreen(msg, s) {
  const pad = (x) => x.padEnd(16).slice(0, 16)
  const footer = `${s.w.t}° ${s.w.h}%`.padEnd(11) + new Date().toTimeString().slice(0, 5)
  const rows = [pad(`LOT${' '.repeat(9)}${String(s.b).padStart(3)}%`), pad(''), ...wrap(msg || '·').map(pad), pad(footer)]
  return ['┌' + '─'.repeat(16) + '┐', ...rows.map((r) => '│' + r + '│'), '└' + '─'.repeat(16) + '┘'].join('\n')
}
const buzz = (p = 1) => console.log(p >= 2 ? '[BUZZ ——— ——— ———]' : p === 1 ? '[BUZZ · ·]' : '[silent]')

// ---------- API client ----------
async function api(base, method, p, { token, body, etag } = {}) {
  const headers = { 'Content-Type': 'application/json', 'X-LOT-FW': FW }
  if (token) headers.Authorization = `Bearer ${token}`
  if (etag) headers['If-None-Match'] = etag
  const res = await fetch(new URL(`/api/device/v1${p}`, base), { method, headers, body: body ? JSON.stringify(body) : undefined })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = text }
  if (res.status >= 400) throw new Error(`${method} ${p} → ${res.status} ${typeof data === 'string' ? data : JSON.stringify(data)}`)
  return { status: res.status, etag: res.headers.get('etag'), data }
}

async function doPair(base, code, file) {
  const r = await api(base, 'POST', '/pair', { body: { code: String(code), hw: HW, fw: FW, mac: crypto.randomBytes(6).toString('hex') } })
  const s = { base, token: r.data.token, deviceId: r.data.deviceId, pollMin: r.data.pollMin, etag: null, last: null, queue: [] }
  saveState(file, s)
  console.log(`PAIRED ✓  device=${s.deviceId}`)
  return s
}

async function doSync(s, file) {
  // flush offline Copy queue first (HW-05 §3)
  while (s.queue?.length) {
    const q = s.queue[0]
    await api(s.base, 'POST', '/copy', { token: s.token, body: q })
    s.queue.shift()
  }
  const r = await api(s.base, 'GET', '/sync', { token: s.token, etag: s.etag })
  const sensors = readSensors()
  if (r.status === 304) {
    console.log('sync: 304 (nothing new)')
  } else {
    s.etag = r.etag
    const n = r.data?.n || []
    if (n.length) {
      const top = n[n.length - 1]
      s.last = top
      buzz(top.p)
      const a = await api(s.base, 'POST', '/ack', { token: s.token, body: { i: n.map((x) => x.i) } })
      if (a.data?.etag) s.etag = a.data.etag // ack changes the queue → server hands back the new ETag
    }
    if (r.data?.c?.poll) s.pollMin = r.data.c.poll
  }
  console.log(renderScreen(s.last?.t, sensors))
  saveState(file, s)
  return s
}

async function doCopy(s, file, id) {
  const sensors = readSensors()
  const body = { i: id || s.last?.i, ...sensors }
  try {
    const r = await api(s.base, 'POST', '/copy', { token: s.token, body })
    console.log(`COPIED ✓  log=${r.data?.logId}`)
    buzz(0)
    return r.data
  } catch (e) {
    if (/fetch failed|ECONNREFUSED|ENOTFOUND/.test(String(e.cause || e))) {
      s.queue = [...(s.queue || []), body].slice(-16)
      saveState(file, s)
      console.log('QUEUED (offline)')
      return null
    }
    throw e
  }
}

async function doTelemetry(s) {
  const now = Math.floor(Date.now() / 1000)
  const { w, b } = readSensors()
  const body = { s: now - 3600, e: now, t: [+(w.t - 1).toFixed(1), w.t, +(w.t + 0.7).toFixed(1)], h: [w.h - 3, w.h, w.h + 3], p: [w.p - 1, w.p, w.p], q: w.q, qa: 2, b, chg: 0, rssi: -61, fw: FW }
  const bytes = Buffer.byteLength(JSON.stringify(body))
  await api(s.base, 'POST', '/telemetry', { token: s.token, body })
  console.log(`telemetry sent (${bytes} B)`)
  return bytes
}

// ---------- mock server (implements HW-06 for self-test) ----------
function startMock() {
  const db = { codes: new Set(['482913']), devices: new Map(), notes: [], logs: [], tele: [], ver: 0 }
  const send = (res, code, obj, extra = {}) => { res.writeHead(code, { 'Content-Type': 'application/json', ...extra }); res.end(obj === undefined ? '' : JSON.stringify(obj)) }
  const srv = http.createServer(async (req, res) => {
    let raw = ''
    for await (const c of req) raw += c
    const body = raw ? JSON.parse(raw) : {}
    const p = new URL(req.url, 'http://x').pathname.replace('/api/device/v1', '')
    if (p === '/pair' && req.method === 'POST') {
      if (!db.codes.delete(body.code)) return send(res, 403, { error: 'bad code' })
      const token = 'lotd_' + crypto.randomBytes(32).toString('base64url')
      const id = crypto.randomUUID()
      db.devices.set(crypto.createHash('sha256').update(token).digest('hex'), { id })
      return send(res, 200, { token, deviceId: id, pollMin: 15 })
    }
    const tok = (req.headers.authorization || '').replace(/^Bearer /, '')
    const dev = db.devices.get(crypto.createHash('sha256').update(tok).digest('hex'))
    if (!dev) return send(res, 401, { error: 'unauthorized' })
    if (p === '/sync' && req.method === 'GET') {
      const pending = db.notes.filter((n) => !n.delivered)
      const etag = `"n${db.ver}"`
      if (req.headers['if-none-match'] === etag) return send(res, 304, undefined, { ETag: etag })
      return send(res, 200, { n: pending.map(({ i, t, k, p, x }) => ({ i, t, k, p, x })), c: { poll: 15, qh: [22, 7], cam: 0 }, ts: Math.floor(Date.now() / 1000) }, { ETag: etag })
    }
    if (p === '/ack' && req.method === 'POST') {
      for (const n of db.notes) if (body.i?.includes(n.i)) n.delivered = true
      db.ver++
      return send(res, 200, { ok: true, etag: `"n${db.ver}"` })
    }
    if (p === '/copy' && req.method === 'POST') {
      const n = db.notes.find((x) => x.i === body.i)
      const log = { id: crypto.randomUUID(), text: n ? n.t : '⟡ Pager mark', event: 'note', metadata: { source: 'lot-pager', deviceId: dev.id, notificationId: n?.i, weather: body.w } }
      db.logs.push(log)
      return send(res, 201, { logId: log.id })
    }
    if (p === '/telemetry' && req.method === 'POST') { db.tele.push(body); return send(res, 204) }
    send(res, 404, { error: 'not found' })
  })
  db.push = (t, p = 1) => { db.notes.push({ i: crypto.randomUUID(), t, k: 'care', p, x: Math.floor(Date.now() / 1000) + 3600 }); db.ver++ }
  return new Promise((r) => srv.listen(0, '127.0.0.1', () => r({ srv, db, base: `http://127.0.0.1:${srv.address().port}` })))
}

async function selfTest() {
  const { srv, db, base } = await startMock()
  const file = path.join(os.tmpdir(), `lot-sim-${process.pid}.json`)
  const assert = (c, m) => { if (!c) throw new Error('ASSERT: ' + m); console.log('  ✓ ' + m) }
  try {
    console.log(`mock server ${base}`)
    let s = await doPair(base, '482913', file)
    assert(s.token?.startsWith('lotd_'), 'pair returns lotd_ token')
    s = await doSync(s, file)
    s = await doSync(s, file)
    db.push('Coffee time!')
    s = await doSync(s, file)
    assert(s.last?.t === 'Coffee time!', 'notification delivered to screen')
    assert(db.notes[0].delivered, 'notification acked')
    const c = await doCopy(s, file)
    assert(c?.logId && db.logs[0].text === 'Coffee time!', 'Copy creates Log note with notification text')
    assert(db.logs[0].metadata.source === 'lot-pager' && db.logs[0].metadata.weather?.t, 'Log metadata has source + weather')
    const bytes = await doTelemetry(s)
    assert(bytes <= 512, `telemetry ≤ 512 B (compression budget, got ${bytes})`)
    const r = await api(base, 'GET', '/sync', { token: s.token, etag: s.etag })
    assert(r.status === 304, 'idle sync returns 304')
    console.log('SELF-TEST PASS')
  } finally {
    srv.close()
    fs.rmSync(file, { force: true })
  }
}

// ---------- main ----------
const main = async () => {
  if (flag('mock-server')) return selfTest()
  const base = flag('base')
  const s = loadState(STATE_FILE)
  if (base && base !== true) s.base = base
  switch (cmd) {
    case 'pair': return doPair(s.base, flag('code'), STATE_FILE)
    case 'sync': return doSync(s, STATE_FILE)
    case 'copy': return doCopy(s, STATE_FILE, flag('id'))
    case 'telemetry': return doTelemetry(s)
    default:
      console.log('usage: lot-device-sim.mjs [--mock-server] | pair --base URL --code N | sync | copy [--id ID] | telemetry')
  }
}
main().catch((e) => { console.error(String(e.message || e)); process.exit(1) })
