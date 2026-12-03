/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * STORY COMPRESSION ENGINE (SCE-1)
 *
 * Pure, dependency-free compression of a user's Log stream into a
 * period digest (day / week / month / year). The digest is the
 * "LOT User data → Quantum Intent Engine" stage of the pipeline:
 *
 *   LOT User data → QIE digest (this module) → Together AI → stored story
 *
 * The digest is deterministic, so it can be:
 *   - fed to the AI vendor as a compact, structured prompt block
 *   - rendered as a fallback story when the AI vendor is offline
 *   - stored as metadata next to the generated story for later loops
 *
 * Rules:
 *  - No DB, no network, no Date.now() inside helpers (caller passes `now`).
 *  - Journal text never leaves this module in full — only term counts and
 *    short excerpts for the high/low peaks.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIOD_DAYS: Record<StoryPeriod, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  d: 'day', day: 'day', today: 'day', '24h': 'day', '1d': 'day',
  w: 'week', week: 'week', '7d': 'week', weekly: 'week',
  m: 'month', month: 'month', '30d': 'month', monthly: 'month',
  y: 'year', year: 'year', '365d': 'year', yearly: 'year', annual: 'year',
}

export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

export function isStoryPeriod(value: unknown): value is StoryPeriod {
  return value === 'day' || value === 'week' || value === 'month' || value === 'year'
}

/**
 * Parses `/story`, `/story day`, `/story w`, `/story 30d` … from free
 * Log text. Returns null when no /story command is present.
 */
export function parseStoryCommand(
  text: string
): { period: StoryPeriod; explicit: boolean } | null {
  if (!text) return null
  const match = text.match(/(^|\s)\/story(?:\s+([a-z0-9]+))?(?=\s|$|[^a-z0-9_])/i)
  if (!match) return null
  const arg = (match[2] || '').toLowerCase()
  const period = PERIOD_ALIASES[arg]
  return period
    ? { period, explicit: true }
    : { period: DEFAULT_STORY_PERIOD, explicit: false }
}

/** Removes the /story command (and its period argument) from Log text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(?:\s+(?:d|day|today|24h|1d|w|week|7d|weekly|m|month|30d|monthly|y|year|365d|yearly|annual))?(?=\s|$|[^a-z0-9_])/gi, '$1')
    .replace(/📖/g, '')
    .trim()
}

export function periodWindow(period: StoryPeriod, now: Date): { start: Date; end: Date; days: number } {
  const days = STORY_PERIOD_DAYS[period]
  return { start: new Date(now.getTime() - days * 86_400_000), end: now, days }
}

// ─── Inputs ─────────────────────────────────────────────────────────────────

export interface StoryLogInput {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: {
    city?: string | null
    temperature?: number | null // Kelvin, as stored by getLogContext
    humidity?: number | null
    weatherDescription?: string | null
    astroMoonPhase?: string | null
    astroWesternZodiac?: string | null
  } | null
  metadata?: Record<string, any> | null
}

/** Events that count as Journal (Log) entries. `note` is the live event. */
export const JOURNAL_EVENTS = ['note', 'journal', 'log_entry']

/** Events produced by the machine itself — excluded from user signal counts. */
const MACHINE_EVENTS = new Set([
  'generated_story', 'lot_ai_story', 'prayer_scripture', 'system_snapshot',
  'settings_change', 'qi_rfi', 'assembly_directive',
])

// Valence on [-2 … +2] for the EmotionalState vocabulary.
export const MOOD_VALENCE: Record<string, number> = {
  excited: 2, energized: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, calm: 1, peaceful: 1, content: 1,
  uncertain: -1, restless: -1, tired: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

// ─── Arcade (gamified evolution) ────────────────────────────────────────────

/** Weighted XP per signal type — writing and honest check-ins weigh most. */
export const ARCADE_XP: Record<string, number> = {
  note: 10, journal: 10, log_entry: 10,
  emotional_checkin: 6,
  memory_answer: 5, answer: 5,
  self_care_checkin: 5, energy_checkin: 5,
  intention: 4, goal_progress: 4,
  chat_message: 2,
}
const DEFAULT_XP = 1

/** Rank ladder — mirrors the EvolutionWidget CQGS stages. */
export const ARCADE_RANKS: Array<{ minLevel: number; rank: string; glyph: string }> = [
  { minLevel: 50, rank: 'TRANSPARENT', glyph: '◉' },
  { minLevel: 40, rank: 'OPTIMIZED', glyph: '◯' },
  { minLevel: 30, rank: 'COMPILED', glyph: '○' },
  { minLevel: 20, rank: 'INTEGRATED', glyph: '∘' },
  { minLevel: 10, rank: 'INITIALIZING', glyph: '·' },
  { minLevel: 0, rank: 'BOOTSTRAPPING', glyph: '·' },
]

/** XP needed to reach `level` (quadratic curve: 50·L²). */
export function xpForLevel(level: number): number {
  return 50 * level * level
}

export function levelForXp(xp: number): number {
  return Math.max(0, Math.floor(Math.sqrt(Math.max(0, xp) / 50)))
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  glyph: string
  xpIntoLevel: number
  xpToNext: number
  streakDays: number
  comboMultiplier: number // streak bonus applied to the period's XP
}

// ─── Digest ─────────────────────────────────────────────────────────────────

export interface StoryPeak {
  day: string // YYYY-MM-DD
  valence: number
  excerpt: string
  mood: string | null
}

export interface StorySpike {
  day: string
  entries: number
  baseline: number
  ratio: number
}

export interface StoryDigest {
  period: StoryPeriod
  days: number
  start: string
  end: string
  journalEntries: number
  totalSignals: number
  activeDays: number
  coverage: number // activeDays / days, 0..1
  words: number
  topTerms: string[]
  moods: Record<string, number>
  dominantMood: string | null
  moodTrend: 'rising' | 'falling' | 'steady' | 'unknown'
  highPeak: StoryPeak | null
  lowPeak: StoryPeak | null
  spikes: StorySpike[]
  silenceGapDays: number // longest run of days without any signal
  dominantWindow: string | null
  context: {
    city: string | null
    avgTempC: number | null
    avgHumidity: number | null
    weather: string | null
    moonPhase: string | null
    zodiac: string | null
  }
  arcade: ArcadeState
  followUps: string[] // machine-initiated follow-up prompts
}

const STOPWORDS = new Set((
  'the a an and or but if then so to of in on at for with from by is are was were be been am ' +
  'i me my mine you your we our it its this that these those there here not no yes do did does ' +
  'have has had just very really about into out up down over again more most some any all can ' +
  'will would could should what when where who how why which than too also as he she they them ' +
  'his her their im ive dont its thats today day got get go going one like feel felt'
).split(' '))

const TIME_WINDOWS: Array<{ until: number; label: string }> = [
  { until: 5, label: 'NIGHT' },
  { until: 9, label: 'DAWN' },
  { until: 12, label: 'MORNING' },
  { until: 17, label: 'AFTERNOON' },
  { until: 21, label: 'EVENING' },
  { until: 24, label: 'NIGHT' },
]

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function moodOf(log: StoryLogInput): string | null {
  const s = log.metadata?.emotionalState
  return typeof s === 'string' && s ? s.toLowerCase() : null
}

function textValence(text: string): number {
  // Tiny lexicon: good enough to place a peak when no check-in exists that day.
  const t = text.toLowerCase()
  let v = 0
  for (const w of ['grateful', 'happy', 'joy', 'love', 'calm', 'peace', 'strong', 'clear', 'beautiful', 'rested', 'good', 'great']) {
    if (t.includes(w)) v += 1
  }
  for (const w of ['tired', 'exhausted', 'anxious', 'sad', 'angry', 'lonely', 'stress', 'pain', 'sick', 'lost', 'bad', 'overwhelm']) {
    if (t.includes(w)) v -= 1
  }
  return Math.max(-2, Math.min(2, v))
}

function excerpt(text: string, max = 140): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? clean.slice(0, max - 1) + '…' : clean
}

function mode<T extends string>(values: T[]): T | null {
  const counts = new Map<T, number>()
  for (const v of values) counts.set(v, (counts.get(v) || 0) + 1)
  let best: T | null = null
  let bestN = 0
  for (const [v, n] of counts) {
    if (n > bestN) { best = v; bestN = n }
  }
  return best
}

function median(xs: number[]): number {
  if (xs.length === 0) return 0
  const s = [...xs].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2
}

export function computeArcade(
  allLogs: StoryLogInput[],
  now: Date
): ArcadeState {
  let xp = 0
  const days = new Set<string>()
  for (const l of allLogs) {
    if (MACHINE_EVENTS.has(l.event)) continue
    if (JOURNAL_EVENTS.includes(l.event) && !(l.text || '').trim()) continue
    xp += ARCADE_XP[l.event] ?? DEFAULT_XP
    days.add(dayKey(toDate(l.createdAt)))
  }

  // Streak: consecutive days ending today or yesterday.
  let streakDays = 0
  const today = dayKey(now)
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000))
  if (days.has(today) || days.has(yesterday)) {
    let cursor = days.has(today) ? now : new Date(now.getTime() - 86_400_000)
    while (days.has(dayKey(cursor))) {
      streakDays++
      cursor = new Date(cursor.getTime() - 86_400_000)
    }
  }

  // Combo: +10% per streak week, capped at 2×. Rewards rhythm, not volume.
  const comboMultiplier = Math.min(2, 1 + Math.floor(streakDays / 7) * 0.1)
  xp = Math.round(xp * comboMultiplier)

  const level = levelForXp(xp)
  const r = ARCADE_RANKS.find(x => level >= x.minLevel) || ARCADE_RANKS[ARCADE_RANKS.length - 1]
  return {
    xp,
    level,
    rank: r.rank,
    glyph: r.glyph,
    xpIntoLevel: xp - xpForLevel(level),
    xpToNext: xpForLevel(level + 1) - xp,
    streakDays,
    comboMultiplier: Math.round(comboMultiplier * 100) / 100,
  }
}

/**
 * Compresses logs into a period digest.
 * @param logs          logs for the user (out-of-window rows are ignored
 *                      for period stats)
 * @param lifetimeLogs  optional lightweight lifetime rows for Arcade XP;
 *                      defaults to `logs`
 */
export function compressLogs(
  logs: StoryLogInput[],
  period: StoryPeriod,
  now: Date,
  lifetimeLogs?: StoryLogInput[]
): StoryDigest {
  const { start, end, days } = periodWindow(period, now)
  const inWindow = logs.filter(l => {
    const t = toDate(l.createdAt).getTime()
    return t >= start.getTime() && t <= end.getTime()
  })
  const userSignals = inWindow.filter(l => !MACHINE_EVENTS.has(l.event))
  const journal = userSignals.filter(l => JOURNAL_EVENTS.includes(l.event) && (l.text || '').trim())

  // Activity per day
  const perDayAll = new Map<string, number>()
  const perDayJournal = new Map<string, number>()
  for (const l of userSignals) {
    const k = dayKey(toDate(l.createdAt))
    perDayAll.set(k, (perDayAll.get(k) || 0) + 1)
  }
  for (const l of journal) {
    const k = dayKey(toDate(l.createdAt))
    perDayJournal.set(k, (perDayJournal.get(k) || 0) + 1)
  }

  // Words + top terms
  let words = 0
  const termCounts = new Map<string, number>()
  for (const l of journal) {
    const tokens = (l.text || '').toLowerCase().match(/[a-zа-яё']{3,}/gi) || []
    words += tokens.length
    for (const raw of tokens) {
      const t = raw.replace(/'/g, '')
      if (STOPWORDS.has(t) || t.startsWith('/')) continue
      termCounts.set(t, (termCounts.get(t) || 0) + 1)
    }
  }
  const topTerms = [...termCounts.entries()]
    .filter(([, n]) => n >= 2 || journal.length <= 3)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([t]) => t)

  // Moods
  const moods: Record<string, number> = {}
  const moodRows = userSignals
    .map(l => ({ l, m: moodOf(l) }))
    .filter((x): x is { l: StoryLogInput; m: string } => !!x.m)
  for (const { m } of moodRows) moods[m] = (moods[m] || 0) + 1
  const dominantMood = mode(moodRows.map(x => x.m))

  // Mood trend: first half vs second half of the window
  let moodTrend: StoryDigest['moodTrend'] = 'unknown'
  if (moodRows.length >= 2) {
    const mid = start.getTime() + (end.getTime() - start.getTime()) / 2
    const avg = (xs: number[]) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null
    const first = avg(moodRows.filter(x => toDate(x.l.createdAt).getTime() < mid).map(x => MOOD_VALENCE[x.m] ?? 0))
    const second = avg(moodRows.filter(x => toDate(x.l.createdAt).getTime() >= mid).map(x => MOOD_VALENCE[x.m] ?? 0))
    if (first !== null && second !== null) {
      const delta = second - first
      moodTrend = delta > 0.5 ? 'rising' : delta < -0.5 ? 'falling' : 'steady'
    } else {
      moodTrend = 'steady'
    }
  }

  // Peaks: per day valence = mood valence avg (preferred) else journal text valence
  const dayValence = new Map<string, { sum: number; n: number; mood: string | null; excerpt: string }>()
  for (const { l, m } of moodRows) {
    const k = dayKey(toDate(l.createdAt))
    const cur = dayValence.get(k) || { sum: 0, n: 0, mood: null, excerpt: '' }
    cur.sum += MOOD_VALENCE[m] ?? 0
    cur.n += 1
    cur.mood = cur.mood || m
    dayValence.set(k, cur)
  }
  for (const l of journal) {
    const k = dayKey(toDate(l.createdAt))
    const cur = dayValence.get(k)
    const text = l.text || ''
    if (!cur) {
      dayValence.set(k, { sum: textValence(text), n: 1, mood: null, excerpt: excerpt(text) })
    } else if (!cur.excerpt) {
      cur.excerpt = excerpt(text)
    }
  }
  let highPeak: StoryPeak | null = null
  let lowPeak: StoryPeak | null = null
  for (const [day, v] of dayValence) {
    const valence = Math.round((v.sum / v.n) * 100) / 100
    const peak: StoryPeak = { day, valence, excerpt: v.excerpt, mood: v.mood }
    if (!highPeak || valence > highPeak.valence) highPeak = peak
    if (!lowPeak || valence < lowPeak.valence) lowPeak = peak
  }
  if (highPeak && lowPeak && highPeak.day === lowPeak.day) {
    // A single data point is not a contour — report only the one that fits.
    if (highPeak.valence >= 0) lowPeak = null
    else highPeak = null
  }

  // Spikes: journal days well above the period's typical rhythm.
  const spikes: StorySpike[] = []
  if (days > 1 && perDayJournal.size >= 2) {
    const counts = [...perDayJournal.values()]
    const baseline = Math.max(1, median(counts))
    perDayJournal.forEach((n, day) => {
      const ratio = n / baseline
      if (n >= 3 && ratio >= 2) {
        spikes.push({ day, entries: n, baseline, ratio: Math.round(ratio * 10) / 10 })
      }
    })
    spikes.sort((a, b) => b.ratio - a.ratio)
  }

  // Silence: longest gap of inactive days inside the window.
  let silenceGapDays = 0
  if (days > 1) {
    let run = 0
    for (let i = 0; i < days; i++) {
      const k = dayKey(new Date(end.getTime() - i * 86_400_000))
      if (perDayAll.has(k)) { run = 0 } else { run++; silenceGapDays = Math.max(silenceGapDays, run) }
    }
  }

  // Time-of-day rhythm
  const windows = journal.map(l => {
    const h = toDate(l.createdAt).getUTCHours()
    return (TIME_WINDOWS.find(w => h < w.until) || TIME_WINDOWS[0]).label
  })
  const dominantWindow = mode(windows)

  // Environmental context anchors (captured passively on each click)
  const ctxRows = journal.length ? journal : userSignals
  const temps = ctxRows.map(l => l.context?.temperature).filter((x): x is number => typeof x === 'number' && x > 0)
  const hums = ctxRows.map(l => l.context?.humidity).filter((x): x is number => typeof x === 'number')
  const pick = (f: (l: StoryLogInput) => string | null | undefined) =>
    mode(ctxRows.map(f).filter((x): x is string => typeof x === 'string' && !!x))
  const context = {
    city: pick(l => l.context?.city),
    avgTempC: temps.length ? Math.round(temps.reduce((a, b) => a + b, 0) / temps.length - 273.15) : null,
    avgHumidity: hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null,
    weather: pick(l => l.context?.weatherDescription),
    moonPhase: pick(l => l.context?.astroMoonPhase),
    zodiac: pick(l => l.context?.astroWesternZodiac),
  }

  const activeDays = perDayAll.size
  const arcade = computeArcade(lifetimeLogs || logs, now)

  const digest: StoryDigest = {
    period,
    days,
    start: start.toISOString(),
    end: end.toISOString(),
    journalEntries: journal.length,
    totalSignals: userSignals.length,
    activeDays,
    coverage: Math.min(1, Math.round((activeDays / days) * 100) / 100),
    words,
    topTerms,
    moods,
    dominantMood,
    moodTrend,
    highPeak,
    lowPeak,
    spikes: spikes.slice(0, 3),
    silenceGapDays,
    dominantWindow,
    context,
    arcade,
    followUps: [],
  }
  digest.followUps = deriveFollowUps(digest)
  return digest
}

/** Machine-initiated follow-ups: the machine asks first when a pattern shifts. */
export function deriveFollowUps(d: StoryDigest): string[] {
  const out: string[] = []
  if (d.spikes.length > 0) {
    const s = d.spikes[0]
    out.push(`On ${s.day} you wrote ${s.entries} entries — ${s.ratio}× your usual rhythm. What was moving that day?`)
  }
  if (d.moodTrend === 'falling') {
    out.push('Your check-ins have been trending lower. What would make tomorrow 10% lighter?')
  } else if (d.moodTrend === 'rising') {
    out.push('Your check-ins are rising. What changed that you want to keep?')
  }
  if (d.silenceGapDays >= 3 && d.days > 1) {
    out.push(`There was a ${d.silenceGapDays}-day silence in this ${d.period}. Was that rest or distance?`)
  }
  if (d.lowPeak && d.lowPeak.valence <= -1) {
    out.push(`${d.lowPeak.day} read as your lowest point. Is it still with you?`)
  }
  return out.slice(0, 3)
}

// ─── Renderers ──────────────────────────────────────────────────────────────

function pad(label: string): string {
  return (label + '                ').slice(0, 16)
}

/** Structured, prompt-ready block (also used as the /story header in the Log). */
export function renderDigestBlock(d: StoryDigest): string {
  const lines = [
    `${pad('PERIOD')}${d.period.toUpperCase()} · ${d.days}D · ${d.start.slice(0, 10)} → ${d.end.slice(0, 10)}`,
    `${pad('ENTRIES')}${d.journalEntries} LOG · ${d.totalSignals} SIGNALS · ${d.words} WORDS`,
    `${pad('COVERAGE')}${d.activeDays}/${d.days} DAYS (${Math.round(d.coverage * 100)}%)`,
  ]
  if (d.dominantMood) lines.push(`${pad('MOOD')}${d.dominantMood.toUpperCase()} · TREND ${d.moodTrend.toUpperCase()}`)
  if (d.topTerms.length) lines.push(`${pad('THREADS')}${d.topTerms.slice(0, 5).join(' · ')}`)
  if (d.highPeak) lines.push(`${pad('HIGH PEAK')}${d.highPeak.day}${d.highPeak.mood ? ' · ' + d.highPeak.mood.toUpperCase() : ''}`)
  if (d.lowPeak) lines.push(`${pad('LOW PEAK')}${d.lowPeak.day}${d.lowPeak.mood ? ' · ' + d.lowPeak.mood.toUpperCase() : ''}`)
  if (d.spikes.length) lines.push(`${pad('SPIKE')}${d.spikes[0].day} · ${d.spikes[0].ratio}× BASELINE`)
  if (d.silenceGapDays >= 2) lines.push(`${pad('SILENCE')}${d.silenceGapDays}D LONGEST GAP`)
  const ctx = [
    d.context.city,
    d.context.avgTempC !== null ? `${d.context.avgTempC}°C` : null,
    d.context.avgHumidity !== null ? `${d.context.avgHumidity}%` : null,
    d.context.weather,
  ].filter(Boolean)
  if (ctx.length) lines.push(`${pad('FIELD')}${ctx.join(' · ').toUpperCase()}`)
  const sky = [d.context.moonPhase, d.context.zodiac].filter(Boolean)
  if (sky.length) lines.push(`${pad('SKY')}${sky.join(' · ').toUpperCase()}`)
  if (d.dominantWindow) lines.push(`${pad('RHYTHM')}${d.dominantWindow} WRITER`)
  const a = d.arcade
  lines.push(`${pad('ARCADE')}${a.glyph} LVL ${a.level} ${a.rank} · ${a.xp} XP · +${a.xpToNext} TO NEXT`)
  if (a.streakDays > 0) lines.push(`${pad('STREAK')}${a.streakDays}D · COMBO ×${a.comboMultiplier}`)
  return lines.join('\n')
}

/** Deterministic story when the AI vendor is unavailable. Never empty. */
export function renderFallbackStory(d: StoryDigest): string {
  const span = d.period === 'day' ? 'today' : `this ${d.period}`
  if (d.totalSignals === 0) {
    return `Nothing was recorded ${span}. The field stayed quiet, and quiet is data too. One line is enough to begin the next chapter.`
  }
  const parts: string[] = []
  parts.push(
    `${span[0].toUpperCase()}${span.slice(1)} you left ${d.journalEntries} log ${d.journalEntries === 1 ? 'entry' : 'entries'} across ${d.activeDays} ${d.activeDays === 1 ? 'day' : 'days'}` +
    (d.context.city ? `, mostly from ${d.context.city}` : '') +
    (d.context.avgTempC !== null ? ` at around ${d.context.avgTempC}°C` : '') + '.'
  )
  if (d.topTerms.length) parts.push(`The threads that kept returning: ${d.topTerms.slice(0, 3).join(', ')}.`)
  if (d.dominantMood) parts.push(`You checked in most often as ${d.dominantMood}, and the trend was ${d.moodTrend === 'unknown' ? 'unclear' : d.moodTrend}.`)
  if (d.highPeak && d.highPeak.excerpt) parts.push(`The high point came on ${d.highPeak.day}: "${d.highPeak.excerpt}"`)
  if (d.lowPeak && d.lowPeak.excerpt) parts.push(`The low point came on ${d.lowPeak.day}: "${d.lowPeak.excerpt}"`)
  if (d.arcade.streakDays > 1) parts.push(`A ${d.arcade.streakDays}-day rhythm is holding.`)
  parts.push(d.followUps[0] || 'Keep writing — the pattern sharpens with every entry.')
  return parts.join(' ')
}
