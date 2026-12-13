/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® AI — Story Compression Engine (SCE)
 *
 * Pure, deterministic compression of a user's Log record into a
 * "compression packet" for a period (day / week / month / year).
 *
 *   LOT User data → [SCE packet] → Quantum Intent Engine state
 *                 → AI vendor processor (Together AI) → stored story
 *
 * The packet is the only thing the AI vendor sees about the period.
 * It carries the narrative signal (entries, moods, context meta-data,
 * high/low peaks, spikes) and nothing else. The packet is also stored
 * with the generated story so the loop can compress further:
 * day packets → week story → month story → year story.
 *
 * No I/O, no stores, no Date.now() unless `now` is omitted. Safe on
 * client and server. Covered by scripts/tests/test-story-compression.ts.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

const PERIOD_MS: Record<StoryPeriod, number> = {
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
}

/** Minimal Log shape the engine needs. Matches the Log model fields. */
export interface CompressibleLog {
  id?: string
  text?: string | null
  event: string
  createdAt: string | Date
  context?: {
    temperature?: number | null // Kelvin, as stored by getLogContext
    humidity?: number | null
    city?: string | null
    weatherDescription?: string | null
    astroMoonPhase?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export type Daypart = 'night' | 'morning' | 'afternoon' | 'evening'

export interface StoryPeak {
  kind: 'high' | 'low'
  date: string // YYYY-MM-DD
  score: number // -1..+1
  excerpt: string
  mood: string | null
}

export interface CompressionPacket {
  period: StoryPeriod
  from: string // ISO
  to: string // ISO
  entries: number
  words: number
  activeDays: number
  spanDays: number
  checkins: number
  selfCare: number
  moods: Record<string, number>
  dominantMood: string | null
  valence: number // mean -1..+1 across scored signals
  dayparts: Record<Daypart, number>
  dominantDaypart: Daypart | null
  context: {
    avgTempC: number | null
    avgHumidity: number | null
    cities: string[]
    weather: string[]
    moonPhases: string[]
  }
  themes: string[]
  peaks: StoryPeak[]
  spikes: string[] // YYYY-MM-DD dates with abnormal entry volume
  excerpts: string[] // most recent journal lines, trimmed
}

// ─── Period parsing ────────────────────────────────────────────────────────

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  day: 'day', today: 'day', d: 'day', daily: 'day',
  week: 'week', w: 'week', weekly: 'week', '7d': 'week',
  month: 'month', m: 'month', monthly: 'month', '30d': 'month',
  year: 'year', y: 'year', yearly: 'year', annual: 'year', '365d': 'year',
}

/**
 * Extracts the period from text containing `/story [period]`.
 * Unknown or missing argument → DEFAULT_STORY_PERIOD.
 */
export function parseStoryPeriod(text: string): StoryPeriod {
  if (!text) return DEFAULT_STORY_PERIOD
  const m = text.toLowerCase().match(/(?:^|\s)\/story(?:\s+([a-z0-9]+))?/)
  const arg = m?.[1]
  if (arg && PERIOD_ALIASES[arg]) return PERIOD_ALIASES[arg]
  return DEFAULT_STORY_PERIOD
}

/** Removes the `/story [period]` command and the 📖 marker from a log text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(\s+(day|today|d|daily|week|w|weekly|7d|month|m|monthly|30d|year|y|yearly|annual|365d))?\b/gi, ' ')
    .replace(/📖/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function periodWindow(period: StoryPeriod, now: Date = new Date()): { from: Date; to: Date } {
  return { from: new Date(now.getTime() - PERIOD_MS[period]), to: now }
}

// ─── Signal lexicon (deterministic valence) ────────────────────────────────

const POSITIVE = [
  'calm', 'grateful', 'gratitude', 'happy', 'joy', 'love', 'peace', 'peaceful',
  'rested', 'strong', 'clear', 'energized', 'hopeful', 'fulfilled', 'content',
  'excited', 'proud', 'good', 'great', 'light', 'breakthrough', 'win', 'won',
  'walk', 'sun', 'sunny', 'laugh', 'slept', 'focus', 'focused', 'done', 'finished',
]
const NEGATIVE = [
  'tired', 'anxious', 'anxiety', 'sad', 'stress', 'stressed', 'exhausted',
  'overwhelmed', 'angry', 'lonely', 'alone', 'sick', 'pain', 'hurt', 'lost',
  'restless', 'uncertain', 'fear', 'afraid', 'bad', 'worse', 'worst', 'insomnia',
  'cry', 'cried', 'heavy', 'burnout', 'fail', 'failed', 'dark',
]
const MOOD_VALENCE: Record<string, number> = {
  energized: 0.8, calm: 0.6, hopeful: 0.6, fulfilled: 0.9, grateful: 0.9,
  content: 0.6, peaceful: 0.7, excited: 0.8,
  tired: -0.4, anxious: -0.7, exhausted: -0.8, restless: -0.5,
  overwhelmed: -0.8, uncertain: -0.3,
}

const STOPWORDS = new Set((
  'the a an and or but if then so to of in on at for with from by is are was were be been ' +
  'i me my mine we our you your it its this that these those there here not no yes just ' +
  'do did does done have has had will would can could should about into over again very ' +
  'today tomorrow yesterday really still also more less some much many all any what when ' +
  'where who how why which while after before because like get got going go went am im ' +
  'story system day week month year'
).split(' '))

function tokens(text: string): string[] {
  return (text || '')
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .split(/[^a-zа-яё0-9']+/i)
    .filter(Boolean)
}

/** Scores a text in -1..+1. Returns null when no lexicon word is present. */
export function scoreText(text: string): number | null {
  let pos = 0
  let neg = 0
  for (const t of tokens(text)) {
    if (POSITIVE.includes(t)) pos++
    else if (NEGATIVE.includes(t)) neg++
  }
  if (pos + neg === 0) return null
  return round2((pos - neg) / (pos + neg))
}

// ─── Helpers ───────────────────────────────────────────────────────────────

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function daypartOf(d: Date): Daypart {
  const h = d.getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  if (h < 22) return 'evening'
  return 'night'
}

function topKeys(counts: Record<string, number>, n: number): string[] {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([k]) => k)
}

function excerpt(text: string, max = 140): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}

const JOURNAL_EVENTS = new Set(['note', 'journal', 'log_entry'])
const SELF_CARE_EVENTS = new Set([
  'self_care_complete', 'self_care_checkin', 'memory_answer', 'energy_checkin',
])

function isCommandOnly(text: string): boolean {
  return stripStoryCommand(text).replace(/(^|\s)\/[a-z-]+/gi, '').trim().length === 0
}

// ─── Compression ───────────────────────────────────────────────────────────

export function compressLogs(
  logs: CompressibleLog[],
  period: StoryPeriod,
  now: Date = new Date()
): CompressionPacket {
  const { from, to } = periodWindow(period, now)
  const inWindow = logs
    .map(l => ({ ...l, at: new Date(l.createdAt) }))
    .filter(l => !isNaN(l.at.getTime()) && l.at >= from && l.at <= to)
    .sort((a, b) => a.at.getTime() - b.at.getTime())

  const moods: Record<string, number> = {}
  const dayparts: Record<Daypart, number> = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  const perDay: Record<string, number> = {}
  const dayScores: Record<string, { sum: number; n: number; best: string; bestAbs: number; mood: string | null }> = {}
  const themeCounts: Record<string, number> = {}
  const cities: Record<string, number> = {}
  const weather: Record<string, number> = {}
  const moon: Record<string, number> = {}
  const temps: number[] = []
  const hums: number[] = []
  const excerpts: string[] = []
  const valences: number[] = []

  let entries = 0
  let words = 0
  let checkins = 0
  let selfCare = 0

  const bumpDay = (key: string, score: number, text: string, mood: string | null) => {
    const s = (dayScores[key] ||= { sum: 0, n: 0, best: '', bestAbs: -1, mood: null })
    s.sum += score
    s.n++
    if (Math.abs(score) > s.bestAbs && text) {
      s.bestAbs = Math.abs(score)
      s.best = text
    }
    if (mood) s.mood = mood
  }

  for (const l of inWindow) {
    const key = dayKey(l.at)
    const ctx = l.context || {}

    if (typeof ctx.temperature === 'number' && ctx.temperature > 0) temps.push(ctx.temperature - 273.15)
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)
    if (ctx.city) cities[ctx.city] = (cities[ctx.city] || 0) + 1
    if (ctx.weatherDescription) weather[ctx.weatherDescription] = (weather[ctx.weatherDescription] || 0) + 1
    if (ctx.astroMoonPhase) moon[ctx.astroMoonPhase] = (moon[ctx.astroMoonPhase] || 0) + 1

    if (JOURNAL_EVENTS.has(l.event)) {
      const text = (l.text || '').trim()
      if (!text || isCommandOnly(text) || l.metadata?.isPlaceholder) continue
      entries++
      words += tokens(text).length
      perDay[key] = (perDay[key] || 0) + 1
      dayparts[daypartOf(l.at)]++
      for (const t of tokens(text)) {
        if (t.length < 4 || STOPWORDS.has(t) || /^\d+$/.test(t)) continue
        themeCounts[t] = (themeCounts[t] || 0) + 1
      }
      excerpts.push(excerpt(text))
      const s = scoreText(text)
      if (s !== null) {
        valences.push(s)
        bumpDay(key, s, excerpt(text), null)
      }
    } else if (l.event === 'emotional_checkin') {
      checkins++
      const mood = String(l.metadata?.emotionalState || '').toLowerCase()
      if (mood) {
        moods[mood] = (moods[mood] || 0) + 1
        const v = MOOD_VALENCE[mood]
        if (typeof v === 'number') {
          valences.push(v)
          bumpDay(key, v, l.metadata?.note ? excerpt(String(l.metadata.note)) : '', mood)
        }
      }
    } else if (SELF_CARE_EVENTS.has(l.event)) {
      selfCare++
    }
  }

  // Peaks: highest and lowest scored days
  const days = Object.entries(dayScores).map(([date, s]) => ({
    date,
    score: round2(s.sum / s.n),
    excerpt: s.best,
    mood: s.mood,
  }))
  const peaks: StoryPeak[] = []
  if (days.length) {
    const sorted = [...days].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date))
    const hi = sorted[0]
    const lo = sorted[sorted.length - 1]
    if (hi.score > 0) peaks.push({ kind: 'high', ...hi })
    if (lo.score < 0 && lo.date !== hi.date) peaks.push({ kind: 'low', ...lo })
  }

  // Spikes: days whose entry volume exceeds mean + 2σ (needs ≥ 3 active days)
  const vols = Object.values(perDay)
  let spikes: string[] = []
  if (vols.length >= 3) {
    const mean = vols.reduce((a, b) => a + b, 0) / vols.length
    const sd = Math.sqrt(vols.reduce((a, b) => a + (b - mean) ** 2, 0) / vols.length)
    if (sd > 0) {
      spikes = Object.entries(perDay)
        .filter(([, v]) => v > mean + 2 * sd)
        .map(([d]) => d)
        .sort()
    }
  }

  const avg = (xs: number[]) => (xs.length ? round2(xs.reduce((a, b) => a + b, 0) / xs.length) : null)
  const dominantDaypart = entries ? (topKeys(dayparts, 1)[0] as Daypart) : null

  return {
    period,
    from: from.toISOString(),
    to: to.toISOString(),
    entries,
    words,
    activeDays: Object.keys(perDay).length,
    spanDays: Math.round(PERIOD_MS[period] / PERIOD_MS.day),
    checkins,
    selfCare,
    moods,
    dominantMood: topKeys(moods, 1)[0] || null,
    valence: avg(valences) ?? 0,
    dayparts,
    dominantDaypart,
    context: {
      avgTempC: avg(temps) === null ? null : Math.round(avg(temps) as number),
      avgHumidity: avg(hums) === null ? null : Math.round(avg(hums) as number),
      cities: topKeys(cities, 3),
      weather: topKeys(weather, 3),
      moonPhases: topKeys(moon, 2),
    },
    themes: topKeys(themeCounts, 6),
    peaks,
    spikes,
    excerpts: excerpts.slice(-8),
  }
}

// ─── Rendering ─────────────────────────────────────────────────────────────

function pad(label: string): string {
  return (label + '                ').slice(0, 16)
}

function valenceLabel(v: number): string {
  if (v >= 0.4) return 'BRIGHT'
  if (v >= 0.1) return 'STEADY-UP'
  if (v > -0.1) return 'LEVEL'
  if (v > -0.4) return 'STEADY-DOWN'
  return 'HEAVY'
}

/** Terminal header lines (LOT Terminal Grid style) for a packet. */
export function renderPacketLines(p: CompressionPacket): string[] {
  const lines = [
    `${pad('PERIOD')}${p.period.toUpperCase()} · ${p.from.slice(0, 10)} → ${p.to.slice(0, 10)}`,
    `${pad('ENTRIES')}${p.entries} · ${p.words} WORDS · ${p.activeDays}/${p.spanDays} DAYS`,
    `${pad('SIGNAL')}${valenceLabel(p.valence)} (${p.valence >= 0 ? '+' : ''}${p.valence.toFixed(2)})`,
  ]
  if (p.dominantMood) lines.push(`${pad('MOOD')}${p.dominantMood.toUpperCase()} · ${p.checkins} CHECK-INS`)
  if (p.dominantDaypart) lines.push(`${pad('RHYTHM')}${p.dominantDaypart.toUpperCase()}`)
  const ctx: string[] = []
  if (p.context.avgTempC !== null) ctx.push(`${p.context.avgTempC}°C`)
  if (p.context.avgHumidity !== null) ctx.push(`${p.context.avgHumidity}%`)
  if (p.context.cities.length) ctx.push(p.context.cities.join(', '))
  if (ctx.length) lines.push(`${pad('CONTEXT')}${ctx.join(' · ')}`)
  if (p.themes.length) lines.push(`${pad('THEMES')}${p.themes.slice(0, 4).join(' · ').toUpperCase()}`)
  for (const pk of p.peaks) lines.push(`${pad(pk.kind === 'high' ? 'HIGH PEAK' : 'LOW PEAK')}${pk.date}`)
  if (p.spikes.length) lines.push(`${pad('SPIKE')}${p.spikes.join(', ')}`)
  return lines
}

/** Compact data block handed to the AI vendor. No identity, no email. */
export function packetToPromptBlock(p: CompressionPacket): string {
  const moods = Object.entries(p.moods).map(([k, v]) => `${k}×${v}`).join(', ') || 'NO DATA'
  const peaks = p.peaks.length
    ? p.peaks.map(pk => `- ${pk.kind.toUpperCase()} ${pk.date} (${pk.score}): ${pk.excerpt || pk.mood || '—'}`).join('\n')
    : '- (none detected)'
  return [
    `PERIOD: ${p.period} (${p.from.slice(0, 10)} → ${p.to.slice(0, 10)})`,
    `VOLUME: ${p.entries} journal entries, ${p.words} words, active ${p.activeDays} of ${p.spanDays} days`,
    `CHECK-INS: ${p.checkins} mood, ${p.selfCare} self-care`,
    `MOODS: ${moods}`,
    `SIGNAL VALENCE: ${p.valence} (${valenceLabel(p.valence)})`,
    `RHYTHM: mostly ${p.dominantDaypart || 'unknown'} (${Object.entries(p.dayparts).map(([k, v]) => `${k} ${v}`).join(', ')})`,
    `ENVIRONMENT: ${p.context.avgTempC ?? '?'}°C avg, ${p.context.avgHumidity ?? '?'}% humidity, ${p.context.cities.join(', ') || 'unknown location'}, ${p.context.weather.join(', ') || 'unknown sky'}${p.context.moonPhases.length ? `, moon ${p.context.moonPhases.join(' / ')}` : ''}`,
    `THEMES: ${p.themes.join(', ') || '(none)'}`,
    `PEAKS:\n${peaks}`,
    `SPIKES: ${p.spikes.join(', ') || 'none'}`,
    `ENTRY EXCERPTS:\n${p.excerpts.map(e => `- ${e}`).join('\n') || '- (none)'}`,
  ].join('\n')
}

const WORD_BUDGET: Record<StoryPeriod, string> = {
  day: '60-110',
  week: '100-170',
  month: '140-220',
  year: '180-280',
}

export function storyWordBudget(period: StoryPeriod): string {
  return WORD_BUDGET[period]
}

/**
 * Deterministic fallback story — used when the AI vendor is unreachable
 * so /story never returns an empty block. Built only from the packet.
 */
export function fallbackStory(p: CompressionPacket): string {
  const span = p.period === 'day' ? 'today' : `this ${p.period}`
  if (p.entries === 0 && p.checkins === 0) {
    return `The record is quiet ${span}. No entries, no check-ins — just the environment moving around you. When you write, the story begins to form.`
  }
  const parts: string[] = []
  parts.push(
    `${span[0].toUpperCase()}${span.slice(1)} you left ${p.entries} ${p.entries === 1 ? 'entry' : 'entries'}` +
      (p.activeDays > 1 ? ` across ${p.activeDays} days` : '') +
      (p.dominantDaypart ? `, mostly in the ${p.dominantDaypart}` : '') +
      '.'
  )
  if (p.context.cities.length || p.context.avgTempC !== null) {
    parts.push(
      `The environment held at ${p.context.avgTempC ?? '—'}°C` +
        (p.context.cities.length ? ` in ${p.context.cities[0]}` : '') +
        '.'
    )
  }
  if (p.dominantMood) parts.push(`The mood that returned most often was ${p.dominantMood}.`)
  if (p.themes.length) parts.push(`What kept surfacing: ${p.themes.slice(0, 3).join(', ')}.`)
  const hi = p.peaks.find(x => x.kind === 'high')
  const lo = p.peaks.find(x => x.kind === 'low')
  if (hi) parts.push(`The high point came on ${hi.date}.`)
  if (lo) parts.push(`The low point on ${lo.date} was recorded, not judged.`)
  parts.push('The record keeps going, one entry at a time.')
  return parts.join(' ')
}
