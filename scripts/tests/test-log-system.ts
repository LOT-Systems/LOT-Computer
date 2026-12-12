/**
 * LOT SYSTEMS CORPORATION — Log entry system self-test
 * Run: npm run test:log-system
 * Exercises the pure modules behind /system, /story, /context, /rank.
 */
import assert from 'node:assert/strict'
import {
  detectTriggers,
  detectNewTriggers,
  COMMANDS,
  ARG_TRIGGERS,
  formatSystemHelp,
} from '../../src/client/utils/logTriggers.ts'
import {
  parseStoryHorizon,
  compressLogs,
  computeArcade,
  detectSignalShift,
  cleanJournalText,
  sampleEvenly,
  formatDigest,
  levelForXp,
  xpForLevel,
  arcadeBar,
} from '../../src/shared/utils/logCompression.ts'

let passed = 0
const t = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log(`  PASS  ${name}`) }
  catch (e) { console.error(`  FAIL  ${name}`); throw e }
}
const NOW = new Date('2026-12-12T21:00:00Z')
const DAY = 86400000
const at = (daysAgo: number, h = 0) => new Date(NOW.getTime() - daysAgo * DAY - h * 3600000)
const note = (daysAgo: number, text = 'Walked by the river, felt clear.', ctx: any = {}) =>
  ({ event: 'note', text, createdAt: at(daysAgo, 1), context: ctx, metadata: {} })
const mood = (daysAgo: number, emotionalState: string) =>
  ({ event: 'emotional_checkin', text: null, createdAt: at(daysAgo, 2), context: {}, metadata: { emotionalState } })

console.log('LOG SYSTEM SELF-TEST')

t('every /system command is detectable', () => {
  for (const c of COMMANDS) {
    const cmd = c.usage.split(' ')[0]
    assert.ok(detectTriggers(cmd).length > 0, `${cmd} not detected`)
  }
})
t('/system help lists /story horizons and /rank', () => {
  const h = formatSystemHelp()
  for (const s of ['/story week', '/story month', '/story year', '/rank', '/context', 'ARCADE']) assert.ok(h.includes(s), s)
})
t('help command lines split on 2+ spaces', () => {
  for (const line of formatSystemHelp().split('\n').filter(l => l.startsWith('/'))) {
    assert.ok(line.search(/\s{2,}/) > 0, line)
  }
})
t('/story and /qi are argument triggers', () => {
  assert.ok(ARG_TRIGGERS.has('story-mode') && ARG_TRIGGERS.has('qi-rfi'))
})
t('/context, /now, /rank, /xp detected; /ranking is not', () => {
  assert.deepEqual(detectTriggers('/context'), ['context-snapshot'])
  assert.deepEqual(detectTriggers('/now'), ['context-snapshot'])
  assert.deepEqual(detectTriggers('/rank'), ['arcade-rank'])
  assert.deepEqual(detectTriggers('/xp'), ['arcade-rank'])
  assert.deepEqual(detectTriggers('/ranking'), [])
})
t('detectNewTriggers fires once per appearance', () => {
  assert.deepEqual(detectNewTriggers('/story week', '/story'), [])
  assert.deepEqual(detectNewTriggers('hello /story', 'hello'), ['story-mode'])
})
t('parseStoryHorizon', () => {
  assert.equal(parseStoryHorizon('/story'), 'day')
  assert.equal(parseStoryHorizon('today /story week'), 'week')
  assert.equal(parseStoryHorizon('/story w'), 'week')
  assert.equal(parseStoryHorizon('/STORY Month'), 'month')
  assert.equal(parseStoryHorizon('/story 2026'), 'year')
  assert.equal(parseStoryHorizon('/story banana'), 'day')
})
t('cleanJournalText strips commands and generated blocks', () => {
  assert.equal(cleanJournalText('long day /story week\n\n📖 You walked...'), 'long day')
})
t('sampleEvenly keeps first and last', () => {
  assert.deepEqual(sampleEvenly([1, 2, 3, 4, 5, 6, 7, 8, 9], 3), [1, 5, 9])
  assert.deepEqual(sampleEvenly([1, 2], 5), [1, 2])
})
t('compressLogs windows by horizon and finds peaks', () => {
  const logs = [
    note(0, 'Today was heavy.', { city: 'Los Angeles', temperature: 293.15, astroMoonPhase: 'Waxing Crescent' }),
    note(3), note(5), note(20), note(200),
    mood(0, 'exhausted'), mood(4, 'grateful'), mood(40, 'calm'),
    { event: 'note', text: '/rank', createdAt: at(0), context: {}, metadata: {} },
  ]
  const day = compressLogs(logs as any, 'day', NOW)
  assert.equal(day.journalEntries, 1)
  const week = compressLogs(logs as any, 'week', NOW)
  assert.equal(week.journalEntries, 3)
  assert.equal(week.peaks.high?.mood, 'grateful')
  assert.equal(week.peaks.low?.mood, 'exhausted')
  assert.deepEqual(week.context.cities, ['Los Angeles'])
  assert.equal(week.context.avgTempC, 20)
  assert.equal(compressLogs(logs as any, 'year', NOW).journalEntries, 5)
  assert.ok(formatDigest(week).includes('HIGH PEAK'))
})
t('detectSignalShift spike / drop / insufficient', () => {
  const base = [8, 10, 12, 15, 18, 22].map(d => note(d))
  assert.equal(detectSignalShift(base, NOW), 'drop')
  const spike = [...base, ...[0, 1, 1, 2, 3, 4, 5].map(d => note(d))]
  assert.equal(detectSignalShift(spike, NOW), 'spike')
  assert.equal(detectSignalShift([note(1)], NOW), 'insufficient')
})
t('level curve is monotonic and consistent', () => {
  for (let l = 1; l < 40; l++) {
    assert.ok(xpForLevel(l + 1) > xpForLevel(l))
    assert.equal(levelForXp(xpForLevel(l)), l)
  }
})
t('computeArcade streak, cap and rank', () => {
  const logs = [0, 1, 2, 4].map(d => note(d, 'x'.repeat(200)))
  const a = computeArcade(logs as any, NOW)
  assert.equal(a.streak, 3)
  assert.equal(a.longestStreak, 3)
  assert.equal(a.journalDays, 4)
  assert.equal(a.xp, 4 * 15 + 3 * 5)
  assert.equal(a.rank, 'INITIATE')
  const grind = Array.from({ length: 50 }, () => note(0))
  assert.equal(computeArcade(grind as any, NOW).xp, 60 + 5) // daily cap + 1-day streak
})
t('arcadeBar', () => {
  assert.equal(arcadeBar(0.5), '▓▓▓▓▓░░░░░')
  assert.equal(arcadeBar(2), '▓▓▓▓▓▓▓▓▓▓')
})

console.log(`\n${passed} PASSED · 0 FAILED`)
