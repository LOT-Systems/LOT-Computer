/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Story Compression Engine (SCE) — LOT® AI narrative loop, stage 1.
 *
 *   LOT User data → [SCE packet] → Quantum Intent Engine → Together AI → stored story
 *
 * Pure, deterministic, dependency-free. Shared by the server (/api/story
 * prompt builder + offline fallback) and the client (/story horizon parse).
 *
 * The packet is the "compression" of a time horizon (day / week / month /
 * year): how many entries, which moods, where and under what sky they were
 * written, and the highest / lowest emotional peaks. The AI vendor receives
 * the packet, not the raw journal — the raw journal never leaves the window
 * in bulk, only short excerpts of the peak entries.
 */

export type StoryHorizon = 'day' | 'week' | 'month' | 'year'

export const STORY_HORIZONS: StoryHorizon[] = ['day', 'week', 'month', 'year']

const DAY_MS = 24 * 60 * 60 * 1000

export const HORIZON_MS: Record<StoryHorizon, number> = {
  day: DAY_MS,
  week: 7 * DAY_MS,
  month: 30 * DAY_MS,
  year: 365 * DAY_MS,
}

const HORIZON_ALIASES: Record<string, StoryHorizon> = {
  day: 'day', d: 'day', today: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Parses the horizon token that follows `/story`. Defaults to `week`,
 * the original /story behaviour (recent ≈ last several days).
 *   "/story"        → week
 *   "/story day"    → day
 *   "note /story y" → year
 */
export function parseStoryHorizon(text: string): StoryHorizon {
  if (!text) return 'week'
  const m = text.toLowerCase().match(/(^|\s)\/story\s+([a-z0-9]+)/)
  if (!m) return 'week'
  return HORIZON_ALIASES[m[2]] || 'week'
}

/** Strips the `/story [horizon]` command and 📖 marker from a log text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(\s+(day|today|24h|d|week|7d|w|month|30d|m|year|365d|y)\b)?/gi, ' ')
    .replace(/📖/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// ── Mood valence ────────────────────────────────────────────────────────────
// −2 … +2. Used to locate high/low peaks inside a horizon.
export const MOOD_VALENCE: Record<string, number> = {
  excited: 2, energized: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, peaceful: 1, calm: 1, content: 1,
  uncertain: -1, restless: -1, tired: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

export interface StoryLogInput {
  event: string
  text?: string | null
  createdAt: Date | string
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
}

export interface StoryPeak {
  at: string // ISO
  mood: string
  valence: number
  excerpt: string
}

export interface StoryPacket {
  horizon: StoryHorizon
  since: string
  until: string
  entries: number        // journal / log entries with text
  checkins: number       // mood + self-care check-ins
  stories: number        // previously generated stories in window
  activeDays: number     // distinct calendar days with any record
  words: number          // words written in journal entries
  moods: Record<string, number>
  dominantMood: string | null
  avgValence: number | null    // −2…+2
  trend: 'rising' | 'falling' | 'steady' | 'unknown'
  high: StoryPeak | null
  low: StoryPeak | null
  phase: Record<'night' | 'morning' | 'afternoon' | 'evening', number>
  dominantPhase: string | null
  cities: string[]
  avgTempC: number | null
  avgHumidity: number | null
  moonPhases: string[]
  excerpts: string[]     // up to 5 most recent journal excerpts
}

const JOURNAL_EVENTS = new Set(['log_entry', 'journal', 'note'])
const CHECKIN_EVENTS = new Set([
  'emotional_checkin', 'memory_answer', 'self_care_checkin', 'energy_checkin',
])

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function phaseOf(d: Date): 'night' | 'morning' | 'afternoon' | 'evening' {
  const h = d.getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  if (h < 22) return 'evening'
  return 'night'
}

function topKey(rec: Record<string, number>): string | null {
  let best: string | null = null
  let n = 0
  for (const k of Object.keys(rec)) {
    if (rec[k] > n) { n = rec[k]; best = k }
  }
  return best
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

/**
 * Compresses a raw log list into a StoryPacket for the given horizon.
 * Logs outside [now − horizon, now] are ignored. Order of input is free.
 */
export function compressLogs(
  logs: StoryLogInput[],
  horizon: StoryHorizon,
  now: Date = new Date()
): StoryPacket {
  const since = new Date(now.getTime() - HORIZON_MS[horizon])
  const inWindow = logs
    .map(l => ({ ...l, at: toDate(l.createdAt) }))
    .filter(l => !isNaN(l.at.getTime()) && l.at >= since && l.at <= now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())

  const moods: Record<string, number> = {}
  const phase = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  const days = new Set<string>()
  const cities: string[] = []
  const moonPhases: string[] = []
  const temps: number[] = []
  const hums: number[] = []
  const valenced: { at: Date; mood: string; v: number; excerpt: string }[] = []
  const excerpts: string[] = []
  let entries = 0, checkins = 0, stories = 0, words = 0
  let lastJournalText = ''

  for (const l of inWindow) {
    days.add(dayKey(l.at))
    const ctx = l.context || {}
    if (ctx.city && !cities.includes(ctx.city)) cities.push(String(ctx.city))
    if (ctx.astroMoonPhase && !moonPhases.includes(ctx.astroMoonPhase)) {
      moonPhases.push(String(ctx.astroMoonPhase))
    }
    if (typeof ctx.temperature === 'number') {
      // Weather API stores Kelvin; tolerate already-Celsius values.
      temps.push(ctx.temperature > 150 ? ctx.temperature - 273.15 : ctx.temperature)
    }
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)

    if (JOURNAL_EVENTS.has(l.event) && (l.text || '').trim()) {
      const t = (l.text || '').trim()
      entries++
      words += t.split(/\s+/).filter(Boolean).length
      phase[phaseOf(l.at)]++
      lastJournalText = t
      excerpts.push(t.substring(0, 200))
    } else if (CHECKIN_EVENTS.has(l.event)) {
      checkins++
      const mood = String(l.metadata?.emotionalState || '').toLowerCase()
      if (mood) {
        moods[mood] = (moods[mood] || 0) + 1
        if (mood in MOOD_VALENCE) {
          valenced.push({
            at: l.at,
            mood,
            v: MOOD_VALENCE[mood],
            excerpt: String(l.metadata?.note || lastJournalText || '').substring(0, 160),
          })
        }
      }
    } else if (l.event === 'generated_story') {
      stories++
    }
  }

  let high: StoryPeak | null = null
  let low: StoryPeak | null = null
  for (const p of valenced) {
    // ≥ / ≤ so the most recent of equal peaks wins — fresher memory.
    if (!high || p.v >= high.valence) {
      high = { at: p.at.toISOString(), mood: p.mood, valence: p.v, excerpt: p.excerpt }
    }
    if (!low || p.v <= low.valence) {
      low = { at: p.at.toISOString(), mood: p.mood, valence: p.v, excerpt: p.excerpt }
    }
  }
  if (high && low && high.valence === low.valence) {
    // Flat line — no peak contrast to surface.
    if (high.valence >= 0) low = null
    else high = null
  }

  const avgValence = valenced.length
    ? round1(valenced.reduce((s, p) => s + p.v, 0) / valenced.length)
    : null

  let trend: StoryPacket['trend'] = 'unknown'
  if (valenced.length >= 4) {
    const half = Math.floor(valenced.length / 2)
    const a = valenced.slice(0, half).reduce((s, p) => s + p.v, 0) / half
    const b = valenced.slice(half).reduce((s, p) => s + p.v, 0) / (valenced.length - half)
    trend = b - a > 0.4 ? 'rising' : a - b > 0.4 ? 'falling' : 'steady'
  }

  return {
    horizon,
    since: since.toISOString(),
    until: now.toISOString(),
    entries,
    checkins,
    stories,
    activeDays: days.size,
    words,
    moods,
    dominantMood: topKey(moods),
    avgValence,
    trend,
    high,
    low,
    phase,
    dominantPhase: entries ? topKey(phase) : null,
    cities: cities.slice(0, 5),
    avgTempC: temps.length ? round1(temps.reduce((s, n) => s + n, 0) / temps.length) : null,
    avgHumidity: hums.length ? Math.round(hums.reduce((s, n) => s + n, 0) / hums.length) : null,
    moonPhases: moonPhases.slice(0, 4),
    excerpts: excerpts.slice(-5).reverse(),
  }
}

// ── Arcade rank ─────────────────────────────────────────────────────────────
// Self-care arcade: rank is earned by showing up, never by "winning".
// XP = 10 per journal entry + 5 per check-in + 2 per active day bonus + words/50.

export interface ArcadeRank {
  xp: number
  level: number
  title: string
  nextLevelXp: number
  progress: number // 0–1 toward next level
}

const ARCADE_TITLES = [
  'INITIATE', 'SIGNAL', 'OPERATOR', 'NAVIGATOR', 'CARTOGRAPHER',
  'SENTINEL', 'ARCHIVIST', 'ORACLE', 'ARCHITECT', 'SAGE',
]

export function arcadeXp(p: Pick<StoryPacket, 'entries' | 'checkins' | 'activeDays' | 'words'>): number {
  return p.entries * 10 + p.checkins * 5 + p.activeDays * 2 + Math.floor(p.words / 50)
}

/** Level n requires 50·(n−1)² XP. LVL 10 at 4,050 XP. Title band every 3 levels; SAGE from LVL 28 (36,450 XP). */
export function arcadeRank(xp: number): ArcadeRank {
  const safe = Math.max(0, Math.floor(xp))
  const level = Math.max(1, Math.floor(Math.sqrt(safe / 50)) + 1)
  const floorXp = 50 * (level - 1) ** 2
  const nextLevelXp = 50 * level ** 2
  const title = ARCADE_TITLES[Math.min(ARCADE_TITLES.length - 1, Math.floor((level - 1) / 3))]
  return {
    xp: safe,
    level,
    title,
    nextLevelXp,
    progress: Math.min(1, (safe - floorXp) / (nextLevelXp - floorXp)),
  }
}

// ── Rendering ───────────────────────────────────────────────────────────────

function fmtDate(iso: string): string {
  return iso.slice(5, 10).replace('-', '/')
}

/** Terminal-grid header shown above the generated story. */
export function renderPacketHeader(p: StoryPacket, rank?: ArcadeRank): string[] {
  const lines = [
    `HORIZON         ${p.horizon.toUpperCase()} · ${fmtDate(p.since)}–${fmtDate(p.until)}`,
    `SIGNAL          ${p.entries} ENTRIES · ${p.checkins} CHECK-INS · ${p.activeDays} DAYS`,
  ]
  if (p.dominantMood) {
    lines.push(`MOOD            ${p.dominantMood.toUpperCase()} · TREND ${p.trend.toUpperCase()}`)
  }
  if (p.high) lines.push(`HIGH            ${p.high.mood.toUpperCase()} · ${fmtDate(p.high.at)}`)
  if (p.low) lines.push(`LOW             ${p.low.mood.toUpperCase()} · ${fmtDate(p.low.at)}`)
  const env: string[] = []
  if (p.cities.length) env.push(p.cities[0].toUpperCase())
  if (p.avgTempC !== null) env.push(`${Math.round(p.avgTempC)}°C`)
  if (p.avgHumidity !== null) env.push(`${p.avgHumidity}%`)
  if (env.length) lines.push(`FIELD           ${env.join(' · ')}`)
  if (rank) {
    const pct = Math.round(rank.progress * 100)
    lines.push(`ARCADE          LVL ${rank.level} ${rank.title} · ${rank.xp} XP · ${pct}% → LVL ${rank.level + 1}`)
  }
  return lines
}

/** Compact data block for the AI vendor prompt. */
export function renderPacketForPrompt(p: StoryPacket): string {
  const moods = Object.entries(p.moods)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([m, n]) => `${m}×${n}`)
    .join(', ')
  return [
    `HORIZON: ${p.horizon} (${p.since.slice(0, 10)} → ${p.until.slice(0, 10)})`,
    `VOLUME: ${p.entries} journal entries, ${p.words} words, ${p.checkins} check-ins, ${p.activeDays} active days`,
    `MOODS: ${moods || 'NO DATA'}`,
    `AVERAGE VALENCE (−2…+2): ${p.avgValence ?? 'n/a'} · TREND: ${p.trend}`,
    `HIGH PEAK: ${p.high ? `${p.high.mood} on ${p.high.at.slice(0, 10)} — "${p.high.excerpt}"` : 'none'}`,
    `LOW PEAK: ${p.low ? `${p.low.mood} on ${p.low.at.slice(0, 10)} — "${p.low.excerpt}"` : 'none'}`,
    `WRITING RHYTHM: mostly ${p.dominantPhase || 'unknown'} (${JSON.stringify(p.phase)})`,
    `PLACES: ${p.cities.join(', ') || 'unknown'} · AVG ${p.avgTempC ?? '?'}°C · ${p.avgHumidity ?? '?'}% humidity`,
    `MOON: ${p.moonPhases.join(', ') || 'unknown'}`,
    `RECENT ENTRIES:`,
    ...(p.excerpts.length ? p.excerpts.map(e => `- ${e}`) : ['- (none)']),
  ].join('\n')
}

const HORIZON_WORD: Record<StoryHorizon, string> = {
  day: 'today', week: 'this week', month: 'this month', year: 'this year',
}

/**
 * Deterministic story used when the AI vendor is unreachable. Built only
 * from the packet so the operator still receives a compression, never a
 * generic placeholder.
 */
export function fallbackStory(p: StoryPacket): string {
  const when = HORIZON_WORD[p.horizon]
  if (!p.entries && !p.checkins) {
    return `The record is quiet ${when}. Nothing is missing — the system simply waits for the first line. Write one sentence, and the story begins there.`
  }
  const parts: string[] = []
  parts.push(
    `${when[0].toUpperCase()}${when.slice(1)} you left ${p.entries} ${p.entries === 1 ? 'entry' : 'entries'}` +
    (p.checkins ? ` and ${p.checkins} check-${p.checkins === 1 ? 'in' : 'ins'}` : '') +
    ` across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}` +
    (p.cities.length ? `, mostly from ${p.cities[0]}` : '') + '.'
  )
  if (p.dominantPhase) parts.push(`You write most in the ${p.dominantPhase}.`)
  if (p.dominantMood) {
    parts.push(`The steady tone was ${p.dominantMood}` +
      (p.trend === 'rising' ? ', and it has been lifting.' :
       p.trend === 'falling' ? ', and it has been getting heavier.' : '.'))
  }
  if (p.high) parts.push(`The high point came on ${fmtDate(p.high.at)}, when you felt ${p.high.mood}.`)
  if (p.low) parts.push(`The low point came on ${fmtDate(p.low.at)} — ${p.low.mood}. It passed, as it does.`)
  parts.push('The pattern is yours; the system only keeps it in order.')
  return parts.join(' ')
}
