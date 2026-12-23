/**
 * Log command registry + story compression — unit tests.
 * Runs against the server build, no database or AI key needed:
 *   yarn server:build && yarn test:log
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  LOG_COMMANDS, findArgumentCommands, isCommandLine, parseStoryPeriod, removeCommandLines,
} from '#shared/utils/log-commands'
import {
  buildStoryPrompt, cleanJournalText, cleanStory, composeFollowUp, composeLocalStory, compressLogs, sampleEvenly,
} from '#server/utils/log-story'

const NOW = Date.parse('2026-12-23T20:00:00Z')
const HOUR = 3600e3
const ago = (hours) => new Date(NOW - hours * HOUR)
const log = (event, hours, extra = {}) => ({ event, text: null, metadata: {}, context: {}, createdAt: ago(hours), ...extra })
const note = (hours, text, context = {}) => log('note', hours, { text, context })
const mood = (hours, emotionalState, extra = {}) =>
  log('emotional_checkin', hours, { metadata: { emotionalState, ...extra.metadata }, context: extra.context || {} })
const compress = (logs, period = 'week', timeZone = 'UTC') => compressLogs(logs, { period, now: NOW, timeZone })

test('registry: every keyword and emoji belongs to one command', () => {
  for (const field of ['keywords', 'emojis']) {
    const all = LOG_COMMANDS.flatMap((c) => c[field])
    assert.equal(new Set(all).size, all.length)
  }
})

test('arguments: period and question are read from their own line', () => {
  const [story] = findArgumentCommands('Slept well\n/story month')
  assert.equal(story.command.trigger, 'story-mode')
  assert.equal(parseStoryPeriod(story.argument), 'month')
  assert.equal(story.terminated, false)
  const [qi] = findArgumentCommands('/qi why am I tired\n')
  assert.equal(qi.argument, 'why am I tired')
  assert.equal(qi.terminated, true)
  assert.deepEqual(findArgumentCommands('/scan and /storytelling'), [])
  assert.equal(parseStoryPeriod('constructor'), null)
  assert.equal(parseStoryPeriod('today'), 'day')
})

test('stripping: commands go, the person’s words stay', () => {
  assert.equal(removeCommandLines('/story'), '')
  assert.equal(removeCommandLines('Long walk.\n/story week'), 'Long walk.')
  assert.equal(removeCommandLines('Long walk. \n\n'), 'Long walk. \n\n')
  assert.equal(removeCommandLines('/story about my walk'), '/story about my walk')
  assert.equal(removeCommandLines('/fasting feels good'), '/fasting feels good')
  assert.equal(removeCommandLines('/etc/hosts broke'), '/etc/hosts broke')
  assert.equal(removeCommandLines('/qi half a quest'), '/qi half a quest')
  assert.equal(removeCommandLines('/qi whole question\n'), '')
  assert.equal(removeCommandLines('/prayer\n\nQuiet now'), 'Quiet now')
  assert.equal(isCommandLine('/system'), true)
})

test('journal text: stories earlier versions appended are not read back', () => {
  const story = 'You moved through the week quietly. '.repeat(8)
  assert.equal(cleanJournalText(`Tired today.\n\n📖 ${story}`), 'Tired today.')
  assert.equal(cleanJournalText('/story\n\n📖 The system holds your data quietly. When the engine returns, your story will be here.'), '')
  assert.equal(cleanJournalText('Dinner idea: Lentil soup'), '')
  assert.equal(cleanJournalText('📖 Reading Dune tonight'), '📖 Reading Dune tonight')
  assert.equal(cleanJournalText('Hard day.\n\n🕯️ Psalm 46:10 — He says, "Be still."'), 'Hard day.')
})

test('regression: real event names reach the story', () => {
  const { signals, excerpts, answers } = compress([
    note(5, 'Walked by the river'),
    log('answer', 6, { metadata: { question: 'Morning drink?', answer: 'Green tea' } }),
    log('self_care_complete', 7, { metadata: { action: 'Stretch' } }),
    log('intention', 8, { metadata: { intention: 'Slow down' } }),
    mood(9, 'calm'),
  ])
  assert.equal(signals.total, 5)
  assert.deepEqual(signals.missing, [])
  assert.match(excerpts[0], /Walked by the river/)
  assert.match(answers[0], /Green tea/)
})

test('peaks: high and low days, with the conditions recorded at the time', () => {
  const cold = { temperature: 277.15, humidity: 81, city: 'Berlin' }
  const { signals } = compress([
    mood(100, 'grateful'), mood(50, 'overwhelmed', { context: cold }), note(49, 'Too many calls today'), mood(5, 'calm'),
  ])
  assert.equal(signals.high.mood, 'grateful')
  assert.equal(signals.low.mood, 'overwhelmed')
  assert.equal(signals.low.conditions, '4°C, 81%, Berlin')
  assert.equal(signals.low.excerpt, 'Too many calls today')
  assert.match(composeFollowUp(signals), /overwhelmed on Monday 21 December\. What helped/)
})

test('shift: compared with the period before, and only on enough readings', () => {
  const before = [200, 220, 240].map((h) => mood(h, 'exhausted'))
  const now = [10, 30, 50].map((h) => mood(h, 'grateful'))
  assert.equal(compress([...before, ...now]).signals.moodShift, 'lifted')
  assert.equal(compress([...before, now[0]]).signals.moodShift, null)
})

test('time: a note counts from when it was written, in local days', () => {
  const context = { date: '2026-12-23 09:00:00', timeZone: 'UTC' }
  // Row opened 9 days ago, first words written this morning.
  assert.equal(compress([note(216, 'Finally wrote', context)], 'day').signals.counts.journal, 1)
  const late = [mood(5.5, 'calm')] // 14:30Z is 23:30 in Tokyo; 15:30Z is the next day
  assert.match(compress(late, 'week', 'Asia/Tokyo').signals.high.label, /23 December/)
  assert.match(compress([mood(4.5, 'calm')], 'week', 'Asia/Tokyo').signals.high.label, /24 December/)
  assert.equal(compress(late, 'week', 'Not/AZone').signals.total, 1)
})

test('earlier stories feed the next one, except the last 12 hours', () => {
  const { previousStories, signals } = compress([
    log('lot_ai_story', 72, { text: 'Week 51. The system held.' }), log('generated_story', 2, { text: 'Just told' }), note(3, 'Hello'),
  ])
  assert.equal(previousStories.length, 1)
  assert.match(previousStories[0], /The system held/)
  assert.equal(signals.total, 1)
})

test('prompt stays bounded for a very full year', () => {
  const logs = Array.from({ length: 4000 }, (_, i) => note(i * 2, 'long entry '.repeat(200)))
  assert.ok(buildStoryPrompt(compress(logs, 'year'), { currentText: 'x'.repeat(3000) }).length < 12000)
  assert.deepEqual(sampleEvenly([1, 2, 3, 4, 5], 3), [1, 3, 5])
})

test('output: local story reads as sentences; unusable replies are refused', () => {
  const { signals } = compress([note(1, 'One'), mood(2, 'tired'), mood(3, 'tired')])
  const story = composeLocalStory(signals)
  assert.match(story, /^The last 7 days hold 1 journal entry and 2 mood check-ins\. You most often felt tired\./)
  assert.doesNotMatch(story, /undefined|null|NaN/)
  assert.equal(cleanStory('""'), null)
  assert.equal(cleanStory(undefined), null)
  assert.match(cleanStory('"You walked by the river and it was enough for the day."'), /^You.*day\.$/)
})

test('dominant mood: a tie or a single reading is not a pattern', () => {
  assert.equal(compress([mood(1, 'calm'), mood(2, 'tired')]).signals.dominantMood, null)
  assert.equal(compress([mood(1, 'calm')]).signals.dominantMood, null)
  assert.equal(compress([mood(1, 'calm'), mood(2, 'calm'), mood(3, 'tired')]).signals.dominantMood, 'calm')
})

test('build: the Log routes import modules that exist', async () => {
  // '#server/utils/x.js' resolves to x.js.js and only fails when called.
  const { readFile } = await import('node:fs/promises')
  const api = await readFile(new URL('../../dist/server/server/routes/api.js', import.meta.url), 'utf8')
  assert.doesNotMatch(api, /import\('#(server|shared)\/[^']+\.js'\)/)
})
