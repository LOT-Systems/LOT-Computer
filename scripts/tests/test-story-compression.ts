/**
 * LOT SYSTEMS CORPORATION
 * Made in the USA | brand.lot-systems.com
 *
 * Deterministic tests for the LOT® Story Compression Engine and the
 * Log command registry. No DB, no network.
 *
 *   yarn test:story
 */
import assert from 'node:assert/strict'
import {
  compressLogs,
  computeArcade,
  digestToFallbackStory,
  digestToLines,
  digestToPrompt,
  parseStoryScope,
  xpForLevel,
  type CompressionLog,
} from '../../src/shared/utils/storyCompression'
import { LOG_COMMANDS, formatSystemHelp, isArmedTrigger } from '../../src/client/utils/logCommands'
import { detectTriggers, detectNewTriggers } from '../../src/client/utils/logTriggers'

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

const NOW = new Date('2026-12-19T21:00:00Z')
const at = (daysAgo: number, hour = 9) =>
  new Date(Date.UTC(2026, 11, 19 - daysAgo, hour, 0, 0)).toISOString()

const note = (daysAgo: number, text: string, hour = 9): CompressionLog => ({
  createdAt: at(daysAgo, hour),
  event: 'note',
  text,
  context: { temperature: 50, humidity: 60, city: 'Brooklyn' },
})
const mood = (daysAgo: number, emotionalState: string, n?: string): CompressionLog => ({
  createdAt: at(daysAgo, 8),
  event: 'emotional_checkin',
  metadata: { emotionalState, note: n },
})

console.log('\nSTORY COMPRESSION ENGINE')

test('parseStoryScope: default, aliases, unknown', () => {
  assert.equal(parseStoryScope('/story'), 'week')
  assert.equal(parseStoryScope('hello /story day'), 'day')
  assert.equal(parseStoryScope('/STORY Month'), 'month')
  assert.equal(parseStoryScope('/story 365d'), 'year')
  assert.equal(parseStoryScope('/story banana'), 'week')
  assert.equal(parseStoryScope(''), 'week')
})

test('window filter excludes old and generated rows', () => {
  const d = compressLogs(
    [
      note(0, 'walked by the river with tea'),
      note(10, 'outside the week'),
      { createdAt: at(0), event: 'generated_story', text: 'machine text' },
      { createdAt: at(0), event: 'badge_unlock' },
    ],
    'week',
    NOW
  )
  assert.equal(d.totals.signals, 1)
  assert.equal(d.totals.entries, 1)
})

test('journal events are `note` rows (regression: old filter used log_entry)', () => {
  const d = compressLogs([note(0, 'river tea river tea')], 'day', NOW)
  assert.equal(d.totals.entries, 1)
  assert.ok(d.topTerms.includes('river'))
})

test('peaks: high and low located, recency wins ties', () => {
  const d = compressLogs(
    [mood(5, 'anxious', 'deadline'), mood(4, 'grateful'), mood(2, 'excited'), mood(1, 'overwhelmed')],
    'week',
    NOW
  )
  assert.equal(d.peaks.high?.mood, 'excited')
  assert.equal(d.peaks.low?.mood, 'overwhelmed')
  assert.equal(d.moodBalance, 0)
})

test('flat positive mood line has a high but no low', () => {
  const d = compressLogs([mood(1, 'calm'), mood(2, 'content')], 'week', NOW)
  assert.ok(d.peaks.high)
  assert.equal(d.peaks.low, null)
})

test('spike detection flags a surge day (z ≥ 2)', () => {
  const logs: CompressionLog[] = []
  for (let i = 0; i < 30; i++) logs.push(note(i, `steady day ${i}`))
  for (let k = 0; k < 9; k++) logs.push(note(3, `burst entry ${k}`, 10 + k))
  const d = compressLogs(logs, 'month', NOW)
  assert.equal(d.spikes.length, 1)
  assert.equal(d.spikes[0].date, '2026-12-16')
  assert.equal(d.spikes[0].count, 10)
  assert.ok(d.spikes[0].z >= 2)
})

test('streak counts consecutive days ending today', () => {
  const d = compressLogs([note(0, 'a'), note(1, 'b'), note(2, 'c'), note(4, 'd')], 'week', NOW)
  assert.equal(d.streakDays, 3)
  assert.equal(d.activeDays, 4)
})

test('streak tolerates no entry yet today', () => {
  const d = compressLogs([note(1, 'b'), note(2, 'c')], 'week', NOW)
  assert.equal(d.streakDays, 2)
})

test('environment averages in °C and unique cities', () => {
  const d = compressLogs([note(0, 'x'), note(1, 'y')], 'week', NOW)
  assert.equal(d.environment.avgTempC, 10)
  assert.equal(d.environment.avgHumidity, 60)
  assert.deepEqual(d.environment.cities, ['Brooklyn'])
})

test('slash commands and previous stories are stripped from threads', () => {
  const d = compressLogs([note(0, 'garden garden /story month\n📖 machine machine')], 'day', NOW)
  assert.ok(d.topTerms.includes('garden'))
  assert.ok(!d.topTerms.includes('story'))
  assert.ok(!d.topTerms.includes('machine'))
})

test('empty window renders honest fallback and zero XP', () => {
  const d = compressLogs([], 'day', NOW)
  assert.equal(d.totals.signals, 0)
  assert.equal(d.arcade.xp, 0)
  assert.match(digestToFallbackStory(d), /quiet/)
})

test('renderers produce readout + prompt with required fields', () => {
  const d = compressLogs([note(0, 'tea tea walk'), mood(0, 'calm'), mood(1, 'tired')], 'week', NOW)
  const lines = digestToLines(d)
  assert.ok(lines[0].startsWith('COMPRESSION'))
  assert.ok(lines.some(l => l.startsWith('ARC')))
  const prompt = digestToPrompt(d)
  for (const k of ['WINDOW:', 'HIGH PEAK:', 'LOW PEAK:', 'ACTIVITY SPIKES:', 'EXCERPTS:']) {
    assert.ok(prompt.includes(k), k)
  }
})

console.log('\nARCADE')

test('level curve and ranks', () => {
  assert.equal(xpForLevel(1), 50)
  assert.equal(xpForLevel(2), 75)
  assert.equal(computeArcade(0).level, 1)
  assert.equal(computeArcade(0).rank, 'INITIATE')
  assert.equal(computeArcade(50).level, 2)
  assert.equal(computeArcade(125).level, 3)
  assert.equal(computeArcade(125).rank, 'OPERATOR')
  assert.equal(computeArcade(-10).xp, 0)
})

test('word XP is capped per entry (presence over volume)', () => {
  const long = 'word '.repeat(5000)
  const d = compressLogs([note(0, long)], 'day', NOW)
  // 10 entry + 15 cap + 4 active day + 2 streak
  assert.equal(d.arcade.xp, 31)
})

test('low moods never cost XP', () => {
  const hi = compressLogs([mood(0, 'excited')], 'day', NOW).arcade.xp
  const lo = compressLogs([mood(0, 'exhausted')], 'day', NOW).arcade.xp
  assert.equal(hi, lo)
})

console.log('\nLOG COMMAND REGISTRY')

test('every command keyword is unique', () => {
  const seen = new Set<string>()
  for (const c of LOG_COMMANDS) {
    for (const k of [c.command, ...c.aliases].filter(Boolean)) {
      assert.ok(!seen.has(k), `duplicate keyword /${k}`)
      seen.add(k)
    }
  }
})

test('/system lists every registered command', () => {
  const help = formatSystemHelp()
  for (const c of LOG_COMMANDS) {
    if (c.command) assert.ok(help.includes(`/${c.command}`), `/system missing /${c.command}`)
    else assert.ok(help.includes(c.emojis[0]))
  }
})

test('detector fires on registry keywords and aliases', () => {
  assert.deepEqual(detectTriggers('/system'), ['system-help'])
  assert.deepEqual(detectTriggers('/help'), ['system-help'])
  assert.deepEqual(detectTriggers('today /story week'), ['story-mode'])
  assert.deepEqual(detectTriggers('/arc'), ['arc-status'])
  assert.deepEqual(detectTriggers('/xp'), ['arc-status'])
  assert.deepEqual(detectTriggers('/scandalous'), [])
  assert.deepEqual(detectNewTriggers('/story month', '/story'), [])
})

test('/story and /qi are armed; /system is instant', () => {
  assert.equal(isArmedTrigger('story-mode'), true)
  assert.equal(isArmedTrigger('qi-rfi'), true)
  assert.equal(isArmedTrigger('system-help'), false)
})

console.log(`\n${passed} passed\n`)
