/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * STORY COMPRESSION — deterministic pre-pass for /story
 *
 * Pipeline position:
 *   LOT user data → [THIS MODULE] → Together AI (narrative) → Log(event: generated_story)
 *
 * Takes every log in a scope window (day/week/month/year) and compresses it
 * into a fixed-size digest the AI vendor can narrate. The digest is also a
 * standalone artifact: if the vendor is down, `renderDigestFallback()` turns
 * it into a readable story, so /story never returns an empty promise.
 *
 * Design rules:
 *  - Pure. Input is plain objects; output is plain objects. No I/O.
 *  - Bounded. Output size is constant regardless of window size
 *    (max SAMPLE_SIZE entries, max 3 peaks each side).
 *  - Context-first. Every sampled entry carries its environment snapshot
 *    (weather, city, moon, zodiac) — the record of the moment.
 *  - Private. Entry text is truncated; nothing here leaves the server
 *    except through the vendor call the operator explicitly invoked.
 */

import type { StoryScope } from './logCommands.js'

export interface CompressibleLog {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    temperature?: number | null
    humidity?: number | null
    weatherDescription?: string | null
    city?: string | null
    astroMoonPhase?: string | null
    astroWesternZodiac?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export interface StoryPeak {
  at: string // ISO
  kind: 'high' | 'low'
  label: string // e.g. "GRATEFUL ×4" or "journal: 412 chars"
  score: number
}

export interface StoryArcade {
  xp: number
  level: number
  rank: string
  nextLevelXp: number
  streakDays: number
}

export interface StoryDigest {
  scope: StoryScope
  windowStart: string
  windowEnd: string
  totals: {
    journal: number
    moods: number
    selfCare: number
    answers: number
    intentions: number
    allEvents: number
    activeDays: number
    words: number
  }
  moodCounts: Record<string, number>
  dominantMood: string | null
  valence: number | null // -1..1 average mood valence; null if no moods
  valenceTrend: 'rising' | 'falling' | 'steady' | null
  peaks: StoryPeak[]
  places: string[]
  moonPhases: string[]
  weather: string[]
  samples: Array<{ at: string; text: string; ctx: string }>
  answers: string[]
  arcade: StoryArcade
}

/** Max journal entries passed to the vendor regardless of window. */
export const SAMPLE_SIZE = 12
const SAMPLE_CHARS = 220

export const JOURNAL_EVENTS = ['note', 'journal']
const SELF_CARE_EVENTS = ['self_care', 'self_care_checkin', 'energy_checkin']
const ANSWER_EVENTS = ['answer', 'memory_answer']
const INTENTION_EVENTS = ['intention', 'intention_set', 'intention_created']

/**
 * Mood valence map. Matches `EmotionalState` in #shared/types.
 * +1 = expansive, -1 = contractive. Unknown moods score 0.
 */
export const MOOD_VALENCE: Record<string, number> = {
  energized: 0.8, excited: 0.8, fulfilled: 0.9, grateful: 0.9,
  hopeful: 0.6, peaceful: 0.7, calm: 0.6, content: 0.6,
  uncertain: -0.3, restless: -0.4, tired: -0.4,
  anxious: -0.7, overwhelmed: -0.8, exhausted: -0.8,
}

// ── ARCADE ────────────────────────────────────────────────────────────────
// Self-care arcade: XP is earned by *showing up*, never by "good" moods.
// A hard week logged honestly earns the same XP as an easy one.

export const ARCADE_RANKS = [
  'INITIATE', 'SIGNAL', 'OPERATOR', 'NAVIGATOR', 'ARCHIVIST',
  'CARTOGRAPHER', 'SENTINEL', 'ORACLE', 'ARCHITECT', 'LUMINARY',
]

const XP = { journal: 10, mood: 4, selfCare: 6, answer: 5, intention: 5, activeDay: 8, streakDay: 3 }

/** Level n requires 50·n·(n+1)/2 cumulative XP (50, 150, 300, 500, ...). */
export function levelForXp(xp: number): { level: number; nextLevelXp: number } {
  let level = 0
  while (50 * ((level + 1) * (level + 2)) / 2 <= xp) level++
  return { level: level + 1, nextLevelXp: 50 * ((level + 1) * (level + 2)) / 2 }
}

export function rankForLevel(level: number): string {
  return ARCADE_RANKS[Math.min(ARCADE_RANKS.length - 1, Math.max(0, Math.floor((level - 1) / 2)))]
}

// ── HELPERS ───────────────────────────────────────────────────────────────

function iso(d: Date | string): string {
  return (d instanceof Date ? d : new Date(d)).toISOString()
}

function dayKey(d: Date | string): string {
  return iso(d).slice(0, 10)
}

function topN(counts: Record<string, number>, n: number): string[] {
  return Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, n).map(([k]) => k)
}

/** Most frequent key; ties resolve to the most recently seen. */
function dominant(counts: Record<string, number>, chronological: string[]): string | null {
  const max = Math.max(0, ...Object.values(counts))
  if (max === 0) return null
  for (let i = chronological.length - 1; i >= 0; i--) if (counts[chronological[i]] === max) return chronological[i]
  return null
}

function bump(counts: Record<string, number>, key: string | null | undefined) {
  if (!key) return
  counts[key] = (counts[key] || 0) + 1
}

/** Formats a context snapshot as a compact single line. */
export function contextLine(ctx: CompressibleLog['context']): string {
  if (!ctx) return ''
  const parts: string[] = []
  if (typeof ctx.temperature === 'number') {
    // LogContext stores Kelvin (see toCelsius in #shared/utils)
    const c = ctx.temperature > 150 ? ctx.temperature - 273.15 : ctx.temperature
    parts.push(`${Math.round(c)}°C`)
  }
  if (typeof ctx.humidity === 'number') parts.push(`${Math.round(ctx.humidity)}%`)
  if (ctx.weatherDescription) parts.push(String(ctx.weatherDescription))
  if (ctx.city) parts.push(String(ctx.city))
  if (ctx.astroMoonPhase) parts.push(`moon ${ctx.astroMoonPhase}`)
  if (ctx.astroWesternZodiac) parts.push(String(ctx.astroWesternZodiac))
  return parts.join(' · ')
}

/** Evenly spaced sample of `n` items, always including first and last. */
export function evenSample<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items.slice()
  if (n <= 1) return [items[items.length - 1]]
  const out: T[] = []
  for (let i = 0; i < n; i++) out.push(items[Math.round((i * (items.length - 1)) / (n - 1))])
  return out
}

/** Longest run of consecutive active days ending on the last active day. */
export function trailingStreak(activeDays: string[]): number {
  if (activeDays.length === 0) return 0
  const sorted = [...new Set(activeDays)].sort()
  let streak = 1
  for (let i = sorted.length - 1; i > 0; i--) {
    const gap = (Date.parse(sorted[i]) - Date.parse(sorted[i - 1])) / 86400000
    if (gap === 1) streak++
    else break
  }
  return streak
}

// ── MAIN ──────────────────────────────────────────────────────────────────

/**
 * Compresses `logs` (any order) inside [windowStart, windowEnd] into a digest.
 * Logs outside the window are ignored, so callers may over-fetch safely.
 */
export function compressStory(
  logs: CompressibleLog[],
  scope: StoryScope,
  windowStart: Date,
  windowEnd: Date
): StoryDigest {
  const t0 = windowStart.getTime()
  const t1 = windowEnd.getTime()
  const inWindow = logs
    .filter(l => {
      const t = new Date(l.createdAt).getTime()
      return t >= t0 && t <= t1
    })
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  const journal = inWindow.filter(l => JOURNAL_EVENTS.includes(l.event) && (l.text || '').trim())
  const moods = inWindow.filter(l => l.event === 'emotional_checkin' && l.metadata?.emotionalState)
  const selfCare = inWindow.filter(l => SELF_CARE_EVENTS.includes(l.event))
  const answers = inWindow.filter(l => ANSWER_EVENTS.includes(l.event))
  const intentions = inWindow.filter(l => INTENTION_EVENTS.includes(l.event))

  const engaged = [...journal, ...moods, ...selfCare, ...answers, ...intentions]
  const activeDays = [...new Set(engaged.map(l => dayKey(l.createdAt)))]

  // Moods & valence
  const moodCounts: Record<string, number> = {}
  const valences: number[] = []
  for (const m of moods) {
    const s = String(m.metadata!.emotionalState).toLowerCase()
    bump(moodCounts, s)
    valences.push(MOOD_VALENCE[s] ?? 0)
  }
  const valence = valences.length ? valences.reduce((a, b) => a + b, 0) / valences.length : null
  let valenceTrend: StoryDigest['valenceTrend'] = null
  if (valences.length >= 4) {
    const half = Math.floor(valences.length / 2)
    const first = valences.slice(0, half).reduce((a, b) => a + b, 0) / half
    const second = valences.slice(half).reduce((a, b) => a + b, 0) / (valences.length - half)
    const delta = second - first
    valenceTrend = delta > 0.15 ? 'rising' : delta < -0.15 ? 'falling' : 'steady'
  }

  // Peaks — highs and lows. Mood peaks score valence × intensity;
  // journal peaks score length (long entries are where the weight is).
  const peaks: StoryPeak[] = []
  for (const m of moods) {
    const s = String(m.metadata!.emotionalState).toLowerCase()
    const v = MOOD_VALENCE[s] ?? 0
    const intensity = typeof m.metadata!.intensity === 'number' ? m.metadata!.intensity : 5
    const score = v * (intensity / 10)
    if (Math.abs(score) >= 0.3) {
      peaks.push({ at: iso(m.createdAt), kind: score > 0 ? 'high' : 'low', label: s.toUpperCase(), score })
    }
  }
  const lens = journal.map(j => (j.text || '').length)
  const meanLen = lens.length ? lens.reduce((a, b) => a + b, 0) / lens.length : 0
  for (const j of journal) {
    const len = (j.text || '').length
    if (journal.length >= 3 && len > meanLen * 2 && len > 280) {
      peaks.push({ at: iso(j.createdAt), kind: 'high', label: `LONG ENTRY ${len} CHARS`, score: Math.min(1, len / 2000) })
    }
  }
  const highs = peaks.filter(p => p.kind === 'high').sort((a, b) => b.score - a.score).slice(0, 3)
  const lows = peaks.filter(p => p.kind === 'low').sort((a, b) => a.score - b.score).slice(0, 3)

  // Environment
  const placeCounts: Record<string, number> = {}
  const moonCounts: Record<string, number> = {}
  const weatherCounts: Record<string, number> = {}
  for (const l of engaged) {
    bump(placeCounts, l.context?.city || null)
    bump(moonCounts, l.context?.astroMoonPhase || null)
    bump(weatherCounts, l.context?.weatherDescription ? String(l.context.weatherDescription).toLowerCase() : null)
  }

  // Samples — evenly spaced across the window (first and last always kept)
  const samples = evenSample(journal, SAMPLE_SIZE).map(j => ({
    at: iso(j.createdAt),
    text: (j.text || '').replace(/\s+/g, ' ').trim().slice(0, SAMPLE_CHARS),
    ctx: contextLine(j.context),
  }))

  const answerLines = answers
    .slice(-8)
    .map(a => {
      const q = String(a.metadata?.question || '')
      const ans = String(a.metadata?.answer || a.metadata?.option || '')
      return q && ans ? `${q.slice(0, 100)} → ${ans.slice(0, 80)}` : ''
    })
    .filter(Boolean)

  const words = journal.reduce((n, j) => n + (j.text || '').split(/\s+/).filter(Boolean).length, 0)

  // Arcade
  const streakDays = trailingStreak(activeDays)
  const xp =
    journal.length * XP.journal +
    moods.length * XP.mood +
    selfCare.length * XP.selfCare +
    answers.length * XP.answer +
    intentions.length * XP.intention +
    activeDays.length * XP.activeDay +
    streakDays * XP.streakDay
  const { level, nextLevelXp } = levelForXp(xp)

  return {
    scope,
    windowStart: windowStart.toISOString(),
    windowEnd: windowEnd.toISOString(),
    totals: {
      journal: journal.length,
      moods: moods.length,
      selfCare: selfCare.length,
      answers: answers.length,
      intentions: intentions.length,
      allEvents: inWindow.length,
      activeDays: activeDays.length,
      words,
    },
    moodCounts,
    dominantMood: dominant(moodCounts, moods.map(m => String(m.metadata!.emotionalState).toLowerCase())),
    valence: valence === null ? null : Math.round(valence * 100) / 100,
    valenceTrend,
    peaks: [...highs, ...lows],
    places: topN(placeCounts, 3),
    moonPhases: topN(moonCounts, 3),
    weather: topN(weatherCounts, 3),
    samples,
    answers: answerLines,
    arcade: { xp, level, rank: rankForLevel(level), nextLevelXp, streakDays },
  }
}

/** Serialises the digest into the data block sent to the AI vendor. */
export function digestToPrompt(d: StoryDigest): string {
  const t = d.totals
  const lines: string[] = [
    `SCOPE: ${d.scope.toUpperCase()} (${d.windowStart.slice(0, 10)} → ${d.windowEnd.slice(0, 10)})`,
    `ACTIVITY: ${t.journal} journal entries (${t.words} words), ${t.moods} mood check-ins, ${t.selfCare} self-care, ${t.answers} memory answers, ${t.intentions} intentions; active on ${t.activeDays} day(s)`,
    `MOODS: ${Object.keys(d.moodCounts).length ? topN(d.moodCounts, 5).map(k => `${k}×${d.moodCounts[k]}`).join(', ') : 'NO DATA'}`,
    `VALENCE: ${d.valence === null ? 'NO DATA' : d.valence}${d.valenceTrend ? ` (${d.valenceTrend})` : ''}`,
    `HIGH PEAKS: ${d.peaks.filter(p => p.kind === 'high').map(p => `${p.at.slice(0, 10)} ${p.label}`).join('; ') || 'none'}`,
    `LOW PEAKS: ${d.peaks.filter(p => p.kind === 'low').map(p => `${p.at.slice(0, 10)} ${p.label}`).join('; ') || 'none'}`,
    `PLACES: ${d.places.join(', ') || 'unknown'}`,
    `SKY: ${[...d.weather, ...d.moonPhases.map(m => `moon ${m}`)].join(', ') || 'unknown'}`,
    `STREAK: ${d.arcade.streakDays} day(s)`,
    '',
    'JOURNAL SAMPLES (chronological, with context of the moment):',
    ...(d.samples.length
      ? d.samples.map(s => `- [${s.at.slice(0, 16).replace('T', ' ')}${s.ctx ? ' · ' + s.ctx : ''}] ${s.text}`)
      : ['- (none)']),
  ]
  if (d.answers.length) {
    lines.push('', 'MEMORY ANSWERS:', ...d.answers.map(a => `- ${a}`))
  }
  return lines.join('\n')
}

/** Header block shown above the story in the Log (terminal-grid style). */
export function renderDigestHeader(d: StoryDigest): string {
  const a = d.arcade
  return [
    `SCOPE ${d.scope.toUpperCase()} · ${d.totals.activeDays}D ACTIVE · ${d.totals.journal} ENTRIES`,
    `LVL ${a.level} ${a.rank} · ${a.xp}/${a.nextLevelXp} XP · STREAK ${a.streakDays}D`,
  ].join('\n')
}

/**
 * Deterministic story used when the AI vendor is unavailable. Built only
 * from the digest — never invents facts.
 */
export function renderDigestFallback(d: StoryDigest): string {
  const t = d.totals
  if (t.journal + t.moods + t.selfCare + t.answers + t.intentions === 0) {
    return `This ${d.scope} is still unwritten. Leave one line in the Log — the machine will remember the weather it was written in.`
  }
  const parts: string[] = []
  parts.push(
    `Across this ${d.scope} you showed up on ${t.activeDays} day${t.activeDays === 1 ? '' : 's'}` +
      (t.journal ? `, leaving ${t.journal} entr${t.journal === 1 ? 'y' : 'ies'} (${t.words} words)` : '') +
      (d.places.length ? ` from ${d.places.join(', ')}` : '') + '.'
  )
  if (d.dominantMood) {
    const trend = d.valenceTrend === 'rising' ? ', and the line was lifting' : d.valenceTrend === 'falling' ? ', and the line was dipping' : ''
    parts.push(`The mood you named most was ${d.dominantMood}${trend}.`)
  }
  const hi = d.peaks.find(p => p.kind === 'high')
  const lo = d.peaks.find(p => p.kind === 'low')
  if (hi) parts.push(`A high point arrived on ${hi.at.slice(0, 10)} (${hi.label.toLowerCase()}).`)
  if (lo) parts.push(`A low point came on ${lo.at.slice(0, 10)} (${lo.label.toLowerCase()}) — it was recorded, which is what matters.`)
  if (d.moonPhases.length) parts.push(`The sky mostly held a ${d.moonPhases[0]} moon.`)
  parts.push('The record is intact. The next entry continues it.')
  return parts.join(' ')
}
