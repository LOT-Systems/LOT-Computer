/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® Story Compression — /story [day|week|month|year]
 *
 * Pure, deterministic compression of a user's Log (journal) entries and
 * their context snapshots (time, weather, humidity, city, moon, zodiac)
 * into a StoryDigest. The digest is the "Quantum Intent Engine" stage of
 * the pipeline:
 *
 *   LOT User data → [compressStory] → AI vendor (Together AI) → stored story
 *
 * Doctrine:
 *  - No AI is required to produce a digest. The AI only narrates it.
 *    If the vendor is down, renderDigestNarrative() still tells the story.
 *  - Raw journal text never leaves this module in bulk: only the two peak
 *    excerpts (high / low, ≤140 chars each) and aggregate signals are
 *    passed to the vendor prompt.
 *  - Arcade XP rewards showing up (days, streaks, entries), not volume.
 *    Word count contributes but is capped so nobody is pushed to over-write.
 *
 * No imports — safe for client, server and scripts.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: readonly StoryPeriod[] = ['day', 'week', 'month', 'year']

export const DEFAULT_STORY_PERIOD: StoryPeriod = 'week'

const PERIOD_DAYS: Record<StoryPeriod, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const PERIOD_ALIASES: Record<string, StoryPeriod> = {
  d: 'day', day: 'day', today: 'day', daily: 'day', '24h': 'day',
  w: 'week', week: 'week', weekly: 'week', '7d': 'week',
  m: 'month', month: 'month', monthly: 'month', '30d': 'month',
  y: 'year', year: 'year', yearly: 'year', annual: 'year', '365d': 'year',
}

/**
 * Reads the period argument that follows "/story" in a Log entry.
 * Accepts "/story week", "/story:week", "/story-week", "/story w".
 * Returns DEFAULT_STORY_PERIOD when no (valid) argument is present.
 */
export function parseStoryPeriod(text: string | null | undefined): StoryPeriod {
  if (!text) return DEFAULT_STORY_PERIOD
  const m = text.match(/(?:^|\s)\/story[\s:\-]+([a-z0-9]+)/i)
  if (!m) return DEFAULT_STORY_PERIOD
  return PERIOD_ALIASES[m[1].toLowerCase()] || DEFAULT_STORY_PERIOD
}

/** Removes the "/story [arg]" command and 📖 from a Log entry. */
export function stripStoryCommand(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(/(^|\s)\/story(?:[\s:\-]+(?:d|day|today|daily|24h|w|week|weekly|7d|m|month|monthly|30d|y|year|yearly|annual|365d)\b)?/gi, '$1')
    .replace(/📖/g, '')
    .trim()
}

export function periodWindow(
  period: StoryPeriod,
  now: Date = new Date()
): { start: Date; end: Date; days: number } {
  const days = PERIOD_DAYS[period]
  return {
    start: new Date(now.getTime() - days * 24 * 60 * 60 * 1000),
    end: now,
    days,
  }
}

// ─── Input ─────────────────────────────────────────────────────────────────

export interface StoryEntryContext {
  temperature?: number | null // Kelvin, as stored by getLogContext()
  humidity?: number | null
  weatherDescription?: string | null
  city?: string | null
  date?: string | null // user-local 'YYYY-MM-DD HH:mm:ss'
  astroMoonPhase?: string | null
  astroWesternZodiac?: string | null
  [key: string]: any
}

export interface StoryEntry {
  text?: string | null
  createdAt: Date | string
  event?: string | null
  context?: StoryEntryContext | null
  metadata?: Record<string, any> | null
}

// ─── Output ────────────────────────────────────────────────────────────────

export interface StoryPeak {
  kind: 'high' | 'low'
  score: number
  excerpt: string
  day: string // YYYY-MM-DD (user-local when available)
  hour: number
  city: string | null
  tempC: number | null
  weather: string | null
  moon: string | null
}

export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'night'

export interface ArcadeProgress {
  xp: number
  level: number
  rank: string
  nextLevelXp: number
  progress: number // 0..1 toward next level
}

export interface StoryDigest {
  period: StoryPeriod
  start: string
  end: string
  spanDays: number
  entryCount: number
  wordCount: number
  activeDays: number
  longestStreak: number
  entriesPerActiveDay: number
  peakDay: { day: string; count: number } | null
  spike: boolean
  timeOfDay: Record<TimeOfDay, number>
  dominantTimeOfDay: TimeOfDay | null
  cities: string[]
  avgTempC: number | null
  avgHumidity: number | null
  dominantWeather: string | null
  dominantMoon: string | null
  dominantZodiac: string | null
  moods: string[]
  tone: { avg: number; label: 'bright' | 'steady' | 'heavy' }
  shift: { delta: number; label: 'rising' | 'falling' | 'steady' }
  high: StoryPeak | null
  low: StoryPeak | null
  themes: string[]
  followUp: string | null
  arcade: ArcadeProgress
}

// ─── Lexicon ───────────────────────────────────────────────────────────────
// Deliberately small and self-care oriented. Not a clinical instrument;
// it only ranks entries relative to each other to locate peaks.

const POSITIVE = new Set([
  'calm', 'peace', 'peaceful', 'grateful', 'gratitude', 'happy', 'joy', 'joyful',
  'love', 'loved', 'rested', 'energized', 'energy', 'clear', 'clarity', 'strong',
  'proud', 'light', 'free', 'good', 'great', 'beautiful', 'warm', 'laugh',
  'laughed', 'smile', 'smiled', 'walk', 'sun', 'sunny', 'fresh', 'better',
  'progress', 'done', 'finished', 'win', 'won', 'hope', 'hopeful', 'inspired',
  'focus', 'focused', 'slept', 'breathe', 'breathing', 'tea', 'ritual', 'kind',
  'friends', 'together', 'excited', 'alive', 'content', 'relaxed', 'balanced',
])

const NEGATIVE = new Set([
  'tired', 'exhausted', 'anxious', 'anxiety', 'stress', 'stressed', 'sad',
  'angry', 'alone', 'lonely', 'lost', 'stuck', 'heavy', 'pain', 'hurt', 'sick',
  'bad', 'worse', 'worst', 'fear', 'afraid', 'worried', 'worry', 'overwhelmed',
  'insomnia', 'sleepless', 'cry', 'cried', 'crying', 'fight', 'argued', 'late',
  'burnout', 'drained', 'empty', 'numb', 'restless', 'headache', 'cold', 'dark',
  'failed', 'fail', 'missed', 'broke', 'broken', 'grief', 'tense', 'frustrated',
])

const NEGATORS = new Set(['not', 'no', 'never', "don't", 'dont', "didn't", 'didnt', "isn't", 'isnt', "wasn't", 'wasnt'])

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'to', 'of', 'in', 'on', 'at', 'for',
  'with', 'is', 'it', 'its', "it's", 'i', 'me', 'my', 'we', 'our', 'you', 'your',
  'was', 'were', 'be', 'been', 'am', 'are', 'this', 'that', 'so', 'just', 'very',
  'from', 'as', 'have', 'has', 'had', 'do', 'did', 'not', 'no', 'all', 'some',
  'today', 'then', 'now', 'there', 'here', 'what', 'when', 'about', 'into', 'out',
  'up', 'down', 'too', 'also', 'again', 'still', 'more', 'much', 'can', 'will',
  'would', 'could', 'should', 'get', 'got', 'like', 'really', 'one', 'day',
  'im', "i'm", 'dont', "don't", 'feel', 'felt', 'think', 'know', 'they', 'them',
  'he', 'she', 'his', 'her', 'him', 'their', 'if', 'by', 'than', 'after', 'before',
])

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .split(/[^a-z'\u00c0-\u024f]+/i)
    .filter(Boolean)
}

/**
 * Relative valence of a text: positive > 0 > negative.
 * Negators ("not", "never", …) flip the next two tokens within the same
 * clause only — punctuation resets them, so "could not sleep. Overwhelmed"
 * still reads "overwhelmed" as negative.
 */
export function scoreText(text: string): number {
  const clauses = text.split(/[.!?;,\n]+/)
  let total = 0
  let raw = 0
  for (const clause of clauses) {
    const tokens = tokenize(clause)
    total += tokens.length
    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i]
      let v = POSITIVE.has(t) ? 1 : NEGATIVE.has(t) ? -1 : 0
      if (v !== 0) {
        const prev = tokens[i - 1]
        const prev2 = tokens[i - 2]
        if ((prev && NEGATORS.has(prev)) || (prev2 && NEGATORS.has(prev2))) v = -v
        raw += v
      }
    }
  }
  if (total === 0) return 0
  const exclaim = (text.match(/!/g) || []).length
  raw += Math.min(exclaim, 3) * 0.25 * Math.sign(raw || 1)
  // Floor the length at 6 tokens so two-word entries cannot dominate peaks.
  return Math.round((raw / Math.sqrt(Math.max(total, 6))) * 1000) / 1000
}

const MOOD_VALENCE: Record<string, number> = {
  energized: 1, calm: 0.8, grateful: 1, happy: 1, content: 0.7, peaceful: 0.8,
  hopeful: 0.6, focused: 0.5, tired: -0.5, anxious: -0.8, stressed: -0.8,
  sad: -0.9, overwhelmed: -1, exhausted: -0.8, lonely: -0.8, irritated: -0.6,
}

// ─── Arcade ────────────────────────────────────────────────────────────────

export const ARCADE_RANKS = [
  'INITIATE', 'SCRIBE', 'CHRONICLER', 'ARCHIVIST', 'LOREKEEPER',
  'NARRATOR', 'ORACLE', 'MYTHWRIGHT',
] as const

/**
 * Narrative XP. Rewards presence, not output:
 *   +10 per entry (max 5 counted per day)
 *   +15 per active day
 *   +5  per day in the longest streak
 *   +1  per 25 words (capped at 40 per day on average)
 *   +20 for naming a low peak (honesty bonus — lows are not penalized)
 */
export function computeArcade(input: {
  cappedEntries: number
  activeDays: number
  longestStreak: number
  wordCount: number
  hasLow: boolean
}): ArcadeProgress {
  const wordXp = Math.min(Math.floor(input.wordCount / 25), Math.max(1, input.activeDays) * 40)
  const xp =
    input.cappedEntries * 10 +
    input.activeDays * 15 +
    input.longestStreak * 5 +
    wordXp +
    (input.hasLow ? 20 : 0)
  // level n requires 50·(n-1)² XP → L1 0, L2 50, L3 200, L4 450, L5 800 …
  const level = Math.floor(Math.sqrt(xp / 50)) + 1
  const floorXp = 50 * (level - 1) ** 2
  const nextLevelXp = 50 * level ** 2
  const progress = Math.max(0, Math.min(1, (xp - floorXp) / (nextLevelXp - floorXp)))
  const rank = ARCADE_RANKS[Math.min(level - 1, ARCADE_RANKS.length - 1)]
  return { xp, level, rank, nextLevelXp, progress: Math.round(progress * 100) / 100 }
}

// ─── Compression ───────────────────────────────────────────────────────────

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function localParts(e: StoryEntry): { day: string; hour: number } {
  const local = e.context?.date
  if (typeof local === 'string' && /^\d{4}-\d{2}-\d{2} \d{2}/.test(local)) {
    return { day: local.slice(0, 10), hour: parseInt(local.slice(11, 13), 10) }
  }
  const d = toDate(e.createdAt)
  return { day: d.toISOString().slice(0, 10), hour: d.getUTCHours() }
}

function timeOfDayOf(hour: number): TimeOfDay {
  if (hour >= 5 && hour < 12) return 'morning'
  if (hour >= 12 && hour < 17) return 'afternoon'
  if (hour >= 17 && hour < 22) return 'evening'
  return 'night'
}

function mode<T extends string>(xs: T[]): T | null {
  if (xs.length === 0) return null
  const counts = new Map<T, number>()
  for (const x of xs) counts.set(x, (counts.get(x) || 0) + 1)
  let best: T | null = null
  let n = 0
  counts.forEach((c, k) => { if (c > n) { n = c; best = k } })
  return best
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function excerptOf(text: string, max = 140): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length <= max ? flat : flat.slice(0, max - 1).trimEnd() + '…'
}

/** Excerpt for inline quoting: trailing sentence punctuation removed. */
function quote(text: string, max: number): string {
  return excerptOf(text, max).replace(/[.!?…,;:\s]+$/u, '')
}

function dayDiff(a: string, b: string): number {
  return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 86400000)
}

/**
 * Removes machine output the Log editor appends to an entry
 * ("\n\n📖 story…", "\n\n🕯️ scripture…") so a story never re-ingests
 * its own previous narration.
 */
export function stripGeneratedTail(text: string): string {
  return text.replace(/\n\n(?:📖|🕯️?) [\s\S]*$/u, '').trim()
}

const GENERATED_PREFIXES = ['📖', '🕯️', '🕯']

/** True for a user-authored journal entry (not a command echo / AI output). */
export function isJournalEntry(e: StoryEntry): boolean {
  if (e.event && e.event !== 'note') return false
  const text = (e.text || '').trim()
  if (text.length < 2) return false
  if (GENERATED_PREFIXES.some(p => text.startsWith(p))) return false
  if (/^\/[a-z]+\s*$/i.test(text)) return false
  return true
}

export function compressStory(
  entries: StoryEntry[],
  period: StoryPeriod = DEFAULT_STORY_PERIOD,
  now: Date = new Date()
): StoryDigest {
  const { start, end, days } = periodWindow(period, now)
  const inWindow = entries.filter(e => {
    const t = toDate(e.createdAt).getTime()
    return t >= start.getTime() && t <= end.getTime()
  })

  const journal = inWindow
    .filter(isJournalEntry)
    .map(e => ({ ...e, text: stripStoryCommand(stripGeneratedTail(e.text || '')) }))
    .filter(e => e.text.length >= 2)
    .sort((a, b) => toDate(a.createdAt).getTime() - toDate(b.createdAt).getTime())

  const moods = inWindow
    .filter(e => e.event === 'emotional_checkin')
    .map(e => String(e.metadata?.emotionalState || '').toLowerCase())
    .filter(Boolean)

  // Per-entry features
  const perDay = new Map<string, number>()
  const timeOfDay: Record<TimeOfDay, number> = { morning: 0, afternoon: 0, evening: 0, night: 0 }
  const temps: number[] = []
  const hums: number[] = []
  const weathers: string[] = []
  const moons: string[] = []
  const zodiacs: string[] = []
  const citySet: string[] = []
  const termFreq = new Map<string, number>()
  let wordCount = 0

  type Scored = { e: (typeof journal)[number]; score: number; day: string; hour: number }
  const scored: Scored[] = []

  for (const e of journal) {
    const { day, hour } = localParts(e)
    perDay.set(day, (perDay.get(day) || 0) + 1)
    timeOfDay[timeOfDayOf(hour)]++
    const ctx = e.context || {}
    if (typeof ctx.temperature === 'number' && ctx.temperature > 0) temps.push(ctx.temperature - 273.15)
    if (typeof ctx.humidity === 'number') hums.push(ctx.humidity)
    if (ctx.weatherDescription) weathers.push(String(ctx.weatherDescription).toLowerCase())
    if (ctx.astroMoonPhase) moons.push(String(ctx.astroMoonPhase))
    if (ctx.astroWesternZodiac) zodiacs.push(String(ctx.astroWesternZodiac))
    if (ctx.city && !citySet.includes(ctx.city)) citySet.push(ctx.city)

    const tokens = tokenize(e.text)
    wordCount += tokens.length
    const seen = new Set<string>()
    for (const t of tokens) {
      if (t.length < 4 || STOPWORDS.has(t) || seen.has(t)) continue
      seen.add(t)
      termFreq.set(t, (termFreq.get(t) || 0) + 1)
    }
    scored.push({ e, score: scoreText(e.text), day, hour })
  }

  // Activity shape
  const daysSorted = Array.from(perDay.keys()).sort()
  let longestStreak = 0
  let run = 0
  for (let i = 0; i < daysSorted.length; i++) {
    run = i > 0 && dayDiff(daysSorted[i - 1], daysSorted[i]) === 1 ? run + 1 : 1
    longestStreak = Math.max(longestStreak, run)
  }
  let peakDay: StoryDigest['peakDay'] = null
  perDay.forEach((count, day) => {
    if (!peakDay || count > peakDay.count) peakDay = { day, count }
  })
  const activeDays = perDay.size
  const entriesPerActiveDay = activeDays ? round1(journal.length / activeDays) : 0
  const pd = peakDay as StoryDigest['peakDay']
  const spike = !!pd && activeDays >= 2 && pd.count >= 3 && pd.count >= 2 * entriesPerActiveDay

  let dominantTimeOfDay: TimeOfDay | null = null
  ;(Object.keys(timeOfDay) as TimeOfDay[]).forEach(k => {
    if (timeOfDay[k] > 0 && (!dominantTimeOfDay || timeOfDay[k] > timeOfDay[dominantTimeOfDay])) dominantTimeOfDay = k
  })

  // Tone: journal valence blended with explicit mood check-ins
  const moodVals = moods.map(m => MOOD_VALENCE[m]).filter((v): v is number => typeof v === 'number')
  const allVals = scored.map(s => s.score).concat(moodVals)
  const avg = allVals.length ? allVals.reduce((a, b) => a + b, 0) / allVals.length : 0
  const toneLabel: StoryDigest['tone']['label'] = avg > 0.15 ? 'bright' : avg < -0.15 ? 'heavy' : 'steady'

  // Shift: second half vs first half of the window (pattern change)
  const half = Math.floor(scored.length / 2)
  let delta = 0
  if (scored.length >= 4) {
    const a = scored.slice(0, half).reduce((s, x) => s + x.score, 0) / half
    const b = scored.slice(half).reduce((s, x) => s + x.score, 0) / (scored.length - half)
    delta = Math.round((b - a) * 1000) / 1000
  }
  const shiftLabel: StoryDigest['shift']['label'] = delta > 0.2 ? 'rising' : delta < -0.2 ? 'falling' : 'steady'

  // Peaks
  const toPeak = (s: Scored, kind: 'high' | 'low'): StoryPeak => ({
    kind,
    score: s.score,
    excerpt: excerptOf(s.e.text),
    day: s.day,
    hour: s.hour,
    city: s.e.context?.city || null,
    tempC: typeof s.e.context?.temperature === 'number' && s.e.context.temperature > 0
      ? Math.round(s.e.context.temperature - 273.15)
      : null,
    weather: s.e.context?.weatherDescription || null,
    moon: s.e.context?.astroMoonPhase || null,
  })
  let high: StoryPeak | null = null
  let low: StoryPeak | null = null
  if (scored.length) {
    const byScore = scored.slice().sort((a, b) => b.score - a.score)
    if (byScore[0].score > 0) high = toPeak(byScore[0], 'high')
    const last = byScore[byScore.length - 1]
    if (last.score < 0) low = toPeak(last, 'low')
  }

  const themes = Array.from(termFreq.entries())
    .filter(([, n]) => n >= 2 || journal.length <= 3)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 5)
    .map(([t]) => t)

  // Follow-up: the machine asks when it sees a low or a spike
  let followUp: string | null = null
  if (low && low.score <= -0.3) {
    followUp = `On ${low.day} you wrote "${quote(low.excerpt, 60)}". How does that sit with you now?`
  } else if (spike && pd) {
    followUp = `${pd.day} carried ${pd.count} entries — more than usual. What was moving that day?`
  } else if (shiftLabel === 'falling') {
    followUp = 'Your recent entries read heavier than earlier ones. What changed?'
  }

  const cappedEntries = Array.from(perDay.values()).reduce((s, n) => s + Math.min(n, 5), 0)
  const arcade = computeArcade({ cappedEntries, activeDays, longestStreak, wordCount, hasLow: !!low })

  return {
    period,
    start: start.toISOString(),
    end: end.toISOString(),
    spanDays: days,
    entryCount: journal.length,
    wordCount,
    activeDays,
    longestStreak,
    entriesPerActiveDay,
    peakDay: pd,
    spike,
    timeOfDay,
    dominantTimeOfDay,
    cities: citySet.slice(0, 5),
    avgTempC: temps.length ? round1(temps.reduce((a, b) => a + b, 0) / temps.length) : null,
    avgHumidity: hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null,
    dominantWeather: mode(weathers),
    dominantMoon: mode(moons),
    dominantZodiac: mode(zodiacs),
    moods: Array.from(new Set(moods)).slice(0, 5),
    tone: { avg: Math.round(avg * 1000) / 1000, label: toneLabel },
    shift: { delta, label: shiftLabel },
    high,
    low,
    themes,
    followUp,
    arcade,
  }
}

// ─── Renderers ─────────────────────────────────────────────────────────────

const PERIOD_NOUN: Record<StoryPeriod, string> = {
  day: 'day', week: 'week', month: 'month', year: 'year',
}

/** Compact, vendor-safe block fed to the AI narrator. */
export function digestToPromptBlock(d: StoryDigest): string {
  const lines = [
    `PERIOD: ${d.period.toUpperCase()} (${d.start.slice(0, 10)} → ${d.end.slice(0, 10)})`,
    `ENTRIES: ${d.entryCount} across ${d.activeDays}/${d.spanDays} days · longest streak ${d.longestStreak}d · ${d.wordCount} words`,
    `RHYTHM: mostly ${d.dominantTimeOfDay || 'unknown'} (m${d.timeOfDay.morning}/a${d.timeOfDay.afternoon}/e${d.timeOfDay.evening}/n${d.timeOfDay.night})`,
    `PLACE: ${d.cities.join(', ') || 'unknown'}`,
    `ENVIRONMENT: ${d.avgTempC !== null ? d.avgTempC + '°C' : '—'} · humidity ${d.avgHumidity !== null ? d.avgHumidity + '%' : '—'} · ${d.dominantWeather || '—'} · moon ${d.dominantMoon || '—'} · zodiac ${d.dominantZodiac || '—'}`,
    `TONE: ${d.tone.label} (${d.tone.avg}) · trend ${d.shift.label} (${d.shift.delta})`,
    `MOODS: ${d.moods.join(', ') || 'none logged'}`,
    `THEMES: ${d.themes.join(', ') || 'none'}`,
    d.spike && d.peakDay ? `SPIKE: ${d.peakDay.day} with ${d.peakDay.count} entries` : 'SPIKE: none',
    d.high ? `HIGH PEAK (${d.high.day}, ${d.high.hour}h${d.high.city ? ', ' + d.high.city : ''}): "${d.high.excerpt}"` : 'HIGH PEAK: none',
    d.low ? `LOW PEAK (${d.low.day}, ${d.low.hour}h${d.low.city ? ', ' + d.low.city : ''}): "${d.low.excerpt}"` : 'LOW PEAK: none',
  ]
  return lines.join('\n')
}

/** Deterministic second-person narrative. Used when the AI vendor is unavailable. */
export function renderDigestNarrative(d: StoryDigest): string {
  const noun = PERIOD_NOUN[d.period]
  if (d.entryCount === 0) {
    return `This ${noun} is still unwritten. The machine is listening — one line is enough to begin.`
  }
  const parts: string[] = []
  const place = d.cities.length ? ` in ${d.cities.slice(0, 2).join(' and ')}` : ''
  const env = d.avgTempC !== null
    ? ` under ${d.dominantWeather ? d.dominantWeather + ' and ' : ''}around ${Math.round(d.avgTempC)}°C`
    : ''
  parts.push(
    `This ${noun} you wrote ${d.entryCount} ${d.entryCount === 1 ? 'entry' : 'entries'} across ${d.activeDays} ${d.activeDays === 1 ? 'day' : 'days'}${place}${env}, mostly in the ${d.dominantTimeOfDay || 'quiet hours'}.`
  )
  if (d.themes.length) parts.push(`What kept returning: ${d.themes.slice(0, 3).join(', ')}.`)
  if (d.high) parts.push(`The high point came on ${d.high.day}: "${quote(d.high.excerpt, 90)}".`)
  if (d.low) parts.push(`The low point, on ${d.low.day}, you named honestly: "${quote(d.low.excerpt, 90)}".`)
  if (d.shift.label === 'rising') parts.push('Your entries grew lighter as the days moved.')
  if (d.shift.label === 'falling') parts.push('Your entries grew heavier toward the end.')
  if (d.longestStreak >= 3) parts.push(`You showed up ${d.longestStreak} days in a row.`)
  parts.push(
    d.tone.label === 'heavy'
      ? 'Nothing here needs fixing tonight. It only needs to be seen.'
      : d.tone.label === 'bright'
        ? 'Keep what is working. Notice it while it is here.'
        : 'Steady is a form of strength.'
  )
  return parts.join(' ')
}

function bar(n: number, max: number, width = 10): string {
  const filled = max > 0 ? Math.round((n / max) * width) : 0
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

/** Terminal-grid header shown above the narrative in the Log. */
export function renderDigestGrid(d: StoryDigest): string {
  const tMax = Math.max(1, ...Object.values(d.timeOfDay))
  const lines = [
    `STORY           ${d.period.toUpperCase()} · ${d.start.slice(0, 10)} → ${d.end.slice(0, 10)}`,
    `ENTRIES         ${d.entryCount} · ${d.activeDays}/${d.spanDays} DAYS · STREAK ${d.longestStreak}D`,
    `TONE            ${d.tone.label.toUpperCase()} · TREND ${d.shift.label.toUpperCase()}`,
    `RHYTHM          AM ${bar(d.timeOfDay.morning, tMax, 4)} PM ${bar(d.timeOfDay.afternoon, tMax, 4)} EV ${bar(d.timeOfDay.evening, tMax, 4)} NT ${bar(d.timeOfDay.night, tMax, 4)}`,
  ]
  if (d.cities.length || d.avgTempC !== null) {
    lines.push(
      `FIELD           ${[d.cities[0], d.avgTempC !== null ? Math.round(d.avgTempC) + '°C' : null, d.avgHumidity !== null ? d.avgHumidity + '%' : null, d.dominantMoon]
        .filter(Boolean).join(' · ').toUpperCase()}`
    )
  }
  if (d.high) lines.push(`▲ HIGH          ${d.high.day}`)
  if (d.low) lines.push(`▼ LOW           ${d.low.day}`)
  if (d.spike && d.peakDay) lines.push(`⚡ SPIKE         ${d.peakDay.day} · ${d.peakDay.count} ENTRIES`)
  lines.push(
    `ARCADE          LV${d.arcade.level} ${d.arcade.rank} · ${d.arcade.xp}/${d.arcade.nextLevelXp} XP ${bar(d.arcade.progress, 1, 8)}`
  )
  return lines.join('\n')
}
