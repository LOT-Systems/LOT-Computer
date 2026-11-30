/**
 * LOT·CAL core — deterministic checks for src/client/utils/calendar.ts
 * Run: npx tsx --tsconfig tsconfig.json scripts/tests/test-calendar-core.ts
 */
import assert from 'node:assert/strict'
import {
  buildEntries, dueAlerts, entryDueAt, firedAlertKeys, formatCountdown,
  formatDTG, nextEntry, parseTimeInput,
} from '../../src/client/utils/calendar'

let n = 0
const ok = (name: string, fn: () => void) => { fn(); n++; console.log(`  ✓ ${name}`) }
const at = (y: number, mo: number, d: number, h = 0, m = 0) => new Date(y, mo - 1, d, h, m).getTime()
const log = (id: string, event: string, metadata: any, createdAt: number) =>
  ({ id, userId: 'u', text: null, event, metadata, context: {}, createdAt: new Date(createdAt), updatedAt: new Date(createdAt) }) as any

console.log('LOT·CAL core')

ok('parseTimeInput', () => {
  assert.equal(parseTimeInput(''), null)
  assert.equal(parseTimeInput('1400'), '14:00')
  assert.equal(parseTimeInput('9:30'), '09:30')
  assert.equal(parseTimeInput('930'), '09:30')
  assert.equal(parseTimeInput('7'), '07:00')
  assert.equal(parseTimeInput('14h05'), '14:05')
  assert.equal(parseTimeInput('2400'), undefined)
  assert.equal(parseTimeInput('12:60'), undefined)
  assert.equal(parseTimeInput('noon'), undefined)
})

const created = at(2026, 11, 29, 10)
const logs = [
  log('a', 'calendar_entry', { date: '2026-11-30', time: '14:00', text: 'Call Kuzya', entryType: 'call' }, created),
  log('b', 'calendar_entry', { date: '2026-11-30', text: 'Ship LOT·CAL', entryType: 'task' }, created),
  log('c', 'calendar_entry', { date: '2026-11-30', time: '16:00', text: 'Gone', entryType: 'note' }, created),
  log('s1', 'calendar_status', { entryId: 'c', status: 'cancelled' }, created + 1000),
  log('x', 'calendar_entry', { date: 'bad', text: 'junk' }, created),
  log('y', 'calendar_entry', { date: '2026-11-30', time: '25:00', text: 'bad time' }, created),
]
const entries = buildEntries(logs)

ok('buildEntries: parse, validate, status, order', () => {
  assert.deepEqual(entries.map(e => e.id), ['b', 'y', 'a', 'c'])
  assert.equal(entries.find(e => e.id === 'y')!.time, null) // invalid time → all-day
  assert.equal(entries.find(e => e.id === 'c')!.status, 'cancelled')
  assert.equal(entries.find(e => e.id === 'b')!.type, 'task')
})

ok('status: latest wins (reopen not possible, done after cancel)', () => {
  const e = buildEntries([...logs, log('s2', 'calendar_status', { entryId: 'c', status: 'done' }, created + 5000)])
  assert.equal(e.find(x => x.id === 'c')!.status, 'done')
})

ok('entryDueAt: timed + all-day 09:00', () => {
  assert.equal(entryDueAt({ date: '2026-11-30', time: '14:00' }), at(2026, 11, 30, 14))
  assert.equal(entryDueAt({ date: '2026-11-30', time: null }), at(2026, 11, 30, 9))
})

const stagesAt = (t: number, fired = new Set<string>()) =>
  dueAlerts(entries, fired, t).map(a => `${a.entryId}:${a.stage}:${a.precedence}`).sort()

ok('no alerts before windows', () => assert.deepEqual(stagesAt(at(2026, 11, 30, 8)), []))
ok('D-DAY ROUTINE at 09:00 for all-day', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 9)), ['b:D-DAY:ROUTINE', 'y:D-DAY:ROUTINE']))
ok('T-15 PRIORITY', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 13, 50), new Set(['b:D-DAY', 'y:D-DAY'])), ['a:T-15:PRIORITY']))
ok('T-0 IMMEDIATE inside 5-min window', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 14, 3), new Set(['b:D-DAY', 'y:D-DAY', 'a:T-15'])), ['a:T-0:IMMEDIATE']))
ok('T-0 supersedes unseen T-15', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 14, 0), new Set(['b:D-DAY', 'y:D-DAY'])), ['a:T-0:IMMEDIATE']))
ok('T+ FLASH when missed, within grace', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 15), new Set(['b:D-DAY', 'y:D-DAY'])), ['a:T+:FLASH']))
ok('no T+ after T-0 already fired', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 15), new Set(['b:D-DAY', 'y:D-DAY', 'a:T-0'])), []))
ok('nothing after grace window', () =>
  assert.deepEqual(stagesAt(at(2026, 11, 30, 21), new Set(['b:D-DAY', 'y:D-DAY'])), []))
ok('cancelled entry never alerts', () =>
  assert.ok(!stagesAt(at(2026, 11, 30, 16)).some(s => s.startsWith('c:'))))

ok('no retroactive alerts for entries created late', () => {
  const late = buildEntries([
    log('p', 'calendar_entry', { date: '2026-11-30', time: '09:00', text: 'past', entryType: 'call' }, at(2026, 11, 30, 9, 5)),
    log('q', 'calendar_entry', { date: '2026-11-30', time: '09:10', text: 'soon', entryType: 'call' }, at(2026, 11, 30, 9, 2)),
    log('r', 'calendar_entry', { date: '2026-11-30', text: 'today', entryType: 'note' }, at(2026, 11, 30, 12)),
  ])
  assert.deepEqual(dueAlerts(late, new Set(), at(2026, 11, 30, 9, 6)).map(a => a.key), []) // q: T-15 skipped (created inside lead)
  assert.deepEqual(dueAlerts(late, new Set(), at(2026, 11, 30, 9, 10)).map(a => a.key), ['q:T-0'])
  assert.deepEqual(dueAlerts(late, new Set(['q:T-0']), at(2026, 11, 30, 13)).map(a => a.key), []) // r created after 09:00 → no D-DAY
})

ok('firedAlertKeys from log', () => {
  const k = firedAlertKeys([log('z', 'calendar_alert', { key: 'a:T-15' }, created)])
  assert.ok(k.has('a:T-15'))
})

ok('nextEntry skips closed + past-timed', () => {
  assert.equal(nextEntry(entries, at(2026, 11, 30, 15))!.id, 'b')
  assert.equal(nextEntry(entries.filter(e => e.time), at(2026, 11, 30, 15)), null)
})

ok('formatCountdown', () => {
  const d = at(2026, 11, 30, 14)
  assert.equal(formatCountdown(d, d), 'NOW')
  assert.equal(formatCountdown(d, d - 4 * 60_000), 'T-00:04')
  assert.equal(formatCountdown(d, d - (3 * 60 + 12) * 60_000), 'T-03:12')
  assert.equal(formatCountdown(d, d + 22 * 60_000), 'T+00:22')
  assert.equal(formatCountdown(d, d - (2 * 1440 + 4 * 60) * 60_000), 'T-2D 04H')
})

ok('formatDTG', () => assert.equal(formatDTG(at(2026, 11, 30, 14, 0)), '301400J NOV 26'))

console.log(`\n${n} checks passed`)
