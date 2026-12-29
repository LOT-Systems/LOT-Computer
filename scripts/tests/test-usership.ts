/**
 * Usership Year — pure logic checks. No database, no network.
 * Run: yarn test:usership
 */
import assert from 'node:assert/strict'
import {
  addMonths, composeChapter, describeCompression, EMPTY_COUNTS, getCompletedMonths,
  getMonthDepth, getUsershipMonth, USERSHIP_YEAR,
} from '../../src/shared/utils/usership.ts'

const at = (iso: string) => new Date(iso)
const day = (d: Date) => d.toISOString().slice(0, 10)

// Twelve months, in order, one distinct seal each
assert.deepEqual(USERSHIP_YEAR.map((m) => m.month), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
assert.equal(new Set(USERSHIP_YEAR.map((m) => m.seal)).size, 12)
assert.deepEqual(USERSHIP_YEAR.filter((m) => m.span > 1).map((m) => [m.month, m.span]), [[3, 3], [6, 3], [9, 3], [12, 12]])
assert.equal(getUsershipMonth(13).title, 'Signal')
assert.equal(getUsershipMonth(24).title, 'Portrait')

// Month ends clamp and do not drift
const jan31 = at('2026-01-31T10:00:00Z')
assert.equal(day(addMonths(jan31, 1)), '2026-02-28')
assert.equal(day(addMonths(jan31, 2)), '2026-03-31')
assert.equal(day(addMonths(at('2027-12-15T00:00:00Z'), 2)), '2028-02-15')

// Month boundaries
assert.equal(getCompletedMonths(jan31, at('2026-01-30T00:00:00Z')), 0)
assert.equal(getCompletedMonths(jan31, jan31), 0)
assert.equal(getCompletedMonths(jan31, at('2026-02-28T09:59:59Z')), 0)
assert.equal(getCompletedMonths(jan31, at('2026-02-28T10:00:00Z')), 1)
assert.equal(getCompletedMonths(jan31, at('2027-01-31T10:00:00Z')), 12)
for (let n = 0; n <= 36; n++) {
  const opens = addMonths(jan31, n)
  assert.equal(getCompletedMonths(jan31, opens), n)
  if (n) assert.equal(getCompletedMonths(jan31, new Date(opens.getTime() - 1)), n - 1)
}

// A chapter without AI states only what is in the record
assert.match(composeChapter(4, EMPTY_COUNTS), /no entries\. Nothing is owed/)
const some = { ...EMPTY_COUNTS, journal: 1, journalWords: 40, answers: 2, activeDays: 1 }
assert.match(composeChapter(2, some), /1 day: 1 journal entry, 2 answers\. .*40 words/)
assert.equal(getMonthDepth(some), 'quiet')
assert.equal(getMonthDepth({ ...some, answers: 12 }), 'written')
assert.equal(describeCompression(214, 3, 'one two  three'), '214 entries over 3 months → 3 words')

console.log('Usership year: all checks passed')
