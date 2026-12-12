/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMPRESSION + ARCADE CORE
 *
 * Pure, dependency-free functions shared by client and server.
 *
 *  - compressLogs()   — folds a window of Log records (day / week / month /
 *                       year) into a compact digest: entry volume, sampled
 *                       journal lines, mood tally, high/low peaks, context
 *                       digest (cities, temperature, moon) and a
 *                       signal-shift flag (spike / drop vs baseline).
 *                       The digest is the payload handed to the AI vendor
 *                       for /story compression.
 *  - computeArcade()  — derives XP, level, rank title and streak from the
 *                       same records. Gamified evolution, self-care framed:
 *                       XP rewards showing up, never volume for its own sake.
 *
 * No Date.now() inside — callers pass `now` so results are deterministic.
 */

export type StoryHorizon = 'day' | 'week' | 'month' | 'year'

export const STORY_HORIZON_DAYS: Record<StoryHorizon, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

/** Minimal Log shape this module reads. Compatible with #shared/types Log. */
export interface CompressibleLog {
  text?: string | null
  event: string
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
  createdAt: Date | string
}

const DAY_MS = 24 * 60 * 60 * 1000

// Events that count as the user's own journal voice.
export const JOURNAL_EVENTS = new Set(['note', 'journal', 'log_entry'])

const POSITIVE_MOODS = new Set([
  'energized', 'calm', 'hopeful', 'fulfilled', 'grateful',
  'content', 'peaceful', 'excited',
])
const NEGATIVE_MOODS = new Set([
  'tired', 'anxious', 'exhausted', 'restless', 'overwhelmed', 'uncertain',
])

/** -1 / 0 / +1 valence for an emotional state string. */
export function moodValence(state: string | null | undefined): number {
  const s = (state || '').toLowerCase()
  if (POSITIVE_MOODS.has(s)) return 1
  if (NEGATIVE_MOODS.has(s)) return -1
  return 0
}

/**
 * Parses an optional horizon argument after /story.
 *   "/story"        → 'day'
 *   "/story week"   → 'week'
 *   "/story w"      → 'week'   (single-letter alias)
 *   "/story 2026"   → 'year'
 * Unknown arguments fall back to 'day'.
 */
export function parseStoryHorizon(text: string): StoryHorizon {
  const m = (text || '').match(/\/story\s+([a-z0-9]+)/i)
  if (!m) return 'day'
  const arg = m[1].toLowerCase()
  if (arg === 'w' || arg.startsWith('week')) return 'week'
  if (arg === 'm' || arg.startsWith('month')) return 'month'
  if (arg === 'y' || arg.startsWith('year') || /^\d{4}$/.test(arg)) return 'year'
  return 'day'
}

function toTime(d: Date | string): number {
  return d instanceof Date ? d.getTime() : new Date(d).getTime()
}

function dayKey(t: number): string {
  return new Date(t).toISOString().slice(0, 10)
}

function isMeaningfulNote(l: CompressibleLog): boolean {
  if (!JOURNAL_EVENTS.has(l.event)) return false
  const t = (l.text || '').trim()
  if (t.length < 3) return false
  // Slash-command-only entries are control input, not narrative.
  if (/^\/[a-z-]+(\s+\S+)?$/i.test(t)) return false
  return true
}

/** Strip generated blocks (📖 story, 🕯️ scripture) and slash commands. */
export function cleanJournalText(text: string): string {
  return (text || '')
    .split(/\n\n(?=📖|🕯)/)[0]
    .replace(/(^|\s)\/[a-z-]+(\s+(day|week|month|year|w|m|y))?(?=\s|$)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Evenly samples up to `n` items across an array (keeps first + last). */
export function sampleEvenly<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items.slice()
  if (n <= 0) return []
  if (n === 1) return [items[items.length - 1]]
  const out: T[] = []
  const step = (items.length - 1) / (n - 1)
  for (let i = 0; i < n; i++) out.push(items[Math.round(i * step)])
  return out
}

export interface LogDigest {
  horizon: StoryHorizon
  windowDays: number
  from: string
  to: string
  totalRecords: number
  journalEntries: number
  activeDays: number
  samples: { date: string; text: string }[]
  moods: { state: string; count: number }[]
  peaks: {
    high: { date: string; valence: number; mood: string } | null
    low: { date: string; valence: number; mood: string } | null
  }
  context: {
    cities: string[]
    avgTempC: number | null
    moonPhases: string[]
  }
  shift: 'spike' | 'drop' | 'steady' | 'insufficient'
}

/**
 * Compresses `logs` within the horizon window ending at `now`.
 * `logs` may be in any order and may include records outside the window
 * (they are used only for the baseline in the shift computation).
 */
export function compressLogs(
  logs: CompressibleLog[],
  horizon: StoryHorizon,
  now: Date,
  sampleSize = horizon === 'day' ? 6 : horizon === 'week' ? 8 : 12
): LogDigest {
  const windowDays = STORY_HORIZON_DAYS[horizon]
  const end = now.getTime()
  const start = end - windowDays * DAY_MS

  const inWindow = logs
    .map(l => ({ l, t: toTime(l.createdAt) }))
    .filter(x => Number.isFinite(x.t) && x.t > start && x.t <= end)
    .sort((a, b) => a.t - b.t)

  const notes = inWindow.filter(x => isMeaningfulNote(x.l))
  const activeDays = new Set(notes.map(x => dayKey(x.t))).size

  const samples = sampleEvenly(notes, sampleSize).map(x => ({
    date: dayKey(x.t),
    text: cleanJournalText(x.l.text || '').substring(0, 220),
  })).filter(s => s.text.length > 0)

  // Mood tally + per-day valence
  const moodCount = new Map<string, number>()
  const dayVal = new Map<string, { sum: number; n: number; mood: string }>()
  for (const { l, t } of inWindow) {
    if (l.event !== 'emotional_checkin') continue
    const state = String(l.metadata?.emotionalState || '').toLowerCase()
    if (!state) continue
    moodCount.set(state, (moodCount.get(state) || 0) + 1)
    const k = dayKey(t)
    const v = dayVal.get(k) || { sum: 0, n: 0, mood: state }
    v.sum += moodValence(state)
    v.n += 1
    v.mood = state
    dayVal.set(k, v)
  }
  const moods = [...moodCount.entries()]
    .map(([state, count]) => ({ state, count }))
    .sort((a, b) => b.count - a.count)

  let high: LogDigest['peaks']['high'] = null
  let low: LogDigest['peaks']['low'] = null
  for (const [date, v] of dayVal) {
    const valence = v.sum / v.n
    if (!high || valence > high.valence) high = { date, valence, mood: v.mood }
    if (!low || valence < low.valence) low = { date, valence, mood: v.mood }
  }
  if (high && low && high.date === low.date) low = null

  // Context digest
  const cities: string[] = []
  const temps: number[] = []
  const moons: string[] = []
  for (const { l } of inWindow) {
    const c = l.context || {}
    if (c.city && !cities.includes(c.city)) cities.push(c.city)
    if (typeof c.temperature === 'number' && c.temperature > 150) temps.push(c.temperature - 273.15)
    if (c.astroMoonPhase && !moons.includes(c.astroMoonPhase)) moons.push(c.astroMoonPhase)
  }
  const avgTempC = temps.length
    ? Math.round((temps.reduce((a, b) => a + b, 0) / temps.length) * 10) / 10
    : null

  return {
    horizon,
    windowDays,
    from: dayKey(start + 1),
    to: dayKey(end),
    totalRecords: inWindow.length,
    journalEntries: notes.length,
    activeDays,
    samples,
    moods,
    peaks: { high, low },
    context: { cities: cities.slice(0, 6), avgTempC, moonPhases: moons.slice(0, 4) },
    shift: detectSignalShift(logs, now),
  }
}

/**
 * Pattern-change detector: compares journal volume of the last 7 days
 * against the weekly average of the preceding 21 days.
 *   ≥ 1.75× baseline → 'spike'    ≤ 0.4× baseline → 'drop'
 * Requires at least 3 entries in the baseline to speak.
 */
export function detectSignalShift(
  logs: CompressibleLog[],
  now: Date
): LogDigest['shift'] {
  const end = now.getTime()
  let recent = 0
  let base = 0
  for (const l of logs) {
    if (!isMeaningfulNote(l)) continue
    const t = toTime(l.createdAt)
    const age = end - t
    if (age < 0) continue
    if (age <= 7 * DAY_MS) recent++
    else if (age <= 28 * DAY_MS) base++
  }
  if (base < 3) return 'insufficient'
  const weeklyBase = base / 3
  if (recent >= weeklyBase * 1.75) return 'spike'
  if (recent <= weeklyBase * 0.4) return 'drop'
  return 'steady'
}

/** Renders a digest as a plain-text block for the AI prompt / terminal. */
export function formatDigest(d: LogDigest): string {
  const lines: string[] = []
  lines.push(`WINDOW: ${d.horizon.toUpperCase()} (${d.from} → ${d.to})`)
  lines.push(`VOLUME: ${d.journalEntries} journal entries · ${d.activeDays} active days · ${d.totalRecords} records`)
  lines.push(`SIGNAL SHIFT: ${d.shift.toUpperCase()}`)
  if (d.moods.length) {
    lines.push(`MOODS: ${d.moods.slice(0, 6).map(m => `${m.state}×${m.count}`).join(', ')}`)
  }
  if (d.peaks.high) lines.push(`HIGH PEAK: ${d.peaks.high.date} (${d.peaks.high.mood})`)
  if (d.peaks.low) lines.push(`LOW PEAK: ${d.peaks.low.date} (${d.peaks.low.mood})`)
  const ctx: string[] = []
  if (d.context.cities.length) ctx.push(d.context.cities.join(' / '))
  if (d.context.avgTempC !== null) ctx.push(`avg ${d.context.avgTempC}°C`)
  if (d.context.moonPhases.length) ctx.push(`moon: ${d.context.moonPhases.join(', ')}`)
  if (ctx.length) lines.push(`CONTEXT: ${ctx.join(' · ')}`)
  lines.push('ENTRIES:')
  if (d.samples.length) {
    for (const s of d.samples) lines.push(`- [${s.date}] ${s.text}`)
  } else {
    lines.push('- (none)')
  }
  return lines.join('\n')
}

// ============================================================================
// ARCADE — gamified evolution (self-care framed)
// ============================================================================

export const ARCADE_XP: Record<string, number> = {
  note: 10,
  journal: 10,
  log_entry: 10,
  emotional_checkin: 8,
  memory_answer: 6,
  self_care_checkin: 6,
  energy_checkin: 6,
  generated_story: 3,
}

export const ARCADE_RANKS = [
  'INITIATE', 'OBSERVER', 'KEEPER', 'NAVIGATOR', 'ARCHIVIST',
  'CARTOGRAPHER', 'SENTINEL', 'ORACLE', 'ARCHITECT', 'LUMINARY',
] as const

/** Total XP required to *reach* level L (L ≥ 1). Level 1 = 0 XP. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return Math.round(100 * Math.pow(level - 1, 1.5))
}

export function levelForXp(xp: number): number {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  return level
}

export function rankForLevel(level: number): string {
  const idx = Math.min(ARCADE_RANKS.length - 1, Math.floor((level - 1) / 3))
  return ARCADE_RANKS[idx]
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  levelFloorXp: number
  nextLevelXp: number
  progress: number // 0..1 within current level
  streak: number // consecutive days with a journal entry, ending today or yesterday
  longestStreak: number
  journalDays: number
}

/**
 * Derives Arcade state. XP rules:
 *  - per-event XP from ARCADE_XP (unknown events: 0)
 *  - journal entries longer than 140 chars: +5 (depth bonus)
 *  - daily cap of 60 XP — rewards rhythm, not grinding
 *  - +5 XP per day of the current streak (rhythm bonus)
 */
export function computeArcade(logs: CompressibleLog[], now: Date): ArcadeState {
  const perDay = new Map<string, number>()
  const journalDaySet = new Set<string>()
  for (const l of logs) {
    const t = toTime(l.createdAt)
    if (!Number.isFinite(t) || t > now.getTime()) continue
    let xp = ARCADE_XP[l.event] || 0
    if (JOURNAL_EVENTS.has(l.event)) {
      if (!isMeaningfulNote(l)) continue
      journalDaySet.add(dayKey(t))
      if ((l.text || '').length > 140) xp += 5
    }
    if (!xp) continue
    const k = dayKey(t)
    perDay.set(k, (perDay.get(k) || 0) + xp)
  }

  let xp = 0
  for (const v of perDay.values()) xp += Math.min(60, v)

  // Streaks
  const days = [...journalDaySet].sort()
  let longest = 0
  let run = 0
  let prev: number | null = null
  for (const d of days) {
    const t = Date.parse(d + 'T00:00:00Z')
    run = prev !== null && t - prev === DAY_MS ? run + 1 : 1
    longest = Math.max(longest, run)
    prev = t
  }
  let streak = 0
  const today = dayKey(now.getTime())
  const yesterday = dayKey(now.getTime() - DAY_MS)
  let cursor = journalDaySet.has(today) ? today : journalDaySet.has(yesterday) ? yesterday : null
  while (cursor && journalDaySet.has(cursor)) {
    streak++
    cursor = dayKey(Date.parse(cursor + 'T00:00:00Z') - DAY_MS)
  }
  xp += streak * 5

  const level = levelForXp(xp)
  const floor = xpForLevel(level)
  const next = xpForLevel(level + 1)
  return {
    xp,
    level,
    rank: rankForLevel(level),
    levelFloorXp: floor,
    nextLevelXp: next,
    progress: next > floor ? (xp - floor) / (next - floor) : 0,
    streak,
    longestStreak: longest,
    journalDays: journalDaySet.size,
  }
}

/** 10-cell terminal progress bar, e.g. "▓▓▓▓░░░░░░". */
export function arcadeBar(progress: number, cells = 10): string {
  const filled = Math.max(0, Math.min(cells, Math.round(progress * cells)))
  return '▓'.repeat(filled) + '░'.repeat(cells - filled)
}
