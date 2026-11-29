/**
 * LOT SYSTEMS CORPORATION — Story Compression Engine + Log Command Registry tests
 * Run: yarn test:story   (npx tsx ./scripts/tests/test-story-compression.ts)
 */
import assert from 'node:assert/strict'
import {
  parseStoryPeriod, cleanEntryText, scoreSentiment, compressEntries,
  computeArcadeRank, renderFallbackStory, renderPacketHeader, renderPacketForPrompt,
  sampleEntries, timeOfDayFor, xpForLevel, type CompressibleEntry,
} from '../../src/shared/utils/story-compression'
import { LOG_COMMANDS, renderSystemHelp } from '../../src/client/utils/logCommands'
import { detectTriggers } from '../../src/client/utils/logTriggers'

let passed = 0
const t = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log(`  ✓ ${name}`) } catch (e) { console.error(`  ✗ ${name}`); throw e }
}
const NOW = new Date('2026-11-29T20:00:00Z')
const daysAgo = (d: number, h = 0) => new Date(NOW.getTime() - d * 86400000 - h * 3600000)
const note = (text: string, at: Date, ctx: Record<string, any> = {}): CompressibleEntry =>
  ({ text, event: 'note', createdAt: at, context: { city: 'Brooklyn', temperature: 280.15, humidity: 60, weatherDescription: 'Clear Sky', timeZone: 'America/New_York', ...ctx } })

console.log('SCE · period parsing')
t('default is week', () => assert.equal(parseStoryPeriod('/story'), 'week'))
t('aliases', () => {
  assert.equal(parseStoryPeriod('/story day'), 'day')
  assert.equal(parseStoryPeriod('hello /story m'), 'month')
  assert.equal(parseStoryPeriod('/STORY Year'), 'year')
  assert.equal(parseStoryPeriod('/story 7d'), 'week')
  assert.equal(parseStoryPeriod('/story banana'), 'week')
})

console.log('SCE · text')
t('strips slash commands + generated blocks', () => {
  assert.equal(cleanEntryText('walked by the river /story month\n\n📖 You wrote...\n\nSecond paragraph'), 'walked by the river')
  assert.equal(cleanEntryText('🕯️ Psalm 46:10'), '')
  assert.equal(cleanEntryText(null), '')
})
t('sentiment polarity + negation', () => {
  assert.ok(scoreSentiment('calm and grateful today') > 0)
  assert.ok(scoreSentiment('tired, anxious, drained') < 0)
  assert.ok(scoreSentiment('not happy') < 0)
  assert.equal(scoreSentiment('the table is wooden'), 0)
})
t('time of day buckets', () => {
  assert.equal(timeOfDayFor(6), 'dawn'); assert.equal(timeOfDayFor(10), 'morning')
  assert.equal(timeOfDayFor(14), 'afternoon'); assert.equal(timeOfDayFor(19), 'evening'); assert.equal(timeOfDayFor(2), 'night')
})

console.log('SCE · compression')
const week: CompressibleEntry[] = [
  note('Morning tea, calm and grateful. Walk in the park.', daysAgo(6, 10)),
  note('Tired and anxious after work, heavy day.', daysAgo(4, 1)),
  note('Tea again, quiet reading. Good sleep.', daysAgo(2, 10)),
  note('Great walk, sunny, felt alive and strong', daysAgo(0, 2), { city: 'Manhattan' }),
  { text: null, event: 'note', createdAt: daysAgo(1) },
  { text: 'unrelated', event: 'settings_change', createdAt: daysAgo(1) },
  { text: null, event: 'emotional_checkin', createdAt: daysAgo(1), metadata: { emotionalState: 'calm' } },
  note('old entry outside window', daysAgo(40)),
]
const p = compressEntries(week, 'week', NOW)
t('counts only in-window journal text', () => { assert.equal(p.entryCount, 4); assert.equal(p.activeDays, 4) })
t('context aggregates (Kelvin → °C)', () => {
  assert.equal(p.avgTempC, 7); assert.equal(p.avgHumidity, 60)
  assert.equal(p.cities[0], 'Brooklyn'); assert.ok(p.cities.includes('Manhattan'))
  assert.equal(p.weather[0], 'clear sky')
})
t('moods from emotional_checkin', () => assert.deepEqual(p.moods, { calm: 1 }))
t('high + low peaks', () => {
  assert.equal(p.peaks.find(x => x.kind === 'high')?.kind, 'high')
  assert.match(p.peaks.find(x => x.kind === 'low')!.excerpt, /anxious/)
})
t('keywords exclude stopwords', () => { assert.ok(p.keywords.includes('walk')); assert.ok(!p.keywords.includes('and')) })
t('day window narrows', () => assert.equal(compressEntries(week, 'day', NOW).entryCount, 1))
t('year window includes old', () => assert.equal(compressEntries(week, 'year', NOW).entryCount, 5))

console.log('SCE · signals')
t('spike vs prior window', () => {
  const prior = [10, 11, 12].map(d => note('ok', daysAgo(d)))
  const burst = [0, 1, 2, 3, 4, 5, 6].map(d => note('ok', daysAgo(d)))
  const s = compressEntries([...prior, ...burst], 'week', NOW).signals
  assert.ok(s.some(x => x.kind === 'spike'))
})
t('drop vs prior window', () => {
  const prior = [8, 9, 10, 11, 12].map(d => note('ok', daysAgo(d)))
  const s = compressEntries([...prior, note('ok', daysAgo(1))], 'week', NOW).signals
  assert.ok(s.some(x => x.kind === 'drop'))
})
t('tone shift', () => {
  const e = [note('happy calm', daysAgo(6)), note('great joy', daysAgo(5)), note('sad tired', daysAgo(2)), note('anxious drained', daysAgo(1))]
  const s = compressEntries(e, 'week', NOW).signals
  assert.ok(s.some(x => x.kind === 'shift' && x.detail.includes('fell')))
})
t('no signals on thin data', () => assert.equal(compressEntries([note('hi', daysAgo(1))], 'week', NOW).signals.length, 0))

console.log('SCE · arcade')
t('empty = level 1 SIGNAL', () => { const a = computeArcadeRank([], NOW); assert.equal(a.level, 1); assert.equal(a.title, 'SIGNAL'); assert.equal(a.xp, 0) })
t('streak counts consecutive days ending today/yesterday', () => {
  const e = [0, 1, 2, 5].map(d => note('x', daysAgo(d, -1)))
  assert.equal(computeArcadeRank(e, NOW).streakDays, 3)
})
t('xp curve + bar width', () => {
  assert.equal(xpForLevel(1), 50)
  const a = computeArcadeRank(Array.from({ length: 30 }, (_, i) => note('a short honest line about the day', daysAgo(i))), NOW)
  assert.ok(a.level >= 4); assert.equal(a.bar.length, 10)
})
t('long entries cap XP', () => {
  const longOne = computeArcadeRank([note('word '.repeat(5000), daysAgo(0))], NOW).xp
  assert.equal(longOne, 10 + 10 + 15 + 5) // entry + capped word bonus + active day + 1-day streak
})

console.log('SCE · rendering')
t('header', () => { const h = renderPacketHeader(p); assert.match(h, /^STORY · WEEK · 4 ENTRIES · 4 DAYS/); assert.match(h, /RANK \d+ /) })
t('fallback story grounded', () => {
  const s = renderFallbackStory(p)
  assert.match(s, /This week you wrote 4 entries across 4 days from Brooklyn/); assert.match(s, /7°C/)
})
t('empty fallback', () => assert.match(renderFallbackStory(compressEntries([], 'day', NOW)), /No entries today/))
t('prompt packet bounded', () => {
  const many = Array.from({ length: 400 }, (_, i) => note('x'.repeat(500), daysAgo(i % 300)))
  const pk = compressEntries(many, 'year', NOW)
  const samples = sampleEntries(many, pk, 14)
  assert.equal(samples.length, 14); assert.ok(samples.every(s => s.length <= 180))
  assert.ok(renderPacketForPrompt(pk, samples).length < 6000)
})

console.log('Log command registry')
t('/system and /story detected', () => {
  assert.ok(detectTriggers('/system').includes('system-help'))
  assert.ok(detectTriggers('/story month').includes('story-mode'))
})
t('every registry usage maps to its trigger', () => {
  for (const c of LOG_COMMANDS) {
    const probe = c.usage.replace(/\s*\[.*\]$/, '') + (c.trigger === 'qi-rfi' ? ' hello' : '')
    assert.ok(detectTriggers(probe).includes(c.trigger), `${c.usage} → ${c.trigger}`)
  }
})
t('help renders groups + rows', () => {
  const h = renderSystemHelp()
  for (const g of ['STORY', 'INTELLIGENCE', 'SELF-CARE', 'ENVIRONMENT', 'SYSTEM']) assert.ok(h.split('\n').includes(g))
  assert.ok(h.split('\n').some(l => l.startsWith('/story month') && /\s{2,}/.test(l)))
})

console.log(`\nPASS ${passed}`)
