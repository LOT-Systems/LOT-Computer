/**
 * LOT SYSTEMS CORPORATION — Calendar core unit tests.
 * Run: npx tsx scripts/tests/test-calendar.ts
 */
import assert from 'node:assert/strict'
import {
  alertLogText,
  computeDueAlerts,
  entryRef,
  entryTimestamp,
  firedKeysFromLogs,
  formatCountdown,
  formatDTG,
  isValidDate,
  nextAlertAt,
  normalizeTime,
  parseEntries,
  precedence,
  restoreAlerts,
  supersededKeys,
  zoneLetter,
} from '../../src/client/utils/calendar'

let passed = 0
function test(name: string, fn: () => void) {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (e) {
    console.error(`  ✗ ${name}`)
    throw e
  }
}

const MIN = 60_000
const log = (id: string, event: string, metadata: any, createdAt = '2026-12-01T10:00:00Z') => ({ id, event, metadata, createdAt })

console.log('calendar core')

test('normalizeTime accepts loose input', () => {
  assert.equal(normalizeTime('9'), '09:00')
  assert.equal(normalizeTime('930'), '09:30')
  assert.equal(normalizeTime('0930'), '09:30')
  assert.equal(normalizeTime('21:15'), '21:15')
  assert.equal(normalizeTime('21.15'), '21:15')
  assert.equal(normalizeTime('9pm'), '21:00')
  assert.equal(normalizeTime('12am'), '00:00')
  assert.equal(normalizeTime('12 pm'), '12:00')
  assert.equal(normalizeTime('9:30 am'), '09:30')
})

test('normalizeTime rejects garbage', () => {
  for (const bad of ['', '24', '2460', '13pm', 'abc', '9:7', '99:99', '0am']) {
    assert.equal(normalizeTime(bad), null, bad)
  }
})

test('isValidDate rejects impossible dates', () => {
  assert.ok(isValidDate('2026-02-28'))
  assert.ok(!isValidDate('2026-02-30'))
  assert.ok(!isValidDate('2026-13-01'))
  assert.ok(!isValidDate('26-1-1'))
  assert.ok(!isValidDate(undefined))
})

test('parseEntries: drops malformed, sorts, applies latest status', () => {
  const logs = [
    log('a', 'calendar_entry', { date: '2026-12-07', time: '14:30', text: 'Call K', entryType: 'call' }),
    log('b', 'calendar_entry', { date: '2026-12-07', text: 'All day', entryType: 'note' }),
    log('c', 'calendar_entry', { date: '2026-12-06', time: '09:00', text: 'Early', entryType: 'task' }),
    log('bad1', 'calendar_entry', { date: 'nope', text: 'x' }),
    log('bad2', 'calendar_entry', { date: '2026-12-07', text: '   ' }),
    log('d', 'calendar_entry', { date: '2026-12-08', time: '25:00', text: 'Bad time → all day', entryType: 'weird' }),
    log('s1', 'calendar_status', { entryId: 'a', status: 'done' }, '2026-12-01T11:00:00Z'),
    log('s2', 'calendar_status', { entryId: 'a', status: 'open' }, '2026-12-01T12:00:00Z'),
    log('s3', 'calendar_status', { entryId: 'c', status: 'cancelled' }, '2026-12-01T12:00:00Z'),
  ]
  const entries = parseEntries(logs)
  assert.deepEqual(entries.map(e => e.id), ['c', 'b', 'a', 'd'])
  assert.equal(entries.find(e => e.id === 'a')!.status, 'open')
  assert.equal(entries.find(e => e.id === 'c')!.status, 'cancelled')
  const d = entries.find(e => e.id === 'd')!
  assert.equal(d.time, null)
  assert.equal(d.type, 'note')
})

test('legacy entries (no time field) still parse', () => {
  const entries = parseEntries([log('x', 'calendar_entry', { date: '2026-12-07', text: 'Old', entryType: 'task' })])
  assert.equal(entries.length, 1)
  assert.equal(entries[0].time, null)
})

const [entry] = parseEntries([log('e1', 'calendar_entry', { date: '2026-12-07', time: '14:30', text: 'Sync', entryType: 'call' })])
const t0 = entryTimestamp('2026-12-07', '14:30')

test('no alerts before T-15', () => {
  assert.equal(computeDueAlerts([entry], new Set(), t0 - 16 * MIN).length, 0)
})

test('T-15 fires at T-15, on time', () => {
  const due = computeDueAlerts([entry], new Set(), t0 - 15 * MIN)
  assert.equal(due.length, 1)
  assert.equal(due[0].stage, 'T-15')
  assert.equal(due[0].late, false)
  assert.equal(precedence(due[0]), 'PRIORITY')
})

test('T-0 supersedes un-fired T-15 (never both at once)', () => {
  const due = computeDueAlerts([entry], new Set(), t0 + 30_000)
  assert.equal(due.length, 1)
  assert.equal(due[0].stage, 'T-0')
  assert.equal(precedence(due[0]), 'FLASH')
  assert.deepEqual(supersededKeys(due[0]), ['e1:T-15'])
})

test('fired keys are never re-fired', () => {
  const fired = new Set(['e1:T-15', 'e1:T-0'])
  assert.equal(computeDueAlerts([entry], fired, t0 + MIN).length, 0)
})

test('late T-0 is IMMEDIATE, stale alerts are skipped', () => {
  const late = computeDueAlerts([entry], new Set(['e1:T-15']), t0 + 30 * MIN)
  assert.equal(late[0].late, true)
  assert.equal(precedence(late[0]), 'IMMEDIATE')
  assert.equal(computeDueAlerts([entry], new Set(), t0 + 7 * 60 * MIN).length, 0)
})

test('done / cancelled entries never alert', () => {
  for (const status of ['done', 'cancelled'] as const) {
    assert.equal(computeDueAlerts([{ ...entry, status }], new Set(), t0).length, 0)
  }
})

test('all-day entry alerts once at 09:00 as ROUTINE', () => {
  const [day] = parseEntries([log('d1', 'calendar_entry', { date: '2026-12-07', text: 'Birthday' })])
  const at = entryTimestamp('2026-12-07', null)
  assert.equal(new Date(at).getHours(), 9)
  assert.equal(computeDueAlerts([day], new Set(), at - MIN).length, 0)
  const due = computeDueAlerts([day], new Set(), at + MIN)
  assert.equal(due[0].stage, 'DAY')
  assert.equal(precedence(due[0]), 'ROUTINE')
})

test('firedKeysFromLogs reads calendar_alert logs', () => {
  const keys = firedKeysFromLogs([
    log('x', 'calendar_alert', { entryId: 'e1', stage: 'T-15' }),
    log('y', 'note', { entryId: 'e1', stage: 'T-0' }),
  ])
  assert.deepEqual([...keys], ['e1:T-15'])
})

test('nextAlertAt finds the soonest pending slot', () => {
  assert.equal(nextAlertAt([entry], new Set(), t0 - 60 * MIN), t0 - 15 * MIN)
  assert.equal(nextAlertAt([entry], new Set(['e1:T-15']), t0 - 10 * MIN), t0)
  assert.equal(nextAlertAt([entry], new Set(), t0 + MIN), null)
})

test('zone letters', () => {
  assert.equal(zoneLetter(0), 'Z')
  assert.equal(zoneLetter(60), 'A')
  assert.equal(zoneLetter(9 * 60), 'I')
  assert.equal(zoneLetter(10 * 60), 'K') // J skipped
  assert.equal(zoneLetter(-5 * 60), 'R')
  assert.equal(zoneLetter(-8 * 60), 'U')
  assert.equal(zoneLetter(330), 'J') // India, fractional
})

test('DTG + countdown formatting', () => {
  assert.match(formatDTG(t0), /^071430[A-Z] DEC 26$/)
  assert.equal(formatCountdown(t0, t0 - (2 * 60 + 14) * MIN), 'T-02:14')
  assert.equal(formatCountdown(t0, t0 + 5 * MIN), 'T+00:05')
  assert.equal(formatCountdown(t0, t0 - 3 * 24 * 60 * MIN), 'T-3D')
})

test('entryRef is stable and formatted', () => {
  assert.equal(entryRef('abc'), entryRef('abc'))
  assert.match(entryRef('550e8400-e29b-41d4-a716-446655440000'), /^CAL-[0-9A-F]{4}$/)
})

test('alertLogText is a single military line', () => {
  const [a] = computeDueAlerts([entry], new Set(), t0)
  const text = alertLogText(a)
  assert.match(text, /^\[FLASH\] CAL-[0-9A-F]{4} CALL · Sync · T-0 · 071430[A-Z] DEC 26$/)
})

test('T-15 pre-alert is never marked late', () => {
  const due = computeDueAlerts([entry], new Set(), t0 - 5 * MIN)
  assert.equal(due[0].stage, 'T-15')
  assert.equal(due[0].late, false)
})

test('restoreAlerts rebuilds pending, drops closed/stale/unknown', () => {
  const keys = ['e1:T-0', 'ghost:T-0', 'e1:BOGUS', 'nocolon']
  assert.deepEqual(restoreAlerts(keys, [entry], t0 + MIN).map(a => a.key), ['e1:T-0'])
  assert.equal(restoreAlerts(keys, [{ ...entry, status: 'done' }], t0 + MIN).length, 0)
  assert.equal(restoreAlerts(keys, [entry], t0 + 7 * 60 * MIN).length, 0)
})

test('slots before creation never fire (no LATE alert for back-dated entries)', () => {
  const [past] = parseEntries([log('p1', 'calendar_entry', { date: '2026-12-07', time: '14:30', text: 'Logged after', entryType: 'task' }, new Date(t0 + 5 * MIN).toISOString())])
  assert.equal(computeDueAlerts([past], new Set(), t0 + 6 * MIN).length, 0)
  const [mid] = parseEntries([log('m1', 'calendar_entry', { date: '2026-12-07', time: '14:30', text: 'Inside T-15', entryType: 'call' }, new Date(t0 - 5 * MIN).toISOString())])
  assert.equal(computeDueAlerts([mid], new Set(), t0 - 4 * MIN).length, 0)
  assert.equal(computeDueAlerts([mid], new Set(), t0)[0].stage, 'T-0')
})

console.log(`\n${passed} passed`)
