/**
 * LOT SYSTEMS CORPORATION — Log command system verification
 *
 * Covers: /system registry, /story period parsing, story compression
 * (window, peaks, shift, sampling), and Arcade rank (/level).
 *
 * Run: yarn test:log-commands
 */

import assert from 'node:assert/strict'
import {
  detectTriggers,
  buildSystemHelp,
  auditCommandRegistry,
  parseStoryPeriod,
  stripStoryCommand,
} from '../../src/client/utils/logTriggers'
import { computeArcadeRank, xpBar, formatArcadeRank } from '../../src/client/utils/arcade'
import {
  compressStoryWindow,
  evenSample,
  normalizePeriod,
  renderStoryDataBlock,
  buildStorySystemPrompt,
  contextStamp,
  type StoryLogRow,
} from '../../src/server/utils/story-compression'

let passed = 0
function t(name: string, fn: () => void) {
  fn()
  passed++
  console.log(`  ✓ ${name}`)
}

console.log('LOG COMMANDS')

t('/system detected', () => assert.deepEqual(detectTriggers('/system'), ['system-help']))
t('/story week detected as story-mode', () => assert.ok(detectTriggers('/story week').includes('story-mode')))
t('/level detected', () => assert.ok(detectTriggers('/level').includes('arcade-level')))
t('/levelup does not fire /level', () => assert.ok(!detectTriggers('/levelup').includes('arcade-level')))
t('registry has no undocumented or orphaned triggers', () =>
  assert.deepEqual(auditCommandRegistry(), { undocumented: [], orphaned: [] }))
t('help screen lists every group + /story variants', () => {
  const help = buildSystemHelp()
  for (const g of ['NARRATIVE', 'ENGINE', 'RITUAL', 'ARCADE', 'INTERFACE']) assert.ok(help.includes(g), g)
  for (const c of ['/story ', '/story week', '/story month', '/story year', '/level', '/system'])
    assert.ok(help.some(l => l.startsWith(c)), c)
  // renderer splits usage/desc on 2+ spaces
  for (const l of help.filter(x => x.startsWith('/'))) assert.match(l, /\S\s{2,}\S/)
})

t('period parse', () => {
  assert.equal(parseStoryPeriod('/story'), 'day')
  assert.equal(parseStoryPeriod('felt good /story week'), 'week')
  assert.equal(parseStoryPeriod('/story M'), 'month')
  assert.equal(parseStoryPeriod('/story 365d'), 'year')
  assert.equal(parseStoryPeriod('/story banana'), 'day')
  assert.equal(parseStoryPeriod('no command'), 'day')
})
t('strip story command keeps user text', () => {
  assert.equal(stripStoryCommand('long walk 📖 /story week'), 'long walk')
  assert.equal(stripStoryCommand('/story'), '')
  assert.equal(stripStoryCommand('/story weekend plans'), 'weekend plans')
})

console.log('STORY COMPRESSION')

const NOW = new Date('2026-12-11T12:00:00Z')
const day = (n: number, h = 9) => new Date(NOW.getTime() - n * 86400000 + (h - 12) * 3600000)
const rows: StoryLogRow[] = [
  { event: 'note', text: 'Ocean walk, cold wind', createdAt: day(0), context: { city: 'Lisbon', temperature: 288.15 } },
  { event: 'note', text: 'Slept badly', createdAt: day(3) },
  { event: 'note', text: 'Old entry', createdAt: day(40) },
  { event: 'emotional_checkin', createdAt: day(6), metadata: { emotionalState: 'exhausted', intensity: 8, note: 'deadline' } },
  { event: 'emotional_checkin', createdAt: day(5), metadata: { emotionalState: 'tired' } },
  { event: 'emotional_checkin', createdAt: day(2), metadata: { emotionalState: 'calm' } },
  { event: 'emotional_checkin', createdAt: day(1), metadata: { emotionalState: 'grateful', intensity: 9 } },
  { event: 'memory_answer', createdAt: day(1), metadata: { question: 'Tea or coffee?', option: 'Tea' } },
  { event: 'generated_story', text: 'should be ignored', createdAt: day(0) },
]

t('normalizePeriod rejects garbage', () => {
  assert.equal(normalizePeriod('week'), 'week')
  assert.equal(normalizePeriod('DROP TABLE'), 'day')
  assert.equal(normalizePeriod(undefined), 'day')
})
t('context stamp converts Kelvin', () => assert.equal(contextStamp(rows[0]), '12-11 · Lisbon 15°C'))
t('evenSample keeps ends', () => {
  assert.deepEqual(evenSample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 3), [1, 6, 10])
  assert.deepEqual(evenSample([1, 2], 5), [1, 2])
})
t('day window: only today', () => {
  const c = compressStoryWindow(rows, 'day', NOW)
  assert.equal(c.entries, 1)
  assert.equal(c.journal.length, 1)
  assert.ok(c.journal[0].includes('Lisbon'))
})
t('week window: journal (note events!) + peaks + rising shift', () => {
  const c = compressStoryWindow(rows, 'week', NOW)
  assert.equal(c.entries, 2, 'note events must be counted as journal')
  assert.equal(c.high?.mood, 'GRATEFUL')
  assert.equal(c.low?.mood, 'EXHAUSTED')
  assert.equal(c.low?.note, 'deadline')
  assert.equal(c.shift?.direction, 'RISING')
  assert.ok(c.journal[0].includes('Slept badly'), 'chronological order')
  assert.deepEqual(c.selfCare, ['Tea or coffee?: Tea'])
  assert.equal(c.activeDays, 6)
})
t('month window includes nothing older than 30d', () => {
  const c = compressStoryWindow(rows, 'month', NOW)
  assert.ok(!c.journal.some(j => j.includes('Old entry')))
  assert.ok(compressStoryWindow(rows, 'year', NOW).journal.some(j => j.includes('Old entry')))
})
t('empty window renders safely', () => {
  const c = compressStoryWindow([], 'year', NOW)
  assert.equal(c.high, null)
  assert.equal(c.shift, null)
  const block = renderStoryDataBlock(c, '', '')
  assert.ok(block.includes('NO DATA') && block.includes('(none)'))
})
t('system prompt scales by period', () => {
  assert.ok(buildStorySystemPrompt('day').includes('80-150'))
  assert.ok(buildStorySystemPrompt('year').includes('last 365 days'))
})

console.log('ARCADE RANK')

t('zero badges = R0 SIGNAL', () => {
  const r = computeArcadeRank([])
  assert.equal(r.code, 'R0')
  assert.equal(r.xpToNext, 50)
})
t('rarity weighting', () => {
  const r = computeArcadeRank(['mythic', 'rare', 'common'])
  assert.equal(r.xp, 1070)
  assert.equal(r.name, 'PILOT')
})
t('max rank caps', () => {
  const r = computeArcadeRank(Array(20).fill('cosmic'))
  assert.equal(r.code, 'R7')
  assert.equal(r.nextName, null)
  assert.equal(r.progress, 1)
})
t('xp bar', () => assert.equal(xpBar(0.3), '▓▓▓░░░░░░░'))
t('readout is data-only', () => {
  const lines = formatArcadeRank(computeArcadeRank(['epic']), 843)
  assert.ok(lines[0].startsWith('RANK'))
  assert.ok(lines.some(l => l.includes('1/843')))
})

console.log(`\n${passed} passed`)
