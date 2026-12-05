/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Story Compression — the /story pipeline's deterministic core.
 *
 *   LOT User data → [THIS MODULE: compress] → Quantum Intent prompt → Together AI → stored story
 *
 * Pure functions only: no DB, no network, no Date.now() unless injected.
 * Takes raw Log rows (journal notes, check-ins, answers) with their
 * environment context (weather, city, moon, zodiac), folds them into a
 * compact ledger for one period (day / week / month / year), detects high
 * and low peaks, computes the Arcade evolution (XP, level, streak), and can
 * render a data-grounded fallback story when the AI vendor is offline.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

const PERIOD_DAYS: Record<StoryPeriod, number> = { day: 1, week: 7, month: 30, year: 365 }

export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

/** Minimal shape the compressor needs — matches the server Log model. */
export interface StoryLogInput {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    temperature?: number | null // Kelvin, as stored by getLogContext
    humidity?: number | null
    weatherDescription?: string | null
    city?: string | null
    astroMoonPhase?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export interface StoryEntry {
  at: string // ISO
  dayKey: string // YYYY-MM-DD (UTC)
  hour: number
  text: string
  tempC: number | null
  humidity: number | null
  weather: string | null
  city: string | null
  moon: string | null
}

export interface StoryPeak {
  kind: 'high' | 'low'
  dayKey: string
  reason: string
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  streakDays: number
  nextLevelXp: number
}

export interface StoryLedger {
  period: StoryPeriod
  from: string
  to: string
  entryCount: number
  wordCount: number
  activeDays: number
  spanDays: number
  entries: StoryEntry[] // newest first, capped
  moods: Record<string, number>
  dominantMood: string | null
  selfCare: string[]
  cities: string[]
  avgTempC: number | null
  avgHumidity: number | null
  dominantWeather: string | null
  dominantTimeOfDay: string | null
  peaks: StoryPeak[]
  arcade: ArcadeState
}

// ── Classification ─────────────────────────────────────────────────────────

/** Event names the story treats as journal text (Log tab entries are 'note'). */
const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
const MOOD_EVENTS = new Set(['emotional_checkin'])
const SELF_CARE_EVENTS = new Set(['answer', 'self_care', 'self_care_complete', 'memory_answer', 'self_care_checkin', 'energy_checkin'])

/** Moods counted as low/high signals for peak detection. */
const LOW_MOODS = new Set(['anxious', 'sad', 'tired', 'exhausted', 'stressed', 'overwhelmed', 'angry', 'lonely', 'down', 'low', 'irritated', 'frustrated'])
const HIGH_MOODS = new Set(['happy', 'grateful', 'energized', 'calm', 'joyful', 'content', 'excited', 'inspired', 'peaceful', 'focused', 'motivated', 'loved'])

/** Generated output previously appended to a log — never feed it back in. */
const GENERATED_MARKERS = ['📖', '🕯️', '🕯']

const MAX_ENTRIES = 24
const MAX_ENTRY_CHARS = 220

// ── Period parsing ─────────────────────────────────────────────────────────

/**
 * Reads the period argument after `/story`. Accepts full words, short
 * aliases and the `today` synonym. Anything else → default (week).
 *   "/story month" → month    "/story d" → day    "/story" → week
 */
export function parseStoryPeriod(text: string | null | undefined): StoryPeriod {
  if (!text) return DEFAULT_STORY_PERIOD
  const m = text.toLowerCase().match(/\/story\s+([a-z]+)/)
  if (!m) return DEFAULT_STORY_PERIOD
  const arg = m[1]
  if (arg === 'day' || arg === 'd' || arg === 'today' || arg === 'daily') return 'day'
  if (arg === 'week' || arg === 'w' || arg === 'weekly') return 'week'
  if (arg === 'month' || arg === 'm' || arg === 'monthly') return 'month'
  if (arg === 'year' || arg === 'y' || arg === 'yearly' || arg === 'annual') return 'year'
  return DEFAULT_STORY_PERIOD
}

/** Removes the /story command (and its period arg) and generated markers from log text. */
export function stripStoryCommand(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/\/story(\s+(day|d|today|daily|week|w|weekly|month|m|monthly|year|y|yearly|annual))?\b/gi, '')
    .replace(/📖/g, '')
    .trim()
}

export function periodStart(period: StoryPeriod, now: Date): Date {
  return new Date(now.getTime() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000)
}

// ── Helpers ────────────────────────────────────────────────────────────────

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function dayKeyOf(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function kelvinToC(k: number | null | undefined): number | null {
  if (k === null || k === undefined || !Number.isFinite(k) || k <= 0) return null
  return Math.round((k - 273.15) * 10) / 10
}

function timeOfDay(hour: number): string {
  if (hour < 5) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 17) return 'afternoon'
  if (hour < 21) return 'evening'
  return 'night'
}

function mostFrequent(values: (string | null | undefined)[]): string | null {
  const counts: Record<string, number> = {}
  for (const v of values) {
    if (!v) continue
    counts[v] = (counts[v] || 0) + 1
  }
  let best: string | null = null
  let bestN = 0
  for (const [k, n] of Object.entries(counts)) {
    if (n > bestN) { best = k; bestN = n }
  }
  return best
}

function avg(values: (number | null)[]): number | null {
  const xs = values.filter((v): v is number => v !== null)
  if (!xs.length) return null
  return Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10
}

function cleanJournalText(text: string | null | undefined): string {
  if (!text) return ''
  let t = text
  // Cut off anything after a generated marker — that's machine output, not the operator.
  for (const marker of GENERATED_MARKERS) {
    const idx = t.indexOf(marker)
    if (idx >= 0) t = t.slice(0, idx)
  }
  // Drop slash commands so the story is about the person, not the console.
  t = t.replace(/(^|\s)\/[a-z][a-z0-9-]*(\s+(day|week|month|year))?/gi, ' ')
  return t.replace(/\s+/g, ' ').trim()
}

// ── Arcade evolution ───────────────────────────────────────────────────────

/** Rank titles — calm self-care vocabulary in an arcade frame. */
const RANKS = ['Initiate', 'Observer', 'Recorder', 'Navigator', 'Archivist', 'Cartographer', 'Keeper', 'Oracle']

/**
 * XP model (deterministic, period-scoped):
 *   journal entry   +10 XP, +1 per 10 words (cap +10)
 *   mood check-in   +5 XP
 *   self-care       +8 XP
 *   active day      +15 XP
 *   streak bonus    +5 XP per consecutive day beyond the first
 * Level n requires 100·n·(n+1)/2 XP (100, 300, 600, 1000 …).
 */
export function computeArcade(input: {
  journalWords: number[]
  moodCount: number
  selfCareCount: number
  activeDayKeys: string[]
  now: Date
}): ArcadeState {
  let xp = 0
  for (const w of input.journalWords) xp += 10 + Math.min(10, Math.floor(w / 10))
  xp += input.moodCount * 5
  xp += input.selfCareCount * 8
  xp += input.activeDayKeys.length * 15

  const streakDays = computeStreak(input.activeDayKeys, input.now)
  xp += Math.max(0, streakDays - 1) * 5

  let level = 0
  while (100 * (level + 1) * (level + 2) / 2 <= xp) level++
  const nextLevelXp = 100 * (level + 1) * (level + 2) / 2
  const rank = RANKS[Math.min(RANKS.length - 1, Math.floor(level / 2))]
  return { xp, level, rank, streakDays, nextLevelXp }
}

/** Consecutive active days ending today or yesterday (UTC day keys). */
export function computeStreak(dayKeys: string[], now: Date): number {
  const set = new Set(dayKeys)
  const oneDay = 24 * 60 * 60 * 1000
  let cursor = new Date(now.getTime())
  if (!set.has(dayKeyOf(cursor))) cursor = new Date(cursor.getTime() - oneDay)
  let streak = 0
  while (set.has(dayKeyOf(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - oneDay)
  }
  return streak
}

// ── Compression ────────────────────────────────────────────────────────────

export function compressLogsForStory(
  logs: StoryLogInput[],
  period: StoryPeriod,
  now: Date = new Date()
): StoryLedger {
  const from = periodStart(period, now)
  const inWindow = logs
    .map(l => ({ ...l, _at: toDate(l.createdAt) }))
    .filter(l => !isNaN(l._at.getTime()) && l._at >= from && l._at <= now)
    .sort((a, b) => b._at.getTime() - a._at.getTime())

  const entries: StoryEntry[] = []
  const journalWords: number[] = []
  const moods: Record<string, number> = {}
  const moodByDay: Record<string, string[]> = {}
  const selfCare: string[] = []
  const activeDays = new Set<string>()
  const wordsByDay: Record<string, number> = {}

  for (const l of inWindow) {
    const dk = dayKeyOf(l._at)

    if (JOURNAL_EVENTS.has(l.event)) {
      const text = cleanJournalText(l.text)
      if (!text) continue
      const words = text.split(' ').length
      journalWords.push(words)
      wordsByDay[dk] = (wordsByDay[dk] || 0) + words
      activeDays.add(dk)
      const ctx = l.context || {}
      entries.push({
        at: l._at.toISOString(),
        dayKey: dk,
        hour: l._at.getUTCHours(),
        text: text.length > MAX_ENTRY_CHARS ? text.slice(0, MAX_ENTRY_CHARS - 1) + '…' : text,
        tempC: kelvinToC(ctx.temperature),
        humidity: typeof ctx.humidity === 'number' ? Math.round(ctx.humidity) : null,
        weather: ctx.weatherDescription || null,
        city: ctx.city || null,
        moon: ctx.astroMoonPhase || null,
      })
    } else if (MOOD_EVENTS.has(l.event)) {
      const mood = String(l.metadata?.emotionalState || '').toLowerCase().trim()
      if (!mood) continue
      moods[mood] = (moods[mood] || 0) + 1
      ;(moodByDay[dk] ||= []).push(mood)
      activeDays.add(dk)
    } else if (SELF_CARE_EVENTS.has(l.event)) {
      const q = String(l.metadata?.question || l.metadata?.questionText || '').trim()
      const a = String(l.metadata?.answer || l.metadata?.option || '').trim()
      const line = q && a ? `${q} → ${a}` : (l.text || '').trim()
      if (line) selfCare.push(line.slice(0, 160))
      activeDays.add(dk)
    }
  }

  // Peaks: a day with ≥2 low moods (or low-dominant) is a low peak; the
  // opposite for highs; the heaviest-writing day is flagged as a high-signal day.
  const peaks: StoryPeak[] = []
  for (const [dk, ms] of Object.entries(moodByDay)) {
    const low = ms.filter(m => LOW_MOODS.has(m)).length
    const high = ms.filter(m => HIGH_MOODS.has(m)).length
    if (low >= 2 || (low > 0 && low > high)) peaks.push({ kind: 'low', dayKey: dk, reason: `${low} low check-in${low > 1 ? 's' : ''} (${mostFrequent(ms.filter(m => LOW_MOODS.has(m)))})` })
    else if (high >= 2 || (high > 0 && high > low)) peaks.push({ kind: 'high', dayKey: dk, reason: `${high} bright check-in${high > 1 ? 's' : ''} (${mostFrequent(ms.filter(m => HIGH_MOODS.has(m)))})` })
  }
  const dayWordPairs = Object.entries(wordsByDay)
  if (dayWordPairs.length >= 2) {
    const total = dayWordPairs.reduce((a, [, w]) => a + w, 0)
    const mean = total / dayWordPairs.length
    const [maxDay, maxWords] = dayWordPairs.reduce((a, b) => (b[1] > a[1] ? b : a))
    if (maxWords >= mean * 2 && maxWords >= 40) {
      peaks.push({ kind: 'high', dayKey: maxDay, reason: `writing spike — ${maxWords} words (avg ${Math.round(mean)})` })
    }
  }
  peaks.sort((a, b) => (a.dayKey < b.dayKey ? 1 : -1))

  const moodCount = Object.values(moods).reduce((a, b) => a + b, 0)
  const activeDayKeys = Array.from(activeDays)

  return {
    period,
    from: from.toISOString(),
    to: now.toISOString(),
    entryCount: entries.length,
    wordCount: journalWords.reduce((a, b) => a + b, 0),
    activeDays: activeDayKeys.length,
    spanDays: PERIOD_DAYS[period],
    entries: entries.slice(0, MAX_ENTRIES),
    moods,
    dominantMood: mostFrequent(Object.entries(moods).flatMap(([m, n]) => Array(n).fill(m))),
    selfCare: selfCare.slice(0, 8),
    cities: Array.from(new Set(entries.map(e => e.city).filter((c): c is string => !!c))).slice(0, 5),
    avgTempC: avg(entries.map(e => e.tempC)),
    avgHumidity: avg(entries.map(e => e.humidity)),
    dominantWeather: mostFrequent(entries.map(e => e.weather)),
    dominantTimeOfDay: mostFrequent(entries.map(e => timeOfDay(e.hour))),
    peaks: peaks.slice(0, 6),
    arcade: computeArcade({ journalWords, moodCount, selfCareCount: selfCare.length, activeDayKeys, now }),
  }
}

// ── Rendering ──────────────────────────────────────────────────────────────

const PERIOD_LABEL: Record<StoryPeriod, string> = { day: 'DAY', week: 'WEEK', month: 'MONTH', year: 'YEAR' }

function pad(label: string): string {
  return (label + '                ').slice(0, 16)
}

/** Terminal-grid header shown above the story (always deterministic). */
export function formatLedgerHeader(ledger: StoryLedger): string[] {
  const a = ledger.arcade
  const lines = [
    `${pad('COMPRESSION')}${PERIOD_LABEL[ledger.period]} · ${ledger.from.slice(0, 10)} → ${ledger.to.slice(0, 10)}`,
    `${pad('SIGNAL')}${ledger.entryCount} ENTRIES · ${ledger.wordCount} WORDS · ${ledger.activeDays}/${ledger.spanDays} DAYS`,
  ]
  if (ledger.dominantMood) lines.push(`${pad('MOOD')}${ledger.dominantMood.toUpperCase()}`)
  const env: string[] = []
  if (ledger.avgTempC !== null) env.push(`${Math.round(ledger.avgTempC)}°C`)
  if (ledger.avgHumidity !== null) env.push(`${Math.round(ledger.avgHumidity)}%`)
  if (ledger.dominantWeather) env.push(ledger.dominantWeather.toUpperCase())
  if (ledger.cities.length) env.push(ledger.cities.join(' / ').toUpperCase())
  if (env.length) lines.push(`${pad('ENVIRONMENT')}${env.join(' · ')}`)
  for (const p of ledger.peaks.slice(0, 3)) {
    lines.push(`${pad(p.kind === 'high' ? 'PEAK ▲' : 'PEAK ▼')}${p.dayKey} · ${p.reason.toUpperCase()}`)
  }
  lines.push(`${pad('ARCADE')}LVL ${a.level} ${a.rank.toUpperCase()} · ${a.xp}/${a.nextLevelXp} XP · STREAK ${a.streakDays}D`)
  return lines
}

/** Compact data block for the AI vendor prompt. */
export function formatLedgerForPrompt(ledger: StoryLedger): string {
  const entryLines = ledger.entries.slice(0, 15).map(e => {
    const env = [
      e.tempC !== null ? `${Math.round(e.tempC)}°C` : null,
      e.humidity !== null ? `${e.humidity}%` : null,
      e.weather,
      e.city,
      e.moon ? `moon:${e.moon}` : null,
    ].filter(Boolean).join(', ')
    return `- [${e.dayKey} ${timeOfDay(e.hour)}${env ? ` | ${env}` : ''}] ${e.text}`
  })
  const moodLine = Object.entries(ledger.moods)
    .sort((a, b) => b[1] - a[1])
    .map(([m, n]) => `${m}×${n}`)
    .join(', ')
  return [
    `PERIOD: ${ledger.period} (${ledger.from.slice(0, 10)} → ${ledger.to.slice(0, 10)})`,
    `ACTIVITY: ${ledger.entryCount} journal entries, ${ledger.wordCount} words, active ${ledger.activeDays} of ${ledger.spanDays} days, mostly in the ${ledger.dominantTimeOfDay || 'unknown'}`,
    `MOODS: ${moodLine || 'no check-ins'}`,
    `ENVIRONMENT: avg ${ledger.avgTempC ?? '?'}°C, ${ledger.avgHumidity ?? '?'}% humidity, ${ledger.dominantWeather || 'weather unknown'}, places: ${ledger.cities.join(', ') || 'unknown'}`,
    `PEAKS:\n${ledger.peaks.map(p => `- ${p.kind.toUpperCase()} ${p.dayKey}: ${p.reason}`).join('\n') || '- none detected'}`,
    `SELF-CARE:\n${ledger.selfCare.slice(0, 6).map(s => `- ${s}`).join('\n') || '- none'}`,
    `JOURNAL (newest first, with environment context):\n${entryLines.join('\n') || '- (no entries)'}`,
  ].join('\n\n')
}

/**
 * Data-grounded story used when the AI vendor is unavailable. Never generic:
 * every sentence is built from ledger values.
 */
export function buildFallbackStory(ledger: StoryLedger): string {
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[ledger.period]
  if (ledger.entryCount === 0 && !ledger.dominantMood && ledger.selfCare.length === 0) {
    return `Nothing was recorded ${span}. The log is open — one line is enough to begin the record.`
  }
  const parts: string[] = []
  parts.push(
    `${span.charAt(0).toUpperCase() + span.slice(1)} you wrote ${ledger.entryCount} ${ledger.entryCount === 1 ? 'entry' : 'entries'}` +
    ` across ${ledger.activeDays} ${ledger.activeDays === 1 ? 'day' : 'days'}` +
    (ledger.dominantTimeOfDay ? `, most often in the ${ledger.dominantTimeOfDay}` : '') + '.'
  )
  if (ledger.cities.length || ledger.avgTempC !== null) {
    const where = ledger.cities.length ? ` in ${ledger.cities.join(' and ')}` : ''
    const temp = ledger.avgTempC !== null ? ` at around ${Math.round(ledger.avgTempC)}°C` : ''
    const wx = ledger.dominantWeather ? `, under mostly ${ledger.dominantWeather}` : ''
    parts.push(`The record was kept${where}${temp}${wx}.`)
  }
  if (ledger.dominantMood) parts.push(`The mood that returned most was ${ledger.dominantMood}.`)
  const low = ledger.peaks.find(p => p.kind === 'low')
  const high = ledger.peaks.find(p => p.kind === 'high')
  if (low) parts.push(`${low.dayKey} was the heaviest point — ${low.reason}.`)
  if (high) parts.push(`${high.dayKey} carried the most light — ${high.reason}.`)
  if (ledger.entries[0]) {
    const latest = ledger.entries[0].text.slice(0, 120)
    parts.push(`Your latest words: "${latest}"${/[.!?…]$/.test(latest) ? '' : '.'}`)
  }
  parts.push(
    ledger.arcade.streakDays > 1
      ? `${ledger.arcade.streakDays} days in a row now. The pattern is holding.`
      : 'The next entry continues the line.'
  )
  return parts.join(' ')
}
