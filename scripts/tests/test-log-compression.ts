/**
 * LOT SYSTEMS CORPORATION — Log Compression Engine (LCE v1) verification
 * Run: npx tsx scripts/tests/test-log-compression.ts
 * Pure-module test: no DB, no network. Exits non-zero on any failure.
 */
import assert from 'node:assert/strict'
import {
  parseStoryPeriod,
  compressLogs,
  renderPacket,
  composeFallbackStory,
  computeLogArcade,
  arcadeFromXp,
  xpToReachLevel,
  entryXp,
  cleanJournalText,
  renderXpBar,
  timeBandFor,
  type CompressibleLog,
} from '../../src/shared/utils/log-compression'

let passed = 0
function t(name: string, fn: () => void) {
  try {
    fn()
    passed++
    console.log(`  PASS  ${name}`)
  } catch (e) {
    console.error(`  FAIL  ${name}\n${(e as Error).message}`)
    process.exitCode = 1
  }
}

const NOW = new Date('2026-12-09T20:00:00Z')
const day = (n: number, h = 9) => new Date(Date.UTC(2026, 11, 9 - n, h, 0, 0))
const note = (n: number, text: string, h = 9, ctx: Record<string, any> = {}): CompressibleLog => ({
  event: 'note',
  text,
  createdAt: day(n, h),
  context: { city: 'Los Angeles', temperature: 293.15, humidity: 40, astroMoonPhase: 'Waxing Crescent', astroWesternZodiac: 'Sagittarius', ...ctx },
})
const mood = (n: number, state: string): CompressibleLog => ({
  event: 'emotional_checkin',
  createdAt: day(n, 8),
  metadata: { emotionalState: state },
})

console.log('LCE v1 — verification grid')

t('parseStoryPeriod defaults + aliases', () => {
  assert.equal(parseStoryPeriod('/story'), 'week')
  assert.equal(parseStoryPeriod('hello /story day'), 'day')
  assert.equal(parseStoryPeriod('/story M'), 'month')
  assert.equal(parseStoryPeriod('/story year'), 'year')
  assert.equal(parseStoryPeriod('/story banana'), 'week')
  assert.equal(parseStoryPeriod('no command'), 'week')
})

t('cleanJournalText strips commands and generated blocks', () => {
  assert.equal(cleanJournalText('walked by the ocean /story week'), 'walked by the ocean')
  assert.equal(cleanJournalText('tired today\n📖 You wrote three entries'), 'tired today')
  assert.equal(cleanJournalText(null), '')
})

t('timeBandFor boundaries', () => {
  assert.equal(timeBandFor(3), 'night')
  assert.equal(timeBandFor(5), 'morning')
  assert.equal(timeBandFor(12), 'afternoon')
  assert.equal(timeBandFor(21), 'evening')
  assert.equal(timeBandFor(23), 'night')
})

const weekLogs: CompressibleLog[] = [
  note(0, 'quiet evening tea and a long walk by the water', 20),
  note(1, 'work heavy, slept badly'),
  note(2, 'short'),
  note(3, 'one two three four five six seven eight nine ten '.repeat(8)), // spike
  note(4, 'morning run, clear sky'),
  note(5, 'grateful for the call with my brother'),
  note(20, 'outside the week window'),
  mood(1, 'exhausted'),
  mood(1, 'anxious'),
  mood(4, 'energized'),
  mood(5, 'grateful'),
  { event: 'note', text: '/story', createdAt: day(0, 21) }, // command-only: ignored
]

t('compressLogs week aggregates', () => {
  const p = compressLogs(weekLogs, 'week', NOW)
  assert.equal(p.entries, 6)
  assert.equal(p.activeDays, 6)
  assert.equal(p.longestStreak, 6)
  assert.equal(p.places[0], 'Los Angeles')
  assert.equal(p.weather.avgTempC, 20)
  assert.equal(p.moods.exhausted, 1)
  assert.equal(p.moodBalance, 0)
  assert.ok(p.peaks.some(x => x.kind === 'high'))
  assert.ok(p.peaks.some(x => x.kind === 'low'))
  assert.ok(p.peaks.some(x => x.kind === 'spike'), 'expected a writing spike')
  assert.equal(p.dominantBand, 'morning')
  assert.equal(p.excerpts.length, 3)
})

t('compressLogs day window excludes older entries', () => {
  const p = compressLogs(weekLogs, 'day', NOW)
  assert.equal(p.entries, 1)
})

t('shift detection rising', () => {
  const logs = [note(25, 'early one two three'), note(10, 'late a b c'), note(8, 'late d e f'), note(5, 'late g h i'), note(2, 'late j k l')]
  assert.equal(compressLogs(logs, 'month', NOW).shift, 'rising')
})

t('renderPacket is line-oriented and complete', () => {
  const r = renderPacket(compressLogs(weekLogs, 'week', NOW))
  for (const k of ['PERIOD:', 'ENTRIES:', 'RHYTHM:', 'WEATHER:', 'PLACES:', 'SKY:', 'MOODS:', 'SHIFT:', 'PEAKS:', 'EXCERPTS:']) {
    assert.ok(r.includes(k), `missing ${k}`)
  }
})

t('fallback story — empty and populated', () => {
  assert.match(composeFallbackStory(compressLogs([], 'week', NOW)), /quiet/)
  const s = composeFallbackStory(compressLogs(weekLogs, 'week', NOW))
  assert.match(s, /You wrote 6 entries this week/)
  assert.match(s, /Los Angeles/)
})

t('arcade XP curve', () => {
  assert.equal(xpToReachLevel(1), 0)
  assert.equal(xpToReachLevel(2), 100)
  assert.equal(xpToReachLevel(3), 300)
  assert.equal(arcadeFromXp(0).level, 1)
  assert.equal(arcadeFromXp(99).level, 1)
  assert.equal(arcadeFromXp(100).level, 2)
  assert.equal(arcadeFromXp(300).rank, 'FIELD OPERATOR')
  assert.equal(arcadeFromXp(xpToReachLevel(30)).rank, 'ORACLE')
})

t('arcade entry XP is capped and self-care safe', () => {
  assert.equal(entryXp({ event: 'note', text: 'word '.repeat(1000), createdAt: NOW }), 30)
  assert.equal(entryXp({ event: 'note', text: '/system', createdAt: NOW }), 0)
  assert.equal(entryXp({ event: 'emotional_checkin', createdAt: NOW }), 5)
  assert.equal(entryXp({ event: 'user_login', createdAt: NOW }), 0)
  const a = computeLogArcade(weekLogs)
  assert.ok(a.xp > 0 && a.progress >= 0 && a.progress < 1)
  assert.match(renderXpBar(a), /^\[[█░]{10}\] \d+%$/)
})

console.log(`\n${passed} checks passed${process.exitCode ? ' — FAILURES PRESENT' : ' — GREEN'}`)
