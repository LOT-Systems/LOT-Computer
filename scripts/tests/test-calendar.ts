import assert from 'assert'
import {
  type CalendarEntry,
  activeAlerts,
  compareEntries,
  dueAt,
  formatDuration,
  formatMissionClock,
  isPassed,
  isValidDate,
  isValidTime,
  toCalendarEntry,
} from '../../src/shared/utils/calendar.ts'

// Run: npm run test:calendar

const MIN = 60 * 1000
const HOUR = 60 * MIN

const entry = (over: Partial<CalendarEntry> = {}): CalendarEntry => ({
  id: 'a',
  date: '2026-12-26',
  time: '14:30',
  text: 'Call Alex',
  entryType: 'call',
  createdAt: '2026-12-01T00:00:00.000Z',
  alertedAt: null,
  ackedAt: null,
  startedAt: null,
  trackedSec: 0,
  ...over,
})
const stages = (e: CalendarEntry, now: number) =>
  activeAlerts([e], now).map((a) => a.stage)

const tests: Record<string, () => void> = {
  'validates dates and times'() {
    assert(isValidDate('2028-02-29'))
    for (const bad of ['2026-02-29', '2026-13-01', '2026-1-1', '', null, 5]) {
      assert(!isValidDate(bad), String(bad))
    }
    assert(isValidTime('00:00') && isValidTime('23:59'))
    for (const bad of ['24:00', '9:00', '12:60', '', null]) assert(!isValidTime(bad))
  },
  'due time is local wall clock'() {
    const d = new Date(dueAt(entry()))
    assert.deepStrictEqual([d.getDate(), d.getHours(), d.getMinutes()], [26, 14, 30])
    assert.strictEqual(new Date(dueAt(entry({ time: null }))).getHours(), 9)
  },
  'alert window: quiet, standby, execute, late, expired'() {
    const due = dueAt(entry())
    assert.deepStrictEqual(stages(entry(), due - 10 * MIN - 1), [])
    assert.deepStrictEqual(stages(entry(), due - 10 * MIN), ['standby'])
    assert.deepStrictEqual(stages(entry(), due - 1), ['standby'])
    assert.deepStrictEqual(stages(entry(), due), ['execute'])
    assert.deepStrictEqual(stages(entry(), due + 24 * HOUR - 1), ['execute'])
    assert.deepStrictEqual(stages(entry(), due + 24 * HOUR), [])
  },
  'logged alert stays up until acknowledged or started'() {
    const due = dueAt(entry())
    const at = new Date(due).toISOString()
    assert.deepStrictEqual(stages(entry({ alertedAt: at }), due + MIN), ['execute'])
    assert.deepStrictEqual(stages(entry({ ackedAt: at }), due + MIN), [])
    assert.deepStrictEqual(stages(entry({ startedAt: at }), due + MIN), [])
  },
  'recording the past raises nothing'() {
    const due = dueAt(entry())
    const createdAt = new Date(due + MIN).toISOString()
    assert.deepStrictEqual(stages(entry({ createdAt }), due + 2 * MIN), [])
  },
  'no standby for an entry added inside the standby window'() {
    const due = dueAt(entry())
    const e = entry({ createdAt: new Date(due - 5 * MIN).toISOString() })
    assert.deepStrictEqual(stages(e, due - 4 * MIN), [])
    assert.deepStrictEqual(stages(e, due), ['execute'])
  },
  'all-day alerts from 09:00 until midnight'() {
    const e = entry({ time: null })
    const nine = dueAt(e)
    assert.deepStrictEqual(stages(e, nine - 1), [])
    assert.deepStrictEqual(stages(e, nine), ['execute'])
    assert.deepStrictEqual(stages(e, nine + 15 * HOUR), [])
  },
  'sorts by date, then all-day first, then time'() {
    const list = [
      entry({ id: '3', time: '10:00' }),
      entry({ id: '4', date: '2026-12-27', time: null }),
      entry({ id: '1', time: null }),
      entry({ id: '2', time: '09:00' }),
    ]
    assert.strictEqual(list.sort(compareEntries).map((e) => e.id).join(''), '1234')
  },
  'passed entries'() {
    const due = dueAt(entry())
    assert(!isPassed(entry(), '2026-12-26', due - 1))
    assert(isPassed(entry(), '2026-12-26', due + 1))
    assert(!isPassed(entry({ time: null }), '2026-12-26', due + 1))
    assert(isPassed(entry(), '2026-12-27', due))
  },
  'reads records, including those made before times existed'() {
    const log = (metadata: any) => ({ id: 'x', text: '[SCHEDULE]', metadata, createdAt: new Date() })
    const old = toCalendarEntry(log({ date: '2026-12-26', text: 'Old', entryType: 'task' }))
    assert.strictEqual(old?.time, null)
    assert.strictEqual(old?.trackedSec, 0)
    assert.strictEqual(toCalendarEntry(log({ text: 'no date' })), null)
    assert.strictEqual(toCalendarEntry(log(null)), null)
    assert.strictEqual(toCalendarEntry(log({ date: '2026-12-26', text: 'x', cancelledAt: 'y' })), null)
  },
  'clock formats'() {
    assert.strictEqual(formatDuration(3725), '01:02:05')
    assert.strictEqual(formatMissionClock(0), 'T+00:00:00')
    assert.strictEqual(formatMissionClock(-1), 'T-00:00:01')
    assert.strictEqual(formatMissionClock(12 * 1000), 'T+00:00:12')
    assert.strictEqual(formatMissionClock(-(3 * 24 + 4) * HOUR), 'T-3D 04H')
  },
}

let failed = 0
for (const [name, run] of Object.entries(tests)) {
  try {
    run()
    console.log(`PASS  ${name}`)
  } catch (error) {
    failed++
    console.error(`FAIL  ${name}\n`, error)
  }
}
console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`)
process.exit(failed ? 1 : 0)
