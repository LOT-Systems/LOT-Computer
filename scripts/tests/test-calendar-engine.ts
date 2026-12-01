/**
 * Calendar engine verification — run: npx tsx scripts/tests/test-calendar-engine.ts
 */
import assert from 'node:assert/strict'
import {
  buildEntries, dueAlerts, firedAlertKeys, formatCountdown, formatDTG,
  parseTime, upcoming, alertKey, dateKey,
} from '../../src/client/utils/calendar'

let passed = 0
const t = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log('  ✓', name) }
  catch (e) { console.error('  ✗', name); throw e }
}

const L = (id: string, event: string, metadata: any, createdAt = '2026-12-01T00:00:00') =>
  ({ id, event, text: null, metadata, createdAt })

console.log('CALENDAR ENGINE')

t('parseTime accepts operator formats', () => {
  assert.equal(parseTime('930'), '09:30')
  assert.equal(parseTime('9:30'), '09:30')
  assert.equal(parseTime('0700'), '07:00')
  assert.equal(parseTime('21'), '21:00')
  assert.equal(parseTime('21.15'), '21:15')
  assert.equal(parseTime('00:00'), '00:00')
})
t('parseTime rejects garbage', () => {
  for (const bad of ['24:00', '12:60', 'abc', '1:2:3', '99999', '']) assert.equal(parseTime(bad), null, bad)
})

const logs = [
  L('a', 'calendar_entry', { date: '2026-12-01', time: '14:30', text: 'Sync', entryType: 'call' }),
  L('b', 'calendar_entry', { date: '2026-12-01', text: 'Legacy all-day', entryType: 'note' }),
  L('c', 'calendar_entry', { date: '2026-12-02', time: '09:00', text: 'Ship', entryType: 'task' }),
  L('d', 'calendar_entry', { date: 'bad', text: 'x' }),
  L('e', 'calendar_entry', { date: '2026-12-03', time: '10:00', text: 'Dropped', entryType: 'task' }),
  L('x1', 'calendar_ack', { entryId: 'e', action: 'cancel' }, '2026-12-01T01:00:00'),
  L('x2', 'calendar_ack', { entryId: 'c', action: 'ack' }, '2026-12-01T01:00:00'),
]
const entries = buildEntries(logs)

t('buildEntries folds log ledger, drops invalid', () => {
  assert.equal(entries.length, 4)
  assert.equal(entries.find(e => e.id === 'e')!.status, 'cancelled')
  assert.equal(entries.find(e => e.id === 'c')!.status, 'open') // ack ≠ close
  assert.equal(entries.find(e => e.id === 'b')!.time, null)
})
t('buildEntries sorts by due moment', () => {
  assert.deepEqual(entries.map(e => e.id), ['b', 'a', 'c', 'e']) // all-day@08:00 < 14:30
})

t('T-15 fires inside lead window only', () => {
  const none = dueAlerts(entries, new Date(2026, 11, 1, 14, 0), new Set(['b:DAY']))
  assert.equal(none.length, 0)
  const lead = dueAlerts(entries, new Date(2026, 11, 1, 14, 16), new Set(['b:DAY']))
  assert.deepEqual(lead.map(d => [d.entry.id, d.phase]), [['a', 'T-15']])
})
t('T-0 fires at due, supersedes T-15, reports lateness', () => {
  const at = dueAlerts(entries, new Date(2026, 11, 1, 14, 37), new Set(['b:DAY']))
  assert.deepEqual(at.map(d => [d.entry.id, d.phase, d.lateMin]), [['a', 'T-0', 7]])
})
t('fired set dedupes', () => {
  const at = dueAlerts(entries, new Date(2026, 11, 1, 14, 37), new Set(['b:DAY', alertKey('a', 'T-0')]))
  assert.equal(at.length, 0)
})
t('no T-15 after T-0 already fired', () => {
  const at = dueAlerts(entries, new Date(2026, 11, 1, 14, 20), new Set(['b:DAY', 'a:T-0']))
  assert.equal(at.length, 0)
})
t('stale alerts beyond 12h never fire', () => {
  const at = dueAlerts(entries, new Date(2026, 11, 2, 3, 0), new Set(['c:T-15']))
  assert.equal(at.filter(d => d.entry.id === 'a').length, 0)
})
t('all-day fires on its day after 08:00, not other days', () => {
  assert.equal(dueAlerts(entries, new Date(2026, 11, 1, 7, 59), new Set()).length, 0)
  const day = dueAlerts(entries, new Date(2026, 11, 1, 8, 0), new Set())
  assert.deepEqual(day.map(d => [d.entry.id, d.phase]), [['b', 'DAY']])
  assert.equal(dueAlerts(entries, new Date(2026, 11, 2, 8, 30), new Set(['c:T-15'])).filter(d => d.entry.id === 'b').length, 0)
})
t('cancelled entries never alert', () => {
  const at = dueAlerts(entries, new Date(2026, 11, 3, 10, 0), new Set())
  assert.equal(at.filter(d => d.entry.id === 'e').length, 0)
})
t('firedAlertKeys reads calendar_alert ledger', () => {
  const k = firedAlertKeys([L('z', 'calendar_alert', { entryId: 'a', phase: 'T-0' })])
  assert.ok(k.has('a:T-0'))
})
t('upcoming keeps open entries, grace 60m for timed', () => {
  const u = upcoming(entries, new Date(2026, 11, 1, 15, 0))
  assert.deepEqual(u.map(e => e.id), ['b', 'a', 'c'])
  const later = upcoming(entries, new Date(2026, 11, 1, 15, 31))
  assert.deepEqual(later.map(e => e.id), ['b', 'c'])
})
t('formatCountdown military notation', () => {
  const now = new Date(2026, 11, 1, 10, 48)
  assert.equal(formatCountdown({ date: '2026-12-01', time: '14:30' }, now), 'T-03:42')
  assert.equal(formatCountdown({ date: '2026-12-01', time: '10:48' }, now), 'T-0')
  assert.equal(formatCountdown({ date: '2026-12-01', time: '10:41' }, now), 'T+00:07')
  assert.equal(formatCountdown({ date: '2026-12-03', time: '14:48' }, now), 'T-2D 04H')
  assert.equal(formatCountdown({ date: '2026-12-01', time: null }, now), 'TODAY')
  assert.equal(formatCountdown({ date: '2026-12-05', time: null }, now), 'T-4D')
})
t('formatDTG', () => {
  assert.equal(formatDTG(new Date(2026, 11, 1, 14, 30)), '011430L DEC 26')
  assert.equal(dateKey(new Date(2026, 0, 5)), '2026-01-05')
})

console.log(`\n${passed} passed`)
