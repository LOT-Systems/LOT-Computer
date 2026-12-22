/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Usership journey — twelve months, twelve chapters.
 *
 * Two independent axes:
 *   TIME opens a chapter. One per month of Usership. Never lost, never locked.
 *   PRACTICE fills it. Log entries, Memory answers, check-ins and self-care
 *   decide how much the chapter has to say.
 *
 * Pure functions only: shared by the server (which seals chapters) and the
 * client (which displays them). Spec: docs/technical/USERSHIP-12-MONTH-JOURNEY.md
 */

export const JOURNEY_MONTHS = 12

export type JourneyMonth = {
  month: number
  season: string
  title: string
  affirmation: string
}

export const JOURNEY: JourneyMonth[] = [
  { month: 1, season: 'Opening', title: 'Arrival', affirmation: 'You arrived, and you came back. That is the whole first month.' },
  { month: 2, season: 'Opening', title: 'Rhythm', affirmation: 'Two months. Your days have begun to repeat on purpose.' },
  { month: 3, season: 'Opening', title: 'Pattern', affirmation: 'Three months. There is a shape here, and you drew it.' },
  { month: 4, season: 'Practice', title: 'Care', affirmation: 'Four months. Looking after yourself is part of the day now.' },
  { month: 5, season: 'Practice', title: 'Depth', affirmation: 'Five months. You have gone past the first answer.' },
  { month: 6, season: 'Practice', title: 'Mirror', affirmation: 'Half a year. You can read yourself from here.' },
  { month: 7, season: 'Self', title: 'Voice', affirmation: 'Seven months. The words in your Log sound like you.' },
  { month: 8, season: 'Self', title: 'Weather', affirmation: 'Eight months. Hard days pass through. You have the record.' },
  { month: 9, season: 'Self', title: 'Direction', affirmation: 'Nine months. What you return to is where you are going.' },
  { month: 10, season: 'LOT® AI', title: 'Dialogue', affirmation: "Ten months. The questions are as much yours as the system's." },
  { month: 11, season: 'LOT® AI', title: 'Foresight', affirmation: 'Eleven months. You know what this season asks of you.' },
  { month: 12, season: 'LOT® AI', title: 'Portrait', affirmation: 'One year. The portrait is yours. It keeps moving.' },
]

/** Shown instead of the month's affirmation when little was written. Praise must be true. */
export const QUIET_AFFIRMATION = 'A quiet month. The system held your place.'

/** Awarded when a season closes: months 3, 6, 9 and 12. */
export const SEASON_SEALS: Record<number, string> = { 3: '∘', 6: '≈', 9: '≋', 12: '◉' }

export type JourneyFill = 'quiet' | 'kept' | 'full'

export const FILL_SYMBOL: Record<JourneyFill, string> = { quiet: '○', kept: '◐', full: '●' }

export type JourneyStats = {
  entries: number
  answers: number
  checkIns: number
  selfCare: number
  activeDays: number
  /** Words the person wrote: Log entries plus Memory answers. */
  words: number
  firstMood: string | null
  lastMood: string | null
}

export type JourneyChapter = {
  month: number
  title: string
  story: string
  fill: JourneyFill
  stats: JourneyStats
  /** True when the story was compressed from the person's own words, false when it only states the record. */
  isCompressed: boolean
  /** ISO dates; absent on the demo account. */
  periodStart?: string
  periodEnd?: string
  readAt?: string | null
}

export type JourneyResponse = {
  hasUsership: boolean
  monthsUnlocked: number
  chapters: JourneyChapter[]
  /** The chapter being written now. Null once the year is complete. */
  current: { month: number; day: number; days: number; fill: JourneyFill; stats: JourneyStats } | null
}

export const JOURNEY_EVENTS = [
  'note',
  'answer',
  'emotional_checkin',
  'self_care_complete',
  'self_care_completed',
] as const

type JourneyLog = {
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  createdAt: Date | string
}

const DAY_MS = 24 * 60 * 60 * 1000

/** Adds calendar months in UTC, clamping to month end (31 Jan + 1 = 28/29 Feb). */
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

/** Complete months since the start, 0-12. Always counted from the start date, so clamping never drifts. */
export function countMonthsUnlocked(start: Date, now: Date): number {
  let months = 0
  while (months < JOURNEY_MONTHS && addMonths(start, months + 1) <= now) months++
  return months
}

export function getMonthPeriod(start: Date, month: number): { from: Date; to: Date } {
  return { from: addMonths(start, month - 1), to: addMonths(start, month) }
}

export function getDayOfMonth(start: Date, month: number, now: Date): { day: number; days: number } {
  const { from, to } = getMonthPeriod(start, month)
  const days = Math.round((to.getTime() - from.getTime()) / DAY_MS)
  const day = Math.floor((now.getTime() - from.getTime()) / DAY_MS) + 1
  return { day: Math.min(Math.max(day, 1), days), days }
}

const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length

function getDayKey(date: Date, timeZone?: string | null): string {
  try {
    return date.toLocaleDateString('en-CA', { timeZone: timeZone || 'UTC' })
  } catch {
    return date.toISOString().slice(0, 10)
  }
}

export function getJourneyStats(logs: JourneyLog[], timeZone?: string | null): JourneyStats {
  const stats: JourneyStats = {
    entries: 0,
    answers: 0,
    checkIns: 0,
    selfCare: 0,
    activeDays: 0,
    words: 0,
    firstMood: null,
    lastMood: null,
  }
  const days = new Set<string>()
  const sorted = [...logs].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  )

  for (const log of sorted) {
    if (log.event === 'note') {
      // The Log tab keeps one empty note open as its input. It is not an entry.
      const text = (log.text || '').trim()
      if (!text) continue
      stats.entries++
      stats.words += countWords(text)
    } else if (log.event === 'answer') {
      stats.answers++
      stats.words += countWords(String(log.metadata?.answer || ''))
    } else if (log.event === 'emotional_checkin') {
      stats.checkIns++
      const mood = log.metadata?.emotionalState
      if (typeof mood === 'string' && mood) {
        stats.firstMood = stats.firstMood ?? mood
        stats.lastMood = mood
      }
    } else if (log.event === 'self_care_complete' || log.event === 'self_care_completed') {
      stats.selfCare++
    } else {
      continue
    }
    days.add(getDayKey(new Date(log.createdAt), timeZone))
  }

  stats.activeDays = days.size
  return stats
}

/**
 * Presence first, breadth second. Volume alone never fills a chapter, so
 * nobody is rewarded for clicking the same button many times.
 */
export function getJourneyFill(stats: JourneyStats): JourneyFill {
  const channels = [stats.entries, stats.answers, stats.checkIns, stats.selfCare].filter(
    (count) => count > 0
  ).length
  if (stats.activeDays >= 16 && channels >= 3) return 'full'
  if (stats.activeDays >= 5) return 'kept'
  return 'quiet'
}

/** Twelve cells in four seasons: 5 -> "▪▪▪ ▪▪· ··· ···" */
export function getJourneyBar(monthsUnlocked: number): string {
  return [0, 3, 6, 9]
    .map((offset) =>
      [1, 2, 3].map((n) => (offset + n <= monthsUnlocked ? '▪' : '·')).join('')
    )
    .join(' ')
}

const plural = (count: number, one: string, many: string) =>
  `${count.toLocaleString('en-US')} ${count === 1 ? one : many}`

export function describeStats(stats: JourneyStats): string {
  return (
    [
      stats.entries && plural(stats.entries, 'entry', 'entries'),
      stats.answers && plural(stats.answers, 'answer', 'answers'),
      stats.checkIns && plural(stats.checkIns, 'check-in', 'check-ins'),
      stats.selfCare && `${stats.selfCare.toLocaleString('en-US')} self-care`,
    ]
      .filter(Boolean)
      .join(' · ') || 'Nothing written yet'
  )
}

/** The compression made visible: "3,214 words became 71." Only claimed when it is true. */
export function describeCompression(
  chapter: Pick<JourneyChapter, 'stats' | 'story' | 'isCompressed'>
): string | null {
  const after = countWords(chapter.story)
  if (!chapter.isCompressed || chapter.stats.words <= after) return null
  return `${chapter.stats.words.toLocaleString('en-US')} words became ${after}.`
}

export const MONTH_ONE_LINE_FROM = 6

/**
 * The distance travelled, in the person's own record: the sentence that opened
 * month one, to set under a later chapter. Only from half a year, and only when
 * it was compressed from the person's own words.
 */
export function getMonthOneLine(
  first: JourneyChapter | undefined,
  chapter: JourneyChapter
): string | null {
  if (first?.month !== 1 || !first.isCompressed || chapter.month < MONTH_ONE_LINE_FROM) return null
  return first.story.match(/\S.*?[.!?…]["”]?(?=\s|$)/)?.[0] ?? null
}

/** The chapter without AI. States only what the record holds; the counts are displayed under it. */
export function composeChapter(month: number, stats: JourneyStats): string {
  if (stats.activeDays === 0) {
    return 'A quiet month. Nothing was written, and nothing was lost. The system held your place.'
  }
  const sentences = [`You were here on ${plural(stats.activeDays, 'day', 'days')}.`]
  if (stats.firstMood && stats.lastMood) {
    sentences.push(
      stats.firstMood === stats.lastMood
        ? stats.checkIns > 1
          ? `It opened and closed ${stats.lastMood}.`
          : `You marked it ${stats.lastMood}.`
        : `It opened ${stats.firstMood} and closed ${stats.lastMood}.`
    )
  }
  if (month === JOURNEY_MONTHS) sentences.push('The first year is complete.')
  return sentences.join(' ')
}
