// LOT Systems · Session capsule codec (doc LOT-HW-06 §4).
// capsule = raw-deflate(CBOR{v,d,s,t,b,e,w}) — must match firmware/main/lot_capsule.c
'use strict'
const zlib = require('node:zlib')
const cbor = require('./cbor')

const SCHEMA_VERSION = 1

function packCapsule({ deviceId, session, time, battery, events = [], env = null }) {
  if (!/^[0-9a-f]{16}$/.test(deviceId)) throw new Error('deviceId must be 16 hex chars')
  const obj = {
    v: SCHEMA_VERSION,
    d: Buffer.from(deviceId, 'hex'),
    s: session >>> 0,
    t: time >>> 0,
    b: battery & 0xff,
    e: events,
  }
  if (env) {
    obj.w = [
      Math.round(env.tempC * 100),
      Math.round(env.rh * 10),
      Math.round(env.hPa * 10),
      Math.round(env.iaq),
      env.cls | 0,
    ]
  }
  return zlib.deflateRawSync(cbor.encode(obj), { level: 9 })
}

function unpackCapsule(buf) {
  const obj = cbor.decode(zlib.inflateRawSync(buf, { maxOutputLength: 64 * 1024 }))
  if (obj.v !== SCHEMA_VERSION) throw new Error(`unsupported capsule version ${obj.v}`)
  const out = {
    version: obj.v,
    deviceId: Buffer.from(obj.d).toString('hex'),
    session: obj.s,
    time: new Date(obj.t * 1000).toISOString(),
    battery: obj.b,
    events: obj.e || [],
    env: null,
  }
  if (Array.isArray(obj.w)) {
    const [t, rh, p, iaq, cls] = obj.w
    out.env = { tempC: t / 100, rh: rh / 10, hPa: p / 10, iaq, cls }
  }
  return out
}

/** Map a decoded capsule to Log rows (event, text, metadata) per doc LOT-HW-07 §3. */
function capsuleToLogRows(capsule, lookupMessage) {
  const rows = []
  for (const ev of capsule.events) {
    if (ev.k === 'copy') {
      const text = lookupMessage(ev.m)
      if (text) rows.push({ event: 'device_copy', text, metadata: { deviceId: capsule.deviceId, messageId: ev.m, session: capsule.session } })
    } else if (ev.k === 'photo') {
      rows.push({ event: 'device_photo', text: 'Photo.', metadata: { deviceId: capsule.deviceId, ref: ev.ref, session: capsule.session } })
    }
  }
  return rows
}

function envLine(env) {
  return `Room ${env.tempC.toFixed(1)}°C · ${Math.round(env.rh)}% · IAQ ${env.iaq}.`
}

module.exports = { packCapsule, unpackCapsule, capsuleToLogRows, envLine, SCHEMA_VERSION }
