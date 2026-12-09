'use strict'
const test = require('node:test')
const assert = require('node:assert')
const cbor = require('../src/cbor')
const { packCapsule, unpackCapsule, capsuleToLogRows, envLine } = require('../src/capsule')

test('cbor round-trip', () => {
  const v = { a: 1, b: -500, c: 'Coffee time.', d: [0, 23, 24, 255, 256, 65535, 65536, 4294967295], e: Buffer.from([1, 2]), f: null, g: true }
  assert.deepStrictEqual(cbor.decode(cbor.encode(v)), v)
})

test('cbor rejects floats and trailing bytes', () => {
  assert.throws(() => cbor.encode(1.5))
  assert.throws(() => cbor.decode(Buffer.from([0x01, 0x02])))
})

test('capsule round-trip and size budget', () => {
  const buf = packCapsule({
    deviceId: 'a1b2c3d4e5f60718', session: 42, time: 1796800000, battery: 87,
    events: [{ k: 'copy', m: 'm_9f2' }, { k: 'ack', m: 'm_9f2' }],
    env: { tempC: 18.24, rh: 41.3, hPa: 1013.2, iaq: 52, cls: 0 },
  })
  assert.ok(buf.length <= 140, `capsule too large: ${buf.length} B`)
  const c = unpackCapsule(buf)
  assert.strictEqual(c.deviceId, 'a1b2c3d4e5f60718')
  assert.strictEqual(c.session, 42)
  assert.strictEqual(c.battery, 87)
  assert.deepStrictEqual(c.env, { tempC: 18.24, rh: 41.3, hPa: 1013.2, iaq: 52, cls: 0 })
  assert.strictEqual(c.events.length, 2)
})

test('capsule maps COPY to a device_copy Log row', () => {
  const c = unpackCapsule(packCapsule({ deviceId: '0000000000000001', session: 1, time: 0, battery: 50, events: [{ k: 'copy', m: 'm1' }, { k: 'ack', m: 'm1' }, { k: 'copy', m: 'unknown' }] }))
  const rows = capsuleToLogRows(c, (id) => (id === 'm1' ? 'Coffee time.' : null))
  assert.deepStrictEqual(rows, [{ event: 'device_copy', text: 'Coffee time.', metadata: { deviceId: '0000000000000001', messageId: 'm1', session: 1 } }])
})

test('env line follows LOT voice', () => {
  assert.strictEqual(envLine({ tempC: 18.24, rh: 41.3, iaq: 52 }), 'Room 18.2°C · 41% · IAQ 52.')
})

test('rejects bad device id', () => {
  assert.throws(() => packCapsule({ deviceId: 'xyz', session: 0, time: 0, battery: 0 }))
})
