/**
 * LOT SYSTEMS CORPORATION — Story Compression Engine + /system registry checks.
 * Run: npx tsx scripts/tests/test-story-compression.ts   (exit 1 on any failure)
 */
import assert from 'node:assert/strict'
import {
  compressStory,
  parseStoryScope,
  cleanEntryText,
  scoreValence,
  levelForXp,
  rankForLevel,
  renderCapsuleGrid,
  renderFallbackStory,
  renderCapsulePrompt,
} from '../../src/shared/utils/story-compression'
import { missingRegistryTriggers, renderSystemHelp, LOG_COMMANDS } from '../../src/client/utils/logCommands'
import { detectTriggers } from '../../src/client/utils/logTriggers'

let passed = 0
const t = (name: string, fn: () => void) => {
  try {
    fn()
    passed++
    console.log(`  PASS  ${name}`)
  } catch (e) {
    console.error(`  FAIL  ${name}\n        ${(e as Error).message}`)
    process.exitCode = 1
  }
}

const NOW = new Date('2026-12-10T12:00:00Z')
const H = 3600 * 1000
const ctx = (city: string, k: number) => ({ city, temperature: k, humidity: 60, timeZone: 'UTC', astroMoonPhase: 'Waxing Crescent' })
const note = (hoursAgo: number, text: string, c: any = ctx('Los Angeles', 290)) => ({
  createdAt: new Date(NOW.getTime() - hoursAgo * H),
  event: 'note',
  text,
  context: c,
})

console.log('STORY COMPRESSION ENGINE')

t('parseStoryScope reads argument and aliases', () => {
  assert.equal(parseStoryScope('/story'), 'auto')
  assert.equal(parseStoryScope('hello /story week'), 'week')
  assert.equal(parseStoryScope('/story m'), 'month')
  assert.equal(parseStoryScope('/story YEAR'), 'year')
  assert.equal(parseStoryScope('/story banana'), 'auto')
  assert.equal(parseStoryScope(''), 'auto')
})

t('cleanEntryText strips stories, scripture and commands', () => {
  const out = cleanEntryText('walked by the sea /story week\n📖 You wrote...\n🕯️ Psalm 23')
  assert.equal(out, 'walked by the sea')
})

t('scoreValence handles polarity and negation', () => {
  assert.ok(scoreValence('calm and grateful morning') > 0.5)
  assert.ok(scoreValence('exhausted and anxious') < -0.5)
  assert.ok(scoreValence('not tired at all') > 0)
  assert.equal(scoreValence('the table is wooden'), 0)
})

t('journal notes (event "note") are counted — regression for log_entry/journal filter', () => {
  const c = compressStory([note(1, 'grateful for the walk'), note(2, 'tired but calm')], { scope: 'day', now: NOW })
  assert.equal(c.volume.entries, 2)
})

t('adaptive window widens until ≥3 entries', () => {
  const logs = [note(1, 'a calm day'), note(30, 'ran by the river'), note(50, 'slept well')]
  const c = compressStory(logs, { now: NOW })
  assert.equal(c.scopeRequested, 'auto')
  assert.equal(c.scope, 'week')
  assert.equal(c.volume.entries, 3)
})

t('explicit scope never widens', () => {
  const c = compressStory([note(30, 'x'), note(50, 'y')], { scope: 'day', now: NOW })
  assert.equal(c.scope, 'day')
  assert.equal(c.volume.entries, 0)
})

t('peaks pick the lightest and heaviest entries', () => {
  const c = compressStory(
    [note(1, 'joy and gratitude, a beautiful light day!'), note(2, 'exhausted, anxious, drained'), note(3, 'bought bread')],
    { scope: 'day', now: NOW }
  )
  const high = c.peaks.find(p => p.kind === 'high')!
  const low = c.peaks.find(p => p.kind === 'low')!
  assert.match(high.excerpt, /joy/)
  assert.match(low.excerpt, /exhausted/)
  assert.equal(high.city, 'Los Angeles')
  assert.equal(high.tempC, 17)
})

t('context envelope: Kelvin→°C range, humidity, cities, moon', () => {
  const c = compressStory([note(1, 'a', ctx('Tokyo', 280)), note(2, 'b', ctx('Kyoto', 300))], { scope: 'day', now: NOW })
  assert.equal(c.context.tempMinC, 7)
  assert.equal(c.context.tempMaxC, 27)
  assert.equal(c.context.humidityAvg, 60)
  assert.deepEqual(c.context.cities.sort(), ['Kyoto', 'Tokyo'])
  assert.equal(c.context.moon, 'Waxing Crescent')
})

t('signals: valence shift down and silence', () => {
  const logs = [
    note(160, 'calm, grateful, happy'), note(150, 'joy, light, peace'),
    note(100, 'anxious, tired'), note(90, 'exhausted, overwhelmed, lonely'),
  ]
  const c = compressStory(logs, { scope: 'week', now: NOW })
  const codes = c.signals.map(s => s.code)
  assert.ok(codes.includes('VALENCE_SHIFT_DOWN'), codes.join(','))
  assert.ok(codes.includes('SILENCE'), codes.join(','))
})

t('signals: volume spike', () => {
  const logs = [note(1, 'a'), note(1.1, 'b'), note(1.2, 'c'), note(1.3, 'd'), note(1.4, 'e'), note(1.5, 'f'), note(25, 'g'), note(49, 'h'), note(73, 'i'), note(97, 'j'), note(121, 'k')]
  const c = compressStory(logs, { scope: 'week', now: NOW })
  assert.ok(c.signals.some(s => s.code === 'VOLUME_SPIKE'))
})

t('arcade: level curve, ranks, streak', () => {
  assert.equal(levelForXp(0), 1)
  assert.equal(levelForXp(50), 2)
  assert.equal(levelForXp(200), 3)
  assert.equal(rankForLevel(1), 'INITIATE')
  assert.equal(rankForLevel(10), 'ARCHIVIST')
  assert.equal(rankForLevel(99), 'ORACLE')
  const c = compressStory([note(1, 'a'), note(25, 'b'), note(49, 'c')], { scope: 'week', now: NOW, lifetimeEntries: 100 })
  assert.equal(c.arcade.streakDays, 3)
  assert.ok(c.arcade.totalXp > c.arcade.windowXp)
})

t('future-dated and non-narrative rows are ignored', () => {
  const c = compressStory(
    [note(-5, 'from the future'), { createdAt: NOW, event: 'theme_change', text: 'dark' }],
    { scope: 'day', now: NOW }
  )
  assert.equal(c.volume.entries, 0)
})

t('renderers never throw and stay grounded', () => {
  const empty = compressStory([], { now: NOW })
  assert.match(renderFallbackStory(empty), /unwritten/)
  const c = compressStory([note(1, 'grateful for the sea'), note(2, 'the sea was cold')], { scope: 'day', now: NOW })
  assert.ok(renderCapsuleGrid(c).some(l => l.startsWith('ARCADE')))
  assert.match(renderCapsulePrompt(c), /HIGH PEAK/)
  assert.match(renderFallbackStory(c), /You wrote 2 entries|Today you wrote 2 entries/)
})

console.log('\n/SYSTEM COMMAND REGISTRY')

t('every LogTrigger has a /system registry row', () => {
  assert.deepEqual(missingRegistryTriggers(), [])
})

t('every /slash usage in the registry is detected by logTriggers', () => {
  for (const c of LOG_COMMANDS) {
    const probe = c.usage.startsWith('/') ? c.usage.split(' ')[0] : c.usage
    assert.ok(detectTriggers(probe).includes(c.trigger), `${c.usage} → ${c.trigger}`)
  }
})

t('/system help lists /story and /system as command lines (≥2-space gap)', () => {
  const lines = renderSystemHelp()
  const cmd = (u: string) => lines.find(l => l.startsWith(u + ' ') && /\s{2,}/.test(l))
  assert.ok(cmd('/story'))
  assert.ok(cmd('/story week'))
  assert.ok(cmd('/system'))
  assert.ok(lines.includes('NARRATIVE'))
})

console.log(`\n${passed} passed${process.exitCode ? ' — FAILURES PRESENT' : ''}`)
