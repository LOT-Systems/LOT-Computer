/**
 * Usership journey — pure logic checks. No database, no network.
 * Run: npm run test:journey
 */
import assert from 'node:assert/strict'
import {
  JOURNEY,
  type JourneyChapter,
  type JourneyStats,
  addMonths,
  composeChapter,
  countMonthsUnlocked,
  describeCompression,
  getDayOfMonth,
  getJourneyBar,
  getJourneyFill,
  getJourneyStats,
  getMonthOneLine,
} from '../../src/shared/utils/journey.ts'

const d = (iso: string) => new Date(iso)
const empty: JourneyStats = {
  entries: 0, answers: 0, checkIns: 0, selfCare: 0,
  activeDays: 0, words: 0, firstMood: null, lastMood: null,
}

// Time opens chapters
const start = d('2026-01-31T10:00:00Z')
assert.equal(addMonths(start, 1).toISOString(), '2026-02-28T10:00:00.000Z')
assert.equal(addMonths(start, 2).toISOString(), '2026-03-31T10:00:00.000Z', 'clamping must not drift')
assert.equal(countMonthsUnlocked(start, start), 0)
assert.equal(countMonthsUnlocked(start, d('2026-02-28T09:59:59Z')), 0)
assert.equal(countMonthsUnlocked(start, d('2026-02-28T10:00:00Z')), 1)
assert.equal(countMonthsUnlocked(start, d('2027-01-31T10:00:00Z')), 12)
assert.equal(countMonthsUnlocked(start, d('2031-01-01T00:00:00Z')), 12, 'capped at one year')
assert.equal(countMonthsUnlocked(start, d('2025-01-01T00:00:00Z')), 0, 'future start')
assert.deepEqual(getDayOfMonth(start, 1, start), { day: 1, days: 28 })
assert.deepEqual(getDayOfMonth(start, 1, d('2026-02-28T09:59:59Z')), { day: 28, days: 28 })

// Practice fills them
const stats = getJourneyStats(
  [
    { event: 'emotional_checkin', metadata: { emotionalState: 'calm' }, createdAt: '2026-02-03T08:00:00Z' },
    { event: 'emotional_checkin', metadata: { emotionalState: 'tired' }, createdAt: '2026-02-01T08:00:00Z' },
    { event: 'note', text: '   ', createdAt: '2026-02-09T08:00:00Z' },
    { event: 'note', text: 'one two  three', createdAt: '2026-02-01T23:30:00Z' },
    { event: 'answer', metadata: { answer: 'Green tea' }, createdAt: '2026-02-02T01:00:00Z' },
    { event: 'self_care_complete', createdAt: '2026-02-02T02:00:00Z' },
    { event: 'user_login', createdAt: '2026-02-20T02:00:00Z' },
  ],
  'America/New_York'
)
assert.deepEqual(stats, {
  entries: 1, answers: 1, checkIns: 2, selfCare: 1, words: 5,
  activeDays: 2, // 1 Feb (including two rows past midnight UTC) and 3 Feb
  firstMood: 'tired', lastMood: 'calm',
})
assert.equal(getJourneyStats([{ event: 'note', text: 'x', createdAt: start }], 'Not/AZone').activeDays, 1)

assert.equal(getJourneyFill(empty), 'quiet')
assert.equal(getJourneyFill({ ...empty, selfCare: 900, activeDays: 30 }), 'kept', 'volume alone is not full')
assert.equal(getJourneyFill({ ...empty, entries: 1, answers: 1, checkIns: 1, activeDays: 16 }), 'full')

// Copy only claims what is true
assert.match(composeChapter(4, empty), /quiet month/)
assert.match(composeChapter(1, stats), /2 days.*opened tired and closed calm/)
const compression = (words: number, story: string, isCompressed: boolean) =>
  describeCompression({ stats: { ...empty, words }, story, isCompressed })
assert.equal(compression(1200, 'a b c', true), '1,200 words became 3.')
assert.equal(compression(3, 'a b c', true), null, 'nothing was compressed')
assert.equal(compression(1200, 'a b c', false), null, 'no AI, no compression claim')
assert.equal(getJourneyBar(0), '··· ··· ··· ···')
assert.equal(getJourneyBar(5), '▪▪▪ ▪▪· ··· ···')
assert.deepEqual(JOURNEY.map((m) => m.month), Array.from({ length: 12 }, (_, i) => i + 1))

// Month one's opening sentence, under later chapters
const chapter = (month: number, story: string, isCompressed = true): JourneyChapter => ({
  month, title: '', story, fill: 'kept', stats: empty, isCompressed,
})
const first = chapter(1, 'You walked 3.5 km a day. Then it rained.')
assert.equal(getMonthOneLine(first, chapter(6, 'You walk.')), 'You walked 3.5 km a day.')
assert.equal(getMonthOneLine(first, chapter(5, 'You walk.')), null, 'too soon')
assert.equal(getMonthOneLine(chapter(1, 'Here 4 days.', false), chapter(6, 'You walk.')), null, 'only their own words')
assert.equal(getMonthOneLine(chapter(2, 'Not the start.'), chapter(6, 'You walk.')), null)
assert.equal(getMonthOneLine(undefined, chapter(6, 'You walk.')), null)

console.log('Usership journey: all checks passed.')
