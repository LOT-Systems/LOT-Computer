/**
 * LOT SYSTEMS CORPORATION — Calendar core unit checks (pure logic, no DB).
 * Run: npx tsx scripts/tests/test-calendar-core.ts   (try TZ=America/Los_Angeles / Asia/Tokyo)
 */
import assert from 'node:assert/strict'
import {
  CalendarLogLike,
  alertKey,
  alertLogText,
  buildEntries,
  buildRuns,
  firedFromLogs,
  formatDTG,
  formatElapsed,
  getActiveRun,
  trackedMs,
  trackedToday,
  formatOverdue,
  getDueAlerts,
  getMonthGrid,
  getOverdue,
  getUpcoming,
  parseLocal,
} from '../../src/client/utils/calendar'
import { calendarAlertLogId, calendarStopLogId } from '../../src/server/utils/calendar-alert-id'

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
  getDueAlerts(buildEntries(logs), now, firedFromLogs(logs)).map((d) => `${d.entry.id}:${d.stage}`)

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

console.log(`\n${n}/${n} PASS`)
