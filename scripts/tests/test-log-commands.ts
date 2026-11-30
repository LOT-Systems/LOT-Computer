/**
 * LOT SYSTEMS CORPORATION — Log command + /story compression tests
 * Run: npx esr ./scripts/tests/test-log-commands.ts   (or: yarn test:log)
 */
import assert from 'node:assert/strict'
import { detectTriggers, LOG_COMMANDS, renderSystemHelp } from '../../src/client/utils/logTriggers'
import {
  compressStory, parseStoryPeriod, stripStoryCommand, stripGeneratedTail,
  renderDigestNarrative, renderDigestGrid, digestToPromptBlock, computeArcade, scoreText,
  type StoryEntry,
} from '../../src/shared/utils/story-compression'

let passed = 0
function t(name: string, fn: () => void) {
  fn(); passed++; console.log(`  ✓ ${name}`)
}

console.log('LOG COMMANDS')
t('/system and /story are detected', () => {
  assert.deepEqual(detectTriggers('/system'), ['system-help'])
  assert.ok(detectTriggers('hello /story week').includes('story-mode'))
  assert.equal(detectTriggers('/storyline').length, 0)
})
t('every slash trigger appears exactly once in the command registry', () => {
  const all = new Set(LOG_COMMANDS.map(c => c.trigger))
  assert.equal(all.size, LOG_COMMANDS.length, 'duplicate registry entry')
  for (const kw of ['story', 'prayer', 'qi', 'scan', 'qos', 'assembly', 'phys', 'breathe', 'freeze',
    'silent', 'sil', 'fast', 'how', 'synth', 'radio', 'night', 'system']) {
    const [trig] = detectTriggers('/' + kw)
    assert.ok(trig, `/${kw} detected`)
    assert.ok(all.has(trig), `/${kw} (${trig}) documented in /system`)
  }
})
t('/system help lists /story with periods', () => {
  const help = renderSystemHelp()
  assert.match(help, /\/story \[day\|week\|month\|year\]/)
  assert.match(help, /\/system/)
})

console.log('STORY PERIOD PARSING')
t('parseStoryPeriod', () => {
  assert.equal(parseStoryPeriod('/story'), 'week')
  assert.equal(parseStoryPeriod('/story day'), 'day')
  assert.equal(parseStoryPeriod('tired. /story month'), 'month')
  assert.equal(parseStoryPeriod('/story:y'), 'year')
  assert.equal(parseStoryPeriod('/story-today'), 'day')
  assert.equal(parseStoryPeriod('/story about cats'), 'week')
})
t('stripStoryCommand / stripGeneratedTail', () => {
  assert.equal(stripStoryCommand('long walk /story week'), 'long walk')
  assert.equal(stripStoryCommand('📖 /story'), '')
  assert.equal(stripStoryCommand('/story about cats'), 'about cats')
  assert.equal(stripGeneratedTail('my note\n\n📖 STORY · WEEK\nYou wrote…'), 'my note')
})

console.log('COMPRESSION')
const NOW = new Date('2026-11-30T20:00:00Z')
const K = (c: number) => c + 273.15
const entries: StoryEntry[] = [
  { event: 'note', createdAt: '2026-11-24T08:00:00Z', text: 'Morning tea ritual, calm and rested. Long walk in the sun.', context: { date: '2026-11-24 09:00:00', city: 'Lisbon', temperature: K(16), humidity: 70, weatherDescription: 'clear sky', astroMoonPhase: 'Waxing Gibbous' } },
  { event: 'note', createdAt: '2026-11-25T21:00:00Z', text: 'Tea again. Grateful for friends, laughed a lot!', context: { date: '2026-11-25 22:00:00', city: 'Lisbon', temperature: K(14), humidity: 75 } },
  { event: 'note', createdAt: '2026-11-26T23:30:00Z', text: 'Exhausted and anxious, could not sleep. Overwhelmed by work.', context: { date: '2026-11-27 00:30:00', city: 'Lisbon', temperature: K(11), humidity: 88, weatherDescription: 'rain' } },
  { event: 'note', createdAt: '2026-11-27T10:00:00Z', text: 'work work work. tired.', context: { date: '2026-11-27 11:00:00', city: 'Lisbon' } },
  { event: 'note', createdAt: '2026-11-27T12:00:00Z', text: 'still stressed about work', context: { date: '2026-11-27 13:00:00', city: 'Lisbon' } },
  { event: 'note', createdAt: '2026-11-27T15:00:00Z', text: 'work call went late, drained', context: { date: '2026-11-27 16:00:00', city: 'Lisbon' } },
  { event: 'emotional_checkin', createdAt: '2026-11-27T16:00:00Z', metadata: { emotionalState: 'stressed' } },
  { event: 'note', createdAt: '2026-11-27T17:00:00Z', text: 'my note\n\n📖 STORY · WEEK\nYou were radiant joyful happy great', context: {} },
  { event: 'note', createdAt: '2026-10-01T10:00:00Z', text: 'old entry outside the week, joyful', context: {} },
  { event: 'weather_update', createdAt: '2026-11-28T10:00:00Z', text: 'not a journal entry', context: {} },
]
const d = compressStory(entries, 'week', NOW)
t('window + journal filtering', () => {
  assert.equal(d.entryCount, 7)
  assert.equal(d.activeDays, 3, 'user-local day keys (26th 23:30Z is the 27th in Lisbon+1)')
  assert.equal(d.longestStreak, 2)
})
t('peaks', () => {
  assert.ok(d.high && /Grateful|tea/.test(d.high.excerpt), 'high is a bright entry')
  assert.ok(d.low && /Exhausted|drained|tired/.test(d.low.excerpt))
  assert.ok(!JSON.stringify(d).includes('radiant'), 'generated tail not re-ingested')
})
t('spike + rhythm + environment', () => {
  assert.equal(d.peakDay?.day, '2026-11-27')
  assert.equal(d.spike, true)
  assert.deepEqual(d.cities, ['Lisbon'])
  assert.equal(d.avgTempC, 13.7)
  assert.ok(d.moods.includes('stressed'))
  assert.ok(d.themes.includes('work'))
  assert.equal(d.shift.label, 'falling')
  assert.ok(d.followUp && d.followUp.length > 10)
})
t('renderers', () => {
  assert.match(renderDigestGrid(d), /ARCADE\s+LV\d/)
  assert.match(renderDigestNarrative(d), /^This week you wrote 7 entries/)
  const block = digestToPromptBlock(d)
  assert.match(block, /HIGH PEAK/)
  assert.ok(!block.includes('old entry'), 'out-of-window text never reaches the vendor')
})
t('empty period is graceful', () => {
  const e = compressStory([], 'day', NOW)
  assert.equal(e.entryCount, 0)
  assert.match(renderDigestNarrative(e), /still unwritten/)
  assert.equal(e.arcade.level, 1)
})
t('arcade rewards presence, caps volume', () => {
  const a = computeArcade({ cappedEntries: 7, activeDays: 7, longestStreak: 7, wordCount: 100000, hasLow: false })
  const b = computeArcade({ cappedEntries: 7, activeDays: 7, longestStreak: 7, wordCount: 700, hasLow: false })
  assert.ok(a.xp - b.xp <= 7 * 40, 'word XP capped')
  assert.ok(a.level >= 3)
})
t('negation flips valence', () => {
  assert.ok(scoreText('not happy') < 0)
  assert.ok(scoreText('not anxious') > 0)
  assert.ok(scoreText('could not sleep. Overwhelmed') < 0, 'negation does not cross sentence boundary')
  assert.ok(!/\."\./.test(renderDigestNarrative(d)), 'no doubled punctuation after quotes')
})

console.log(`\n${passed} passed`)
