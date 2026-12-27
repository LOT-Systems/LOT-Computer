/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// Run: npx tsx scripts/tests/test-usership-year.ts
import assert from 'node:assert/strict'
import {
  addMonths,
  buildUsershipYear,
  getDepth,
  type YearLog,
} from '../../src/shared/utils/usershipYear'

const START = new Date('2026-01-31T10:00:00Z')
const log = (event: string, createdAt: string, extra: Partial<YearLog> = {}): YearLog => ({
  event, createdAt, text: null, metadata: {}, ...extra,
})
const build = (now: string, logs: YearLog[] = [], timeZone?: string) =>
  buildUsershipYear({ startedAt: START, now: new Date(now), logs, timeZone })

const tests: Record<string, () => void> = {
  'month ends are clamped and do not drift'() {
    assert.equal(addMonths(START, 1).toISOString(), '2026-02-28T10:00:00.000Z')
    assert.equal(addMonths(START, 2).toISOString(), '2026-03-31T10:00:00.000Z')
    assert.equal(addMonths(START, 12).toISOString(), '2027-01-31T10:00:00.000Z')
  },
  'day one: month 1 open, no chapter yet'() {
    const year = build('2026-01-31T10:00:01Z')
    assert.equal(year.unlocked, 1)
    assert.deepEqual(year.months.map((x) => x.state), ['open', ...Array(11).fill('ahead')])
    assert.ok(year.months.every((x) => x.chapter === null))
  },
  'a month opens exactly on its boundary'() {
    assert.equal(build('2026-02-28T09:59:59Z').unlocked, 1)
    assert.equal(build('2026-02-28T10:00:00Z').unlocked, 2)
  },
  'the last month stays open until the year ends'() {
    const before = build('2027-01-31T09:59:59Z')
    assert.equal(before.unlocked, 12)
    assert.equal(before.isComplete, false)
    assert.equal(before.yearStory, null)
    const after = build('2027-01-31T10:00:00Z')
    assert.equal(after.unlocked, 12)
    assert.equal(after.isComplete, true)
    assert.ok(after.yearStory)
    assert.equal(build('2030-01-01T00:00:00Z').unlocked, 12)
  },
  'a quiet month unlocks and is not blamed'() {
    const [month] = build('2026-03-01T00:00:00Z').months
    assert.equal(month.state, 'complete')
    assert.equal(month.mark, '░')
    assert.match(month.chapter!, /quiet month/)
  },
  'blank notes are not pages; unknown events and logs outside the year are ignored'() {
    const [month] = build('2026-03-01T00:00:00Z', [
      log('note', '2026-01-30T10:00:00Z', { text: 'before the year' }),
      log('note', '2026-02-01T10:00:00Z', { text: '  ' }),
      log('note', '2026-02-01T10:00:00Z', { text: 'two words' }),
      log('quantum_intent_signal', '2026-02-02T10:00:00Z'),
    ]).months
    assert.deepEqual(month.counts, {
      journal: 1, memory: 0, checkin: 0, care: 0, plan: 0, activeDays: 1, words: 2,
    })
  },
  'journal text is never quoted'() {
    const year = build('2027-02-01T00:00:00Z', [
      log('note', '2026-02-01T10:00:00Z', { text: 'SECRET grief' }),
    ])
    assert.ok(!JSON.stringify(year).includes('SECRET'))
  },
  'sensitive answers are never quoted, ordinary ones are'() {
    const answer = (at: string, question: string, value: string) =>
      log('answer', at, { metadata: { question, answer: value } })
    const chapter = build('2026-03-01T00:00:00Z', [
      answer('2026-02-01T10:00:00Z', 'How do you take your tea?', 'Loose leaf'),
      answer('2026-02-02T10:00:00Z', 'How do you feel about your body?', 'HIDDEN'),
      answer('2026-02-03T10:00:00Z', 'Any allergies?', 'HIDDEN'),
    ]).months[0].chapter!
    assert.match(chapter, /Loose leaf/)
    assert.ok(!chapter.includes('HIDDEN'))
  },
  'days and part of day use the member time zone'() {
    const logs = [
      log('emotional_checkin', '2026-02-02T06:30:00Z', { metadata: { emotionalState: 'calm' } }),
      log('emotional_checkin', '2026-02-02T15:00:00Z', { metadata: { emotionalState: 'calm' } }),
      log('emotional_checkin', '2026-02-03T15:00:00Z', { metadata: { emotionalState: 'tired' } }),
    ]
    const [la] = build('2026-03-01T00:00:00Z', logs, 'America/Los_Angeles').months
    assert.equal(la.counts!.activeDays, 3) // 06:30Z is still 1 February in LA
    assert.match(la.chapter!, /mostly in the morning/)
    assert.match(la.chapter!, /Calm was the feeling/)
    assert.equal(build('2026-03-01T00:00:00Z', logs, 'Not/AZone').months[0].counts!.activeDays, 2)
  },
  'growth is mentioned, decline is not'() {
    const page = (at: string) => log('note', at, { text: 'page' })
    const { months } = build('2026-05-15T00:00:00Z', [
      page('2026-02-01T10:00:00Z'),
      page('2026-03-01T10:00:00Z'), page('2026-03-02T10:00:00Z'),
      page('2026-04-01T10:00:00Z'),
    ])
    assert.match(months[1].chapter!, /1 more page than the month before/)
    assert.ok(!/fewer|less|month before/.test(months[2].chapter!))
  },
  'depth thresholds'() {
    const depth = (activeDays: number, journal: number) =>
      getDepth({ journal, memory: 0, checkin: 0, care: 0, plan: 0, activeDays, words: 0 })
    assert.deepEqual([depth(0, 0), depth(1, 0), depth(8, 2), depth(15, 10), depth(9, 500)], [0, 1, 2, 3, 2])
  },
}

let failed = 0
for (const [name, run] of Object.entries(tests)) {
  try {
    run()
    console.log(`PASS  ${name}`)
  } catch (error: any) {
    failed++
    console.error(`FAIL  ${name}\n${error.message}`)
  }
}
console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`)
process.exit(failed ? 1 : 0)
