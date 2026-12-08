/**
 * Calendar engine tests — pure logic, no DB / network.
 *
 * Usage: yarn test:calendar
 */

import assert from 'node:assert/strict'
import {
  alertKey,
  buildCalendarState,
  calendarEntryTimestamp,
  computeDueAlerts,
  formatCountdown,
  formatDTG,
  isValidCalendarDate,
  nextAlertAt,
  parseCalendarTime,
  sanitizeCalendarEntryMetadata,
  upcomingEntries,
} from '../../src/shared/utils/calendar.ts'

let passed = 0
let failed = 0
function test(name: string, fn: () => void) {
  try {
    fn()
    passed++
    console.log(`  PASS  ${name}`)
  } catch (e: any) {
    failed++
    console.log(`  FAIL  ${name}\n        ${e?.message}`)
  }
}

const MIN = 60 * 1000
const log = (id: string, event: string, metadata: any, createdAt: string, text = 'x') => ({
  id, event, metadata, createdAt, text,
})

console.log('\nCALENDAR ENGINE // TEST RUN\n')

test('date validation rejects impossible dates', () => {
  assert.equal(isValidCalendarDate('2026-12-08'), true)
  assert.equal(isValidCalendarDate('2026-02-30'), false)
  assert.equal(isValidCalendarDate('2026-13-01'), false)
  assert.equal(isValidCalendarDate('12/08/2026'), false)
  assert.equal(isValidCalendarDate(undefined), false)
})

test('time parser normalises loose input', () => {
  assert.equal(parseCalendarTime('9'), '09:00')
  assert.equal(parseCalendarTime('930'), '09:30')
  assert.equal(parseCalendarTime('09:30'), '09:30')
  assert.equal(parseCalendarTime('21.05'), '21:05')
  assert.equal(parseCalendarTime('1405'), '14:05')
  assert.equal(parseCalendarTime('9h15'), '09:15')
  assert.equal(parseCalendarTime(''), null)
  assert.equal(parseCalendarTime('24:00'), null)
  assert.equal(parseCalendarTime('12:60'), null)
  assert.equal(parseCalendarTime('abc'), null)
  assert.equal(parseCalendarTime('123456'), null)
})

test('server sanitiser: valid / invalid / trims / defaults type', () => {
  assert.deepEqual(
    sanitizeCalendarEntryMetadata({ date: '2026-12-08', text: '  Call HQ ', entryType: 'call', time: '14:00', evil: 1 }),
    { date: '2026-12-08', text: 'Call HQ', entryType: 'call', time: '14:00' }
  )
  assert.deepEqual(
    sanitizeCalendarEntryMetadata({ date: '2026-12-08', text: 'x', entryType: 'bogus' }),
    { date: '2026-12-08', text: 'x', entryType: 'note' }
  )
  assert.equal(sanitizeCalendarEntryMetadata({ date: 'nope', text: 'x' }), null)
  assert.equal(sanitizeCalendarEntryMetadata({ date: '2026-12-08', text: '   ' }), null)
  assert.equal(sanitizeCalendarEntryMetadata({ date: '2026-12-08', text: 'x', time: '25:00' }), null)
  assert.equal(sanitizeCalendarEntryMetadata(null), null)
  assert.equal(sanitizeCalendarEntryMetadata({ date: '2026-12-08', text: 'y'.repeat(500) })!.text.length, 280)
})

const logs = [
  log('a', 'calendar_entry', { date: '2026-12-08', time: '14:00', text: 'Call HQ', entryType: 'call' }, '2026-12-01T10:00:00Z'),
  log('b', 'calendar_entry', { date: '2026-12-08', text: 'Ops review', entryType: 'task' }, '2026-12-01T10:01:00Z'),
  log('c', 'calendar_entry', { date: '2026-12-09', time: '08:00', text: 'Gym', entryType: 'task' }, '2026-12-01T10:02:00Z'),
  log('d', 'calendar_entry', { date: '2026-12-10', text: 'Idea', entryType: 'note' }, '2026-12-01T10:03:00Z'),
  log('e', 'calendar_entry', { date: 'broken', text: 'bad' }, '2026-12-01T10:04:00Z'),
  log('s1', 'calendar_status', { entryId: 'c', status: 'cancelled' }, '2026-12-02T10:00:00Z'),
  log('s2', 'calendar_status', { entryId: 'c', status: 'active' }, '2026-12-03T10:00:00Z'),
  log('s3', 'calendar_status', { entryId: 'zzz', status: 'done' }, '2026-12-03T10:00:00Z'),
  log('al', 'calendar_alert', { key: 'b:day', entryId: 'b' }, '2026-12-08T09:00:00Z'),
]

test('state fold: drops invalid, latest status wins, collects fired keys', () => {
  // Shuffle to prove ordering is by createdAt, not input order
  const { entries, firedAlertKeys } = buildCalendarState([...logs].reverse())
  assert.deepEqual(entries.map(e => e.id), ['b', 'a', 'c', 'd']) // all-day first within a day
  assert.equal(entries.find(e => e.id === 'c')!.status, 'active')
  assert.equal(firedAlertKeys.has('b:day'), true)
})

test('upcoming excludes done/cancelled and past days', () => {
  const { entries } = buildCalendarState([
    ...logs,
    log('s4', 'calendar_status', { entryId: 'a', status: 'done' }, '2026-12-04T10:00:00Z'),
  ])
  assert.deepEqual(upcomingEntries(entries, '2026-12-09').map(e => e.id), ['c', 'd'])
  assert.deepEqual(upcomingEntries(entries, '2026-12-08').map(e => e.id), ['b', 'c', 'd'])
})

test('alerts: PREP at T-15, EXECUTE at T-0, notes never alert', () => {
  const { entries } = buildCalendarState(logs)
  const due = calendarEntryTimestamp('2026-12-08', '14:00')
  assert.equal(computeDueAlerts(entries, new Set(['b:day']), due - 16 * MIN).length, 0)
  const prep = computeDueAlerts(entries, new Set(['b:day']), due - 15 * MIN)
  assert.deepEqual(prep.map(p => p.key), ['a:prep'])
  assert.equal(prep[0].late, false)
  const now = computeDueAlerts(entries, new Set(['b:day', 'a:prep']), due + 30 * 1000)
  assert.deepEqual(now.map(p => p.key), ['a:now'])
  const noteDay = calendarEntryTimestamp('2026-12-10', null) + 10 * 60 * MIN
  assert.equal(computeDueAlerts(entries, new Set(), noteDay).filter(a => a.entry.id === 'd').length, 0)
})

test('alerts: missed PREP collapses into EXECUTE, flagged late', () => {
  const { entries } = buildCalendarState(logs)
  const due = calendarEntryTimestamp('2026-12-08', '14:00')
  const out = computeDueAlerts(entries, new Set(['b:day']), due + 20 * MIN)
  assert.deepEqual(out.map(o => o.key), ['a:now'])
  assert.equal(out[0].late, true)
})

test('alerts: stale (>6h) never fire, all-day fires 09:00 until midnight', () => {
  const { entries } = buildCalendarState(logs)
  const due = calendarEntryTimestamp('2026-12-08', '14:00')
  assert.equal(computeDueAlerts(entries, new Set(['b:day']), due + 7 * 60 * MIN).length, 0)
  const dayStart = calendarEntryTimestamp('2026-12-08', null)
  assert.equal(computeDueAlerts(entries, new Set(), dayStart + 8 * 60 * MIN).length, 0)
  assert.deepEqual(computeDueAlerts(entries, new Set(), dayStart + 9 * 60 * MIN).map(a => a.key), ['b:day'])
})

test('alerts: idempotent — fired key never re-fires; done entry silent', () => {
  const { entries } = buildCalendarState([
    ...logs,
    log('s5', 'calendar_status', { entryId: 'a', status: 'done' }, '2026-12-04T10:00:00Z'),
  ])
  const due = calendarEntryTimestamp('2026-12-08', '14:00')
  assert.equal(computeDueAlerts(entries, new Set(['b:day']), due).length, 0)
  assert.equal(computeDueAlerts(entries, new Set([alertKey('b', 'day')]), due).length, 0)
})

test('nextAlertAt points at the soonest armed stage', () => {
  const { entries } = buildCalendarState(logs)
  const dayStart = calendarEntryTimestamp('2026-12-08', null)
  assert.equal(nextAlertAt(entries, new Set(), dayStart), dayStart + 9 * 60 * MIN)
  assert.equal(
    nextAlertAt(entries, new Set(['b:day']), dayStart),
    calendarEntryTimestamp('2026-12-08', '14:00') - 15 * MIN
  )
})

test('DTG + countdown formats', () => {
  assert.equal(formatDTG(new Date(2026, 11, 8, 14, 30).getTime()), '081430J DEC 26')
  assert.equal(formatCountdown(15 * MIN), 'T-00:15:00')
  assert.equal(formatCountdown(-(2 * MIN + 11 * 1000)), 'T+00:02:11')
  assert.equal(formatCountdown(3 * 24 * 60 * MIN + 4 * 60 * MIN), 'T-3D 04:00')
})

console.log(`\n${passed} passed, ${failed} failed\n`)
if (failed > 0) process.exit(1)
