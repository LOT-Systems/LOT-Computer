/**
 * LOT® Story Compression Engine — deterministic self-test.
 * Run: npx tsx scripts/tests/test-story-compression.ts
 */
import assert from 'node:assert/strict'
import {
  buildStoryPacket, parseStoryCommand, renderFallbackStory, renderStoryHeader,
  packetToPrompt, computeArcade, xpForLevel, normalizeHorizon,
} from '../../src/shared/utils/storyCompression'
import { renderSystemHelp, LOG_COMMANDS, detectTriggers } from '../../src/client/utils/logTriggers'

const now = new Date('2026-12-01T20:00:00Z')
const h = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3600e3)
const ctx = { city: 'Los Angeles', temperature: 290.15, weatherDescription: 'Clear Sky', astroMoonPhase: 'Waxing Gibbous', astroWesternZodiac: 'Sagittarius' }
const logs = [
  { event: 'note', text: 'Morning run by the ocean, felt light.', createdAt: h(2), context: ctx },
  { event: 'note', text: '/story', createdAt: h(1), context: ctx },                        // command-only → excluded
  { event: 'note', text: 'Long day at the studio. /qi why', createdAt: h(26), context: ctx },
  { event: 'note', text: 'Could not sleep.\n\n📖 old story text', createdAt: h(50), context: { ...ctx, city: 'Paris' } },
  { event: 'note', text: 'Ancient entry', createdAt: h(24 * 40), context: ctx },          // outside week
  { event: 'emotional_checkin', createdAt: h(3), metadata: { emotionalState: 'energized', intensity: 8 }, context: ctx },
  { event: 'emotional_checkin', createdAt: h(49), metadata: { emotionalState: 'exhausted', intensity: 7, note: 'no sleep' }, context: ctx },
  { event: 'self_care_complete', createdAt: h(5), context: ctx },
  { event: 'answer', createdAt: h(30), metadata: { question: 'What grounds you?', answer: 'Tea' } },
  { event: 'generated_story', text: 'prior', createdAt: h(4) },
]

let pass = 0
const t = (name: string, fn: () => void) => { fn(); pass++; console.log(`  ✓ ${name}`) }

console.log('LOT® STORY COMPRESSION — SELF-TEST')
t('parse: /story defaults to week', () => assert.deepEqual(parseStoryCommand('hello /story')?.horizon, 'week'))
t('parse: /story month explicit', () => { const c = parseStoryCommand('/story month')!; assert.equal(c.horizon, 'month'); assert.ok(c.explicit); assert.equal(c.logText, '') })
t('parse: /story y alias', () => assert.equal(parseStoryCommand('/story y')?.horizon, 'year'))
t('parse: free text kept', () => { const c = parseStoryCommand('/story about rain')!; assert.equal(c.horizon, 'week'); assert.equal(c.logText, 'about rain') })
t('parse: emoji 📖', () => assert.equal(parseStoryCommand('📖')?.key, 'story:week'))
t('parse: /storyline not a command', () => assert.equal(parseStoryCommand('/storyline'), null))
t('parse: none', () => assert.equal(parseStoryCommand('just a note'), null))
t('normalize: junk → week', () => assert.equal(normalizeHorizon('decade'), 'week'))

const week = buildStoryPacket(logs, 'week', { now })
t('week: narrative entries exclude commands + out-of-window', () => assert.equal(week.entries, 3))
t('week: check-ins + care + answers', () => { assert.equal(week.checkins, 2); assert.equal(week.selfCare, 1); assert.equal(week.answers.length, 1) })
t('week: peaks', () => { assert.equal(week.peaks.high?.mood, 'energized'); assert.equal(week.peaks.low?.mood, 'exhausted'); assert.equal(week.peaks.low?.note, 'no sleep') })
t('week: environment', () => { assert.equal(week.places[0], 'Los Angeles'); assert.deepEqual(week.tempRangeC, [17, 17]); assert.equal(week.zodiac, 'Sagittarius') })
t('week: excerpts strip appended stories + commands', () => {
  assert.ok(week.excerpts.every(e => !e.text.includes('📖') && !e.text.includes('/qi')))
})
t('week: streak', () => assert.equal(week.streakDays, 3))
t('week: signature', () => assert.equal(week.signature, 'LOT-STORY-W-20261201'))
const day = buildStoryPacket(logs, 'day', { now })
t('day: only last 24h', () => assert.equal(day.entries, 1))
t('deterministic', () => assert.deepEqual(buildStoryPacket(logs, 'week', { now }), week))
t('fallback story truthful', () => { const s = renderFallbackStory(week); assert.match(s, /3 entries/); assert.match(s, /energized/); assert.match(s, /exhausted/) })
t('fallback empty', () => assert.match(renderFallbackStory(buildStoryPacket([], 'year', { now })), /quiet this year/))
t('header has ARCADE row', () => assert.ok(renderStoryHeader(week).some(l => l.startsWith('ARCADE'))))
t('prompt carries packet', () => { const p = packetToPrompt(week, 'live'); assert.match(p, /PACKET LOT-STORY-W/); assert.match(p, /LOW 2026-11-29 exhausted/) })
t('arcade curve', () => { assert.equal(xpForLevel(1), 0); assert.equal(xpForLevel(2), 50); assert.equal(computeArcade(0).rank, 'RECRUIT'); assert.equal(computeArcade(49).level, 1); assert.equal(computeArcade(50).level, 2) })
t('arcade horizon xp', () => assert.equal(week.arcade.horizonXp, 3 * 10 + 2 * 5 + 8 + 6 + 3 * 3))
t('/system lists every trigger-bearing command', () => {
  const help = renderSystemHelp().join('\n')
  for (const c of LOG_COMMANDS) assert.ok(help.includes(c.command), c.command)
  assert.ok(help.includes('/story year'))
})
t('/system + /story detected', () => { assert.deepEqual(detectTriggers('/system'), ['system-help']); assert.deepEqual(detectTriggers('/story week'), ['story-mode']) })

console.log(`\n${pass} PASS · 0 FAIL`)
console.log('\n' + renderStoryHeader(week).join('\n'))
console.log('\n' + renderFallbackStory(week))
console.log('\n' + renderSystemHelp().join('\n'))
