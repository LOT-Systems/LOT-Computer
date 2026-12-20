/**
 * Calendar core verification — pure logic, no DB/browser.
 * Run: npx tsx scripts/tests/test-calendar-core.ts  (try TZ=America/Los_Angeles too)
 */
import * as C from '../../src/client/utils/calendar'
let pass = 0, fail = 0
const ok = (cond: any, msg: string) => { if (cond) pass++; else { fail++; console.log('FAIL', msg) } }
const at = (y: number, m: number, d: number, hh = 0, mm = 0) => new Date(y, m - 1, d, hh, mm).getTime()

const logs = [
  { id: 'a', event: 'calendar_entry', metadata: { date: '2026-12-21', time: '14:30', text: 'Dentist', entryType: 'call' }, createdAt: '2026-12-20T10:00:00Z' },
  { id: 'b', event: 'calendar_entry', metadata: { date: '2026-12-21', text: 'Ship', entryType: 'task' }, createdAt: '2026-12-20T10:01:00Z' },
  { id: 'c', event: 'calendar_entry', metadata: { date: '2026-12-22', time: '09:00', text: 'Gym' }, createdAt: '2026-12-20T10:02:00Z' },
  { id: 'd', event: 'calendar_entry', metadata: { date: '2026-02-30', text: 'Bad date' }, createdAt: '2026-12-20T10:03:00Z' },
  { id: 'e', event: 'calendar_entry', metadata: { date: '2026-12-23', time: '25:00', text: 'Bad time', entryType: 'weird' }, createdAt: '2026-12-20T10:04:00Z' },
  { id: 'legacy', event: 'calendar_entry', text: '[SCHEDULE] x', metadata: { date: '2026-12-24', text: 'Legacy', entryType: 'note' }, createdAt: '2026-11-01T00:00:00Z' },
  // statuses newest-first like API: cancel then re-schedule then done for c
  { id: 's3', event: 'calendar_status', metadata: { refId: 'c', status: 'done' }, createdAt: '2026-12-20T12:00:00Z' },
  { id: 's1', event: 'calendar_status', metadata: { refId: 'c', status: 'cancelled' }, createdAt: '2026-12-20T11:00:00Z' },
  { id: 's2', event: 'calendar_status', metadata: { refId: 'zzz', status: 'done' }, createdAt: '2026-12-20T11:00:00Z' },
  { id: 'al', event: 'calendar_alert', metadata: { refId: 'b', phase: 'DAY' }, createdAt: '2026-12-21T08:00:00Z' },
]
const E = C.buildEntries(logs)
ok(E.length === 5, 'invalid date dropped -> 5 entries, got ' + E.length)
ok(E.find(e => e.id === 'e')!.time === null && E.find(e => e.id === 'e')!.type === 'note', 'bad time/type sanitized')
ok(E.find(e => e.id === 'c')!.status === 'done', 'latest status wins regardless of order')
ok(E[0].id === 'b' && E[1].id === 'a', 'all-day leads day, then timed: ' + E.map(e => e.id))

// upcoming / next
const now1 = at(2026, 12, 21, 10, 0)
const up = C.upcomingEntries(E, now1)
ok(!up.find(e => e.id === 'c'), 'done excluded from upcoming')
ok(up.map(e => e.id).join() === 'b,a,e,legacy', 'upcoming order ' + up.map(e => e.id))
ok(C.nextTimedEntry(E, now1)!.id === 'a', 'next timed = a')
ok(!C.upcomingEntries(E, at(2026, 12, 21, 15, 1)).find(e => e.id === 'a'), 'timed past grace drops')
ok(!!C.upcomingEntries(E, at(2026, 12, 21, 14, 50)).find(e => e.id === 'a'), 'timed within grace stays')

// alerts
const fired = C.firedKeysFromLogs(logs)
ok(fired.has('b:DAY'), 'fired keys from logs')
ok(C.dueAlerts(E, at(2026, 12, 21, 14, 0), fired).length === 0, 'nothing due at 14:00 (b already fired)')
let d = C.dueAlerts(E, at(2026, 12, 21, 14, 15), fired)
ok(d.length === 1 && d[0].phase === 'T-15' && d[0].precedence === 'IMMEDIATE', 'T-15 at 14:15')
d = C.dueAlerts(E, at(2026, 12, 21, 14, 30), new Set([...fired, 'a:T-15']))
ok(d.length === 1 && d[0].phase === 'T-0' && d[0].precedence === 'FLASH', 'T-0 at 14:30')
d = C.dueAlerts(E, at(2026, 12, 21, 14, 31), new Set(fired))
ok(d.length === 1 && d[0].phase === 'T-0', 'late open: only T-0, no stale T-15')
ok(C.dueAlerts(E, at(2026, 12, 21, 15, 1), new Set(fired)).length === 0, 'past grace: no alert')
ok(C.dueAlerts(E, at(2026, 12, 21, 14, 20), new Set([...fired, 'a:T-15'])).length === 0, 'T-15 dedup')
d = C.dueAlerts(E, at(2026, 12, 21, 9, 0), new Set())
ok(d.length === 1 && d[0].key === 'b:DAY' && d[0].precedence === 'ROUTINE', 'DAY brief')
ok(C.dueAlerts(E, at(2026, 12, 22, 9, 0), new Set()).length === 0, 'done entry no alert')
// precedence ordering
const mix = C.buildEntries([
  { id: 'x', event: 'calendar_entry', metadata: { date: '2026-12-21', text: 'allday' }, createdAt: '1' },
  { id: 'y', event: 'calendar_entry', metadata: { date: '2026-12-21', time: '09:00', text: 'now' }, createdAt: '2' },
])
d = C.dueAlerts(mix, at(2026, 12, 21, 9, 0), new Set())
ok(d[0].precedence === 'FLASH' && d[1].precedence === 'ROUTINE', 'FLASH sorted first')

// formatting
ok(C.formatDTG(at(2026, 12, 20, 23, 30)) === '202330J DEC 26', 'DTG ' + C.formatDTG(at(2026, 12, 20, 23, 30)))
ok(C.formatDTG(Date.UTC(2026, 0, 5, 7, 4), true) === '050704Z JAN 26', 'DTG UTC')
ok(C.formatCountdown(1000 * (3600 + 125), 0) === 'T-01:02:05', 'countdown')
ok(C.formatCountdown(0, 130000) === 'T+00:02:10', 'countup')
ok(C.formatCountdown(1000 * (3 * 86400 + 4 * 3600 + 59), 0) === 'T-3D 04H', 'days')
ok(C.isValidDate('2028-02-29') && !C.isValidDate('2026-02-29') && !C.isValidDate('2026-1-01'), 'date validation')
ok(C.isValidTime('00:00') && C.isValidTime('23:59') && !C.isValidTime('24:00') && !C.isValidTime('9:00'), 'time validation')

// grid
for (const [y, m] of [[2026, 11], [2026, 1], [2027, 1], [2026, 7]]) {
  const g = C.monthGrid(y, m)
  const flat = g.flat()
  const first = C.localDateKey(new Date(y, m, 1).getTime())
  ok(g.length === 6 && flat.length === 42, 'grid 6x7')
  ok(flat.includes(first), 'grid contains 1st')
  ok(new Date(flat[0] + 'T00:00').getDay() === 1, 'grid starts Monday ' + flat[0])
  const last = C.localDateKey(new Date(y, m + 1, 0).getTime())
  ok(flat.includes(last), 'grid contains last day')
}
ok(C.entryLogText('call', 'Dentist', '2026-12-21', '14:30') === '[SCHEDULE] call: Dentist (Monday, December 21, 2026 14:30)', 'entry text ' + C.entryLogText('call', 'Dentist', '2026-12-21', '14:30'))
console.log(`PASS ${pass} FAIL ${fail}`)
process.exit(fail ? 1 : 0)
