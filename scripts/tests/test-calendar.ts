/**
 * Calendar engine tests — run with `npm run test:calendar`.
 * Pure logic only (src/client/utils/calendar.ts); no DOM, no network.
 */
import assert from 'node:assert/strict'
import {
  buildEntries,
  dueAlerts,
  entryEpoch,
  firedAlertKeys,
  formatTMinus,
  isValidDate,
  localDateKey,
  milTime,
  nextAlertBoundary,
  overdue,
  parseTime,
  upcoming,
} from '../../src/client/utils/calendar.ts'

let passed = 0
const test = (name: string, fn: () => void) => {
  try {
    fn()
    passed++
    console.log(`  PASS  ${name}`)
  } catch (err) {
    console.error(`  FAIL  ${name}`)
    throw err
  }
}

const at = (date: string, time: string) => entryEpoch(date, time)
const MIN = 60_000

const entryLog = (id: string, meta: Record<string, any>, createdAt = '2026-12-01T00:00:00Z') => ({
  id,
  event: 'calendar_entry',
  text: '[SCHEDULE]',
  metadata: meta,
  createdAt,
})

console.log('CALENDAR ENGINE')

test('parseTime accepts military and colon forms', () => {
  assert.equal(parseTime('1430'), '14:30')
  assert.equal(parseTime('14:30'), '14:30')
  assert.equal(parseTime('930'), '09:30')
  assert.equal(parseTime('9'), '09:00')
  assert.equal(parseTime('0000'), '00:00')
  assert.equal(parseTime(''), null)
  assert.equal(parseTime('  '), null)
  assert.equal(parseTime('2460'), undefined)
  assert.equal(parseTime('25'), undefined)
  assert.equal(parseTime('noon'), undefined)
})

test('isValidDate rejects impossible dates', () => {
  assert.equal(isValidDate('2026-02-29'), false)
  assert.equal(isValidDate('2028-02-29'), true)
  assert.equal(isValidDate('2026-12-15'), true)
  assert.equal(isValidDate('2026-1-5'), false)
  assert.equal(isValidDate(undefined), false)
})

test('formatTMinus / milTime', () => {
  assert.equal(formatTMinus(90 * MIN + 5000), 'T-01:30:05')
  assert.equal(formatTMinus(-3 * MIN), 'T+00:03:00')
  assert.equal(formatTMinus(3 * 86_400_000 + 4 * 3_600_000), 'T-3D 04:00')
  assert.equal(milTime('09:05'), '0905')
  assert.equal(milTime(null), '----')
})

test('buildEntries: legacy entries get log id, invalid dropped, sorted', () => {
  const logs = [
    entryLog('L1', { date: '2026-12-16', text: 'b', entryType: 'task', time: '10:00', id: 'E1' }),
    entryLog('L2', { date: '2026-12-16', text: 'a', entryType: 'note' }), // legacy, all-day
    entryLog('L3', { date: '2026-13-01', text: 'bad' }),
    entryLog('L4', { date: '2026-12-15', text: '' }),
    entryLog('L5', { date: '2026-12-16', text: 'c', time: '7pm', entryType: 'weird' }),
  ]
  const es = buildEntries(logs)
  assert.deepEqual(es.map((e) => e.id), ['L2', 'L5', 'E1'])
  assert.equal(es[1].time, null) // invalid time → all-day
  assert.equal(es[1].type, 'note') // unknown type → note
})

test('buildEntries: latest status wins', () => {
  const logs = [
    { id: 'S2', event: 'calendar_status', metadata: { entryId: 'E1', status: 'open' }, createdAt: '2026-12-03T00:00:00Z' },
    { id: 'S1', event: 'calendar_status', metadata: { entryId: 'E1', status: 'done' }, createdAt: '2026-12-02T00:00:00Z' },
    { id: 'S3', event: 'calendar_status', metadata: { entryId: 'E2', status: 'cancelled' }, createdAt: '2026-12-02T00:00:00Z' },
    entryLog('L1', { id: 'E1', date: '2026-12-16', text: 'x', entryType: 'task' }),
    entryLog('L2', { id: 'E2', date: '2026-12-16', text: 'y', entryType: 'task' }),
  ]
  const es = buildEntries(logs)
  assert.equal(es.find((e) => e.id === 'E1')!.status, 'open')
  assert.equal(es.find((e) => e.id === 'E2')!.status, 'cancelled')
})

const base = buildEntries([
  entryLog('L1', { id: 'T', date: '2026-12-15', time: '14:30', text: 'call ops', entryType: 'call' }),
  entryLog('L2', { id: 'D', date: '2026-12-15', text: 'all day', entryType: 'task' }),
  entryLog('L3', { id: 'P', date: '2026-12-14', time: '09:00', text: 'past', entryType: 'task' }),
  entryLog('L4', { id: 'N', date: '2026-12-14', text: 'old note', entryType: 'note' }),
  entryLog('L5', { id: 'F', date: '2026-12-20', time: '08:00', text: 'future', entryType: 'task' }),
])

test('dueAlerts: nothing before the T-15 window', () => {
  const now = at('2026-12-15', '07:00')
  assert.deepEqual(dueAlerts(base, now, new Set()).map((a) => a.key), [])
})

test('dueAlerts: DAY from 0800, T-15 inside lead window', () => {
  const now = at('2026-12-15', '14:20')
  assert.deepEqual(dueAlerts(base, now, new Set()).map((a) => a.key), ['D:DAY', 'T:T-15'])
})

test('dueAlerts: late load yields T-0 only, never both phases', () => {
  const now = at('2026-12-15', '14:45')
  const keys = dueAlerts(base, now, new Set(['D:DAY'])).map((a) => a.key)
  assert.deepEqual(keys, ['T:T-0'])
})

test('dueAlerts: past grace window is silent; fired keys are idempotent', () => {
  assert.deepEqual(dueAlerts(base, at('2026-12-15', '15:31'), new Set(['D:DAY'])), [])
  assert.deepEqual(dueAlerts(base, at('2026-12-15', '14:31'), new Set(['D:DAY', 'T:T-0'])), [])
})

test('dueAlerts: resolved entries never alert', () => {
  const done = base.map((e) => ({ ...e, status: 'done' as const }))
  assert.deepEqual(dueAlerts(done, at('2026-12-15', '14:30'), new Set()), [])
})

test('firedAlertKeys reads the Log ledger', () => {
  const keys = firedAlertKeys([
    { id: 'a', event: 'calendar_alert', metadata: { entryId: 'T', phase: 'T-15' } },
    { id: 'b', event: 'note', metadata: { entryId: 'X', phase: 'T-0' } },
  ])
  assert.deepEqual([...keys], ['T:T-15'])
})

test('upcoming / overdue', () => {
  const now = at('2026-12-15', '16:00')
  assert.deepEqual(upcoming(base, now).map((e) => e.id), ['D', 'F'])
  // notes never go overdue; timed task yesterday does; today's 1430 call past grace does
  assert.deepEqual(overdue(base, now).map((e) => e.id), ['P', 'T'])
})

test('nextAlertBoundary picks the nearest future boundary', () => {
  const now = at('2026-12-15', '10:00')
  assert.equal(nextAlertBoundary(base, now), at('2026-12-15', '14:15') - now)
  assert.equal(nextAlertBoundary([], now), null)
})

test('localDateKey round-trips entryEpoch', () => {
  assert.equal(localDateKey(at('2026-12-31', '23:59')), '2026-12-31')
})

console.log(`\n${passed} passed`)
