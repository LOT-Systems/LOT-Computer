#!/usr/bin/env node
// LOT HC-1 device simulator — exercises the /api/device/* contract (Doc 06).
// Node >= 18, no dependencies.
//   node device-sim.mjs mock                         offline end-to-end check
//   node device-sim.mjs pair --base URL --code 123456
//   node device-sim.mjs poll --base URL --token T
//   node device-sim.mjs copy --base URL --token T --nid ID --text "Coffee time!"
import http from 'node:http'
import crypto from 'node:crypto'

const args = Object.fromEntries(
  process.argv.slice(3).reduce((acc, v, i, a) => (v.startsWith('--') ? [...acc, [v.slice(2), a[i + 1]]] : acc), [])
)
const cmd = process.argv[2] || 'mock'

const env = () => ({ t: 21.4, rh: 41, p: 1013.2, iaq: 62 })

async function api(base, path, { token, method = 'GET', body, headers = {} } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      'content-type': 'application/json',
      'accept-encoding': 'gzip',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let json
  try { json = JSON.parse(text) } catch { json = { raw: text } }
  if (!res.ok) throw new Error(`${method} ${path} -> ${res.status} ${text.slice(0, 200)}`)
  return { json, bytes: Buffer.byteLength(text) }
}

const pair = (base, code) => api(base, '/api/device/pair', { method: 'POST', body: { code, hw: 'HC-1', fw: '0.1.0-sim', mac: 'sim' } })
const poll = (base, token, since = '') => {
  const e = env()
  return api(base, `/api/device/notifications?since=${encodeURIComponent(since)}`, {
    token,
    headers: { 'x-lot-t': e.t, 'x-lot-rh': e.rh, 'x-lot-p': e.p, 'x-lot-iaq': e.iaq, 'x-lot-bat': 87 },
  })
}
const copy = (base, token, nid, t) =>
  api(base, '/api/device/copy', { token, method: 'POST', body: { nid, t, pressedAt: new Date().toISOString(), env: env(), tag: 'desk' } })

// ---- in-process mock of the server contract (mirrors Doc 06) ----
function mockServer() {
  const state = { codes: new Set(['482913']), tokens: new Map(), logs: [], seen: new Set() }
  const server = http.createServer(async (req, res) => {
    const chunks = []
    for await (const c of req) chunks.push(c)
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks).toString()) : {}
    const send = (s, o) => { res.writeHead(s, { 'content-type': 'application/json' }); res.end(JSON.stringify(o)) }
    const url = new URL(req.url, 'http://x')
    const auth = (req.headers.authorization || '').replace(/^Bearer /, '')
    const hash = crypto.createHash('sha256').update(auth).digest('hex')
    if (req.method === 'POST' && url.pathname === '/api/device/pair') {
      if (!state.codes.delete(body.code)) return send(400, { error: 'bad code' })
      const token = crypto.randomBytes(24).toString('base64url')
      state.tokens.set(crypto.createHash('sha256').update(token).digest('hex'), 'dev_1')
      return send(200, { deviceId: 'dev_1', token })
    }
    if (!state.tokens.has(hash)) return send(401, { error: 'unauthorized' })
    if (req.method === 'GET' && url.pathname === '/api/device/notifications') {
      return send(200, {
        cursor: new Date().toISOString(),
        next_poll_s: 900,
        messages: [{ id: 'n_8f2c', t: 'Coffee time!', k: 'ritual', p: 1, at: new Date().toISOString() }],
      })
    }
    if (req.method === 'POST' && url.pathname === '/api/device/copy') {
      const key = `${body.nid}|${body.pressedAt}`
      if (!state.seen.has(key)) {
        state.seen.add(key)
        state.logs.push({ event: 'device_copy', text: body.t, metadata: { source: 'hc-1', env: body.env, tag: body.tag } })
      }
      return send(200, { ok: true, logId: `log_${state.logs.length}` })
    }
    send(404, { error: 'not found' })
  })
  return { server, state }
}

async function runMock() {
  const { server, state } = mockServer()
  await new Promise((r) => server.listen(0, r))
  const base = `http://127.0.0.1:${server.address().port}`
  const checks = []
  const check = (name, ok) => { checks.push([name, ok]); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}`) }
  try {
    const p = await pair(base, '482913')
    check('pair returns token', typeof p.json.token === 'string')
    let rejected = false
    try { await poll(base, 'wrong') } catch { rejected = true }
    check('bad token rejected (401)', rejected)
    const n = await poll(base, p.json.token)
    check('poll returns a message', n.json.messages?.[0]?.t === 'Coffee time!')
    check(`poll payload <= 512 B (${n.bytes} B)`, n.bytes <= 512)
    check('message text <= 52 chars', n.json.messages.every((m) => m.t.length <= 52))
    const m = n.json.messages[0]
    const c = await copy(base, p.json.token, m.id, m.t)
    check('copy acknowledged', c.json.ok === true)
    check('copy wrote device_copy Log row', state.logs.at(-1)?.event === 'device_copy')
  } finally {
    server.close()
  }
  const failed = checks.filter(([, ok]) => !ok).length
  console.log(`\n${checks.length - failed}/${checks.length} checks passed`)
  process.exit(failed ? 1 : 0)
}

const base = args.base
if (cmd === 'mock') await runMock()
else if (cmd === 'pair') console.log((await pair(base, args.code)).json)
else if (cmd === 'poll') console.log((await poll(base, args.token, args.since)).json)
else if (cmd === 'copy') console.log((await copy(base, args.token, args.nid, args.text)).json)
else console.error('usage: device-sim.mjs mock|pair|poll|copy')
