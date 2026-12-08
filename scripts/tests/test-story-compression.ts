/**
 * LOT® Story Compression + Log Arcade — deterministic self-test.
 * Run: npx tsx scripts/tests/test-story-compression.ts
 */
import assert from 'node:assert/strict'
import {
  parseStoryCommand,
  compressLogs,
  computeArcade,
  fallbackStory,
  renderPacketHeader,
  renderArcade,
  scoreValence,
  humanText,
  levelForXp,
} from '../../src/shared/utils/storyCompression'

const NOW = new Date('2026-12-08T20:00:00Z')
const at = (daysAgo: number, hour = 9) => {
  const d = new Date(NOW.getTime() - daysAgo * 86_400_000)
  d.setUTCHours(hour, 0, 0, 0)
  return d
}
const note = (daysAgo: number, text: string, hour = 9) => ({
  event: 'note', text, createdAt: at(daysAgo, hour),
  context: { temperature: 50, city: 'Brooklyn', weatherDescription: 'Clear sky', astroMoonPhase: 'Waxing Crescent' },
})

let pass = 0
const t = (name: string, fn: () => void) => { fn(); pass++; console.log(`  ✓ ${name}`) }

console.log('STORY COMPRESSION')
t('parse default scope = week', () => assert.deepEqual(parseStoryCommand('/story'), { scope: 'week', rest: '' }))
t('parse /story month', () => assert.equal(parseStoryCommand('rainy evening /story month').scope, 'month'))
t('parse alias today → day', () => assert.equal(parseStoryCommand('/story today').scope, 'day'))
t('parse keeps unknown arg as text', () => assert.deepEqual(parseStoryCommand('/story about mom'), { scope: 'week', rest: 'about mom' }))
t('valence positive', () => assert.ok(scoreValence('calm and grateful walk') > 0))
t('valence negation', () => assert.ok(scoreValence('not happy') < 0))
t('humanText strips commands + appended story', () =>
  assert.equal(humanText('slept well /story week\n\n📖 You had a week...'), 'slept well'))

const logs = [
  note(0, 'Grateful for a calm walk in the sun. Slept well.'),
  note(1, 'Tired and anxious about the launch. Heavy day.', 22),
  note(2, 'Launch prep again. Coffee and launch notes.'),
  note(3, 'Launch checklist done. Proud.'),
  note(9, 'Old entry outside the week.'),
  { event: 'emotional_checkin', text: '', createdAt: at(1), metadata: { emotionalState: 'anxious' } },
  { event: 'self_care_checkin', text: '', createdAt: at(2) },
  { event: 'note', text: '', createdAt: at(0) }, // empty note ignored
]
const week = compressLogs(logs as any, 'week', NOW)
t('week counts only window journal entries', () => assert.equal(week.entries, 4))
t('active days', () => assert.equal(week.activeDays, 4))
t('previous window counted', () => assert.equal(week.previousEntries, 1))
t('rhythm spike detected', () => assert.equal(week.rhythmShift, 'spike'))
t('theme "launch" surfaces', () => assert.ok(week.themes.includes('launch')))
t('high peak positive', () => assert.ok(week.highPeak && week.highPeak.text.startsWith('Grateful')))
t('low peak negative', () => assert.ok(week.lowPeak && week.lowPeak.text.startsWith('Tired')))
t('mood tally', () => assert.equal(week.moods.anxious, 1))
t('env temp °F→°C', () => assert.deepEqual(week.tempRangeC, [10, 10]))
t('self-care actions (check-ins count)', () => assert.equal(week.selfCareActions, 2))
t('header renders', () => assert.ok(renderPacketHeader(week)[0].includes('WEEK')))
t('fallback mentions peaks', () => assert.ok(fallbackStory(week).includes('high point')))
const empty = compressLogs([], 'day', NOW)
t('empty window fallback is gentle', () => assert.ok(fallbackStory(empty).includes('quiet')))

console.log('LOG ARCADE')
t('level curve', () => {
  assert.equal(levelForXp(0).level, 0)
  assert.equal(levelForXp(99).level, 0)
  assert.equal(levelForXp(100).level, 1)
  assert.equal(levelForXp(300).level, 2)
})
const spam = Array.from({ length: 50 }, () => note(0, 'x'))
t('daily XP cap (anti-grind)', () => assert.equal(computeArcade(spam as any, NOW).xp, 60))
const streakLogs = [0, 1, 2, 3].map(d => note(d, 'present'))
const a = computeArcade(streakLogs as any, NOW)
t('streak counted', () => assert.equal(a.streak, 4))
t('streak bonus applied', () => assert.equal(a.xp, 4 * 12 + (0 + 1 + 2 + 3) * 5))
t('quests: presence + snapshot + continuity done', () => {
  const done = a.quests.filter(q => q.done).map(q => q.id)
  assert.deepEqual(done, ['presence', 'snapshot', 'continuity'])
})
t('broken streak → 0, no penalty to XP', () => {
  const b = computeArcade([note(5, 'once')] as any, NOW)
  assert.equal(b.streak, 0)
  assert.equal(b.xp, 12)
})
t('arcade renders', () => assert.ok(renderArcade(a).some(l => l.startsWith('RANK'))))

console.log(`\n${pass} PASS · 0 FAIL`)
