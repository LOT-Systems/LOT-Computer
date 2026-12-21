/**
 * Log entry system tests — commands, journal cleanup and story compression.
 * No database, network or AI engine needed. Run: yarn test:log
 */
import assert from 'node:assert/strict'
import { detectNewTriggers } from '../../src/client/utils/logTriggers'
import {
  LOG_COMMANDS,
  getCommandDirectory,
  isCommandOnly,
  operatorText,
  parseQiCommand,
  parseStoryCommand,
} from '../../src/shared/utils/log-commands'
import {
  buildFollowUp,
  buildStoryPrompt,
  compressLogs,
  countStreak,
  renderLocalStory,
  type StoryLog,
} from '../../src/server/utils/story'

let passed = 0
function test(name: string, fn: () => void) {
  fn()
  passed++
  console.log(`PASS  ${name}`)
}

const NOW = new Date('2026-12-21T12:00:00Z')
const ago = (hours: number) => new Date(NOW.getTime() - hours * 3600_000)
const log = (event: string, hours: number, extra: Partial<StoryLog> = {}): StoryLog => ({
  event, text: null, metadata: {}, context: {}, createdAt: ago(hours), ...extra,
})
const mood = (state: string, hours: number, metadata = {}) =>
  log('emotional_checkin', hours, { metadata: { emotionalState: state, ...metadata } })
const digest = (logs: StoryLog[], period: 'day' | 'week' | 'month' | 'year' = 'week') =>
  compressLogs(logs, period, { now: NOW, timeZone: 'UTC' })

// --- Commands --------------------------------------------------------------

test('every keyword fires its own command and only that one', () => {
  for (const command of LOG_COMMANDS) {
    for (const keyword of command.keywords) {
      assert.deepEqual(detectNewTriggers(`/${keyword}`, ''), [command.trigger], keyword)
    }
  }
})

test('/system lists every typed command', () => {
  const listed = getCommandDirectory().flatMap((g) => g.commands).map((c) => c.usage.split(' ')[0])
  const typed = LOG_COMMANDS.filter((c) => c.keywords.length).map((c) => `/${c.keywords[0]}`)
  assert.deepEqual([...listed].sort(), [...typed].sort())
})

test('/story reads its period and defaults to week', () => {
  assert.equal(parseStoryCommand('/story'), 'week')
  assert.equal(parseStoryCommand('/story day'), 'day')
  assert.equal(parseStoryCommand('/STORY Today'), 'day')
  assert.equal(parseStoryCommand('Long walk.\n/story month'), 'month')
  assert.equal(parseStoryCommand('/story year\nmore'), 'year')
  assert.equal(parseStoryCommand('/storyteller'), null)
  assert.equal(parseStoryCommand('my story day'), null)
})

test('/qi waits for a question', () => {
  assert.equal(parseQiCommand('/qi'), null)
  assert.equal(parseQiCommand('/qi '), null)
  assert.equal(parseQiCommand('/qi why am I tired?'), 'why am I tired?')
})

test('command-only entries are recognised', () => {
  for (const t of ['/system', ' /story month ', '/qi how was my week', '/system\n/radio']) {
    assert.equal(isCommandOnly(t), true, t)
  }
  for (const t of ['', 'Slept well', 'Slept well /story', '/story about my father', 'and/or', '/systematic']) {
    assert.equal(isCommandOnly(t), false, t)
  }
})

test('operatorText removes commands and machine output, keeps the words', () => {
  assert.equal(operatorText('Slept well.\n/story\n\n📖 You slept.\n\nAnd rose.'), 'Slept well.')
  assert.equal(operatorText('Hard day\n\n🕯️ Psalm 46:10 — Be still.\n\nBetter now'), 'Hard day\n\nBetter now')
  assert.equal(operatorText('📖 Read Dune tonight'), '📖 Read Dune tonight')
  assert.equal(operatorText('and/or either/how'), 'and/or either/how')
  assert.equal(operatorText(null), '')
})

// --- Story -----------------------------------------------------------------

test('digest reads the events the app writes', () => {
  const d = digest([
    log('note', 5, { text: 'Walked by the river' }),
    log('note', 6, { text: '/system' }),
    log('note', 7, { text: '' }),
    log('answer', 8, { metadata: { question: 'Tea or coffee?', answer: 'Tea' } }),
    mood('calm', 9),
    log('self_care_complete', 30, { metadata: { action: 'Stretch' } }),
    log('plan_set', 31, { metadata: { intent: 'Rest' } }),
    log('note', 24 * 9, { text: 'Outside the week' }),
  ])
  assert.equal(d.signals, 5)
  assert.equal(d.activeDays, 2)
  assert.deepEqual(d.counts, { entries: 1, answers: 1, checkins: 1, care: 1, intentions: 1 })
})

test('peaks take the most intense check-in and the nearest written line', () => {
  const d = digest([
    mood('anxious', 50, { intensity: 9 }),
    log('note', 49, { text: 'The call went badly', context: { temperature: 285.15, city: 'Lisbon' } }),
    mood('tired', 5, { intensity: 3 }),
    mood('grateful', 4),
  ])
  assert.equal(d.low?.mood, 'anxious')
  assert.equal(d.low?.text, 'The call went badly')
  assert.equal(d.high?.mood, 'grateful')
  assert.match(buildFollowUp(d, 'UTC')!, /The call went badly/)
})

test('shift needs a baseline and a real change', () => {
  const before = [mood('calm', 200), mood('happy', 210), mood('grateful', 220)]
  const after = [mood('anxious', 20), mood('tired', 30)]
  assert.equal(digest([...before, ...after]).shift, 'dipped')
  assert.equal(digest(after).shift, null)
  assert.equal(compressLogs([...before, ...after], 'week', { now: NOW, hasBaseline: false }).shift, null)
})

test('an unusually long entry is a spike', () => {
  const short = [10, 20, 30].map((h) => log('note', h, { text: 'Short line today' }))
  const long = log('note', 15, { text: Array(90).fill('word').join(' ') })
  assert.ok(digest([...short, long]).spike)
  assert.equal(digest(short).spike, null)
})

test('streak counts local days and survives an empty today', () => {
  const note = (iso: string) => ({ ...log('note', 0, { text: 'x' }), createdAt: new Date(iso) })
  const run = [note('2026-12-20T10:00:00Z'), note('2026-12-19T10:00:00Z'), note('2026-12-17T10:00:00Z')]
  assert.equal(countStreak(run, NOW, 'UTC'), 2)
  assert.equal(countStreak([], NOW, 'UTC'), 0)
  // 23:30Z on the 20th is already the 21st in Tokyo
  assert.equal(countStreak([note('2026-12-20T23:30:00Z')], NOW, 'Asia/Tokyo'), 1)
})

test('a year of dense logs stays a bounded prompt', () => {
  const logs = Array.from({ length: 4000 }, (_, i) => log('note', i * 2, { text: 'A day in the life. '.repeat(40) }))
  assert.ok(buildStoryPrompt(digest(logs, 'year'), { timeZone: 'UTC' }).length < 14000)
})

test('the local story states only what is recorded', () => {
  assert.equal(
    renderLocalStory(digest([log('note', 5, { text: 'Walked by the river' })])),
    'Over the last 7 days you left 1 signal on 1 day: 1 journal entry. You wrote: “Walked by the river”'
  )
})

console.log(`\n${passed} tests passed`)
