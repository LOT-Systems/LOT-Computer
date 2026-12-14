/**
 * Calendar engine + ledger validation tests.
 * Run: npx tsx scripts/tests/test-calendar.ts
 */
import assert from 'node:assert/strict'
import {
  buildEntries, dueAlerts, firedAlertKeys, parseTimeInput, formatDTG, formatCountdown,
  upcomingEntries, nextEntry, entryEpoch, isValidDate, alertLine,
} from '../../src/client/utils/calendar'
import { validateCalendarLog } from '../../src/server/utils/calendar'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log(`  ✓ ${name}`) }

const E = (id: string, date: string, time: string | null, text = 'x', entryType = 'call', createdAt = '2026-12-01T00:00:00Z') =>
  ({ id, event: 'calendar_entry', text: `[SCHEDULE] ${text}`, metadata: { date, time, text, entryType }, createdAt })
const S = (entryId: string, status: string, createdAt: string) =>
  ({ id: `s-${entryId}-${createdAt}`, event: 'calendar_status', metadata: { entryId, status }, createdAt })
const A = (entryId: string, stage: string) =>
  ({ id: `a-${entryId}-${stage}`, event: 'calendar_alert', metadata: { entryId, stage } })

console.log('CALENDAR ENGINE')

t('parseTimeInput', () => {
  assert.equal(parseTimeInput('9'), '09:00')
  assert.equal(parseTimeInput('930'), '09:30')
  assert.equal(parseTimeInput('9:30'), '09:30')
  assert.equal(parseTimeInput('21.05'), '21:05')
  assert.equal(parseTimeInput('2359'), '23:59')
  assert.equal(parseTimeInput('24:00'), null)
  assert.equal(parseTimeInput('12:60'), null)
  assert.equal(parseTimeInput('abc'), null)
  assert.equal(parseTimeInput(''), null)
})

t('isValidDate rejects impossible dates', () => {
  assert.equal(isValidDate('2026-02-30'), false)
  assert.equal(isValidDate('2026-12-14'), true)
  assert.equal(isValidDate('14-12-2026'), false)
})

t('buildEntries sorts, drops invalid, dedupes, legacy entries without time', () => {
  const logs = [
    E('b', '2026-12-15', '14:30'),
    E('a', '2026-12-15', null),
    E('c', '2026-12-14', '09:00'),
    E('c', '2026-12-14', '09:00'),
    E('bad', '2026-13-01', null),
    { id: 'legacy', event: 'calendar_entry', text: 't', metadata: { date: '2026-12-16', text: 'old' } },
  ]
  const es = buildEntries(logs)
  assert.deepEqual(es.map(e => e.id), ['c', 'a', 'b', 'legacy'])
  assert.equal(es[3].time, null)
  assert.equal(es[3].type, 'note')
})

t('latest status wins', () => {
  const es = buildEntries([
    E('a', '2026-12-15', null),
    S('a', 'done', '2026-12-02T00:00:00Z'),
    S('a', 'open', '2026-12-03T00:00:00Z'),
    E('b', '2026-12-15', null),
    S('b', 'cancelled', '2026-12-02T00:00:00Z'),
  ])
  assert.equal(es.find(e => e.id === 'a')!.status, 'open')
  assert.equal(es.find(e => e.id === 'b')!.status, 'cancelled')
})

t('dueAlerts: T-15 window, T-0 supersedes, dedupe, closed entries silent', () => {
  const entries = buildEntries([E('a', '2026-12-15', '14:30')])
  const t0 = entryEpoch('2026-12-15', '14:30')
  const none = new Set<string>()
  assert.equal(dueAlerts(entries, t0 - 16 * 60e3, none).length, 0)
  const pre = dueAlerts(entries, t0 - 10 * 60e3, none)
  assert.equal(pre.length, 1); assert.equal(pre[0].stage, 'T-15')
  const at = dueAlerts(entries, t0 + 60e3, none)
  assert.equal(at.length, 1); assert.equal(at[0].stage, 'T-0')
  assert.equal(dueAlerts(entries, t0 + 60e3, new Set(['a:T-0'])).length, 0)
  assert.equal(dueAlerts(entries, t0 + 61 * 60e3, none).length, 0, 'stale alert dropped')
  const done = buildEntries([E('a', '2026-12-15', '14:30'), S('a', 'done', '2026-12-02T00:00:00Z')])
  assert.equal(dueAlerts(done, t0, none).length, 0)
})

t('dueAlerts: all-day DAY stage at 08:00 local', () => {
  const entries = buildEntries([E('d', '2026-12-15', null)])
  const day = entryEpoch('2026-12-15', null)
  assert.equal(dueAlerts(entries, day + 7 * 3600e3, new Set()).length, 0)
  const a = dueAlerts(entries, day + 8 * 3600e3 + 1, new Set())
  assert.equal(a[0].stage, 'DAY')
  assert.match(alertLine(a[0]), /^\[ALERT DAY\] CALL: x · ALL DAY · /)
})

t('firedAlertKeys reads ledger', () => {
  assert.deepEqual([...firedAlertKeys([A('a', 'T-15'), E('z', '2026-12-15', null)])], ['a:T-15'])
})

t('upcoming / next', () => {
  const now = entryEpoch('2026-12-15', '12:00')
  const es = buildEntries([
    E('past', '2026-12-14', null),
    E('early', '2026-12-15', '10:00'),
    E('soon', '2026-12-15', '13:00'),
    E('later', '2026-12-20', null),
  ])
  assert.deepEqual(upcomingEntries(es, now).map(e => e.id), ['soon', 'later'], 'timed entry >1h past dropped')
  assert.deepEqual(upcomingEntries(es, entryEpoch('2026-12-15', '10:45')).map(e => e.id), ['early', 'soon', 'later'], 'within 1h kept')
  assert.equal(nextEntry(es, now)!.id, 'soon')
})

t('formatDTG + countdown', () => {
  assert.equal(formatDTG(Date.UTC(2026, 11, 14, 23, 30)), '142330Z DEC 26')
  assert.equal(formatCountdown(10_000 + 3_723_000, 10_000), 'T-01:02:03')
  assert.equal(formatCountdown(0, 190_000), 'T+00:03:10')
  assert.equal(formatCountdown(2 * 86400e3 + 4 * 3600e3, 0), 'T-2D 04:00')
})

console.log('LEDGER VALIDATION')

t('validateCalendarLog', () => {
  assert.equal(validateCalendarLog('note', {}), null)
  assert.equal(validateCalendarLog('calendar_entry', { date: '2026-12-15', text: 'x', entryType: 'call' }), null)
  assert.equal(validateCalendarLog('calendar_entry', { date: '2026-12-15', time: '14:30', text: 'x' }), null)
  assert.ok(validateCalendarLog('calendar_entry', { date: 'nope', text: 'x' }))
  assert.ok(validateCalendarLog('calendar_entry', { date: '2026-12-15', time: '25:00', text: 'x' }))
  assert.ok(validateCalendarLog('calendar_entry', { date: '2026-12-15', text: ' ' }))
  assert.ok(validateCalendarLog('calendar_entry', { date: '2026-12-15', text: 'x', entryType: 'meeting' }))
  assert.equal(validateCalendarLog('calendar_status', { entryId: 'a', status: 'done' }), null)
  assert.ok(validateCalendarLog('calendar_status', { entryId: 'a', status: 'maybe' }))
  assert.equal(validateCalendarLog('calendar_alert', { entryId: 'a', stage: 'T-0' }), null)
  assert.ok(validateCalendarLog('calendar_alert', { stage: 'T-0' }))
})

console.log(`\nGREEN · ${n}/${n} PASS`)
