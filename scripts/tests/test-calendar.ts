// Calendar core — ledger replay, alert scheduling, time parsing, formatting.
// Run: npm run test:calendar
import * as C from '../../src/client/utils/calendar.ts'
import assert from 'node:assert/strict'
const p = C.parseTimeInput
assert.equal(p(''), null); assert.equal(p('9'), '09:00'); assert.equal(p('930'), '09:30')
assert.equal(p('21:05'), '21:05'); assert.equal(p('9:30pm'), '21:30'); assert.equal(p('12am'), '00:00')
assert.equal(p('12pm'), '12:00'); assert.equal(p('25:00'), undefined); assert.equal(p('abc'), undefined)
const base = new Date(2026, 10, 28, 14, 0).getTime()
const logs = [
  { id: 'a', event: 'calendar_entry', metadata: { date: '2026-11-28', time: '14:10', text: 'Call HQ', entryType: 'call' }, createdAt: new Date(1).toISOString() },
  { id: 'b', event: 'calendar_entry', metadata: { date: '2026-11-28', text: 'Report', entryType: 'task' }, createdAt: new Date(2).toISOString() },
  { id: 'c', event: 'calendar_entry', metadata: { date: '2026-11-28', time: '13:00', text: 'Old', entryType: 'task' }, createdAt: new Date(3).toISOString() },
  { id: 's', event: 'calendar_status', metadata: { entryId: 'c', status: 'done' }, createdAt: new Date(4).toISOString() },
  { id: 'x', event: 'calendar_entry', metadata: { date: 'bad', text: 'x' }, createdAt: new Date(5).toISOString() },
  { id: 'al', event: 'calendar_alert', metadata: { entryId: 'b', stage: 'D-DAY' }, createdAt: new Date(6).toISOString() },
]
const st = C.reduceCalendar(logs)
assert.equal(st.entries.length, 3)
assert.deepEqual(st.entries.map(e => e.id), ['b', 'c', 'a'])
assert.equal(st.entries.find(e => e.id === 'c')!.status, 'done')
let due = C.computeDueAlerts(st.entries, base, st.fired)
assert.deepEqual(due.map(d => d.key), ['a:T-15'])
due = C.computeDueAlerts(st.entries, base + 11 * 60000, st.fired)
assert.deepEqual(due.map(d => d.key), ['a:T-0'])
due = C.computeDueAlerts(st.entries, base + 7 * 3600000, st.fired)
assert.deepEqual(due.map(d => d.key), [])
assert.equal(C.msUntilNextAlert(st.entries, base - 60000, st.fired), 660000)
assert.equal(C.msUntilNextAlert(st.entries, base - 6 * 60000, st.fired), 60000)
assert.equal(C.formatCountdown(base + 3725000, base), 'T-01:02:05')
assert.equal(C.formatDTG(base), '281400L NOV 26')
assert.equal(C.nextTimedEntry(st.entries, base)!.id, 'a')
console.log('calendar core: all assertions passed')
