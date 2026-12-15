/**
 * LOT SYSTEMS CORPORATION — Log /story + /arcade unit checks.
 * Run: npx tsx scripts/tests/test-story-compression.ts
 */
import assert from 'node:assert/strict'
import {
  parseStoryScope, compressLogs, renderDigestHeader, renderDigestPrompt,
  deterministicStory, scopeWindowStart,
} from '../../src/shared/utils/storyCompression'
import { computeArcadeRank, computeStreak, xpForLevel, renderArcade } from '../../src/shared/utils/arcade'
import { detectTriggers, detectNewTriggers } from '../../src/client/utils/logTriggers'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log(`  ✓ ${name}`) }
const NOW = new Date('2026-12-15T21:00:00Z')
const ago = (h: number) => new Date(NOW.getTime() - h * 3600e3)

console.log('STORY SCOPE')
t('default scope is week', () => assert.equal(parseStoryScope('/story'), 'week'))
t('parses day/month/year + aliases', () => {
  assert.equal(parseStoryScope('felt good /story day'), 'day')
  assert.equal(parseStoryScope('/story today'), 'day')
  assert.equal(parseStoryScope('/STORY Month'), 'month')
  assert.equal(parseStoryScope('/story y'), 'year')
  assert.equal(parseStoryScope('/story banana'), 'week')
})
t('window start', () => assert.equal(scopeWindowStart('day', NOW).toISOString(), '2026-12-14T21:00:00.000Z'))

console.log('COMPRESSION')
const rows = [
  { event: 'log_entry', text: 'walked by the ocean', createdAt: ago(2), context: { city: 'Los Angeles', temperature: 293.15, humidity: 60 } },
  { event: 'emotional_checkin', createdAt: ago(30), metadata: { emotionalState: 'exhausted', note: 'long day' }, context: { city: 'Los Angeles', temperature: 288.15, humidity: 80 } },
  { event: 'emotional_checkin', createdAt: ago(20), metadata: { emotionalState: 'tired' } },
  { event: 'emotional_checkin', createdAt: ago(10), metadata: { emotionalState: 'calm' } },
  { event: 'emotional_checkin', createdAt: ago(3), metadata: { emotionalState: 'grateful' } },
  { event: 'memory_answer', createdAt: ago(5), metadata: { question: 'Water?', option: '2L' } },
  { event: 'log_entry', text: 'old entry', createdAt: ago(24 * 40) },
  { event: 'generated_story', text: 'x', createdAt: ago(1) },
]
const week = compressLogs(rows, 'week', NOW)
t('filters out-of-scope rows', () => assert.equal(week.totalRecords, 7))
t('counts journal + days', () => { assert.equal(week.journalEntries, 1); assert.equal(week.activeDays, 2) })
t('mood trajectory rising', () => assert.equal(week.moodTrend, 'rising'))
t('peaks high + low', () => {
  assert.deepEqual(week.peaks.map(p => `${p.kind}:${p.mood}`), ['high:grateful', 'low:exhausted'])
})
t('kelvin → celsius range', () => assert.deepEqual(week.tempRangeC, [15, 20]))
t('humidity avg', () => assert.equal(week.humidityAvg, 70))
t('self-care captured', () => assert.deepEqual(week.selfCare, ['Water?: 2L']))
t('generated stories counted not excerpted', () => { assert.equal(week.generatedStories, 1); assert.deepEqual(week.excerpts, ['walked by the ocean']) })
t('day scope narrower', () => assert.equal(compressLogs(rows, 'day', NOW).totalRecords, 6))
t('year scope includes old', () => assert.equal(compressLogs(rows, 'year', NOW).totalRecords, 8))
t('header renders', () => { const h = renderDigestHeader(week); assert.match(h, /SCOPE\s+WEEK/); assert.match(h, /PEAK LOW\s+EXHAUSTED/) })
t('prompt renders', () => assert.match(renderDigestPrompt(week), /HIGH grateful/))
t('fallback story', () => { assert.match(deterministicStory(week), /^This week you left 7 traces/) })
t('empty fallback', () => assert.match(deterministicStory(compressLogs([], 'day', NOW)), /Nothing was recorded today/))

console.log('ARCADE')
t('level curve', () => { assert.equal(xpForLevel(1), 0); assert.equal(xpForLevel(2), 100); assert.equal(xpForLevel(4), 600) })
t('rank compute', () => {
  const r = computeArcadeRank({ records: 50, activeDays: 20, streakDays: 5, badges: 4, stories: 2 })
  assert.equal(r.xp, 50 + 100 + 50 + 100 + 30)
  assert.equal(r.level, 3); assert.equal(r.rank, 'OPERATOR')
})
t('zero input → RECRUIT', () => assert.equal(computeArcadeRank({ records: 0, activeDays: 0, streakDays: 0, badges: 0, stories: 0 }).rank, 'RECRUIT'))
t('streak from yesterday', () => {
  const now = new Date(2026, 11, 15, 12)
  assert.equal(computeStreak([new Date(2026, 11, 14, 9), new Date(2026, 11, 13, 9), new Date(2026, 11, 11, 9)], now), 2)
  assert.equal(computeStreak([new Date(2026, 11, 15, 9), new Date(2026, 11, 14, 9)], now), 2)
  assert.equal(computeStreak([new Date(2026, 11, 12, 9)], now), 0)
})
t('render arcade', () => assert.match(renderArcade(computeArcadeRank({ records: 1, activeDays: 1, streakDays: 1, badges: 0, stories: 0 }), { records: 1, activeDays: 1, streakDays: 1, badges: 0, stories: 0 }), /L1 · RECRUIT/))

console.log('TRIGGERS')
t('/system', () => assert.ok(detectTriggers('/system').includes('system-help')))
t('/story bare', () => assert.ok(detectTriggers('/story').includes('story-mode')))
t('/story week → scope trigger new', () => assert.deepEqual(detectNewTriggers('/story week', '/story'), ['story-scope']))
t('/story weeks is not scope', () => assert.ok(!detectTriggers('/story weeks').includes('story-scope')))
t('/arcade + /xp', () => { assert.ok(detectTriggers('/arcade').includes('arcade-rank')); assert.ok(detectTriggers('hi /xp').includes('arcade-rank')) })
t('/arcadey ignored', () => assert.ok(!detectTriggers('/arcadey').includes('arcade-rank')))

console.log(`\nGREEN · ${n} checks passed`)
