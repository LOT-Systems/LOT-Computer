// Calendar core logic checks. Run: npx tsx --tsconfig tsconfig.json scripts/test-calendar.ts
import assert from 'node:assert/strict'
import dayjs from '../src/client/utils/dayjs'
import * as C from '../src/client/utils/calendar'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log('ok', name) }
const L = (id: string, event: string, metadata: any, createdAt = '2026-12-01T10:00:00Z') => ({ id, event, metadata, createdAt, text: '' })

t('month grid: no overflow from 31st', () => {
  // Nov 2026 starts Sunday -> grid starts Mon Oct 26
  const w = C.getMonthWeeks(2026, 10)
  assert.equal(w[0][0].format('YYYY-MM-DD'), '2026-10-26')
  assert.equal(w[0][6].format('YYYY-MM-DD'), '2026-11-01')
  assert.ok(w.flat().some(d => d.format('YYYY-MM-DD') === '2026-11-30'))
  assert.ok(w.length >= 5 && w.length <= 6)
  // Feb 2027
  const f = C.getMonthWeeks(2027, 1)
  assert.ok(f.flat().some(d => d.format('YYYY-MM-DD') === '2027-02-28'))
  assert.equal(f[f.length-1][6].month() !== 1 || f[f.length-1][6].date() === 28, true)
})
t('month grid all 24 months contain every day, Monday first', () => {
  for (let y = 2026; y <= 2027; y++) for (let m = 0; m < 12; m++) {
    const days = C.getMonthWeeks(y, m).flat()
    assert.equal(days[0].day(), 1)
    const inMonth = days.filter(d => d.month() === m).length
    assert.equal(inMonth, dayjs(new Date(y, m, 1)).daysInMonth())
    const last = days[days.length-1]
    assert.ok(!(last.month() !== m && days[days.length-7].month() !== m), `extra week ${y}-${m}`)
  }
})
t('validators', () => {
  assert.ok(C.isValidDate('2026-12-07')); assert.ok(!C.isValidDate('2026-02-30')); assert.ok(!C.isValidDate('x'))
  assert.ok(C.isValidTime('09:05')); assert.ok(!C.isValidTime('24:00')); assert.ok(!C.isValidTime('9:05'))
})
t('fold: status, dedupe, sort, invalid dropped', () => {
  const logs = [
    L('a', 'calendar_entry', { date: '2026-12-08', time: '14:30', text: 'Sync', entryType: 'call' }, '2026-12-01T10:00:00Z'),
    L('a2', 'calendar_entry', { date: '2026-12-08', time: '14:30', text: 'Sync', entryType: 'call' }, '2026-12-01T10:00:03Z'),
    L('b', 'calendar_entry', { date: '2026-12-08', text: 'Allday', entryType: 'task' }),
    L('c', 'calendar_entry', { date: 'bad', text: 'x' }),
    L('d', 'calendar_entry', { date: '2026-12-09', time: '08:00', text: 'Done one', entryType: 'task' }),
    L('s1', 'calendar_status', { entryId: 'd', status: 'done' }, '2026-12-02T00:00:00Z'),
    L('s2', 'calendar_status', { entryId: 'b', status: 'cancelled' }, '2026-12-02T00:00:00Z'),
    L('s3', 'calendar_status', { entryId: 'b', status: 'open' }, '2026-12-03T00:00:00Z'),
  ]
  const e = C.foldEntries(logs)
  assert.deepEqual(e.map(x => x.id), ['b', 'a', 'd'])
  assert.equal(e.find(x => x.id === 'd')!.status, 'done')
  assert.equal(e.find(x => x.id === 'b')!.status, 'open')
})
const entry = (o: Partial<C.CalendarEntry>): C.CalendarEntry => ({ id: 'e', date: '2026-12-08', time: '14:30', text: 'X', type: 'call', status: 'open', createdAt: '', ...o })
const at = (s: string) => dayjs(new Date(s))
t('alerts: timed T-15 window', () => {
  const e = [entry({})]
  assert.equal(C.getDueAlerts(e, at('2026-12-08T14:14:00'), new Set()).length, 0)
  const a = C.getDueAlerts(e, at('2026-12-08T14:16:00'), new Set())
  assert.deepEqual(a.map(x => x.stage), ['t-15'])
  assert.equal(C.getDueAlerts(e, at('2026-12-08T14:16:00'), new Set(['e:t-15'])).length, 0)
})
t('alerts: T-0 suppresses late T-15, stale after 6h, closed ignored', () => {
  const e = [entry({})]
  assert.deepEqual(C.getDueAlerts(e, at('2026-12-08T14:31:00'), new Set()).map(x => x.stage), ['t-0'])
  assert.equal(C.getDueAlerts(e, at('2026-12-08T21:00:00'), new Set()).length, 0)
  assert.equal(C.getDueAlerts([entry({ status: 'done' })], at('2026-12-08T14:31:00'), new Set()).length, 0)
})
t('alerts: all-day at 0900 same day only', () => {
  const e = [entry({ time: null })]
  assert.equal(C.getDueAlerts(e, at('2026-12-08T08:59:00'), new Set()).length, 0)
  assert.deepEqual(C.getDueAlerts(e, at('2026-12-08T09:00:00'), new Set()).map(x => x.stage), ['t-0'])
  assert.equal(C.getDueAlerts(e, at('2026-12-09T09:30:00'), new Set()).length, 0)
})
t('delivered from logs', () => {
  const s = C.deliveredFromLogs([L('x', 'calendar_alert', { entryId: 'e', stage: 't-0' }), L('y', 'calendar_alert', { entryId: 'e', stage: 'bogus' })])
  assert.deepEqual([...s], ['e:t-0'])
})
t('formatting', () => {
  assert.equal(C.formatDTG({ date: '2026-12-08', time: '14:30' }), '081430L DEC 26')
  assert.equal(C.formatDTG({ date: '2026-12-08', time: null }), '08----L DEC 26')
  assert.equal(C.formatHrs('09:05'), '0905 HRS')
  const now = at('2026-12-07T10:15:00')
  assert.equal(C.formatCountdown({ date: '2026-12-08', time: '14:30' }, now), 'T-1D 04H')
  assert.equal(C.formatCountdown({ date: '2026-12-07', time: '11:00' }, now), 'T-00:45')
  assert.equal(C.formatCountdown({ date: '2026-12-07', time: '09:00' }, now), 'T+01:15')
  assert.equal(C.formatCountdown({ date: '2026-12-07', time: null }, now), 'TODAY')
  assert.equal(C.formatCountdown({ date: '2026-12-10', time: null }, now), 'T-3D')
  assert.equal(C.scheduleLogText({ date: '2026-12-08', time: '14:30', text: 'Sync', type: 'call' }), '[SCHEDULE] CALL · Sync · 081430L DEC 26')
})
t('upcoming / overdue', () => {
  const now = at('2026-12-07T10:00:00')
  const es = [entry({ id: '1', date: '2026-12-06', type: 'task' }), entry({ id: '2', date: '2026-12-06', type: 'note' }), entry({ id: '3', date: '2026-12-07' }), entry({ id: '4', date: '2026-12-08', status: 'cancelled' })]
  assert.deepEqual(C.getUpcoming(es, now).map(e => e.id), ['3'])
  assert.deepEqual(C.getOverdue(es, now).map(e => e.id), ['1'])
})
console.log(`\n${n} tests passed`)
