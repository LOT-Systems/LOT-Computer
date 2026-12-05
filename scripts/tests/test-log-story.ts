/**
 * LOT SYSTEMS CORPORATION — Log Command System / Story Compression tests
 * Run: npm run test:log-story
 *
 * Pure-function tests — no DB, no network, no AI vendor.
 */
import assert from 'node:assert/strict'
import {
  parseStoryPeriod,
  stripStoryCommand,
  compressLogsForStory,
  computeStreak,
  formatLedgerHeader,
  formatLedgerForPrompt,
  buildFallbackStory,
  type StoryLogInput,
} from '../../src/shared/utils/story-compression.ts'
import { detectTriggers, detectNewTriggers, LOG_COMMANDS, formatSystemHelp } from '../../src/client/utils/logTriggers.ts'

let passed = 0
function test(name: string, fn: () => void) {
  try {
    fn()
    passed++
    console.log(`  ✓ ${name}`)
  } catch (e) {
    console.error(`  ✗ ${name}`)
    throw e
  }
}

const NOW = new Date('2026-12-05T20:00:00Z')
const daysAgo = (n: number, hour = 9) => {
  const d = new Date(NOW.getTime() - n * 86400000)
  d.setUTCHours(hour, 0, 0, 0)
  return d
}
const ctx = { temperature: 283.15, humidity: 70, weatherDescription: 'light rain', city: 'Brooklyn', astroMoonPhase: 'waxing' }

const LOGS: StoryLogInput[] = [
  { event: 'note', text: 'Long walk by the river. Felt clear for the first time in days. /story', createdAt: daysAgo(0), context: ctx },
  { event: 'note', text: 'Could not sleep. Work deadline is heavy.', createdAt: daysAgo(2, 2), context: ctx },
  { event: 'note', text: 'Morning tea.\n\n📖 You wrote about tea… (generated)', createdAt: daysAgo(1), context: ctx },
  { event: 'emotional_checkin', createdAt: daysAgo(2, 3), metadata: { emotionalState: 'anxious' } },
  { event: 'emotional_checkin', createdAt: daysAgo(2, 4), metadata: { emotionalState: 'tired' } },
  { event: 'emotional_checkin', createdAt: daysAgo(0, 10), metadata: { emotionalState: 'calm' } },
  { event: 'emotional_checkin', createdAt: daysAgo(0, 11), metadata: { emotionalState: 'grateful' } },
  { event: 'answer', createdAt: daysAgo(1), metadata: { question: 'Did you drink water?', answer: 'Yes, 2L' } },
  { event: 'note', text: 'Old entry outside the week', createdAt: daysAgo(20), context: ctx },
  { event: 'note', text: '', createdAt: daysAgo(0), context: ctx },
  { event: 'chat_message', text: 'not journal', createdAt: daysAgo(0) },
]

console.log('\nSTORY PERIOD PARSING')
test('default is week', () => assert.equal(parseStoryPeriod('/story'), 'week'))
test('/story day', () => assert.equal(parseStoryPeriod('hello /story day'), 'day'))
test('/story today alias', () => assert.equal(parseStoryPeriod('/story today'), 'day'))
test('/story m alias', () => assert.equal(parseStoryPeriod('/story m'), 'month'))
test('/story year', () => assert.equal(parseStoryPeriod('/STORY YEAR'), 'year'))
test('unknown arg → week', () => assert.equal(parseStoryPeriod('/story banana'), 'week'))
test('strip command + period', () => assert.equal(stripStoryCommand('Rainy day /story month'), 'Rainy day'))

console.log('\nCOMPRESSION')
const week = compressLogsForStory(LOGS, 'week', NOW)
test('journal events are "note" (regression: was log_entry/journal)', () => assert.equal(week.entryCount, 3))
test('out-of-window entry excluded', () => assert.ok(!week.entries.some(e => e.text.includes('Old entry'))))
test('generated 📖 output stripped from journal text', () => assert.ok(week.entries.every(e => !e.text.includes('generated'))))
test('slash commands stripped from journal text', () => assert.ok(week.entries.every(e => !e.text.includes('/story'))))
test('context: kelvin → celsius', () => assert.equal(week.avgTempC, 10))
test('context: city + weather', () => {
  assert.deepEqual(week.cities, ['Brooklyn'])
  assert.equal(week.dominantWeather, 'light rain')
})
test('moods tallied', () => assert.equal(Object.values(week.moods).reduce((a, b) => a + b, 0), 4))
test('self-care answer captured', () => assert.deepEqual(week.selfCare, ['Did you drink water? → Yes, 2L']))
test('low peak detected on day -2', () => {
  const low = week.peaks.find(p => p.kind === 'low')
  assert.ok(low)
  assert.equal(low!.dayKey, daysAgo(2).toISOString().slice(0, 10))
})
test('high peak detected today', () => assert.ok(week.peaks.some(p => p.kind === 'high' && p.dayKey === '2026-12-05')))
test('day window only sees today', () => assert.equal(compressLogsForStory(LOGS, 'day', NOW).entryCount, 1))
test('year window includes old entry', () => assert.equal(compressLogsForStory(LOGS, 'year', NOW).entryCount, 4))

console.log('\nARCADE')
test('streak counts consecutive days to today', () => assert.equal(computeStreak(['2026-12-05', '2026-12-04', '2026-12-03', '2026-12-01'], NOW), 3))
test('streak allows yesterday as anchor', () => assert.equal(computeStreak(['2026-12-04', '2026-12-03'], NOW), 2))
test('streak 0 when gap', () => assert.equal(computeStreak(['2026-12-01'], NOW), 0))
test('xp positive and level/next consistent', () => {
  assert.ok(week.arcade.xp > 0)
  assert.ok(week.arcade.nextLevelXp > week.arcade.xp)
})

console.log('\nRENDERING')
test('header has COMPRESSION + ARCADE rows', () => {
  const h = formatLedgerHeader(week)
  assert.ok(h[0].startsWith('COMPRESSION'))
  assert.ok(h[h.length - 1].startsWith('ARCADE'))
})
test('prompt block carries environment per entry', () => assert.ok(formatLedgerForPrompt(week).includes('10°C, 70%, light rain, Brooklyn')))
test('fallback story is data-grounded', () => {
  const s = buildFallbackStory(week)
  assert.ok(s.includes('3 entries'))
  assert.ok(s.includes('Brooklyn'))
})
test('fallback story handles empty period', () => assert.ok(buildFallbackStory(compressLogsForStory([], 'day', NOW)).startsWith('Nothing was recorded today')))

console.log('\nCOMMAND REGISTRY')
test('/system detected', () => assert.deepEqual(detectTriggers('/system'), ['system-help']))
test('/story month detected as story-mode', () => assert.ok(detectTriggers('note /story month').includes('story-mode')))
test('/scandalous does not fire /scan', () => assert.deepEqual(detectTriggers('/scandalous'), []))
test('delta detection does not refire', () => assert.deepEqual(detectNewTriggers('/story\n\n📖 text', '/story'), []))
test('every registry trigger is detectable from its syntax', () => {
  for (const c of LOG_COMMANDS) {
    const bare = c.syntax.split(' ')[0]
    assert.ok(detectTriggers(bare).includes(c.trigger), `${c.syntax} → ${c.trigger}`)
  }
})
test('help lists /story and /system', () => {
  const help = formatSystemHelp().join('\n')
  assert.ok(help.includes('/story month'))
  assert.ok(help.includes('/system'))
  assert.ok(help.includes('/sil'))
})

console.log(`\n${passed} passed\n`)
