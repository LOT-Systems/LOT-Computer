/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Story Compression Engine (SCE)
 *
 * Pure, deterministic compression of a user's Log stream (Journal notes,
 * Memory answers, emotional check-ins — each carrying its context
 * snapshot: time, weather, humidity, city, moon, zodiac) into a compact
 * digest for one window: DAY · WEEK · MONTH · YEAR.
 *
 * The digest is the stage between raw user data and the AI vendor:
 *
 *   LOT User data → SCE digest → Quantum Intent Engine context
 *                 → AI vendor (Together AI) → generated_story Log
 *
 * Because the digest is computed without AI, it doubles as:
 *   - the offline fallback for /story when the vendor is down;
 *   - the source of follow-up prompts when a spike or pattern change
 *     is detected (the "machine asks first" loop);
 *   - the Arcade evolution ledger (XP, level, streak) for /arcade.
 *
 * Rules:
 *   - No I/O, no stores, no Date.now() unless `now` is omitted.
 *   - Time zone handling is injected (`dayKey`, `hourOf`) so the server
 *     can pass the user's local wall clock.
 *   - Never punitive. Streak breaks do not remove XP.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

export const STORY_SCOPE_DAYS: Record<StoryScope, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

export function isStoryScope(v: unknown): v is StoryScope {
  return typeof v === 'string' && (STORY_SCOPES as string[]).includes(v)
}

export interface CompressionLog {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    temperature?: number | null // Kelvin, as stored by getLogContext
    humidity?: number | null
    city?: string | null
    country?: string | null
    weatherDescription?: string | null
    astroMoonPhase?: string | null
    astroWesternZodiac?: string | null
  } | null
  metadata?: Record<string, unknown> | null
}

export interface CompressionOptions {
  now?: Date
  /** Local calendar key, e.g. '2026-12-07'. Defaults to UTC. */
  dayKey?: (d: Date) => string
  /** Local hour 0–23. Defaults to UTC. */
  hourOf?: (d: Date) => number
}

export type Daypart = 'night' | 'morning' | 'afternoon' | 'evening'

export interface StoryPeak {
  day: string
  kind: 'high' | 'low'
  reason: string
  excerpt: string | null
}

export interface StorySpike {
  day: string
  words: number
  ratio: number // words / mean daily words
}

export interface ArcadeState {
  xp: number
  level: number
  title: string
  nextTitle: string | null
  xpIntoLevel: number
  xpForNext: number | null
  progressPct: number
  streakDays: number
  longestStreak: number
}

export interface StoryDigest {
  scope: StoryScope
  windowDays: number
  windowStart: string
  windowEnd: string
  totals: {
    entries: number
    notes: number
    answers: number
    checkins: number
    words: number
  }
  activeDays: number
  coveragePct: number
  dominantDaypart: Daypart | null
  cities: string[]
  tempRangeC: { min: number; max: number } | null
  avgHumidity: number | null
  moods: { top: Array<[string, number]>; trend: 'rising' | 'falling' | 'steady' | null }
  peaks: StoryPeak[]
  spikes: StorySpike[]
  longestSilenceHours: number | null
  followUps: string[]
  arcade: ArcadeState
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const NOTE_EVENTS = new Set(['note'])
const ANSWER_EVENTS = new Set(['answer'])
const CHECKIN_EVENTS = new Set(['emotional_checkin', 'self_care', 'energy_checkin', 'self_care_checkin'])

/** Valence −2..+2 per emotional state (shared/types EmotionalState). */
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
 * Arcade tiers. Self-care framing: the operator grows by *recording*,
 * not by performing. Thresholds are cumulative XP.
 */
export const ARCADE_TIERS: Array<{ xp: number; title: string }> = [
  { xp: 0, title: 'OBSERVER' },
  { xp: 100, title: 'RECORDER' },
  { xp: 300, title: 'CHRONICLER' },
  { xp: 700, title: 'NAVIGATOR' },
  { xp: 1500, title: 'CARTOGRAPHER' },
  { xp: 3000, title: 'ARCHIVIST' },
  { xp: 6000, title: 'ORACLE' },
]

const XP = {
  note: 10,
  noteWordsPer: 10, // +1 XP per 10 words…
  noteWordsCap: 20, // …capped at +20 per entry
  answer: 5,
  checkin: 5,
  activeDay: 5,
  streakDayBonus: 2, // per day of streak beyond the first, capped
  streakCap: 30,
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const utcDayKey = (d: Date) => d.toISOString().slice(0, 10)
const utcHour = (d: Date) => d.getUTCHours()

export function wordCount(text: string | null | undefined): number {
  if (!text) return 0
  const t = text.trim()
  return t ? t.split(/\s+/).length : 0
}

function daypartOf(hour: number): Daypart {
  if (hour < 5) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  if (hour < 22) return 'evening'
  return 'night'
}

function excerpt(text: string | null | undefined, max = 90): string | null {
  if (!text) return null
  const clean = text.replace(/\s+/g, ' ').trim()
  if (!clean) return null
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}

function moodOf(log: CompressionLog): string | null {
  const m = log.metadata?.emotionalState
  return typeof m === 'string' && m ? m.toLowerCase() : null
}

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function prevDayKey(key: string): string {
  const d = new Date(key + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() - 1)
  return utcDayKey(d)
}

// ---------------------------------------------------------------------------
// Arcade
// ---------------------------------------------------------------------------

/** Longest run and the run ending today/yesterday over a set of day keys. */
export function computeStreaks(days: Set<string>, todayKey: string): { current: number; longest: number } {
  const sorted = Array.from(days).sort()
  let longest = 0
  let run = 0
  let prev: string | null = null
  for (const k of sorted) {
    run = prev && prevDayKey(k) === prev ? run + 1 : 1
    if (run > longest) longest = run
    prev = k
  }
  let current = 0
  let cursor = days.has(todayKey) ? todayKey : prevDayKey(todayKey)
  while (days.has(cursor)) {
    current++
    cursor = prevDayKey(cursor)
  }
  return { current, longest }
}

export function arcadeFromXp(xp: number, streakDays = 0, longestStreak = 0): ArcadeState {
  let idx = 0
  for (let i = 0; i < ARCADE_TIERS.length; i++) {
    if (xp >= ARCADE_TIERS[i].xp) idx = i
  }
  const tier = ARCADE_TIERS[idx]
  const next = ARCADE_TIERS[idx + 1] || null
  const xpIntoLevel = xp - tier.xp
  const xpForNext = next ? next.xp - tier.xp : null
  return {
    xp,
    level: idx + 1,
    title: tier.title,
    nextTitle: next ? next.title : null,
    xpIntoLevel,
    xpForNext,
    progressPct: xpForNext ? Math.min(100, Math.round((xpIntoLevel / xpForNext) * 100)) : 100,
    streakDays,
    longestStreak,
  }
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

export function compressLogs(
  logs: CompressionLog[],
  scope: StoryScope,
  opts: CompressionOptions = {}
): StoryDigest {
  const now = opts.now || new Date()
  const dayKey = opts.dayKey || utcDayKey
  const hourOf = opts.hourOf || utcHour
  const windowDays = STORY_SCOPE_DAYS[scope]
  const startMs = now.getTime() - windowDays * 24 * 60 * 60 * 1000

  const inWindow = logs
    .map(l => ({ log: l, at: toDate(l.createdAt) }))
    .filter(x => !isNaN(x.at.getTime()) && x.at.getTime() >= startMs && x.at.getTime() <= now.getTime())
    .sort((a, b) => a.at.getTime() - b.at.getTime())

  const notes = inWindow.filter(x => NOTE_EVENTS.has(x.log.event) && wordCount(x.log.text) > 0)
  const answers = inWindow.filter(x => ANSWER_EVENTS.has(x.log.event))
  const checkins = inWindow.filter(x => CHECKIN_EVENTS.has(x.log.event))
  const relevant = [...notes, ...answers, ...checkins].sort((a, b) => a.at.getTime() - b.at.getTime())

  // --- Volume per day --------------------------------------------------
  const wordsByDay = new Map<string, number>()
  const activeDaySet = new Set<string>()
  let words = 0
  for (const x of relevant) activeDaySet.add(dayKey(x.at))
  for (const x of notes) {
    const w = wordCount(x.log.text)
    words += w
    const k = dayKey(x.at)
    wordsByDay.set(k, (wordsByDay.get(k) || 0) + w)
  }

  // --- Daypart ---------------------------------------------------------
  const daypartCount: Record<Daypart, number> = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  for (const x of relevant) daypartCount[daypartOf(hourOf(x.at))]++
  const dominantDaypart = relevant.length
    ? (Object.entries(daypartCount).sort((a, b) => b[1] - a[1])[0][0] as Daypart)
    : null

  // --- Environment -----------------------------------------------------
  const cities = new Set<string>()
  const temps: number[] = []
  const hums: number[] = []
  for (const x of relevant) {
    const c = x.log.context
    if (!c) continue
    if (c.city) cities.add(c.city)
    if (typeof c.temperature === 'number' && c.temperature > 0) temps.push(c.temperature - 273.15)
    if (typeof c.humidity === 'number') hums.push(c.humidity)
  }
  const tempRangeC = temps.length
    ? { min: Math.round(Math.min(...temps)), max: Math.round(Math.max(...temps)) }
    : null
  const avgHumidity = hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null

  // --- Moods -----------------------------------------------------------
  const moodCounts = new Map<string, number>()
  const valences: number[] = []
  for (const x of checkins) {
    const m = moodOf(x.log)
    if (!m) continue
    moodCounts.set(m, (moodCounts.get(m) || 0) + 1)
    if (m in MOOD_VALENCE) valences.push(MOOD_VALENCE[m])
  }
  const top = Array.from(moodCounts.entries()).sort((a, b) => b[1] - a[1]).slice(0, 3)
  let trend: StoryDigest['moods']['trend'] = null
  if (valences.length >= 4) {
    const half = Math.floor(valences.length / 2)
    const avg = (arr: number[]) => arr.reduce((a, b) => a + b, 0) / arr.length
    const delta = avg(valences.slice(half)) - avg(valences.slice(0, half))
    trend = delta >= 0.5 ? 'rising' : delta <= -0.5 ? 'falling' : 'steady'
  }

  // --- Spikes (volume) -------------------------------------------------
  const spikes: StorySpike[] = []
  const dayVolumes = Array.from(wordsByDay.entries())
  if (dayVolumes.length >= 3) {
    const mean = dayVolumes.reduce((a, [, w]) => a + w, 0) / dayVolumes.length
    for (const [day, w] of dayVolumes) {
      const ratio = mean > 0 ? w / mean : 0
      if (ratio >= 2 && w >= 40) spikes.push({ day, words: w, ratio: Math.round(ratio * 10) / 10 })
    }
    spikes.sort((a, b) => b.ratio - a.ratio)
  }

  // --- Peaks (high/low) ------------------------------------------------
  const peaks: StoryPeak[] = []
  const valenced = checkins
    .map(x => ({ x, m: moodOf(x.log) }))
    .filter(v => v.m && v.m in MOOD_VALENCE)
  if (valenced.length) {
    const hi = valenced.reduce((a, b) => (MOOD_VALENCE[b.m!] > MOOD_VALENCE[a.m!] ? b : a))
    const lo = valenced.reduce((a, b) => (MOOD_VALENCE[b.m!] < MOOD_VALENCE[a.m!] ? b : a))
    const noteNear = (v: { x: { log: CompressionLog; at: Date } }) => {
      const k = dayKey(v.x.at)
      const n = notes.find(nx => dayKey(nx.at) === k)
      return n ? excerpt(n.log.text) : excerpt((v.x.log.metadata?.note as string) || null)
    }
    if (MOOD_VALENCE[hi.m!] > 0) {
      peaks.push({ day: dayKey(hi.x.at), kind: 'high', reason: hi.m!.toUpperCase(), excerpt: noteNear(hi) })
    }
    if (MOOD_VALENCE[lo.m!] < 0) {
      peaks.push({ day: dayKey(lo.x.at), kind: 'low', reason: lo.m!.toUpperCase(), excerpt: noteNear(lo) })
    }
  }
  if (!peaks.some(p => p.kind === 'high') && spikes.length) {
    const s = spikes[0]
    const n = notes.filter(nx => dayKey(nx.at) === s.day).sort((a, b) => wordCount(b.log.text) - wordCount(a.log.text))[0]
    peaks.push({ day: s.day, kind: 'high', reason: `VOLUME ×${s.ratio}`, excerpt: n ? excerpt(n.log.text) : null })
  }

  // --- Silence ---------------------------------------------------------
  let longestSilenceHours: number | null = null
  if (relevant.length >= 2) {
    let maxGap = 0
    for (let i = 1; i < relevant.length; i++) {
      maxGap = Math.max(maxGap, relevant[i].at.getTime() - relevant[i - 1].at.getTime())
    }
    // trailing silence counts too
    maxGap = Math.max(maxGap, now.getTime() - relevant[relevant.length - 1].at.getTime())
    longestSilenceHours = Math.round(maxGap / 3_600_000)
  } else if (relevant.length === 1) {
    longestSilenceHours = Math.round((now.getTime() - relevant[0].at.getTime()) / 3_600_000)
  }

  // --- Follow-ups (the machine asks first) -----------------------------
  const followUps: string[] = []
  if (spikes.length) {
    followUps.push(`On ${spikes[0].day} you wrote ${spikes[0].ratio}× your usual. What was happening?`)
  }
  if (trend === 'falling') {
    followUps.push('Your check-ins have been trending lower. What would make tomorrow lighter?')
  } else if (trend === 'rising') {
    followUps.push('Your check-ins are rising. What changed that you want to keep?')
  }
  const silenceThreshold = scope === 'day' ? 12 : 72
  if (longestSilenceHours !== null && longestSilenceHours >= silenceThreshold && scope !== 'day') {
    followUps.push(`There was a ${Math.round(longestSilenceHours / 24)}-day quiet stretch. Rest, or something else?`)
  }
  if (!relevant.length) {
    followUps.push('No records in this window yet. One line is enough to start.')
  }

  // --- Arcade ----------------------------------------------------------
  let xp = 0
  for (const x of notes) {
    xp += XP.note + Math.min(XP.noteWordsCap, Math.floor(wordCount(x.log.text) / XP.noteWordsPer))
  }
  xp += answers.length * XP.answer
  xp += checkins.length * XP.checkin
  xp += activeDaySet.size * XP.activeDay
  const streaks = computeStreaks(activeDaySet, dayKey(now))
  xp += Math.min(XP.streakCap, Math.max(0, streaks.current - 1)) * XP.streakDayBonus
  const arcade = arcadeFromXp(xp, streaks.current, streaks.longest)

  return {
    scope,
    windowDays,
    windowStart: dayKey(new Date(startMs)),
    windowEnd: dayKey(now),
    totals: {
      entries: relevant.length,
      notes: notes.length,
      answers: answers.length,
      checkins: checkins.length,
      words,
    },
    activeDays: activeDaySet.size,
    coveragePct: Math.min(100, Math.round((activeDaySet.size / windowDays) * 100)),
    dominantDaypart,
    cities: Array.from(cities).slice(0, 5),
    tempRangeC,
    avgHumidity,
    moods: { top, trend },
    peaks,
    spikes: spikes.slice(0, 3),
    longestSilenceHours,
    followUps: followUps.slice(0, 3),
    arcade,
  }
}

// ---------------------------------------------------------------------------
// Renderers
// ---------------------------------------------------------------------------

const pad = (s: string, n = 16) => (s.length >= n ? s + ' ' : s + ' '.repeat(n - s.length))

/** Terminal-grid lines for the Log UI (same style as /scan, /phys). */
export function digestToLines(d: StoryDigest): string[] {
  const lines = [
    `${pad('SCOPE')}${d.scope.toUpperCase()} · ${d.windowStart} → ${d.windowEnd}`,
    `${pad('RECORDS')}${d.totals.entries} (${d.totals.notes} LOG · ${d.totals.answers} MEMORY · ${d.totals.checkins} CHECK-IN)`,
    `${pad('WORDS')}${d.totals.words}`,
    `${pad('ACTIVE DAYS')}${d.activeDays}/${d.windowDays} (${d.coveragePct}%)`,
  ]
  if (d.dominantDaypart) lines.push(`${pad('DAYPART')}${d.dominantDaypart.toUpperCase()}`)
  if (d.cities.length) lines.push(`${pad('LOCATION')}${d.cities.join(' · ').toUpperCase()}`)
  if (d.tempRangeC) {
    const hum = d.avgHumidity !== null ? ` · ${d.avgHumidity}% RH` : ''
    lines.push(`${pad('ENVIRONMENT')}${d.tempRangeC.min}…${d.tempRangeC.max}°C${hum}`)
  }
  if (d.moods.top.length) {
    const trend = d.moods.trend ? ` · ${d.moods.trend.toUpperCase()}` : ''
    lines.push(`${pad('MOOD')}${d.moods.top.map(([m, c]) => `${m.toUpperCase()}×${c}`).join(' ')}${trend}`)
  }
  for (const p of d.peaks) {
    lines.push(`${pad(p.kind === 'high' ? 'HIGH PEAK' : 'LOW PEAK')}${p.day} · ${p.reason}`)
  }
  if (d.longestSilenceHours !== null) lines.push(`${pad('LONGEST QUIET')}${d.longestSilenceHours}H`)
  lines.push(`${pad('ARCADE')}LV${d.arcade.level} ${d.arcade.title} · ${d.arcade.xp} XP · STREAK ${d.arcade.streakDays}D`)
  return lines
}

/** Arcade card for /arcade. */
export function arcadeToLines(a: ArcadeState): string[] {
  const filled = Math.round(a.progressPct / 10)
  const bar = '█'.repeat(filled) + '░'.repeat(10 - filled)
  return [
    `${pad('LEVEL')}${a.level} · ${a.title}`,
    `${pad('XP')}${a.xp}`,
    a.nextTitle
      ? `${pad('NEXT')}${bar} ${a.progressPct}% → ${a.nextTitle} (${a.xpForNext! - a.xpIntoLevel} XP)`
      : `${pad('NEXT')}${bar} MAX TIER`,
    `${pad('STREAK')}${a.streakDays}D (LONGEST ${a.longestStreak}D)`,
    `${pad('RULE')}RECORD, DON'T PERFORM. BREAKS NEVER COST XP.`,
  ]
}

/** Compact text block injected into the AI vendor prompt. */
export function digestToPromptBlock(d: StoryDigest): string {
  const peaks = d.peaks.map(p => `- ${p.kind.toUpperCase()} ${p.day}: ${p.reason}${p.excerpt ? ` — "${p.excerpt}"` : ''}`)
  return [
    `WINDOW: ${d.scope.toUpperCase()} (${d.windowStart} → ${d.windowEnd})`,
    `RECORDS: ${d.totals.entries} · words ${d.totals.words} · active ${d.activeDays}/${d.windowDays} days`,
    `DAYPART: ${d.dominantDaypart || 'unknown'}`,
    `ENVIRONMENT: ${d.cities.join(', ') || 'unknown'}${d.tempRangeC ? `, ${d.tempRangeC.min}–${d.tempRangeC.max}°C` : ''}${d.avgHumidity !== null ? `, ${d.avgHumidity}% humidity` : ''}`,
    `MOODS: ${d.moods.top.map(([m, c]) => `${m}×${c}`).join(', ') || 'no data'}${d.moods.trend ? ` (trend ${d.moods.trend})` : ''}`,
    `PEAKS:\n${peaks.join('\n') || '- none detected'}`,
    `LONGEST QUIET: ${d.longestSilenceHours ?? '—'}h`,
  ].join('\n')
}

/** Deterministic story used when the AI vendor is unavailable. */
export function digestToFallbackStory(d: StoryDigest): string {
  if (!d.totals.entries) {
    return `This ${d.scope} is still unwritten. The system is listening; one line is enough to begin.`
  }
  const parts: string[] = []
  parts.push(
    `This ${d.scope} you left ${d.totals.entries} record${d.totals.entries === 1 ? '' : 's'} across ${d.activeDays} day${d.activeDays === 1 ? '' : 's'}` +
      (d.dominantDaypart ? `, mostly in the ${d.dominantDaypart}` : '') +
      (d.cities.length ? `, from ${d.cities.join(' and ')}` : '') +
      '.'
  )
  if (d.moods.top.length) {
    parts.push(`You checked in as ${d.moods.top.map(([m]) => m).join(', ')}${d.moods.trend ? `, and the line is ${d.moods.trend}` : ''}.`)
  }
  const hi = d.peaks.find(p => p.kind === 'high')
  const lo = d.peaks.find(p => p.kind === 'low')
  if (hi) parts.push(`The high point came on ${hi.day}${hi.excerpt ? `: "${hi.excerpt}"` : '.'}`)
  if (lo) parts.push(`The low came on ${lo.day}${lo.excerpt ? `: "${lo.excerpt}"` : '.'}`)
  parts.push('The record holds. Nothing here needs fixing tonight.')
  return parts.join(' ')
}
