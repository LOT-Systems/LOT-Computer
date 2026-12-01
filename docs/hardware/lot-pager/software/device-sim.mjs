#!/usr/bin/env node
/**
 * LOT Pager (SQUARE-01) — device simulator + mock LOT device API.
 * Zero dependencies (Node >= 18). Implements the contract in ../06-LOT-API-CONNECTOR.md (JSON dev encoding).
 *
 *   node device-sim.mjs mock [port]          # mock lot-systems.com /api/device/v1 (in-memory)
 *   node device-sim.mjs device <baseUrl>     # act as a pager against a server (pair → sync → render → copy)
 *   node device-sim.mjs demo                 # mock + device end-to-end self-test (exit 0 = pass)
 */
import http from 'node:http'
import crypto from 'node:crypto'

const API = '/api/device/v1'
const now = () => Math.floor(Date.now() / 1000)
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex')

// ───────────────────────────── mock server ─────────────────────────────
export function startMock(port = 0) {
  const state = {
    pairs: new Map(), // deviceCodeHash -> {userCode, hwId, status, expiresAt}
    devices: new Map(), // tokenHash -> {id, hwId, battery, lastSeenAt}
    notifications: [], // {i,t,a,x,p,k, deliveredAt, ackedAt}
    log: [], // mirrors models.Log rows: {id, event, text, metadata, createdAt}
  }
  const seed = (t, inS = 0, k = 'ai') =>
    state.notifications.push({ i: crypto.randomUUID(), t, a: inS ? now() + inS : 0, x: now() + 7200, p: 1, k })
  seed('Coffee time!')
  seed('Rain at 16:00 — take the umbrella', 0, 'weather')
  seed('Breathe. 3 slow breaths.', 3600)

  const json = (res, code, body) => {
    res.writeHead(code, { 'content-type': 'application/json' })
    res.end(body === undefined ? '' : JSON.stringify(body))
  }
  const readBody = (req) =>
    new Promise((ok) => {
      let b = ''
      req.on('data', (c) => (b += c))
      req.on('end', () => {
        try { ok(b ? JSON.parse(b) : {}) } catch { ok({}) }
      })
    })
  const auth = (req) => {
    const m = /^Device (.+)$/.exec(req.headers.authorization || '')
    return m ? state.devices.get(sha(m[1])) : undefined
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x')
    const p = url.pathname
    // mock-only helpers (stand-ins for the website UI)
    if (p === '/mock/approve') {
      for (const pr of state.pairs.values())
        if (pr.userCode === url.searchParams.get('code')) pr.status = 'approved'
      return json(res, 200, { ok: true })
    }
    if (p === '/mock/log') return json(res, 200, state.log)

    if (!p.startsWith(API)) return json(res, 404, { error: 'not found' })
    const r = p.slice(API.length)
    const body = req.method === 'POST' ? await readBody(req) : {}

    if (r === '/pair/start') {
      const deviceCode = crypto.randomBytes(24).toString('base64url')
      const a = crypto.randomBytes(4).toString('hex').toUpperCase()
      const userCode = `${a.slice(0, 3)}-${a.slice(3, 7)}`
      state.pairs.set(sha(deviceCode), { userCode, hwId: body.hw_id, status: 'pending', expiresAt: now() + 600 })
      return json(res, 200, { user_code: userCode, device_code: deviceCode, interval: 1, expires_in: 600 })
    }
    if (r === '/pair/poll') {
      const pr = state.pairs.get(sha(body.device_code || ''))
      if (!pr || pr.expiresAt < now()) return json(res, 400, { status: 'expired' })
      if (pr.status !== 'approved') return json(res, 200, { status: 'pending' })
      const token = crypto.randomBytes(32).toString('base64url')
      const dev = { id: crypto.randomUUID(), hwId: pr.hwId, battery: null, lastSeenAt: now() }
      state.devices.set(sha(token), dev)
      state.pairs.delete(sha(body.device_code))
      state.log.push(row('device_paired', `Paired ${pr.hwId}`, { deviceId: dev.id }))
      return json(res, 200, { status: 'approved', device_token: token, device_id: dev.id, tz: 'UTC' })
    }

    const dev = auth(req)
    if (!dev) return json(res, 401, { error: 'Access denied' })
    dev.lastSeenAt = now()

    if (r === '/sync' && req.method === 'GET') {
      const pending = state.notifications.filter((n) => !n.deliveredAt && n.x > now())
      pending.forEach((n) => (n.deliveredAt = now()))
      const n = pending.map(({ i, t, a, x, p, k }) => ({ i, t, a, x, p, k }))
      return json(res, 200, { n, cursor: String(now()), next_poll_s: 900, cfg: { quiet: [22, 7], max_day: 12 } })
    }
    if (r === '/ack') {
      for (const id of body.ids || []) {
        const n = state.notifications.find((x) => x.i === id)
        if (n) n.ackedAt = now()
      }
      return json(res, 200, { ok: true })
    }
    if (r === '/log') {
      if (body.kind !== 'copy' || typeof body.txt !== 'string' || body.txt.length > 280)
        return json(res, 400, { error: 'bad copy' })
      const l = row('device_copy', body.txt, { deviceId: dev.id, notificationId: body.nid, source: 'lot-pager' })
      state.log.push(l)
      return json(res, 200, { ok: true, log_id: l.id })
    }
    if (r === '/telemetry') {
      dev.battery = body.batt?.pct ?? dev.battery
      state.log.push(row('device_env', null, { deviceId: dev.id, env: body.env, batt: body.batt }))
      return json(res, 200, { ok: true })
    }
    if (r === '/fw/latest') return json(res, 204)
    return json(res, 404, { error: 'not found' })
  })
  const row = (event, text, metadata) => ({ id: crypto.randomUUID(), event, text, metadata, createdAt: new Date().toISOString() })
  return new Promise((ok) => server.listen(port, '127.0.0.1', () => ok({ server, state, port: server.address().port })))
}

// ───────────────────────────── device ─────────────────────────────
function render(msg, status) {
  const W = 26
  const wrap = (s) => (s.match(new RegExp(`.{1,${W}}(\\s|$)`, 'g')) || ['']).map((l) => l.trim()).slice(0, 4)
  const lines = wrap(msg)
  while (lines.length < 4) lines.push('')
  const bar = (s) => `│ ${s.padEnd(W)} │`
  return [`┌${'─'.repeat(W + 2)}┐`, bar(status), bar('─'.repeat(W)), ...lines.map(bar), `└${'─'.repeat(W + 2)}┘`].join('\n')
}

export async function runDevice(base, { approve } = {}) {
  const call = async (method, path, body, token) => {
    const res = await fetch(base + API + path, {
      method,
      headers: { 'content-type': 'application/json', ...(token ? { authorization: `Device ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
    return res.status === 204 ? null : res.json()
  }
  const hwId = 'SQ01-' + crypto.randomBytes(3).toString('hex').toUpperCase()
  const start = await call('POST', '/pair/start', { hw_id: hwId, fw: '0.1.0-sim' })
  console.log(render(`lot-systems.com/pair ${start.user_code}`, `${hwId}  PAIRING`))
  if (approve) await approve(start.user_code)
  let token
  for (let i = 0; i < 300 && !token; i++) {
    const r = await call('POST', '/pair/poll', { device_code: start.device_code })
    if (r.device_token) token = r.device_token
    else await new Promise((ok) => setTimeout(ok, start.interval * 1000))
  }
  if (!token) throw new Error('pairing timed out')

  const sync = await call('GET', '/sync', null, token)
  const due = sync.n.filter((n) => n.a <= now())
  const later = sync.n.filter((n) => n.a > now())
  const cur = due[0]
  console.log(render(cur ? cur.t : '—', `▮▮▮▯ 82%   Wi-Fi   ${new Date().toISOString().slice(11, 16)}`))
  console.log(`[fw] scheduled for RTC wake (no radio): ${later.map((n) => `"${n.t}" @+${n.a - now()}s`).join(', ') || 'none'}`)
  await call('POST', '/ack', { ids: due.map((n) => n.i) }, token)

  // short press → COPY
  const copy = await call('POST', '/log', { kind: 'copy', nid: cur?.i, txt: cur?.t ?? '', ts: now() }, token)
  console.log(render('Copied ✓', 'COPY → Log tab'))
  await call('POST', '/telemetry', { env: { t: 22.4, h: 41, p: 1013.2, iaq: 38 }, batt: { pct: 82, mv: 3940, chg: false }, rssi: -61, fw: '0.1.0-sim' }, token)
  console.log(`[fw] next_poll_s=${sync.next_poll_s} → deep sleep`)
  return { token, copiedLogId: copy.log_id, copiedText: cur?.t }
}

// ───────────────────────────── cli ─────────────────────────────
const [mode, arg] = process.argv.slice(2)
if (mode === 'mock') {
  const { port } = await startMock(Number(arg) || 8787)
  console.log(`mock LOT device API on http://127.0.0.1:${port}${API}  (approve: /mock/approve?code=XXX-XXXX, log: /mock/log)`)
} else if (mode === 'device') {
  if (!arg) throw new Error('usage: device <baseUrl>')
  await runDevice(arg)
} else if (mode === 'demo') {
  const { server, state, port } = await startMock(0)
  const base = `http://127.0.0.1:${port}`
  const out = await runDevice(base, { approve: (code) => fetch(`${base}/mock/approve?code=${code}`) })
  const logRow = state.log.find((l) => l.id === out.copiedLogId)
  const pass = logRow?.event === 'device_copy' && logRow.text === 'Coffee time!' && state.log.some((l) => l.event === 'device_env')
  console.log(`\nLog tab now has: ${state.log.map((l) => l.event).join(', ')}`)
  console.log(pass ? 'DEMO PASS: "Coffee time!" displayed and Copy reached the Log as device_copy' : 'DEMO FAIL')
  server.close()
  process.exit(pass ? 0 : 1)
} else {
  console.log('usage: node device-sim.mjs mock [port] | device <baseUrl> | demo')
}
