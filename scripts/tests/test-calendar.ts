/**
 * Calendar core logic tests — run: npx esr ./scripts/tests/test-calendar.ts
 * Pure functions only; no DB, no network.
 */
import {
  buildCalendarState,
  computeDueAlerts,
  formatCountdown,
  getMonthGrid,
  isValidDate,
  isValidTime,
  nextTimedEntry,
  toDateKey,
  militaryTime,
} from '../../src/client/utils/calendar.ts'

let pass = 0
let fail = 0
function ok(cond: boolean, name: string) {
  if (cond) { pass++; console.log(`  PASS  ${name}`) }
  else { fail++; console.log(`  FAIL  ${name}`) }
}

const mk = (id: string, event: string, metadata: any, createdAt = '2026-12-01T00:00:00.000Z', text: string | null = null): any =>
  ({ id, userId: 'u', text, event, metadata, context: {}, createdAt, updatedAt: createdAt })

console.log('validation')
ok(isValidTime('00:00') && isValidTime('23:59') && !isValidTime('24:00') && !isValidTime('9:00') && !isValidTime(null), 'isValidTime')
ok(isValidDate('2026-02-28') && !isValidDate('2026-02-30') && !isValidDate('2026-13-01') && !isValidDate(undefined), 'isValidDate')

console.log('month grid')
const dec = getMonthGrid(2026, 11)
ok(dec[0][0].getDay() === 1, 'grid starts on Monday')
ok(toDateKey(dec[0][1]) === '2026-12-01', 'Dec 2026 starts Tuesday')
ok(dec.length >= 5 && dec.length <= 6, 'grid 5–6 weeks')
const nov = getMonthGrid(2026, 10) // Nov 2026: 1st is Sunday → 6 weeks
ok(nov.length === 6 && toDateKey(nov[0][6]) === '2026-11-01', 'Nov 2026 Sunday start, 6 weeks')
const feb = getMonthGrid(2027, 1)
ok(feb.flat().some(d => toDateKey(d) === '2027-02-28') && !feb.flat().some(d => d.getMonth() === 1 && d.getDate() > 28), 'Feb 2027 no overflow')

console.log('state folding')
const logs = [
  mk('e1', 'calendar_entry', { date: '2026-12-05', text: 'Call Dmitry', entryType: 'call', time: '14:30' }),
  mk('e2', 'calendar_entry', { date: '2026-12-05', text: 'Groceries', entryType: 'task' }),
  mk('e3', 'calendar_entry', { date: '2026-12-05', text: 'Old', entryType: 'note', time: '09:00' }),
  mk('e4', 'calendar_entry', { date: 'bad', text: 'x' }),
  mk('e5', 'calendar_entry', { date: '2026-12-06', text: '', entryType: 'weird' }, undefined, 'From log text'),
  mk('a1', 'calendar_alert', { entryId: 'e3', phase: 'DONE' }, '2026-12-05T10:00:00.000Z'),
  mk('a2', 'calendar_alert', { entryId: 'e1', phase: 'T-15' }),
]
const { entries, firedKeys } = buildCalendarState(logs)
ok(entries.length === 4, 'invalid date dropped, text fallback kept')
ok(entries[0].id === 'e2', 'all-day sorts first')
ok(entries.find(e => e.id === 'e3')!.status === 'done', 'DONE folded')
ok(entries.find(e => e.id === 'e5')!.type === 'note' && entries.find(e => e.id === 'e5')!.text === 'From log text', 'type + text fallback')
ok(firedKeys.has('e1:T-15'), 'fired keys collected')
const reopened = buildCalendarState([...logs, mk('a3', 'calendar_alert', { entryId: 'e3', phase: 'CANCEL' }, '2026-12-05T11:00:00.000Z')])
ok(reopened.entries.find(e => e.id === 'e3')!.status === 'cancel', 'latest status wins')

console.log('alert scheduling')
const at = (hh: number, mm: number, day = 5) => new Date(2026, 11, day, hh, mm, 0)
const none = new Set<string>()
ok(computeDueAlerts(entries, at(7, 0), none).length === 0, '07:00 nothing due')
let due = computeDueAlerts(entries, at(8, 0), none)
ok(due.length === 1 && due[0].phase === 'DAY' && due[0].entryId === 'e2', '08:00 all-day DAY alert')
due = computeDueAlerts(entries, at(14, 15), new Set(['e2:DAY']))
ok(due.length === 1 && due[0].phase === 'T-15', '14:15 T-15 fires')
due = computeDueAlerts(entries, at(14, 20), firedKeys.add('e2:DAY') && firedKeys)
ok(due.length === 0, 'T-15 already fired → silent')
due = computeDueAlerts(entries, at(14, 30), new Set(['e2:DAY']))
ok(due.length === 1 && due[0].phase === 'T-0', '14:30 T-0 fires (skips missed T-15)')
due = computeDueAlerts(entries, at(15, 0), new Set(['e2:DAY']))
ok(due.length === 1 && due[0].phase === 'T-0', '15:00 within 30m grace')
due = computeDueAlerts(entries, at(15, 1), new Set(['e2:DAY']))
ok(due.length === 0, '15:01 past grace → no stale alert')
ok(computeDueAlerts(entries, at(9, 0), none).every(d => d.entryId !== 'e3'), 'done entry never alerts')
ok(computeDueAlerts(entries, at(8, 0, 6), none).length === 1, 'next-day all-day alerts on its day')

console.log('formatting')
ok(formatCountdown(10 * 60_000 + 5000, 0) === 'T-10:05', 'T-mm:ss under 1h')
ok(formatCountdown(2 * 3600_000 + 14 * 60_000, 0) === 'T-02:14', 'T-hh:mm over 1h')
ok(formatCountdown(0, 3 * 60_000) === 'T+03:00', 'T+ after start')
ok(militaryTime('14:30') === '1430L' && militaryTime(null) === 'ALL-DAY', 'militaryTime')
ok(nextTimedEntry(entries, at(12, 0))?.id === 'e1' && nextTimedEntry(entries, at(15, 0)) === null, 'nextTimedEntry')

console.log(`\n${pass} passed, ${fail} failed`)
if (fail) process.exit(1)
