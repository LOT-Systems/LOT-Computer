/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Log command + Story Compression Engine verification.
 * Run: npx tsx scripts/tests/test-log-commands.ts
 * Pure — no DB, no network, no AI vendor.
 */

import assert from 'node:assert/strict'
import {
  detectTriggers,
  storyScopeOf,
  buildSystemHelpLines,
  COMMAND_HELP,
} from '../../src/client/utils/logTriggers'
import {
  compressLogs,
  computeStreaks,
  arcadeFromXp,
  digestToLines,
  digestToFallbackStory,
  digestToPromptBlock,
  arcadeToLines,
  type CompressionLog,
} from '../../src/shared/utils/story-compression'

let passed = 0
const test = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log(`  ✓ ${name}`)
}

console.log('LOG COMMANDS')

test('/system fires system-help', () => {
  assert.deepEqual(detectTriggers('/system'), ['system-help'])
})

test('/story fires story-mode with WEEK default scope', () => {
  assert.ok(detectTriggers('/story').includes('story-mode'))
  assert.equal(storyScopeOf('story-mode'), 'week')
})

test('/day /week /month /year map to scoped stories', () => {
  assert.equal(storyScopeOf(detectTriggers('/day')[0]), 'day')
  assert.equal(storyScopeOf(detectTriggers('/week')[0]), 'week')
  assert.equal(storyScopeOf(detectTriggers('/month')[0]), 'month')
  assert.equal(storyScopeOf(detectTriggers('/year')[0]), 'year')
})

test('/arcade and 🕹️ fire arcade-status', () => {
  assert.ok(detectTriggers('/arcade').includes('arcade-status'))
  assert.ok(detectTriggers('level up 🕹️').includes('arcade-status'))
})

test('ordinary prose does not fire (no false positives)', () => {
  assert.deepEqual(detectTriggers('a good day this week, month of the year'), [])
  assert.deepEqual(detectTriggers('/daylight /weekend /yearly'), [])
})

test('every /system entry resolves to a live trigger', () => {
  for (const c of COMMAND_HELP) {
    const cmd = c.command.split(' ')[0]
    assert.ok(detectTriggers(cmd).length > 0, `${cmd} has no trigger`)
  }
})

test('/system help lists every command, grouped', () => {
  const lines = buildSystemHelpLines()
  for (const c of COMMAND_HELP) assert.ok(lines.some(l => l.startsWith(c.command)), c.command)
  for (const g of ['STORY', 'INTELLIGENCE', 'PRACTICE', 'ENVIRONMENT', 'SYSTEM']) assert.ok(lines.includes(g), g)
})

console.log('\nSTORY COMPRESSION ENGINE')

const NOW = new Date('2026-12-07T20:00:00Z')
const at = (daysAgo: number, hour = 9) => {
  const d = new Date(NOW)
  d.setUTCDate(d.getUTCDate() - daysAgo)
  d.setUTCHours(hour, 0, 0, 0)
  return d
}
const ctx = { temperature: 283.15, humidity: 60, city: 'Brooklyn' }
const words = (n: number) => Array.from({ length: n }, () => 'word').join(' ')

const logs: CompressionLog[] = [
  { event: 'note', text: words(10), createdAt: at(6), context: ctx },
  { event: 'note', text: words(12), createdAt: at(5), context: ctx },
  { event: 'note', text: words(150) + ' the big day', createdAt: at(4), context: ctx },
  { event: 'note', text: words(8), createdAt: at(3), context: ctx },
  { event: 'note', text: words(10), createdAt: at(0), context: { ...ctx, temperature: 278.15 } },
  { event: 'note', text: '', createdAt: at(1) }, // empty draft — ignored
  { event: 'emotional_checkin', createdAt: at(6), metadata: { emotionalState: 'energized' } },
  { event: 'emotional_checkin', createdAt: at(5), metadata: { emotionalState: 'calm' } },
  { event: 'emotional_checkin', createdAt: at(2), metadata: { emotionalState: 'tired' } },
  { event: 'emotional_checkin', createdAt: at(0), metadata: { emotionalState: 'anxious' } },
  { event: 'answer', createdAt: at(2), metadata: { question: 'Q', answer: 'A' } },
  { event: 'note', text: 'outside window', createdAt: at(40) },
  { event: 'chat_message', text: 'not a record', createdAt: at(1) },
]

const week = compressLogs(logs, 'week', { now: NOW })

test('counts Journal notes (event "note"), skips empty drafts and other events', () => {
  assert.equal(week.totals.notes, 5)
  assert.equal(week.totals.checkins, 4)
  assert.equal(week.totals.answers, 1)
  assert.equal(week.totals.entries, 10)
})

test('window excludes entries older than scope', () => {
  const year = compressLogs(logs, 'year', { now: NOW })
  assert.equal(year.totals.notes, 6)
  const day = compressLogs(logs, 'day', { now: NOW })
  assert.equal(day.totals.notes, 1)
})

test('environment context compresses (city, °C range, humidity)', () => {
  assert.deepEqual(week.cities, ['Brooklyn'])
  assert.deepEqual(week.tempRangeC, { min: 5, max: 10 })
  assert.equal(week.avgHumidity, 60)
  assert.equal(week.dominantDaypart, 'morning')
})

test('detects volume spike and falling mood trend', () => {
  assert.equal(week.spikes[0].day, at(4).toISOString().slice(0, 10))
  assert.equal(week.moods.trend, 'falling')
})

test('surfaces high and low peaks with excerpts', () => {
  const hi = week.peaks.find(p => p.kind === 'high')!
  const lo = week.peaks.find(p => p.kind === 'low')!
  assert.equal(hi.reason, 'ENERGIZED')
  assert.equal(lo.reason, 'ANXIOUS')
  assert.ok(hi.excerpt && hi.excerpt.startsWith('word'))
})

test('machine asks first: follow-ups for spike + falling trend', () => {
  assert.ok(week.followUps.some(f => f.includes('your usual')))
  assert.ok(week.followUps.some(f => f.includes('trending lower')))
})

test('streaks: current run ends today, longest tracked', () => {
  const s = computeStreaks(new Set(['2026-12-05', '2026-12-06', '2026-12-07', '2026-12-01']), '2026-12-07')
  assert.equal(s.current, 3)
  assert.equal(s.longest, 3)
  const y = computeStreaks(new Set(['2026-12-06']), '2026-12-07')
  assert.equal(y.current, 1, 'yesterday still counts')
})

test('arcade tiers: thresholds and progress', () => {
  assert.equal(arcadeFromXp(0).title, 'OBSERVER')
  assert.equal(arcadeFromXp(100).title, 'RECORDER')
  assert.equal(arcadeFromXp(200).progressPct, 50)
  const max = arcadeFromXp(99999)
  assert.equal(max.title, 'ORACLE')
  assert.equal(max.nextTitle, null)
  assert.equal(max.progressPct, 100)
})

test('arcade XP is positive and deterministic', () => {
  const again = compressLogs(logs, 'week', { now: NOW })
  assert.ok(week.arcade.xp > 0)
  assert.equal(week.arcade.xp, again.arcade.xp)
})

test('empty stream: zero state, gentle follow-up, fallback story', () => {
  const empty = compressLogs([], 'month', { now: NOW })
  assert.equal(empty.totals.entries, 0)
  assert.equal(empty.arcade.level, 1)
  assert.ok(empty.followUps[0].includes('One line'))
  assert.ok(digestToFallbackStory(empty).includes('unwritten'))
})

test('renderers produce terminal grid, prompt block, story, arcade card', () => {
  const lines = digestToLines(week)
  assert.ok(lines[0].startsWith('SCOPE'))
  assert.ok(lines.some(l => l.startsWith('ARCADE')))
  assert.ok(digestToPromptBlock(week).includes('WINDOW: WEEK'))
  assert.ok(digestToFallbackStory(week).includes('This week'))
  assert.ok(arcadeToLines(week.arcade).some(l => l.includes("BREAKS NEVER COST XP")))
})

console.log(`\n${passed} PASSED · 0 FAILED`)
