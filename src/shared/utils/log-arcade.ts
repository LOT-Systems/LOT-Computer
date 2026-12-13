/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® AI — Log Arcade (gamified evolution of the record)
 *
 * Self-care doctrine: the arcade rewards *presence*, never volume for its
 * own sake. XP has diminishing returns per day (max 3 scored entries/day),
 * so the optimal play is a calm daily return — not a binge. Missing days
 * never subtracts XP; the streak simply rests.
 *
 * Pure + deterministic. Same inputs → same rank on client and server.
 */

export interface ArcadeInput {
  entries: number // journal entries (all time)
  entryDays: string[] // distinct YYYY-MM-DD dates with ≥1 journal entry
  dailyScoredEntries?: number // optional precomputed sum(min(entries/day, 3))
  checkins: number // emotional check-ins
  selfCare: number // self-care completions / answers
  stories: number // generated /story compressions
  today?: string // YYYY-MM-DD, defaults to UTC today
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  nextRank: string | null
  levelXp: number // xp into the current level
  levelSpan: number // xp required for this level
  streak: number
  longestStreak: number
  activeDays: number
  bar: string // ASCII progress bar
}

export const XP = {
  ENTRY: 10, // per scored journal entry (≤ 3 per day)
  ACTIVE_DAY: 15, // per distinct day with an entry
  CHECKIN: 5,
  SELF_CARE: 8,
  STORY: 20,
  STREAK_DAY: 2, // per day in the longest streak
} as const

/** Rank ladder — self-care framing, every 5 levels a new title. */
export const RANKS = [
  'SIGNAL',       // L1–4   the first trace
  'OBSERVER',     // L5–9   noticing the pattern
  'KEEPER',       // L10–14 tending the record
  'NAVIGATOR',    // L15–19 steering by it
  'CARTOGRAPHER', // L20–29 mapping the inner terrain
  'ARCHIVIST',    // L30–44 the record holds years
  'ORACLE',       // L45+   the loop closes on itself
] as const

const RANK_FLOORS = [1, 5, 10, 15, 20, 30, 45]

/** XP needed to go from level n to n+1. Gentle quadratic curve. */
export function levelSpan(level: number): number {
  return 100 + (level - 1) * 25
}

export function rankForLevel(level: number): string {
  let idx = 0
  for (let i = 0; i < RANK_FLOORS.length; i++) if (level >= RANK_FLOORS[i]) idx = i
  return RANKS[idx]
}

function nextRankForLevel(level: number): string | null {
  const i = RANK_FLOORS.findIndex(f => f > level)
  return i === -1 ? null : `${RANKS[i]} @ L${RANK_FLOORS[i]}`
}

function addDays(key: string, n: number): string {
  const d = new Date(key + 'T00:00:00Z')
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

/** Returns { current, longest } streak in days from a set of YYYY-MM-DD keys. */
export function computeStreaks(days: string[], today: string): { current: number; longest: number } {
  const set = new Set(days)
  const sorted = [...set].sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = d
  }
  // Current streak may end today or yesterday (today not yet written = resting, not broken)
  let cursor = set.has(today) ? today : addDays(today, -1)
  let current = 0
  while (set.has(cursor)) {
    current++
    cursor = addDays(cursor, -1)
  }
  return { current, longest }
}

export function progressBar(value: number, total: number, width = 20): string {
  const filled = total > 0 ? Math.max(0, Math.min(width, Math.round((value / total) * width))) : 0
  return '▓'.repeat(filled) + '░'.repeat(width - filled)
}

export function computeArcade(input: ArcadeInput): ArcadeState {
  const today = input.today || new Date().toISOString().slice(0, 10)
  const days = [...new Set(input.entryDays)]
  const scoredEntries =
    typeof input.dailyScoredEntries === 'number'
      ? input.dailyScoredEntries
      : Math.min(input.entries, days.length * 3)
  const { current, longest } = computeStreaks(days, today)

  const xp =
    scoredEntries * XP.ENTRY +
    days.length * XP.ACTIVE_DAY +
    input.checkins * XP.CHECKIN +
    input.selfCare * XP.SELF_CARE +
    input.stories * XP.STORY +
    longest * XP.STREAK_DAY

  let level = 1
  let remaining = xp
  while (remaining >= levelSpan(level)) {
    remaining -= levelSpan(level)
    level++
  }
  const span = levelSpan(level)

  return {
    xp,
    level,
    rank: rankForLevel(level),
    nextRank: nextRankForLevel(level),
    levelXp: remaining,
    levelSpan: span,
    streak: current,
    longestStreak: longest,
    activeDays: days.length,
    bar: progressBar(remaining, span),
  }
}

export function renderArcadeLines(s: ArcadeState): string[] {
  const pad = (l: string) => (l + '                ').slice(0, 16)
  return [
    `${pad('RANK')}${s.rank} · L${s.level}`,
    `${pad('XP')}${s.xp}`,
    `${pad('LEVEL')}${s.bar} ${s.levelXp}/${s.levelSpan}`,
    `${pad('STREAK')}${s.streak}D · BEST ${s.longestStreak}D`,
    `${pad('ACTIVE DAYS')}${s.activeDays}`,
    `${pad('NEXT')}${s.nextRank || 'APEX — THE LOOP IS CLOSED'}`,
    `${pad('DOCTRINE')}PRESENCE OVER VOLUME · 3 SCORED ENTRIES/DAY`,
  ]
}
