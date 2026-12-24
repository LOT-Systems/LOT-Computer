/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

// Usership Year engine checks. Run: npx tsx scripts/tests/test-usership-year.ts
import assert from 'node:assert/strict'
import { buildUsershipYear, getUsershipStart, type YearLog } from '../../src/server/utils/usership-year'
import { getDemoUsershipYear } from '../../src/server/utils/usership-year-demo'

const START = new Date('2026-01-10T15:00:00Z')
const TZ = 'Europe/Rome'
const log = (at: string, event: string, text: string | null = null, metadata = {}, context = {}): YearLog =>
  ({ event, text, metadata, context, createdAt: new Date(at) })
const day = (month: string, d: number) => `2026-${month}-${String(d).padStart(2, '0')}T07:00:00Z`
const build = (now: string, logs: YearLog[] = [], options = {}, start = START, tz: string | null = TZ) =>
  buildUsershipYear(start, tz, logs, { now: new Date(now), ...options })

const tests: Record<string, () => void> = {
  'day one: month 1 open, no chapters'() {
    const y = build('2026-01-10T16:00:00Z')
    assert.deepEqual([y.current, y.unlocked, y.day, y.chapters.length, y.daysToNext], [1, 1, 1, 0, 31])
    assert.equal(y.line, '––––––––––––')
    assert.equal(y.compressed, null)
  },
  'months turn at local midnight, not UTC'() {
    assert.equal(build('2026-02-09T22:30:00Z').current, 1) // 23:30 in Rome
    assert.equal(build('2026-02-09T23:30:00Z').current, 2) // 00:30 in Rome
  },
  'a start on the 31st still yields twelve ordered months'() {
    const start = new Date('2026-01-31T12:00:00Z')
    assert.equal(build('2026-02-28T12:00:00Z', [], {}, start).current, 2)
    assert.equal(build('2027-01-31T12:00:00Z', [], {}, start).complete, true)
  },
  'year completes at twelve and stays there'() {
    const y = build('2027-03-01T12:00:00Z')
    assert.deepEqual([y.complete, y.unlocked, y.chapters.length, y.daysToNext], [true, 12, 12, null])
    assert.equal(y.line.length, 12)
  },
  'inactivity never locks a month'() {
    const y = build('2026-04-12T12:00:00Z')
    assert.equal(y.unlocked, 4)
    assert.ok(y.chapters.every((c) => c.depth === 'quiet' && /quiet month/.test(c.story)))
  },
  'blank notes are not counted; boundary day goes to the new month'() {
    const y = build('2026-03-11T12:00:00Z', [
      log(day('01', 12), 'note', '   '), log(day('01', 12), 'note', ''),
      log(day('01', 12), 'note', 'one two'), log(day('02', 10), 'note', 'three'),
    ])
    assert.deepEqual(y.chapters.map((c) => [c.facts.entries, c.facts.words, c.facts.activeDays]), [[1, 2, 1], [1, 1, 1]])
    assert.equal(y.compressed, '2 months: 2 days, 3 words.')
  },
  'both self-care event names count'() {
    const y = build('2026-02-11T12:00:00Z', [log(day('01', 12), 'self_care_complete'), log(day('01', 13), 'self_care_completed')])
    assert.equal(y.chapters[0].facts.careActions, 2)
  },
  'returning word: distinctive, language-agnostic, never from tender notes'() {
    const past = [11, 13, 15, 17, 19, 21].map((d) => log(day('02', d), 'note', 'который обычный день сегодня'))
    const now = [11, 13, 15, 17].map((d) => log(day('03', d), 'note', 'который день сад'.replace('сад', 'садовый')))
    const tender = [12, 14, 16, 18, 20].map((d) => log(day('03', d), 'note', 'divorce papers, I feel alone'))
    const story = build('2026-04-11T12:00:00Z', [...past, ...now, ...tender]).chapters[2].story
    assert.match(story, /“садовый”/)
    assert.doesNotMatch(story, /divorce|papers|который/)
  },
  'a heavy month is not celebrated like a light one'() {
    const y = build('2026-02-11T12:00:00Z', [11, 12, 13].map((d) =>
      log(day('01', d), 'emotional_checkin', null, { emotionalState: 'exhausted', checkInType: 'morning' })))
    assert.match(y.chapters[0].affirmation, /heavy month/)
  },
  'a kept story is frozen'() {
    const y = build('2026-02-11T12:00:00Z', [log(day('01', 12), 'note', 'hi'), log('2026-02-10T12:00:00Z', 'usership_month', 'Kept text.', { month: 1 })])
    assert.deepEqual([y.chapters[0].kept, y.chapters[0].story], [true, 'Kept text.'])
  },
  'full year: every lens can speak and archetype is injected'() {
    const logs: YearLog[] = []
    for (let i = 0; i < 365; i += 2) {
      const at = new Date(START.getTime() + i * 864e5).toISOString()
      logs.push(log(at, 'note', `word${'abcdefghijkl'[Math.floor(i / 31)]} ${'steady '.repeat(35)}`, {}, { weatherDescription: 'Clear sky' }))
      logs.push(log(at, 'self_care_complete'))
    }
    const y = build('2027-01-10T12:00:00Z', logs, { archetypeOf: () => 'The Seeker' })
    y.chapters.forEach((c) => assert.ok(c.story.length > 20 && c.story.length < 400, c.story))
    assert.match(y.chapters[7].story, /The Seeker/)
    assert.match(y.chapters[11].story, /Across the year/)
    if (process.argv.includes('--print')) y.chapters.forEach((c) => console.log(`   ${c.number}. ${c.name} ${c.badge}: ${c.story}`))
  },
  'start date: stamp wins over joinedAt'() {
    const base = { joinedAt: new Date('2025-01-01'), createdAt: new Date('2024-01-01') }
    assert.equal(getUsershipStart({ ...base, metadata: {} }).getUTCFullYear(), 2025)
    assert.equal(getUsershipStart({ ...base, metadata: { usershipStartedAt: '2026-05-05' } }).getUTCFullYear(), 2026)
  },
  'no time zone falls back to UTC'() {
    assert.equal(build('2026-02-10T00:30:00Z', [], {}, START, null).current, 2)
  },
  'demo totals agree with its own chapters'() {
    const y = getDemoUsershipYear()
    const days = y.chapters.reduce((s, c) => s + c.facts.activeDays, 0)
    const words = y.chapters.reduce((s, c) => s + c.facts.words, 0).toLocaleString('en-US')
    assert.ok(y.compressed!.includes(`${days} days, ${words} words`))
    assert.ok(y.chapters[11].story.includes(`${days} days, ${words} words`))
    y.chapters.forEach((c) => assert.ok(c.story.startsWith(`You were here ${c.facts.activeDays} days.`)))
  },
}

let failed = 0
for (const [name, run] of Object.entries(tests)) {
  try { run(); console.log(`PASS ${name}`) } catch (e: any) { failed++; console.log(`FAIL ${name}\n     ${e.message}`) }
}
console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`)
process.exit(failed ? 1 : 0)
