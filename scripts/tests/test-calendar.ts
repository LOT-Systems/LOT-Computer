/**
 * Calendar engine tests — pure logic, no DB / network.
 *
 * Usage: yarn test:calendar   (npx esr ./scripts/tests/test-calendar.ts)
 */

import {
  ALERT_STALE_MS,
  callSign,
  dueAlerts,
  entryMoment,
  firedAlertKeys,
  formatCountdown,
  isValidDate,
  militaryDTG,
  nextEntry,
  normalizeTime,
  parseEntries,
  scheduleFor,
} from '../../src/client/utils/calendar.ts'

let pass = 0
let fail = 0
function check(name: string, cond: boolean, detail?: unknown) {
  if (cond) {
    pass++
    console.log(`  PASS  ${name}`)
  } else {
    fail++
    console.log(`  FAIL  ${name}`, detail === undefined ? '' : JSON.stringify(detail))
  }
}

const MIN = 60_000
const at = (date: string, time: string | null) => entryMoment(date, time)

console.log('── normalizeTime')
check('9 → 09:00', normalizeTime('9') === '09:00')
check('930 → 09:30', normalizeTime('930') === '09:30')
check('2105 → 21:05', normalizeTime('2105') === '21:05')
check('21.05 → 21:05', normalizeTime('21.05') === '21:05')
check('7:5 → 07:05', normalizeTime('7:5') === '07:05')
check('24:00 rejected', normalizeTime('24:00') === null)
check('12:60 rejected', normalizeTime('12:60') === null)
check('abc rejected', normalizeTime('abc') === null)
check('empty → null', normalizeTime('  ') === null)

console.log('── isValidDate')
check('2026-12-19 valid', isValidDate('2026-12-19'))
check('2026-02-30 invalid', !isValidDate('2026-02-30'))
check('garbage invalid', !isValidDate('12/19/2026'))

console.log('── parseEntries')
const logs = [
  { id: 'aaaa0001', event: 'calendar_entry', createdAt: '2026-12-01T10:00:00Z', metadata: { date: '2026-12-20', time: '14:30', text: 'Dentist', entryType: 'call' } },
  { id: 'aaaa0002', event: 'calendar_entry', createdAt: '2026-12-01T10:01:00Z', metadata: { date: '2026-12-20', text: 'Pay rent', entryType: 'task' } },
  { id: 'aaaa0003', event: 'calendar_entry', createdAt: '2026-12-01T10:02:00Z', metadata: { date: '2026-12-21', time: '25:00', text: 'Bad time', entryType: 'bogus' } },
  { id: 'aaaa0004', event: 'calendar_entry', createdAt: '2026-12-01T10:03:00Z', metadata: { date: 'nope', text: 'Bad date' } },
  { id: 'bbbb0001', event: 'calendar_status', createdAt: '2026-12-02T10:00:00Z', metadata: { entryId: 'aaaa0002', status: 'done' } },
  { id: 'bbbb0002', event: 'calendar_status', createdAt: '2026-12-02T09:00:00Z', metadata: { entryId: 'aaaa0002', status: 'cancelled' } },
  { id: 'cccc0001', event: 'calendar_alert', createdAt: '2026-12-02T09:00:00Z', metadata: { alertKey: 'aaaa0001:T-60' } },
]
const entries = parseEntries(logs)
check('invalid date dropped', entries.length === 3, entries.length)
check('all-day sorts before timed on same day', entries[0].id === 'aaaa0002' && entries[1].id === 'aaaa0001')
check('latest status wins (done over earlier cancelled)', entries[0].status === 'done')
check('invalid time → all-day', entries[2].time === null)
check('unknown type → note', entries[2].type === 'note')
check('firedAlertKeys reads alert logs', firedAlertKeys(logs).has('aaaa0001:T-60'))

console.log('── scheduleFor')
const dentist = entries[1]
const sched = scheduleFor(dentist)
check('timed → T-60/T-15/T-0', sched.map(s => s.stage).join() === 'T-60,T-15,T-0')
check('T-15 fires 15 min before', sched[1].fireAt === at('2026-12-20', '14:30') - 15 * MIN)
const allDay = { ...entries[0], status: 'open' as const }
const sched2 = scheduleFor(allDay)
check('all-day → D-1 18:00 / D-DAY 09:00',
  sched2[0].fireAt === new Date(2026, 11, 19, 18).getTime() &&
  sched2[1].fireAt === new Date(2026, 11, 20, 9).getTime())

console.log('── dueAlerts')
const t = at('2026-12-20', '14:30')
let r = dueAlerts([dentist], new Set(), t - 61 * MIN)
check('nothing due 61 min out', r.fire.length === 0 && r.retire.length === 0)
r = dueAlerts([dentist], new Set(), t - 59 * MIN)
check('T-60 fires at 59 min out', r.fire.length === 1 && r.fire[0].stage === 'T-60')
r = dueAlerts([dentist], new Set(['aaaa0001:T-60']), t - 30 * MIN)
check('fired T-60 not re-fired', r.fire.length === 0)
r = dueAlerts([dentist], new Set(), t - 5 * MIN)
check('wake at T-5 → only T-15 fires', r.fire.length === 1 && r.fire[0].stage === 'T-15')
check('wake at T-5 → T-60 retired silently', r.retire.length === 1 && r.retire[0].stage === 'T-60')
r = dueAlerts([dentist], new Set(), t + ALERT_STALE_MS + MIN)
check('hours late → nothing fires, all retired', r.fire.length === 0 && r.retire.length === 3)
r = dueAlerts([{ ...dentist, status: 'done' }], new Set(), t)
check('done entries never alert', r.fire.length === 0 && r.retire.length === 0)
r = dueAlerts([{ ...dentist, status: 'cancelled' }], new Set(), t)
check('cancelled entries never alert', r.fire.length === 0)

const rentOpen = { ...entries[0], status: 'open' as const } // all-day 2026-12-20
r = dueAlerts([rentOpen], new Set(), new Date(2026, 11, 20, 15).getTime())
check('all-day D-DAY still fires at 15:00', r.fire.length === 1 && r.fire[0].stage === 'D-DAY')
check('…and D-1 retired', r.retire.length === 1 && r.retire[0].stage === 'D-1')
r = dueAlerts([rentOpen], new Set(), new Date(2026, 11, 21, 0, 1).getTime())
check('all-day expires after midnight', r.fire.length === 0 && r.retire.length === 2)
r = dueAlerts([rentOpen], new Set(), new Date(2026, 11, 19, 23).getTime())
check('D-1 fires late evening before', r.fire.length === 1 && r.fire[0].stage === 'D-1')

console.log('── nextEntry')
const open = entries.map(e => ({ ...e, status: 'open' as const }))
check('next before day → all-day first', nextEntry(open, new Date(2026, 11, 19, 12).getTime())?.id === 'aaaa0002')
check('timed passed → skipped', nextEntry(open.filter(e => e.id !== 'aaaa0002'), t + MIN)?.id === 'aaaa0003')
check('nothing left → null', nextEntry(open, new Date(2027, 0, 1).getTime()) === null)

console.log('── formatting')
check('countdown H:M:S', formatCountdown(3_723_000, 0) === 'T-01:02:03', formatCountdown(3_723_000, 0))
check('countdown days', formatCountdown(3 * 86_400_000 + 4 * 3_600_000, 0) === 'T-3D 04H')
check('countdown past', formatCountdown(0, 252_000) === 'T+00:04:12')
check('DTG', militaryDTG(Date.UTC(2026, 11, 19, 14, 30)) === '191430Z DEC 26', militaryDTG(Date.UTC(2026, 11, 19, 14, 30)))
check('callSign', callSign('6f1c-77ab-7f3a') === 'CAL-7F3A')

console.log(`\n${pass} passed · ${fail} failed`)
if (fail > 0) process.exit(1)
