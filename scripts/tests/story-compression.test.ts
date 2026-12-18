/**
 * LOT SYSTEMS CORPORATION — Story Compression Engine self-test
 * Run: npx tsx scripts/tests/story-compression.test.ts
 */
import assert from 'node:assert/strict'
import {
  parseStoryHorizon, stripStoryCommand, buildCompressionPacket,
  renderStoryHeader, renderOfflineStory, buildStoryPrompt, resolveHorizon,
  type StoryRecord,
} from '../../src/shared/utils/storyCompression'

const NOW = Date.parse('2026-12-18T21:00:00Z')
const H = 3600_000
const ctx = { city: 'Los Angeles', temperature: 290.15, humidity: 55, timeZone: 'America/Los_Angeles' }
const rec = (event: string, hoursAgo: number, text = '', metadata: any = {}): StoryRecord =>
  ({ event, text, createdAt: new Date(NOW - hoursAgo * H).toISOString(), context: ctx, metadata })

// 1. Horizon parsing
assert.equal(parseStoryHorizon('/story week'), 'week')
assert.equal(parseStoryHorizon('note /story Y'), 'year')
assert.equal(parseStoryHorizon('/story'), null)
assert.equal(parseStoryHorizon('/story banana'), null)
assert.equal(stripStoryCommand('slept well /story month 📖'), 'slept well')

// 2. Adaptive horizon widens when the day is thin
const sparse = [rec('note', 2, 'coffee and code'), rec('note', 50, 'long walk by the ocean'), rec('note', 70, 'ocean again, quiet')]
assert.deepEqual(resolveHorizon(sparse, null, NOW), { horizon: 'week', widened: true })
assert.deepEqual(resolveHorizon(sparse, 'day', NOW), { horizon: 'day', widened: false })

// 3. Packet contents
const recs: StoryRecord[] = [
  ...sparse,
  rec('note', 30, 'ocean '.repeat(80)),
  rec('note', 5, '/story'), // command-only — must be ignored
  rec('emotional_checkin', 40, '', { emotionalState: 'anxious', note: 'deadline' }),
  rec('emotional_checkin', 20, '', { emotionalState: 'calm' }),
  rec('emotional_checkin', 10, '', { emotionalState: 'grateful', note: 'friends' }),
  rec('emotional_checkin', 3, '', { emotionalState: 'excited' }),
  rec('memory_answer', 6, '', { question: 'Tea or coffee?', option: 'Tea' }),
  rec('note', 24 * 400, 'ancient entry outside the year'),
]
const p = buildCompressionPacket(recs, 'week', NOW)
assert.equal(p.counts.entries, 4)
assert.equal(p.counts.checkins, 4)
assert.equal(p.counts.selfCare, 1)
assert.equal(p.moods.trend, 'rising')
assert.ok(p.peaks.some(k => k.kind === 'high' && k.source === 'mood'))
assert.ok(p.peaks.some(k => k.kind === 'low' && k.label === 'ANXIOUS'))
assert.ok(p.peaks.some(k => k.source === 'entry'))
assert.deepEqual(p.context.cities, ['Los Angeles'])
assert.deepEqual(p.context.tempRangeC, [17, 17])
assert.ok(p.themes.includes('ocean'))
assert.ok(p.arcade.xp > 0 && p.arcade.rank)

// 4. Determinism
assert.deepEqual(buildCompressionPacket(recs, 'week', NOW), p)

// 5. Renderers
const header = renderStoryHeader(p)
assert.match(header, /^STORY · WEEK · 4 ENTRIES/)
assert.match(buildStoryPrompt(p), /HORIZON: WEEK/)
assert.match(renderOfflineStory(p), /Los Angeles/)
assert.match(renderOfflineStory(buildCompressionPacket([], 'day', NOW)), /no records yet/)

console.log('SCE TESTS PASS')
console.log(header)
console.log(renderOfflineStory(p))
