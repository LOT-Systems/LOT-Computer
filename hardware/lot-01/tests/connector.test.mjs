// Unit test for the pure logic of src/server/routes/device-api.ts (no database).
// Run: node hardware/lot-01/tests/connector.test.mjs
import * as esbuild from 'esbuild'
import assert from 'node:assert/strict'
import path from 'node:path'
import fs from 'node:fs'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../../..')
const out = path.join(root, 'node_modules/.cache/lot01/device-api.mjs')
await esbuild.build({
  entryPoints: [path.join(root, 'src/server/routes/device-api.ts')],
  bundle: true, platform: 'node', format: 'esm', outfile: out, logLevel: 'error',
  external: ['dayjs', 'dayjs/*', 'sequelize', 'fastify'],
  plugins: [{ name: 'stub', setup(b) {
    b.onResolve({ filter: /^#server\// }, (a) => ({ path: a.path, namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({ contents: 'export const sequelize={};export const aiEngineManager={};export const getLogContext=async()=>({})', loader: 'js' }))
  } }],
})
process.chdir(root)
const m = await import(out)
const dayjs = (await import('dayjs')).default
let n = 0
const t = (name, fn) => { fn(); n++; console.log('ok', name) }

t('token format', () => assert.match(m.newToken(), m.TOKEN_RE))
t('compressNote collapses + trims to 64', () => {
  assert.equal(m.compressNote('  Coffee \n\t time! '), 'Coffee time!')
  const long = m.compressNote('x'.repeat(200))
  assert.equal(long.length, 64); assert.ok(long.endsWith('…'))
  assert.equal(m.compressNote(42), '')
})
t('sanitizeTelemetry drops out-of-range, rounds 0.1', () => {
  assert.deepEqual(m.sanitizeTelemetry({ t: 22.44, h: 140, p: 1013.25, b: 'x', iaq: 48 }), { t: 22.4, p: 1013.3, iaq: 48 })
})
t('Coffee time! at 10:05 local', () => {
  const r = m.ruleMessage(undefined, dayjs('2026-12-16T10:05:00'))
  assert.equal(r.t, 'Coffee time!')
})
t('no rule at 11:00', () => assert.equal(m.ruleMessage(undefined, dayjs('2026-12-16T11:00:00')), null))
t('battery low beats circadian', () => {
  assert.equal(m.ruleMessage({ b: 5, at: 0 }, dayjs('2026-12-16T10:05:00')).t, 'Battery low. Place on charger.')
})
t('queue: priority desc, then oldest; expired dropped; rule not repeated', () => {
  const now = 1000
  const dev = { q: [
    { id: 'a', t: 'old low', p: 1, exp: 2000, at: 1 },
    { id: 'b', t: 'high', p: 3, exp: 2000, at: 5 },
    { id: 'c', t: 'expired', p: 9, exp: 900, at: 0 },
  ] }
  assert.equal(m.pickNote(dev, now, dayjs()).note.id, 'b')
  assert.equal(dev.q.length, 2)
  const d2 = { q: [], lastNoteId: m.ruleMessage(undefined, dayjs('2026-12-16T10:05:00')).id }
  assert.equal(m.pickNote(d2, now, dayjs('2026-12-16T10:20:00')).note, null)
})
console.log(`\n${n} tests passed`)
