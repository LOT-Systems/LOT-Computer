/**
 * LOT Pager device API — pure helper tests (no DB).
 * Run: npx tsx scripts/tests/test-device-api.ts
 */
import assert from 'assert'
import {
  compressPagerText,
  ambientNudge,
  newDeviceToken,
  hashDeviceToken,
  PAGER_MAX_CHARS,
  pollSecondsFor,
} from '../../src/server/routes/device-api'

let pass = 0
const t = (name: string, fn: () => void) => { fn(); pass++; console.log('  ✓', name) }

t('compress: ascii fold + whitespace', () => {
  assert.equal(compressPagerText('  Café “time” — now…  '), 'Cafe "time" - now...')
})
t('compress: clamps to 64 with ~', () => {
  const out = compressPagerText('x'.repeat(200))
  assert.equal(out.length, PAGER_MAX_CHARS)
  assert.ok(out.endsWith('~'))
})
t('compress: strips emoji', () => {
  assert.equal(compressPagerText('Coffee time! ☕'), 'Coffee time!')
})
t('ambient: 10:30 → Coffee time!', () => {
  const m = ambientNudge(10, 40, '20261219')
  assert.equal(m?.text, 'Coffee time!')
  assert.equal(m?.id, 'amb-20261219-1030')
})
t('ambient: 03:00 → none', () => {
  assert.equal(ambientNudge(3, 0, '20261219'), null)
})
t('token: format + hash', () => {
  const { id, token } = newDeviceToken()
  assert.match(token, /^lotd_[a-f0-9]{12}_[A-Za-z0-9_-]{20,}$/)
  assert.ok(token.includes(id))
  assert.equal(hashDeviceToken(token).length, 64)
  assert.notEqual(hashDeviceToken(token), hashDeviceToken(newDeviceToken().token))
})
t('poll: day 600 / night 1800', () => {
  assert.equal(pollSecondsFor(12), 600)
  assert.equal(pollSecondsFor(23), 1800)
  assert.equal(pollSecondsFor(3), 1800)
  assert.equal(pollSecondsFor(7), 600)
})
console.log(`device-api: ${pass} passed`)
