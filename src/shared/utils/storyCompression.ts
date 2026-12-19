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
 * Deterministic, vendor-independent first stage of the /story loop:
 *
 *   LOT user data → [SCE digest] → Quantum Intent Engine → Together AI → stored story
 *
 * The SCE turns a raw window of Log rows (journal entries, mood check-ins,
 * self-care answers, widget clicks — each with its environment context)
 * into a compact `StoryDigest`: totals, rhythm, peaks, spikes, dominant
 * terms, environment averages and an Arcade progression readout.
 *
 * Why deterministic first:
 *  - The AI vendor only ever sees the compressed digest + a handful of
 *    excerpts, never the full archive (data minimisation).
 *  - If the vendor is down, the digest alone still renders a truthful
 *    story readout in the Log (graceful degradation).
 *  - Peaks/spikes are computed here, so follow-ups are reproducible and
 *    testable rather than hallucinated.
 *
 * PURE MODULE: no DB, no DOM, no network. Shared by client and server.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

const DAY_MS = 24 * 60 * 60 * 1000

export const SCOPE_DAYS: Record<StoryScope, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

/** Default scope when the operator types a bare `/story`. */
export const DEFAULT_STORY_SCOPE: StoryScope = 'week'

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', today: 'day', d: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Parse the scope argument that follows `/story` in a log entry.
 * `/story`        → week (default)
 * `/story day`    → day
 * `/story 30d`    → month
 * Unknown words are ignored and fall back to the default.
 */
export function parseStoryScope(text: string): StoryScope {
  if (!text) return DEFAULT_STORY_SCOPE
  const m = text.match(/(?:^|\s)\/story(?:\s+([a-z0-9]+))?/i)
  const arg = m?.[1]?.toLowerCase()
  if (arg && SCOPE_ALIASES[arg]) return SCOPE_ALIASES[arg]
  return DEFAULT_STORY_SCOPE
}

export function isStoryScope(v: unknown): v is StoryScope {
  return typeof v === 'string' && (STORY_SCOPES as string[]).includes(v)
}

// ─── Input shape ────────────────────────────────────────────────────────────

/** Minimal Log projection the engine needs. Matches the Log model fields. */
export interface CompressionLog {
  createdAt: string | Date
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
}

const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
const MOOD_EVENTS = new Set(['emotional_checkin'])
const SELF_CARE_EVENTS = new Set([
  'self_care',
  'answer',
  'intention',
  'memory_answer',
  'self_care_checkin',
  'energy_checkin',
  'self_care_complete',
])
/**
 * Machine-generated / system rows never count as operator signal.
 * (Badge unlocks, AI outputs, presence pings, community broadcasts.)
 */
const GENERATED_EVENTS = new Set([
  'generated_story',
  'prayer_scripture',
  'qi_rfi',
  'assembly_directive',
  'badge_unlock',
  'system_feedback',
  'users_total',
  'users_online',
  'ping',
  'community_coherence_pulse',
  'live_message',
])

/**
 * Mood valence on a -2..+2 axis. Used to locate the high and low peaks of a
 * window. Values mirror `EmotionalState` in #shared/types.
 */
export const MOOD_VALENCE: Record<string, number> = {
  excited: 2, energized: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, calm: 1, content: 1, peaceful: 1,
  uncertain: 0,
  tired: -1, restless: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

// ─── Output shape ───────────────────────────────────────────────────────────

export interface StoryPeak {
  date: string // YYYY-MM-DD
  mood: string
  valence: number
  note?: string
}

export interface StorySpike {
  date: string // YYYY-MM-DD
  count: number
  /** Standard score vs. the window's daily mean. ≥ 2 is a spike. */
  z: number
  direction: 'surge' | 'drop'
}

export interface ArcadeState {
  xp: number
  level: number
  /** XP accumulated inside the current level. */
  levelXp: number
  /** XP required to clear the current level. */
  nextLevelXp: number
  rank: string
}

export interface StoryDigest {
  scope: StoryScope
  from: string // ISO
  to: string // ISO
  totals: {
    signals: number
    entries: number
    moods: number
    selfCare: number
    words: number
  }
  activeDays: number
  windowDays: number
  /** Consecutive active days ending at `to` (or the day before). */
  streakDays: number
  moodCounts: Record<string, number>
  dominantMood: string | null
  /** Mean mood valence across the window, -2..+2, null when no moods. */
  moodBalance: number | null
  peaks: { high: StoryPeak | null; low: StoryPeak | null }
  spikes: StorySpike[]
  topTerms: string[]
  environment: {
    avgTempC: number | null
    avgHumidity: number | null
    cities: string[]
  }
  /** Busiest hour of day (0–23) for journal entries, null when none. */
  peakHour: number | null
  excerpts: string[]
  arcade: ArcadeState
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function toDate(v: string | Date): Date {
  return v instanceof Date ? v : new Date(v)
}

/** UTC calendar key. Server and client agree on it regardless of locale. */
export function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

const STOPWORDS = new Set(
  (
    'the a an and or but if then so to of in on at for with from by is are was were be been ' +
    'it its this that these those i me my mine we our you your he she they them their his her ' +
    'not no yes just very really about into over after before up down out off again more most ' +
    'some any all can could would should will shall do does did done have has had am as than ' +
    'too also what which who whom when where why how there here today day story system'
  ).split(' ')
)

function stripCommands(text: string): string {
  return text
    .replace(/(^|\s)\/[a-z][a-z0-9_-]*/gi, ' ')
    .replace(/📖[^\n]*/g, ' ') // previously appended generated stories
    .replace(/🕯️?[^\n]*/g, ' ')
}

function tokenize(text: string): string[] {
  return stripCommands(text)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s'-]/gu, ' ')
    .split(/\s+/)
    .map(w => w.replace(/^['-]+|['-]+$/g, ''))
    .filter(w => w.length >= 3 && !STOPWORDS.has(w) && !/^\d+$/.test(w))
}

function toCelsius(f: number): number {
  return ((f - 32) * 5) / 9
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

// ─── Arcade progression ─────────────────────────────────────────────────────

/**
 * XP weights. Self-care tech, not a slot machine: XP rewards presence and
 * honesty (journal words, check-ins, consistency), never volume of clicks
 * alone, and never penalises a low mood. Word XP is capped per entry so
 * long rants and short notes stay comparable.
 */
export const ARCADE_XP = {
  entry: 10,
  wordsPerXp: 20,
  wordXpCapPerEntry: 15,
  mood: 5,
  selfCare: 8,
  activeDay: 4,
  streakDay: 2,
} as const

export const ARCADE_RANKS: Array<{ minLevel: number; rank: string }> = [
  { minLevel: 1, rank: 'INITIATE' },
  { minLevel: 3, rank: 'OPERATOR' },
  { minLevel: 6, rank: 'NAVIGATOR' },
  { minLevel: 10, rank: 'ARCHIVIST' },
  { minLevel: 15, rank: 'CARTOGRAPHER' },
  { minLevel: 25, rank: 'SAGE' },
]

/** XP needed to clear level n (1-based). Gentle quadratic curve. */
export function xpForLevel(n: number): number {
  return 50 + 25 * (n - 1) * (n - 1)
}

export function computeArcade(xp: number): ArcadeState {
  let level = 1
  let remaining = Math.max(0, Math.floor(xp))
  while (remaining >= xpForLevel(level) && level < 99) {
    remaining -= xpForLevel(level)
    level++
  }
  let rank = ARCADE_RANKS[0].rank
  for (const r of ARCADE_RANKS) if (level >= r.minLevel) rank = r.rank
  return {
    xp: Math.max(0, Math.floor(xp)),
    level,
    levelXp: remaining,
    nextLevelXp: xpForLevel(level),
    rank,
  }
}

// ─── Core: compress a window ────────────────────────────────────────────────

export function compressLogs(
  logs: CompressionLog[],
  scope: StoryScope,
  now: Date = new Date()
): StoryDigest {
  const windowDays = SCOPE_DAYS[scope]
  const toMs = now.getTime()
  const fromMs = toMs - windowDays * DAY_MS

  const inWindow = logs
    .map(l => ({ ...l, _d: toDate(l.createdAt) }))
    .filter(l => !isNaN(l._d.getTime()))
    .filter(l => l._d.getTime() > fromMs && l._d.getTime() <= toMs)
    .filter(l => !GENERATED_EVENTS.has(l.event))
    .sort((a, b) => a._d.getTime() - b._d.getTime())

  const perDay = new Map<string, number>()
  const termFreq = new Map<string, number>()
  const moodCounts: Record<string, number> = {}
  const hourCounts = new Array(24).fill(0)
  const temps: number[] = []
  const hums: number[] = []
  const cities: string[] = []
  const excerpts: Array<{ t: number; text: string; len: number }> = []

  let entries = 0
  let moods = 0
  let selfCare = 0
  let words = 0
  let entryWordXp = 0
  let valenceSum = 0
  let high: StoryPeak | null = null
  let low: StoryPeak | null = null

  for (const l of inWindow) {
    const key = dayKey(l._d)
    perDay.set(key, (perDay.get(key) || 0) + 1)

    const ctx = l.context || {}
    if (typeof ctx.temperature === 'number') temps.push(toCelsius(ctx.temperature))
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)
    if (typeof ctx.city === 'string' && ctx.city && !cities.includes(ctx.city)) {
      cities.push(ctx.city)
    }

    if (JOURNAL_EVENTS.has(l.event)) {
      const text = (l.text || '').trim()
      if (!text) continue
      entries++
      const toks = tokenize(text)
      const wc = stripCommands(text).split(/\s+/).filter(Boolean).length
      words += wc
      entryWordXp += Math.min(
        ARCADE_XP.wordXpCapPerEntry,
        Math.floor(wc / ARCADE_XP.wordsPerXp)
      )
      for (const t of toks) termFreq.set(t, (termFreq.get(t) || 0) + 1)
      hourCounts[l._d.getUTCHours()]++
      const clean = stripCommands(text).replace(/\s+/g, ' ').trim()
      if (clean) excerpts.push({ t: l._d.getTime(), text: clean.slice(0, 180), len: clean.length })
    } else if (MOOD_EVENTS.has(l.event)) {
      const mood = String(l.metadata?.emotionalState || '').toLowerCase()
      if (!mood) continue
      moods++
      moodCounts[mood] = (moodCounts[mood] || 0) + 1
      const v = MOOD_VALENCE[mood] ?? 0
      valenceSum += v
      const peak: StoryPeak = {
        date: key,
        mood,
        valence: v,
        note: typeof l.metadata?.note === 'string' ? l.metadata.note.slice(0, 120) : undefined,
      }
      // ≥ / ≤ so the most recent extreme wins ties — recency matters more.
      if (!high || v >= high.valence) high = peak
      if (!low || v <= low.valence) low = peak
    } else if (SELF_CARE_EVENTS.has(l.event)) {
      selfCare++
    }
  }

  // Peaks are only meaningful if they differ; a flat line has no high/low.
  if (high && low && high.valence === low.valence) {
    if (high.valence > 0) low = null
    else if (high.valence < 0) high = null
    else { high = null; low = null }
  }

  // ── Spikes: per-day activity standard score across the full window ──
  const spikes: StorySpike[] = []
  if (windowDays >= 7) {
    const counts: Array<[string, number]> = []
    for (let i = windowDays - 1; i >= 0; i--) {
      const k = dayKey(new Date(toMs - i * DAY_MS))
      counts.push([k, perDay.get(k) || 0])
    }
    const n = counts.length
    const mean = counts.reduce((s, [, c]) => s + c, 0) / n
    const sd = Math.sqrt(counts.reduce((s, [, c]) => s + (c - mean) ** 2, 0) / n)
    if (sd > 0 && mean > 0) {
      for (const [date, count] of counts) {
        const z = (count - mean) / sd
        if (z >= 2) spikes.push({ date, count, z: round1(z), direction: 'surge' })
      }
    }
    spikes.sort((a, b) => b.z - a.z)
    spikes.splice(5)
  }

  // ── Streak: consecutive active days ending today or yesterday ──
  let streakDays = 0
  {
    let cursor = toMs
    if (!perDay.has(dayKey(new Date(cursor)))) cursor -= DAY_MS
    while (perDay.has(dayKey(new Date(cursor))) && streakDays < windowDays) {
      streakDays++
      cursor -= DAY_MS
    }
  }

  const topTerms = [...termFreq.entries()]
    .filter(([, c]) => c >= 2 || termFreq.size < 12)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([t]) => t)

  let dominantMood: string | null = null
  let best = 0
  for (const [m, c] of Object.entries(moodCounts)) {
    if (c > best) { best = c; dominantMood = m }
  }

  let peakHour: number | null = null
  let hourBest = 0
  hourCounts.forEach((c, h) => { if (c > hourBest) { hourBest = c; peakHour = h } })

  // Excerpts: the three longest entries plus the most recent, chronological.
  const picked = new Set<number>()
  ;[...excerpts].sort((a, b) => b.len - a.len).slice(0, 3).forEach(e => picked.add(e.t))
  if (excerpts.length) picked.add(excerpts[excerpts.length - 1].t)
  const chosenExcerpts = excerpts.filter(e => picked.has(e.t)).map(e => e.text)

  const activeDays = perDay.size
  const xp =
    entries * ARCADE_XP.entry +
    entryWordXp +
    moods * ARCADE_XP.mood +
    selfCare * ARCADE_XP.selfCare +
    activeDays * ARCADE_XP.activeDay +
    streakDays * ARCADE_XP.streakDay

  return {
    scope,
    from: new Date(fromMs).toISOString(),
    to: now.toISOString(),
    totals: { signals: inWindow.length, entries, moods, selfCare, words },
    activeDays,
    windowDays,
    streakDays,
    moodCounts,
    dominantMood,
    moodBalance: moods ? round1(valenceSum / moods) : null,
    peaks: { high, low },
    spikes,
    topTerms,
    environment: {
      avgTempC: temps.length ? round1(temps.reduce((a, b) => a + b, 0) / temps.length) : null,
      avgHumidity: hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null,
      cities: cities.slice(0, 5),
    },
    peakHour,
    excerpts: chosenExcerpts,
    arcade: computeArcade(xp),
  }
}

// ─── Renderers ──────────────────────────────────────────────────────────────

const pad = (label: string) => label.padEnd(16, ' ')

/**
 * Terminal readout shown above the AI story in the Log, and used verbatim
 * as the offline fallback. Upper-case, fixed 16-col labels — matches the
 * /phys, /fast, /freeze readouts.
 */
export function digestToLines(d: StoryDigest): string[] {
  const lines: string[] = [
    `${pad('COMPRESSION')}${d.scope.toUpperCase()} · ${d.windowDays}D WINDOW`,
    `${pad('SIGNALS')}${d.totals.signals} · ${d.totals.entries} LOG · ${d.totals.moods} MOOD · ${d.totals.selfCare} CARE`,
    `${pad('ACTIVE')}${d.activeDays}/${d.windowDays} DAYS · STREAK ${d.streakDays}`,
  ]
  if (d.dominantMood) {
    const bal = d.moodBalance === null ? '' : ` · BALANCE ${d.moodBalance > 0 ? '+' : ''}${d.moodBalance}`
    lines.push(`${pad('DOMINANT')}${d.dominantMood.toUpperCase()}${bal}`)
  }
  if (d.peaks.high) lines.push(`${pad('HIGH PEAK')}${d.peaks.high.date} · ${d.peaks.high.mood.toUpperCase()}`)
  if (d.peaks.low) lines.push(`${pad('LOW PEAK')}${d.peaks.low.date} · ${d.peaks.low.mood.toUpperCase()}`)
  if (d.spikes.length) {
    lines.push(`${pad('SPIKE')}${d.spikes.map(s => `${s.date} ×${s.count}`).join(' · ')}`)
  }
  if (d.topTerms.length) lines.push(`${pad('THREADS')}${d.topTerms.slice(0, 5).join(' · ').toUpperCase()}`)
  if (d.environment.avgTempC !== null || d.environment.cities.length) {
    const env: string[] = []
    if (d.environment.avgTempC !== null) env.push(`${Math.round(d.environment.avgTempC)}°C`)
    if (d.environment.avgHumidity !== null) env.push(`${d.environment.avgHumidity}%`)
    if (d.environment.cities.length) env.push(d.environment.cities.join(' / ').toUpperCase())
    lines.push(`${pad('ENVIRONMENT')}${env.join(' · ')}`)
  }
  const a = d.arcade
  lines.push(`${pad('ARC')}LV ${a.level} ${a.rank} · ${a.levelXp}/${a.nextLevelXp} XP · +${a.xp} THIS ${d.scope.toUpperCase()}`)
  return lines
}

/** Compact, PII-light data block handed to the AI vendor. */
export function digestToPrompt(d: StoryDigest): string {
  const moods = Object.entries(d.moodCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([m, c]) => `${m}×${c}`)
    .join(', ')
  return [
    `WINDOW: last ${d.windowDays} day(s) (${d.scope})`,
    `SIGNALS: ${d.totals.signals} total — ${d.totals.entries} journal entries (${d.totals.words} words), ${d.totals.moods} mood check-ins, ${d.totals.selfCare} self-care actions`,
    `RHYTHM: active ${d.activeDays}/${d.windowDays} days, current streak ${d.streakDays}` +
      (d.peakHour !== null ? `, most entries around ${String(d.peakHour).padStart(2, '0')}:00 UTC` : ''),
    `MOODS: ${moods || 'none recorded'}` +
      (d.moodBalance !== null ? ` (balance ${d.moodBalance} on -2..+2)` : ''),
    `HIGH PEAK: ${d.peaks.high ? `${d.peaks.high.date} ${d.peaks.high.mood}${d.peaks.high.note ? ` — "${d.peaks.high.note}"` : ''}` : 'none'}`,
    `LOW PEAK: ${d.peaks.low ? `${d.peaks.low.date} ${d.peaks.low.mood}${d.peaks.low.note ? ` — "${d.peaks.low.note}"` : ''}` : 'none'}`,
    `ACTIVITY SPIKES: ${d.spikes.length ? d.spikes.map(s => `${s.date} (${s.count} signals, z=${s.z})`).join('; ') : 'none'}`,
    `RECURRING THREADS: ${d.topTerms.join(', ') || 'none'}`,
    `ENVIRONMENT: ${d.environment.avgTempC !== null ? `${d.environment.avgTempC}°C avg` : 'unknown temp'}` +
      `${d.environment.avgHumidity !== null ? `, ${d.environment.avgHumidity}% humidity` : ''}` +
      `${d.environment.cities.length ? `, in ${d.environment.cities.join(' / ')}` : ''}`,
    `EXCERPTS:`,
    ...(d.excerpts.length ? d.excerpts.map(e => `- ${e}`) : ['- (none)']),
  ].join('\n')
}

/** Offline story — honest, built only from the digest. */
export function digestToFallbackStory(d: StoryDigest): string {
  if (d.totals.signals === 0) {
    return `The ${d.scope} is quiet in the archive. No signals yet — the first entry starts the story.`
  }
  const parts: string[] = []
  parts.push(
    `Over the last ${d.windowDays === 1 ? 'day' : `${d.windowDays} days`} you left ${d.totals.signals} signal${d.totals.signals === 1 ? '' : 's'} across ${d.activeDays} day${d.activeDays === 1 ? '' : 's'}.`
  )
  if (d.dominantMood) parts.push(`The most frequent state was ${d.dominantMood}.`)
  if (d.peaks.high && d.peaks.low) {
    parts.push(`The high came on ${d.peaks.high.date} (${d.peaks.high.mood}); the low on ${d.peaks.low.date} (${d.peaks.low.mood}).`)
  }
  if (d.topTerms.length) parts.push(`Threads that kept returning: ${d.topTerms.slice(0, 3).join(', ')}.`)
  parts.push(d.streakDays > 1 ? `The streak stands at ${d.streakDays} days.` : `The archive keeps the thread.`)
  return parts.join(' ')
}
