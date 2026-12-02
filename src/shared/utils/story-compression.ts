/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Story Compression — Log → Context Compression → Story
 *
 * Pure, dependency-free module shared by the client (Log editor) and the
 * server (`POST /api/story`). It turns a window of Log records (journal
 * entries + their environment context snapshots + mood check-ins) into a
 * deterministic, terminal-grade COMPRESSION of the operator's
 * day / week / month / year.
 *
 * Pipeline position (see docs/technical/LOG-ENTRY-SYSTEM.md):
 *
 *   LOT User data → [THIS MODULE: compression] → Quantum Intent Engine
 *     → AI vendor processor (Together AI) → LOT personalized data stored
 *
 * The compression is ALWAYS produced, even when the AI vendor is down —
 * it is the floor of the story, never a generic placeholder.
 *
 * Also computes the Arcade progression (XP / level / rank) — the gamified
 * evolution of the operator, expressed as quiet self-care, not grind.
 */

// ─── Types ────────────────────────────────────────────────────────────────

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

export const STORY_SCOPE_MS: Record<StoryScope, number> = {
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
}

/** Minimal Log shape needed for compression — matches the Log model. */
export interface CompressibleLog {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    temperature?: number | null // Kelvin
    humidity?: number | null
    city?: string | null
    astroMoonPhase?: string | null
    astroWesternZodiac?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export interface MoodPeak {
  state: string
  valence: number
  at: string // ISO
}

export interface StoryCompression {
  scope: StoryScope
  windowStart: string
  windowEnd: string
  entries: number
  words: number
  activeDays: number
  streakDays: number
  cities: string[]
  avgTempC: number | null
  avgHumidity: number | null
  moonPhases: string[]
  dominantHour: number | null
  moods: Record<string, number>
  moodValence: number | null // −1 … +1 average
  high: MoodPeak | null
  low: MoodPeak | null
  patternShift: 'rising' | 'falling' | 'steady' | 'unknown'
  excerpts: string[]
}

export interface ArcadeStatus {
  xp: number
  level: number
  rank: string
  xpIntoLevel: number
  xpForNextLevel: number
}

// ─── Scope parsing ───────────────────────────────────────────────────────

const SCOPE_ALIASES: Record<string, StoryScope> = {
  d: 'day', day: 'day', today: 'day', daily: 'day',
  w: 'week', week: 'week', weekly: 'week',
  m: 'month', month: 'month', monthly: 'month',
  y: 'year', year: 'year', yearly: 'year', annual: 'year',
}

/**
 * Reads the scope argument after `/story` — `/story week`, `/story m`.
 * Defaults to `week` (enough signal for a first compression).
 */
export function parseStoryScope(text: string, fallback: StoryScope = 'week'): StoryScope {
  if (!text) return fallback
  const m = text.match(/(^|\s)\/story[ \t]+([a-z]+)/i)
  if (!m) return fallback
  return SCOPE_ALIASES[m[2].toLowerCase()] || fallback
}

// ─── Mood valence ────────────────────────────────────────────────────────

/** Valence map for EmotionalState (shared/types). +1 high peak, −1 low peak. */
export const MOOD_VALENCE: Record<string, number> = {
  fulfilled: 1, grateful: 0.9, excited: 0.9, energized: 0.8,
  peaceful: 0.7, content: 0.6, hopeful: 0.6, calm: 0.5,
  uncertain: -0.3, restless: -0.4, tired: -0.4, anxious: -0.7,
  overwhelmed: -0.9, exhausted: -0.9,
}

const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])

const toDate = (d: Date | string) => (d instanceof Date ? d : new Date(d))
const dayKey = (d: Date) => d.toISOString().slice(0, 10)
const round1 = (n: number) => Math.round(n * 10) / 10

function wordCount(text: string): number {
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

// ─── Compression ─────────────────────────────────────────────────────────

export function compressLogs(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: Date = new Date()
): StoryCompression {
  const start = new Date(now.getTime() - STORY_SCOPE_MS[scope])
  const inWindow = logs
    .filter(l => {
      const t = toDate(l.createdAt).getTime()
      return t >= start.getTime() && t <= now.getTime()
    })
    .sort((a, b) => toDate(a.createdAt).getTime() - toDate(b.createdAt).getTime())

  const journal = inWindow.filter(l => JOURNAL_EVENTS.has(l.event) && (l.text || '').trim())
  const moodLogs = inWindow.filter(l => l.event === 'emotional_checkin' && l.metadata?.emotionalState)

  // Context snapshot aggregation (every click/entry carries a context)
  const cities = new Map<string, number>()
  const moons = new Map<string, number>()
  const hours = new Array(24).fill(0)
  let tSum = 0, tN = 0, hSum = 0, hN = 0
  for (const l of inWindow) {
    const c = l.context || {}
    if (c.city) cities.set(c.city, (cities.get(c.city) || 0) + 1)
    if (c.astroMoonPhase) moons.set(c.astroMoonPhase, (moons.get(c.astroMoonPhase) || 0) + 1)
    if (typeof c.temperature === 'number' && c.temperature > 0) { tSum += c.temperature - 273.15; tN++ }
    if (typeof c.humidity === 'number') { hSum += c.humidity; hN++ }
  }
  for (const l of journal) hours[toDate(l.createdAt).getUTCHours()]++

  const byCount = (m: Map<string, number>) =>
    Array.from(m.entries()).sort((a, b) => b[1] - a[1]).map(([k]) => k)

  // Days & streak (UTC days, counted backwards from `now`)
  const days = new Set(journal.concat(moodLogs).map(l => dayKey(toDate(l.createdAt))))
  let streak = 0
  for (let i = 0; i < 400; i++) {
    const k = dayKey(new Date(now.getTime() - i * STORY_SCOPE_MS.day))
    if (days.has(k)) streak++
    else if (i > 0 || streak > 0) break
  }

  // Moods, peaks and pattern shift
  const moods: Record<string, number> = {}
  const scored: MoodPeak[] = []
  for (const l of moodLogs) {
    const s = String(l.metadata!.emotionalState).toLowerCase()
    moods[s] = (moods[s] || 0) + 1
    if (s in MOOD_VALENCE) scored.push({ state: s, valence: MOOD_VALENCE[s], at: toDate(l.createdAt).toISOString() })
  }
  const avg = (xs: MoodPeak[]) => xs.reduce((a, p) => a + p.valence, 0) / xs.length
  const moodValence = scored.length ? round1(avg(scored)) : null
  let high: MoodPeak | null = null, low: MoodPeak | null = null
  for (const p of scored) {
    if (!high || p.valence > high.valence) high = p
    if (!low || p.valence < low.valence) low = p
  }
  if (high && low && high.valence === low.valence) low = null

  let patternShift: StoryCompression['patternShift'] = 'unknown'
  if (scored.length >= 4) {
    const half = Math.floor(scored.length / 2)
    const delta = avg(scored.slice(half)) - avg(scored.slice(0, half))
    patternShift = delta > 0.25 ? 'rising' : delta < -0.25 ? 'falling' : 'steady'
  }

  const maxHour = Math.max(...hours)
  return {
    scope,
    windowStart: start.toISOString(),
    windowEnd: now.toISOString(),
    entries: journal.length,
    words: journal.reduce((a, l) => a + wordCount(l.text || ''), 0),
    activeDays: days.size,
    streakDays: streak,
    cities: byCount(cities).slice(0, 3),
    avgTempC: tN ? Math.round(tSum / tN) : null,
    avgHumidity: hN ? Math.round(hSum / hN) : null,
    moonPhases: byCount(moons).slice(0, 2),
    dominantHour: maxHour > 0 ? hours.indexOf(maxHour) : null,
    moods,
    moodValence,
    high,
    low,
    patternShift,
    excerpts: journal.slice(-5).map(l => (l.text || '').replace(/\s+/g, ' ').trim().slice(0, 160)),
  }
}

// ─── Arcade progression ──────────────────────────────────────────────────

/**
 * Arcade ranks. Self-care framing: you level up by showing up, not by
 * volume. Titles are calm, terminal-grade — no hype.
 */
export const ARCADE_RANKS = [
  'OBSERVER', 'RECORDER', 'OPERATOR', 'NAVIGATOR', 'CARTOGRAPHER',
  'ARCHIVIST', 'ARCHITECT', 'CUSTODIAN', 'ORACLE', 'SOVEREIGN',
]

/** Cumulative XP needed to reach `level` (level 1 = 0 XP). Quadratic curve. */
export function xpForLevel(level: number): number {
  return 50 * (level - 1) * level
}

/**
 * XP rules (all-time):
 *  +10 per journal entry · +1 per 20 words (cap 10 per entry)
 *  +5 per context-rich entry (city + weather snapshot attached)
 *  +5 per mood check-in · +15 per active day
 */
export function computeArcade(logs: CompressibleLog[]): ArcadeStatus {
  let xp = 0
  const days = new Set<string>()
  for (const l of logs) {
    const isJournal = JOURNAL_EVENTS.has(l.event) && (l.text || '').trim()
    const isMood = l.event === 'emotional_checkin'
    if (!isJournal && !isMood) continue
    days.add(dayKey(toDate(l.createdAt)))
    if (isMood) { xp += 5; continue }
    xp += 10 + Math.min(10, Math.floor(wordCount(l.text || '') / 20))
    if (l.context?.city && typeof l.context?.temperature === 'number') xp += 5
  }
  xp += days.size * 15

  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  const rankIdx = Math.min(ARCADE_RANKS.length - 1, Math.floor((level - 1) / 3))
  const tier = ((level - 1) % 3) + 1
  return {
    xp,
    level,
    rank: `${ARCADE_RANKS[rankIdx]} ${'I'.repeat(tier)}`,
    xpIntoLevel: xp - xpForLevel(level),
    xpForNextLevel: xpForLevel(level + 1) - xpForLevel(level),
  }
}

// ─── Rendering ───────────────────────────────────────────────────────────

const pad = (k: string) => k.padEnd(16)

/** Terminal Grid lines — rendered in the Log under the 📖 block. */
export function renderCompression(c: StoryCompression, arcade?: ArcadeStatus): string[] {
  const moodTop = Object.entries(c.moods).sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([k, n]) => `${k.toUpperCase()}×${n}`).join(' ')
  const lines = [
    `${pad('SCOPE')}${c.scope.toUpperCase()} · ${c.windowStart.slice(0, 10)} → ${c.windowEnd.slice(0, 10)}`,
    `${pad('ENTRIES')}${c.entries} · ${c.words} WORDS · ${c.activeDays} ACTIVE DAYS`,
    `${pad('STREAK')}${c.streakDays}D`,
  ]
  const env: string[] = []
  if (c.cities.length) env.push(c.cities.join(' / ').toUpperCase())
  if (c.avgTempC !== null) env.push(`${c.avgTempC}°C`)
  if (c.avgHumidity !== null) env.push(`${c.avgHumidity}% RH`)
  if (env.length) lines.push(`${pad('CONTEXT')}${env.join(' · ')}`)
  if (c.moonPhases.length) lines.push(`${pad('SKY')}${c.moonPhases.join(' / ').toUpperCase()}`)
  if (c.dominantHour !== null) lines.push(`${pad('PEAK HOUR')}${String(c.dominantHour).padStart(2, '0')}:00 UTC`)
  if (moodTop) lines.push(`${pad('MOODS')}${moodTop}`)
  if (c.high) lines.push(`${pad('HIGH PEAK')}${c.high.state.toUpperCase()} · ${c.high.at.slice(0, 10)}`)
  if (c.low) lines.push(`${pad('LOW PEAK')}${c.low.state.toUpperCase()} · ${c.low.at.slice(0, 10)}`)
  if (c.patternShift !== 'unknown') lines.push(`${pad('PATTERN')}${c.patternShift.toUpperCase()}`)
  if (arcade) {
    lines.push(`${pad('ARCADE')}LVL ${arcade.level} · ${arcade.rank} · ${arcade.xp} XP (${arcade.xpIntoLevel}/${arcade.xpForNextLevel})`)
  }
  return lines
}

/**
 * Deterministic second-person story used when the AI vendor is
 * unavailable. Built only from the compression — never generic filler.
 */
export function fallbackStory(c: StoryCompression): string {
  if (c.entries === 0 && Object.keys(c.moods).length === 0) {
    return `This ${c.scope} is still unwritten. One entry is enough to begin the record.`
  }
  const parts: string[] = []
  parts.push(`Across this ${c.scope} you left ${c.entries} ${c.entries === 1 ? 'entry' : 'entries'} over ${c.activeDays} ${c.activeDays === 1 ? 'day' : 'days'}`
    + (c.cities.length ? `, mostly from ${c.cities[0]}` : '') + '.')
  if (c.high) parts.push(`Your high point was feeling ${c.high.state}.`)
  if (c.low) parts.push(`The low was ${c.low.state} — it was recorded, and that counts.`)
  if (c.patternShift === 'rising') parts.push('The line is rising.')
  if (c.patternShift === 'falling') parts.push('The line has been dipping; go gently.')
  if (c.streakDays > 1) parts.push(`${c.streakDays} days in a row — the loop is holding.`)
  return parts.join(' ')
}
