/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Usership Year — the twelve-month arc of the paid tier.
 *
 * Two rules hold everywhere in this module:
 *   1. Time opens the month. Nothing here can lock a paid month.
 *   2. Practice deepens it. Entries change what the chapter can say.
 *
 * Pure data and pure functions. Shared by server, client and demo account.
 * Spec: docs/technical/USERSHIP-12-MONTH-EVOLUTION.md
 */

export type UsershipAct = 'Arrival' | 'Practice' | 'Depth' | 'Authorship'

export type UsershipMonth = {
  month: number // 1-12
  act: UsershipAct
  title: string
  seal: string // monochrome text glyph, no emoji presentation
  affirmation: string // shown once, when the month opens
  focus: string // the practice the month leans on
  span: number // how many months the closing chapter folds
}

/**
 * Each act has one shape that fills over its three months. The open circle of
 * month 3 returns in the last act and is filled at the end of the year.
 */
export const USERSHIP_YEAR: readonly UsershipMonth[] = [
  { month: 1, act: 'Arrival', title: 'Signal', seal: '·', span: 1,
    affirmation: 'You arrived. That is the whole task.',
    focus: 'Answer one Memory question when it appears.' },
  { month: 2, act: 'Arrival', title: 'Rhythm', seal: '∘', span: 1,
    affirmation: 'You came back. Returning is the practice.',
    focus: 'Check in on the mornings you open LOT.' },
  { month: 3, act: 'Arrival', title: 'Pattern', seal: '○', span: 3,
    affirmation: 'Some of this is repeating. It is yours to notice.',
    focus: 'Write one line in the Log about something that repeats.' },
  { month: 4, act: 'Practice', title: 'Care', seal: '□', span: 1,
    affirmation: 'You can be on your own side.',
    focus: 'Finish one self-care moment on a hard day.' },
  { month: 5, act: 'Practice', title: 'Language', seal: '▣', span: 1,
    affirmation: 'Your own words are enough.',
    focus: 'Write in the Log the way you speak.' },
  { month: 6, act: 'Practice', title: 'Mirror', seal: '■', span: 3,
    affirmation: 'Stand still for a moment and look.',
    focus: 'Read an old entry, then answer it.' },
  { month: 7, act: 'Depth', title: 'Weather', seal: '◇', span: 1,
    affirmation: 'A low day is weather. It is not the climate.',
    focus: 'Check in on low days as well as good ones.' },
  { month: 8, act: 'Depth', title: 'Thread', seal: '◈', span: 1,
    affirmation: 'One thing has run through all of this.',
    focus: 'Name the thread in one line.' },
  { month: 9, act: 'Depth', title: 'Compass', seal: '◆', span: 3,
    affirmation: 'You know more about what you want than you did.',
    focus: 'Set one intention and leave the rest.' },
  { month: 10, act: 'Authorship', title: 'Voice', seal: '◎', span: 1,
    affirmation: 'You can say it without the preface.',
    focus: 'Write one entry you would stand by in a year.' },
  { month: 11, act: 'Authorship', title: 'Archive', seal: '◉', span: 1,
    affirmation: 'What you kept is a kind of self-portrait.',
    focus: 'Decide what comes with you.' },
  { month: 12, act: 'Authorship', title: 'Portrait', seal: '●', span: 12,
    affirmation: 'This month does not have to sum up the others.',
    focus: 'Read the year. Change nothing.' },
]

/** Shown instead of a month's affirmation when a full year has just closed. */
export const YEAR_AFFIRMATION = 'This is who was here.'

/** Definition for an absolute month. Month 13 rereads month 1, and so on. */
export function getUsershipMonth(absoluteMonth: number): UsershipMonth {
  const index = Math.max(0, Math.floor(absoluteMonth) - 1) % 12
  return USERSHIP_YEAR[index]
}

/** Calendar-month addition in UTC, clamped to month end (Jan 31 + 1 = Feb 28). */
export function addMonths(anchor: Date, count: number): Date {
  const y = anchor.getUTCFullYear()
  const m = anchor.getUTCMonth() + count
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  return new Date(Date.UTC(
    y, m, Math.min(anchor.getUTCDate(), lastDay),
    anchor.getUTCHours(), anchor.getUTCMinutes(),
    anchor.getUTCSeconds(), anchor.getUTCMilliseconds()
  ))
}

/** Full months completed since the anchor. Always measured from the anchor, so it never drifts. */
export function getCompletedMonths(anchor: Date, now: Date): number {
  if (now.getTime() <= anchor.getTime()) return 0
  const guess =
    (now.getUTCFullYear() - anchor.getUTCFullYear()) * 12 +
    (now.getUTCMonth() - anchor.getUTCMonth())
  return addMonths(anchor, guess).getTime() <= now.getTime() ? guess : guess - 1
}

export type PracticeCounts = {
  journal: number
  journalWords: number
  answers: number
  checkIns: number
  morningCheckIns: number
  selfCare: number
  activeDays: number
}

export const EMPTY_COUNTS: PracticeCounts = {
  journal: 0, journalWords: 0, answers: 0, checkIns: 0,
  morningCheckIns: 0, selfCare: 0, activeDays: 0,
}

export function countEntries(c: PracticeCounts): number {
  return c.journal + c.answers + c.checkIns + c.selfCare
}

export function sumCounts(list: PracticeCounts[]): PracticeCounts {
  return list.reduce((acc, c) => ({
    journal: acc.journal + c.journal,
    journalWords: acc.journalWords + c.journalWords,
    answers: acc.answers + c.answers,
    checkIns: acc.checkIns + c.checkIns,
    morningCheckIns: acc.morningCheckIns + c.morningCheckIns,
    selfCare: acc.selfCare + c.selfCare,
    activeDays: acc.activeDays + c.activeDays,
  }), EMPTY_COUNTS)
}

/** How much a month had to work with. Descriptive only: it never gates or scores. */
export type MonthDepth = 'quiet' | 'traced' | 'written'

export function getMonthDepth(c: PracticeCounts): MonthDepth {
  if (countEntries(c) < 5) return 'quiet'
  if (c.journal >= 4 || c.answers >= 12) return 'written'
  return 'traced'
}

export function countWords(text: string): number {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`

/** "6 journal entries, 14 answers, 9 check-ins, 11 self-care moments" */
export function describeCounts(c: PracticeCounts): string {
  return [
    c.journal && plural(c.journal, 'journal entry', 'journal entries'),
    c.answers && plural(c.answers, 'answer', 'answers'),
    c.checkIns && plural(c.checkIns, 'check-in', 'check-ins'),
    c.selfCare && plural(c.selfCare, 'self-care moment', 'self-care moments'),
  ].filter(Boolean).join(', ')
}

/** "214 entries over 3 months → 71 words". The visible proof of compression. */
export function describeCompression(entries: number, span: number, text: string): string {
  const over = span > 1 ? ` over ${span} months` : ''
  return `${plural(entries, 'entry', 'entries')}${over} → ${plural(countWords(text), 'word', 'words')}`
}

/**
 * Chapter without an AI engine: only facts that are in the record.
 * Used when AI is unavailable and for quiet months, where a model would have to invent.
 */
export function composeChapter(absoluteMonth: number, counts: PracticeCounts, span = 1): string {
  const def = getUsershipMonth(absoluteMonth)
  const period = span > 1 ? `These ${span === 12 ? 'twelve' : 'three'} months` : 'This month'
  const entries = countEntries(counts)

  if (entries === 0) {
    return `${period} left no entries. Nothing is owed, and ${def.title} stays open to you.`
  }
  const lines = [
    `${period} left a trace on ${plural(counts.activeDays, 'day', 'days')}: ${describeCounts(counts)}.`,
  ]
  if (counts.journalWords > 0) {
    lines.push(`You put ${plural(counts.journalWords, 'word', 'words')} of your own into the Log.`)
  }
  if (counts.morningCheckIns >= 3) {
    lines.push(`${counts.morningCheckIns} of the check-ins came in the morning.`)
  }
  if (getMonthDepth(counts) === 'quiet') lines.push('It was a quiet stretch, and it still counts.')
  return lines.join(' ')
}

export type UsershipChapter = {
  month: number // absolute month, 1-based
  title: string
  seal: string
  act: UsershipAct
  span: number
  entries: number // source entries across the span
  depth: MonthDepth
  text: string
  source: 'ai' | 'record' | 'demo'
}

export type UsershipEvolution = {
  since: string
  sinceIsEstimate: boolean // true when the paid start was never recorded
  completed: number // full months completed
  current: number // absolute month in progress
  unlocked: number // 1-12
  counts: PracticeCounts // month in progress
  nextMonthAt: string
  chapters: UsershipChapter[] // completed months, oldest first, last 12 at most
}
