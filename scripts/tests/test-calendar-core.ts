/**
 * Calendar core self-test — run: npx tsx --tsconfig tsconfig.json scripts/tests/test-calendar-core.ts
 */
import assert from 'node:assert/strict'
import dayjs from '../../src/client/utils/dayjs'
import {
  parseEntries, alertedKeys, computeDueAlerts, countdown, dtg, getMonthWeeks, upcoming, dueAt,
} from '../../src/client/utils/calendar'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log('  ✓', name) }
const at = (s: string) => dayjs(new Date(s))
const created = new Date('2026-12-01T00:00:00').toISOString()

const logs: any[] = [
  { id: 'a', event: 'calendar_entry', metadata: { date: '2026-12-11', time: '14:30', text: 'Dentist', entryType: 'call' }, createdAt: created },
  { id: 'b', event: 'calendar_entry', metadata: { date: '2026-12-11', text: 'Ship report', entryType: 'task' }, createdAt: created },
  { id: 'c', event: 'calendar_entry', metadata: { date: '2026-12-12', time: '09:00', text: 'Done thing', entryType: 'task' }, createdAt: created },
  { id: 'd', event: 'calendar_entry', metadata: { date: 'bad', text: 'x' } },
  { id: 'e', event: 'calendar_entry', metadata: { date: '2026-12-11', time: '25:99', text: 'Bad time', entryType: 'weird' }, createdAt: created },
  { id: 's1', event: 'calendar_alert', metadata: { refId: 'c', phase: 'DONE' } },
  { id: 's2', event: 'calendar_alert', metadata: { refId: 'c', phase: 'SCRUB' } },
  { id: 'n1', event: 'note', text: 'hi' },
]

t('parse: validates, folds status, sorts all-day first', () => {
  const es = parseEntries(logs)
  assert.deepEqual(es.map(e => e.id), ['b', 'e', 'a', 'c'])
  assert.equal(es.find(e => e.id === 'c')!.status, 'done') // DONE beats later SCRUB
  const e = es.find(e => e.id === 'e')!
  assert.equal(e.time, null); assert.equal(e.type, 'note')
})

t('T-15 fires inside lead window only', () => {
  const es = parseEntries(logs)
  assert.equal(computeDueAlerts(es, new Set(), at('2026-12-11T07:00')).length, 0)
  const a = computeDueAlerts(es, new Set(), at('2026-12-11T14:20')).filter(x => x.entry.id === 'a')
  assert.deepEqual(a.map(x => [x.phase, x.precedence]), [['T-15', 'PRIORITY']])
})

t('T-0 FLASH at due, ordered first, late window bounded', () => {
  const es = parseEntries(logs)
  const due = computeDueAlerts(es, new Set(), at('2026-12-11T14:31'))
  assert.equal(due[0].phase, 'T-0'); assert.equal(due[0].precedence, 'FLASH')
  assert.ok(due.some(x => x.phase === 'DAY' && x.entry.id === 'b'))
  assert.equal(computeDueAlerts(es, new Set(), at('2026-12-11T21:00')).filter(x => x.entry.id === 'a').length, 0)
})

t('dedupe via Log keys; done entries never alert', () => {
  const es = parseEntries(logs)
  const seen = alertedKeys([...logs, { id: 'z', event: 'calendar_alert', metadata: { refId: 'a', phase: 'T-0' } }])
  assert.equal(computeDueAlerts(es, seen, at('2026-12-11T14:31')).filter(x => x.entry.id === 'a').length, 0)
  assert.equal(computeDueAlerts(es, new Set(), at('2026-12-12T09:00')).filter(x => x.entry.id === 'c').length, 0)
})

t('all-day alerts from 08:00 only', () => {
  const es = parseEntries(logs)
  assert.equal(computeDueAlerts(es, new Set(), at('2026-12-11T07:59')).filter(x => x.entry.id === 'b').length, 0)
  assert.equal(computeDueAlerts(es, new Set(), at('2026-12-11T08:00')).filter(x => x.entry.id === 'b').length, 1)
})

t('no alert for entries scheduled after their window opened', () => {
  const late = parseEntries([{ id: 'L', event: 'calendar_entry', createdAt: new Date('2026-12-11T15:00').toISOString(),
    metadata: { date: '2026-12-11', time: '14:30', text: 'retro', entryType: 'note' } }])
  assert.equal(computeDueAlerts(late, new Set(), at('2026-12-11T15:01')).length, 0)
})

t('countdown formats', () => {
  const now = at('2026-12-11T12:00')
  assert.equal(countdown({ date: '2026-12-11', time: '14:30' }, now), 'T-02:30')
  assert.equal(countdown({ date: '2026-12-11', time: '11:55' }, now), 'T+00:05')
  assert.equal(countdown({ date: '2026-12-14', time: '16:00' }, now), 'T-3D 04H')
  assert.equal(countdown({ date: '2026-12-11', time: null }, now), 'TODAY')
  assert.equal(countdown({ date: '2026-12-15', time: null }, now), 'T-4D')
})

t('DTG', () => assert.equal(dtg(at('2026-12-01T09:05')), '010905J DEC 26'))

t('month grid never overflows (31st → short month)', () => {
  for (let m = 0; m < 12; m++) {
    const w = getMonthWeeks(2026, m)
    assert.ok(w.length >= 5 && w.length <= 6)
    assert.equal(w[0][0].day(), 1) // Monday
    const inMonth = w.flat().filter(d => d.month() === m)
    assert.equal(inMonth.length, dayjs(new Date(2026, m, 1)).daysInMonth())
  }
})

t('upcoming excludes closed and past', () => {
  const es = parseEntries(logs)
  assert.deepEqual(upcoming(es, at('2026-12-12T00:00')).map(e => e.id), [])
  assert.deepEqual(upcoming(es, at('2026-12-11T23:00')).map(e => e.id), ['b', 'e', 'a'])
  assert.equal(dueAt({ date: '2026-12-11', time: '14:30' }).hour(), 14)
})

console.log(`\nCALENDAR CORE: ${n}/${n} PASS`)
