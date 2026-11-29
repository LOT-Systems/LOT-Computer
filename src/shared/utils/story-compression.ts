/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * STORY COMPRESSION ENGINE (SCE) — v1
 *
 * Pure, deterministic compression of a user's Log (Journal) entries and their
 * context meta-data into a "Compression Packet". The packet is:
 *
 *   1. the input handed to the AI vendor processor (Together AI) by /story,
 *   2. the deterministic fallback story when the vendor is unavailable,
 *   3. the source of spike / pattern-change signals the machine may later
 *      follow up on (passive AI — the machine asks, the user never prompts).
 *
 * Pipeline position:
 *   LOT User data → [SCE packet] → Quantum Intent Engine state → Together AI → stored story log
 *
 * Rules: no DOM, no stores, no I/O, no Date.now() inside (callers pass `now`).
 * Shared by client (preview / tests) and server (/api/story).
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: Record<StoryPeriod, { days: number; label: string }> = {
  day: { days: 1, label: 'DAY' },
  week: { days: 7, label: 'WEEK' },
  month: { days: 30, label: 'MONTH' },
  year: { days: 365, label: 'YEAR' },
}

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  d: 'day', day: 'day', today: 'day', '24h': 'day',
  w: 'week', week: 'week', '7d': 'week',
  m: 'month', month: 'month', '30d': 'month',
  y: 'year', year: 'year', '365d': 'year',
}

/** Minimal entry shape — compatible with `Log` from #shared/types. */
export interface CompressibleEntry {
  text: string | null
  event: string
  createdAt: Date | string
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export type PeakKind = 'high' | 'low'

export interface StoryPeak {
  kind: PeakKind
  score: number
  date: string // YYYY-MM-DD
  excerpt: string
  city: string | null
}

export interface PatternSignal {
  /** spike = activity burst vs. baseline · drop = sharp decline · shift = mood polarity change */
  kind: 'spike' | 'drop' | 'shift'
  detail: string
}

export interface ArcadeRank {
  level: number
  title: string
  xp: number
  xpIntoLevel: number
  xpForNext: number
  streakDays: number
  bar: string // ASCII progress, e.g. ▓▓▓▓░░░░░░
}

export interface CompressionPacket {
  period: StoryPeriod
  from: string
  to: string
  entryCount: number
  activeDays: number
  totalWords: number
  avgWordsPerEntry: number
  dominantTimeOfDay: TimeOfDay | null
  timeOfDay: Record<TimeOfDay, number>
  cities: string[]
  avgTempC: number | null
  avgHumidity: number | null
  weather: string[]
  moonPhases: string[]
  moods: Record<string, number>
  keywords: string[]
  sentiment: number // -1..1 mean polarity across entries
  peaks: StoryPeak[]
  signals: PatternSignal[]
  arcade: ArcadeRank
}

export type TimeOfDay = 'dawn' | 'morning' | 'afternoon' | 'evening' | 'night'

/** Events that count as a user-authored Journal entry. `note` is canonical. */
export const JOURNAL_EVENTS = ['note', 'log_entry', 'journal'] as const

/** Blocks appended by Log commands (📖 story, 🕯️ prayer) are not user signal. */
const GENERATED_LINE = /^\s*(📖|🕯️|🕯)/

/** Slash commands are instructions, not narrative. */
const SLASH_TOKEN = /(^|\s)\/[a-z][a-z0-9-]*(\s+(day|week|month|year|today|d|w|m|y|24h|7d|30d|365d))?\b/gi

// ─── period parsing ──────────────────────────────────────────────────────────

/**
 * Parses `/story`, `/story week`, `/story m`, `/story 30d`. Defaults to `week`.
 */
export function parseStoryPeriod(text: string): StoryPeriod {
  const m = (text || '').toLowerCase().match(/(?:^|\s)\/story(?:\s+([a-z0-9]+))?/)
  const arg = m?.[1]
  return (arg && PERIOD_ALIASES[arg]) || 'week'
}

export function isStoryPeriod(x: unknown): x is StoryPeriod {
  return typeof x === 'string' && x in STORY_PERIODS
}

// ─── text utilities ──────────────────────────────────────────────────────────

/** Strip generated lines and slash commands; return the user's own words. */
export function cleanEntryText(text: string | null | undefined): string {
  if (!text) return ''
  // Generated blocks (📖 story, 🕯️ scripture) are appended to the end of an
  // entry and may span several paragraphs — drop from the first marker on.
  const lines = text.split('\n')
  const cut = lines.findIndex(line => GENERATED_LINE.test(line))
  return (cut === -1 ? lines : lines.slice(0, cut))
    .join('\n')
    .replace(SLASH_TOKEN, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const POSITIVE = [
  'good', 'great', 'happy', 'calm', 'grateful', 'love', 'loved', 'peace', 'peaceful', 'joy',
  'rested', 'strong', 'clear', 'energized', 'energy', 'light', 'beautiful', 'proud', 'win',
  'better', 'best', 'excited', 'alive', 'focused', 'flow', 'thank', 'thanks', 'smile', 'warm',
  'fresh', 'free', 'hope', 'hopeful', 'done', 'finished', 'walk', 'sun', 'sunny', 'tea',
]
const NEGATIVE = [
  'bad', 'tired', 'sad', 'angry', 'anxious', 'anxiety', 'stress', 'stressed', 'worried', 'worry',
  'pain', 'hurt', 'sick', 'lonely', 'alone', 'lost', 'stuck', 'exhausted', 'overwhelmed', 'cry',
  'cried', 'fear', 'afraid', 'heavy', 'dark', 'awful', 'hate', 'fail', 'failed', 'broken',
  'insomnia', 'headache', 'numb', 'drained', 'burnout', 'empty', 'cold', 'rain',
]
const NEGATORS = new Set(['not', "don't", 'dont', 'no', 'never', "isn't", 'isnt', "wasn't", 'wasnt', "can't", 'cant'])
const POS = new Set(POSITIVE)
const NEG = new Set(NEGATIVE)

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'i', 'me', 'my', 'we', 'our', 'you', 'your', 'it', 'its',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'to', 'of', 'in', 'on', 'at', 'for', 'with',
  'this', 'that', 'so', 'just', 'like', 'have', 'has', 'had', 'do', 'did', 'not', 'no', 'today',
  'from', 'as', 'by', 'up', 'out', 'about', 'what', 'all', 'some', 'very', 'then', 'there', 'now',
  'will', 'would', 'can', 'could', 'get', 'got', 'one', 'into', 'more', 'also', 'too', 'than',
  'they', 'them', 'he', 'she', 'his', 'her', 'when', 'how', 'if', 'again', 'still', 'really',
])

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-zÀ-ɏ']+/g) || []
}

/** Lexicon polarity in [-1, 1]. 0 for neutral / empty text. Handles simple negation. */
export function scoreSentiment(text: string): number {
  const tokens = tokenize(text)
  let pos = 0
  let neg = 0
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    const negated = i > 0 && NEGATORS.has(tokens[i - 1])
    if (POS.has(t)) negated ? neg++ : pos++
    else if (NEG.has(t)) negated ? pos++ : neg++
  }
  const total = pos + neg
  return total === 0 ? 0 : Math.round(((pos - neg) / total) * 100) / 100
}

// ─── context helpers ─────────────────────────────────────────────────────────

function toDate(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Hour in the entry's own timezone when known, else UTC. */
function localHour(d: Date, timeZone?: string | null): number {
  if (timeZone) {
    try {
      const h = new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone }).format(d)
      const n = parseInt(h, 10)
      if (!isNaN(n)) return n % 24
    } catch {
      /* invalid tz — fall through */
    }
  }
  return d.getUTCHours()
}

export function timeOfDayFor(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 8) return 'dawn'
  if (hour >= 8 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 22) return 'evening'
  return 'night'
}

/** LogContext.temperature is Kelvin (see toCelsius). Accept Celsius if it already looks like it. */
function toC(temp: unknown): number | null {
  if (typeof temp !== 'number' || !isFinite(temp)) return null
  return temp > 150 ? temp - 273.15 : temp
}

function topN(counts: Map<string, number>, n: number): string[] {
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([k]) => k)
}

function bump(map: Map<string, number>, key: string | null | undefined) {
  if (!key) return
  map.set(key, (map.get(key) || 0) + 1)
}

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null)

// ─── arcade ──────────────────────────────────────────────────────────────────

/**
 * Journal Rank ladder — the Arcade layer of the Log. Self-care framing:
 * ranks reward returning, not volume for its own sake. XP per entry is capped
 * so a single long rant never outranks a steady week.
 */
export const JOURNAL_RANKS = [
  'SIGNAL',      // 1
  'OBSERVER',    // 2
  'SCRIBE',      // 3
  'CARTOGRAPHER',// 4
  'NAVIGATOR',   // 5
  'ARCHIVIST',   // 6
  'CHRONICLER',  // 7
  'ORACLE',      // 8
  'ARCHITECT',   // 9
  'SAGE',        // 10+
] as const

/** XP needed to go from level L to L+1. Gentle quadratic: 50, 100, 150… */
export function xpForLevel(level: number): number {
  return 50 * level
}

/**
 * XP = 10/entry + min(words,100)/10 bonus + 15/active day + 5×streak.
 * Computed over ALL journal entries (lifetime), not only the period.
 */
export function computeArcadeRank(entries: CompressibleEntry[], now: Date): ArcadeRank {
  const journal = entries.filter(e => (JOURNAL_EVENTS as readonly string[]).includes(e.event))
  const days = new Set<string>()
  let xp = 0
  for (const e of journal) {
    const text = cleanEntryText(e.text)
    if (!text) continue
    const words = tokenize(text).length
    xp += 10 + Math.floor(Math.min(words, 100) / 10)
    days.add(dayKey(toDate(e.createdAt)))
  }
  xp += days.size * 15

  // Current streak: consecutive days ending today or yesterday.
  let streak = 0
  const cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
  if (!days.has(dayKey(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1)
  while (days.has(dayKey(cursor))) {
    streak++
    cursor.setUTCDate(cursor.getUTCDate() - 1)
  }
  xp += streak * 5

  let level = 1
  let remaining = xp
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level)
    level++
  }
  const need = xpForLevel(level)
  const filled = Math.round((remaining / need) * 10)
  const title = JOURNAL_RANKS[Math.min(level, JOURNAL_RANKS.length) - 1]
  return {
    level,
    title,
    xp,
    xpIntoLevel: remaining,
    xpForNext: need,
    streakDays: streak,
    bar: '▓'.repeat(filled) + '░'.repeat(10 - filled),
  }
}

// ─── compression ─────────────────────────────────────────────────────────────

/**
 * Compress all entries inside `period` (ending at `now`) into a packet.
 * `entries` may include any Log events; journal + emotional_checkin are used.
 * Pass lifetime entries so arcade rank and baseline signals are accurate.
 */
export function compressEntries(
  entries: CompressibleEntry[],
  period: StoryPeriod,
  now: Date
): CompressionPacket {
  const spanMs = STORY_PERIODS[period].days * 86400000
  const fromMs = now.getTime() - spanMs
  const isJournal = (e: CompressibleEntry) => (JOURNAL_EVENTS as readonly string[]).includes(e.event)

  const inWindow = entries.filter(e => {
    const t = toDate(e.createdAt).getTime()
    return t > fromMs && t <= now.getTime()
  })
  const journal = inWindow
    .filter(isJournal)
    .map(e => ({ e, text: cleanEntryText(e.text), at: toDate(e.createdAt) }))
    .filter(x => x.text.length > 0)
    .sort((a, b) => a.at.getTime() - b.at.getTime())

  const tod: Record<TimeOfDay, number> = { dawn: 0, morning: 0, afternoon: 0, evening: 0, night: 0 }
  const cities = new Map<string, number>()
  const weather = new Map<string, number>()
  const moons = new Map<string, number>()
  const words = new Map<string, number>()
  const days = new Set<string>()
  const temps: number[] = []
  const hums: number[] = []
  const scored: Array<{ score: number; text: string; at: Date; city: string | null }> = []
  let totalWords = 0

  for (const { e, text, at } of journal) {
    const ctx = e.context || {}
    days.add(dayKey(at))
    tod[timeOfDayFor(localHour(at, ctx.timeZone))]++
    bump(cities, ctx.city)
    bump(weather, ctx.weatherDescription ? String(ctx.weatherDescription).toLowerCase() : null)
    bump(moons, ctx.astroMoonPhase)
    const c = toC(ctx.temperature)
    if (c !== null) temps.push(c)
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)

    const tokens = tokenize(text)
    totalWords += tokens.length
    for (const t of tokens) if (t.length > 3 && !STOPWORDS.has(t)) bump(words, t)
    scored.push({ score: scoreSentiment(text), text, at, city: ctx.city || null })
  }

  const moods = new Map<string, number>()
  for (const e of inWindow) {
    if (e.event === 'emotional_checkin') bump(moods, e.metadata?.emotionalState ? String(e.metadata.emotionalState).toLowerCase() : null)
  }

  // Peaks: strongest positive and strongest negative entry (non-zero only).
  const peaks: StoryPeak[] = []
  const excerpt = (t: string) => (t.length > 140 ? t.slice(0, 137).trimEnd() + '…' : t)
  const hi = scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score || b.text.length - a.text.length)[0]
  const lo = scored.filter(s => s.score < 0).sort((a, b) => a.score - b.score || b.text.length - a.text.length)[0]
  if (hi) peaks.push({ kind: 'high', score: hi.score, date: dayKey(hi.at), excerpt: excerpt(hi.text), city: hi.city })
  if (lo) peaks.push({ kind: 'low', score: lo.score, date: dayKey(lo.at), excerpt: excerpt(lo.text), city: lo.city })

  const signals = detectSignals(entries, scored, period, now)
  const todEntries = Object.entries(tod) as Array<[TimeOfDay, number]>
  const dominant = journal.length ? todEntries.sort((a, b) => b[1] - a[1])[0][0] : null
  const meanSentiment = scored.length
    ? Math.round((scored.reduce((a, s) => a + s.score, 0) / scored.length) * 100) / 100
    : 0

  return {
    period,
    from: new Date(fromMs).toISOString(),
    to: now.toISOString(),
    entryCount: journal.length,
    activeDays: days.size,
    totalWords,
    avgWordsPerEntry: journal.length ? Math.round(totalWords / journal.length) : 0,
    dominantTimeOfDay: dominant,
    timeOfDay: tod,
    cities: topN(cities, 3),
    avgTempC: avg(temps),
    avgHumidity: avg(hums),
    weather: topN(weather, 3),
    moonPhases: topN(moons, 2),
    moods: Object.fromEntries(moods),
    keywords: topN(words, 8),
    sentiment: meanSentiment,
    peaks,
    signals,
    arcade: computeArcadeRank(entries, now),
  }
}

/**
 * Spike / drop: compare entries-per-day in this window against the preceding
 * window of equal length (needs ≥3 prior entries to be meaningful).
 * Shift: first-half vs second-half mean sentiment differs by ≥0.6.
 */
function detectSignals(
  all: CompressibleEntry[],
  scored: Array<{ score: number; at: Date }>,
  period: StoryPeriod,
  now: Date
): PatternSignal[] {
  const signals: PatternSignal[] = []
  const span = STORY_PERIODS[period].days * 86400000
  const nowMs = now.getTime()
  const journalCount = (from: number, to: number) =>
    all.filter(e => {
      if (!(JOURNAL_EVENTS as readonly string[]).includes(e.event) || !cleanEntryText(e.text)) return false
      const t = toDate(e.createdAt).getTime()
      return t > from && t <= to
    }).length

  const current = journalCount(nowMs - span, nowMs)
  const prior = journalCount(nowMs - 2 * span, nowMs - span)
  if (prior >= 3) {
    const ratio = current / prior
    if (ratio >= 2) signals.push({ kind: 'spike', detail: `${current} entries vs ${prior} prior ${period} (×${ratio.toFixed(1)})` })
    else if (ratio <= 0.4) signals.push({ kind: 'drop', detail: `${current} entries vs ${prior} prior ${period}` })
  }

  if (scored.length >= 4) {
    const mid = Math.floor(scored.length / 2)
    const mean = (xs: typeof scored) => xs.reduce((a, s) => a + s.score, 0) / xs.length
    const a = mean(scored.slice(0, mid))
    const b = mean(scored.slice(mid))
    if (Math.abs(b - a) >= 0.6) {
      signals.push({ kind: 'shift', detail: `tone ${b > a ? 'lifted' : 'fell'} ${a.toFixed(2)} → ${b.toFixed(2)}` })
    }
  }
  return signals
}

// ─── rendering ───────────────────────────────────────────────────────────────

const fmtTod: Record<TimeOfDay, string> = {
  dawn: 'at dawn', morning: 'in the morning', afternoon: 'in the afternoon', evening: 'in the evening', night: 'at night',
}

/** Terminal header shown above every /story: period, density, rank. */
export function renderPacketHeader(p: CompressionPacket): string {
  const a = p.arcade
  return [
    `STORY · ${STORY_PERIODS[p.period].label} · ${p.entryCount} ENTRIES · ${p.activeDays} DAYS`,
    `RANK ${a.level} ${a.title}  ${a.bar}  ${a.xpIntoLevel}/${a.xpForNext} XP${a.streakDays > 1 ? `  ×${a.streakDays} STREAK` : ''}`,
  ].join('\n')
}

/**
 * Compact, line-oriented packet for the AI vendor prompt. Excerpts are bounded
 * so the prompt stays ~1–3k chars regardless of period length.
 */
export function renderPacketForPrompt(p: CompressionPacket, sampleEntries: string[]): string {
  const lines = [
    `PERIOD: ${p.period} (${p.from.slice(0, 10)} → ${p.to.slice(0, 10)})`,
    `ENTRIES: ${p.entryCount} across ${p.activeDays} active days · ${p.totalWords} words · avg ${p.avgWordsPerEntry}/entry`,
    `WRITES MOSTLY: ${p.dominantTimeOfDay || 'unknown'}`,
    `PLACES: ${p.cities.join(', ') || 'unknown'}`,
    `CLIMATE: ${p.avgTempC !== null ? `${Math.round(p.avgTempC)}°C avg` : 'n/a'}${p.avgHumidity !== null ? ` · ${Math.round(p.avgHumidity)}% humidity` : ''}${p.weather.length ? ` · ${p.weather.join(', ')}` : ''}`,
    `SKY: ${p.moonPhases.join(', ') || 'n/a'}`,
    `MOOD CHECK-INS: ${Object.entries(p.moods).map(([k, v]) => `${k}×${v}`).join(', ') || 'none'}`,
    `RECURRING WORDS: ${p.keywords.join(', ') || 'none'}`,
    `TONE: ${p.sentiment}`,
  ]
  for (const pk of p.peaks) lines.push(`${pk.kind.toUpperCase()} PEAK (${pk.date}${pk.city ? `, ${pk.city}` : ''}): "${pk.excerpt}"`)
  for (const s of p.signals) lines.push(`SIGNAL ${s.kind.toUpperCase()}: ${s.detail}`)
  if (sampleEntries.length) {
    lines.push('ENTRY SAMPLES (chronological):')
    for (const s of sampleEntries) lines.push(`- ${s}`)
  }
  return lines.join('\n')
}

/**
 * Evenly sample up to `n` cleaned journal excerpts across the period so a
 * year-long story is not just the last ten days.
 */
export function sampleEntries(entries: CompressibleEntry[], p: CompressionPacket, n = 12, maxLen = 180): string[] {
  const from = new Date(p.from).getTime()
  const to = new Date(p.to).getTime()
  const pool = entries
    .filter(e => (JOURNAL_EVENTS as readonly string[]).includes(e.event))
    .map(e => ({ at: toDate(e.createdAt), text: cleanEntryText(e.text) }))
    .filter(x => x.text && x.at.getTime() > from && x.at.getTime() <= to)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
  if (pool.length <= n) return pool.map(x => x.text.slice(0, maxLen))
  const step = pool.length / n
  return Array.from({ length: n }, (_, i) => pool[Math.floor(i * step)].text.slice(0, maxLen))
}

/**
 * Deterministic story — used when the AI vendor is unavailable and as a
 * ground-truth reference. Second person, quiet, no pep talk.
 */
export function renderFallbackStory(p: CompressionPacket): string {
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[p.period]
  if (p.entryCount === 0) {
    return `No entries ${span} yet. The Log is open — one line is enough for the machine to begin listening.`
  }
  const parts: string[] = []
  const place = p.cities.length ? ` from ${p.cities.join(', ')}` : ''
  const when = p.dominantTimeOfDay ? `, mostly ${fmtTod[p.dominantTimeOfDay]}` : ''
  parts.push(
    `${capitalize(span)} you wrote ${p.entryCount} ${p.entryCount === 1 ? 'entry' : 'entries'} across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}${place}${when}.`
  )
  if (p.avgTempC !== null) {
    parts.push(`The air averaged ${Math.round(p.avgTempC)}°C${p.weather.length ? ` under ${p.weather[0]}` : ''}.`)
  }
  if (p.keywords.length >= 2) parts.push(`Words that kept returning: ${p.keywords.slice(0, 4).join(', ')}.`)
  const hi = p.peaks.find(x => x.kind === 'high')
  const lo = p.peaks.find(x => x.kind === 'low')
  if (hi) parts.push(`A high point on ${hi.date}: “${hi.excerpt}”`)
  if (lo) parts.push(`A heavier moment on ${lo.date}: “${lo.excerpt}”`)
  const shift = p.signals.find(s => s.kind === 'shift')
  if (shift) parts.push(shift.detail.includes('lifted') ? 'The tone lifted as the days went on.' : 'The tone grew heavier toward the end — worth noticing, not fixing.')
  const spike = p.signals.find(s => s.kind === 'spike')
  if (spike) parts.push('You came back to the Log more often than usual.')
  parts.push(p.arcade.streakDays > 1 ? `${p.arcade.streakDays} days in a row now. The record holds.` : 'The record holds what you gave it.')
  return parts.join(' ')
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
