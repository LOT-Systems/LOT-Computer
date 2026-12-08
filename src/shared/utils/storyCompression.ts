/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOT® STORY COMPRESSION — Log → Compression Packet → Narrative
 *
 * Pure module (no DB, no network, no DOM). Shared by the server /story
 * route and by anything that wants a deterministic read of a person's
 * Log over a time window.
 *
 * Pipeline position:
 *   LOT User data (Log entries + context meta-data)
 *     → compressLogs()            ← THIS MODULE (deterministic pre-compression)
 *     → Quantum Intent Engine     (state / index supplied by client)
 *     → AI vendor (Together AI)   (narrative rendering of the packet)
 *     → generated_story log       (persisted, feeds the next loop)
 *
 * The packet is what makes the story *compressed*: the AI never sees
 * the raw Log, only a bounded, structured digest of the window with its
 * high and low peaks already surfaced. If the AI vendor is down, the
 * packet alone renders a deterministic fallback story.
 *
 * Also hosts the LOG ARCADE — the gamified evolution layer of the Log.
 * Self-care first: XP rewards presence and continuity, never volume
 * spam (per-day XP is capped) and never punishes a missed day beyond
 * resetting the streak counter.
 */

// ─── Types ──────────────────────────────────────────────────────────────

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

/** Minimal Log shape this module needs — compatible with the Log model. */
export interface CompressibleLog {
  text?: string | null
  event: string
  createdAt: Date | string
  context?: {
    temperature?: number | null
    humidity?: number | null
    weatherDescription?: string | null
    city?: string | null
    country?: string | null
    astroMoonPhase?: string | null
    astroWesternZodiac?: string | null
    [key: string]: any
  } | null
  metadata?: Record<string, any> | null
}

export interface PeakEntry {
  text: string
  valence: number
  at: string // ISO
  weather: string | null
  place: string | null
}

export interface CompressionPacket {
  scope: StoryScope
  windowStart: string
  windowEnd: string
  entries: number
  words: number
  activeDays: number
  windowDays: number
  /** Entries in the previous window of equal length — for spike detection. */
  previousEntries: number
  /** 'spike' | 'drop' | 'steady' | 'first' — pattern change vs previous window. */
  rhythmShift: 'spike' | 'drop' | 'steady' | 'first'
  dominantDaypart: 'night' | 'morning' | 'afternoon' | 'evening' | null
  daypartCounts: Record<'night' | 'morning' | 'afternoon' | 'evening', number>
  moods: Record<string, number>
  dominantMood: string | null
  themes: string[]
  avgValence: number
  highPeak: PeakEntry | null
  lowPeak: PeakEntry | null
  places: string[]
  tempRangeC: [number, number] | null
  dominantSky: string | null
  dominantMoonPhase: string | null
  selfCareActions: number
}

// ─── Scope parsing ──────────────────────────────────────────────────────

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', today: 'day', d: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Reads `/story <scope>` from free text. Returns the scope and the text
 * with the command removed. Default scope is `week` — enough signal
 * for a narrative arc, short enough to stay intimate.
 */
export function parseStoryCommand(text: string): { scope: StoryScope; rest: string } {
  const src = text || ''
  const m = src.match(/(^|\s)\/story(?:\s+([a-z0-9]+))?/i)
  let scope: StoryScope = 'week'
  let rest = src
  if (m) {
    const arg = (m[2] || '').toLowerCase()
    if (arg && SCOPE_ALIASES[arg]) {
      scope = SCOPE_ALIASES[arg]
      rest = src.replace(m[0], ' ')
    } else {
      rest = src.replace(/(^|\s)\/story/i, ' ')
    }
  }
  rest = rest.replace(/📖/g, '').replace(/\s+/g, ' ').trim()
  return { scope, rest }
}

export function scopeDays(scope: StoryScope): number {
  switch (scope) {
    case 'day': return 1
    case 'week': return 7
    case 'month': return 30
    case 'year': return 365
  }
}

// ─── Valence (lexical, bilingual-lite, deterministic) ───────────────────

const POSITIVE = [
  'good', 'great', 'calm', 'peace', 'peaceful', 'grateful', 'gratitude', 'love', 'loved',
  'happy', 'joy', 'light', 'rested', 'energy', 'energized', 'clear', 'clarity', 'beautiful',
  'win', 'proud', 'strong', 'hope', 'hopeful', 'content', 'fulfilled', 'excited', 'laugh',
  'walk', 'sun', 'sunny', 'slept', 'breathe', 'meditated', 'prayed', 'finished', 'shipped',
  'хорошо', 'спокойно', 'радость', 'люблю', 'спасибо',
]
const NEGATIVE = [
  'bad', 'tired', 'exhausted', 'anxious', 'anxiety', 'sad', 'angry', 'stress', 'stressed',
  'overwhelmed', 'lost', 'alone', 'lonely', 'pain', 'sick', 'fear', 'afraid', 'worried',
  'worry', 'cant', "can't", 'insomnia', 'fight', 'broke', 'hurt', 'cry', 'cried', 'heavy',
  'restless', 'uncertain', 'burnout', 'fail', 'failed', 'dark',
  'плохо', 'устал', 'тревога', 'грустно', 'больно',
]
const NEGATORS = ['not', 'no', 'never', "don't", 'dont', 'не']

const MOOD_VALENCE: Record<string, number> = {
  energized: 2, calm: 2, hopeful: 2, fulfilled: 3, grateful: 3, content: 2, peaceful: 3, excited: 2,
  tired: -1, anxious: -2, exhausted: -3, restless: -1, overwhelmed: -3, uncertain: -1,
}

function tokenize(text: string): string[] {
  return (text || '').toLowerCase().match(/[a-zа-яё']+/gi) || []
}

/** Lexical valence in [-5, 5]. Negators flip the next sentiment word. */
export function scoreValence(text: string): number {
  const tokens = tokenize(text)
  let score = 0
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    const flip = i > 0 && NEGATORS.includes(tokens[i - 1]) ? -1 : 1
    if (POSITIVE.includes(t)) score += 1 * flip
    else if (NEGATIVE.includes(t)) score -= 1 * flip
  }
  // Exclamation intensifies whatever direction is present.
  const bangs = ((text || '').match(/!/g) || []).length
  if (score !== 0 && bangs > 0) score += Math.sign(score) * Math.min(bangs, 2) * 0.5
  return Math.max(-5, Math.min(5, score))
}

// ─── Themes ─────────────────────────────────────────────────────────────

const STOPWORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'is', 'are', 'was', 'were', 'be', 'been', 'to', 'of',
  'in', 'on', 'at', 'for', 'with', 'it', 'this', 'that', 'i', 'me', 'my', 'we', 'you', 'he',
  'she', 'they', 'them', 'so', 'just', 'not', 'no', 'do', 'did', 'have', 'has', 'had', 'its',
  "it's", 'im', "i'm", 'am', 'as', 'if', 'then', 'than', 'from', 'by', 'about', 'what', 'all',
  'out', 'up', 'can', 'will', 'would', 'there', 'here', 'more', 'some', 'very', 'really', 'too',
  'today', 'now', 'got', 'get', 'one', 'like', 'also', 'again', 'still', 'into', 'our', 'your',
  'и', 'в', 'не', 'на', 'я', 'что', 'с', 'а', 'как', 'это', 'по', 'но', 'к', 'у', 'так',
])

function topThemes(texts: string[], n = 5): string[] {
  const freq = new Map<string, number>()
  for (const text of texts) {
    // Count a word once per entry: themes are recurrence, not verbosity.
    const seen = new Set(tokenize(text).filter(t => t.length > 3 && !STOPWORDS.has(t)))
    seen.forEach(t => freq.set(t, (freq.get(t) || 0) + 1))
  }
  return Array.from(freq.entries())
    .filter(([, c]) => c >= 2 || texts.length <= 2)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([w]) => w)
}

// ─── Helpers ────────────────────────────────────────────────────────────

const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
const SELF_CARE_EVENTS = new Set([
  'self_care_checkin', 'energy_checkin', 'memory_answer', 'emotional_checkin',
  'breathe', 'self_care_complete',
])

/** Strip slash commands and AI-appended blocks so we only read the human. */
export function humanText(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .split(/\n{2,}(?=📖|🕯️|🕯)/)[0]
    .replace(/(^|\s)\/[a-z][a-z0-9-]*(\s+(day|week|month|year|today))?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function daypartOf(hour: number): 'night' | 'morning' | 'afternoon' | 'evening' {
  if (hour < 5) return 'night'
  if (hour < 12) return 'morning'
  if (hour < 18) return 'afternoon'
  if (hour < 23) return 'evening'
  return 'night'
}

function mode<T extends string>(items: (T | null | undefined)[]): T | null {
  const m = new Map<T, number>()
  for (const i of items) if (i) m.set(i, (m.get(i) || 0) + 1)
  let best: T | null = null
  let bestN = 0
  m.forEach((n, k) => { if (n > bestN) { best = k; bestN = n } })
  return best
}

function toC(f: number): number {
  // Log context stores °F (see toCelsius in #shared/utils).
  return Math.round(((f - 32) * 5) / 9)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

// ─── Compression ────────────────────────────────────────────────────────

/**
 * Compresses a set of logs into a bounded packet for the given scope.
 * `logs` may contain any events and any dates — filtering is internal.
 * `hourOf` lets the caller supply local hours (timezone-aware); defaults
 * to UTC hours so the function stays pure and deterministic.
 */
export function compressLogs(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: Date = new Date(),
  hourOf: (d: Date) => number = d => d.getUTCHours()
): CompressionPacket {
  const days = scopeDays(scope)
  const end = now.getTime()
  const start = end - days * 86_400_000
  const prevStart = start - days * 86_400_000

  const withDate = logs.map(l => ({ l, d: new Date(l.createdAt) }))
  const inWindow = withDate.filter(x => x.d.getTime() > start && x.d.getTime() <= end)
  const prevWindow = withDate.filter(x => x.d.getTime() > prevStart && x.d.getTime() <= start)

  const journal = inWindow
    .filter(x => JOURNAL_EVENTS.has(x.l.event))
    .map(x => ({ ...x, text: humanText(x.l.text) }))
    .filter(x => x.text.length > 0)
  const prevJournalCount = prevWindow
    .filter(x => JOURNAL_EVENTS.has(x.l.event) && humanText(x.l.text).length > 0).length

  const daypartCounts = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  for (const x of journal) daypartCounts[daypartOf(hourOf(x.d))]++
  const dominantDaypart = journal.length
    ? (Object.entries(daypartCounts).sort((a, b) => b[1] - a[1])[0][0] as CompressionPacket['dominantDaypart'])
    : null

  // Moods from emotional check-ins.
  const moods: Record<string, number> = {}
  for (const x of inWindow) {
    if (x.l.event !== 'emotional_checkin') continue
    const s = String(x.l.metadata?.emotionalState || '').toLowerCase()
    if (s) moods[s] = (moods[s] || 0) + 1
  }
  const dominantMood = Object.keys(moods).length
    ? Object.entries(moods).sort((a, b) => b[1] - a[1])[0][0]
    : null

  // Peaks — valence of journal text, nudged by mood check-ins logged the same day.
  const moodByDay = new Map<string, number>()
  for (const x of inWindow) {
    if (x.l.event !== 'emotional_checkin') continue
    const v = MOOD_VALENCE[String(x.l.metadata?.emotionalState || '').toLowerCase()]
    if (v !== undefined) moodByDay.set(dayKey(x.d), (moodByDay.get(dayKey(x.d)) || 0) + v)
  }
  const scored = journal.map(x => {
    const ctx = x.l.context || {}
    const v = scoreValence(x.text) + Math.sign(moodByDay.get(dayKey(x.d)) || 0) * 0.5
    return {
      text: x.text.length > 220 ? x.text.slice(0, 217) + '...' : x.text,
      valence: Math.round(v * 10) / 10,
      at: x.d.toISOString(),
      weather: ctx.weatherDescription || null,
      place: ctx.city || null,
    } as PeakEntry
  })
  const sortedByValence = [...scored].sort((a, b) => b.valence - a.valence || a.at.localeCompare(b.at))
  const highPeak = sortedByValence.length && sortedByValence[0].valence > 0 ? sortedByValence[0] : null
  const lowCandidate = sortedByValence[sortedByValence.length - 1]
  const lowPeak = lowCandidate && lowCandidate.valence < 0 ? lowCandidate : null
  const avgValence = scored.length
    ? Math.round((scored.reduce((s, p) => s + p.valence, 0) / scored.length) * 10) / 10
    : 0

  // Environment context.
  const temps = inWindow
    .map(x => x.l.context?.temperature)
    .filter((t): t is number => typeof t === 'number' && isFinite(t))
    .map(toC)
  const places = Array.from(new Set(inWindow.map(x => x.l.context?.city).filter(Boolean) as string[])).slice(0, 5)

  // Rhythm shift — the "spike or pattern change" detector.
  let rhythmShift: CompressionPacket['rhythmShift'] = 'steady'
  if (prevJournalCount === 0) rhythmShift = journal.length > 0 ? 'first' : 'steady'
  else {
    const ratio = journal.length / prevJournalCount
    if (ratio >= 1.75 && journal.length - prevJournalCount >= 2) rhythmShift = 'spike'
    else if (ratio <= 0.5 && prevJournalCount - journal.length >= 2) rhythmShift = 'drop'
  }

  return {
    scope,
    windowStart: new Date(start).toISOString(),
    windowEnd: now.toISOString(),
    entries: journal.length,
    words: journal.reduce((s, x) => s + tokenize(x.text).length, 0),
    activeDays: new Set(journal.map(x => dayKey(x.d))).size,
    windowDays: days,
    previousEntries: prevJournalCount,
    rhythmShift,
    dominantDaypart,
    daypartCounts,
    moods,
    dominantMood,
    themes: topThemes(journal.map(x => x.text)),
    avgValence,
    highPeak,
    lowPeak,
    places,
    tempRangeC: temps.length ? [Math.min(...temps), Math.max(...temps)] : null,
    dominantSky: mode(inWindow.map(x => x.l.context?.weatherDescription?.toLowerCase() || null)),
    dominantMoonPhase: mode(inWindow.map(x => x.l.context?.astroMoonPhase || null)),
    selfCareActions: inWindow.filter(x => SELF_CARE_EVENTS.has(x.l.event)).length,
  }
}

// ─── Rendering ──────────────────────────────────────────────────────────

const pad = (s: string, n = 16) => (s + ' '.repeat(n)).slice(0, n)

/** Terminal-grid header shown above the story in the Log. */
export function renderPacketHeader(p: CompressionPacket): string[] {
  const lines = [
    `${pad('SCOPE')}${p.scope.toUpperCase()} · ${p.windowDays}D`,
    `${pad('ENTRIES')}${p.entries} · ${p.words} WORDS · ${p.activeDays}/${p.windowDays} DAYS`,
    `${pad('RHYTHM')}${p.rhythmShift.toUpperCase()} (PREV ${p.previousEntries})`,
  ]
  if (p.dominantDaypart) lines.push(`${pad('DAYPART')}${p.dominantDaypart.toUpperCase()}`)
  if (p.dominantMood) lines.push(`${pad('MOOD')}${p.dominantMood.toUpperCase()}`)
  if (p.themes.length) lines.push(`${pad('THEMES')}${p.themes.join(' · ').toUpperCase()}`)
  if (p.tempRangeC) lines.push(`${pad('ENV')}${p.tempRangeC[0]}…${p.tempRangeC[1]}°C${p.dominantSky ? ' · ' + p.dominantSky.toUpperCase() : ''}`)
  if (p.dominantMoonPhase) lines.push(`${pad('MOON')}${p.dominantMoonPhase.toUpperCase()}`)
  lines.push(`${pad('PEAKS')}▲ ${p.highPeak ? p.highPeak.valence : '—'}  ▼ ${p.lowPeak ? p.lowPeak.valence : '—'}`)
  return lines
}

/** Bounded data block handed to the AI vendor. Never contains raw Log dumps. */
export function renderPacketForPrompt(p: CompressionPacket): string {
  const peak = (label: string, e: PeakEntry | null) =>
    e ? `${label}: "${e.text}" (${e.at.slice(0, 10)}${e.weather ? ', ' + e.weather : ''}${e.place ? ', ' + e.place : ''})` : `${label}: none detected`
  return [
    `WINDOW: last ${p.windowDays} day(s) — scope ${p.scope.toUpperCase()}`,
    `ENTRIES: ${p.entries} journal entries on ${p.activeDays} of ${p.windowDays} days (previous window: ${p.previousEntries}; rhythm: ${p.rhythmShift})`,
    `DOMINANT TIME OF DAY: ${p.dominantDaypart || 'unknown'}`,
    `MOOD CHECK-INS: ${Object.entries(p.moods).map(([k, v]) => `${k}×${v}`).join(', ') || 'none'}`,
    `RECURRING THEMES: ${p.themes.join(', ') || 'none yet'}`,
    `ENVIRONMENT: ${p.tempRangeC ? `${p.tempRangeC[0]}–${p.tempRangeC[1]}°C` : 'unknown temperature'}${p.dominantSky ? ', mostly ' + p.dominantSky : ''}${p.places.length ? ', in ' + p.places.join(', ') : ''}${p.dominantMoonPhase ? ', moon ' + p.dominantMoonPhase : ''}`,
    `SELF-CARE ACTIONS: ${p.selfCareActions}`,
    `AVERAGE VALENCE: ${p.avgValence} (scale -5..5)`,
    peak('HIGH PEAK', p.highPeak),
    peak('LOW PEAK', p.lowPeak),
  ].join('\n')
}

/** Deterministic story used when the AI vendor is unavailable. */
export function fallbackStory(p: CompressionPacket): string {
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[p.scope]
  if (p.entries === 0) {
    return `The Log is quiet ${span}. Nothing is missing — silence is also a record. When you write, the story begins.`
  }
  const parts: string[] = []
  parts.push(`${span[0].toUpperCase() + span.slice(1)} you wrote ${p.entries} ${p.entries === 1 ? 'entry' : 'entries'} across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}${p.dominantDaypart ? `, mostly in the ${p.dominantDaypart}` : ''}.`)
  if (p.themes.length) parts.push(`What kept returning: ${p.themes.slice(0, 3).join(', ')}.`)
  if (p.rhythmShift === 'spike') parts.push('You wrote more than before — something asked to be said.')
  if (p.rhythmShift === 'drop') parts.push('You wrote less than before — the quiet may be rest, or it may be weight.')
  if (p.highPeak) parts.push(`The high point: "${p.highPeak.text}"`)
  if (p.lowPeak) parts.push(`The low point: "${p.lowPeak.text}"`)
  parts.push(p.avgValence >= 0 ? 'The line holds. Keep it simple.' : 'Be gentle with the next entry.')
  return parts.join(' ')
}

// ─── LOG ARCADE — gamified evolution, self-care calibrated ─────────────

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  xpIntoLevel: number
  xpForNextLevel: number
  streak: number
  longestStreak: number
  totalEntries: number
  activeDays: number
  quests: { id: string; label: string; done: boolean }[]
}

/** Ranks are growth stages, not leaderboards. No one is ever "behind". */
export const ARCADE_RANKS = [
  'SEED', 'SPROUT', 'ROOT', 'STEM', 'LEAF', 'BUD', 'BLOOM', 'GROVE', 'CANOPY', 'FOREST',
]

const XP_PER_ENTRY = 10
const XP_CONTEXT_BONUS = 2   // entry carried weather/place context — a full snapshot
const XP_DEPTH_BONUS = 5     // entry ≥ 40 words — depth over volume
const XP_DAILY_CAP = 60      // anti-grind: presence, not spam
const XP_STREAK_DAY = 5      // per consecutive day, capped at 7 days of bonus

export function levelForXp(xp: number): { level: number; into: number; need: number } {
  // Quadratic curve: level n requires 50·n·(n+1) cumulative XP.
  let level = 0
  while (50 * (level + 1) * (level + 2) <= xp) level++
  const base = 50 * level * (level + 1)
  const next = 50 * (level + 1) * (level + 2)
  return { level, into: xp - base, need: next - base }
}

export function computeArcade(logs: CompressibleLog[], now: Date = new Date()): ArcadeState {
  const journal = logs
    .filter(l => JOURNAL_EVENTS.has(l.event))
    .map(l => ({ l, d: new Date(l.createdAt), text: humanText(l.text) }))
    .filter(x => x.text.length > 0)
    .sort((a, b) => a.d.getTime() - b.d.getTime())

  const perDay = new Map<string, number>()
  for (const x of journal) {
    let gain = XP_PER_ENTRY
    if (x.l.context?.temperature != null || x.l.context?.city) gain += XP_CONTEXT_BONUS
    if (tokenize(x.text).length >= 40) gain += XP_DEPTH_BONUS
    const k = dayKey(x.d)
    perDay.set(k, Math.min(XP_DAILY_CAP, (perDay.get(k) || 0) + gain))
  }

  const days = Array.from(perDay.keys()).sort()
  let xp = 0
  let run = 0
  let longest = 0
  let prev: string | null = null
  for (const k of days) {
    const consecutive = prev && (new Date(k).getTime() - new Date(prev).getTime()) === 86_400_000
    run = consecutive ? run + 1 : 1
    longest = Math.max(longest, run)
    xp += perDay.get(k)! + Math.min(run - 1, 7) * XP_STREAK_DAY
    prev = k
  }

  // Current streak counts only if the last entry was today or yesterday.
  const today = dayKey(now)
  const yesterday = dayKey(new Date(now.getTime() - 86_400_000))
  const streak = prev === today || prev === yesterday ? run : 0

  const { level, into, need } = levelForXp(xp)
  const todayCount = journal.filter(x => dayKey(x.d) === today).length
  const todayDeep = journal.some(x => dayKey(x.d) === today && tokenize(x.text).length >= 40)
  const todayHasContext = journal.some(x => dayKey(x.d) === today && (x.l.context?.temperature != null || x.l.context?.city))

  return {
    xp,
    level,
    rank: ARCADE_RANKS[Math.min(level, ARCADE_RANKS.length - 1)],
    xpIntoLevel: into,
    xpForNextLevel: need,
    streak,
    longestStreak: longest,
    totalEntries: journal.length,
    activeDays: days.length,
    quests: [
      { id: 'presence', label: 'Write one entry today', done: todayCount >= 1 },
      { id: 'depth', label: 'Write one entry of 40+ words', done: todayDeep },
      { id: 'snapshot', label: 'Log with live context (weather/place)', done: todayHasContext },
      { id: 'continuity', label: 'Hold a 3-day streak', done: streak >= 3 },
    ],
  }
}

export function renderArcade(a: ArcadeState): string[] {
  const width = 20
  const filled = a.xpForNextLevel > 0 ? Math.round((a.xpIntoLevel / a.xpForNextLevel) * width) : 0
  const bar = '█'.repeat(filled) + '░'.repeat(width - filled)
  return [
    `${pad('RANK')}${a.rank} · LV ${a.level}`,
    `${pad('XP')}${a.xp}`,
    `${pad('NEXT')}${bar} ${a.xpIntoLevel}/${a.xpForNextLevel}`,
    `${pad('STREAK')}${a.streak}D (LONGEST ${a.longestStreak}D)`,
    `${pad('ENTRIES')}${a.totalEntries} ON ${a.activeDays} DAYS`,
    '',
    'DAILY QUESTS',
    ...a.quests.map(q => `${q.done ? '[x]' : '[ ]'} ${q.label}`),
  ]
}
