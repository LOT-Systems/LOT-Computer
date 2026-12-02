/**
 * LOT® Log Entry System — unit checks for slash commands + story compression.
 * Run: npx tsx scripts/tests/test-log-commands.ts
 */
import assert from 'node:assert/strict'
import { detectNewTriggers, detectTriggers, renderSystemHelp, LOG_COMMANDS, allTriggerKeywords } from '../../src/client/utils/logTriggers.ts'
import { parseStoryScope, compressLogs, computeArcade, renderCompression, fallbackStory, xpForLevel } from '../../src/shared/utils/story-compression.ts'

let n = 0
const t = (name: string, fn: () => void) => { fn(); n++; console.log(`  ✓ ${name}`) }

console.log('LOG COMMANDS')
t('/system fires instantly', () => assert.deepEqual(detectNewTriggers('/system', '/syste'), ['system-help']))
t('/story does not fire before Enter', () => assert.deepEqual(detectTriggers('/story'), []))
t('/story wee does not fire mid-argument', () => assert.deepEqual(detectTriggers('/story wee'), []))
t('/story week fires on Enter', () => assert.deepEqual(detectNewTriggers('/story week\n', '/story week'), ['story-mode']))
t('📖 fires story instantly', () => assert.ok(detectTriggers('📖').includes('story-mode')))
t('/qi with query fires on Enter only', () => {
  assert.ok(!detectTriggers('/qi why am i tired').includes('qi-rfi'))
  assert.ok(detectTriggers('/qi why am i tired\n').includes('qi-rfi'))
})
t('/scandalous does not fire /scan', () => assert.ok(!detectTriggers('/scandalous').includes('ai-scan')))
t('registry covers every documented command', () => {
  const kws = new Set(allTriggerKeywords())
  for (const c of LOG_COMMANDS) assert.ok(kws.has(c.usage.split(' ')[0].slice(1)), c.usage)
})
t('/system help lists /story with scopes', () => {
  const help = renderSystemHelp()
  assert.ok(help.some(l => l.startsWith('/story [d|w|m|y]') && /\s{2,}/.test(l)))
})

console.log('STORY COMPRESSION')
t('scope parsing', () => {
  assert.equal(parseStoryScope('/story'), 'week')
  assert.equal(parseStoryScope('hello\n/story d\n'), 'day')
  assert.equal(parseStoryScope('/story month'), 'month')
  assert.equal(parseStoryScope('/story YEAR'), 'year')
  assert.equal(parseStoryScope('/story banana'), 'week')
})
const now = new Date('2026-12-02T20:00:00Z')
const h = (hrs: number) => new Date(now.getTime() - hrs * 3600e3)
const logs = [
  { event: 'note', text: 'Walked by the river, cold morning', createdAt: h(2), context: { city: 'Los Angeles', temperature: 288.15, humidity: 40, astroMoonPhase: 'Waxing Gibbous' } },
  { event: 'note', text: 'Long day', createdAt: h(26), context: { city: 'Los Angeles', temperature: 290.15, humidity: 50 } },
  { event: 'note', text: 'Old entry', createdAt: h(24 * 40), context: { city: 'Tokyo' } },
  { event: 'emotional_checkin', createdAt: h(50), metadata: { emotionalState: 'exhausted' } },
  { event: 'emotional_checkin', createdAt: h(40), metadata: { emotionalState: 'anxious' } },
  { event: 'emotional_checkin', createdAt: h(20), metadata: { emotionalState: 'calm' } },
  { event: 'emotional_checkin', createdAt: h(3), metadata: { emotionalState: 'grateful' } },
  { event: 'user_login', createdAt: h(1) },
]
t('day window only counts last 24h', () => {
  const c = compressLogs(logs, 'day', now)
  assert.equal(c.entries, 1)
  assert.equal(c.avgTempC, 15)
})
t('week window: context, peaks, rising pattern, streak', () => {
  const c = compressLogs(logs, 'week', now)
  assert.equal(c.entries, 2)
  assert.deepEqual(c.cities, ['Los Angeles'])
  assert.equal(c.high?.state, 'grateful')
  assert.equal(c.low?.state, 'exhausted')
  assert.equal(c.patternShift, 'rising')
  assert.equal(c.streakDays, 3)
})
t('year window includes old Tokyo entry', () => assert.equal(compressLogs(logs, 'year', now).entries, 3))
t('arcade XP + level curve', () => {
  const a = computeArcade(logs)
  // 3 notes×10 + 2 context-rich×5 + 4 moods×5 + active days×15
  assert.ok(a.xp > 0 && a.level >= 1)
  assert.equal(xpForLevel(1), 0)
  assert.ok(a.xpIntoLevel < a.xpForNextLevel)
  assert.match(a.rank, /^[A-Z]+ I{1,3}$/)
})
t('render + fallback story are data-driven', () => {
  const c = compressLogs(logs, 'week', now)
  const lines = renderCompression(c, computeArcade(logs))
  assert.ok(lines.some(l => l.startsWith('HIGH PEAK')))
  assert.ok(lines.some(l => l.startsWith('ARCADE')))
  assert.match(fallbackStory(c), /Los Angeles/)
  assert.match(fallbackStory(compressLogs([], 'day', now)), /unwritten/)
})
console.log(`\n${n} checks passed`)
