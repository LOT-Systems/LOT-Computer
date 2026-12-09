#!/usr/bin/env node
// LOT Systems · lot-bridge — device simulator, pairing helper and capsule tool for LOT-HW-01.
//
//   lot-bridge decode <hex|file>                 decode a session capsule
//   lot-bridge simulate [--copy] [--photo]       build a sample capsule and print hex + size
//   lot-bridge send --base URL --token T [--copy m_id]   POST a capsule to /api/device/v1/events
//   lot-bridge inbox --base URL --token T        GET /api/device/v1/inbox
//   lot-bridge pair --base URL --device ID --code 123456
'use strict'
const fs = require('node:fs')
const { packCapsule, unpackCapsule } = require('./capsule')

function arg(name, def) {
  const i = process.argv.indexOf(`--${name}`)
  if (i === -1) return def
  const v = process.argv[i + 1]
  return v === undefined || v.startsWith('--') ? true : v
}

function sample(opts = {}) {
  const events = []
  if (opts.copy) events.push({ k: 'copy', m: typeof opts.copy === 'string' ? opts.copy : 'm_demo' })
  if (opts.photo) events.push({ k: 'photo', ref: 'u_demo' })
  return packCapsule({
    deviceId: opts.deviceId || 'a1b2c3d4e5f60718',
    session: 42,
    time: Math.floor(Date.now() / 1000),
    battery: 87,
    events,
    env: { tempC: 18.24, rh: 41.3, hPa: 1013.2, iaq: 52, cls: 0 },
  })
}

async function http(method, url, { token, body, type } = {}) {
  const res = await fetch(url, {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...(type ? { 'content-type': type } : {}) },
    body,
  })
  const text = await res.text()
  console.log(res.status, text)
  if (!res.ok) process.exitCode = 1
}

async function main() {
  const cmd = process.argv[2]
  const base = arg('base', 'https://lot-systems.com') + '/api/device/v1'
  switch (cmd) {
    case 'decode': {
      const src = process.argv[3]
      if (!src) throw new Error('usage: decode <hex|file>')
      const buf = fs.existsSync(src) ? fs.readFileSync(src) : Buffer.from(src, 'hex')
      console.log(JSON.stringify(unpackCapsule(buf), null, 2))
      break
    }
    case 'simulate': {
      const buf = sample({ copy: arg('copy'), photo: arg('photo') })
      const json = JSON.stringify(unpackCapsule(buf))
      console.log(`capsule ${buf.length} B (JSON equivalent ${Buffer.byteLength(json)} B)`)
      console.log(buf.toString('hex'))
      break
    }
    case 'send':
      await http('POST', `${base}/events`, { token: arg('token'), body: sample({ copy: arg('copy') }), type: 'application/cbor+deflate' })
      break
    case 'inbox':
      await http('GET', `${base}/inbox?since=${arg('since', '')}`, { token: arg('token') })
      break
    case 'pair':
      await http('POST', `${base}/pair`, {
        body: JSON.stringify({ deviceId: arg('device'), pairCode: String(arg('code')), fw: 'sim-0.1.0' }),
        type: 'application/json',
      })
      break
    default:
      console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(1, 9).join('\n').replace(/^\/\/ ?/gm, ''))
  }
}

main().catch((e) => {
  console.error(e.message)
  process.exit(1)
})
