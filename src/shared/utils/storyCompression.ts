/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * STORY COMPRESSION — LOT® AI narrative loop, stage 1 (deterministic).
 *
 * Pipeline:  LOT User data → [THIS MODULE] → Quantum Intent prompt
 *            → AI vendor (Together AI) → generated_story log.
 *
 * Pure module: no DB, no DOM, no network. The server feeds it raw Log
 * rows; it returns a compact, scope-bounded DIGEST of the operator's
 * day / week / month / year — entry counts, active days, mood
 * trajectory, high & low peaks, and the environmental context
 * (weather, humidity, city, moon) that each click recorded.
 *
 * The digest is used two ways:
 *   1. As the data block of the AI prompt (compression before vendor).
 *   2. As a deterministic fallback story when the vendor is offline,
 *      so /story never returns an empty screen.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']
export const DEFAULT_STORY_SCOPE: StoryScope = 'week'

const SCOPE_DAYS: Record<StoryScope, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', today: 'day', d: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Parses `/story`, `/story week`, `/story month` … out of free log text.
 * Unknown or missing argument → DEFAULT_STORY_SCOPE.
 */
export function parseStoryScope(text: string | null | undefined): StoryScope {
  if (!text) return DEFAULT_STORY_SCOPE
  const m = text.toLowerCase().match(/(?:^|\s)\/story\s+([a-z0-9]+)/)
  if (!m) return DEFAULT_STORY_SCOPE
  return SCOPE_ALIASES[m[1]] || DEFAULT_STORY_SCOPE
}

export function isStoryScope(v: unknown): v is StoryScope {
  return typeof v === 'string' && (STORY_SCOPES as string[]).includes(v)
}

/** Inclusive lower bound of the scope window. */
export function scopeWindowStart(scope: StoryScope, now: Date = new Date()): Date {
  return new Date(now.getTime() - SCOPE_DAYS[scope] * 24 * 60 * 60 * 1000)
}

// ---------------------------------------------------------------------------
// Mood valence — maps the EmotionalState vocabulary onto −2…+2 so that
// peaks (highs / lows) can be surfaced without an AI call.
// ---------------------------------------------------------------------------
export const MOOD_VALENCE: Record<string, number> = {
  excited: 2, energized: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, content: 1, peaceful: 1, calm: 1,
  uncertain: -1, restless: -1, tired: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

/** Minimal Log row shape this module reads (subset of the Log model). */
export interface StoryLogRow {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    temperature?: number | null
    humidity?: number | null
    city?: string | null
    weatherDescription?: string | null
    astroMoonPhase?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export interface StoryPeak {
  kind: 'high' | 'low'
  mood: string
  at: string // ISO
  note: string
  city: string | null
}

export interface StoryDigest {
  scope: StoryScope
  from: string
  to: string
  totalRecords: number
  journalEntries: number
  activeDays: number
  moodCount: number
  moodAverage: number | null // −2…+2
  moodTrend: 'rising' | 'falling' | 'steady' | 'unknown'
  dominantMoods: string[]
  peaks: StoryPeak[]
  selfCare: string[]
  excerpts: string[]
  cities: string[]
  tempRangeC: [number, number] | null
  humidityAvg: number | null
  moonPhases: string[]
  generatedStories: number
}

const JOURNAL_EVENTS = new Set(['log_entry', 'journal', 'note'])
const SELF_CARE_EVENTS = new Set(['memory_answer', 'self_care_checkin', 'energy_checkin'])

const toIso = (d: Date | string) => (d instanceof Date ? d : new Date(d)).toISOString()
const toMs = (d: Date | string) => (d instanceof Date ? d : new Date(d)).getTime()
const kToC = (k: number) => k - 273.15

function topN(counts: Map<string, number>, n: number): string[] {
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([k]) => k)
}

function bump(m: Map<string, number>, k: string | null | undefined) {
  if (!k) return
  m.set(k, (m.get(k) || 0) + 1)
}

/**
 * Compresses raw Log rows into a StoryDigest for the given scope.
 * Rows outside the scope window are ignored; ordering of input is free.
 * Temperatures in LogContext are stored in Kelvin (see toCelsius).
 */
export function compressLogs(
  rows: StoryLogRow[],
  scope: StoryScope,
  now: Date = new Date()
): StoryDigest {
  const fromMs = scopeWindowStart(scope, now).getTime()
  const toMsVal = now.getTime()
  const inScope = rows
    .filter(r => {
      const t = toMs(r.createdAt)
      return t >= fromMs && t <= toMsVal
    })
    .sort((a, b) => toMs(a.createdAt) - toMs(b.createdAt))

  const days = new Set<string>()
  const moodCounts = new Map<string, number>()
  const cityCounts = new Map<string, number>()
  const moonCounts = new Map<string, number>()
  const moods: { mood: string; v: number; at: string; note: string; city: string | null }[] = []
  const selfCare: string[] = []
  const excerpts: string[] = []
  let journalEntries = 0
  let generatedStories = 0
  let tMin = Infinity
  let tMax = -Infinity
  let hSum = 0
  let hN = 0

  for (const r of inScope) {
    days.add(toIso(r.createdAt).slice(0, 10))
    const ctx = r.context || {}
    bump(cityCounts, ctx.city || null)
    bump(moonCounts, ctx.astroMoonPhase || null)
    if (typeof ctx.temperature === 'number' && isFinite(ctx.temperature)) {
      const c = kToC(ctx.temperature)
      tMin = Math.min(tMin, c)
      tMax = Math.max(tMax, c)
    }
    if (typeof ctx.humidity === 'number' && isFinite(ctx.humidity)) {
      hSum += ctx.humidity
      hN++
    }

    if (r.event === 'generated_story') {
      generatedStories++
      continue
    }
    if (JOURNAL_EVENTS.has(r.event)) {
      const text = (r.text || '').trim()
      if (text) {
        journalEntries++
        // Skip machine-appended blocks (📖 story, 🕯️ scripture) from excerpts
        const human = text.split(/\n\s*\n(?=📖|🕯️)/)[0].trim()
        if (human && !human.startsWith('/')) excerpts.push(human.slice(0, 200))
      }
    } else if (r.event === 'emotional_checkin') {
      const mood = String(r.metadata?.emotionalState || '').toLowerCase()
      if (mood) {
        bump(moodCounts, mood)
        moods.push({
          mood,
          v: MOOD_VALENCE[mood] ?? 0,
          at: toIso(r.createdAt),
          note: String(r.metadata?.note || '').slice(0, 140),
          city: ctx.city || null,
        })
      }
    } else if (SELF_CARE_EVENTS.has(r.event)) {
      const q = String(r.metadata?.question || '')
      const a = String(r.metadata?.option || r.metadata?.answer || '')
      if (q && a) selfCare.push(`${q}: ${a}`.slice(0, 160))
    }
  }

  // Mood trajectory: compare mean valence of first half vs second half.
  let moodAverage: number | null = null
  let moodTrend: StoryDigest['moodTrend'] = 'unknown'
  if (moods.length) {
    moodAverage = Math.round((moods.reduce((s, m) => s + m.v, 0) / moods.length) * 100) / 100
    if (moods.length >= 4) {
      const half = Math.floor(moods.length / 2)
      const a = moods.slice(0, half).reduce((s, m) => s + m.v, 0) / half
      const b = moods.slice(half).reduce((s, m) => s + m.v, 0) / (moods.length - half)
      moodTrend = b - a > 0.5 ? 'rising' : a - b > 0.5 ? 'falling' : 'steady'
    } else {
      moodTrend = 'steady'
    }
  }

  // Peaks: most intense high and low (latest wins on ties). Only surfaced
  // when valence actually reaches the extreme band (|v| = 2).
  const peaks: StoryPeak[] = []
  const pick = (want: number) => {
    const c = moods.filter(m => m.v === want)
    return c.length ? c[c.length - 1] : null
  }
  const hi = pick(2)
  const lo = pick(-2)
  if (hi) peaks.push({ kind: 'high', mood: hi.mood, at: hi.at, note: hi.note, city: hi.city })
  if (lo) peaks.push({ kind: 'low', mood: lo.mood, at: lo.at, note: lo.note, city: lo.city })

  return {
    scope,
    from: new Date(fromMs).toISOString(),
    to: now.toISOString(),
    totalRecords: inScope.length,
    journalEntries,
    activeDays: days.size,
    moodCount: moods.length,
    moodAverage,
    moodTrend,
    dominantMoods: topN(moodCounts, 3),
    peaks,
    selfCare: selfCare.slice(-5),
    excerpts: excerpts.slice(-6),
    cities: topN(cityCounts, 3),
    tempRangeC: isFinite(tMin) ? [Math.round(tMin), Math.round(tMax)] : null,
    humidityAvg: hN ? Math.round(hSum / hN) : null,
    moonPhases: topN(moonCounts, 2),
    generatedStories,
  }
}

const SCOPE_LABEL: Record<StoryScope, string> = {
  day: 'DAY', week: 'WEEK', month: 'MONTH', year: 'YEAR',
}

/** Terminal-grid header shown above the story in the Log. */
export function renderDigestHeader(d: StoryDigest): string {
  const pad = (k: string) => k.padEnd(16, ' ')
  const lines = [
    `${pad('SCOPE')}${SCOPE_LABEL[d.scope]}`,
    `${pad('RECORDS')}${d.totalRecords} · ${d.journalEntries} LOG · ${d.activeDays} DAYS`,
  ]
  if (d.moodCount) {
    lines.push(`${pad('MOOD')}${d.dominantMoods.join(' / ').toUpperCase()} · ${d.moodTrend.toUpperCase()}`)
  }
  for (const p of d.peaks) {
    lines.push(`${pad(p.kind === 'high' ? 'PEAK HIGH' : 'PEAK LOW')}${p.mood.toUpperCase()} · ${p.at.slice(0, 10)}`)
  }
  const env: string[] = []
  if (d.cities.length) env.push(d.cities[0].toUpperCase())
  if (d.tempRangeC) env.push(d.tempRangeC[0] === d.tempRangeC[1] ? `${d.tempRangeC[0]}°C` : `${d.tempRangeC[0]}…${d.tempRangeC[1]}°C`)
  if (d.humidityAvg !== null) env.push(`${d.humidityAvg}%`)
  if (env.length) lines.push(`${pad('CONTEXT')}${env.join(' · ')}`)
  return lines.join('\n')
}

/** Data block injected into the AI vendor prompt. */
export function renderDigestPrompt(d: StoryDigest): string {
  const list = (xs: string[]) => (xs.length ? xs.map(x => `- ${x}`).join('\n') : '- (none)')
  return [
    `SCOPE: ${d.scope.toUpperCase()} (${d.from.slice(0, 10)} → ${d.to.slice(0, 10)})`,
    `RECORDS: ${d.totalRecords} total, ${d.journalEntries} journal entries, ${d.activeDays} active days`,
    `MOODS: ${d.dominantMoods.join(', ') || 'NO DATA'} · trajectory ${d.moodTrend}${d.moodAverage !== null ? ` · valence ${d.moodAverage}` : ''}`,
    `PEAKS:\n${list(d.peaks.map(p => `${p.kind.toUpperCase()} ${p.mood} on ${p.at.slice(0, 10)}${p.city ? ` in ${p.city}` : ''}${p.note ? ` — "${p.note}"` : ''}`))}`,
    `ENVIRONMENT: ${[
      d.cities.length ? `cities ${d.cities.join(', ')}` : '',
      d.tempRangeC ? `temperature ${d.tempRangeC[0]}–${d.tempRangeC[1]}°C` : '',
      d.humidityAvg !== null ? `humidity ~${d.humidityAvg}%` : '',
      d.moonPhases.length ? `moon ${d.moonPhases.join(', ')}` : '',
    ].filter(Boolean).join('; ') || 'NO DATA'}`,
    `JOURNAL EXCERPTS:\n${list(d.excerpts)}`,
    `SELF-CARE:\n${list(d.selfCare)}`,
  ].join('\n\n')
}

/**
 * Deterministic compression used when the AI vendor is unreachable.
 * Second person, quiet, no pep talk — mirrors the AI prompt rules.
 */
export function deterministicStory(d: StoryDigest): string {
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[d.scope]
  if (d.totalRecords === 0) {
    return `Nothing was recorded ${span}. The silence is part of the record too. One entry is enough to begin the loop again.`
  }
  const parts: string[] = []
  parts.push(
    `${span[0].toUpperCase()}${span.slice(1)} you left ${d.totalRecords} ${d.totalRecords === 1 ? 'trace' : 'traces'} across ${d.activeDays} ${d.activeDays === 1 ? 'day' : 'days'}` +
      (d.journalEntries ? `, ${d.journalEntries} of them in your own words.` : '.')
  )
  if (d.dominantMoods.length) {
    const trend = d.moodTrend === 'rising' ? 'lifting as the days went on'
      : d.moodTrend === 'falling' ? 'getting heavier toward the end'
      : 'holding mostly level'
    parts.push(`You felt mostly ${d.dominantMoods.slice(0, 2).join(' and ')}, ${trend}.`)
  }
  const hi = d.peaks.find(p => p.kind === 'high')
  const lo = d.peaks.find(p => p.kind === 'low')
  if (hi && lo) parts.push(`The high came as ${hi.mood}; the low as ${lo.mood}. Both are yours.`)
  else if (hi) parts.push(`The high point was ${hi.mood}.`)
  else if (lo) parts.push(`There was a low: ${lo.mood}. It was noted, not judged.`)
  if (d.cities.length || d.tempRangeC) {
    const where = d.cities.length ? ` in ${d.cities[0]}` : ''
    const temp = d.tempRangeC ? `, around ${Math.round((d.tempRangeC[0] + d.tempRangeC[1]) / 2)}°C` : ''
    parts.push(`Most of it happened${where}${temp}.`)
  }
  parts.push('The loop continues with the next entry.')
  return parts.join(' ')
}
