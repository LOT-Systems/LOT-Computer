/**
 * Log commands + Log Story engine. Pure: no server, database or AI key.
 *
 * Usage: npm run test:log
 */

import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { LOG_COMMANDS, isCommandOnly } from '#shared/constants/log-commands'
import {
  detectNewTriggers,
  detectTriggers,
  formatArcade,
  formatCommandList,
  parseInvocations,
} from '../../src/client/utils/logTriggers'
import {
  buildStoryPrompt,
  closingQuestion,
  composeOfflineStory,
  describeSignals,
  detectSignals,
  findLoop,
  formatHeader,
  markEntry,
  operatorText,
  parseStoryPeriod,
  selectChapters,
  selectMoments,
  toChapters,
  toMoments,
  withCurrentEntry,
  type StoryLog,
} from '#server/utils/log-story'
import { generateUserNarrative } from '#server/utils/rpg-narrative'

const NOW = new Date('2026-12-24T21:00:00Z')
const TZ = 'America/New_York'
const DAY = 24 * 60 * 60 * 1000
const ago = (days: number) => new Date(NOW.getTime() - days * DAY)
const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
const note = (days: number, text: string, context = {}): StoryLog =>
  ({ event: 'note', text, createdAt: ago(days), metadata: {}, context })
const mood = (days: number, state: string, context = {}): StoryLog =>
  ({ event: 'emotional_checkin', text: '', createdAt: ago(days), metadata: { emotionalState: state }, context })
const told = (days: number, period: string, text = 'You walked.\n\nWhat did the river sound like?', entry = ''): StoryLog =>
  ({ event: 'generated_story', text, createdAt: ago(days), metadata: { period, asked: markEntry(entry) }, context: {} })
const loopOf = (logs: StoryLog[], current = '') =>
  findLoop(toChapters(logs), withCurrentEntry(toMoments(logs), current, NOW))
const at = (iso: string): StoryLog => ({ ...mood(0, 'calm'), createdAt: new Date(iso) })
const narrativeOf = (logs: StoryLog[]) => generateUserNarrative({ timeZone: TZ } as any, logs as any)
const unlocked = (logs: StoryLog[], id: string) =>
  narrativeOf(logs).achievements.find((a) => a.id === id)!.unlockedAt
const signalsOf = (logs: StoryLog[], period: 'day' | 'week' | 'month' | 'year' = 'week') =>
  detectSignals(toMoments(logs), period, NOW, TZ)

const tests: Record<string, () => void> = {
  // ── Commands ──────────────────────────────────────────────────────────
  'every listed command is detected, by every alias'() {
    for (const c of LOG_COMMANDS) {
      for (const k of c.keywords) {
        if (c.takesArgument) {
          const hit = parseInvocations(`slept well /${k} why`)
          assert.ok(c.trigger === 'story-mode' ? hit.story : hit.qi, k)
        } else {
          assert.ok(detectTriggers(`slept well /${k}`).includes(c.trigger), k)
        }
      }
    }
  },
  '/system lists every slash command and alias'() {
    const list = formatCommandList()
    for (const c of LOG_COMMANDS) for (const k of c.keywords) assert.ok(list.includes(`/${k}`), k)
  },
  'no keyword belongs to two commands'() {
    const all = LOG_COMMANDS.flatMap((c) => c.keywords)
    assert.equal(new Set(all).size, all.length)
  },
  'an immediate command fires once'() {
    assert.deepEqual(detectNewTriggers('/system', '/syste'), ['system-help'])
    assert.deepEqual(detectNewTriggers('/system ok', '/system'), [])
  },
  '/story reads its period'() {
    assert.equal(parseInvocations('/story').story, 'week')
    assert.equal(parseInvocations('Long day. /story month').story, 'month')
    assert.equal(parseInvocations('/STORY Year').story, 'year')
    assert.equal(parseInvocations('/story about daylight').story, 'week')
    assert.equal(parseInvocations('/storyline').story, null)
    assert.equal(parseInvocations('a story').story, null)
  },
  'bare 📖 asks for a story, a told story does not'() {
    assert.equal(parseInvocations('📖').story, 'week')
    assert.equal(parseInvocations('📖 month').story, 'month')
    assert.equal(parseInvocations('📖 You walked in the rain.').story, null)
  },
  'appending the story leaves the invocation unchanged'() {
    const before = parseInvocations('Slept badly /story month')
    assert.deepEqual(parseInvocations('Slept badly /story month\n\n📖 You slept badly.'), before)
  },
  '/qi waits for its question'() {
    assert.equal(parseInvocations('/qi').qi, null)
    assert.equal(parseInvocations('/qi ').qi, null)
    assert.equal(parseInvocations('/qi why am I tired\nnext line').qi, 'why am I tired')
  },

  'API routes import modules the compiled server can resolve'() {
    // package.json maps "#server/*" to "*.js", so a ".js" here becomes ".js.js"
    const source = readFileSync('src/server/routes/api.ts', 'utf-8')
    assert.deepEqual(source.match(/'#(?:server|shared)\/[^']+\.js'/g) || [], [])
  },

  'a stored story is listed in the Log, also with activity logs hidden'() {
    const source = readFileSync('src/server/routes/api.ts', 'utf-8')
    const list = source.slice(source.indexOf('const displayableEvents'), source.indexOf('const recentLog'))
    assert.equal(list.split("'generated_story'").length - 1, 2)
    assert.ok(readFileSync('src/client/components/Logs.tsx', 'utf-8').includes("log.event === 'generated_story'"))
  },
  'the editor never writes a story into the note'() {
    const source = readFileSync('src/client/components/Logs.tsx', 'utf-8')
    const start = source.indexOf('useStoryGeneration({')
    const handler = source.slice(start, source.indexOf('const debounceTime', start))
    assert.ok(handler.includes('insertStory'))
    assert.ok(!/setValue|onChangeRef/.test(handler))
  },

  // ── Operator text ─────────────────────────────────────────────────────
  'machine text and commands are removed, operator text is kept'() {
    const story = 'You walked.\n\nWhat stayed with you?'
    assert.equal(operatorText(`Slept badly /story month\n\n📖 ${story}\n\nAnd then I called her.`, [story]), 'Slept badly\n\nAnd then I called her.')
    assert.equal(operatorText('Rain /prayer\n\n🕯️ Psalm 1:1 — text', ['Psalm 1:1 — text']), 'Rain')
    assert.equal(operatorText('path /home/me and /w friends and/or tea'), 'path /home/me and /w friends and/or tea')
  },
  'a bare command is not saved, anything the operator wrote is'() {
    for (const t of ['/system', ' /story month ', '/arcade\n/scan']) assert.ok(isCommandOnly(t), t)
    for (const t of ['', '🌙', 'slept well /story', '/story of my life', '/home/me', '/qi why am I tired']) {
      assert.ok(!isCommandOnly(t), t)
    }
  },
  '/arcade shows the level the existing engine computes'() {
    const logs = Array.from({ length: 12 }, () => mood(0, 'calm')).map((l) => ({ ...l, createdAt: new Date() }))
    const n = generateUserNarrative({ metadata: {} } as any, logs as any)
    const screen = formatArcade(n)
    assert.match(screen, new RegExp(`^LEVEL +${n.currentLevel}\\nXP +12\\n`))
    assert.match(screen, /NEXT +PRACTITIONER AT LEVEL 30/)
    assert.match(screen, /QUEST +TODAY'S SIGNAL · 100%/)
    assert.match(formatArcade(null), /^LEVEL +0/)
  },
  'XP counts the whole record, without the empty row for the next entry'() {
    const logs = [...Array.from({ length: 600 }, (_, i) => note(i / 10, 'tea')), note(0, ''), note(0, ' \n')]
    assert.equal(narrativeOf(logs).totalXP, 600)
    // The server counts in SQL and loads only the events achievements need
    assert.equal(generateUserNarrative({} as any, [], 1000).currentLevel, 100)
  },
  'seven days in a row is seven days, in the operator\'s time zone'() {
    const days = (n: number) => Array.from({ length: n }, (_, i) => mood(i, 'calm'))
    assert.equal(unlocked(days(6), 'week_warrior'), null)
    assert.equal(unlocked(days(7), 'week_warrior'), NOW.toISOString())
    // 04:30 and 05:30 UTC on one date are two days in New York
    const split = [...Array.from({ length: 6 }, (_, i) => at(`2026-12-${11 + i}T17:00:00Z`)), at('2026-12-17T05:30:00Z')]
    assert.equal(unlocked(split, 'week_warrior'), '2026-12-17T05:30:00.000Z')
    assert.equal(unlocked([...split.slice(0, 6), at('2026-12-17T04:30:00Z')], 'week_warrior'), null)
  },
  'a missed day breaks the run, and an earned streak is kept'() {
    const gap = [0, 1, 2, 4, 5, 6, 7].map((d) => mood(d, 'calm'))
    assert.equal(unlocked(gap, 'week_warrior'), null)
    const old = Array.from({ length: 7 }, (_, i) => mood(100 + i, 'calm'))
    assert.equal(unlocked([mood(0, 'heavy'), ...old], 'week_warrior'), ago(100).toISOString())
  },
  'an achievement is dated when it was earned'() {
    const answers = Array.from({ length: 60 }, (_, i) => ({ event: 'answer', text: 'x', createdAt: ago(i) }))
    assert.equal(unlocked(answers, 'deep_diver'), ago(10).toISOString())
    const care = Array.from({ length: 10 }, (_, i) => ({ event: 'self_care_complete', text: '', createdAt: ago(i) }))
    assert.equal(unlocked(care, 'gentle_with_self'), NOW.toISOString())
  },
  'a note holding only commands is not an entry'() {
    assert.equal(toMoments([note(1, '/story week'), note(1, '')]).length, 0)
  },
  'a previous story is never read back as the operator'() {
    const story = 'You crossed the river.'
    const logs = [
      note(1, `Tea with Ana /story\n\n📖 ${story}`),
      { event: 'generated_story', text: story, createdAt: ago(1) },
    ]
    assert.deepEqual(toMoments(logs).map((m) => m.text), ['Tea with Ana'])
  },
  'medical records and machine events stay out'() {
    const logs = ['medical_record', 'quantum_intent_signal', 'scheduled_job', 'chat_message'].map((event) => ({
      event, text: 'x', metadata: { question: 'q', answer: 'a' }, createdAt: ago(1),
    }))
    assert.equal(toMoments(logs).length, 0)
  },
  'a note is dated when written, not when its empty row was created'() {
    const [m] = toMoments([note(20, 'hello', { date: '2026-12-24 08:00:00', timeZone: TZ })])
    assert.equal(m.at.toISOString(), '2026-12-24T13:00:00.000Z')
  },

  // ── Signals ───────────────────────────────────────────────────────────
  'periods default to week and reject junk'() {
    assert.equal(parseStoryPeriod('year'), 'year')
    assert.equal(parseStoryPeriod('decade'), 'week')
    assert.equal(parseStoryPeriod(undefined), 'week')
  },
  'peak and low carry their conditions'() {
    const s = signalsOf([
      mood(1, 'grateful', { temperature: 277.15, humidity: 60, weatherDescription: 'clear sky' }),
      mood(3, 'exhausted'),
    ])
    assert.equal(s.peak?.mood, 'grateful')
    assert.equal(s.peak?.conditions, '4°C, 60%, clear sky')
    assert.equal(s.low?.mood, 'exhausted')
  },
  'no peak or low when every day felt the same'() {
    const s = signalsOf([mood(1, 'calm'), mood(2, 'calm'), mood(3, 'steady')])
    assert.equal(s.peak, null)
    assert.equal(s.low, null)
  },
  'tone shift needs evidence on both sides'() {
    const before = [8, 9, 10].map((d) => mood(d, 'grateful'))
    const after = [1, 2, 3].map((d) => mood(d, 'drained'))
    assert.equal(signalsOf([...before, ...after]).toneShift, 'dropped')
    assert.equal(signalsOf(after).toneShift, null)
  },
  'spike is measured against the operator, not a constant'() {
    const usual = [2, 3, 4, 5, 9].map((d) => note(d, words(20)))
    assert.equal(signalsOf([...usual, note(1, words(90))]).spike?.words, 90)
    const writer = [2, 3, 4, 5, 9].map((d) => note(d, words(80)))
    assert.equal(signalsOf([...writer, note(1, words(90))]).spike, null)
    assert.equal(signalsOf([note(1, words(500))]).spike, null)
  },
  'rhythm change is detected both ways'() {
    const many = [8, 9, 10, 11].map((d) => note(d, 'x'))
    assert.equal(signalsOf([...many, note(1, 'x')]).rhythmShift, 'quieter')
    assert.equal(signalsOf([note(8, 'x'), ...[1, 2, 3].map((d) => note(d, 'x'))]).rhythmShift, 'busier')
  },
  'a quiet, even week raises nothing to follow up on'() {
    assert.deepEqual(describeSignals(signalsOf([1, 2, 8, 9].map((d) => note(d, 'tea')))), [])
  },
  'active days never exceed the period'() {
    const s = signalsOf([note(0.01, 'a'), note(0.9, 'b')], 'day')
    assert.equal(s.activeDays, 1)
  },

  // ── Compression ───────────────────────────────────────────────────────
  'a year is sampled across the year, not from its last days'() {
    const logs = Array.from({ length: 360 }, (_, i) => note(i + 1, words(5 + (i % 7))))
    const picked = selectMoments(toMoments(logs), 24)
    assert.equal(picked.length, 24)
    assert.ok(picked[0].at < ago(330))
    assert.ok(picked[23].at > ago(20))
  },
  'the prompt stays bounded and carries journal, context and chapters'() {
    const logs = Array.from({ length: 360 }, (_, i) =>
      note(i + 1, `Walked by the river ${words(200)}`, { temperature: 280.15, weatherDescription: 'light rain' }))
    const moments = toMoments(logs)
    const prompt = buildStoryPrompt({
      moments, signals: detectSignals(moments, 'year', NOW, TZ), now: NOW, timeZone: TZ,
      chapters: toChapters(Array.from({ length: 6 }, () => told(30, 'month', words(300)))),
      currentEntry: 'Slept badly',
    })
    assert.ok(prompt.length < 14000, String(prompt.length))
    for (const part of ['Walked by the river', '7°C, light rain', 'EARLIER CHAPTERS', 'Slept badly']) {
      assert.ok(prompt.includes(part), part)
    }
  },
  'the entry being written counts, once'() {
    const count = (logs: StoryLog[], text: string) =>
      detectSignals(withCurrentEntry(toMoments(logs), text, NOW), 'day', NOW, TZ).entries
    assert.equal(count([], 'first words'), 1)
    assert.equal(count([], ''), 0)
    assert.equal(count([note(0.1, 'slept well')], 'slept well'), 1)
    assert.equal(count([note(0.1, 'slept well')], 'slept well, then walked'), 1)
    assert.equal(count([note(0.1, 'slept well')], 'tea'), 2)
  },
  'a year is fed by months across the year, not by this week'() {
    const logs = [
      ...[300, 240, 180, 100, 40].map((d) => told(d, 'month')),
      ...[6, 5, 4, 3, 2, 1].map((d) => told(d, 'day')),
      told(200, 'day'), told(20, 'week'),
    ]
    const picked = selectChapters(toChapters(logs), 'year', NOW)
    assert.deepEqual(picked.map((c) => c.period), ['month', 'month', 'month', 'month', 'month'])
    assert.ok(picked[0].at <= ago(300))
  },
  'a week is fed by its days and the last week told, a day by the last day'() {
    const logs = [told(60, 'month'), told(9, 'week'), told(8, 'day'), told(3, 'day'), told(2, 'year'), told(1, 'day')]
    const picked = (p: 'day' | 'week') => selectChapters(toChapters(logs), p, NOW).map((c) => c.period)
    assert.deepEqual(picked('week'), ['week', 'day', 'day'])
    assert.deepEqual(picked('day'), ['day'])
  },
  'the closing question is found, a statement is not'() {
    assert.equal(closingQuestion('You rested.\n\nWhat helped at St. Mary\'s?'), 'What helped at St. Mary\'s?')
    assert.equal(closingQuestion(`${words(60)}. What helped?`), 'What helped?')
    assert.equal(closingQuestion('Week 52. The system held.'), null)
  },
  'the next entry is read against the last question'() {
    const loop = loopOf([note(5, 'before'), told(3, 'week'), note(2, 'Like rain'), note(1, 'tea')])
    assert.equal(loop?.question, 'What did the river sound like?')
    assert.equal(loop?.reply, 'Like rain')
    assert.equal(loopOf([note(1, 'tea')]), null)
  },
  'the entry that asked for the story is not taken for the answer'() {
    const story = told(1, 'week', undefined, 'Long day')
    // autosaved seconds after the story
    assert.equal(loopOf([story, note(0.999, 'Long day')])?.reply, null)
    assert.equal(loopOf([story], 'Long day')?.reply, null)
    // continued in the same note, saved before or after the story
    assert.equal(loopOf([story, note(0.999, 'Long day\nLike rain')])?.reply, 'Like rain')
    assert.equal(loopOf([story, note(1.001, 'Long day\nLike rain')])?.reply, 'Like rain')
  },
  'the prompt carries question and answer, and never repeats the question'() {
    const promptOf = (logs: StoryLog[]) => {
      const moments = toMoments(logs)
      return buildStoryPrompt({
        moments, signals: signalsOf(logs), now: NOW, timeZone: TZ, loop: findLoop(toChapters(logs), moments),
      })
    }
    const answered = promptOf([told(3, 'week'), note(2, 'Like rain')])
    assert.match(answered, /LAST QUESTION.*What did the river sound like\?"\nWRITTEN NEXT: "Like rain"/)
    assert.match(promptOf([note(5, 'x'), told(3, 'week')]), /Nothing written since/)
    assert.ok(!promptOf([note(1, 'x')]).includes('LAST QUESTION'))

    const signals = signalsOf([note(1, 'tea')])
    const first = closingQuestion(composeOfflineStory(signals))
    assert.notEqual(closingQuestion(composeOfflineStory(signals, first)), first)
  },
  'header is readings only'() {
    const header = formatHeader(signalsOf([mood(1, 'calm'), mood(3, 'heavy')]), 4)
    assert.match(header, /^CHAPTER\s+4\nPERIOD\s+WEEK\nENTRIES\s+2\nDAYS\s+2\/7\nPEAK .*CALM\nLOW .*HEAVY$/)
  },
  'offline story ends in one question'() {
    for (const logs of [[note(1, 'tea')], [mood(1, 'calm'), mood(3, 'heavy')]]) {
      const story = composeOfflineStory(signalsOf(logs))
      assert.equal(story.split('?').length, 2)
      assert.ok(story.endsWith('?'))
    }
  },
}

let failed = 0
for (const [name, run] of Object.entries(tests)) {
  try {
    run()
    console.log(`PASS  ${name}`)
  } catch (error: any) {
    failed++
    console.log(`FAIL  ${name}\n      ${error.message}`)
  }
}
console.log(`\n${Object.keys(tests).length - failed}/${Object.keys(tests).length} passed`)
process.exit(failed ? 1 : 0)
