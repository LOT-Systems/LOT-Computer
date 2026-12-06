/**
 * LOT SYSTEMS CORPORATION — Log command system + Story compression tests
 * Run: npx tsx scripts/tests/test-log-commands.ts
 */
import assert from 'node:assert/strict'
import {
  buildCompressionPacket, parseStoryHorizon, normalizeHorizon, levelForXp,
  rankForLevel, renderFallbackStory, renderPacketHeader, renderPacketForPrompt,
  cleanJournalText, xpFromEventCounts, classifyLog, textValence,
} from '../../src/server/utils/story-compression'
import {
  detectTriggers, detectNewTriggers, parseCommittedCommands,
  detectNewCommittedCommands, renderSystemHelp, SYSTEM_COMMANDS,
} from '../../src/client/utils/logTriggers'

let passed = 0
const t = (name: string, fn: () => void) => {
  try { fn(); passed++; console.log(`  PASS  ${name}`) }
  catch (e) { console.error(`  FAIL  ${name}\n`, e); process.exitCode = 1 }
}

const NOW = new Date('2026-12-06T12:00:00Z')
const H = 3600_000
let seq = 0
const mk = (hoursAgo: number, event: string, text: string | null = null, metadata: any = {}, context: any = {}) => ({
  id: `log-${++seq}`, userId: 'u1', event, text, metadata,
  context: { city: 'Brooklyn', temperature: 278.15, humidity: 60, weatherDescription: 'Clear', astroMoonPhase: 'Waxing', ...context },
  createdAt: new Date(NOW.getTime() - hoursAgo * H), updatedAt: new Date(NOW.getTime() - hoursAgo * H),
}) as any

console.log('\nSTORY COMPRESSION')
t('horizon parsing', () => {
  assert.equal(parseStoryHorizon('/story'), 'day')
  assert.equal(parseStoryHorizon('/story week'), 'week')
  assert.equal(parseStoryHorizon('hello\n/story m\n'), 'month')
  assert.equal(parseStoryHorizon('📖 year'), 'year')
  assert.equal(normalizeHorizon('bogus'), 'day')
  assert.equal(normalizeHorizon(undefined), 'day')
})
t('classification ignores machine output', () => {
  assert.equal(classifyLog({ event: 'generated_story', text: 'x' }), null)
  assert.equal(classifyLog({ event: 'note', text: '  ' }), null)
  assert.equal(classifyLog({ event: 'note', text: 'hi' }), 'journal')
  assert.equal(classifyLog({ event: 'widget_click', text: null }), 'snapshot')
})
t('text valence', () => {
  assert.ok(textValence('grateful and calm, walked in the sun') > 0)
  assert.ok(textValence('exhausted, anxious, could not sleep, insomnia') < 0)
  assert.equal(textValence('the table is brown'), 0)
})
t('cleanJournalText strips commands and machine blocks', () => {
  assert.equal(cleanJournalText('slept well /story week\n📖 You did things'), 'slept well')
})
t('empty history → zero packet + honest fallback', () => {
  const p = buildCompressionPacket([], 'week', NOW)
  assert.equal(p.counts.total, 0)
  assert.equal(p.peaks.high, null)
  assert.match(renderFallbackStory(p), /quiet/)
})
t('week packet: counts, context, peaks, follow-ups, arcade', () => {
  const logs = [
    mk(2, 'note', 'Grateful. Walked in the sun, felt calm and clear.'),
    mk(3, 'emotional_checkin', null, { emotionalState: 'peaceful' }),
    mk(50, 'note', 'Exhausted and anxious, insomnia again, everything heavy.'),
    mk(51, 'emotional_checkin', null, { emotionalState: 'overwhelmed' }),
    mk(52, 'self_care_complete'),
    mk(53, 'widget_click', null, {}, { city: 'Queens' }),
    mk(400, 'note', 'outside window — baseline only'),
    mk(10, 'generated_story', 'machine text'),
  ]
  const p = buildCompressionPacket(logs, 'week', NOW, { priorXp: 100 })
  assert.equal(p.counts.journal, 2)
  assert.equal(p.counts.mood, 2)
  assert.equal(p.counts.selfcare, 1)
  assert.equal(p.counts.snapshot, 1)
  assert.equal(p.counts.total, 6)
  assert.equal(p.context.cities[0], 'Brooklyn')
  assert.equal(p.context.tempMinC, 5)
  assert.ok(p.peaks.high && p.peaks.high.date === '2026-12-06')
  assert.ok(p.peaks.low && p.peaks.low.date === '2026-12-04')
  assert.equal(p.followUps.length, 1)
  assert.equal(p.followUps[0].reason, 'low-valence entry')
  assert.equal(p.arcade.windowXp, 10 * 2 + 5 * 2 + 6 + 1)
  assert.equal(p.arcade.totalXp, 137)
  assert.equal(p.arcade.level, levelForXp(137))
  const header = renderPacketHeader(p)
  assert.ok(header.some(l => l.startsWith('PEAK ▲')))
  assert.ok(header.some(l => l.startsWith('ARCADE')))
  const prompt = renderPacketForPrompt(p)
  assert.ok(!prompt.includes('machine text'))
  assert.ok(!prompt.includes('baseline only'))
  assert.match(renderFallbackStory(p), /heaviest/)
})
t('pattern change: journal spike vs previous window', () => {
  const logs = [
    ...[1, 2, 3, 4, 5, 6].map(h => mk(h, 'note', `entry ${h}`)),
    mk(30, 'note', 'yesterday a'), mk(31, 'note', 'yesterday b'),
  ]
  const p = buildCompressionPacket(logs, 'day', NOW)
  assert.ok(p.shifts.some(s => s.stream === 'journal' && s.direction === 'spike'))
})
t('arcade curve + ranks', () => {
  assert.equal(levelForXp(0), 1)
  assert.equal(levelForXp(25), 2)
  assert.equal(levelForXp(100), 3)
  assert.equal(rankForLevel(1), 'OBSERVER')
  assert.equal(rankForLevel(5), 'NAVIGATOR')
  assert.equal(rankForLevel(99), 'CHRONICLER')
  assert.equal(xpFromEventCounts({ note: 2, emotional_checkin: 1, generated_story: 9 }), 25)
})

console.log('\nLOG COMMAND SYSTEM')
t('/system fires instantly', () => {
  assert.deepEqual(detectNewTriggers('/system', '/syste'), ['system-help'])
})
t('/story no longer fires on keystroke', () => {
  assert.ok(!detectTriggers('/story').includes('story-mode'))
  assert.deepEqual(detectNewCommittedCommands('/story', ''), [])
  assert.deepEqual(detectNewCommittedCommands('/story wee', '/story we'), [])
})
t('/story commits on Enter with horizon', () => {
  assert.deepEqual(detectNewCommittedCommands('/story week\n', '/story week'), [{ trigger: 'story-mode', horizon: 'week' }])
  assert.deepEqual(detectNewCommittedCommands('note\n/story\n', 'note\n/story'), [{ trigger: 'story-mode', horizon: 'day' }])
  assert.deepEqual(parseCommittedCommands('/story y\n'), [{ trigger: 'story-mode', horizon: 'year' }])
})
t('appended story output does not re-fire', () => {
  const before = '/story month\n'
  const after = before + '\n\n📖 [MONTH] You walked a lot.'
  assert.deepEqual(detectNewCommittedCommands(after, before), [])
})
t('/qi commits on Enter with query', () => {
  assert.deepEqual(detectNewCommittedCommands('/qi why am I tired\n', '/qi why am I tired'), [{ trigger: 'qi-rfi', query: 'why am I tired' }])
  assert.deepEqual(parseCommittedCommands('/qi\n'), [])
})
t('consecutive commands both commit', () => {
  assert.equal(parseCommittedCommands('/story\n/story week\n').length, 2)
})
t('📖 emoji still instant', () => {
  assert.deepEqual(detectNewTriggers('📖', ''), ['story-mode'])
})
t('/system help is generated from the registry', () => {
  const help = renderSystemHelp().join('\n')
  for (const c of SYSTEM_COMMANDS) assert.ok(help.includes(c.cmd), c.cmd)
  assert.ok(help.includes('/story [day|week|month|year]'))
})

console.log(`\n${passed} passed${process.exitCode ? ' — FAILURES PRESENT' : ''}\n`)
