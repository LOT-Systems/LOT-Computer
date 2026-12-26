/**
 * LOG ENTRY SYSTEM — commands and story compression.
 * Run: yarn test:log   (no database, no network)
 */
import assert from 'node:assert/strict'
import {
  LOG_COMMANDS,
  detectNewTriggers,
  detectTriggers,
  isCommandOnly,
  isNewStoryCommand,
  readQiQuery,
  readStoryCommand,
  stripCommands,
} from '../../src/shared/utils/log-commands'
import {
  buildStoryPrompt,
  composeStory,
  compressLogs,
  formatStoryEntry,
  isEmptyDigest,
  type StoryLog,
} from '../../src/shared/utils/story-compression'

let failed = 0
function test(name: string, run: () => void) {
  try {
    run()
    console.log(`PASS  ${name}`)
  } catch (error: any) {
    failed++
    console.error(`FAIL  ${name}\n      ${error.message}`)
  }
}

const now = new Date('2026-12-26T20:00:00Z')
const ago = (days: number) => new Date(now.getTime() - days * 86_400_000)
const note = (days: number, text: string): StoryLog => ({ event: 'note', text, createdAt: ago(days) })
const mood = (days: number, emotionalState: string, intensity = 5, context = {}): StoryLog => ({
  event: 'emotional_checkin', text: '', metadata: { emotionalState, intensity }, context, createdAt: ago(days),
})
const week = (logs: StoryLog[], extra = {}) => compressLogs(logs, { period: 'week', now, ...extra })

/** Types `text` one character at a time; returns every story request made. */
function type(text: string, from = '') {
  let last = readStoryCommand(from)
  const fired: (string | null)[] = []
  for (let i = 1; i <= text.length; i++) {
    const next = readStoryCommand(from + text.slice(0, i))
    const settled = i === text.length
    if (!isNewStoryCommand(last, next)) { if (!next?.pending) last = next }
    else if (settled) { last = next; fired.push(next!.period) }
  }
  return fired
}

test('every keyword and emoji is unique and detected', () => {
  const all = LOG_COMMANDS.flatMap((c) => c.keywords)
  assert.equal(new Set(all).size, all.length)
  for (const c of LOG_COMMANDS) {
    for (const k of c.keywords) assert.deepEqual(detectTriggers(`note /${k}`), [c.trigger])
    for (const e of c.emojis) assert.deepEqual(detectTriggers(`note ${e}`), [c.trigger])
  }
})
test('lookalikes are not commands', () => {
  for (const t of ['/scandalous', 'and/story', '/systematic', 'story', 'http://x/system'])
    assert.deepEqual(detectTriggers(t), [])
})
test('/system fires once, argument commands wait', () => {
  assert.deepEqual(detectNewTriggers('/system', '/syste'), ['system-help'])
  assert.deepEqual(detectNewTriggers('/system x', '/system'), [])
  assert.deepEqual(detectNewTriggers('/story /qi', ''), [])
})
test('/story reads its period', () => {
  assert.deepEqual(type('/story'), [null])
  assert.deepEqual(type('good day /story month'), ['month'])
  assert.deepEqual(type('/STORY Year'), ['year'])
  assert.deepEqual(type('/story we'), [], 'half-typed period waits')
  assert.deepEqual(type('/story my day was long'), [null])
})
test('/story never re-runs on edit, append or delete', () => {
  const done = '/story week\n\n📖 WEEK · x\n\ntext'
  assert.deepEqual(type(' more words', done), [])
  assert.equal(isNewStoryCommand(readStoryCommand(done), readStoryCommand('📖 WEEK · x')), false)
  assert.equal(isNewStoryCommand(readStoryCommand('/story week'), readStoryCommand('/story')), false)
  assert.deepEqual(type('\n/story day', done), ['day'])
})
test('/qi reads its question', () => {
  assert.equal(readQiQuery('/qi'), null)
  assert.equal(readQiQuery('/qi how am I'), 'how am I')
  assert.equal(readQiQuery('/quiet now'), null)
})
test('command-only text is recognised, entries are kept', () => {
  for (const t of ['/system', ' /story week ', '/scan /phys']) assert.equal(isCommandOnly(t), true)
  for (const t of ['', 'slept well', '/story slept well', '/qi why']) assert.equal(isCommandOnly(t), false)
  assert.equal(stripCommands('Slept well.\n/story week\nThen tea.'), 'Slept well.\n\nThen tea.')
})
test('journal notes and memory answers are read', () => {
  const d = week([
    note(1, 'Walked by the sea'),
    { event: 'answer', text: '', metadata: { question: 'Tea?', answer: 'Green' }, createdAt: ago(2) },
  ])
  assert.equal(d.entries, 1)
  assert.equal(d.answers, 1)
  const prompt = buildStoryPrompt(d)
  assert.match(prompt, /Walked by the sea/)
  assert.match(prompt, /Tea\? → Green/)
})
test('peaks: strongest mood, own words, environment', () => {
  const d = week([
    mood(3, 'calm', 3), mood(2, 'grateful', 9), note(2, 'Dinner with friends'),
    mood(1, 'anxious', 7, { temperature: 277.15, weatherDescription: 'light rain', city: 'Oslo' }),
  ])
  assert.equal(d.high?.mood, 'grateful')
  assert.equal(d.high?.excerpt, 'Dinner with friends')
  assert.equal(d.low?.environment, '4°C, light rain, Oslo')
  assert.match(d.question, /anxious/)
})
test('a story is never compressed from another story', () => {
  const first = week([note(1, 'Slept well')])
  const entry = formatStoryEntry(first, 'GENERATED PROSE')
  const logs = [
    { ...note(1, `Slept well\n/story\n\n${entry}\n\nTea helped.`) },
    { event: 'generated_story', text: entry, metadata: { story: 'GENERATED PROSE' }, createdAt: now },
  ]
  const d = week(logs)
  assert.equal(d.excerpts.length, 1)
  assert.doesNotMatch(d.excerpts[0].text, /GENERATED|XP|📖|\/story/)
  assert.match(d.excerpts[0].text, /Slept well.*Tea helped/)
  const cut = week([note(1, `Slept well\n\n${entry.slice(0, 60)}`)])
  assert.equal(cut.excerpts[0].text, 'Slept well')
})
test('legacy failure text and bare commands do not count', () => {
  const legacy = 'The system holds your data quietly. When the engine returns, your story will be here.'
  assert.equal(isEmptyDigest(week([note(1, '/system'), note(1, `/story\n\n📖 ${legacy}`)])), true)
})
test('window: old logs excluded, previous window compared only when complete', () => {
  const logs = [note(1, 'a'), ...[8, 9, 10, 11].map((n) => note(n, `old ${n}`))]
  const d = week(logs, { previousWindowComplete: true })
  assert.equal(d.entries, 1)
  assert.equal(d.previousEntries, 4)
  assert.match(d.question, /wrote less/)
  assert.equal(week(logs).previousEntries, null)
})
test('entry on screen counts once, saved or not', () => {
  assert.equal(week([], { currentText: 'First line /story' }).entries, 1)
  assert.equal(week([note(0, 'First')], { currentText: 'First line /story' }).entries, 1)
  assert.equal(week([note(0, 'First line')], { currentText: 'First line /story' }).entries, 1)
})
test('days follow the user time zone; a bad zone falls back to UTC', () => {
  const late = [{ ...note(0, 'x'), createdAt: new Date('2026-12-25T23:30:00Z') }]
  assert.match(week(late, { timeZone: 'Asia/Tokyo' }).excerpts[0].date, /26 Dec/)
  assert.match(week(late, { timeZone: 'Nowhere/None' }).excerpts[0].date, /25 Dec/)
})
test('a year of logs stays small', () => {
  const logs = Array.from({ length: 2000 }, (_, i) => note(i / 6, `entry ${i} ${'word '.repeat(200)}`))
  const d = compressLogs(logs, { period: 'year', now })
  assert.equal(d.excerpts.length, 12)
  assert.ok(buildStoryPrompt(d).length < 6000)
  assert.ok(formatStoryEntry(d, composeStory(d)).length < 3000, 'fits one Log entry')
})

console.log(failed ? `\n${failed} FAILED` : '\nALL PASS')
process.exit(failed ? 1 : 0)
