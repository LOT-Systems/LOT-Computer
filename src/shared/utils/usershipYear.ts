/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import { isSensitiveQuestion } from './memorySensitivity.js'

/**
 * The Usership year — twelve months, each compressed into one chapter.
 *
 * Rules:
 * - Time unlocks a month. Activity only sets how dense its mark is.
 *   A quiet month is still unlocked and is never described as a failure.
 * - Chapters state counted facts and one non-sensitive answer. No AI call.
 *   Journal text is counted, never quoted.
 */

export type MonthDefinition = {
  number: number
  name: string
  act: string
  affirmation: string
  practice: string
}

export const USERSHIP_MONTHS: MonthDefinition[] = [
  { number: 1, act: 'Arrival', name: 'Arrival', affirmation: 'The system is beginning to know you.', practice: 'One check-in each morning.' },
  { number: 2, act: 'Arrival', name: 'Rhythm', affirmation: 'You came back. That is how a practice starts.', practice: 'Add one self-care moment to the check-in.' },
  { number: 3, act: 'Arrival', name: 'Signal', affirmation: 'Your days have a shape now.', practice: 'Write one page in the Log each week.' },
  { number: 4, act: 'Pattern', name: 'Pattern', affirmation: 'What repeats is starting to show.', practice: 'Notice what comes before a good day.' },
  { number: 5, act: 'Pattern', name: 'Depth', affirmation: 'The portrait deepens.', practice: 'Write past the first sentence.' },
  { number: 6, act: 'Pattern', name: 'Season', affirmation: 'Half a year. The light outside has changed, and you were here for it.', practice: 'Set one intention for the second half.' },
  { number: 7, act: 'Portrait', name: 'Voice', affirmation: 'Your Log sounds like you.', practice: 'Say one thing plainly.' },
  { number: 8, act: 'Portrait', name: 'Mirror', affirmation: 'You can see yourself from here.', practice: 'Reread your first chapter.' },
  { number: 9, act: 'Portrait', name: 'Compass', affirmation: 'You know what steadies you.', practice: 'Choose the one routine you would keep.' },
  { number: 10, act: 'System', name: 'Architecture', affirmation: 'The routine holds without effort.', practice: 'Remove one thing you no longer need.' },
  { number: 11, act: 'System', name: 'Resonance', affirmation: 'Eleven months. One more.', practice: 'Do the small things on an ordinary day.' },
  { number: 12, act: 'System', name: 'Portrait', affirmation: 'The portrait is nearly complete, and still evolving.', practice: 'Write to yourself one year ago.' },
]

export const MONTHS_IN_YEAR = USERSHIP_MONTHS.length

export type YearEventKind = 'journal' | 'memory' | 'checkin' | 'care' | 'plan'

export const YEAR_EVENT_KINDS: Record<string, YearEventKind> = {
  note: 'journal',
  answer: 'memory',
  emotional_checkin: 'checkin',
  self_care_complete: 'care',
  self_care_completed: 'care',
  plan_set: 'plan',
  intention: 'plan',
}

export type YearLog = {
  event: string
  text: string | null
  metadata: Record<string, any> | null
  createdAt: Date | string
}

export type MonthCounts = Record<YearEventKind, number> & {
  activeDays: number
  words: number
}

export type UsershipMonth = MonthDefinition & {
  state: 'complete' | 'open' | 'ahead'
  mark: string
  counts: MonthCounts | null
  /** Present on complete months only. */
  chapter: string | null
}

export type UsershipYear = {
  unlocked: number
  isComplete: boolean
  months: UsershipMonth[]
  /** Present once all twelve months are complete. */
  yearStory: string | null
}

/** Adds calendar months in UTC, clamping to the last day (31 Jan + 1 = 28 Feb). */
export function addMonths(date: Date, months: number): Date {
  const result = new Date(date)
  const day = result.getUTCDate()
  result.setUTCDate(1)
  result.setUTCMonth(result.getUTCMonth() + months)
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)
  ).getUTCDate()
  result.setUTCDate(Math.min(day, lastDay))
  return result
}

const MARK_AHEAD = '·'
const MARK_OPEN = '○'
const MARKS_BY_DEPTH = ['░', '▒', '▓', '█']

/** Journal pages weigh the most: each counts as much as a day of presence (up to 10). */
export function getDepth(counts: MonthCounts): 0 | 1 | 2 | 3 {
  const score = counts.activeDays + Math.min(counts.journal, 10)
  if (score >= 25) return 3
  if (score >= 10) return 2
  if (score >= 1) return 1
  return 0
}

type Quote = { question: string; answer: string }

type MonthFacts = {
  counts: MonthCounts
  feeling: string | null
  partOfDay: string | null
  quote: Quote | null
}

const MAX_QUOTE_LENGTH = 120

function getQuote(log: YearLog): Quote | null {
  const question = String(log.metadata?.question ?? '').trim()
  const answer = String(log.metadata?.answer ?? '').trim()
  if (!question || !answer) return null
  if (question.length > MAX_QUOTE_LENGTH || answer.length > MAX_QUOTE_LENGTH) return null
  if (isSensitiveQuestion(question)) return null
  return { question, answer }
}

function getPartOfDay(hour: number): string {
  if (hour >= 5 && hour < 12) return 'in the morning'
  if (hour >= 12 && hour < 17) return 'in the afternoon'
  if (hour >= 17 && hour < 22) return 'in the evening'
  return 'at night'
}

function getMostFrequent(values: string[]): string | null {
  const counts = new Map<string, number>()
  values.forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1))
  let top: string | null = null
  counts.forEach((count, value) => {
    if (top === null || count > counts.get(top)!) top = value
  })
  return top
}

/** Returns a reader of local calendar day and hour. Falls back to UTC on a bad zone. */
function createLocalClock(timeZone: string | null | undefined) {
  const create = (zone: string) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      hourCycle: 'h23',
    })
  let format: Intl.DateTimeFormat
  try {
    format = create(timeZone || 'UTC')
  } catch {
    format = create('UTC')
  }
  return (date: Date) => {
    const parts: Record<string, string> = {}
    format.formatToParts(date).forEach((x) => (parts[x.type] = x.value))
    return {
      day: `${parts.year}-${parts.month}-${parts.day}`,
      hour: Number(parts.hour),
    }
  }
}

function collectFacts(
  logs: YearLog[],
  readClock: ReturnType<typeof createLocalClock>
): MonthFacts {
  const counts: MonthCounts = {
    journal: 0, memory: 0, checkin: 0, care: 0, plan: 0, activeDays: 0, words: 0,
  }
  const days = new Set<string>()
  const partsOfDay: string[] = []
  const feelings: string[] = []
  let quote: Quote | null = null

  logs.forEach((log) => {
    const kind = YEAR_EVENT_KINDS[log.event]
    if (!kind) return
    const text = (log.text ?? '').trim()
    // The Log always keeps one blank note ready for input.
    if (kind === 'journal' && !text) return

    counts[kind]++
    if (kind === 'journal') counts.words += text.split(/\s+/).length
    if (kind === 'checkin' && log.metadata?.emotionalState) {
      feelings.push(String(log.metadata.emotionalState))
    }
    if (kind === 'memory') quote = getQuote(log) ?? quote

    const local = readClock(new Date(log.createdAt))
    days.add(local.day)
    partsOfDay.push(getPartOfDay(local.hour))
  })
  counts.activeDays = days.size

  return {
    counts,
    feeling: getMostFrequent(feelings),
    partOfDay: getMostFrequent(partsOfDay),
    quote,
  }
}

const plural = (count: number, one: string, many = `${one}s`) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`

function joinList(items: string[]): string {
  if (items.length < 2) return items.join('')
  return `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`
}

function describeCounts(counts: MonthCounts): string {
  return joinList(
    [
      counts.journal && `${plural(counts.journal, 'page')} in the Log`,
      counts.memory && plural(counts.memory, 'memory', 'memories'),
      counts.checkin && plural(counts.checkin, 'check-in'),
      counts.care && plural(counts.care, 'self-care moment'),
      counts.plan && plural(counts.plan, 'plan'),
    ].filter(Boolean) as string[]
  )
}

const capitalize = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const describeQuote = (x: Quote) => `asked “${x.question}”, you said “${x.answer}”.`

function composeChapter(facts: MonthFacts, previous: MonthFacts | null): string {
  const { counts, feeling, partOfDay, quote } = facts
  if (!counts.activeDays) {
    return 'A quiet month. Nothing was asked of you and nothing was lost.'
  }

  const sentences = [
    `You were here on ${plural(counts.activeDays, 'day')}${
      counts.activeDays > 1 && partOfDay ? `, mostly ${partOfDay}` : ''
    }.`,
    `You left ${describeCounts(counts)}.`,
  ]
  if (feeling) sentences.push(`${capitalize(feeling)} was the feeling you named most.`)
  if (quote) sentences.push(capitalize(describeQuote(quote)))

  // Growth is mentioned, decline is not.
  if (previous?.counts.activeDays) {
    const morePages = counts.journal - previous.counts.journal
    const moreDays = counts.activeDays - previous.counts.activeDays
    if (morePages > 0) sentences.push(`${plural(morePages, 'more page')} than the month before.`)
    else if (moreDays > 0) sentences.push(`${plural(moreDays, 'more day')} than the month before.`)
  }
  return sentences.join(' ')
}

function composeYearStory(facts: MonthFacts[]): string {
  const total = facts.reduce<MonthCounts>(
    (acc, { counts }) => {
      ;(Object.keys(acc) as (keyof MonthCounts)[]).forEach((key) => (acc[key] += counts[key]))
      return acc
    },
    { journal: 0, memory: 0, checkin: 0, care: 0, plan: 0, activeDays: 0, words: 0 }
  )
  if (!total.activeDays) return 'One year with LOT. A quiet one. The next page is open.'

  const sentences = [
    `One year with LOT. You were here on ${plural(total.activeDays, 'day')} and left ${describeCounts(total)}.`,
  ]
  if (total.words) sentences.push(`${plural(total.words, 'word')} of it in your own hand.`)

  const quoted = facts.filter((x) => x.quote)
  if (quoted.length > 1) {
    const first = quoted[0].quote!
    const last = quoted[quoted.length - 1].quote!
    sentences.push(`Near the start, ${describeQuote(first)}`)
    sentences.push(`Near the end, ${describeQuote(last)}`)
  }
  const fullest = facts.reduce((top, x, i) => {
    const score = (f: MonthFacts) => f.counts.activeDays + f.counts.journal
    return score(x) > score(facts[top]) ? i : top
  }, 0)
  sentences.push(`Your fullest month was ${USERSHIP_MONTHS[fullest].name}.`)
  sentences.push('The portrait is complete, and still evolving.')
  return sentences.join(' ')
}

/** `logs` must be ordered oldest first. */
export function buildUsershipYear(params: {
  startedAt: Date
  now: Date
  logs: YearLog[]
  timeZone?: string | null
}): UsershipYear {
  const { startedAt, now, logs, timeZone } = params
  const boundaries = Array.from({ length: MONTHS_IN_YEAR + 1 }, (_, i) =>
    addMonths(startedAt, i).getTime()
  )
  const completed = boundaries.slice(1).filter((end) => end <= now.getTime()).length

  const buckets: YearLog[][] = USERSHIP_MONTHS.map(() => [])
  logs.forEach((log) => {
    const at = new Date(log.createdAt).getTime()
    const index = boundaries.findIndex((start, i) => at >= start && at < boundaries[i + 1])
    if (index >= 0) buckets[index].push(log)
  })

  const readClock = createLocalClock(timeZone)
  const facts = buckets.map((bucket) => collectFacts(bucket, readClock))

  const months = USERSHIP_MONTHS.map((month, i): UsershipMonth => {
    if (i > completed) {
      return { ...month, state: 'ahead', mark: MARK_AHEAD, counts: null, chapter: null }
    }
    if (i === completed) {
      return { ...month, state: 'open', mark: MARK_OPEN, counts: facts[i].counts, chapter: null }
    }
    return {
      ...month,
      state: 'complete',
      mark: MARKS_BY_DEPTH[getDepth(facts[i].counts)],
      counts: facts[i].counts,
      chapter: composeChapter(facts[i], i > 0 ? facts[i - 1] : null),
    }
  })

  const isComplete = completed === MONTHS_IN_YEAR
  return {
    unlocked: Math.min(completed + 1, MONTHS_IN_YEAR),
    isComplete,
    months,
    yearStory: isComplete ? composeYearStory(facts) : null,
  }
}
