/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * The Usership Year — twelve months, four seasons, one interface that grows.
 *
 * Single source of truth, read by server and client.
 *   TIME opens a month. PRACTICE fills its badge.
 *   A paid month is never withheld; only its depth is earned.
 *
 * Product spec: docs/usership/LOT-USERSHIP-YEAR.md
 */

export const MONTHS_IN_YEAR = 12

/** Every N filled badges move the interface one month ahead of the calendar. */
export const FULL_BADGES_PER_STAGE = 3

export type UsershipSeason = 'Arrive' | 'Notice' | 'Connect' | 'Become'

/** Groups of widgets on the System tab that open during the year. */
export type UsershipModule =
  | 'direction'
  | 'energy'
  | 'body'
  | 'patterns'
  | 'journey'
  | 'story'
  | 'community'
  | 'craft'
  | 'instruments'
  | 'engine'
  | 'architect'

export type UsershipMonth = {
  month: number
  name: string
  season: UsershipSeason
  /** What the interface adds this month, in the user's words. */
  opens: string
  /** Shown when the month is reached. */
  affirmation: string
  modules: UsershipModule[]
}

export const USERSHIP_MONTHS: UsershipMonth[] = [
  { month: 1, name: 'Arrival', season: 'Arrive', modules: [],
    opens: 'Memory, morning check-in, self-care, Log',
    affirmation: 'You are here. That is the whole of the first month.' },
  { month: 2, name: 'Rhythm', season: 'Arrive', modules: ['direction'],
    opens: 'Intentions and Planner',
    affirmation: 'You came back. A rhythm is only that, repeated.' },
  { month: 3, name: 'Signal', season: 'Arrive', modules: ['energy'],
    opens: 'Energy and context prompts',
    affirmation: 'You have written enough to be heard clearly.' },
  { month: 4, name: 'Body', season: 'Notice', modules: ['body'],
    opens: 'Recipes and body ergonomics',
    affirmation: 'You treat the body as part of the conversation.' },
  { month: 5, name: 'Pattern', season: 'Notice', modules: ['patterns'],
    opens: 'Pattern insights and mood analytics',
    affirmation: 'What felt like weather turns out to have a shape.' },
  { month: 6, name: 'Direction', season: 'Notice', modules: ['journey'],
    opens: 'Goal journey and calendar',
    affirmation: 'You know which way you are facing. The rest is walking.' },
  { month: 7, name: 'Story', season: 'Connect', modules: ['story'],
    opens: 'Narrative and Citizen Index',
    affirmation: 'Your days have started to read as one story.' },
  { month: 8, name: 'Company', season: 'Connect', modules: ['community'],
    opens: 'Cohort and shared pulse',
    affirmation: 'You know yourself well enough to be good company.' },
  { month: 9, name: 'Craft', season: 'Connect', modules: ['craft'],
    opens: 'Calculator, game, images',
    affirmation: 'Care has become a craft. It leaves room to play.' },
  { month: 10, name: 'Instrument', season: 'Become', modules: ['instruments'],
    opens: 'Indexes, metrics and statistics',
    affirmation: 'You can read yourself without being told how.' },
  { month: 11, name: 'Engine', season: 'Become', modules: ['engine'],
    opens: 'Biofield engine, signals and integrity',
    affirmation: 'You see how it works, because you made it work.' },
  { month: 12, name: 'LOT® AI', season: 'Become', modules: ['architect'],
    opens: 'Architect. The complete personal OS',
    affirmation: 'The system is complete. It was made from you.' },
]

/** Shown once a whole year is behind the user, instead of Month 1's line. */
export const YEAR_AFFIRMATION = 'One year. The portrait is finished. You are not.'

/** Used in place of the affirmation when most check-ins that month were heavy. */
export const TENDER_AFFIRMATION =
  'That was a heavy month, and you still checked in. Nothing more is asked of you.'

/** Used when nothing was recorded. Absence is never scored aloud. */
export const QUIET_STORY = 'A quiet month. The system held your place.'

export const getUsershipMonth = (month: number): UsershipMonth =>
  USERSHIP_MONTHS[Math.min(MONTHS_IN_YEAR, Math.max(1, month)) - 1]

// ── Badge depth ─────────────────────────────────────────────────────────────

/** held = the month was opened; practised = lived in; full = a steady practice. */
export type BadgeDepth = 'held' | 'practised' | 'full'

export type PracticeStats = {
  journal: number
  answers: number
  checkIns: number
  mornings: number
  selfCare: number
  activeDays: number
  entries: number
  words: number
}

/** The practice that fills a badge. About three quiet minutes every other day. */
export const FULL_PRACTICE = { days: 15, thoughts: 12, checkIns: 8, selfCare: 4 }
export const PRACTISED_DAYS = 6

export function getBadgeDepth(s: PracticeStats): BadgeDepth {
  if (
    s.activeDays >= FULL_PRACTICE.days &&
    s.journal + s.answers >= FULL_PRACTICE.thoughts &&
    s.checkIns >= FULL_PRACTICE.checkIns &&
    s.selfCare >= FULL_PRACTICE.selfCare
  ) return 'full'
  return s.activeDays >= PRACTISED_DAYS ? 'practised' : 'held'
}

// ── Interface stage ─────────────────────────────────────────────────────────

/** Stage 1 is the bare interface, stage 12 the complete one. */
export function getInterfaceStage(year: number, month: number, fullBadges = 0): number {
  if (year > 1) return MONTHS_IN_YEAR
  return Math.min(MONTHS_IN_YEAR, month + Math.floor(fullBadges / FULL_BADGES_PER_STAGE))
}

export function isModuleOpen(module: UsershipModule, stage: number): boolean {
  const opensAt = USERSHIP_MONTHS.find((m) => m.modules.includes(module))
  return !opensAt || stage >= opensAt.month
}

// ── Then and now ────────────────────────────────────────────────────────────

/** From this month on, a chapter carries the line that opened the year. */
export const FIRST_LINE_FROM = 6

/**
 * The opening sentence of month one, shown beside later chapters so the
 * distance travelled can be read. Never returns a heavy month to someone, and
 * never a sentence that only counts entries.
 */
export function getFirstLine(chapter: UsershipChapter, chapters: UsershipChapter[]): string | null {
  if (chapter.month < FIRST_LINE_FROM || chapter.heavy) return null
  const first = chapters.find((c) => c.year === chapter.year && c.month === 1)
  if (!first?.isWritten || first.heavy) return null
  return first.story.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? null
}

// ── Payloads ────────────────────────────────────────────────────────────────

/** month: one month. season: three months in one. year: twelve in one. */
export type ChapterScope = 'month' | 'season' | 'year'

export function getChapterScope(month: number): ChapterScope {
  if (month === MONTHS_IN_YEAR) return 'year'
  return month % 3 === 0 ? 'season' : 'month'
}

export const getScopeSpan = (scope: ChapterScope): number =>
  scope === 'year' ? MONTHS_IN_YEAR : scope === 'season' ? 3 : 1

export type UsershipChapter = {
  /** Months since the start, 1-based; keeps counting after the first year. */
  index: number
  year: number
  month: number
  scope: ChapterScope
  /** Most check-ins were heavy: the interface stays gentle. */
  heavy: boolean
  story: string
  /** Compressed from the person's own words, not composed from counts. */
  isWritten: boolean
  /** What the paragraph was made from: one, three or twelve months. */
  source: { entries: number; words: number }
  /** Practice in this month alone; fills the badge. */
  stats: PracticeStats
  depth: BadgeDepth
}

export type UsershipYear = {
  startedAt: string
  year: number
  month: number
  stage: number
  nextMonthAt: string
  /** The month in progress. */
  practice: PracticeStats
  /** Completed months, oldest first, at most the last twelve. */
  chapters: UsershipChapter[]
}

/** What anyone may see on a public OS page. Stories stay private. */
export type PublicUsershipYear = {
  year: number
  month: number
  /** Present for the demo account only. */
  chapters?: UsershipChapter[]
}
