/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Usership Year: month clock, layout gate, compression.
 * Runs against the built server: yarn server:build && yarn test:usership-year
 */
import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as Y from '../../dist/server/shared/constants/usership-year.js'
import { buildUsershipYear, cleanStory, composeLocalStory } from '../../dist/server/server/utils/usership-year.js'
import { MACHIAVELLI_YEAR } from '../../dist/server/server/utils/demo-usership-year.js'

const d = (s) => new Date(s)
const log = (event, at, extra = {}) => ({ event, text: 'x', metadata: {}, createdAt: d(at), ...extra })

test('month 1 is open on the first day; month 12 is the ceiling', () => {
  const start = d('2026-01-15T10:00:00Z')
  assert.equal(Y.currentUsershipMonth(start, start, 'UTC'), 1)
  assert.equal(Y.currentUsershipMonth(start, d('2026-02-14T23:59:00Z'), 'UTC'), 1)
  assert.equal(Y.currentUsershipMonth(start, d('2026-02-15T00:00:00Z'), 'UTC'), 2)
  assert.equal(Y.currentUsershipMonth(start, d('2030-01-01T00:00:00Z'), 'UTC'), 12)
})

test('a start on the 31st turns on the last day of short months', () => {
  const start = d('2026-01-31T12:00:00Z')
  assert.equal(Y.monthsElapsed(start, d('2026-02-27T12:00:00Z'), 'UTC'), 0)
  assert.equal(Y.monthsElapsed(start, d('2026-02-28T12:00:00Z'), 'UTC'), 1)
  assert.equal(Y.monthsElapsed(start, d('2026-03-30T12:00:00Z'), 'UTC'), 1)
  assert.equal(Y.monthsElapsed(start, d('2026-03-31T12:00:00Z'), 'UTC'), 2)
  assert.equal(Y.monthLength(start, 0, 'UTC'), 28)
  assert.equal(Y.daysUntilNextMonth(start, d('2026-02-27T12:00:00Z'), 'UTC'), 1)
})

test('months turn at local midnight; unknown zones do not throw', () => {
  const start = d('2026-01-10T12:00:00Z')
  const at = d('2026-02-10T03:00:00Z') // still Feb 9 in Los Angeles
  assert.equal(Y.monthsElapsed(start, at, 'America/Los_Angeles'), 0)
  assert.equal(Y.monthsElapsed(start, at, 'Asia/Tokyo'), 1)
  assert.doesNotThrow(() => Y.monthsElapsed(start, at, 'Not/AZone'))
})

test('the layout gate never removes anything from existing subscribers', () => {
  const now = d('2026-03-20T00:00:00Z')
  const metadata = { usershipStartedAt: '2026-03-01T12:00:00Z' }
  assert.equal(Y.getLayoutMonth({ tags: ['usership'], metadata: {} }, now), 12)
  assert.equal(Y.getLayoutMonth({ tags: ['usership'] }, now), 12)
  assert.equal(Y.getLayoutMonth({ tags: ['usership'], metadata }, now), 1)
  assert.equal(Y.getLayoutMonth({ tags: ['usership', 'RND'], metadata }, now), 12)
  assert.equal(Y.getLayoutMonth({ tags: ['usership'], isAdmin: true, metadata }, now), 12)
  assert.equal(Y.getLayoutMonth({ tags: ['usership'], metadata: { usershipStartedAt: 'bad' } }, now), 12)
})

test('logs land in their own month; blank notes and outside logs do not count', () => {
  const start = d('2026-01-15T10:00:00Z')
  const { year, pending } = buildUsershipYear({
    start, now: d('2026-03-01T10:00:00Z'), timeZone: 'UTC',
    logs: [
      log('note', '2026-01-10T10:00:00Z'),
      log('note', '2026-01-15T00:30:00Z'),
      log('note', '2026-01-16T10:00:00Z', { text: '  ' }),
      log('emotional_checkin', '2026-01-17T08:00:00Z', { metadata: { checkInType: 'morning' } }),
      log('self_care_complete', '2026-02-15T10:00:00Z'),
      log('usership_month_opened', '2026-02-15T10:00:00Z', { metadata: { month: 2 } }),
      log('user_login', '2026-02-16T10:00:00Z'),
    ],
  })
  assert.equal(year.currentMonth, 2)
  assert.equal(year.openedMonth, 2)
  assert.equal(year.chapters.length, 2)
  assert.deepEqual(year.chapters[0].counts,
    { journal: 1, checkIns: 1, mornings: 1, care: 0, memories: 0, activeDays: 2 })
  assert.equal(year.chapters[1].counts.care, 1)
  assert.ok(year.chapters[0].story)
  assert.equal(year.chapters[1].story, null, 'the open month has no story yet')
  assert.equal(pending, null, 'too few entries for AI')
})

test('AI is asked once for the latest completed month, then the stored story is used', () => {
  const start = d('2026-01-15T10:00:00Z')
  const logs = Array.from({ length: 6 }, (_, i) => log('note', `2026-01-${16 + i}T10:00:00Z`))
  const input = { start, now: d('2026-02-20T10:00:00Z'), timeZone: 'UTC', logs }
  assert.equal(buildUsershipYear(input).pending.month, 1)
  const kept = buildUsershipYear({ ...input, stored: { start: start.toISOString(), months: { 1: 'kept' } } })
  assert.equal(kept.pending, null)
  assert.equal(kept.year.chapters[0].story, 'kept')
  const moved = buildUsershipYear({ ...input, stored: { start: 'other', months: { 1: 'stale' } } })
  assert.notEqual(moved.year.chapters[0].story, 'stale')
})

test('after the year: twelve stories, nothing more to wait for', () => {
  const { year } = buildUsershipYear({ start: d('2024-01-01T00:00:00Z'), now: d('2026-05-01T00:00:00Z'), timeZone: 'UTC', logs: [] })
  assert.equal(year.yearComplete, true)
  assert.equal(year.daysToNext, null)
  assert.equal(year.chapters.filter((c) => c.story).length, 12)
})

test('local story grammar and bounds on AI text', () => {
  const counts = { journal: 1, checkIns: 2, mornings: 1, care: 0, memories: 0, activeDays: 2 }
  const text = composeLocalStory(1, [log('note', '2026-01-01T00:00:00Z')], counts, 31)
  assert.match(text, /wrote 1 journal entry and checked in 2 times\./)
  assert.equal(cleanStory(''), null)
  assert.equal(cleanStory('Too short.'), null)
  assert.equal(cleanStory('word '.repeat(80)).split(' ').length, 80)
})

test('spec and demo cover twelve months', () => {
  assert.deepEqual(Y.USERSHIP_MONTHS.map((m) => m.month), Array.from({ length: 12 }, (_, i) => i + 1))
  assert.equal(new Set(Y.USERSHIP_MONTHS.map((m) => m.badge)).size, 12)
  assert.equal(MACHIAVELLI_YEAR.chapters.length, 12)
  for (const c of MACHIAVELLI_YEAR.chapters) assert.ok(cleanStory(c.story), `month ${c.month}`)
})
