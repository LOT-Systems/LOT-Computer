/**
 * LOT SYSTEMS CORPORATION — Calendar core unit checks (pure logic, no DB).
 * Run: npx tsx scripts/tests/test-calendar-core.ts   (try TZ=America/Los_Angeles / Asia/Tokyo)
 */
import assert from 'node:assert/strict'
import {
  CalendarLogLike,
  alertExpired,
  alertKey,
  alertLogText,
  buildEntries,
  buildRuns,
  firedFromLogs,
  formatDTG,
  formatElapsed,
  getActiveRun,
  getNextEvent,
  isLongRun,
  nextAlertAt,
  resolveStopAt,
  clockLogText,
  trackedMs,
  trackedThisWeek,
  trackedToday,
  formatOverdue,
  getDueAlerts,
  getMonthGrid,
  getOverdue,
  getUpcoming,
  parseLocal,
  yearSuffix,
} from '../../src/client/utils/calendar'
import { calendarAlertLogId, calendarEntryLogId, calendarStopLogId } from '../../src/server/utils/calendar-alert-id'

let n = 0
const ok = (name: string, fn: () => void) => {
  fn()
  n++
  console.log(`  PASS  ${name}`)
}

const L = (y: number, mo: number, d: number, h = 0, mi = 0) => new Date(y, mo - 1, d, h, mi, 0, 0)
const iso = (d: Date) => d.toISOString()
let seq = 0
const entry = (date: string, time: string | null, createdAt: Date, extra: Record<string, any> = {}): CalendarLogLike => ({
  id: `e${++seq}`,
  event: 'calendar_entry',
  text: null,
  createdAt: iso(createdAt),
  metadata: {
    date,
    text: extra.text || `Item ${seq}`,
    entryType: extra.entryType || 'call',
    ...(extra.repeat ? { repeat: extra.repeat } : {}),
    ...('lead' in extra ? { lead: extra.lead } : {}),
    ...(time ? { time, at: iso(parseLocal(date, time)!) } : {}),
  },
})
const alertRow = (entryId: string, stage: string, at: Date, rev?: string): CalendarLogLike => ({
  id: `a${++seq}`,
  event: 'calendar_alert',
  createdAt: iso(at),
  metadata: { entryId, stage, ...(rev ? { rev } : {}) },
})
const edit = (entryId: string, date: string, time: string | null, at: Date, reason = 'edit'): CalendarLogLike => ({
  id: `x${++seq}`,
  event: 'calendar_edit',
  createdAt: iso(at),
  metadata: { entryId, date, time, reason, ...(time ? { at: iso(parseLocal(date, time)!) } : {}) },
})
const status = (entryId: string, s: string, at: Date): CalendarLogLike => ({
  id: `s${++seq}`,
  event: 'calendar_status',
  createdAt: iso(at),
  metadata: { entryId, status: s },
})
const due = (logs: CalendarLogLike[], now: Date) =>
  getDueAlerts(buildEntries(logs, now), now, firedFromLogs(logs)).map((d) => `${d.entry.id}:${d.stage}`)

console.log(`Calendar core · TZ=${Intl.DateTimeFormat().resolvedOptions().timeZone}`)

// ── v2 regressions ──────────────────────────────────────────────
ok('parseLocal rejects overflow + bad time', () => {
  assert.equal(parseLocal('2026-02-31'), null)
  assert.equal(parseLocal('2026-12-12', '24:00'), null)
  assert.equal(parseLocal('2026-12-12', '14:05')!.getHours(), 14)
})
ok('month grid starts Monday, 5–6 weeks', () => {
  const g = getMonthGrid(2026, 11)
  assert.equal(g[0][0].getDay(), 1)
  assert.ok(g.length >= 5 && g.length <= 6)
})
ok('DTG format', () => assert.equal(formatDTG(L(2026, 12, 9, 14, 0)), '091400J DEC 26'))
ok('T-15 then T-0 fire once each', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  assert.deepEqual(due([e], L(2026, 12, 12, 13, 50)), [`${e.id}:t15`])
  assert.deepEqual(due([e, alertRow(e.id, 't15', L(2026, 12, 12, 13, 50))], L(2026, 12, 12, 13, 55)), [])
  assert.deepEqual(due([e, alertRow(e.id, 't15', L(2026, 12, 12, 13, 50))], L(2026, 12, 12, 14, 0)), [`${e.id}:t0`])
})
ok('reschedule re-arms with rev key', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  const x = edit(e.id, '2026-12-12', '16:00', L(2026, 12, 12, 10))
  const logs = [e, alertRow(e.id, 't0', L(2026, 12, 12, 14)), x]
  assert.deepEqual(due(logs, L(2026, 12, 12, 16, 0)), [`${e.id}:t0`])
  assert.ok(firedFromLogs([alertRow(e.id, 't0', L(2026, 12, 12, 16), x.id)]).has(alertKey(e.id, 't0', x.id)))
})
ok('snooze suppresses T-15', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  const logs = [e, alertRow(e.id, 't0', L(2026, 12, 12, 14)), edit(e.id, '2026-12-12', '14:10', L(2026, 12, 12, 14), 'snooze')]
  assert.deepEqual(due(logs, L(2026, 12, 12, 14, 1)), [])
  assert.deepEqual(due(logs, L(2026, 12, 12, 14, 10)), [`${e.id}:t0`])
})

// ── v4: MISSED ──────────────────────────────────────────────────
ok('MISSED fires once when T-0 window passed with no tab open', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  const later = L(2026, 12, 12, 18)
  assert.deepEqual(due([e], later), [`${e.id}:missed`])
  assert.deepEqual(due([e, alertRow(e.id, 'missed', later)], L(2026, 12, 12, 19)), [])
})
ok('no MISSED when T-0 fired', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  assert.deepEqual(due([e, alertRow(e.id, 't0', L(2026, 12, 12, 14))], L(2026, 12, 12, 18)), [])
})
ok('no MISSED inside the T-0 grace (T-0 still fires late)', () => {
  const e = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  assert.deepEqual(due([e], L(2026, 12, 12, 14, 59)), [`${e.id}:t0`])
})
ok('no MISSED for retroactive entries (scheduled after the time)', () => {
  const e = entry('2026-12-12', '09:00', L(2026, 12, 12, 12))
  assert.deepEqual(due([e], L(2026, 12, 12, 13)), [])
})
ok('no MISSED for done / cancelled / all-day / beyond 7 days', () => {
  const a = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  const b = entry('2026-12-12', null, L(2026, 12, 12, 7))
  const c = entry('2026-12-01', '14:00', L(2026, 11, 30, 9))
  const logs = [a, status(a.id, 'done', L(2026, 12, 12, 13)), b, c]
  assert.deepEqual(due(logs, L(2026, 12, 13, 9)), [])
})
ok('MISSED tracks the current rev (old fire does not cover new time)', () => {
  const e = entry('2026-12-12', '10:00', L(2026, 12, 12, 8))
  const x = edit(e.id, '2026-12-12', '14:00', L(2026, 12, 12, 11))
  const logs = [e, alertRow(e.id, 't0', L(2026, 12, 12, 10)), x]
  assert.deepEqual(due(logs, L(2026, 12, 12, 18)), [`${e.id}:missed`])
})
ok('MISSED log text', () => {
  const [e] = buildEntries([entry('2026-12-12', '14:00', L(2026, 12, 12, 9), { text: 'Call Dmitri' })])
  assert.equal(alertLogText(e, 'missed', L(2026, 12, 12, 18, 5)), '[IMMEDIATE] MISSED · CALL: Call Dmitri · 14:00 · DTG 121805J DEC 26')
})

// ── v4: OVERDUE ─────────────────────────────────────────────────
ok('overdue: open tasks/calls past time, notes excluded, upcoming disjoint', () => {
  const call = entry('2026-12-12', '14:00', L(2026, 12, 12, 9))
  const task = entry('2026-12-10', null, L(2026, 12, 9, 9), { entryType: 'task' })
  const note = entry('2026-12-11', null, L(2026, 12, 9, 9), { entryType: 'note' })
  const old = entry('2026-11-20', null, L(2026, 11, 19, 9), { entryType: 'task' })
  const now = L(2026, 12, 12, 16)
  const entries = buildEntries([call, task, note, old])
  const od = getOverdue(entries, now).map((e) => e.id)
  assert.deepEqual(od, [task.id, call.id])
  const up = getUpcoming(entries, now).map((e) => e.id)
  assert.ok(od.every((id) => !up.includes(id)))
})
ok('overdue readout', () => {
  const [c, t] = buildEntries([
    entry('2026-12-12', '14:00', L(2026, 12, 12, 9)),
    entry('2026-12-09', null, L(2026, 12, 8, 9), { entryType: 'task' }),
  ]).sort((a, b) => (a.at === null ? 1 : -1))
  assert.equal(formatOverdue(c, L(2026, 12, 12, 16, 13)), 'T+02:13')
  assert.equal(formatOverdue(t, L(2026, 12, 12, 16, 13)), 'T+2D')
})

// ── v5: one Log row per alert ───────────────────────────────────
ok('alert id: valid UUID, stable, unique per user / entry / rev / stage', () => {
  const id = calendarAlertLogId('u', { entryId: 'e', stage: 't0' })
  assert.match(id!, /^[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/)
  assert.equal(id, calendarAlertLogId('u', { entryId: 'e', stage: 't0', text: 'renamed' }))
  const ids = [
    id,
    calendarAlertLogId('v', { entryId: 'e', stage: 't0' }),
    calendarAlertLogId('u', { entryId: 'f', stage: 't0' }),
    calendarAlertLogId('u', { entryId: 'e', stage: 't15' }),
    calendarAlertLogId('u', { entryId: 'e', stage: 't0', rev: 'x' }),
  ]
  assert.equal(new Set(ids).size, ids.length)
})
ok('alert id: null for incomplete metadata', () => {
  for (const m of [undefined, null, {}, { entryId: 'e' }, { stage: 't0' }, { entryId: 1, stage: 't0' }])
    assert.equal(calendarAlertLogId('u', m as any), null)
})

// ── v6: time tracking ───────────────────────────────────────────
const start = (entryId: string, at: Date): CalendarLogLike => ({
  id: `r${++seq}`,
  event: 'calendar_track',
  createdAt: iso(at),
  metadata: { action: 'start', entryId, at: iso(at), text: entryId, entryType: 'task' },
})
const stop = (s: CalendarLogLike, at: Date, discarded = false): CalendarLogLike => ({
  id: `p${++seq}`,
  event: 'calendar_track',
  createdAt: iso(at),
  metadata: { action: 'stop', trackId: s.id, entryId: s.metadata!.entryId, startedAt: s.metadata!.at, endedAt: iso(at), discarded },
})
const MIN = 60_000
ok('clock: running, then stopped; total counts both runs', () => {
  const a = start('A', L(2026, 12, 22, 9))
  assert.equal(getActiveRun(buildRuns([a]))?.id, a.id)
  assert.equal(trackedMs(buildRuns([a]), +L(2026, 12, 22, 9, 5)), 5 * MIN)
  const b = start('A', L(2026, 12, 22, 10))
  const runs = buildRuns([a, stop(a, L(2026, 12, 22, 9, 30)), b, stop(b, L(2026, 12, 22, 10, 10))])
  assert.equal(getActiveRun(runs), null)
  assert.equal(trackedMs(runs, +L(2026, 12, 22, 12)), 40 * MIN)
})
ok('clock: row order and a missing start row do not matter', () => {
  const a = start('A', L(2026, 12, 22, 9))
  const z = stop(a, L(2026, 12, 22, 9, 30))
  for (const logs of [[a, z], [z, a], [z]]) {
    const runs = buildRuns(logs)
    assert.equal(getActiveRun(runs), null)
    assert.equal(trackedMs(runs, +L(2026, 12, 22, 12)), 30 * MIN)
  }
})
ok('clock: discarded runs count nothing', () => {
  const a = start('A', L(2026, 12, 22, 9))
  assert.equal(trackedMs(buildRuns([a, stop(a, L(2026, 12, 22, 9, 30), true)]), +L(2026, 12, 22, 12)), 0)
})
ok('clock: two devices — a later start ends the earlier run, never two running', () => {
  const runs = buildRuns([start('A', L(2026, 12, 22, 9)), start('B', L(2026, 12, 22, 9, 20))])
  assert.equal(runs.filter((r) => r.endedAt === null).length, 1)
  assert.equal(getActiveRun(runs)?.entryId, 'B')
  assert.equal(trackedMs(runs, +L(2026, 12, 22, 9, 30)), 30 * MIN)
})
ok('clock: closing the entry ends its run, even if reopened; other entries do not', () => {
  const a = start('A', L(2026, 12, 22, 9))
  const other = status('B', 'done', L(2026, 12, 22, 9, 5))
  assert.ok(getActiveRun(buildRuns([a, other])))
  const runs = buildRuns([a, status('A', 'done', L(2026, 12, 22, 9, 10)), status('A', 'open', L(2026, 12, 22, 9, 20))])
  assert.equal(getActiveRun(runs), null)
  assert.equal(trackedMs(runs, +L(2026, 12, 22, 12)), 10 * MIN)
})
ok('clock: a run across midnight is split by day', () => {
  const a = start('A', L(2026, 12, 21, 23, 30))
  assert.equal(trackedToday(buildRuns([a]), L(2026, 12, 22, 0, 45)), 45 * MIN)
  assert.equal(trackedToday(buildRuns([a, stop(a, L(2026, 12, 22, 0, 45))]), L(2026, 12, 21, 23, 59)), 75 * MIN - 45 * MIN)
})
ok('clock: malformed rows ignored, end before start is zero', () => {
  const a = start('A', L(2026, 12, 22, 9))
  const bad = { id: 'q', event: 'calendar_track', createdAt: iso(L(2026, 12, 22)), metadata: { action: 'start', entryId: 'A', at: 'x' } }
  assert.equal(buildRuns([bad, { ...bad, metadata: null }]).length, 0)
  assert.equal(trackedMs(buildRuns([a, stop(a, L(2026, 12, 22, 8))]), +L(2026, 12, 22, 12)), 0)
})
ok('clock: elapsed readout and stop id', () => {
  assert.equal(formatElapsed(3_723_900), '01:02:03')
  assert.equal(formatElapsed(100 * 3_600_000), '100:00:00')
  assert.equal(formatElapsed(-5), '00:00:00')
  const m = { action: 'stop', trackId: 't' }
  assert.equal(calendarStopLogId('u', m), calendarStopLogId('u', { ...m, sec: 9 }))
  assert.notEqual(calendarStopLogId('u', m), calendarStopLogId('v', m))
  assert.equal(calendarStopLogId('u', { ...m, action: 'start' }), null)
})

// ── v7: repeating entries ───────────────────────────────────────
const NOW = L(2026, 12, 23, 12)
const daily = (extra = {}) => entry('2026-12-20', '09:00', L(2026, 12, 19, 9), { repeat: 'daily', entryType: 'task', ...extra })
const days = (logs: CalendarLogLike[], now = NOW, through = '') => buildEntries(logs, now, through).map((e) => e.date)
ok('repeat: daily and weekly days, across month and year', () => {
  assert.deepEqual(days([daily()]).slice(0, 3), ['2026-12-20', '2026-12-21', '2026-12-22'])
  assert.equal(days([daily()]).at(-1), '2027-01-27')
  const w = entry('2026-12-22', null, L(2026, 12, 20), { repeat: 'weekly' })
  assert.deepEqual(days([w]).slice(0, 3), ['2026-12-22', '2026-12-29', '2027-01-05'])
  assert.equal(days([w], NOW, '2027-06-30').at(-1), '2027-06-29')
})
ok('repeat: a year of days has no gap or double, always at 09:00 (DST)', () => {
  const all = buildEntries([daily()], NOW, '2027-12-31')
  assert.equal(new Set(all.map((e) => e.id)).size, 377)
  assert.ok(all.every((e) => new Date(e.at!).getHours() === 9 && new Date(e.at!).getMinutes() === 0))
})
ok('repeat: old series stays bounded and weekly keeps its weekday; far start still shows', () => {
  const w = entry('2015-01-06', null, L(2015, 1, 1), { repeat: 'weekly' }) // Tuesday
  const d = buildEntries([w], NOW)
  assert.ok(d.length < 70 && d.every((e) => parseLocal(e.date)!.getDay() === 2))
  assert.deepEqual(days([entry('2028-05-05', null, NOW, { repeat: 'daily' })]), ['2028-05-05'])
})
ok('repeat: monthly on the 31st uses short months\' last day and comes back to the 31st', () => {
  const m = entry('2026-12-31', '09:00', L(2026, 12, 1), { repeat: 'monthly' })
  assert.deepEqual(days([m], L(2026, 12, 31, 23, 59), '2027-05-31'), ['2026-12-31', '2027-01-31', '2027-02-28', '2027-03-31', '2027-04-30', '2027-05-31'])
  assert.ok(buildEntries([m], NOW, '2028-12-31').every((e) => new Date(e.at!).getHours() === 9))
  assert.ok(days([entry('2010-01-15', null, L(2010, 1, 1), { repeat: 'monthly' })]).length < 20) // stays bounded
})
ok('repeat: yearly, 29 February, the next one listed and alerting although it is far off', () => {
  const leap = entry('2024-02-29', null, L(2024, 2, 1), { repeat: 'yearly' })
  assert.deepEqual(days([leap]), ['2026-02-28', '2027-02-28', '2028-02-29', '2029-02-28'])
  const b = entry('2020-01-01', '09:00', L(2020, 1, 1), { repeat: 'yearly', entryType: 'call' })
  const up = (now: Date, logs = [b]) => getUpcoming(buildEntries(logs, now), now).map((e) => e.date)
  assert.deepEqual(up(L(2026, 12, 31, 23, 59)), ['2027-01-01'])
  assert.deepEqual(up(L(2027, 1, 1, 12)), ['2028-01-01'])
  const skip = { id: 's1', event: 'calendar_status', createdAt: iso(L(2026, 12, 31)), metadata: { entryId: `${b.id}#2027-01-01`, status: 'cancelled' } }
  assert.deepEqual(up(L(2026, 12, 31, 23, 59), [b, skip]), ['2028-01-01'])
  const at = L(2027, 1, 1, 9)
  assert.deepEqual(getDueAlerts(buildEntries([b], at), at, new Set()).map((d) => [d.entry.date, d.stage]), [['2027-01-01', 't0']])
  assert.equal(nextAlertAt(buildEntries([b], L(2027, 1, 2)), +L(2027, 1, 2)), +L(2028, 1, 1, 8, 45))
  // A year of silence is not a pile of misses: only the last one is reported.
  assert.deepEqual(getOverdue(buildEntries([b], L(2027, 1, 2)), L(2027, 1, 2)).map((e) => e.date), ['2027-01-01'])
})
ok('a date in another year names it', () => {
  assert.equal(yearSuffix('2027-01-01', L(2026, 12, 31, 23, 59)), ', 2027')
  assert.equal(yearSuffix('2027-01-01', L(2027, 1, 1)), '')
})
ok('repeat: unknown rule is a one-off entry with its plain id', () => {
  const e = daily({ repeat: 'hourly' })
  assert.deepEqual(buildEntries([e], NOW).map((x) => [x.id, x.repeat]), [[e.id, null]])
})
ok('repeat: Done / Skip closes one day; upcoming lists the series once', () => {
  const e = daily()
  const up = (logs: CalendarLogLike[], now: Date) => getUpcoming(buildEntries(logs, now), now).map((x) => x.id)
  const early = L(2026, 12, 23, 8)
  assert.deepEqual(up([e], early), [`${e.id}#2026-12-23`])
  assert.deepEqual(up([e, status(`${e.id}#2026-12-23`, 'done', early)], early), [`${e.id}#2026-12-24`])
  assert.equal(getNextEvent(buildEntries([e], NOW), NOW)!.date, '2026-12-24')
})
ok('repeat: each day alerts once, on its own', () => {
  const e = daily()
  const d23 = `${e.id}#2026-12-23`
  const t0 = alertRow(d23, 't0', L(2026, 12, 23, 9))
  assert.deepEqual(due([e], L(2026, 12, 23, 9)), [`${d23}:t0`])
  assert.deepEqual(due([e, t0], L(2026, 12, 23, 13)), [])
  assert.deepEqual(due([e, t0], L(2026, 12, 24, 8, 50)), [`${e.id}#2026-12-24:t15`])
})
ok('repeat: after days away, one MISSED and one overdue; closing it reveals no older day', () => {
  const e = daily()
  const d23 = `${e.id}#2026-12-23`
  const od = (logs: CalendarLogLike[]) => getOverdue(buildEntries(logs, NOW), NOW).map((x) => x.id)
  assert.deepEqual(due([e], NOW), [`${d23}:missed`])
  assert.deepEqual(od([e]), [d23])
  const closed = [e, status(d23, 'done', NOW)]
  assert.deepEqual(due(closed, NOW), [])
  assert.deepEqual(od(closed), [])
})
ok('repeat: snooze moves one day only', () => {
  const e = daily()
  const d23 = `${e.id}#2026-12-23`
  const list = buildEntries([e, edit(d23, '2026-12-23', '09:10', L(2026, 12, 23, 9), 'snooze')], NOW)
  assert.deepEqual(list.filter((x) => x.time !== '09:00').map((x) => [x.id, x.time]), [[d23, '09:10']])
})
ok('repeat: ending keeps earlier and done days', () => {
  const e = daily()
  const end: CalendarLogLike = {
    id: 'end', event: 'calendar_status', createdAt: iso(NOW),
    metadata: { entryId: e.id, status: 'cancelled', endFrom: '2026-12-22' },
  }
  assert.deepEqual(days([e, status(`${e.id}#2026-12-23`, 'done', NOW), end]), ['2026-12-20', '2026-12-21', '2026-12-23'])
  const run = start(`${e.id}#2026-12-23`, L(2026, 12, 23, 9))
  assert.ok(getActiveRun(buildRuns([run])))
  assert.equal(getActiveRun(buildRuns([run, end])), null)
})
ok('clock check: due at 4 h, only while running', () => {
  const a = start('A', L(2026, 12, 23, 9))
  const run = getActiveRun(buildRuns([a]))
  assert.equal(isLongRun(run, +L(2026, 12, 23, 12, 59)), false)
  assert.equal(isLongRun(run, +L(2026, 12, 23, 13)), true)
  assert.equal(isLongRun(getActiveRun(buildRuns([a, stop(a, L(2026, 12, 23, 10))])), +L(2026, 12, 23, 14)), false)
  assert.equal(clockLogText(run!, L(2026, 12, 23, 13)), '[PRIORITY] CLOCK CHECK · TASK: A · 04:00:00 · DTG 231300J DEC 26')
})

// ── v8 ──────────────────────────────────────────────────────────
const seriesEdit = (id: string, editFrom: string, set: Record<string, any>, at: Date): CalendarLogLike => ({
  id: `x${++seq}`, event: 'calendar_edit', createdAt: iso(at), metadata: { entryId: id, editFrom, set, reason: 'edit' },
})
const byDay = (logs: CalendarLogLike[], now = NOW) =>
  new Map(buildEntries(logs, now).map((e) => [e.id.split('#')[1], e]))
ok('series edit: from its day on, earlier and closed days keep theirs', () => {
  const e = daily({ text: 'Old' })
  const m = byDay([e, status(`${e.id}#2026-12-24`, 'done', NOW), seriesEdit(e.id, '2026-12-23', { text: 'New', time: '15:00' }, NOW)])
  const got = (k: string) => `${m.get(k)!.text} ${m.get(k)!.time}`
  assert.deepEqual(['2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25'].map(got), ['Old 09:00', 'New 15:00', 'Old 09:00', 'New 15:00'])
  assert.equal(m.get('2026-12-25')!.at, +L(2026, 12, 25, 15))
})
ok('series edit: a new time alerts again; a rename does not', () => {
  const e = daily()
  const d23 = `${e.id}#2026-12-23`
  const t0 = alertRow(d23, 't0', L(2026, 12, 23, 9))
  assert.deepEqual(due([e, t0, seriesEdit(e.id, '2026-12-23', { time: '12:30' }, NOW)], L(2026, 12, 23, 12, 30)), [`${d23}:t0`])
  assert.deepEqual(due([e, t0, seriesEdit(e.id, '2026-12-23', { text: 'X' }, L(2026, 12, 23, 9, 5))], L(2026, 12, 23, 9, 10)), [])
})
ok('series edit: a rename leaves a moved day where it is; a snooze does not undo the rename', () => {
  const e = daily({ text: 'Old' })
  const d24 = `${e.id}#2026-12-24`
  const move = edit(d24, '2026-12-26', '11:00', L(2026, 12, 23, 10))
  const rename = seriesEdit(e.id, '2026-12-23', { text: 'New' }, NOW)
  const snz = edit(d24, '2026-12-26', '11:10', L(2026, 12, 23, 13), 'snooze')
  snz.metadata!.text = 'Old'
  const d = byDay([e, move, rename, snz]).get('2026-12-24')!
  assert.deepEqual([d.text, d.date, d.time], ['New', '2026-12-26', '11:10'])
})
ok('series edit: latest wins; a day snoozed past midnight returns to its day; time can be removed', () => {
  const e = entry('2026-12-20', '23:55', L(2026, 12, 19), { repeat: 'daily', entryType: 'task' })
  const snz = edit(`${e.id}#2026-12-23`, '2026-12-24', '00:05', L(2026, 12, 23, 23, 55), 'snooze')
  const a = seriesEdit(e.id, '2026-12-23', { time: '22:00' }, L(2026, 12, 23, 23, 56))
  const d = byDay([e, snz, a]).get('2026-12-23')!
  assert.deepEqual([d.date, d.time, d.snoozed], ['2026-12-23', '22:00', false])
  const b = seriesEdit(e.id, '2026-12-25', { time: null }, L(2026, 12, 23, 23, 57))
  const m = byDay([b, a, e])
  assert.deepEqual([m.get('2026-12-24')!.time, m.get('2026-12-25')!.time, m.get('2026-12-25')!.at], ['22:00', null, null])
})
ok('upcoming: 23:30 stays listed past midnight until it is overdue', () => {
  const e = entry('2026-12-23', '23:30', L(2026, 12, 23, 9), { entryType: 'task' })
  const where = (now: Date) => {
    const list = buildEntries([e], now)
    return [getUpcoming(list, now).length, getOverdue(list, now).length]
  }
  assert.deepEqual(where(L(2026, 12, 23, 23, 59)), [1, 0])
  assert.deepEqual(where(L(2026, 12, 24, 0, 10)), [1, 0])
  assert.deepEqual(where(L(2026, 12, 24, 0, 30)), [0, 1])
})

// ── v9 ──────────────────────────────────────────────────────────
const D = (h: number, mi = 0) => L(2026, 12, 23, h, mi)
const leadEdit = (id: string, lead: number, at: Date) => {
  const x = edit(id, '2026-12-23', '14:00', at)
  x.metadata!.lead = lead
  return x
}
ok('lead: old rows mean T-15, bad values too; T-60 opens an hour before', () => {
  const at = (lead: any) => entry('2026-12-23', '14:00', D(8), lead === undefined ? {} : { lead })
  for (const [lead, h, mi] of [[undefined, 13, 45], [7, 13, 45], ['60', 13, 45], [5, 13, 55], [60, 13, 0]] as const) {
    const e = at(lead)
    const open = D(h, mi)
    assert.deepEqual(due([e], new Date(+open - 1000)), [], String(lead))
    assert.deepEqual(due([e], open), [`${e.id}:t15`], String(lead))
  }
})
ok('lead T-0: nothing before the time, FLASH at it', () => {
  const e = entry('2026-12-23', '14:00', D(8), { lead: 0 })
  assert.deepEqual(due([e], new Date(+D(14) - 1)), [])
  assert.deepEqual(due([e], D(14)), [`${e.id}:t0`])
})
ok('lead: the Log line names the real lead time', () => {
  const [e] = buildEntries([entry('2026-12-23', '14:00', D(8), { lead: 60, text: 'X' })], NOW)
  assert.equal(alertLogText(e, 't15', D(13)), '[PRIORITY] T-60 · CALL: X · 14:00 · DTG 231300J DEC 26')
  assert.match(alertLogText(e, 't0', D(14)), /^\[FLASH\] T-0 /)
})
ok('lead edit: re-arms only while its own alert is still ahead', () => {
  const e = entry('2026-12-23', '14:00', D(8), { lead: 60 })
  const fired60 = alertRow(e.id, 't15', D(13))
  const early = leadEdit(e.id, 5, D(13, 10))
  assert.deepEqual(due([e, fired60, early], D(13, 50)), [])
  assert.deepEqual(due([e, fired60, early], D(13, 55)), [`${e.id}:t15`])
  const late = leadEdit(e.id, 15, D(13, 50)) // T-15 has already passed: no second early alert
  assert.deepEqual(due([e, fired60, late], D(13, 51)), [])
  assert.deepEqual(due([e, fired60, late], D(14)), [`${e.id}:t0`])
})
ok('lead edit just after T-0 does not repeat the FLASH; a snooze keeps the lead', () => {
  const e = entry('2026-12-23', '14:00', D(8))
  const t0 = alertRow(e.id, 't0', D(14))
  assert.deepEqual(due([e, t0, leadEdit(e.id, 60, D(14, 5))], D(14, 6)), [])
  const long = entry('2026-12-23', '14:00', D(8), { lead: 60 })
  const [s] = buildEntries([long, edit(long.id, '2026-12-23', '14:10', D(14), 'snooze')], NOW)
  assert.deepEqual([s.lead, s.time, s.snoozed], [60, '14:10', true])
})
ok('lead series edit: from its day on, time and text untouched', () => {
  const e = daily()
  const x = seriesEdit(e.id, '2026-12-24', { lead: 60 }, L(2026, 12, 23, 12))
  const m = byDay([e, x])
  assert.deepEqual(['2026-12-23', '2026-12-24', '2026-12-25'].map((k) => [m.get(k)!.lead, m.get(k)!.time]), [[15, '09:00'], [60, '09:00'], [60, '09:00']])
  const d23 = [alertRow(`${e.id}#2026-12-23`, 't0', L(2026, 12, 23, 9))]
  assert.deepEqual(due([e, x, ...d23], L(2026, 12, 24, 8)), [`${e.id}#2026-12-24:t15`])
})

// ── v10 ─────────────────────────────────────────────────────────────────────
ok('nextAlertAt: early alert, then T-0, then nothing', () => {
  const es = buildEntries([entry('2026-12-23', '14:00', D(8))], NOW)
  assert.equal(nextAlertAt(es, +D(13)), +D(13, 45))
  assert.equal(nextAlertAt(es, +D(13, 45)), +D(14))
  assert.equal(nextAlertAt(es, +D(14)), null)
})
ok('nextAlertAt: earliest of many; all-day at 08:00; closed and snoozed-early skipped', () => {
  const allDay = entry('2026-12-24', null, D(8))
  const shut = entry('2026-12-23', '15:00', D(8))
  const status = { id: 's-v10', event: 'calendar_status', createdAt: iso(D(9)), metadata: { entryId: shut.id, status: 'cancelled' } }
  assert.equal(nextAlertAt(buildEntries([allDay, shut, status], NOW), +D(14)), +L(2026, 12, 24, 8))
  const e = entry('2026-12-23', '14:00', D(8), { lead: 60 })
  const es = buildEntries([e, edit(e.id, '2026-12-23', '14:10', D(13), 'snooze')], NOW)
  assert.equal(nextAlertAt(es, +D(13, 5)), +D(14, 10))
})
const openRun = (startedAt: Date) => ({ id: 'r', entryId: 'e', text: 'X', type: 'task' as const, startedAt: +startedAt, endedAt: null, discarded: false })
ok('resolveStopAt: first such time after the start, past midnight too', () => {
  const run = openRun(D(16, 30))
  assert.equal(resolveStopAt(run, '18:00', +L(2026, 12, 26, 9)), +D(18))
  assert.equal(resolveStopAt(run, '01:15', +L(2026, 12, 26, 9)), +L(2026, 12, 24, 1, 15))
  assert.equal(resolveStopAt(run, '16:30', +L(2026, 12, 26, 9)), +L(2026, 12, 24, 16, 30))
})
ok('resolveStopAt: a time still ahead, or invalid, is refused', () => {
  const run = openRun(D(16, 30))
  assert.equal(resolveStopAt(run, '19:00', +D(18)), null)
  assert.equal(resolveStopAt(run, '15:00', +D(18)), null)
  assert.equal(resolveStopAt(run, '18:00', +D(18)), +D(18))
  for (const bad of ['', '25:00', 'x']) assert.equal(resolveStopAt(run, bad, +D(18)), null)
})
ok('entry id: same key same row; other key, other user or no key differ', () => {
  const id = calendarEntryLogId('u1', { key: 'k1' })
  assert.equal(id, calendarEntryLogId('u1', { key: 'k1', text: 'x' }))
  assert.notEqual(id, calendarEntryLogId('u1', { key: 'k2' }))
  assert.notEqual(id, calendarEntryLogId('u2', { key: 'k1' }))
  assert.equal(calendarEntryLogId('u1', {}), null)
})

// ── v11 ─────────────────────────────────────────────────────────────────────
// A row made in another time zone: its written date and time differ from this device's for the same moment.
const abroad = (date: string, time: string, at: Date) => {
  const e = entry(date, time, D(1))
  e.metadata!.at = iso(at)
  return e
}
const rename = (entryId: string, from: { date: string; time: string | null }, writtenAt: Date, extra: Record<string, any> = {}): CalendarLogLike => ({
  id: `x${++seq}`,
  event: 'calendar_edit',
  createdAt: iso(D(9)),
  metadata: { entryId, reason: 'edit', ...from, from, text: 'Renamed', at: iso(writtenAt), ...extra },
})
ok('time zone change: the row shows the moment the alert fires, date included', () => {
  const a = abroad('2026-12-23', '20:00', D(14))
  const b = abroad('2026-12-24', '02:00', D(20))
  const [x, y] = buildEntries([b, a], NOW)
  assert.deepEqual([x.date, x.time, x.at], ['2026-12-23', '14:00', +D(14)])
  assert.deepEqual([y.date, y.time, y.at], ['2026-12-23', '20:00', +D(20)])
  assert.deepEqual(due([a], D(14)), [`${a.id}:t0`])
})
ok('time zone change: a rename never moves the entry or re-alerts', () => {
  const a = abroad('2026-12-23', '20:00', D(14))
  // Written by v10 abroad: same date and time as shown, but resolved in the wrong zone.
  const x = rename(a.id, { date: '2026-12-23', time: '20:00' }, D(20))
  const [e] = buildEntries([a, x], NOW)
  assert.deepEqual([e.text, e.time, e.at, e.rev], ['Renamed', '14:00', +D(14), ''])
  // A real move still moves, and a lead change still applies.
  const [m] = buildEntries([a, { ...x, metadata: { ...x.metadata, time: '21:00', at: iso(D(15)) } }], NOW)
  assert.deepEqual([m.time, m.at, m.rev], ['15:00', +D(15), x.id])
  const [l] = buildEntries([a, rename(a.id, { date: '2026-12-23', time: '20:00' }, D(20), { lead: 60 })], NOW)
  assert.deepEqual([l.lead, l.at], [60, +D(14)])
})
ok('a day of a series renamed abroad stays on its wall-clock time', () => {
  const s = daily()
  const x = rename(`${s.id}#2026-12-24`, { date: '2026-12-24', time: '09:00' }, L(2026, 12, 24, 15))
  const e = byDay([s, x]).get('2026-12-24')!
  assert.deepEqual([e.text, e.time, e.at], ['Renamed', '09:00', +L(2026, 12, 24, 9)])
})
ok('rename from a stale tab does not undo a move; all-day to timed still works', () => {
  const e = entry('2026-12-23', '14:00', D(1))
  const moved = edit(e.id, '2026-12-23', '16:00', D(8))
  const [r] = buildEntries([e, moved, rename(e.id, { date: '2026-12-23', time: '14:00' }, D(14))], NOW)
  assert.deepEqual([r.text, r.time, r.rev], ['Renamed', '16:00', moved.id])
  const day = entry('2026-12-23', null, D(1))
  const [t] = buildEntries([day, edit(day.id, '2026-12-23', '11:00', D(8))], NOW)
  assert.deepEqual([t.time, t.at], ['11:00', +D(11)])
  const [back] = buildEntries([e, edit(e.id, '2026-12-25', null, D(8))], NOW)
  assert.deepEqual([back.date, back.time, back.at], ['2026-12-25', null, null])
})
ok('this week: Monday to Sunday, cut at midnight, discarded left out', () => {
  const run = (a: Date, b: Date | null, discarded = false) => ({ id: 'r', entryId: 'e', text: 'X', type: 'task' as const, startedAt: +a, endedAt: b && +b, discarded })
  // 21 Dec 2026 is a Monday.
  const runs = [
    run(L(2026, 12, 20, 23), L(2026, 12, 21, 1)), // Sunday into Monday: 1 h counts
    run(L(2026, 12, 22, 9), L(2026, 12, 22, 11)),
    run(L(2026, 12, 22, 12), L(2026, 12, 22, 15), true),
    run(L(2026, 12, 23, 10), null), // running
  ]
  assert.equal(trackedThisWeek(runs, L(2026, 12, 23, 10, 30)), 3.5 * 3600_000)
  assert.equal(trackedThisWeek(runs.slice(0, 3), L(2026, 12, 27, 23, 59)), 3 * 3600_000)
  assert.equal(trackedThisWeek(runs.slice(0, 3), L(2026, 12, 28)), 0)
})
ok('logged seconds ago by another device: due here too; after two minutes it is not', () => {
  const e = entry('2026-12-12', '16:00', L(2026, 12, 11))
  const due = (at: Date, stage: string, loggedAt: Date) =>
    getDueAlerts(buildEntries([e], at), at, firedFromLogs([alertRow(e.id, stage, loggedAt)], +at)).map((d) => d.stage)
  assert.deepEqual(due(new Date(+L(2026, 12, 12, 16) + 5000), 't0', L(2026, 12, 12, 16)), ['t0'])
  assert.deepEqual(due(L(2026, 12, 12, 16, 2), 't0', L(2026, 12, 12, 16)), [])
  assert.deepEqual(due(L(2026, 12, 12, 15, 46), 't15', L(2026, 12, 12, 15, 45)), ['t15'])
  // An early alert never hides the FLASH, and a late FLASH is never reported as missed.
  assert.deepEqual(due(L(2026, 12, 12, 16), 't15', L(2026, 12, 12, 15, 59)), ['t0'])
  assert.deepEqual(due(L(2026, 12, 12, 17), 't0', L(2026, 12, 12, 16, 59)), [])
})

ok('alerts that hide by themselves: counted from when they are seen, gone once their moment is over', () => {
  const e = buildEntries([entry('2026-12-12', '16:00', L(2026, 12, 11))], L(2026, 12, 12))[0]
  const fired = +L(2026, 12, 12, 15, 45)
  const at = (min: number, sec = 0) => +L(2026, 12, 12, 15, min) + sec * 1000
  assert.equal(alertExpired(e, 't15', fired, fired - 1000, at(46, 59)), false)
  assert.equal(alertExpired(e, 't15', fired, fired - 1000, at(47)), true)
  assert.equal(alertExpired(e, 't15', fired, null, at(59)), false) // hidden tab
  assert.equal(alertExpired(e, 't15', fired, at(55), at(56)), false) // opened a minute ago
  assert.equal(alertExpired(e, 't15', fired, null, +L(2026, 12, 12, 16)), true) // the FLASH takes over
})

ok('v15: an entry for a time already past raises no FLASH; minutes of clock difference never silence one', () => {
  const now = L(2026, 12, 12, 16, 40)
  const stages = (logs: CalendarLogLike[], at = now) =>
    getDueAlerts(buildEntries(logs, at), at, new Set()).map((d) => d.stage)
  assert.deepEqual(stages([entry('2026-12-12', '16:00', now)]), []) // written down afterwards
  assert.deepEqual(stages([entry('2026-12-12', '16:40', now)]), ['t0'])
  // The server clock may run a few minutes ahead of the device the entry was made on.
  assert.deepEqual(stages([entry('2026-12-12', '16:37', now)]), ['t0'])
  assert.deepEqual(stages([entry('2026-12-12', '16:00', L(2026, 12, 12, 15, 50))]), ['t0']) // a late page load
  // A day of a series whose time had passed when it was made; the next day alerts.
  const daily = entry('2026-12-12', '16:00', now, { repeat: 'daily' })
  assert.deepEqual(stages([daily]), [])
  assert.deepEqual(stages([daily], L(2026, 12, 13, 16)), ['t0'])
})
ok('v15: a clock started after a Restore keeps running on a device whose own clock is behind', () => {
  const track = (id: string, at: Date, createdAt: Date): CalendarLogLike => ({
    id, event: 'calendar_track', text: null, createdAt: iso(createdAt),
    metadata: { action: 'start', entryId: 'A', at: iso(at), text: 'A', entryType: 'task' },
  })
  const close = (status: string, at: Date): CalendarLogLike => ({
    id: `s${++seq}`, event: 'calendar_status', text: null, createdAt: iso(at), metadata: { entryId: 'A', status },
  })
  const done = close('done', L(2026, 12, 22, 9, 10))
  const start = track('behind', L(2026, 12, 22, 9, 7), L(2026, 12, 22, 9, 12)) // device 5 min behind
  assert.equal(getActiveRun(buildRuns([done, close('open', L(2026, 12, 22, 9, 11)), start]))?.id, 'behind')
  // Ahead: Done on another device still ends it.
  const ahead = track('ahead', L(2026, 12, 22, 9, 14), L(2026, 12, 22, 9, 9))
  assert.equal(getActiveRun(buildRuns([ahead, done])), null)
})

console.log(`\n${n}/${n} PASS`)
