/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * The Usership Year — twelve months from a barebone UI to LOT® AI.
 *
 * Time opens a month. Practice deepens it. A quiet month is never taken away.
 * Single source of truth for the server compressor, the Month widget,
 * the System layout gate and the demo profile.
 */

export const USERSHIP_YEAR_MONTHS = 12

export type UsershipSeason = 'Awakening' | 'Exploration' | 'Integration' | 'Mastery'

export type UsershipMonth = {
  month: number
  name: string
  season: UsershipSeason
  badge: string
  affirmation: string
  /** The one self-care routine the month asks for */
  practice: string
  /** What becomes visible in the System tab, in plain words */
  opens: string
}

export const USERSHIP_MONTHS: UsershipMonth[] = [
  { month: 1, name: 'Arrival', season: 'Awakening', badge: '∘',
    affirmation: 'You arrived. That is the whole task.',
    practice: 'One check-in each morning.',
    opens: 'Memory, check-in, self-care, Log' },
  { month: 2, name: 'Rhythm', season: 'Awakening', badge: '∘∘',
    affirmation: 'You came back. A rhythm is only that, repeated.',
    practice: 'Check in, then set one intention.',
    opens: 'Recipes, intentions, planner' },
  { month: 3, name: 'Pattern', season: 'Awakening', badge: '∘≈',
    affirmation: 'What repeats is now visible to you.',
    practice: 'Name the mood before you explain it.',
    opens: 'Pattern insights, mood analytics, context prompts' },
  { month: 4, name: 'Depth', season: 'Exploration', badge: '≈',
    affirmation: 'You wrote past the first sentence.',
    practice: 'Three lines in the Log, on any evening.',
    opens: 'Narrative, goal journey' },
  { month: 5, name: 'Body', season: 'Exploration', badge: '≈∘',
    affirmation: 'You listened before the body had to repeat itself.',
    practice: 'One self-care practice before noon.',
    opens: 'Energy, ergonomics' },
  { month: 6, name: 'Mirror', season: 'Exploration', badge: '≈≈',
    affirmation: 'Half a year. You can recognize yourself in it.',
    practice: 'Read an old entry. Answer it.',
    opens: 'Citizen Index, interface evolution, metrics' },
  { month: 7, name: 'Kin', season: 'Integration', badge: '≈≋',
    affirmation: 'Care that began with you now reaches someone else.',
    practice: 'Send one kind message in Sync.',
    opens: 'Community pulse, cohort, conversations' },
  { month: 8, name: 'Direction', season: 'Integration', badge: '≋',
    affirmation: 'You know which way you are walking.',
    practice: 'Put one good thing on the calendar.',
    opens: 'Calendar, correlated indexes' },
  { month: 9, name: 'Coherence', season: 'Integration', badge: '≋∘',
    affirmation: 'What you feel, write and do have started to agree.',
    practice: 'Check in, care, write. The same day, once a week.',
    opens: 'Biofield state, signals, integrity' },
  { month: 10, name: 'Foresight', season: 'Mastery', badge: '≋≈',
    affirmation: 'You see the hard week before it arrives.',
    practice: 'Rest one day earlier than you need to.',
    opens: 'Quantum engine, AI feedback' },
  { month: 11, name: 'Authorship', season: 'Mastery', badge: '≋≋',
    affirmation: 'The story is in your handwriting.',
    practice: 'Write one entry to the person who arrived.',
    opens: 'Statistics, cosmic update, quantum sign' },
  { month: 12, name: 'LOT® AI', season: 'Mastery', badge: '≋≋≋',
    affirmation: 'One year. The system knows you because you told it.',
    practice: 'Keep the routine that kept you.',
    opens: 'Architect, system progress, the full instrument' },
]

// ── Folds ───────────────────────────────────────────────────────────────────
// Entries compress to a month, three months to a season, four seasons to a year.

export type UsershipFoldId = 'awakening' | 'exploration' | 'integration' | 'mastery' | 'year'

export type UsershipFoldSpec = {
  id: UsershipFoldId
  name: string
  from: number
  to: number
}

export const USERSHIP_FOLDS: UsershipFoldSpec[] = [
  { id: 'awakening', name: 'Awakening', from: 1, to: 3 },
  { id: 'exploration', name: 'Exploration', from: 4, to: 6 },
  { id: 'integration', name: 'Integration', from: 7, to: 9 },
  { id: 'mastery', name: 'Mastery', from: 10, to: 12 },
  { id: 'year', name: 'Year One', from: 1, to: 12 },
]

/** Said once, when the finished year is received. */
export const YEAR_AFFIRMATION = 'One year, made from your own words. It is yours to keep.'

/** Written to `metadata.month` when the finished year is received. */
export const YEAR_CLOSED_MONTH = USERSHIP_YEAR_MONTHS + 1

// ── Practice ────────────────────────────────────────────────────────────────

export type PracticeCounts = {
  journal: number
  checkIns: number
  mornings: number
  care: number
  memories: number
  activeDays: number
}

/** open: the month arrived. kept: it was used. deep: it was lived in. */
export type MonthDepth = 'open' | 'kept' | 'deep'

export function getMonthDepth(c: PracticeCounts): MonthDepth {
  const kinds = [c.journal, c.checkIns, c.care, c.memories].filter((n) => n > 0).length
  if (c.activeDays >= 20 && kinds === 4) return 'deep'
  if (c.activeDays >= 8 && kinds >= 2) return 'kept'
  return 'open'
}

/** The gentlest useful next action: whichever practice is quietest. */
export function getNextStep(c: PracticeCounts): string {
  const steps: Array<[number, string]> = [
    [c.mornings, 'Next: one morning check-in.'],
    [c.care, 'Next: one self-care practice.'],
    [c.journal, 'Next: one line in the Log.'],
    [c.memories, 'Next: one Memory answer.'],
  ]
  return steps.reduce((a, b) => (b[0] < a[0] ? b : a))[1]
}

const DEPTH_CELL: Record<MonthDepth, string> = { open: '□', kept: '▣', deep: '■' }

/** Twelve cells: "■ ▣ □ · · · · · · · · ·" */
export function renderYearTrack(depths: MonthDepth[]): string {
  return Array.from({ length: USERSHIP_YEAR_MONTHS }, (_, i) =>
    depths[i] ? DEPTH_CELL[depths[i]] : '·'
  ).join(' ')
}

// ── Month clock ─────────────────────────────────────────────────────────────
// Calendar arithmetic in the person's time zone, so a month turns at their
// midnight. A start on the 31st turns on the last day of shorter months.

const formatters = new Map<string, Intl.DateTimeFormat>()

function localDay(date: Date, timeZone?: string | null): [number, number, number] {
  const key = timeZone || ''
  let formatter = formatters.get(key)
  if (!formatter) {
    const options = { year: 'numeric', month: 'numeric', day: 'numeric' } as const
    try {
      formatter = new Intl.DateTimeFormat('en-US', { ...options, timeZone: timeZone || undefined })
    } catch {
      formatter = new Intl.DateTimeFormat('en-US', options) // unknown zone name
    }
    formatters.set(key, formatter)
  }
  const parts = formatter.formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)!.value)
  return [get('year'), get('month') - 1, get('day')]
}

const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month + 1, 0)).getUTCDate()

export function dayKey(date: Date, timeZone?: string | null): string {
  return localDay(date, timeZone).join('-')
}

/** Whole months completed between two moments. Negative before the start. */
export function monthsElapsed(start: Date, at: Date, timeZone?: string | null): number {
  const [y1, m1, d1] = localDay(start, timeZone)
  const [y2, m2, d2] = localDay(at, timeZone)
  const turn = Math.min(d1, daysIn(y2, m2))
  return (y2 - y1) * 12 + (m2 - m1) - (d2 < turn ? 1 : 0)
}

/** UTC day number on which the given month index begins. */
function monthStartDay(start: Date, index: number, timeZone?: string | null): number {
  const [y, m, d] = localDay(start, timeZone)
  const first = new Date(Date.UTC(y, m + index, 1))
  const day = Math.min(d, daysIn(first.getUTCFullYear(), first.getUTCMonth()))
  return Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), day) / 864e5
}

export function monthLength(start: Date, index: number, timeZone?: string | null): number {
  return monthStartDay(start, index + 1, timeZone) - monthStartDay(start, index, timeZone)
}

/** First and last calendar day of a month index, as UTC dates for display. */
export function monthRange(start: Date, index: number, timeZone?: string | null) {
  return {
    first: new Date(monthStartDay(start, index, timeZone) * 864e5),
    last: new Date((monthStartDay(start, index + 1, timeZone) - 1) * 864e5),
  }
}

export function daysUntilNextMonth(start: Date, now: Date, timeZone?: string | null): number {
  const [y, m, d] = localDay(now, timeZone)
  const next = monthStartDay(start, monthsElapsed(start, now, timeZone) + 1, timeZone)
  return next - Date.UTC(y, m, d) / 864e5
}

/** Month 1 is open from the first day; month 12 is the ceiling. */
export function currentUsershipMonth(start: Date, now: Date, timeZone?: string | null): number {
  const elapsed = Math.max(0, monthsElapsed(start, now, timeZone))
  return Math.min(USERSHIP_YEAR_MONTHS, elapsed + 1)
}

// ── Layout gate ─────────────────────────────────────────────────────────────

/**
 * How far the System layout has opened for this person.
 *
 * Only members whose Usership start was recorded (granted after this shipped)
 * begin barebone. Everyone else keeps the full layout: nothing a subscriber
 * already has is ever removed.
 */
export function getLayoutMonth(
  user: { tags: string[]; isAdmin?: boolean; metadata?: Record<string, any> } | null,
  now: Date = new Date()
): number {
  const startedAt = user?.metadata?.usershipStartedAt
  if (!user || !startedAt || user.isAdmin) return USERSHIP_YEAR_MONTHS
  const tags = user.tags.map((t) => t.toLowerCase())
  if (!tags.includes('usership') || tags.includes('rnd')) return USERSHIP_YEAR_MONTHS
  const start = new Date(startedAt)
  if (isNaN(start.getTime())) return USERSHIP_YEAR_MONTHS
  return currentUsershipMonth(start, now)
}

// ── API shape ───────────────────────────────────────────────────────────────

export type UsershipChapter = {
  month: number
  depth: MonthDepth
  counts: PracticeCounts
  /** Everything recorded that month: the raw side of the compression */
  entries: number
  /** One paragraph, delivered once the month is complete */
  story: string | null
}

export type UsershipFold = {
  id: UsershipFoldId
  /** Everything recorded across the span */
  entries: number
  story: string
}

export type UsershipYear = {
  currentMonth: number
  yearComplete: boolean
  daysToNext: number | null
  /** Highest month already opened, 0 if none. 13 once the finished year is received. */
  openedMonth: number
  /** Unlocked months only, oldest first */
  chapters: UsershipChapter[]
  /** Completed folds only: seasons in order, then the year */
  folds: UsershipFold[]
}

export const getFoldSpec = (id: UsershipFoldId) => USERSHIP_FOLDS.find((f) => f.id === id)!

export const countWords = (text: string) => text.split(/\s+/).filter(Boolean).length
