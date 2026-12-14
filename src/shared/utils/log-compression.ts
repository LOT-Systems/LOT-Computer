/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® AI — Log Compression Engine (LCE)
 *
 * Pure, dependency-free functions that compress a user's Log stream
 * (journal notes + widget clicks + check-ins, each carrying its
 * environment context snapshot) into a compact digest:
 *
 *   LOT User data → [LCE digest] → Quantum Intent Engine → Together AI → stored story
 *
 * The digest is what the AI vendor sees — never the raw archive. This
 * keeps prompts small, deterministic and privacy-conscious, and lets
 * the same numbers drive non-AI surfaces (/peaks, /rank) offline.
 *
 * Design rules:
 *  - No I/O, no stores, no Date.now() inside helpers (callers pass `now`).
 *  - Works on any object with { event, text, metadata, context, createdAt }.
 *  - Shared by server (/api/story, /api/story/digest) and client.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

const DAY_MS = 24 * 60 * 60 * 1000

export const SCOPE_WINDOW_MS: Record<StoryScope, number> = {
  day: DAY_MS,
  week: 7 * DAY_MS,
  month: 30 * DAY_MS,
  year: 365 * DAY_MS,
}

/** Target story length per scope — longer horizons get more room. */
export const SCOPE_WORD_BUDGET: Record<StoryScope, number> = {
  day: 120,
  week: 180,
  month: 240,
  year: 320,
}

export interface CompressibleLog {
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
  createdAt: Date | string
}

/** Events that represent the user's own voice / deliberate clicks. */
export const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
export const CHECKIN_EVENTS = new Set([
  'emotional_checkin',
  'energy_checkin',
  'self_care_checkin',
  'memory_answer',
  'answer',
  'self_care_complete',
  'self_care_completed',
  'intention',
  'plan_set',
  'goal_set',
  'goal_complete',
])

/**
 * Mood valence on a -2..+2 scale. Used to surface high and low peaks
 * without ever sending raw entries to a model.
 */
export const MOOD_VALENCE: Record<string, number> = {
  energized: 2,
  excited: 2,
  fulfilled: 2,
  grateful: 2,
  hopeful: 1,
  peaceful: 1,
  content: 1,
  calm: 1,
  uncertain: -1,
  restless: -1,
  tired: -1,
  anxious: -2,
  overwhelmed: -2,
  exhausted: -2,
}

/**
 * Parse `/story`, `/story week`, `/story month` … Defaults to `week`.
 * Accepts shorthand: d / w / m / y, today, 7d, 30d, 365d.
 */
export function parseStoryScope(text: string | null | undefined): StoryScope {
  if (!text) return 'week'
  const m = text.toLowerCase().match(/\/story\s+([a-z0-9]+)/)
  if (!m) return 'week'
  const arg = m[1]
  if (arg === 'day' || arg === 'd' || arg === 'today' || arg === '1d') return 'day'
  if (arg === 'week' || arg === 'w' || arg === '7d') return 'week'
  if (arg === 'month' || arg === 'm' || arg === '30d') return 'month'
  if (arg === 'year' || arg === 'y' || arg === '365d') return 'year'
  return 'week'
}

/** Remove slash commands and command emojis so they never reach the model. */
export function stripCommands(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/(^|\s)\/[a-z][a-z0-9_-]*(\s+(day|week|month|year|d|w|m|y|today|1d|7d|30d|365d)\b)?/gi, ' ')
    .replace(/[📖🕯️🕯🎹🎧🌙🧊❗‼️‼]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function toMs(d: Date | string): number {
  return typeof d === 'string' ? new Date(d).getTime() : d.getTime()
}

function dayKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function filterByScope<T extends CompressibleLog>(
  logs: T[],
  scope: StoryScope,
  now: number
): T[] {
  const since = now - SCOPE_WINDOW_MS[scope]
  return logs.filter((l) => {
    const t = toMs(l.createdAt)
    return t >= since && t <= now
  })
}

export interface DailyPoint {
  day: string
  entries: number
  checkins: number
  words: number
  valence: number | null // mean mood valence for the day, null if no mood data
}

export interface Peak {
  day: string
  kind: 'high' | 'low'
  signal: 'volume' | 'mood'
  value: number
  z: number
  note: string
}

export interface PatternShift {
  signal: 'volume' | 'mood'
  direction: 'up' | 'down'
  before: number
  after: number
  note: string
}

export interface LogDigest {
  scope: StoryScope
  since: string
  until: string
  totalEvents: number
  journalEntries: number
  checkins: number
  words: number
  activeDays: number
  windowDays: number
  streakDays: number
  moods: Array<{ mood: string; count: number }>
  meanValence: number | null
  dominantTimeOfDay: string | null
  cities: string[]
  weather: string | null
  moonPhases: string[]
  excerpts: string[]
  series: DailyPoint[]
  peaks: Peak[]
  shifts: PatternShift[]
}

function timeOfDayLabel(hour: number): string {
  if (hour < 5) return 'night'
  if (hour < 9) return 'early morning'
  if (hour < 12) return 'morning'
  if (hour < 14) return 'midday'
  if (hour < 18) return 'afternoon'
  if (hour < 22) return 'evening'
  return 'late night'
}

function mean(xs: number[]): number {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0
}

function stdev(xs: number[]): number {
  if (xs.length < 2) return 0
  const m = mean(xs)
  return Math.sqrt(mean(xs.map((x) => (x - m) ** 2)))
}

function round(n: number, p = 2): number {
  const f = 10 ** p
  return Math.round(n * f) / f
}

/** Build a contiguous daily series (zero-filled) over the scope window. */
export function buildDailySeries(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: number
): DailyPoint[] {
  const windowDays = Math.max(1, Math.round(SCOPE_WINDOW_MS[scope] / DAY_MS))
  const map = new Map<string, { entries: number; checkins: number; words: number; vals: number[] }>()
  for (let i = windowDays - 1; i >= 0; i--) {
    map.set(dayKey(now - i * DAY_MS), { entries: 0, checkins: 0, words: 0, vals: [] })
  }
  for (const l of logs) {
    const k = dayKey(toMs(l.createdAt))
    const slot = map.get(k)
    if (!slot) continue
    if (JOURNAL_EVENTS.has(l.event)) {
      const clean = stripCommands(l.text)
      if (clean) {
        slot.entries++
        slot.words += clean.split(/\s+/).length
      }
    } else if (CHECKIN_EVENTS.has(l.event)) {
      slot.checkins++
    }
    const mood = String(l.metadata?.emotionalState || '').toLowerCase()
    if (mood && mood in MOOD_VALENCE) slot.vals.push(MOOD_VALENCE[mood])
  }
  return Array.from(map.entries()).map(([day, s]) => ({
    day,
    entries: s.entries,
    checkins: s.checkins,
    words: s.words,
    valence: s.vals.length ? round(mean(s.vals)) : null,
  }))
}

/**
 * Spike detection: a day is a peak when its value sits ≥ `threshold`
 * standard deviations from the window mean. Requires ≥ 4 data points
 * with variance, otherwise the series is too thin to call a spike.
 */
export function detectPeaks(series: DailyPoint[], threshold = 1.5): Peak[] {
  const peaks: Peak[] = []

  const vol = series.map((p) => p.entries + p.checkins)
  const vMean = mean(vol)
  const vSd = stdev(vol)
  if (series.length >= 4 && vSd > 0) {
    series.forEach((p, i) => {
      const z = (vol[i] - vMean) / vSd
      if (z >= threshold) {
        peaks.push({ day: p.day, kind: 'high', signal: 'volume', value: vol[i], z: round(z), note: `${vol[i]} records — activity spike` })
      }
    })
  }

  const moodPts = series.filter((p) => p.valence !== null) as Array<DailyPoint & { valence: number }>
  const mVals = moodPts.map((p) => p.valence)
  const mMean = mean(mVals)
  const mSd = stdev(mVals)
  if (moodPts.length >= 4 && mSd > 0) {
    moodPts.forEach((p) => {
      const z = (p.valence - mMean) / mSd
      if (z >= threshold) {
        peaks.push({ day: p.day, kind: 'high', signal: 'mood', value: p.valence, z: round(z), note: 'mood high peak' })
      } else if (z <= -threshold) {
        peaks.push({ day: p.day, kind: 'low', signal: 'mood', value: p.valence, z: round(z), note: 'mood low peak' })
      }
    })
  } else if (moodPts.length > 0) {
    // Thin data: still surface the absolute extremes so the story has anchors.
    const hi = moodPts.reduce((a, b) => (b.valence > a.valence ? b : a))
    const lo = moodPts.reduce((a, b) => (b.valence < a.valence ? b : a))
    if (hi.valence >= 1.5) peaks.push({ day: hi.day, kind: 'high', signal: 'mood', value: hi.valence, z: 0, note: 'strongest positive day' })
    if (lo.valence <= -1.5) peaks.push({ day: lo.day, kind: 'low', signal: 'mood', value: lo.valence, z: 0, note: 'heaviest day' })
  }

  return peaks.sort((a, b) => Math.abs(b.z) - Math.abs(a.z) || a.day.localeCompare(b.day)).slice(0, 6)
}

/**
 * Pattern change: compare the most recent third of the window against
 * the earlier two thirds. A shift is reported when the change is ≥ 50%
 * (volume) or ≥ 0.75 valence points (mood).
 */
export function detectShifts(series: DailyPoint[]): PatternShift[] {
  if (series.length < 6) return []
  const cut = Math.floor((series.length * 2) / 3)
  const early = series.slice(0, cut)
  const late = series.slice(cut)
  const shifts: PatternShift[] = []

  const vBefore = mean(early.map((p) => p.entries + p.checkins))
  const vAfter = mean(late.map((p) => p.entries + p.checkins))
  if (vBefore > 0 || vAfter > 0) {
    const base = Math.max(vBefore, 0.25)
    const ratio = (vAfter - vBefore) / base
    if (Math.abs(ratio) >= 0.5 && Math.abs(vAfter - vBefore) >= 0.5) {
      shifts.push({
        signal: 'volume',
        direction: ratio > 0 ? 'up' : 'down',
        before: round(vBefore),
        after: round(vAfter),
        note: ratio > 0 ? 'logging more than before' : 'logging less than before',
      })
    }
  }

  const mb = early.map((p) => p.valence).filter((v): v is number => v !== null)
  const ma = late.map((p) => p.valence).filter((v): v is number => v !== null)
  if (mb.length >= 2 && ma.length >= 2) {
    const before = mean(mb)
    const after = mean(ma)
    if (Math.abs(after - before) >= 0.75) {
      shifts.push({
        signal: 'mood',
        direction: after > before ? 'up' : 'down',
        before: round(before),
        after: round(after),
        note: after > before ? 'mood lifting' : 'mood dropping',
      })
    }
  }
  return shifts
}

/** Consecutive days (ending today or yesterday) with ≥ 1 journal entry. */
export function computeStreak(logs: CompressibleLog[], now: number): number {
  const days = new Set<string>()
  for (const l of logs) {
    if (JOURNAL_EVENTS.has(l.event) && stripCommands(l.text)) days.add(dayKey(toMs(l.createdAt)))
  }
  let cursor = now
  if (!days.has(dayKey(cursor))) cursor -= DAY_MS // grace: today not written yet
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor -= DAY_MS
  }
  return streak
}

/**
 * Compress a log stream into a digest for one scope.
 * `logs` may include data outside the window — it is filtered here
 * (except streak, which looks back over everything provided).
 */
export function compressLogs(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: number
): LogDigest {
  const inWindow = filterByScope(logs, scope, now)
  const series = buildDailySeries(inWindow, scope, now)

  const journal = inWindow.filter((l) => JOURNAL_EVENTS.has(l.event) && stripCommands(l.text))
  const checkins = inWindow.filter((l) => CHECKIN_EVENTS.has(l.event))

  const moodCounts = new Map<string, number>()
  const vals: number[] = []
  for (const l of inWindow) {
    const mood = String(l.metadata?.emotionalState || '').toLowerCase()
    if (!mood) continue
    moodCounts.set(mood, (moodCounts.get(mood) || 0) + 1)
    if (mood in MOOD_VALENCE) vals.push(MOOD_VALENCE[mood])
  }

  const hourBuckets = new Map<string, number>()
  for (const l of journal) {
    const label = timeOfDayLabel(new Date(toMs(l.createdAt)).getHours())
    hourBuckets.set(label, (hourBuckets.get(label) || 0) + 1)
  }
  const dominantTimeOfDay = Array.from(hourBuckets.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || null

  const cityCounts = new Map<string, number>()
  const weatherCounts = new Map<string, number>()
  const moon = new Set<string>()
  for (const l of inWindow) {
    const c = l.context || {}
    if (c.city) cityCounts.set(String(c.city), (cityCounts.get(String(c.city)) || 0) + 1)
    if (c.weatherDescription) {
      const w = String(c.weatherDescription).toLowerCase()
      weatherCounts.set(w, (weatherCounts.get(w) || 0) + 1)
    }
    if (c.astroMoonPhase && moon.size < 4) moon.add(String(c.astroMoonPhase))
  }

  // Excerpts: newest first, evenly sampled across the window so a
  // month/year story is not just "the last five days".
  const ordered = [...journal].sort((a, b) => toMs(b.createdAt) - toMs(a.createdAt))
  const excerptCount = scope === 'day' ? 5 : scope === 'week' ? 7 : 10
  const step = Math.max(1, Math.floor(ordered.length / excerptCount))
  const excerpts: string[] = []
  for (let i = 0; i < ordered.length && excerpts.length < excerptCount; i += step) {
    const l = ordered[i]
    const d = new Date(toMs(l.createdAt)).toISOString().slice(0, 10)
    excerpts.push(`[${d}] ${stripCommands(l.text).slice(0, 180)}`)
  }

  const words = journal.reduce((n, l) => n + stripCommands(l.text).split(/\s+/).length, 0)

  return {
    scope,
    since: new Date(now - SCOPE_WINDOW_MS[scope]).toISOString(),
    until: new Date(now).toISOString(),
    totalEvents: inWindow.length,
    journalEntries: journal.length,
    checkins: checkins.length,
    words,
    activeDays: series.filter((p) => p.entries + p.checkins > 0).length,
    windowDays: series.length,
    streakDays: computeStreak(logs, now),
    moods: Array.from(moodCounts.entries())
      .map(([mood, count]) => ({ mood, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5),
    meanValence: vals.length ? round(mean(vals)) : null,
    dominantTimeOfDay,
    cities: Array.from(cityCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([c]) => c),
    weather: Array.from(weatherCounts.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] || null,
    moonPhases: Array.from(moon),
    excerpts,
    series,
    peaks: detectPeaks(series),
    shifts: detectShifts(series),
  }
}

/** Render a digest as a compact text block for an LLM prompt. */
export function digestToPrompt(d: LogDigest): string {
  const lines: string[] = []
  lines.push(`SCOPE: ${d.scope.toUpperCase()} (${d.since.slice(0, 10)} → ${d.until.slice(0, 10)})`)
  lines.push(`ACTIVITY: ${d.journalEntries} journal entries, ${d.checkins} check-ins, ${d.words} words, active ${d.activeDays}/${d.windowDays} days, streak ${d.streakDays}d`)
  if (d.moods.length) lines.push(`MOODS: ${d.moods.map((m) => `${m.mood}×${m.count}`).join(', ')}${d.meanValence !== null ? ` (mean valence ${d.meanValence})` : ''}`)
  if (d.dominantTimeOfDay) lines.push(`WRITES MOSTLY: ${d.dominantTimeOfDay}`)
  const env = [d.cities.length ? `places ${d.cities.join(', ')}` : '', d.weather ? `weather mostly ${d.weather}` : '', d.moonPhases.length ? `moon ${d.moonPhases.join(' → ')}` : '']
    .filter(Boolean)
    .join('; ')
  if (env) lines.push(`ENVIRONMENT: ${env}`)
  if (d.peaks.length) lines.push(`PEAKS:\n${d.peaks.map((p) => `- ${p.day} ${p.kind.toUpperCase()} ${p.signal}: ${p.note}`).join('\n')}`)
  if (d.shifts.length) lines.push(`PATTERN SHIFTS:\n${d.shifts.map((s) => `- ${s.signal} ${s.direction}: ${s.before} → ${s.after} (${s.note})`).join('\n')}`)
  lines.push(`ENTRIES:\n${d.excerpts.length ? d.excerpts.map((e) => `- ${e}`).join('\n') : '- (none)'}`)
  return lines.join('\n')
}

// ============================================================================
// ARCADE — gamified evolution of the operator (self-care, never punitive)
// ============================================================================

export interface ArcadeRank {
  level: number
  title: string
  xp: number
  xpIntoLevel: number
  xpForNext: number
  progress: number // 0..1
  streakDays: number
  nextTitle: string | null
}

/**
 * Self-care rank ladder. Titles describe practice depth, not status —
 * the arcade rewards showing up for yourself, not volume for its own sake.
 */
export const ARCADE_TITLES = [
  'Observer',
  'Recorder',
  'Field Writer',
  'Pattern Keeper',
  'Signal Reader',
  'Context Weaver',
  'Rhythm Holder',
  'Narrative Pilot',
  'Inner Cartographer',
  'Archivist of Self',
  'LOT Operator',
]

/** XP needed to reach `level` (level 1 = 0 XP). Quadratic curve. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0
  return 50 * (level - 1) * level
}

/**
 * XP rules (capped per day so spamming never beats consistency):
 *  - journal entry: 10 XP (max 5 entries/day count)
 *  - check-in / widget answer: 5 XP (max 6/day count)
 *  - generated story: 15 XP (max 1/day)
 *  - streak bonus: +5 XP per streak day, capped at 30 days
 */
export function computeArcadeRank(logs: CompressibleLog[], now: number): ArcadeRank {
  const perDay = new Map<string, { j: number; c: number; s: number }>()
  for (const l of logs) {
    const k = dayKey(toMs(l.createdAt))
    const slot = perDay.get(k) || { j: 0, c: 0, s: 0 }
    if (JOURNAL_EVENTS.has(l.event) && stripCommands(l.text)) slot.j++
    else if (CHECKIN_EVENTS.has(l.event)) slot.c++
    else if (l.event === 'generated_story') slot.s++
    perDay.set(k, slot)
  }
  let xp = 0
  perDay.forEach((s) => {
    xp += Math.min(s.j, 5) * 10 + Math.min(s.c, 6) * 5 + Math.min(s.s, 1) * 15
  })
  const streakDays = computeStreak(logs, now)
  xp += Math.min(streakDays, 30) * 5

  let level = 1
  while (xpForLevel(level + 1) <= xp && level < 99) level++
  const base = xpForLevel(level)
  const next = xpForLevel(level + 1)
  const idx = Math.min(level - 1, ARCADE_TITLES.length - 1)
  const nextIdx = Math.min(level, ARCADE_TITLES.length - 1)
  return {
    level,
    title: ARCADE_TITLES[idx],
    xp,
    xpIntoLevel: xp - base,
    xpForNext: next - base,
    progress: next > base ? round((xp - base) / (next - base)) : 1,
    streakDays,
    nextTitle: nextIdx !== idx ? ARCADE_TITLES[nextIdx] : null,
  }
}

/** ASCII progress bar for terminal-style surfaces. */
export function arcadeBar(progress: number, width = 20): string {
  const filled = Math.max(0, Math.min(width, Math.round(progress * width)))
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}
