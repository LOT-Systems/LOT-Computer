/**
 * LOT SYSTEMS CORPORATION
 * Log Command System + Story Compression Engine — self-test.
 * Run: yarn test:log-commands
 * Doc: docs/technical/LOG_COMMAND_SYSTEM.md
 */
import assert from 'node:assert/strict'
import {
  detectTriggers,
  LOG_COMMANDS,
  buildSystemHelp,
  type LogTrigger,
} from '../../src/client/utils/logTriggers'
import {
  compressNarrative,
  parseStoryScope,
  cleanJournalText,
  fallbackStory,
  frameHeader,
  frameToPromptBlock,
  computeArcade,
  type CompressibleLog,
} from '../../src/shared/utils/story-compression'

let passed = 0
const t = (name: string, fn: () => void) => {
  fn()
  passed++
  console.log(`  ✓ ${name}`)
}

console.log('LCR — Log Command Registry')
t('every registry command fires its declared trigger', () => {
  for (const c of LOG_COMMANDS) {
    const token = c.usage.split(' ')[0]
    assert.ok(detectTriggers(`${token} `).includes(c.trigger), `${token} → ${c.trigger}`)
  }
})
t('every user-facing trigger is documented in /system', () => {
  const undocumented: LogTrigger[] = ['cohort-support'] // emoji-only, intentionally hidden
  const all: LogTrigger[] = [
    'toggle-synth', 'ai-scan', 'silent-mode', 'breathe', 'force-fast', 'radio-toggle',
    'night-mode', 'prayer-mode', 'freeze-widgets', 'cohort-support', 'qos-report',
    'assembly-check', 'phys-report', 'sil-check', 'qi-rfi', 'system-help', 'story-mode', 'how-checkin',
  ]
  const documented = new Set(LOG_COMMANDS.map(c => c.trigger))
  for (const tr of all) if (!undocumented.includes(tr)) assert.ok(documented.has(tr), `missing ${tr}`)
})
t('/system help lists /story with scope usage', () => {
  const help = buildSystemHelp().join('\n')
  assert.match(help, /\/story \[day\|week\|month\|year\]/)
  assert.match(help, /\/system/)
})
t('/story with scope arg still fires story-mode only once', () => {
  assert.deepEqual(detectTriggers('/story month').filter(x => x === 'story-mode').length, 1)
  assert.ok(!detectTriggers('/storyline').includes('story-mode'))
})

console.log('SCE — Story Compression Engine')
t('parseStoryScope', () => {
  assert.equal(parseStoryScope('/story'), 'week')
  assert.equal(parseStoryScope('/story day'), 'day')
  assert.equal(parseStoryScope('/story today'), 'day')
  assert.equal(parseStoryScope('hello /story YEAR'), 'year')
  assert.equal(parseStoryScope('/story month please'), 'month')
})
t('cleanJournalText strips commands and generated blocks', () => {
  assert.equal(cleanJournalText('walked by the river /story week\n\n📖 You walked...'), 'walked by the river')
  assert.equal(cleanJournalText('/system'), '')
})

const now = new Date('2026-12-20T20:00:00')
const h = (daysAgo: number, hour: number) => {
  const d = new Date(now)
  d.setDate(d.getDate() - daysAgo)
  d.setHours(hour, 0, 0, 0)
  return d
}
const K = (c: number) => c + 273.15
const logs: CompressibleLog[] = [
  { event: 'note', text: 'Morning coffee, quiet street', createdAt: h(0, 8), context: { city: 'Los Angeles', temperature: K(18), humidity: 40, astroMoonPhase: 'Waxing Crescent' } },
  { event: 'note', text: 'Long call, felt heavy afterwards', createdAt: h(1, 21), context: { city: 'Los Angeles', temperature: K(14), humidity: 60 } },
  { event: 'emotional_checkin', metadata: { emotionalState: 'overwhelmed', intensity: 9 }, createdAt: h(1, 22), context: {} },
  { event: 'note', text: 'Swim at dawn', createdAt: h(2, 6), context: { city: 'Malibu', temperature: K(16) } },
  { event: 'emotional_checkin', metadata: { emotionalState: 'grateful', intensity: 8 }, createdAt: h(2, 7), context: {} },
  { event: 'emotional_checkin', metadata: { emotionalState: 'grateful', intensity: 5 }, createdAt: h(3, 9), context: {} },
  { event: 'memory_answer', metadata: { question: 'What did you eat?', option: 'Soup' }, createdAt: h(3, 13), context: {} },
  { event: 'note', text: 'old entry outside week', createdAt: h(20, 10), context: {} },
  { event: 'chat_message', text: 'ignored', createdAt: h(0, 9), context: {} },
  { event: 'note', text: '/system', createdAt: h(0, 10), context: {} },
]

t('week window counts and context aggregates', () => {
  const f = compressNarrative(logs, 'week', now)
  assert.equal(f.entries, 3)
  assert.equal(f.checkins, 3)
  assert.equal(f.selfCare, 1)
  assert.equal(f.activeDays, 4)
  assert.equal(f.streakDays, 3)
  assert.equal(f.dominantMood, 'grateful')
  assert.equal(f.avgTempC, 16)
  assert.equal(f.avgHumidity, 50)
  assert.deepEqual(f.places, ['Los Angeles', 'Malibu'])
  assert.deepEqual(f.moonPhases, ['Waxing Crescent'])
})
t('peaks: high = grateful, low = overwhelmed with nearby excerpt', () => {
  const f = compressNarrative(logs, 'week', now)
  const hi = f.peaks.find(p => p.kind === 'high')!
  const lo = f.peaks.find(p => p.kind === 'low')!
  assert.equal(hi.label, 'GRATEFUL')
  assert.equal(hi.excerpt, 'Swim at dawn')
  assert.equal(lo.label, 'OVERWHELMED')
  assert.equal(lo.excerpt, 'Long call, felt heavy afterwards')
})
t('day window is a rolling 24h', () => {
  const f = compressNarrative(logs, 'day', now)
  assert.equal(f.entries, 2) // today 08:00 + yesterday 21:00
  assert.equal(f.dominantBand, 'morning')
})
t('month window includes older entry', () => {
  assert.equal(compressNarrative(logs, 'month', now).entries, 4)
})
t('arcade ladder is monotonic and attention-based', () => {
  assert.equal(computeArcade({ entries: 0, words: 0, checkins: 0, selfCare: 0, streakDays: 0 }).rank, 'SIGNAL')
  const a = computeArcade({ entries: 30, words: 3000, checkins: 10, selfCare: 10, streakDays: 7 })
  assert.equal(a.rank, 'NARRATOR')
  assert.ok(a.xpToNext > 0)
})
t('fallback + header + prompt block render', () => {
  const f = compressNarrative(logs, 'week', now)
  assert.match(fallbackStory(f), /This week you came back 4 days/)
  assert.match(frameHeader(f), /^WEEK · 3 ENTRIES · 4D ACTIVE · STREAK 3D · GRATEFUL · /)
  assert.match(frameToPromptBlock(f), /PEAKS:\n- HIGH/)
  assert.match(fallbackStory(compressNarrative([], 'day', now)), /Nothing recorded today/)
})

console.log(`\n${passed} checks passed`)
