/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMPRESSION ENGINE (LCE) — v1
 *
 * Pure, dependency-free module that turns a window of Log records
 * (journal notes + emotional check-ins + their context meta-data) into
 * a compact "Compression Packet". The packet is the hand-off object in
 * the LOT AI loop:
 *
 *   LOT user data → [LCE packet] → Quantum Intent Engine → Together AI
 *                 → compressed story → stored as `generated_story` log
 *
 * Design rules
 *  - Pure: no DB, no DOM, no dayjs. Runs on server and client alike.
 *  - Deterministic: same input → same packet. Testable without mocks.
 *  - Self-care first: the Arcade layer only ever ADDS experience. There
 *    is no decay, no penalty, no "streak lost" shaming.
 *  - Privacy: the packet holds aggregates + at most a few short excerpts.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

const PERIOD_DAYS: Record<StoryPeriod, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  d: 'day', day: 'day', today: 'day', daily: 'day',
  w: 'week', week: 'week', weekly: 'week',
  m: 'month', month: 'month', monthly: 'month',
  y: 'year', year: 'year', yearly: 'year', annual: 'year',
}

/** Minimal shape the engine needs — compatible with the Log model. */
export interface CompressibleLog {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export type TimeBand = 'night' | 'morning' | 'afternoon' | 'evening'

export interface PeakMarker {
  date: string // YYYY-MM-DD
  kind: 'high' | 'low' | 'spike'
  label: string
}

export interface CompressionPacket {
  period: StoryPeriod
  from: string // ISO
  to: string // ISO
  spanDays: number
  entries: number
  words: number
  activeDays: number
  longestStreak: number
  timeBands: Record<TimeBand, number>
  dominantBand: TimeBand | null
  weather: {
    avgTempC: number | null
    minTempC: number | null
    maxTempC: number | null
    avgHumidity: number | null
  }
  places: string[]
  moonPhases: string[]
  zodiac: string[]
  moods: Record<string, number>
  moodBalance: number | null // -1 … +1, null when no check-ins
  peaks: PeakMarker[]
  shift: 'rising' | 'falling' | 'steady' | 'insufficient'
  excerpts: string[]
}

// ----------------------------------------------------------------------------
// Period parsing
// ----------------------------------------------------------------------------

/**
 * Extracts the period argument following `/story` in a log text.
 * `/story` → 'week' (default) · `/story day` · `/story m` · `/story year`.
 */
export function parseStoryPeriod(text: string, fallback: StoryPeriod = 'week'): StoryPeriod {
  if (!text) return fallback
  const match = text.match(/(?:^|\s)\/story(?:\s+([a-z]+))?/i)
  if (!match || !match[1]) return fallback
  return PERIOD_ALIASES[match[1].toLowerCase()] || fallback
}

export function periodWindow(period: StoryPeriod, now: Date = new Date()): { from: Date; to: Date } {
  const to = new Date(now.getTime())
  const from = new Date(now.getTime() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000)
  return { from, to }
}

// ----------------------------------------------------------------------------
// Helpers
// ----------------------------------------------------------------------------

const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])

const POSITIVE_MOODS = new Set([
  'energized', 'calm', 'hopeful', 'fulfilled', 'grateful', 'content', 'peaceful', 'excited',
])
const NEGATIVE_MOODS = new Set([
  'tired', 'anxious', 'exhausted', 'restless', 'overwhelmed', 'uncertain',
])

const SLASH_COMMAND_RE = /(^|\s)\/[a-z][a-z0-9_-]*(\s+(day|week|month|year|d|w|m|y|today))?/gi
const GENERATED_PREFIX_RE = /^(📖|🕯️|🕯)\s.*$/gmu

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function dayKey(d: Date): string {
  const y = d.getUTCFullYear()
  const m = String(d.getUTCMonth() + 1).padStart(2, '0')
  const day = String(d.getUTCDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

/** Strip slash commands + previously generated AI blocks so the AI never
 *  re-reads its own output as if it were the operator's words. */
export function cleanJournalText(text: string | null | undefined): string {
  if (!text) return ''
  return text.replace(GENERATED_PREFIX_RE, '').replace(SLASH_COMMAND_RE, ' ').replace(/\s+/g, ' ').trim()
}

function wordCount(text: string): number {
  if (!text) return 0
  return text.split(/\s+/).filter(Boolean).length
}

function localHour(log: CompressibleLog): number {
  // context.date is the user's local wall-clock time ("YYYY-MM-DD HH:mm…")
  const ctxDate = log.context?.date
  if (typeof ctxDate === 'string') {
    const m = ctxDate.match(/\d{4}-\d{2}-\d{2}[ T](\d{2}):/)
    if (m) return Number(m[1])
  }
  return toDate(log.createdAt).getUTCHours()
}

export function timeBandFor(hour: number): TimeBand {
  if (hour < 5) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  if (hour < 22) return 'evening'
  return 'night'
}

function kelvinToC(k: number): number {
  return k - 273.15
}

function topK(counts: Map<string, number>, k: number): string[] {
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, k)
    .map(([key]) => key)
}

function bump(map: Map<string, number>, key: string | null | undefined) {
  if (!key) return
  map.set(key, (map.get(key) || 0) + 1)
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function longestRun(sortedDayKeys: string[]): number {
  if (sortedDayKeys.length === 0) return 0
  let best = 1
  let run = 1
  for (let i = 1; i < sortedDayKeys.length; i++) {
    const prev = Date.parse(sortedDayKeys[i - 1] + 'T00:00:00Z')
    const cur = Date.parse(sortedDayKeys[i] + 'T00:00:00Z')
    if (cur - prev === 24 * 60 * 60 * 1000) {
      run++
      best = Math.max(best, run)
    } else {
      run = 1
    }
  }
  return best
}

// ----------------------------------------------------------------------------
// Compression
// ----------------------------------------------------------------------------

export function compressLogs(
  logs: CompressibleLog[],
  period: StoryPeriod,
  now: Date = new Date()
): CompressionPacket {
  const { from, to } = periodWindow(period, now)
  const inWindow = logs.filter(l => {
    const t = toDate(l.createdAt).getTime()
    return t >= from.getTime() && t <= to.getTime()
  })

  const journal = inWindow
    .filter(l => JOURNAL_EVENTS.has(l.event))
    .map(l => ({ log: l, text: cleanJournalText(l.text) }))
    .filter(j => j.text.length > 0)

  const checkins = inWindow.filter(l => l.event === 'emotional_checkin')

  const timeBands: Record<TimeBand, number> = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  const places = new Map<string, number>()
  const moons = new Map<string, number>()
  const zodiac = new Map<string, number>()
  const wordsPerDay = new Map<string, number>()
  const temps: number[] = []
  const hums: number[] = []
  let words = 0

  for (const { log, text } of journal) {
    const wc = wordCount(text)
    words += wc
    const key = dayKey(toDate(log.createdAt))
    wordsPerDay.set(key, (wordsPerDay.get(key) || 0) + wc)
    timeBands[timeBandFor(localHour(log))]++
    const ctx = log.context || {}
    bump(places, ctx.city)
    bump(moons, ctx.astroMoonPhase)
    bump(zodiac, ctx.astroWesternZodiac)
    if (typeof ctx.temperature === 'number') temps.push(kelvinToC(ctx.temperature))
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)
  }

  // Moods
  const moods: Record<string, number> = {}
  const moodByDay = new Map<string, number[]>()
  let pos = 0
  let neg = 0
  for (const c of checkins) {
    const state = String(c.metadata?.emotionalState || '').toLowerCase()
    if (!state) continue
    moods[state] = (moods[state] || 0) + 1
    const v = POSITIVE_MOODS.has(state) ? 1 : NEGATIVE_MOODS.has(state) ? -1 : 0
    if (v > 0) pos++
    if (v < 0) neg++
    const key = dayKey(toDate(c.createdAt))
    const arr = moodByDay.get(key) || []
    arr.push(v)
    moodByDay.set(key, arr)
  }
  const moodTotal = Object.values(moods).reduce((a, b) => a + b, 0)
  const moodBalance = moodTotal > 0 ? round1((pos - neg) / moodTotal) : null

  // Peaks — mood highs/lows per day + writing spikes (mean + 1.5σ)
  const peaks: PeakMarker[] = []
  const dayScores = Array.from(moodByDay.entries()).map(([date, vs]) => ({
    date,
    score: vs.reduce((a, b) => a + b, 0) / vs.length,
  }))
  if (dayScores.length >= 2) {
    const sorted = [...dayScores].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    const hi = sorted[0]
    const lo = sorted[sorted.length - 1]
    if (hi.score > 0) peaks.push({ date: hi.date, kind: 'high', label: 'brightest mood day' })
    if (lo.score < 0) peaks.push({ date: lo.date, kind: 'low', label: 'heaviest mood day' })
  }
  const dayWords = Array.from(wordsPerDay.entries())
  if (dayWords.length >= 3) {
    const vals = dayWords.map(([, w]) => w)
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length
    const sd = Math.sqrt(vals.reduce((a, b) => a + (b - mean) ** 2, 0) / vals.length)
    if (sd > 0) {
      dayWords
        .filter(([, w]) => w > mean + 1.5 * sd)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .forEach(([date, w]) => peaks.push({ date, kind: 'spike', label: `writing spike (${w} words)` }))
    }
  }

  // Shift — entry rate in the second half of the window vs the first half
  let shift: CompressionPacket['shift'] = 'insufficient'
  if (journal.length >= 4) {
    const mid = from.getTime() + (to.getTime() - from.getTime()) / 2
    const first = journal.filter(j => toDate(j.log.createdAt).getTime() < mid).length
    const second = journal.length - first
    if (second > first * 1.5) shift = 'rising'
    else if (first > second * 1.5) shift = 'falling'
    else shift = 'steady'
  }

  const activeDayKeys = Array.from(wordsPerDay.keys()).sort()
  const dominant = (Object.entries(timeBands) as [TimeBand, number][])
    .sort((a, b) => b[1] - a[1])[0]

  // Excerpts — the 3 most recent substantive entries, truncated
  const excerpts = [...journal]
    .sort((a, b) => toDate(b.log.createdAt).getTime() - toDate(a.log.createdAt).getTime())
    .filter(j => wordCount(j.text) >= 3)
    .slice(0, 3)
    .map(j => (j.text.length > 160 ? j.text.slice(0, 157) + '…' : j.text))

  const avg = (xs: number[]) => (xs.length ? round1(xs.reduce((a, b) => a + b, 0) / xs.length) : null)

  return {
    period,
    from: from.toISOString(),
    to: to.toISOString(),
    spanDays: PERIOD_DAYS[period],
    entries: journal.length,
    words,
    activeDays: activeDayKeys.length,
    longestStreak: longestRun(activeDayKeys),
    timeBands,
    dominantBand: dominant && dominant[1] > 0 ? dominant[0] : null,
    weather: {
      avgTempC: avg(temps),
      minTempC: temps.length ? round1(Math.min(...temps)) : null,
      maxTempC: temps.length ? round1(Math.max(...temps)) : null,
      avgHumidity: avg(hums),
    },
    places: topK(places, 3),
    moonPhases: topK(moons, 2),
    zodiac: topK(zodiac, 2),
    moods,
    moodBalance,
    peaks,
    shift,
    excerpts,
  }
}

// ----------------------------------------------------------------------------
// Rendering
// ----------------------------------------------------------------------------

/** Compact, line-oriented block fed to the AI vendor. No PII beyond city. */
export function renderPacket(p: CompressionPacket): string {
  const moodLine = Object.entries(p.moods)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k}×${v}`)
    .join(', ')
  const w = p.weather
  const lines = [
    `PERIOD: ${p.period.toUpperCase()} (${p.spanDays}d)`,
    `ENTRIES: ${p.entries} · WORDS: ${p.words} · ACTIVE DAYS: ${p.activeDays}/${p.spanDays} · LONGEST STREAK: ${p.longestStreak}d`,
    `RHYTHM: ${p.dominantBand ? p.dominantBand.toUpperCase() : 'NO DATA'} (night ${p.timeBands.night} / morning ${p.timeBands.morning} / afternoon ${p.timeBands.afternoon} / evening ${p.timeBands.evening})`,
    `WEATHER: ${w.avgTempC !== null ? `${w.avgTempC}°C avg (${w.minTempC}…${w.maxTempC})` : 'NO DATA'}${w.avgHumidity !== null ? ` · ${w.avgHumidity}% humidity` : ''}`,
    `PLACES: ${p.places.join(', ') || 'NO DATA'}`,
    `SKY: ${[...p.moonPhases, ...p.zodiac].join(', ') || 'NO DATA'}`,
    `MOODS: ${moodLine || 'NO DATA'}${p.moodBalance !== null ? ` · BALANCE ${p.moodBalance > 0 ? '+' : ''}${p.moodBalance}` : ''}`,
    `SHIFT: ${p.shift.toUpperCase()}`,
    `PEAKS: ${p.peaks.map(x => `${x.date} ${x.kind.toUpperCase()} ${x.label}`).join(' | ') || 'NONE DETECTED'}`,
    `EXCERPTS:`,
    ...(p.excerpts.length ? p.excerpts.map(e => `- "${e}"`) : ['- (none)']),
  ]
  return lines.join('\n')
}

const PERIOD_NOUN: Record<StoryPeriod, string> = {
  day: 'today',
  week: 'this week',
  month: 'this month',
  year: 'this year',
}

/**
 * Deterministic story used when the AI vendor is unreachable. It is
 * built only from the packet, so it is still the operator's own data.
 */
export function composeFallbackStory(p: CompressionPacket): string {
  const when = PERIOD_NOUN[p.period]
  if (p.entries === 0 && Object.keys(p.moods).length === 0) {
    return `The Log stayed quiet ${when}. Silence is also a record — the system is holding the space until you write again.`
  }
  const parts: string[] = []
  parts.push(
    `You wrote ${p.entries} ${p.entries === 1 ? 'entry' : 'entries'} ${when}, ${p.words} words across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}.`
  )
  if (p.dominantBand) parts.push(`Most of it arrived in the ${p.dominantBand}.`)
  if (p.places.length) {
    const t = p.weather.avgTempC !== null ? ` around ${Math.round(p.weather.avgTempC)}°C` : ''
    parts.push(`The context was ${p.places[0]}${t}.`)
  }
  const topMood = Object.entries(p.moods).sort((a, b) => b[1] - a[1])[0]
  if (topMood) parts.push(`The feeling you named most was ${topMood[0]}.`)
  const high = p.peaks.find(x => x.kind === 'high')
  const low = p.peaks.find(x => x.kind === 'low')
  if (high && low) parts.push(`There was a high on ${high.date} and a heavier day on ${low.date}; both belong to the same story.`)
  else if (high) parts.push(`${high.date} stood out as a bright point.`)
  else if (low) parts.push(`${low.date} asked more of you than the rest.`)
  if (p.shift === 'rising') parts.push('Your writing gathered pace toward the end.')
  if (p.shift === 'falling') parts.push('Your writing grew quieter toward the end — that is information, not failure.')
  parts.push('The loop continues with your next entry.')
  return parts.join(' ')
}

// ----------------------------------------------------------------------------
// Arcade layer — gamified evolution, self-care safe
// ----------------------------------------------------------------------------

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  xpIntoLevel: number
  xpForNextLevel: number
  progress: number // 0…1
}

export const ARCADE_RANKS: { minLevel: number; rank: string }[] = [
  { minLevel: 1, rank: 'RECRUIT' },
  { minLevel: 3, rank: 'FIELD OPERATOR' },
  { minLevel: 6, rank: 'SIGNAL KEEPER' },
  { minLevel: 10, rank: 'NAVIGATOR' },
  { minLevel: 15, rank: 'ARCHIVIST' },
  { minLevel: 21, rank: 'CHRONICLER' },
  { minLevel: 30, rank: 'ORACLE' },
]

/** XP for a single journal entry. Rewards presence + context, caps length
 *  so nobody is pushed to write more than feels right. */
export function entryXp(log: CompressibleLog): number {
  if (!JOURNAL_EVENTS.has(log.event)) {
    if (log.event === 'emotional_checkin') return 5
    if (log.event === 'generated_story') return 3
    return 0
  }
  const text = cleanJournalText(log.text)
  if (!text) return 0
  const wc = wordCount(text)
  const ctx = log.context || {}
  const contextBonus = ctx.city || ctx.temperature || ctx.astroMoonPhase ? 2 : 0
  return 10 + Math.min(20, Math.floor(wc / 10)) + contextBonus
}

/** Cumulative XP needed to *reach* level n (level 1 = 0 XP). */
export function xpToReachLevel(level: number): number {
  const n = Math.max(0, level - 1)
  return 50 * n * (n + 1)
}

export function arcadeFromXp(xp: number): ArcadeState {
  let level = 1
  while (xpToReachLevel(level + 1) <= xp) level++
  const base = xpToReachLevel(level)
  const next = xpToReachLevel(level + 1)
  const rank = [...ARCADE_RANKS].reverse().find(r => level >= r.minLevel)?.rank || 'RECRUIT'
  return {
    xp,
    level,
    rank,
    xpIntoLevel: xp - base,
    xpForNextLevel: next - base,
    progress: (xp - base) / (next - base),
  }
}

export function computeLogArcade(logs: CompressibleLog[]): ArcadeState {
  const xp = logs.reduce((sum, l) => sum + entryXp(l), 0)
  return arcadeFromXp(xp)
}

/** Terminal-grid XP bar, e.g. "[██████░░░░] 60%" */
export function renderXpBar(state: ArcadeState, width = 10): string {
  const filled = Math.max(0, Math.min(width, Math.round(state.progress * width)))
  return `[${'█'.repeat(filled)}${'░'.repeat(width - filled)}] ${Math.round(state.progress * 100)}%`
}
