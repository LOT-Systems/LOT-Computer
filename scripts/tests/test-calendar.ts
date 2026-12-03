/**
 * Calendar engine checks — run: yarn test:calendar
 */
import assert from 'node:assert/strict'
import {
  buildEntries, dueAlerts, nextEntry, upcoming, overdue, parseTimeInput,
  formatCountdown, formatDTG, getMonthGrid, firedFromLogs, alertKey, localDateKey,
} from '../../src/client/utils/calendar.ts'

let passed = 0
const t = (name: string, fn: () => void) => { fn(); passed++; console.log(`  ✓ ${name}`) }

const now = new Date(2026, 11, 3, 14, 0, 0) // 03 DEC 2026 14:00 local
const log = (id: string, event: string, metadata: any, min = 0) =>
  ({ id, event, text: 'x', metadata, createdAt: new Date(now.getTime() + min * 60000) })

const logs = [
  log('a', 'calendar_entry', { date: '2026-12-03', time: '14:10', text: 'Call K', entryType: 'call' }),
  log('b', 'calendar_entry', { date: '2026-12-03', text: 'Ship', entryType: 'task' }),
  log('c', 'calendar_entry', { date: '2026-12-04', time: '09:00', text: 'Gym', entryType: 'task' }),
  log('d', 'calendar_entry', { date: '2026-12-01', text: 'Old', entryType: 'task' }),
  log('e', 'calendar_entry', { date: '2026-12-03', time: '13:50', text: 'Late', entryType: 'note' }),
  log('f', 'calendar_entry', { date: 'bad', text: 'Bad' }),
  log('g', 'calendar_entry', { date: '2026-12-05', time: '25:00', text: 'BadTime', entryType: 'weird' }),
  log('u1', 'calendar_update', { refId: 'c', action: 'drop' }, 1),
  log('u2', 'calendar_update', { refId: 'c', action: 'restore' }, 2),
  log('u3', 'calendar_update', { refId: 'd', action: 'done' }, 3),
]

console.log('calendar engine')
const entries = buildEntries(logs)

t('folds entries, drops invalid dates', () => assert.deepEqual(entries.map(e => e.id), ['d', 'b', 'e', 'a', 'c', 'g']))
t('all-day sorts before timed on same day', () => assert.equal(entries[1].id, 'b'))
t('invalid time → all-day, unknown type → note', () => {
  const g = entries.find(e => e.id === 'g')!
  assert.equal(g.time, null); assert.equal(g.type, 'note')
})
t('updates apply in order (drop→restore = active)', () => assert.equal(entries.find(e => e.id === 'c')!.status, 'active'))
t('done status applied', () => assert.equal(entries.find(e => e.id === 'd')!.status, 'done'))
t('upcoming excludes past + closed', () => assert.deepEqual(upcoming(entries, now).map(e => e.id), ['b', 'e', 'a', 'c', 'g']))
t('overdue excludes done', () => assert.deepEqual(overdue(entries, now), []))
t('next entry = nearest timed ahead', () => assert.equal(nextEntry(entries, now)!.id, 'a'))

t('due: T-15 for a (10 min out), T-0 for e (10 min late), D-0 for b', () => {
  const due = dueAlerts(entries, now, new Set())
  assert.deepEqual(due.map(d => d.key).sort(), ['a:T-15', 'b:D-0', 'e:T-0'])
})
t('dedupe via fired set', () => {
  const fired = new Set(['a:T-15', 'b:D-0', 'e:T-0'])
  assert.equal(dueAlerts(entries, now, fired).length, 0)
})
t('T-0 fires after T-15 already fired', () => {
  const at = new Date(2026, 11, 3, 14, 10, 5)
  const due = dueAlerts(entries, at, new Set(['a:T-15', 'b:D-0']))
  assert.ok(due.some(d => d.key === 'a:T-0'))
})
t('no T-0 past grace window', () => {
  const at = new Date(2026, 11, 3, 15, 0, 0)
  assert.ok(!dueAlerts(entries, at, new Set()).some(d => d.entry.id === 'a'))
})
t('no D-0 before 08:00', () => {
  const at = new Date(2026, 11, 3, 7, 59)
  assert.ok(!dueAlerts(entries, at, new Set()).some(d => d.stage === 'D-0'))
})
t('closed entries never alert', () => {
  const closed = buildEntries([...logs, log('u4', 'calendar_update', { refId: 'a', action: 'done' }, 4)])
  assert.ok(!dueAlerts(closed, now, new Set()).some(d => d.entry.id === 'a'))
})
t('firedFromLogs reads ledger', () => {
  const s = firedFromLogs([log('x', 'calendar_alert', { key: alertKey('a', 'T-15') })])
  assert.ok(s.has('a:T-15'))
})

t('parseTimeInput', () => {
  assert.equal(parseTimeInput(''), null)
  assert.equal(parseTimeInput('9'), '09:00')
  assert.equal(parseTimeInput('930'), '09:30')
  assert.equal(parseTimeInput('1430'), '14:30')
  assert.equal(parseTimeInput('14:5'), '14:05')
  assert.equal(parseTimeInput('7.45'), '07:45')
  assert.equal(parseTimeInput('24:00'), undefined)
  assert.equal(parseTimeInput('12:60'), undefined)
  assert.equal(parseTimeInput('abc'), undefined)
  assert.equal(parseTimeInput('12345'), undefined)
})
t('formatCountdown', () => {
  assert.equal(formatCountdown(2 * 3600e3 + 14 * 60e3 + 5e3), 'T-02:14:05')
  assert.equal(formatCountdown(3 * 86400e3 + 4 * 3600e3 + 10 * 60e3), 'T-3D 04:10')
  assert.equal(formatCountdown(-312e3), 'T+00:05:12')
})
t('formatDTG', () => {
  assert.equal(formatDTG({ date: '2026-12-03', time: '14:30' }), '031430L DEC 26')
  assert.equal(formatDTG({ date: '2026-01-09', time: null }), '09----L JAN 26')
})
t('month grid: no overflow from day 31, Mon-first, full weeks', () => {
  const g = getMonthGrid(2027, 1) // Feb 2027 — starts Monday, 28 days
  assert.equal(g.length, 4)
  assert.equal(localDateKey(g[0][0]), '2027-02-01')
  const dec = getMonthGrid(2026, 11)
  assert.equal(localDateKey(dec[0][0]), '2026-11-30')
  assert.ok(dec.every(w => w.length === 7))
  assert.ok(dec.flat().some(d => localDateKey(d) === '2026-12-31'))
})

console.log(`\n${passed} passed`)
