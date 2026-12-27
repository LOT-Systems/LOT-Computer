/**
 * Log entry system — command parsing, story compression, signal shift.
 *
 * Pure tests: no database, no network, no AI vendor, no prior build.
 *
 *   yarn test:log
 */
import assert from 'assert'
import {
  KEYWORD_TRIGGERS,
  LOG_COMMANDS,
  detectTriggers,
  parseQiQuery,
  parseStoryCommand,
} from '../../src/client/utils/logTriggers'
import {
  composeLocalStory,
  compressStory,
  detectShift,
  isStoryPeriod,
  operatorText,
  renderDigest,
  renderShiftForPrompt,
  sampleEvenly,
  toMoments,
} from '#server/utils/story-compression'

const NOW = new Date('2026-12-27T20:00:00Z')
const DAY = 86_400_000
let failed = 0

function test(name: string, fn: () => void) {
  try {
    fn()
    console.log(`PASS  ${name}`)
  } catch (error: any) {
    failed++
    console.log(`FAIL  ${name}\n      ${error.message}`)
  }
}

const row = (event: string, daysAgo: number, extra: Record<string, any> = {}): any => ({
  event,
  text: null,
  metadata: {},
  context: {},
  createdAt: new Date(NOW.getTime() - daysAgo * DAY),
  ...extra,
})
const note = (daysAgo: number, text: string, context = {}) => row('note', daysAgo, { text, context })
const mood = (daysAgo: number, emotionalState: string, extra = {}) =>
  row('emotional_checkin', daysAgo, { metadata: { emotionalState, ...extra } })
const words = (n: number) => Array(n).fill('word').join(' ')
const shiftOf = (rows: any[]) => detectShift(toMoments(rows), NOW)

// ── Commands ────────────────────────────────────────────────────────────────

test('/system lists every command that can be typed', () => {
  const listed = new Set(LOG_COMMANDS.map((c) => c.trigger))
  assert.deepStrictEqual(KEYWORD_TRIGGERS.filter((t) => !listed.has(t)), [])
})
test('every listed command triggers itself', () => {
  for (const c of LOG_COMMANDS) {
    assert.ok(detectTriggers(c.usage.split(' ')[0]).includes(c.trigger), c.usage)
  }
})
test('/story parses its period and defaults to week', () => {
  assert.strictEqual(parseStoryCommand('/story'), 'week')
  assert.strictEqual(parseStoryCommand('a walk\n/story month'), 'month')
  assert.strictEqual(parseStoryCommand('/STORY Today'), 'day')
  assert.strictEqual(parseStoryCommand('/story of my life'), 'week')
  assert.strictEqual(parseStoryCommand('/story week /story year'), 'year')
  assert.strictEqual(parseStoryCommand('📖'), 'week')
})
test('/story ignores ordinary text', () => {
  for (const t of ['', 'my story', '/storybook', 'https://x.com/story', '/story-time']) {
    assert.strictEqual(parseStoryCommand(t), null, t)
  }
})
test('/qi yields nothing until a question exists', () => {
  assert.strictEqual(parseQiQuery('/qi'), null)
  assert.strictEqual(parseQiQuery('/qi '), null)
  assert.strictEqual(parseQiQuery('/quiet night'), null)
  assert.strictEqual(parseQiQuery('/qi how do I sleep?\nmore'), 'how do I sleep?')
})

// ── What counts as the operator's text ──────────────────────────────────────

test('commands and machine text are not journal text', () => {
  const story = 'You walked by the river.\n\nIt was quiet.'
  assert.strictEqual(operatorText('/story month'), '')
  assert.strictEqual(operatorText(`Slept well.\n/story\n\n📖 ${story}`, [story]), 'Slept well.')
  assert.strictEqual(operatorText(`📖 ${story}\n\nWritten after.`, [story]), 'Written after.')
  assert.strictEqual(
    operatorText('Tired. /story\n\n📖 The system holds your data quietly. When the engine returns, your story will be here.'),
    'Tired.'
  )
})
test('paths, URLs and fractions survive', () => {
  for (const t of ['see https://a.b/story/1', 'and/or', '1/2 done', '/home/me']) {
    assert.strictEqual(operatorText(t), t)
  }
})

// ── Compression ─────────────────────────────────────────────────────────────

test('the real event names reach the story (regression)', () => {
  const d = compressStory(
    [
      note(1, 'Walked to the harbour.'),
      row('answer', 1, { metadata: { question: 'Tea or coffee?', answer: 'Tea' } }),
      mood(1, 'calm'),
      row('self_care_complete', 1, { metadata: { action: 'Stretch' } }),
      row('intention', 1, { metadata: { intention: 'Rest' } }),
    ],
    { period: 'week', now: NOW }
  )
  assert.deepStrictEqual(d.counts, { entries: 1, words: 4, answers: 1, checkins: 1, care: 1, intentions: 1 })
  const text = renderDigest(d)
  for (const s of ['Walked to the harbour.', 'Tea or coffee? — Tea', 'calm', 'Stretch', 'Rest']) {
    assert.ok(text.includes(s), s)
  }
})
test('period bounds the rows', () => {
  const rows = [note(0.5, 'a'), note(5, 'b'), note(20, 'c'), note(200, 'd'), note(400, 'e')]
  const count = (period: any) => compressStory(rows, { period, now: NOW }).counts.entries
  assert.deepStrictEqual(['day', 'week', 'month', 'year'].map(count), [1, 2, 3, 4])
})
test('days follow the operator time zone, and a bad zone does not throw', () => {
  const rows = [row('note', 0, { text: 'late', createdAt: new Date('2026-12-27T16:00:00Z') })]
  const day = (timeZone: any) => compressStory(rows, { period: 'week', now: NOW, timeZone }).moments[0].day
  assert.strictEqual(day('Asia/Tokyo'), '2026-12-28')
  assert.strictEqual(day('America/New_York'), '2026-12-27')
  assert.strictEqual(day('Not/AZone'), '2026-12-27')
  assert.strictEqual(day(null), '2026-12-27')
})
test('peaks carry the scene and the words of the day', () => {
  const context = { temperature: 285.15, weatherDescription: 'light rain', city: 'Lisbon', astroMoonPhase: 'Full Moon' }
  const d = compressStory(
    [
      { ...mood(2, 'grateful'), context },
      note(2, 'Dinner with my sister.'),
      mood(4, 'overwhelmed', { note: 'too many calls' }),
      mood(5, 'calm'),
    ],
    { period: 'week', now: NOW }
  )
  assert.strictEqual(d.high!.mood, 'grateful')
  assert.strictEqual(d.high!.note, 'Dinner with my sister.')
  assert.strictEqual(d.high!.scene, '12°C, light rain, Lisbon, Full Moon')
  assert.strictEqual(d.low!.mood, 'overwhelmed')
  assert.strictEqual(d.low!.note, 'too many calls')
})
test('no low peak is invented for a light week', () => {
  assert.strictEqual(compressStory([mood(1, 'calm')], { period: 'week', now: NOW }).low, null)
})
test('empty and malformed rows are dropped', () => {
  const d = compressStory(
    [note(1, ''), note(1, '/story'), row('answer', 1), row('emotional_checkin', 1), row('answer', 1, { metadata: null, context: null })],
    { period: 'week', now: NOW }
  )
  assert.strictEqual(d.moments.length, 0)
})
test('a full year stays within a bounded prompt and spans the year', () => {
  const rows = Array.from({ length: 2000 }, (_, i) => note((i % 364) + 0.1, `entry ${i} ${words(300)}`))
  const text = renderDigest(compressStory(rows, { period: 'year', now: NOW }))
  assert.ok(text.length < 8000, `${text.length} chars`)
  assert.deepStrictEqual(sampleEvenly([1, 2, 3, 4, 5, 6, 7], 3), [1, 4, 7])
})
test('the local story states only recorded facts', () => {
  const s = composeLocalStory(compressStory([note(1, 'Baked bread.'), mood(1, 'content')], { period: 'week', now: NOW }))
  assert.ok(s.startsWith('This week you wrote 1 entry and checked in 1 time.'), s)
  assert.ok(s.includes('"Baked bread."'), s)
  assert.ok(!/low point/.test(s), s)
})
test('period names are validated', () => {
  assert.ok(isStoryPeriod('year'))
  for (const x of ['decade', 'constructor', '', null, undefined, 7]) assert.ok(!isStoryPeriod(x))
})

// ── Signal shift ────────────────────────────────────────────────────────────

const steadyMoods = [5, 7, 9, 11, 13].map((d) => mood(d, 'calm'))
test('mood drop and rise', () => {
  assert.strictEqual(shiftOf([...steadyMoods, mood(1, 'exhausted'), mood(2, 'anxious')])!.kind, 'mood-drop')
  assert.strictEqual(
    shiftOf([...[5, 7, 9, 11].map((d) => mood(d, 'tired')), mood(1, 'hopeful'), mood(2, 'calm')])!.kind,
    'mood-rise'
  )
})
test('one bad check-in, or a new operator, is not a shift', () => {
  assert.strictEqual(shiftOf([...steadyMoods, mood(1, 'exhausted')]), null)
  assert.strictEqual(shiftOf([mood(1, 'exhausted'), mood(2, 'anxious')]), null)
  assert.strictEqual(shiftOf([]), null)
})
test('journal spike is relative to the operator', () => {
  const usual = [4, 6, 8, 10].map((d) => note(d, words(20)))
  assert.strictEqual(shiftOf([...usual, note(1, words(120))])!.kind, 'journal-spike')
  assert.strictEqual(shiftOf([...[4, 6, 8, 10].map((d) => note(d, words(100))), note(1, words(120))]), null)
})
test('silence counts only after near-daily writing', () => {
  const daily = Array.from({ length: 12 }, (_, i) => note(i + 4, 'line'))
  assert.strictEqual(shiftOf(daily)!.kind, 'journal-silence')
  assert.strictEqual(shiftOf(daily.slice(0, 5)), null)
})
test('no shift adds nothing to the Memory prompt', () => {
  assert.strictEqual(renderShiftForPrompt(null), '')
})

console.log(failed ? `\n${failed} FAILED` : '\nALL PASSED')
process.exit(failed ? 1 : 0)
