/**
 * LOT SYSTEMS CORPORATION — Log Command System self-test
 * Run: npx tsx scripts/tests/test-log-commands.ts
 * Pure-module test (no DB, no network). Exits 1 on any failure.
 */
import assert from 'node:assert/strict'
import {
  LOG_COMMANDS, renderSystemHelp, parseStoryScope, stripStoryCommand, coerceStoryScope,
} from '../../src/shared/utils/logCommands'
import {
  compressStory, digestToPrompt, renderDigestFallback, renderDigestHeader, levelForXp, rankForLevel,
  evenSample, trailingStreak, SAMPLE_SIZE,
} from '../../src/shared/utils/storyCompression'
import { detectTriggers, detectNewTriggers } from '../../src/client/utils/logTriggers'

let passed = 0
const t = (name: string, fn: () => void) => { fn(); passed++; console.log(`  PASS  ${name}`) }

console.log('LOG COMMAND REGISTRY')
t('ids unique', () => assert.equal(new Set(LOG_COMMANDS.map(c => c.id)).size, LOG_COMMANDS.length))
t('keywords unique', () => {
  const k = LOG_COMMANDS.flatMap(c => c.keywords); assert.equal(new Set(k).size, k.length)
})
t('/system lists every visible command', () => {
  const help = renderSystemHelp()
  for (const c of LOG_COMMANDS.filter(c => !c.hidden && c.keywords.length)) assert.ok(help.includes(`/${c.keywords[0]}`), c.id)
  assert.ok(!help.includes('❗'))
})
t('detector derives from registry', () => {
  assert.deepEqual(detectTriggers('/system'), ['system-help'])
  assert.ok(detectTriggers('ok /story month').includes('story-mode'))
  assert.ok(detectTriggers('📖').includes('story-mode'))
  assert.deepEqual(detectTriggers('/storyteller'), [])
  assert.deepEqual(detectNewTriggers('/story month', '/story'), [])
})

console.log('STORY SCOPE')
t('parse', () => {
  assert.equal(parseStoryScope('/story'), 'week')
  assert.equal(parseStoryScope('/story day'), 'day')
  assert.equal(parseStoryScope('rough one /story Month'), 'month')
  assert.equal(parseStoryScope('/story y'), 'year')
  assert.equal(parseStoryScope('/story banana'), 'week')
  assert.equal(parseStoryScope(''), 'week')
})
t('strip', () => {
  assert.equal(stripStoryCommand('slept badly /story day'), 'slept badly')
  assert.equal(stripStoryCommand('/story banana split'), 'banana split')
  assert.equal(stripStoryCommand('📖 hi'), 'hi')
})
t('coerce', () => {
  assert.equal(coerceStoryScope('year'), 'year')
  assert.equal(coerceStoryScope('DROP TABLE'), 'week')
  assert.equal(coerceStoryScope(42), 'week')
})

console.log('STORY COMPRESSION')
const end = new Date('2026-12-16T21:00:00Z')
const start = new Date(end.getTime() - 7 * 86400000)
const at = (d: number, h = 9) => new Date(Date.UTC(2026, 11, d, h))
const ctx = { temperature: 278.15, humidity: 80, weatherDescription: 'light rain', city: 'Los Angeles', astroMoonPhase: 'Waxing Crescent' }
const logs = [
  { event: 'note', text: 'woke early, ran', createdAt: at(11), context: ctx },
  { event: 'note', text: 'x'.repeat(900), createdAt: at(12), context: ctx },
  { event: 'note', text: 'tired', createdAt: at(13), context: ctx },
  { event: 'note', text: 'better today', createdAt: at(14), context: ctx },
  { event: 'emotional_checkin', createdAt: at(11), metadata: { emotionalState: 'exhausted', intensity: 9 } },
  { event: 'emotional_checkin', createdAt: at(12), metadata: { emotionalState: 'anxious', intensity: 7 } },
  { event: 'emotional_checkin', createdAt: at(14), metadata: { emotionalState: 'grateful', intensity: 8 } },
  { event: 'emotional_checkin', createdAt: at(15), metadata: { emotionalState: 'fulfilled', intensity: 9 } },
  { event: 'answer', createdAt: at(15), metadata: { question: 'Tea or coffee?', answer: 'Tea' } },
  { event: 'self_care', createdAt: at(15) },
  { event: 'note', text: 'out of window', createdAt: new Date('2026-11-01T00:00:00Z') },
]
const d = compressStory(logs, 'week', start, end)
t('window filter + journal counts note events', () => { assert.equal(d.totals.journal, 4); assert.equal(d.totals.moods, 4) })
t('valence rising', () => assert.equal(d.valenceTrend, 'rising'))
t('peaks both sides', () => {
  assert.ok(d.peaks.some(p => p.kind === 'high')); assert.ok(d.peaks.some(p => p.kind === 'low'))
  assert.ok(d.peaks.some(p => p.label.startsWith('LONG ENTRY')))
})
t('context line in samples (Kelvin→C)', () => assert.ok(d.samples[0].ctx.includes('5°C') && d.samples[0].ctx.includes('Los Angeles')))
t('streak + arcade', () => {
  assert.equal(d.arcade.streakDays, 5)
  assert.ok(d.arcade.xp > 0 && d.arcade.level >= 1 && d.arcade.rank.length > 0)
})
t('prompt bounded', () => {
  const many = Array.from({ length: 500 }, (_, i) => ({ event: 'note', text: 'entry ' + i, createdAt: new Date(start.getTime() + i * 60000) }))
  const big = compressStory(many, 'week', start, end)
  assert.equal(big.samples.length, SAMPLE_SIZE)
  assert.ok(digestToPrompt(big).length < 6000)
})
t('fallback never invents, empty window handled', () => {
  const empty = compressStory([], 'day', start, end)
  assert.match(renderDigestFallback(empty), /unwritten/)
  assert.match(renderDigestFallback(d), /Los Angeles/)
  assert.match(renderDigestHeader(d), /^SCOPE WEEK/)
  assert.equal(d.dominantMood, 'fulfilled') // tie → most recent
})
t('levels', () => {
  assert.deepEqual(levelForXp(0), { level: 1, nextLevelXp: 50 })
  assert.deepEqual(levelForXp(50), { level: 2, nextLevelXp: 150 })
  assert.equal(rankForLevel(1), 'INITIATE'); assert.equal(rankForLevel(99), 'LUMINARY')
})
t('helpers', () => {
  assert.deepEqual(evenSample([1, 2, 3, 4, 5], 3), [1, 3, 5])
  assert.equal(trailingStreak(['2026-12-01', '2026-12-03', '2026-12-04']), 2)
})

console.log(`\n${passed} PASS · 0 FAIL`)
console.log('\n--- SAMPLE /system ---\n' + renderSystemHelp())
console.log('\n--- SAMPLE DIGEST PROMPT ---\n' + digestToPrompt(d))
console.log('\n--- SAMPLE FALLBACK ---\n' + renderDigestHeader(d) + '\n' + renderDigestFallback(d))
