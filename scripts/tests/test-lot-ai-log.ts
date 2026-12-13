/**
 * LOT SYSTEMS CORPORATION
 * LOT® AI — Log entry system test battery
 * Run: npx tsx scripts/tests/test-lot-ai-log.ts
 *
 * Covers: Story Compression Engine, Log Arcade, /system command registry.
 * Pure-module tests; no DB, no network, no AI vendor.
 */
import assert from 'node:assert/strict'
import {
  parseStoryPeriod, stripStoryCommand, compressLogs, renderPacketLines,
  packetToPromptBlock, fallbackStory, scoreText, periodWindow, type CompressibleLog,
} from '../../src/shared/utils/story-compression'
import { computeArcade, computeStreaks, levelSpan, rankForLevel, renderArcadeLines } from '../../src/shared/utils/log-arcade'
import { LOG_COMMANDS, buildSystemHelp, getTriggerRules, detectTriggers } from '../../src/client/utils/logTriggers'

let pass = 0
const t = (name: string, fn: () => void) => {
  try { fn(); pass++; console.log(`  ✓ ${name}`) }
  catch (e) { console.error(`  ✗ ${name}`); throw e }
}

const NOW = new Date('2026-12-13T21:00:00Z')
const K = (c: number) => c + 273.15
const at = (daysAgo: number, hour = 9) => {
  const d = new Date(NOW.getTime() - daysAgo * 86400000)
  d.setUTCHours(hour, 0, 0, 0)
  return d.toISOString()
}
const ctx = { temperature: K(4), humidity: 80, city: 'Brooklyn', weatherDescription: 'light snow', astroMoonPhase: 'Waxing Crescent' }

console.log('STORY COMPRESSION ENGINE')
t('parseStoryPeriod — aliases + default', () => {
  assert.equal(parseStoryPeriod('/story'), 'week')
  assert.equal(parseStoryPeriod('feeling ok /story month'), 'month')
  assert.equal(parseStoryPeriod('/story today'), 'day')
  assert.equal(parseStoryPeriod('/STORY Year'), 'year')
  assert.equal(parseStoryPeriod('/story banana'), 'week')
  assert.equal(parseStoryPeriod(''), 'week')
})
t('stripStoryCommand — removes command, period and marker only', () => {
  assert.equal(stripStoryCommand('slept well /story week 📖'), 'slept well')
  assert.equal(stripStoryCommand('/story'), '')
  assert.equal(stripStoryCommand('a /story monthly b'), 'a b')
})
t('scoreText — lexicon valence', () => {
  assert.equal(scoreText('calm and grateful'), 1)
  assert.equal(scoreText('tired, anxious'), -1)
  assert.equal(scoreText('the table'), null)
})
t('periodWindow — spans', () => {
  const w = periodWindow('week', NOW)
  assert.equal((w.to.getTime() - w.from.getTime()) / 86400000, 7)
})

const logs: CompressibleLog[] = [
  { event: 'note', text: 'Walk in the snow, calm and grateful', createdAt: at(1, 8), context: ctx },
  { event: 'note', text: 'Tired and anxious after the long meeting', createdAt: at(3, 20), context: ctx },
  { event: 'note', text: 'Morning pages. Coffee. Snow again.', createdAt: at(2, 7), context: ctx },
  { event: 'note', text: '/story week', createdAt: at(0, 21), context: ctx }, // command-only → ignored
  { event: 'note', text: '', createdAt: at(0, 10), context: ctx }, // empty → ignored
  { event: 'emotional_checkin', text: '', createdAt: at(1, 9), metadata: { emotionalState: 'peaceful' }, context: ctx },
  { event: 'emotional_checkin', text: '', createdAt: at(3, 21), metadata: { emotionalState: 'anxious' }, context: ctx },
  { event: 'self_care_complete', text: '', createdAt: at(2, 12), context: ctx },
  { event: 'note', text: 'Old entry outside window', createdAt: at(40, 9), context: ctx },
]

t('compressLogs — counts, window, context', () => {
  const p = compressLogs(logs, 'week', NOW)
  assert.equal(p.entries, 3)
  assert.equal(p.activeDays, 3)
  assert.equal(p.checkins, 2)
  assert.equal(p.selfCare, 1)
  assert.equal(p.context.avgTempC, 4)
  assert.equal(p.context.avgHumidity, 80)
  assert.deepEqual(p.context.cities, ['Brooklyn'])
  assert.equal(p.dominantDaypart, 'morning')
  assert.ok(p.themes.includes('snow'))
})
t('compressLogs — high + low peaks on distinct days', () => {
  const p = compressLogs(logs, 'week', NOW)
  const hi = p.peaks.find(x => x.kind === 'high')!
  const lo = p.peaks.find(x => x.kind === 'low')!
  assert.equal(hi.date, at(1).slice(0, 10))
  assert.equal(lo.date, at(3).slice(0, 10))
  assert.ok(hi.score > 0 && lo.score < 0)
})
t('compressLogs — month window picks up the 40d-old entry only for year', () => {
  assert.equal(compressLogs(logs, 'month', NOW).entries, 3)
  assert.equal(compressLogs(logs, 'year', NOW).entries, 4)
  assert.equal(compressLogs(logs, 'day', NOW).entries, 0)
})
t('compressLogs — spike detection (mean + 2σ)', () => {
  const many: CompressibleLog[] = []
  for (let d = 1; d <= 6; d++) many.push({ event: 'note', text: `entry ${d}`, createdAt: at(d) })
  for (let i = 0; i < 9; i++) many.push({ event: 'note', text: `burst ${i}`, createdAt: at(0, 10 + (i % 10)) })
  const p = compressLogs(many, 'week', NOW)
  assert.deepEqual(p.spikes, [at(0).slice(0, 10)])
})
t('render + prompt block + fallback are non-empty and identity-free', () => {
  const p = compressLogs(logs, 'week', NOW)
  const lines = renderPacketLines(p)
  assert.ok(lines[0].startsWith('PERIOD'))
  const block = packetToPromptBlock(p)
  assert.ok(block.includes('Brooklyn') && block.includes('PEAKS'))
  assert.ok(!/@/.test(block), 'no email-like tokens')
  assert.ok(fallbackStory(p).length > 40)
  assert.ok(fallbackStory(compressLogs([], 'day', NOW)).includes('quiet'))
})

console.log('LOG ARCADE')
t('streaks — current rests through today, longest run', () => {
  assert.deepEqual(computeStreaks(['2026-12-10', '2026-12-11', '2026-12-12'], '2026-12-13'), { current: 3, longest: 3 })
  assert.deepEqual(computeStreaks(['2026-12-01', '2026-12-02', '2026-12-13'], '2026-12-13'), { current: 1, longest: 2 })
  assert.deepEqual(computeStreaks([], '2026-12-13'), { current: 0, longest: 0 })
})
t('level curve + rank ladder', () => {
  assert.equal(levelSpan(1), 100)
  assert.equal(rankForLevel(1), 'SIGNAL')
  assert.equal(rankForLevel(5), 'OBSERVER')
  assert.equal(rankForLevel(60), 'ORACLE')
})
t('computeArcade — presence over volume (cap 3/day)', () => {
  const binge = computeArcade({ entries: 50, entryDays: ['2026-12-13'], checkins: 0, selfCare: 0, stories: 0, today: '2026-12-13' })
  const calm = computeArcade({ entries: 5, entryDays: ['2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'], checkins: 0, selfCare: 0, stories: 0, today: '2026-12-13' })
  assert.ok(calm.xp > binge.xp, `calm ${calm.xp} > binge ${binge.xp}`)
  assert.equal(binge.xp, 3 * 10 + 15 + 2)
})
t('computeArcade — level math + render', () => {
  const s = computeArcade({ entries: 0, entryDays: [], checkins: 0, selfCare: 0, stories: 12, today: '2026-12-13' }) // 240xp
  assert.equal(s.level, 3) // 100 + 125 = 225 → L3 with 15 left
  assert.equal(s.levelXp, 15)
  assert.equal(s.bar.length, 20)
  assert.ok(renderArcadeLines(s)[0].includes('SIGNAL · L3'))
})

console.log('/SYSTEM COMMAND REGISTRY')
t('every keyword trigger is documented in /system (except emoji-only)', () => {
  const documented = new Set(LOG_COMMANDS.map(c => c.trigger))
  for (const r of getTriggerRules()) {
    if (r.keywords.length === 0) continue
    assert.ok(documented.has(r.trigger), `undocumented trigger: ${r.trigger}`)
  }
})
t('every documented usage parses to its trigger', () => {
  for (const c of LOG_COMMANDS) {
    const bare = c.usage.split(' ')[0]
    assert.ok(detectTriggers(bare).includes(c.trigger), `${bare} → ${c.trigger}`)
  }
})
t('help screen lists /system and /story with period args', () => {
  const help = buildSystemHelp()
  assert.ok(help.includes('/story [day|week|month|year]'))
  assert.ok(help.split('\n').some(l => l.startsWith('/system')))
  assert.ok(help.split('\n').some(l => l.startsWith('/arcade')))
  for (const l of help.split('\n').filter(l => l.startsWith('/'))) assert.ok(/\s{2,}/.test(l), `separator: ${l}`)
})

console.log(`\nALL GREEN — ${pass} checks passed`)
