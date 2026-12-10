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
 * Pipeline position:
 *   LOT User data → [SCE capsule] → LOT Quantum Intent Engine → Together AI → stored story
 *
 * Pure, deterministic, dependency-free. Takes the raw Log rows of a user
 * (journal notes + emotional check-ins + self-care answers, each carrying
 * its environment context snapshot) and compresses a time window
 * (day / week / month / year) into a STORY CAPSULE:
 *
 *   - volume        entries, words, active days
 *   - context       temperature range, humidity, cities, sky, moon phase, time-of-day
 *   - peaks         the most intimate HIGH and LOW moments (valence-scored)
 *   - signals       volume spikes + valence pattern shift (follow-up candidates)
 *   - themes        recurring words
 *   - arcade        XP / level / rank — the gamified evolution of the operator
 *
 * The capsule is (a) fed to the AI vendor as a compressed prompt, and
 * (b) rendered on its own as the deterministic fallback story when the
 * vendor is unreachable. Nothing here touches the network, DB or DOM, so
 * client, server and scripts can share it.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

export const SCOPE_MS: Record<StoryScope, number> = {
  day: 24 * 60 * 60 * 1000,
  week: 7 * 24 * 60 * 60 * 1000,
  month: 30 * 24 * 60 * 60 * 1000,
  year: 365 * 24 * 60 * 60 * 1000,
}

/** Minimum journal entries before an adaptive window stops widening. */
export const ADAPTIVE_MIN_ENTRIES = 3

export interface StoryLogInput {
  createdAt: string | Date
  event?: string | null
  text?: string | null
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export interface StoryPeak {
  kind: 'high' | 'low'
  at: string // ISO
  excerpt: string
  valence: number // -1..1
  city: string | null
  tempC: number | null
}

export interface StorySignal {
  code: 'VOLUME_SPIKE' | 'VALENCE_SHIFT_UP' | 'VALENCE_SHIFT_DOWN' | 'SILENCE'
  detail: string
}

export interface ArcadeState {
  windowXp: number
  totalXp: number
  level: number
  rank: string
  nextLevelXp: number
  streakDays: number
}

export interface StoryCapsule {
  scope: StoryScope
  scopeRequested: StoryScope | 'auto'
  since: string
  until: string
  volume: {
    entries: number
    words: number
    activeDays: number
    checkins: number
  }
  context: {
    tempMinC: number | null
    tempMaxC: number | null
    humidityAvg: number | null
    cities: string[]
    sky: string | null
    moon: string | null
    timeOfDay: string | null
  }
  moods: string[]
  valence: number | null // mean, -1..1
  peaks: StoryPeak[]
  signals: StorySignal[]
  themes: string[]
  arcade: ArcadeState
}

// ---------------------------------------------------------------------------
// Scope parsing
// ---------------------------------------------------------------------------

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', d: 'day', today: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Reads the argument after `/story`. `/story week` → 'week'.
 * No (or unknown) argument → 'auto' (adaptive window).
 */
export function parseStoryScope(text: string | null | undefined): StoryScope | 'auto' {
  if (!text) return 'auto'
  const m = /(?:^|\s)\/story(?:\s+([a-z0-9]+))?/i.exec(text)
  if (!m || !m[1]) return 'auto'
  return SCOPE_ALIASES[m[1].toLowerCase()] || 'auto'
}

// ---------------------------------------------------------------------------
// Text hygiene
// ---------------------------------------------------------------------------

/**
 * Strips machine-generated material from a journal note so the engine
 * compresses only the human's words: previous 📖 stories, 🕯️ scripture,
 * slash commands and their echo lines.
 */
export function cleanEntryText(raw: string | null | undefined): string {
  if (!raw) return ''
  return raw
    .split('\n')
    .filter(line => {
      const t = line.trim()
      if (!t) return false
      if (t.startsWith('📖') || t.startsWith('🕯️') || t.startsWith('🕯')) return false
      return true
    })
    .map(line => line.replace(/(^|\s)\/[a-z][a-z0-9-]*(\s+(day|week|month|year|d|w|m|y|today))?\b/gi, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// ---------------------------------------------------------------------------
// Valence (lexical, self-care tuned)
// ---------------------------------------------------------------------------

const POSITIVE = new Set([
  'calm', 'happy', 'grateful', 'gratitude', 'love', 'loved', 'peace', 'peaceful',
  'rested', 'energized', 'energy', 'clear', 'clarity', 'joy', 'joyful', 'good',
  'great', 'proud', 'strong', 'light', 'hopeful', 'hope', 'fulfilled', 'content',
  'excited', 'beautiful', 'better', 'win', 'won', 'progress', 'slept', 'walk',
  'sun', 'sunny', 'laugh', 'laughed', 'focused', 'flow', 'thankful', 'relief',
  'relaxed', 'breakthrough', 'alive', 'free', 'warm', 'kind', 'meditated', 'ran',
])

const NEGATIVE = new Set([
  'tired', 'exhausted', 'anxious', 'anxiety', 'sad', 'angry', 'stress', 'stressed',
  'overwhelmed', 'lonely', 'alone', 'pain', 'hurt', 'sick', 'bad', 'worse',
  'worst', 'fear', 'afraid', 'scared', 'lost', 'stuck', 'restless', 'insomnia',
  'cry', 'cried', 'heavy', 'dark', 'fail', 'failed', 'failure', 'panic', 'burnout',
  'drained', 'numb', 'grief', 'broken', 'uncertain', 'worry', 'worried', 'cold',
  'headache', 'argument', 'fight', 'missed', 'late',
])

const NEGATORS = new Set(['not', 'no', "don't", 'dont', 'never', "isn't", "wasn't", 'without'])

const MOOD_VALENCE: Record<string, number> = {
  energized: 0.8, calm: 0.6, hopeful: 0.6, fulfilled: 0.9, grateful: 0.9,
  content: 0.6, peaceful: 0.7, excited: 0.8,
  tired: -0.4, anxious: -0.7, exhausted: -0.8, restless: -0.4,
  overwhelmed: -0.8, uncertain: -0.3,
}

function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z']+/g) || []
}

/** Lexical valence in -1..1. Returns 0 when no sentiment words are present. */
export function scoreValence(text: string): number {
  const tokens = tokenize(text)
  let pos = 0
  let neg = 0
  for (let i = 0; i < tokens.length; i++) {
    const w = tokens[i]
    const negated = i > 0 && NEGATORS.has(tokens[i - 1])
    if (POSITIVE.has(w)) negated ? neg++ : pos++
    else if (NEGATIVE.has(w)) negated ? pos++ : neg++
  }
  // Exclamation adds intensity to whichever side dominates.
  const bangs = Math.min((text.match(/!/g) || []).length, 3) * 0.25
  if (pos > neg) pos += bangs
  else if (neg > pos) neg += bangs
  const total = pos + neg
  if (total === 0) return 0
  return Math.max(-1, Math.min(1, (pos - neg) / total))
}

// ---------------------------------------------------------------------------
// Themes
// ---------------------------------------------------------------------------

const STOPWORDS = new Set(
  ('the and that this with have from were been they them then than what when where which ' +
    'there their about would could should into just like also very really some more much ' +
    'only over your mine myself today tomorrow yesterday after before because while still ' +
    'again being does doing done going want need feel felt think thought know make made ' +
    'time thing things something everything nothing other another every each here even ' +
    'well back left right first last same such these those through will shall must ' +
    'didn doesn wasn isn aren haven hadn couldn wouldn shouldn')
    .split(/\s+/)
)

export function extractThemes(texts: string[], limit = 5): string[] {
  const freq = new Map<string, number>()
  for (const t of texts) {
    const seen = new Set<string>()
    for (const w of tokenize(t)) {
      const word = w.replace(/'s$/, '').replace(/'/g, '')
      if (word.length < 4 || STOPWORDS.has(word) || seen.has(word)) continue
      seen.add(word)
      freq.set(word, (freq.get(word) || 0) + 1)
    }
  }
  return Array.from(freq.entries())
    .filter(([, n]) => n >= 2 || texts.length <= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([w]) => w)
}

// ---------------------------------------------------------------------------
// Arcade evolution
// ---------------------------------------------------------------------------

export const ARCADE_RANKS: { minLevel: number; rank: string }[] = [
  { minLevel: 1, rank: 'INITIATE' },
  { minLevel: 3, rank: 'OPERATOR' },
  { minLevel: 6, rank: 'NAVIGATOR' },
  { minLevel: 10, rank: 'ARCHIVIST' },
  { minLevel: 15, rank: 'CARTOGRAPHER' },
  { minLevel: 21, rank: 'ORACLE' },
]

/** XP for a single journal entry: presence + depth + context capture. */
export function entryXp(words: number, hasContext: boolean): number {
  return 10 + Math.min(10, Math.floor(words / 20)) + (hasContext ? 2 : 0)
}

/** Level curve: L = floor(sqrt(xp / 50)) + 1  →  L2 at 50xp, L3 at 200xp, L5 at 800xp. */
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 50)) + 1
}

export function xpForLevel(level: number): number {
  return 50 * Math.pow(Math.max(0, level - 1), 2)
}

export function rankForLevel(level: number): string {
  let r = ARCADE_RANKS[0].rank
  for (const tier of ARCADE_RANKS) if (level >= tier.minLevel) r = tier.rank
  return r
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Consecutive UTC days with ≥1 entry, ending today or yesterday. */
export function computeStreak(dates: Date[], now: Date): number {
  const days = new Set(dates.map(dayKey))
  let cursor = new Date(now.getTime())
  if (!days.has(dayKey(cursor))) cursor = new Date(cursor.getTime() - SCOPE_MS.day)
  let streak = 0
  while (days.has(dayKey(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - SCOPE_MS.day)
  }
  return streak
}

// ---------------------------------------------------------------------------
// Compression
// ---------------------------------------------------------------------------

const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
const CHECKIN_EVENTS = new Set(['emotional_checkin'])

interface NormalizedEntry {
  at: Date
  text: string
  words: number
  valence: number
  context: Record<string, any> | null
}

function toDate(v: string | Date): Date {
  return v instanceof Date ? v : new Date(v)
}

function excerpt(text: string, max = 140): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max)
  const sp = cut.lastIndexOf(' ')
  return (sp > max * 0.6 ? cut.slice(0, sp) : cut) + '…'
}

function tempC(ctx: Record<string, any> | null): number | null {
  const t = ctx?.temperature
  if (typeof t !== 'number' || !isFinite(t)) return null
  // Stored in Kelvin across LOT (see toCelsius). Guard against Celsius rows.
  return Math.round(t > 150 ? t - 273.15 : t)
}

function mode(values: (string | null | undefined)[]): string | null {
  const freq = new Map<string, number>()
  for (const v of values) if (v) freq.set(v, (freq.get(v) || 0) + 1)
  let best: string | null = null
  let n = 0
  freq.forEach((c, k) => {
    if (c > n) { best = k; n = c }
  })
  return best
}

function timeBand(d: Date, tz?: string | null): string {
  let h = d.getUTCHours()
  if (tz) {
    try {
      h = parseInt(
        new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: tz }).format(d),
        10
      ) % 24
    } catch {
      /* unknown tz → UTC */
    }
  }
  if (h < 5) return 'NIGHT'
  if (h < 12) return 'MORNING'
  if (h < 17) return 'AFTERNOON'
  if (h < 22) return 'EVENING'
  return 'NIGHT'
}

export interface CompressOptions {
  scope?: StoryScope | 'auto'
  now?: Date
  /** Total journal entries ever (for lifetime XP). Defaults to entries seen. */
  lifetimeEntries?: number
}

/**
 * Compress a user's logs into a StoryCapsule.
 * `logs` may be in any order and may contain any event type.
 */
export function compressStory(logs: StoryLogInput[], opts: CompressOptions = {}): StoryCapsule {
  const now = opts.now || new Date()
  const requested = opts.scope || 'auto'

  const journal: NormalizedEntry[] = []
  const checkins: { at: Date; mood: string }[] = []

  for (const l of logs) {
    const at = toDate(l.createdAt)
    if (isNaN(at.getTime()) || at.getTime() > now.getTime()) continue
    const ev = l.event || ''
    if (JOURNAL_EVENTS.has(ev)) {
      const text = cleanEntryText(l.text)
      if (!text) continue
      journal.push({
        at,
        text,
        words: tokenize(text).length,
        valence: scoreValence(text),
        context: l.context || null,
      })
    } else if (CHECKIN_EVENTS.has(ev)) {
      const mood = String(l.metadata?.emotionalState || '').toLowerCase()
      if (mood) checkins.push({ at, mood })
    }
  }

  // Adaptive window: widen until the story has enough material.
  let scope: StoryScope = requested === 'auto' ? 'day' : requested
  const inWindow = (d: Date, s: StoryScope) => now.getTime() - d.getTime() <= SCOPE_MS[s]
  if (requested === 'auto') {
    for (const s of STORY_SCOPES) {
      scope = s
      if (journal.filter(e => inWindow(e.at, s)).length >= ADAPTIVE_MIN_ENTRIES) break
    }
  }

  const entries = journal.filter(e => inWindow(e.at, scope)).sort((a, b) => a.at.getTime() - b.at.getTime())
  const moods = checkins.filter(c => inWindow(c.at, scope)).sort((a, b) => a.at.getTime() - b.at.getTime())

  // --- context envelope
  const temps = entries.map(e => tempC(e.context)).filter((t): t is number => t !== null)
  const hums = entries
    .map(e => e.context?.humidity)
    .filter((h): h is number => typeof h === 'number' && isFinite(h))
  const cities = Array.from(new Set(entries.map(e => e.context?.city).filter(Boolean) as string[])).slice(0, 5)
  const bands = entries.map(e => timeBand(e.at, e.context?.timeZone))

  // --- valence: blend text valence with check-in moods on the same scale
  const moodVals = moods.map(m => MOOD_VALENCE[m.mood]).filter((v): v is number => typeof v === 'number')
  const scored = entries.filter(e => e.valence !== 0).map(e => e.valence).concat(moodVals)
  const valence = scored.length ? round2(scored.reduce((a, b) => a + b, 0) / scored.length) : null

  // --- peaks
  const peaks: StoryPeak[] = []
  const toPeak = (e: NormalizedEntry, kind: 'high' | 'low'): StoryPeak => ({
    kind,
    at: e.at.toISOString(),
    excerpt: excerpt(e.text),
    valence: round2(e.valence),
    city: e.context?.city || null,
    tempC: tempC(e.context),
  })
  const highs = entries.filter(e => e.valence > 0)
  const lows = entries.filter(e => e.valence < 0)
  if (highs.length) {
    peaks.push(toPeak(highs.reduce((a, b) => (b.valence > a.valence || (b.valence === a.valence && b.words > a.words) ? b : a)), 'high'))
  }
  if (lows.length) {
    peaks.push(toPeak(lows.reduce((a, b) => (b.valence < a.valence || (b.valence === a.valence && b.words > a.words) ? b : a)), 'low'))
  }

  // --- signals (follow-up candidates)
  const signals: StorySignal[] = []
  const perDay = new Map<string, number>()
  entries.forEach(e => perDay.set(dayKey(e.at), (perDay.get(dayKey(e.at)) || 0) + 1))
  if (perDay.size >= 3) {
    const counts = Array.from(perDay.values())
    const mean = counts.reduce((a, b) => a + b, 0) / counts.length
    const sd = Math.sqrt(counts.reduce((a, b) => a + (b - mean) ** 2, 0) / counts.length)
    perDay.forEach((n, d) => {
      if (n >= 3 && n > mean + 2 * sd) signals.push({ code: 'VOLUME_SPIKE', detail: `${n} entries on ${d} (baseline ${round2(mean)})` })
    })
  }
  const valenced = entries.filter(e => e.valence !== 0)
  if (valenced.length >= 4) {
    const mid = Math.floor(valenced.length / 2)
    const avg = (xs: NormalizedEntry[]) => xs.reduce((a, b) => a + b.valence, 0) / xs.length
    const delta = avg(valenced.slice(mid)) - avg(valenced.slice(0, mid))
    if (delta >= 0.4) signals.push({ code: 'VALENCE_SHIFT_UP', detail: `tone lifted by ${round2(delta)}` })
    if (delta <= -0.4) signals.push({ code: 'VALENCE_SHIFT_DOWN', detail: `tone dropped by ${round2(-delta)}` })
  }
  const lastJournal = journal.reduce<Date | null>((a, e) => (!a || e.at > a ? e.at : a), null)
  if (lastJournal && now.getTime() - lastJournal.getTime() > 3 * SCOPE_MS.day) {
    const days = Math.floor((now.getTime() - lastJournal.getTime()) / SCOPE_MS.day)
    signals.push({ code: 'SILENCE', detail: `no journal entry for ${days} days` })
  }

  // --- arcade
  const windowXp = entries.reduce((a, e) => a + entryXp(e.words, !!e.context?.city || typeof e.context?.temperature === 'number'), 0)
  const seenXp = journal.reduce((a, e) => a + entryXp(e.words, !!e.context?.city || typeof e.context?.temperature === 'number'), 0)
  const extra = Math.max(0, (opts.lifetimeEntries || 0) - journal.length) * 10 // unseen history at base XP
  const streakDays = computeStreak(journal.map(e => e.at), now)
  const totalXp = seenXp + extra + streakDays * 5
  const level = levelForXp(totalXp)

  return {
    scope,
    scopeRequested: requested,
    since: new Date(now.getTime() - SCOPE_MS[scope]).toISOString(),
    until: now.toISOString(),
    volume: {
      entries: entries.length,
      words: entries.reduce((a, e) => a + e.words, 0),
      activeDays: perDay.size,
      checkins: moods.length,
    },
    context: {
      tempMinC: temps.length ? Math.min(...temps) : null,
      tempMaxC: temps.length ? Math.max(...temps) : null,
      humidityAvg: hums.length ? Math.round(hums.reduce((a, b) => a + b, 0) / hums.length) : null,
      cities,
      sky: mode(entries.map(e => e.context?.weatherDescription)),
      moon: mode(entries.map(e => e.context?.astroMoonPhase)),
      timeOfDay: mode(bands),
    },
    moods: moods.map(m => m.mood.toUpperCase()).slice(-7),
    valence,
    peaks,
    signals,
    themes: extractThemes(entries.map(e => e.text)),
    arcade: {
      windowXp,
      totalXp,
      level,
      rank: rankForLevel(level),
      nextLevelXp: xpForLevel(level + 1),
      streakDays,
    },
  }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

// ---------------------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------------------

const SCOPE_LABEL: Record<StoryScope, string> = { day: 'DAY', week: 'WEEK', month: 'MONTH', year: 'YEAR' }

/** Terminal-grid header lines — shown above the story in the Log. */
export function renderCapsuleGrid(c: StoryCapsule): string[] {
  const pad = (k: string) => k.padEnd(16, ' ')
  const lines = [
    `${pad('WINDOW')}${SCOPE_LABEL[c.scope]}${c.scopeRequested === 'auto' && c.scope !== 'day' ? ' (AUTO-WIDENED)' : ''}`,
    `${pad('ENTRIES')}${c.volume.entries} · ${c.volume.words} WORDS · ${c.volume.activeDays} DAYS`,
  ]
  const env: string[] = []
  if (c.context.tempMinC !== null) {
    env.push(c.context.tempMinC === c.context.tempMaxC ? `${c.context.tempMinC}°C` : `${c.context.tempMinC}…${c.context.tempMaxC}°C`)
  }
  if (c.context.humidityAvg !== null) env.push(`${c.context.humidityAvg}%`)
  if (c.context.cities.length) env.push(c.context.cities.join(', ').toUpperCase())
  if (env.length) lines.push(`${pad('CONTEXT')}${env.join(' · ')}`)
  if (c.context.moon) lines.push(`${pad('MOON')}${c.context.moon.toUpperCase()}`)
  if (c.themes.length) lines.push(`${pad('THEMES')}${c.themes.join(' · ').toUpperCase()}`)
  for (const s of c.signals) lines.push(`${pad('SIGNAL')}${s.code.replace(/_/g, ' ')} — ${s.detail.toUpperCase()}`)
  lines.push(`${pad('ARCADE')}LVL ${c.arcade.level} ${c.arcade.rank} · +${c.arcade.windowXp} XP · ${c.arcade.totalXp}/${c.arcade.nextLevelXp}`)
  if (c.arcade.streakDays > 1) lines.push(`${pad('STREAK')}${c.arcade.streakDays} DAYS`)
  return lines
}

/** Compressed data block handed to the AI vendor. */
export function renderCapsulePrompt(c: StoryCapsule): string {
  const lines = [
    `WINDOW: last ${c.scope} (${c.since.slice(0, 10)} → ${c.until.slice(0, 10)})`,
    `VOLUME: ${c.volume.entries} journal entries, ${c.volume.words} words, ${c.volume.activeDays} active days, ${c.volume.checkins} mood check-ins`,
    `CONTEXT: temp ${c.context.tempMinC ?? '?'}…${c.context.tempMaxC ?? '?'}°C, humidity ${c.context.humidityAvg ?? '?'}%, places ${c.context.cities.join(', ') || 'unknown'}, sky ${c.context.sky || 'unknown'}, moon ${c.context.moon || 'unknown'}, mostly writes in the ${(c.context.timeOfDay || 'unknown').toLowerCase()}`,
    `MOODS: ${c.moods.join(', ') || 'none recorded'}`,
    `OVERALL TONE: ${c.valence === null ? 'neutral/unknown' : c.valence > 0.2 ? 'leaning light' : c.valence < -0.2 ? 'leaning heavy' : 'mixed'}`,
    `THEMES: ${c.themes.join(', ') || 'none'}`,
  ]
  for (const p of c.peaks) {
    lines.push(`${p.kind === 'high' ? 'HIGH PEAK' : 'LOW PEAK'} (${p.at.slice(0, 10)}${p.city ? `, ${p.city}` : ''}): "${p.excerpt}"`)
  }
  for (const s of c.signals) lines.push(`SIGNAL: ${s.code} — ${s.detail}`)
  lines.push(`ARCADE: level ${c.arcade.level} ${c.arcade.rank}, ${c.arcade.streakDays}-day streak`)
  return lines.join('\n')
}

/**
 * Deterministic story — used when the AI vendor is unreachable, so /story
 * never answers with an empty placeholder. Second person, quiet tone.
 */
export function renderFallbackStory(c: StoryCapsule): string {
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[c.scope]
  if (c.volume.entries === 0) {
    return `The ${c.scope} is still unwritten. Nothing has been logged ${span} — the system is listening, not asking.`
  }
  const parts: string[] = []
  const place = c.context.cities.length ? ` from ${c.context.cities.slice(0, 2).join(' and ')}` : ''
  parts.push(
    `${capitalize(span)} you wrote ${c.volume.entries} ${c.volume.entries === 1 ? 'entry' : 'entries'}${place}, ` +
      `mostly in the ${(c.context.timeOfDay || 'day').toLowerCase()}.`
  )
  if (c.themes.length) parts.push(`You kept returning to ${listify(c.themes.slice(0, 3))}.`)
  const high = c.peaks.find(p => p.kind === 'high')
  const low = c.peaks.find(p => p.kind === 'low')
  if (high) parts.push(`The light point: "${high.excerpt}"`)
  if (low) parts.push(`The heavy point: "${low.excerpt}"`)
  const shift = c.signals.find(s => s.code.startsWith('VALENCE_SHIFT'))
  if (shift) parts.push(shift.code === 'VALENCE_SHIFT_UP' ? 'The tone lifted as the days went on.' : 'The tone grew heavier toward the end — worth a slower evening.')
  parts.push(c.arcade.streakDays > 1 ? `${c.arcade.streakDays} days in a row. The record keeps you.` : 'Each entry is one more coordinate on your map.')
  return parts.join(' ')
}

function capitalize(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

function listify(xs: string[]): string {
  if (xs.length <= 1) return xs.join('')
  return `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`
}
