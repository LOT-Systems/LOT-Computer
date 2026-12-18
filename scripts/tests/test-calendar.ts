/**
 * Calendar engine checks — run: npx tsx scripts/tests/test-calendar.ts
 */
import assert from 'node:assert/strict'
import {
  deriveEntries, getDueAlerts, firedAlertKeys, getNextTimed, getUpcoming, isOverdue,
  parseEntryInput, formatCountdown, formatDTG, msUntilNextAlert, alertSerial, normalizeTime,
} from '../../src/client/utils/calendar'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log('  ✓', name) }

const now = new Date(2026, 11, 18, 14, 20, 0) // 18 Dec 2026 14:20 local
const logs: any[] = [
  { id: 'a', event: 'calendar_entry', metadata: { date: '2026-12-18', time: '14:30', text: 'Call Anna', entryType: 'call' }, createdAt: '2026-12-17T10:00:00Z' },
  { id: 'b', event: 'calendar_entry', metadata: { date: '2026-12-18', text: 'Pay rent', entryType: 'task' }, createdAt: '2026-12-17T10:01:00Z' },
  { id: 'c', event: 'calendar_entry', metadata: { date: '2026-12-10', text: 'Old task', entryType: 'task' }, createdAt: '2026-12-01T10:00:00Z' },
  { id: 'd', event: 'calendar_entry', metadata: { date: '2026-12-10', text: 'Old note', entryType: 'note' }, createdAt: '2026-12-01T10:00:00Z' },
  { id: 'e', event: 'calendar_entry', metadata: { date: '2026-12-20', time: '9:05', text: 'Standup' }, createdAt: '2026-12-17T10:02:00Z' },
  { id: 'f', event: 'calendar_entry', metadata: { date: 'garbage', text: 'x' } },
  { id: 'g', event: 'calendar_entry', metadata: { date: '2026-12-19', text: 'Dentist', entryType: 'call' }, createdAt: '2026-12-17T10:03:00Z' },
  { id: 's1', event: 'calendar_status', metadata: { entryId: 'g', status: 'cancelled' }, createdAt: '2026-12-17T11:00:00Z' },
  { id: 's2', event: 'calendar_status', metadata: { entryId: 'g', status: 'open' }, createdAt: '2026-12-17T12:00:00Z' },
  { id: 's3', event: 'calendar_status', metadata: { entryId: 'c', status: 'done' }, createdAt: '2026-12-17T12:00:00Z' },
  { id: 'n', event: 'note', text: 'hello', metadata: {} },
]

console.log('calendar engine')
const entries = deriveEntries(logs)

t('derives valid entries only, sorted, all-day first', () => {
  assert.deepEqual(entries.map(e => e.id), ['c', 'd', 'b', 'a', 'g', 'e'])
})
t('normalizes legacy/loose time and default type', () => {
  const e = entries.find(x => x.id === 'e')!
  assert.equal(e.time, '09:05'); assert.equal(e.type, 'note')
  assert.equal(normalizeTime('25:00'), null)
})
t('latest status wins', () => {
  assert.equal(entries.find(x => x.id === 'g')!.status, 'open')
  assert.equal(entries.find(x => x.id === 'c')!.status, 'done')
})
t('upcoming keeps overdue open tasks, drops past notes & done', () => {
  assert.deepEqual(getUpcoming(entries, now).map(e => e.id), ['b', 'a', 'g', 'e'])
})
t('overdue detection', () => {
  assert.equal(isOverdue(entries.find(x => x.id === 'a')!, new Date(2026, 11, 18, 14, 31)), true)
  assert.equal(isOverdue(entries.find(x => x.id === 'b')!, now), false)
})
t('next timed target', () => {
  assert.equal(getNextTimed(entries, now)!.id, 'a')
  assert.equal(getNextTimed(entries, new Date(2026, 11, 18, 14, 30, 1))!.id, 'e')
})
t('T-15 alert due at 14:20 for 14:30 call (IMMEDIATE), DAY alert for task', () => {
  const due = getDueAlerts(entries, new Set(), now)
  assert.deepEqual(due.map(a => [a.key, a.precedence]), [['a:T-15', 'IMMEDIATE']])
  // b's DAY alert at 09:00 is outside the 30-min grace window at 14:20
  const morning = getDueAlerts(entries, new Set(), new Date(2026, 11, 18, 9, 10))
  assert.deepEqual(morning.map(a => a.key), ['b:DAY'])
})
t('dedupe via fired ledger', () => {
  const fired = firedAlertKeys([{ id: 'x', event: 'calendar_alert', metadata: { alertKey: 'a:T-15' } }])
  assert.equal(getDueAlerts(entries, fired, now).length, 0)
})
t('late open collapses to latest phase only (FLASH)', () => {
  const due = getDueAlerts(entries, new Set(), new Date(2026, 11, 18, 14, 31))
  assert.deepEqual(due.map(a => [a.key, a.precedence]), [['a:T-0', 'FLASH']])
})
t('stale earlier phase suppressed when later phase fired', () => {
  const fired = new Set(['a:T-0'])
  assert.equal(getDueAlerts(entries, fired, new Date(2026, 11, 18, 14, 31)).length, 0)
})
t('closed entries never alert', () => {
  const closed = deriveEntries([...logs, { id: 's4', event: 'calendar_status', metadata: { entryId: 'a', status: 'done' }, createdAt: '2026-12-18T00:00:00Z' }])
  assert.equal(getDueAlerts(closed, new Set(), now).length, 0)
})
t('msUntilNextAlert points at T-0 once T-15 fired', () => {
  assert.equal(msUntilNextAlert(entries, new Set(['a:T-15']), now), 10 * 60_000)
})
t('input parsing', () => {
  assert.deepEqual(parseEntryInput('14:30 Call Anna'), { time: '14:30', text: 'Call Anna' })
  assert.deepEqual(parseEntryInput('9.05 standup'), { time: '09:05', text: 'standup' })
  assert.deepEqual(parseEntryInput('Buy milk'), { time: null, text: 'Buy milk' })
  assert.deepEqual(parseEntryInput('24:00 nope'), { time: null, text: '24:00 nope' })
})
t('formatting', () => {
  assert.equal(formatCountdown(2 * 3600e3 + 14 * 60e3 + 9e3), 'T-02:14:09')
  assert.equal(formatCountdown(3 * 86400e3 + 61e3), 'T-3D 00:01:01')
  assert.equal(formatCountdown(-5), 'T-00:00:00')
  assert.equal(formatDTG(new Date(2026, 11, 18, 14, 30)), '181430J DEC 26')
  assert.match(alertSerial('a:T-0'), /^\d{4}$/)
  assert.equal(alertSerial('a:T-0'), alertSerial('a:T-0'))
})
console.log(`\n${n} checks passed`)
