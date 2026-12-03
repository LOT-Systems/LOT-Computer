// SCE-1 regression checks — run: npx tsx scripts/test-story-compression.ts
import assert from 'node:assert/strict'
import * as S from '../src/shared/utils/story-compression.ts'
const now = new Date('2026-12-03T20:00:00Z')
const d = (daysAgo: number, h = 9) => new Date(now.getTime() - daysAgo * 86400000 - (20 - h) * 3600000)
// parse
assert.deepEqual(S.parseStoryCommand('/story'), { period: 'week', explicit: false })
assert.deepEqual(S.parseStoryCommand('hello /story month'), { period: 'month', explicit: true })
assert.deepEqual(S.parseStoryCommand('/story y'), { period: 'year', explicit: true })
assert.deepEqual(S.parseStoryCommand('/story 30d'), { period: 'month', explicit: true })
assert.equal(S.parseStoryCommand('/storyteller'), null)
assert.equal(S.parseStoryCommand('no command'), null)
assert.equal(S.stripStoryCommand('rain today /story week 📖'), 'rain today')
assert.equal(S.stripStoryCommand('/story weekend plans'), 'weekend plans')
// arcade
assert.equal(S.levelForXp(0), 0); assert.equal(S.levelForXp(50), 1); assert.equal(S.levelForXp(199), 1); assert.equal(S.levelForXp(200), 2)
const ctx = { city: 'Los Angeles', temperature: 293.15, humidity: 40, weatherDescription: 'clear sky', astroMoonPhase: 'Waxing', astroWesternZodiac: 'Sagittarius' }
const logs: S.StoryLogInput[] = [
  { event: 'note', text: 'Ocean walk, grateful and calm. Ocean again.', createdAt: d(0), context: ctx },
  { event: 'emotional_checkin', createdAt: d(0), metadata: { emotionalState: 'grateful' } },
  { event: 'note', text: 'exhausted, deadline stress', createdAt: d(5), context: ctx },
  { event: 'emotional_checkin', createdAt: d(5), metadata: { emotionalState: 'exhausted' } },
  { event: 'note', text: 'deadline', createdAt: d(3, 10), context: ctx },
  { event: 'note', text: 'deadline again', createdAt: d(3, 11), context: ctx },
  { event: 'note', text: 'deadline ocean', createdAt: d(3, 12), context: ctx },
  { event: 'note', text: 'one more', createdAt: d(3, 13), context: ctx },
  { event: 'note', text: 'single', createdAt: d(1), context: ctx },
  { event: 'note', text: '', createdAt: d(1) },
  { event: 'generated_story', text: 'machine', createdAt: d(1) },
  { event: 'note', text: 'old entry', createdAt: d(60) },
]
const w = S.compressLogs(logs, 'week', now)
console.log(S.renderDigestBlock(w)); console.log(w.followUps); console.log(S.renderFallbackStory(w))
assert.equal(w.journalEntries, 7)
assert.equal(w.dominantMood !== null, true)
assert.equal(w.moodTrend, 'rising')
assert.equal(w.highPeak?.mood, 'grateful'); assert.equal(w.lowPeak?.mood, 'exhausted')
assert.equal(w.spikes.length, 1); assert.equal(w.spikes[0].entries, 4)
assert.equal(w.context.city, 'Los Angeles'); assert.equal(w.context.avgTempC, 20)
assert.ok(w.topTerms.includes('deadline'))
assert.equal(w.arcade.streakDays, 2)
const day = S.compressLogs(logs, 'day', now)
assert.equal(day.journalEntries, 1); assert.equal(day.spikes.length, 0)
const empty = S.compressLogs([], 'year', now)
assert.match(S.renderFallbackStory(empty), /quiet/)
assert.equal(empty.arcade.level, 0)
console.log('ALL SCE-1 CHECKS PASS')
