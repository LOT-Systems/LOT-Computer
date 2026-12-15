/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * ARCADE — gamified evolution of the operator (self-care framing).
 *
 * Pure. XP rewards *returning*, not volume: a day you showed up is
 * worth more than ten entries in one sitting, and a streak is worth
 * more than both. No penalties, no loss states — a broken streak just
 * stops compounding. This keeps the arcade layer aligned with
 * self-care instead of compulsion.
 *
 *   XP = records×1 + activeDays×5 + streakDays×10 + badges×25 + stories×15
 *
 * Level n requires 50·n·(n−1) XP  (L1 = 0, L2 = 100, L3 = 300, L4 = 600 …)
 */

export interface ArcadeInput {
  records: number
  activeDays: number
  streakDays: number
  badges: number
  stories: number
}

export interface ArcadeRank {
  xp: number
  level: number
  rank: string
  levelFloorXp: number
  nextLevelXp: number
  progress: number // 0…1 inside current level
}

export const ARCADE_RANKS = [
  'RECRUIT',      // L1
  'OBSERVER',     // L2
  'OPERATOR',     // L3–4
  'FIELD AGENT',  // L5–6
  'NAVIGATOR',    // L7–9
  'ARCHITECT',    // L10–14
  'SENTINEL',     // L15–19
  'ORACLE',       // L20+
] as const

export function xpForLevel(level: number): number {
  const n = Math.max(1, Math.floor(level))
  return 50 * n * (n - 1)
}

export function computeXp(i: ArcadeInput): number {
  const nz = (v: number) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0)
  return nz(i.records) + nz(i.activeDays) * 5 + nz(i.streakDays) * 10 + nz(i.badges) * 25 + nz(i.stories) * 15
}

export function rankName(level: number): string {
  if (level >= 20) return ARCADE_RANKS[7]
  if (level >= 15) return ARCADE_RANKS[6]
  if (level >= 10) return ARCADE_RANKS[5]
  if (level >= 7) return ARCADE_RANKS[4]
  if (level >= 5) return ARCADE_RANKS[3]
  if (level >= 3) return ARCADE_RANKS[2]
  if (level >= 2) return ARCADE_RANKS[1]
  return ARCADE_RANKS[0]
}

export function computeArcadeRank(i: ArcadeInput): ArcadeRank {
  const xp = computeXp(i)
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const floor = xpForLevel(level)
  const next = xpForLevel(level + 1)
  return {
    xp,
    level,
    rank: rankName(level),
    levelFloorXp: floor,
    nextLevelXp: next,
    progress: next > floor ? (xp - floor) / (next - floor) : 0,
  }
}

/** Consecutive-day streak ending today or yesterday, from ISO/Date stamps. */
export function computeStreak(stamps: (Date | string)[], now: Date = new Date()): number {
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
  const days = new Set(stamps.map(s => key(s instanceof Date ? s : new Date(s))))
  const cursor = new Date(now)
  if (!days.has(key(cursor))) cursor.setDate(cursor.getDate() - 1)
  let streak = 0
  while (days.has(key(cursor))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function renderArcade(r: ArcadeRank, i: ArcadeInput): string {
  const width = 20
  const filled = Math.round(r.progress * width)
  const bar = '█'.repeat(filled) + '░'.repeat(width - filled)
  const pad = (k: string) => k.padEnd(16, ' ')
  return [
    `${pad('RANK')}L${r.level} · ${r.rank}`,
    `${pad('XP')}${r.xp} / ${r.nextLevelXp}`,
    `${pad('PROGRESS')}${bar} ${Math.round(r.progress * 100)}%`,
    `${pad('STREAK')}${i.streakDays} DAYS`,
    `${pad('ACTIVE DAYS')}${i.activeDays}`,
    `${pad('RECORDS')}${i.records}`,
    `${pad('BADGES')}${i.badges}`,
    `${pad('STORIES')}${i.stories}`,
    '',
    'XP REWARDS RETURNING, NOT VOLUME. NO LOSS STATES.',
  ].join('\n')
}
