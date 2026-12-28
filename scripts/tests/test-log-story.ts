/**
 * Log story: command grammar, machine-text stripping, digest and local story.
 * Pure functions only. Run: yarn test:log-story
 */
import assert from 'node:assert/strict'
import { parseQiCommand, parseStoryCommand, stripMachineText } from '../../src/shared/utils/story'
import { buildStoryPrompt, composeLocalStory, compressLogs, type StoryLog } from '../../src/server/utils/log-story'
import { COMMAND_GUIDE, detectTriggers } from '../../src/client/utils/logTriggers'

const now = new Date('2026-07-10T20:00:00Z')
const log = (event: string, iso: string, text = '', metadata = {}, context = {}): StoryLog => ({
  event, text, metadata, context, createdAt: new Date(iso),
})
const mood = (iso: string, emotionalState: string) => log('emotional_checkin', iso, '', { emotionalState })

const tests: Record<string, () => void> = {
  'story command grammar'() {
    assert.equal(parseStoryCommand('/story'), 'week')
    assert.equal(parseStoryCommand('long day\n/story month'), 'month')
    assert.equal(parseStoryCommand('/STORY Today'), 'day')
    assert.equal(parseStoryCommand('/story rough morning'), 'week')
    assert.equal(parseStoryCommand('/story\nyear'), 'week')
    assert.equal(parseStoryCommand('📖 year'), 'year')
    assert.equal(parseStoryCommand('/storyteller'), null)
    assert.equal(parseStoryCommand('/story constructor'), 'week')
    assert.equal(parseStoryCommand('my story'), null)
  },
  'qi waits for a question'() {
    assert.equal(parseQiCommand('/qi'), null)
    assert.equal(parseQiCommand('/qi '), null)
    assert.equal(parseQiCommand('/qi how did I sleep?'), 'how did I sleep?')
  },
  'every command in the /system guide is recognised'() {
    for (const { usage, aliases } of COMMAND_GUIDE) {
      for (const token of [usage, ...(aliases?.split(' ') || [])]) {
        const known = detectTriggers(token).length || parseStoryCommand(token) || parseQiCommand(token)
        assert.ok(known, `${token} is documented but not wired`)
      }
    }
  },
  'machine text is stripped, operator text survives'() {
    assert.equal(stripMachineText('Walked home.\n/story week'), 'Walked home.')
    assert.equal(stripMachineText('/qi how am I\nWalked home.'), 'Walked home.')
    assert.equal(stripMachineText('A\n\n📖 You walked.\n\nYou slept.\n\nB', ['You walked.\n\nYou slept.']), 'A\n\nB')
    assert.equal(stripMachineText('A\n\n📖 Unknown story.\n\nMore.'), 'A')
    assert.equal(stripMachineText('A\n\n🕯️ Psalm 46:10 — Be still.'), 'A')
    assert.equal(stripMachineText('Snack idea: Almonds'), '')
    assert.equal(stripMachineText('50/50 chance, and/or not'), '50/50 chance, and/or not')
  },
  'window, noise and empty notes are excluded'() {
    const d = compressLogs([
      log('note', '2026-07-01T10:00:00Z', 'too old'),
      log('note', '2026-07-09T10:00:00Z', 'kept'),
      log('note', '2026-07-09T11:00:00Z', '/system'),
      log('note', '2026-07-09T12:00:00Z', ''),
      log('signal_momentum', '2026-07-09T12:00:00Z', 'job output'),
    ], { period: 'week', now })
    assert.equal(d.signals, 1)
    assert.match(d.excerpts[0], /kept/)
  },
  'peaks follow the local day and carry the nearest note'() {
    const d = compressLogs([
      mood('2026-07-06T09:00:00Z', 'calm'),
      // 23:30 UTC on the 7th is the 8th in Tokyo
      mood('2026-07-07T23:30:00Z', 'overwhelmed'),
      log('note', '2026-07-08T01:00:00Z', 'Deadline moved again.'),
      log('note', '2026-07-08T12:00:00Z', 'Dinner.'),
      mood('2026-07-09T01:00:00Z', 'grateful'),
      mood('2026-07-09T02:00:00Z', 'calm'),
    ], { period: 'week', timeZone: 'Asia/Tokyo', now })
    assert.equal(d.low?.label, 'Wed 8 Jul')
    assert.equal(d.low?.note, 'Deadline moved again.')
    assert.equal(d.high?.label, 'Thu 9 Jul')
    assert.equal(d.tone, 'growth')
    assert.match(d.question, /Wed 8 Jul.*overwhelmed/)
  },
  'no peak is invented when moods do not support one'() {
    const d = compressLogs([mood('2026-07-09T01:00:00Z', 'calm')], { period: 'week', now })
    assert.equal(d.low, null)
    assert.equal(compressLogs([], { period: 'week', now }).tone, null)
    const tied = [mood('2026-07-08T01:00:00Z', 'calm'), mood('2026-07-09T01:00:00Z', 'tired')]
    assert.equal(compressLogs(tied, { period: 'week', now }).dominantMood, null)
  },
  'a full year stays compressed'() {
    const logs = Array.from({ length: 3000 }, (_, i) =>
      log('note', new Date(now.getTime() - i * 2.9 * 3600_000).toISOString(), `Entry ${i} ${'word '.repeat(300)}`))
    const d = compressLogs(logs, { period: 'year', now })
    assert.equal(d.excerpts.length, 12)
    assert.ok(d.timeline.length <= 13)
    assert.ok(buildStoryPrompt(d).length < 8000, `prompt is ${buildStoryPrompt(d).length} chars`)
  },
  'local story states only what is recorded'() {
    const d = compressLogs([
      mood('2026-07-09T01:00:00Z', 'tired'),
      log('note', '2026-07-09T02:00:00Z', 'Slept late.', {}, { temperature: 293.15, city: 'Lisbon', weatherDescription: 'clear sky' }),
      log('self_care_complete', '2026-07-09T03:00:00Z', 'Self-care completed: Stretch'),
    ], { period: 'week', now })
    assert.equal(
      composeLocalStory(d),
      'The last 7 days — Lisbon, 20°C, clear sky. You left 3 signals on 1 day. ' +
      'The state you logged most was tired, across 1 check-in. ' +
      'The low point was Thu 9 Jul: tired. You wrote: "Slept late." ' +
      'Also on record: 1 self-care moment.'
    )
    assert.deepEqual(d.actions, ['Stretch'])
  },
}

let failed = 0
for (const [name, run] of Object.entries(tests)) {
  try {
    run()
    console.log(`PASS  ${name}`)
  } catch (error: any) {
    failed++
    console.error(`FAIL  ${name}\n      ${error.message}`)
  }
}
console.log(`${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`)
process.exit(failed ? 1 : 0)
