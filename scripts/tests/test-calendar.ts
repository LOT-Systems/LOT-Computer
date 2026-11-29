/**
 * Calendar core — deterministic unit checks.
 * Run: npx esr ./scripts/tests/test-calendar.ts
 */
import dayjs from '../../src/client/utils/dayjs'
import {
  buildEntries, countdown, dueAlerts, firedAlertKeys, getMonthWeeks,
  isOverdue, isUpcoming, msUntilNextBoundary, normalizeTime, toDTG, designator,
  type CalendarLog,
} from '../../src/client/utils/calendar'

let pass = 0
let fail = 0
function eq(name: string, got: unknown, want: unknown) {
  const ok = JSON.stringify(got) === JSON.stringify(want)
  ok ? pass++ : fail++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `  got=${JSON.stringify(got)} want=${JSON.stringify(want)}`}`)
}

const at = (s: string) => dayjs(new Date(s))
const L = (id: string, event: string, metadata: any, createdAt = '2026-11-01T10:00:00'): CalendarLog =>
  ({ id, event, metadata, createdAt, text: '' })

// normalizeTime
eq('time 9 → 09:00', normalizeTime('9'), '09:00')
eq('time 930 → 09:30', normalizeTime('930'), '09:30')
eq('time 21.05 → 21:05', normalizeTime('21.05'), '21:05')
eq('time 2400 invalid', normalizeTime('2400'), null)
eq('time abc invalid', normalizeTime('abc'), null)
eq('time 7:5 → 07:05', normalizeTime('7:5'), '07:05')

// Grid: no month overflow (regression — old code drifted when today = 31st)
const feb = getMonthWeeks(2026, 1)
eq('Feb 2026 grid starts Mon Jan 26', feb[0][0].format('YYYY-MM-DD'), '2026-01-26')
eq('Feb 2026 grid contains Feb 28', feb.flat().some(d => d.format('YYYY-MM-DD') === '2026-02-28'), true)
eq('grid rows are weeks of 7', feb.every(w => w.length === 7), true)
const nov = getMonthWeeks(2026, 10)
eq('Nov 2026 grid first Monday Oct 26', nov[0][0].format('YYYY-MM-DD'), '2026-10-26')
eq('Nov 2026 6 weeks (ends Sun 29 + Mon 30)', nov.length, 6)

// Fold
const logs: CalendarLog[] = [
  L('a1', 'calendar_entry', { date: '2026-11-29', time: '14:30', text: 'Call Ops', entryType: 'call' }),
  L('b2', 'calendar_entry', { date: '2026-11-29', text: 'Ship report', entryType: 'task' }),
  L('c3', 'calendar_entry', { date: '2026-11-30', time: '09:00', text: 'Brief', entryType: 'note' }),
  L('d4', 'calendar_entry', { date: 'bad', text: 'x' }),
  L('e5', 'calendar_entry', { date: '2026-11-20', text: 'Old task', entryType: 'task' }),
  L('x1', 'calendar_done', { entryId: 'c3' }, '2026-11-02T00:00:00'),
  L('x2', 'calendar_done', { entryId: 'c3', reopen: true }, '2026-11-03T00:00:00'),
  L('x3', 'calendar_cancel', { entryId: 'b2' }, '2026-11-03T00:00:00'),
  L('al', 'calendar_alert', { entryId: 'a1', kind: 'T-15' }),
]
const entries = buildEntries(logs)
eq('invalid date dropped', entries.map(e => e.id), ['e5', 'b2', 'a1', 'c3'])
eq('cancel → status', entries.find(e => e.id === 'b2')!.status, 'cancel')
eq('reopen latest wins', entries.find(e => e.id === 'c3')!.status, 'open')
eq('legacy entry no time → null', entries.find(e => e.id === 'e5')!.time, null)
eq('fired keys', [...firedAlertKeys(logs)], ['a1:T-15'])

const now = at('2026-11-29T14:20:00')
const a1 = entries.find(e => e.id === 'a1')!
eq('countdown T-00:10', countdown(a1, now), 'T-00:10')
eq('countdown T+00:05', countdown(a1, at('2026-11-29T14:35:00')), 'T+00:05')
eq('countdown NOW', countdown(a1, at('2026-11-29T14:30:00')), 'NOW')
eq('countdown OVERDUE', countdown(a1, at('2026-11-29T16:00:00')), 'OVERDUE')
eq('countdown T-1D', countdown(entries.find(e => e.id === 'c3')!, at('2026-11-29T08:00:00')), 'T-1D')
eq('countdown days for all-day', countdown({ ...a1, time: null, date: '2026-12-02' }, now), 'T-3D')
eq('DTG timed', toDTG(a1), '291430J NOV 26')
eq('DTG all-day', toDTG({ date: '2026-12-02', time: null }), '02----J DEC 26')
eq('designator', designator('abc-123-7f3a'), 'CAL-7F3A')

eq('old task overdue', isOverdue(entries.find(e => e.id === 'e5')!, now), true)
eq('note never overdue', isOverdue({ ...a1, type: 'note', time: null, date: '2026-11-01' }, now), false)
eq('cancelled not upcoming', isUpcoming(entries.find(e => e.id === 'b2')!, now), false)

// Scheduler
const fired = firedAlertKeys(logs)
eq('T-15 already fired → nothing for a1 at 14:20', dueAlerts([a1], now, fired).map(a => a.key), [])
eq('T-15 fires at 14:20 when not fired', dueAlerts([a1], now, new Set()).map(a => a.key), ['a1:T-15'])
eq('nothing at 14:00 (outside lead)', dueAlerts([a1], at('2026-11-29T14:00:00'), new Set()).length, 0)
eq('T-0 fires at 14:30', dueAlerts([a1], at('2026-11-29T14:30:00'), fired).map(a => a.kind), ['T-0'])
eq('T-0 stale after 60m', dueAlerts([a1], at('2026-11-29T15:31:00'), new Set()).length, 0)
const dayEntry = { ...a1, id: 'dd', time: null }
eq('DAY not before 08:00', dueAlerts([dayEntry], at('2026-11-29T07:59:00'), new Set()).length, 0)
eq('DAY fires at 08:00', dueAlerts([dayEntry], at('2026-11-29T08:00:00'), new Set()).map(a => a.kind), ['DAY'])
eq('closed entry never alerts', dueAlerts([{ ...a1, status: 'done' }], at('2026-11-29T14:30:00'), new Set()).length, 0)
eq('boundary aligns to T-15', msUntilNextBoundary([a1], at('2026-11-29T14:14:30')), 30_000)
eq('boundary capped at 60s', msUntilNextBoundary([a1], at('2026-11-29T10:00:00')), 60_000)

console.log(`\n${pass} passed · ${fail} failed`)
if (fail) process.exit(1)
