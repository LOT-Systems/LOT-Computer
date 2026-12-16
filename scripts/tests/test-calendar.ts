/**
 * Calendar engine tests — pure logic in src/client/utils/calendar.ts
 * Usage: npx tsx --tsconfig tsconfig.json ./scripts/tests/test-calendar.ts
 */
import assert from 'node:assert/strict'
import {
  buildCalendarState, buildAgenda, dueAlerts, nextAlertAt, nextTimedEntry,
  parseTimeInput, formatDTG, formatCountdown, getMonthWeeks, entryMoment, compareEntries,
} from '../../src/client/utils/calendar'

let passed = 0
const t = (name: string, fn: () => void) => { fn(); passed++; console.log(`  PASS  ${name}`) }
const at = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi).getTime()
const log = (id: string, event: string, metadata: any, createdAt = at(2026, 12, 1)) =>
  ({ id, event, metadata, text: '', createdAt: new Date(createdAt) })

t('parseTimeInput', () => {
  assert.equal(parseTimeInput('1430'), '14:30')
  assert.equal(parseTimeInput('14:30'), '14:30')
  assert.equal(parseTimeInput('930'), '09:30')
  assert.equal(parseTimeInput('9'), '09:00')
  assert.equal(parseTimeInput('0000'), '00:00')
  assert.equal(parseTimeInput('2400'), null)
  assert.equal(parseTimeInput('1260'), null)
  assert.equal(parseTimeInput(''), null)
  assert.equal(parseTimeInput('12345'), null)
})

t('formatDTG', () => {
  assert.equal(formatDTG(at(2026, 12, 16, 14, 30)), '161430L DEC 26')
  assert.equal(formatDTG(at(2027, 1, 2, 3, 4)), '020304L JAN 27')
})

t('formatCountdown', () => {
  assert.equal(formatCountdown(2 * 3600e3 + 14 * 60e3 + 5e3), 'T-02:14:05')
  assert.equal(formatCountdown(3 * 86400e3 + 4 * 3600e3 + 10 * 60e3), 'T-3D 04:10')
  assert.equal(formatCountdown(-300e3), 'T+00:05:00')
})

t('getMonthWeeks: Monday-first, no overflow', () => {
  const feb = getMonthWeeks(2027, 1) // Feb 2027 starts Monday
  assert.equal(feb[0][0].format('YYYY-MM-DD'), '2027-02-01')
  assert.ok(feb.length >= 5 && feb.length <= 6)
  const dec = getMonthWeeks(2026, 11) // Dec 2026 starts Tuesday
  assert.equal(dec[0][0].format('YYYY-MM-DD'), '2026-11-30')
  assert.equal(dec[0][0].day(), 1)
  const last = dec[dec.length - 1]
  assert.ok(last.some(d => d.format('YYYY-MM-DD') === '2026-12-31'))
  const aug = getMonthWeeks(2026, 7) // Aug 2026: starts Sat, 31 days → 6 rows
  assert.equal(aug.length, 6)
})

const logs = [
  log('a', 'calendar_entry', { date: '2026-12-16', time: '14:30', text: 'Dentist', entryType: 'call' }),
  log('b', 'calendar_entry', { date: '2026-12-16', text: 'All day thing', entryType: 'note' }),
  log('c', 'calendar_entry', { date: '2026-12-12', text: 'File report', entryType: 'task' }),
  log('d', 'calendar_entry', { date: '2026-12-20', time: '0900', text: 'Scrubbed', entryType: 'task' }),
  log('legacy', 'calendar_entry', { date: '2026-12-18', text: 'Legacy entry', entryType: 'note' }),
  log('bad', 'calendar_entry', { date: 'nope', text: 'x' }),
  log('u1', 'calendar_update', { ref: 'd', action: 'scrub' }, at(2026, 12, 2)),
  log('al', 'calendar_alert', { ref: 'b', stage: 'DAY' }),
]

t('buildCalendarState folds entries/updates/alerts', () => {
  const { entries, firedAlerts } = buildCalendarState(logs)
  assert.equal(entries.length, 5)
  assert.equal(entries.find(e => e.id === 'd')!.status, 'scrub')
  assert.equal(entries.find(e => e.id === 'd')!.time, '09:00')
  assert.ok(firedAlerts.has('b:DAY'))
  // all-day before timed on same date
  assert.deepEqual(entries.filter(e => e.date === '2026-12-16').map(e => e.id), ['b', 'a'])
})

t('last update wins', () => {
  const { entries } = buildCalendarState([
    ...logs,
    log('u2', 'calendar_update', { ref: 'd', action: 'open' }, at(2026, 12, 3)),
  ])
  assert.equal(entries.find(e => e.id === 'd')!.status, 'open')
})

t('agenda: overdue tasks + upcoming open', () => {
  const { entries } = buildCalendarState(logs)
  const { overdue, upcoming } = buildAgenda(entries, at(2026, 12, 16, 10))
  assert.deepEqual(overdue.map(e => e.id), ['c'])
  assert.deepEqual(upcoming.map(e => e.id), ['b', 'a', 'legacy'])
})

t('alerts: T-15, T-0 suppression, dedupe, stale drop', () => {
  const { entries, firedAlerts } = buildCalendarState(logs)
  assert.equal(dueAlerts(entries, firedAlerts, at(2026, 12, 16, 14, 0)).length, 0)
  const pre = dueAlerts(entries, firedAlerts, at(2026, 12, 16, 14, 16))
  assert.deepEqual(pre.map(a => a.key), ['a:T-15'])
  assert.equal(pre[0].precedence, 'IMMEDIATE')
  const zero = dueAlerts(entries, firedAlerts, at(2026, 12, 16, 14, 31))
  assert.deepEqual(zero.map(a => a.key), ['a:T-0'])
  assert.equal(zero[0].precedence, 'FLASH')
  assert.equal(dueAlerts(entries, new Set([...firedAlerts, 'a:T-0']), at(2026, 12, 16, 14, 31)).length, 0)
  assert.equal(dueAlerts(entries, firedAlerts, at(2026, 12, 16, 21, 0)).length, 0) // >6h late
  // all-day: 09:00 alert; legacy entry on 18th
  const day = dueAlerts(entries, firedAlerts, at(2026, 12, 18, 9, 5))
  assert.deepEqual(day.map(a => a.key), ['legacy:DAY'])
  // scrubbed entries never alert
  assert.equal(dueAlerts(entries, firedAlerts, at(2026, 12, 20, 9, 1)).length, 0)
})

t('nextAlertAt / nextTimedEntry', () => {
  const { entries, firedAlerts } = buildCalendarState(logs)
  assert.equal(nextAlertAt(entries, firedAlerts, at(2026, 12, 16, 10)), at(2026, 12, 16, 14, 15))
  assert.equal(nextTimedEntry(entries, at(2026, 12, 16, 10))!.id, 'a')
  assert.equal(nextTimedEntry(entries, at(2026, 12, 16, 15)), null)
  assert.equal(entryMoment({ date: '2026-12-16', time: null }), at(2026, 12, 16))
  assert.equal(typeof compareEntries, 'function')
})

console.log(`\nCALENDAR ENGINE · ${passed} suites PASS`)
