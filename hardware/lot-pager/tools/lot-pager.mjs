#!/usr/bin/env node
// LOT Pager (SQUARE-01) — host software for the LOT API Connector.
// Zero dependencies. Node 18+ (global fetch).
//
//   node lot-pager.mjs pair      [--name "Desk"]           (needs LOT_SESSION cookie)
//   node lot-pager.mjs devices                              (needs LOT_SESSION cookie)
//   node lot-pager.mjs page      "Coffee time!"             (needs LOT_SESSION cookie)
//   node lot-pager.mjs provision --port /dev/ttyACM0 --ssid X --pass Y --token lotd_...
//   node lot-pager.mjs simulate  --token lotd_...           (virtual device, no hardware)
//
// Env: LOT_HOST (default https://lot-systems.com), LOT_SESSION (value of the site's
// session cookie, copied from the browser), LOT_COOKIE_NAME (default "auth_token").

import fs from 'node:fs'
import readline from 'node:readline'
import { execFileSync } from 'node:child_process'

const HOST = process.env.LOT_HOST || 'https://lot-systems.com'
const [, , cmd, ...rest] = process.argv

function flags(argv) {
  const out = { _: [] }
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith('--')) out[argv[i].slice(2)] = argv[i + 1]?.startsWith('--') ? true : argv[++i]
    else out._.push(argv[i])
  }
  return out
}
const f = flags(rest)

async function site(method, path, body) {
  const session = process.env.LOT_SESSION
  if (!session) throw new Error('Set LOT_SESSION to your lot-systems.com session cookie value')
  const name = process.env.LOT_COOKIE_NAME || 'auth_token'
  const r = await fetch(HOST + path, {
    method,
    headers: { cookie: `${name}=${session}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`${r.status} ${j.error || j.message || ''}`)
  return j
}

async function device(token, method, path, body) {
  const r = await fetch(`${HOST}/device-api/v1${path}`, {
    method,
    headers: {
      authorization: `Bearer ${token}`,
      'x-lot-fw': 'sim-0.1.0',
      ...(body ? { 'content-type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  })
  const j = await r.json().catch(() => ({}))
  if (!r.ok) throw new Error(`${r.status} ${j.error || j.message || ''}`)
  return j
}

function screen(text, meta = '') {
  const w = 22
  const words = String(text).split(' ')
  const lines = ['']
  for (const wd of words) {
    if ((lines.at(-1) + ' ' + wd).trim().length > w) lines.push(wd)
    else lines[lines.length - 1] = (lines.at(-1) + ' ' + wd).trim()
  }
  const bar = '─'.repeat(w + 2)
  console.log(`┌${bar}┐\n│ ${'LOT'.padEnd(w - meta.length)}${meta} │\n├${bar}┤`)
  for (const l of [...lines, '', ''].slice(0, Math.max(4, lines.length))) console.log(`│ ${l.padEnd(w)} │`)
  console.log(`├${bar}┤\n│ ${'[c] copy  [d] dismiss'.padEnd(w)} │\n└${bar}┘`)
}

async function simulate(token) {
  if (!token) throw new Error('--token lotd_... required')
  let current = null
  let polls = 0
  const tick = async () => {
    if (polls++ % 3 === 0) {
      const tempC = 21 + Math.random() * 3
      await device(token, 'POST', '/telemetry', {
        tempC, humidity: 40 + Math.random() * 10, pressureHpa: 1013, batteryPct: 87, charging: false, rssi: -58,
      })
    }
    const inbox = await device(token, 'GET', '/inbox')
    if (inbox.pages?.length) {
      current = inbox.pages.at(-1)
      process.stdout.write('\x07')
      screen(current.text, '87%')
      await device(token, 'POST', '/ack', { ids: inbox.pages.map((p) => p.id) })
    } else {
      console.log(`[${new Date().toLocaleTimeString()}] no new pages (next poll in ${inbox.next}s)`)
    }
    return Math.max(10, Math.min(Number(f.interval) || inbox.next || 600, 3600))
  }
  readline.emitKeypressEvents(process.stdin)
  if (process.stdin.isTTY) process.stdin.setRawMode(true)
  process.stdin.on('keypress', async (_s, key) => {
    if (key.ctrl && key.name === 'c') process.exit(0)
    if (key.name === 'c') {
      if (!current) return console.log('nothing to copy')
      const r = await device(token, 'POST', '/copy', { pageId: current.id, text: current.text })
      console.log(`Copied to Log ✓ (${r.id})`)
    }
    if (key.name === 'd') { current = null; console.log('dismissed') }
    if (key.name === 'p') { await tick() }
  })
  console.log(`Simulating SQUARE-01 against ${HOST}. Keys: c=copy d=dismiss p=poll now, ctrl-c quit`)
  const loop = async () => { const next = await tick().catch((e) => (console.error(e.message), 60)); setTimeout(loop, next * 1000) }
  loop()
}

function provision({ port, ssid, pass = '', token, host }) {
  if (!port || !ssid || !token) throw new Error('--port, --ssid and --token are required')
  if (process.platform === 'win32') throw new Error('Use WSL or a serial terminal on Windows (see Firmware manual §4)')
  execFileSync('stty', [process.platform === 'darwin' ? '-f' : '-F', port, '115200', 'raw', '-echo'])
  const fd = fs.openSync(port, 'r+')
  const send = (line) => fs.writeSync(fd, line + '\n')
  send(`WIFI ${ssid}\t${pass}`)
  send(`TOKEN ${token}`)
  if (host) send(`HOST ${host}`)
  send('INFO')
  send('DONE')
  fs.closeSync(fd)
  console.log('Provisioning commands sent. Watch the device screen; it will poll within a minute.')
}

const usage = () => console.log(fs.readFileSync(new URL(import.meta.url)).toString().split('\n').slice(1, 14).join('\n'))

try {
  if (cmd === 'pair') {
    const r = await site('POST', '/api/devices/pair', { name: f.name || 'LOT Pager', serial: f.serial })
    console.log(`Paired ${r.device.name} (${r.device.id})\nDevice token (shown once — store it now):\n${r.token}`)
  } else if (cmd === 'devices') {
    console.table((await site('GET', '/api/devices')).devices)
  } else if (cmd === 'page') {
    console.log(await site('POST', '/api/devices/page', { text: f._.join(' ') }))
  } else if (cmd === 'provision') {
    provision(f)
  } else if (cmd === 'simulate') {
    await simulate(f.token || process.env.LOT_DEVICE_TOKEN)
  } else {
    usage()
  }
} catch (e) {
  console.error('error:', e.message)
  process.exit(1)
}
