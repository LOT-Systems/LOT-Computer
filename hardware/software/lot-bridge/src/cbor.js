// LOT Systems · minimal CBOR (RFC 8949) subset for device session capsules.
// Supports: unsigned/negative ints, byte strings, text strings, arrays, maps, bool/null.
'use strict'

function head(major, n, out) {
  if (n < 24) out.push((major << 5) | n)
  else if (n < 0x100) out.push((major << 5) | 24, n)
  else if (n < 0x10000) out.push((major << 5) | 25, n >> 8, n & 0xff)
  else if (n <= 0xffffffff) out.push((major << 5) | 26, (n >>> 24) & 0xff, (n >>> 16) & 0xff, (n >>> 8) & 0xff, n & 0xff)
  else throw new RangeError('int > u32 not supported')
}

function enc(v, out) {
  if (v === null || v === undefined) return out.push(0xf6)
  if (v === false) return out.push(0xf4)
  if (v === true) return out.push(0xf5)
  if (typeof v === 'number') {
    if (!Number.isInteger(v)) throw new TypeError('floats not supported; scale to int')
    return v >= 0 ? head(0, v, out) : head(1, -1 - v, out)
  }
  if (typeof v === 'string') {
    const b = Buffer.from(v, 'utf8')
    head(3, b.length, out)
    for (const x of b) out.push(x)
    return
  }
  if (Buffer.isBuffer(v) || v instanceof Uint8Array) {
    head(2, v.length, out)
    for (const x of v) out.push(x)
    return
  }
  if (Array.isArray(v)) {
    head(4, v.length, out)
    for (const x of v) enc(x, out)
    return
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v)
    head(5, keys.length, out)
    for (const k of keys) {
      enc(k, out)
      enc(v[k], out)
    }
    return
  }
  throw new TypeError(`cannot encode ${typeof v}`)
}

function encode(v) {
  const out = []
  enc(v, out)
  return Buffer.from(out)
}

function decode(buf) {
  let i = 0
  function len(ai) {
    if (ai < 24) return ai
    if (ai === 24) return buf[i++]
    if (ai === 25) { const n = buf.readUInt16BE(i); i += 2; return n }
    if (ai === 26) { const n = buf.readUInt32BE(i); i += 4; return n }
    throw new Error(`unsupported additional info ${ai}`)
  }
  function item() {
    if (i >= buf.length) throw new Error('truncated CBOR')
    const b = buf[i++]
    const major = b >> 5
    const ai = b & 0x1f
    switch (major) {
      case 0: return len(ai)
      case 1: return -1 - len(ai)
      case 2: { const n = len(ai); const s = buf.subarray(i, i + n); i += n; return Buffer.from(s) }
      case 3: { const n = len(ai); const s = buf.toString('utf8', i, i + n); i += n; return s }
      case 4: { const n = len(ai); const a = []; for (let k = 0; k < n; k++) a.push(item()); return a }
      case 5: { const n = len(ai); const o = {}; for (let k = 0; k < n; k++) { const key = item(); o[key] = item() } return o }
      case 7:
        if (ai === 20) return false
        if (ai === 21) return true
        if (ai === 22) return null
        throw new Error(`unsupported simple ${ai}`)
      default: throw new Error(`unsupported major ${major}`)
    }
  }
  const v = item()
  if (i !== buf.length) throw new Error('trailing bytes in CBOR')
  return v
}

module.exports = { encode, decode }
