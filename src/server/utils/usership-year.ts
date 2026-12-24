/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

import dayjs, { type Dayjs } from '#server/utils/dayjs'
import {
  USERSHIP_DEPTH_MARK,
  USERSHIP_FUTURE_MARK,
  USERSHIP_MONTHS,
  USERSHIP_YEAR,
  type UsershipLens,
} from '#shared/constants/usership-year'
import type {
  Log,
  User,
  UsershipChapter,
  UsershipDepth,
  UsershipFacts,
  UsershipYear,
} from '#shared/types'

/**
 * Usership Year — compresses twelve months of log into twelve chapters.
 *
 * Everything here is counted, never generated: a chapter only states what the
 * log can prove, so it reads the same on every device and needs no AI key.
 */

export const KEPT_EVENT = 'usership_month'

const CARE_EVENTS = ['self_care_complete', 'self_care_completed']

export const YEAR_EVENTS = [
  'note',
  'answer',
  'emotional_checkin',
  ...CARE_EVENTS,
  KEPT_EVENT,
]

export type YearLog = Pick<
  Log,
  'event' | 'text' | 'metadata' | 'context' | 'createdAt'
>

const HARD_STATES = [
  'anxious',
  'overwhelmed',
  'exhausted',
  'tired',
  'restless',
  'uncertain',
]

// A celebration must not read someone's worst day back to them.
// Notes containing these never contribute the month's returning word.
const TENDER =
  /can't|cannot|lost|alone|empty|numb|hurt|pain|die|dying|dead|death|suicid|kill|hate|cry|grief|funeral|divorce|abus|assault|panic|afraid|hopeless|worthless|broken/i

type Entry = YearLog & { at: Dayjs; dayKey: string }

type Month = {
  entries: Entry[]
  facts: UsershipFacts
  depth: UsershipDepth
  heavy: boolean
}

type Options = {
  now?: Date
  // Injected so the archetype comes from the same analysis as the profile
  archetypeOf?: (logs: YearLog[]) => string | null
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`

const wordsOf = (text: string | null): string[] =>
  (text || '').toLowerCase().match(/\p{L}+(?:['’]\p{L}+)*/gu) || []

const countBy = (xs: string[]): Array<[string, number]> => {
  const counts = new Map<string, number>()
  for (const x of xs) counts.set(x, (counts.get(x) || 0) + 1)
  return [...counts].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1))
}

const notesOf = (month: Month) =>
  month.entries.filter((x) => x.event === 'note')

export function getUsershipStart(
  user: Pick<User, 'joinedAt' | 'createdAt' | 'metadata'>
): Date {
  // usershipStartedAt is stamped when the tag is granted. Members from before
  // that stamp existed fall back to the day they joined LOT.
  const stamped = user.metadata?.usershipStartedAt
  return new Date(stamped || user.joinedAt || user.createdAt)
}

function depthOf(activeDays: number): UsershipDepth {
  if (activeDays >= 20) return 'deep'
  if (activeDays >= 10) return 'steady'
  if (activeDays >= 1) return 'light'
  return 'quiet'
}

function summarize(entries: Entry[]): Month {
  const of = (event: string) => entries.filter((x) => x.event === event)
  const notes = of('note')
  const checkIns = of('emotional_checkin')
  const activeDays = new Set(entries.map((x) => x.dayKey)).size
  const hard = checkIns.filter((x) =>
    HARD_STATES.includes(x.metadata?.emotionalState)
  ).length
  return {
    entries,
    depth: depthOf(activeDays),
    heavy: checkIns.length >= 3 && hard / checkIns.length > 0.5,
    facts: {
      activeDays,
      entries: notes.length,
      words: notes.reduce((sum, x) => sum + wordsOf(x.text).length, 0),
      checkIns: checkIns.length,
      morningCheckIns: checkIns.filter(
        (x) => x.metadata?.checkInType === 'morning'
      ).length,
      careActions: entries.filter((x) => CARE_EVENTS.includes(x.event)).length,
      answers: of('answer').length,
    },
  }
}

/**
 * The word that returned most this month and is rarer in the months before it.
 * Comparing a person to their own past filters filler in any language, where a
 * stopword list would only work in English.
 */
function returningWord(month: Month, previous: Month[]): string | null {
  const daysByWord = (notes: Entry[]) => {
    const days = new Map<string, Set<string>>()
    for (const note of notes) {
      for (const word of wordsOf(note.text)) {
        if (word.length < 4) continue
        if (!days.has(word)) days.set(word, new Set())
        days.get(word)!.add(note.dayKey)
      }
    }
    return days
  }
  const past = previous.flatMap(notesOf)
  const pastDays = new Set(past.map((x) => x.dayKey)).size
  const calm = notesOf(month).filter((x) => !TENDER.test(x.text || ''))
  const calmDays = new Set(calm.map((x) => x.dayKey)).size
  if (pastDays < 5 || !calmDays) return null

  const pastWords = daysByWord(past)
  let best: { word: string; days: number } | null = null
  for (const [word, { size }] of daysByWord(calm)) {
    if (size < 3) continue
    const before = (pastWords.get(word)?.size || 0) / pastDays
    if (size / calmDays < before * 2) continue
    if (!best || size > best.days || (size === best.days && word < best.word)) {
      best = { word, days: size }
    }
  }
  return best?.word || null
}

function longestGap(month: Month): number {
  const days = [...new Set(month.entries.map((x) => x.dayKey))].sort()
  let gap = 0
  for (let i = 1; i < days.length; i++) {
    gap = Math.max(gap, dayjs(days[i]).diff(days[i - 1], 'day') - 1)
  }
  return gap
}

/** One sentence per lens, or null when the log cannot support it. */
function readLens(
  lens: UsershipLens,
  index: number,
  months: Month[],
  options: Options
): string | null {
  const month = months[index]
  const { facts, entries } = month

  switch (lens) {
    case 'presence':
      return facts.entries
        ? `You wrote ${plural(facts.entries, 'entry', 'entries')}.`
        : null

    case 'rhythm': {
      if (entries.length < 5) return null
      const [[part]] = countBy(
        entries.map(({ at }) => {
          const hour = at.hour()
          if (hour >= 5 && hour < 12) return 'in the morning'
          if (hour >= 12 && hour < 17) return 'in the afternoon'
          if (hour >= 17 && hour < 22) return 'in the evening'
          return 'at night'
        })
      )
      return `You came most often ${part}.`
    }

    case 'word': {
      const word = returningWord(month, months.slice(0, index))
      return word ? `The word that kept returning was “${word}”.` : null
    }

    case 'care':
      return facts.careActions
        ? `You took care of yourself ${facts.careActions === 1 ? 'once' : `${facts.careActions} times`}.`
        : null

    case 'weather': {
      const skies = entries
        .map((x) => x.context?.weatherDescription)
        .filter((x): x is string => typeof x === 'string' && !!x)
      if (skies.length < 5) return null
      const [[sky]] = countBy(skies.map((x) => x.toLowerCase()))
      return `The sky over most of it: ${sky}.`
    }

    case 'mirror': {
      const first = months[0].facts.activeDays
      if (index === 0 || !first || facts.activeDays <= first) return null
      return `Month 1 held ${plural(first, 'day')}. This one held ${facts.activeDays}.`
    }

    case 'depth': {
      const [longest] = notesOf(month)
        .map((x) => ({ at: x.at, words: wordsOf(x.text).length }))
        .sort((a, b) => b.words - a.words)
      return longest && longest.words >= 30
        ? `Your longest entry was ${longest.at.format('MMMM D')}, ${plural(longest.words, 'word')}.`
        : null
    }

    case 'name': {
      const name = options.archetypeOf?.(
        months.slice(0, index + 1).flatMap((x) => x.entries)
      )
      return name ? `The name for how you live: ${name}.` : null
    }

    case 'return': {
      const gap = longestGap(month)
      return gap >= 3
        ? `You were away ${plural(gap, 'day')}, and you came back.`
        : null
    }

    case 'season': {
      const fullest = months
        .slice(0, index + 1)
        .map((x, i) => ({ number: i + 1, days: x.facts.activeDays }))
        .sort((a, b) => b.days - a.days)[0]
      return fullest.days
        ? `Your fullest month so far is Month ${fullest.number}, ${USERSHIP_YEAR[fullest.number - 1].name}.`
        : null
    }

    case 'foresight': {
      // Count days, not entries, so one busy Tuesday does not define the week
      const days = new Map(entries.map((x) => [x.dayKey, x.at.format('dddd')]))
      if (days.size < 5) return null
      const [[weekday, count]] = countBy([...days.values()])
      return count >= 3 ? `${weekday} is your most regular day.` : null
    }

    case 'year': {
      const total = totalFacts(months.slice(0, index + 1))
      return `Across the year: ${plural(total.activeDays, 'day')}, ${plural(total.words, 'word')}.`
    }
  }
}

function totalFacts(months: Month[]) {
  return months.reduce(
    (sum, { facts }) => ({
      activeDays: sum.activeDays + facts.activeDays,
      words: sum.words + facts.words,
      careActions: sum.careActions + facts.careActions,
    }),
    { activeDays: 0, words: 0, careActions: 0 }
  )
}

/** The month's own lens first, then the most recent ones that have an answer. */
function composeStory(index: number, months: Month[], options: Options): string {
  const month = months[index]
  if (month.depth === 'quiet') {
    return 'A quiet month. Nothing was written, and the page was kept for you.'
  }
  const lead = `You were here ${plural(month.facts.activeDays, 'day')}.`
  const read: string[] = []
  for (let i = index; i >= 0 && read.length < 3; i--) {
    const sentence = readLens(USERSHIP_YEAR[i].lens, index, months, options)
    if (sentence) read.push(sentence)
  }
  return [lead, ...read].join(' ')
}

function compress(months: Month[]): string | null {
  if (!months.length) return null
  const total = totalFacts(months)
  if (!total.activeDays) return null
  const span = months.length === 1 ? 'One month' : `${months.length} months`
  const parts = [plural(total.activeDays, 'day')]
  if (total.words) parts.push(plural(total.words, 'word'))
  if (total.careActions) parts.push(plural(total.careActions, 'act of care', 'acts of care'))
  return `${span}: ${parts.join(', ')}.`
}

export function buildUsershipYear(
  start: Date,
  timeZone: string | null,
  logs: YearLog[],
  options: Options = {}
): UsershipYear {
  const local = (date: Date) =>
    timeZone ? dayjs(date).tz(timeZone) : dayjs.utc(date)
  // Months turn at local midnight. Wall-clock strings avoid DST drift.
  const startDay = dayjs.utc(local(start).format('YYYY-MM-DD'))
  const today = dayjs.utc(local(options.now || new Date()).format('YYYY-MM-DD'))
  const opensOn = (index: number) => startDay.add(index, 'month')

  let closed = 0
  while (closed < USERSHIP_MONTHS && !today.isBefore(opensOn(closed + 1))) {
    closed++
  }

  const kept = new Map<number, string>()
  const buckets: Entry[][] = Array.from({ length: USERSHIP_MONTHS }, () => [])
  const edges = Array.from({ length: USERSHIP_MONTHS + 1 }, (_, i) =>
    opensOn(i).format('YYYY-MM-DD')
  )
  for (const log of logs) {
    if (log.event === KEPT_EVENT) {
      const number = Number(log.metadata?.month)
      if (log.text && !kept.has(number)) kept.set(number, log.text)
      continue
    }
    if (log.event === 'note' && !log.text?.trim()) continue
    const at = local(new Date(log.createdAt))
    const dayKey = at.format('YYYY-MM-DD')
    const index = edges.findIndex(
      (edge, i) => i < USERSHIP_MONTHS && dayKey >= edge && dayKey < edges[i + 1]
    )
    if (index >= 0) buckets[index].push({ ...log, at, dayKey })
  }

  const months = buckets.map(summarize)
  const closedMonths = months.slice(0, closed)
  const chapters = closedMonths.map((month, i): UsershipChapter => {
    const { number, name, badge, affirmation } = USERSHIP_YEAR[i]
    return {
      number,
      name,
      badge,
      depth: month.depth,
      facts: month.facts,
      story: kept.get(number) || composeStory(i, months, options),
      affirmation: month.heavy
        ? 'This was a heavy month. You kept the record anyway.'
        : month.depth === 'quiet'
        ? 'Nothing is owed. The next page is open.'
        : affirmation,
      kept: kept.has(number),
    }
  })

  const complete = closed === USERSHIP_MONTHS
  const current = Math.min(closed + 1, USERSHIP_MONTHS)
  const marks = chapters.map((x) => USERSHIP_DEPTH_MARK[x.depth])

  return {
    current,
    unlocked: current,
    day: Math.max(1, today.diff(startDay, 'day') + 1),
    complete,
    daysToNext: complete ? null : opensOn(closed + 1).diff(today, 'day'),
    line: marks.join('').padEnd(USERSHIP_MONTHS, USERSHIP_FUTURE_MARK),
    chapters,
    compressed: compress(closedMonths),
  }
}
