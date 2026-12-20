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
 * Pure, deterministic compression of a user's Log stream into a
 * structured "narrative frame" for a time window (day / week / month /
 * year). The frame is what the AI vendor processor (Together AI) is
 * grounded on, and it is also sufficient on its own to render a
 * deterministic fallback story when the vendor is unreachable.
 *
 *   LOT User data → [SCE: compressNarrative] → QIE prompt → Together AI
 *                                         ↘ fallbackStory (offline path)
 *
 * Doctrine:
 *  - No I/O, no stores, no Date.now() unless `now` is omitted.
 *  - Never trust raw text: slash commands and previously generated
 *    story blocks (📖 …) are stripped so the story never feeds on itself.
 *  - Peaks are surfaced from mood intensity AND context anomalies so the
 *    machine can follow up on "spikes or pattern changes".
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export const STORY_SCOPES: StoryScope[] = ['day', 'week', 'month', 'year']

export const STORY_SCOPE_DAYS: Record<StoryScope, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

/** Minimal log shape — matches both Sequelize rows and client Log type. */
export interface CompressibleLog {
  event: string
  text?: string | null
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
  createdAt: Date | string
}

export type TimeBand = 'night' | 'morning' | 'afternoon' | 'evening'

export interface NarrativePeak {
  kind: 'high' | 'low'
  at: string // ISO
  label: string // short machine label, e.g. "GRATEFUL 9/10"
  excerpt: string | null // nearby journal excerpt, if any
}

export interface ArcadeStanding {
  xp: number
  rank: string
  rankIndex: number
  nextRank: string | null
  xpToNext: number
}

export interface NarrativeFrame {
  scope: StoryScope
  since: string
  until: string
  entries: number // journal entries (event: note/journal)
  words: number
  checkins: number // emotional check-ins
  selfCare: number // memory / self-care / energy answers
  activeDays: number
  streakDays: number // consecutive days with ≥1 journal entry, ending at `until`
  moodCounts: Record<string, number>
  dominantMood: string | null
  moodValence: number | null // −1 … +1, null when no mood data
  timeBands: Record<TimeBand, number>
  dominantBand: TimeBand | null
  avgTempC: number | null
  avgHumidity: number | null
  places: string[] // distinct cities, most frequent first
  moonPhases: string[] // distinct moon phases seen
  peaks: NarrativePeak[]
  excerpts: string[] // cleaned journal excerpts, newest first
  selfCareNotes: string[]
  arcade: ArcadeStanding
}

const JOURNAL_EVENTS = new Set(['note', 'journal', 'log_entry'])
const SELF_CARE_EVENTS = new Set([
  'memory_answer',
  'self_care_checkin',
  'energy_checkin',
  'answer',
])

/** Positive (+1) / negative (−1) / neutral (0) weighting of EmotionalState. */
export const MOOD_VALENCE: Record<string, number> = {
  energized: 1,
  hopeful: 1,
  fulfilled: 1,
  grateful: 1,
  content: 0.6,
  peaceful: 0.8,
  calm: 0.6,
  excited: 0.9,
  uncertain: -0.3,
  tired: -0.4,
  restless: -0.5,
  anxious: -0.8,
  overwhelmed: -0.9,
  exhausted: -1,
}

/**
 * Arcade ladder. XP is earned only by showing up (entries, words,
 * check-ins, streak) — never by "good" moods. A self-care company does
 * not reward feeling better; it rewards attention.
 */
export const ARCADE_RANKS: { name: string; xp: number }[] = [
  { name: 'SIGNAL', xp: 0 },
  { name: 'OBSERVER', xp: 50 },
  { name: 'CARTOGRAPHER', xp: 150 },
  { name: 'NARRATOR', xp: 400 },
  { name: 'CHRONICLER', xp: 900 },
  { name: 'ARCHIVIST', xp: 2000 },
  { name: 'ORACLE', xp: 4500 },
]

export function computeArcade(input: {
  entries: number
  words: number
  checkins: number
  selfCare: number
  streakDays: number
}): ArcadeStanding {
  const xp = Math.round(
    input.entries * 10 +
      Math.min(input.words, 20000) / 25 +
      input.checkins * 5 +
      input.selfCare * 3 +
      input.streakDays * 15
  )
  let rankIndex = 0
  for (let i = 0; i < ARCADE_RANKS.length; i++) {
    if (xp >= ARCADE_RANKS[i].xp) rankIndex = i
  }
  const next = ARCADE_RANKS[rankIndex + 1] || null
  return {
    xp,
    rank: ARCADE_RANKS[rankIndex].name,
    rankIndex,
    nextRank: next ? next.name : null,
    xpToNext: next ? next.xp - xp : 0,
  }
}

/** Strip slash commands, generated story/scripture blocks and whitespace. */
export function cleanJournalText(text: string | null | undefined): string {
  if (!text) return ''
  // Drop everything from the first generated block marker onward —
  // 📖 (story) and 🕯️ (scripture) are appended by the machine.
  const cut = text.search(/📖|🕯️|🕯/)
  const own = cut >= 0 ? text.slice(0, cut) : text
  return own
    .replace(/(^|\s)\/[a-z][a-z0-9_-]*(\s+(day|week|month|year|today))?/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function parseStoryScope(text: string | null | undefined): StoryScope {
  if (!text) return 'week'
  const m = text.match(/\/story\s+(day|today|week|month|year)\b/i)
  if (!m) return 'week'
  const s = m[1].toLowerCase()
  return s === 'today' ? 'day' : (s as StoryScope)
}

function toDate(v: Date | string): Date {
  return v instanceof Date ? v : new Date(v)
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

function bandOf(d: Date): TimeBand {
  const h = d.getHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return h < 22 ? 'evening' : 'night'
}

function argmax(counts: Record<string, number>): string | null {
  let best: string | null = null
  let n = 0
  for (const k of Object.keys(counts)) {
    if (counts[k] > n) {
      best = k
      n = counts[k]
    }
  }
  return best
}

function nearestExcerpt(
  at: Date,
  journal: { at: Date; text: string }[],
  windowMs = 6 * 3600 * 1000
): string | null {
  let best: { d: number; text: string } | null = null
  for (const j of journal) {
    const d = Math.abs(j.at.getTime() - at.getTime())
    if (d <= windowMs && (!best || d < best.d)) best = { d, text: j.text }
  }
  return best ? best.text.slice(0, 140) : null
}

export function compressNarrative(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: Date = new Date()
): NarrativeFrame {
  const sinceMs = now.getTime() - STORY_SCOPE_DAYS[scope] * 86400000
  const inWindow = logs
    .map(l => ({ ...l, at: toDate(l.createdAt) }))
    .filter(l => !isNaN(l.at.getTime()) && l.at.getTime() >= sinceMs && l.at.getTime() <= now.getTime())
    .sort((a, b) => b.at.getTime() - a.at.getTime())

  const journal: { at: Date; text: string }[] = []
  const moodCounts: Record<string, number> = {}
  const timeBands: Record<TimeBand, number> = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  const placeCounts: Record<string, number> = {}
  const moonSet: string[] = []
  const selfCareNotes: string[] = []
  const journalDays = new Set<string>()
  const activeDays = new Set<string>()
  let words = 0
  let checkins = 0
  let selfCare = 0
  let valenceSum = 0
  let valenceN = 0
  let tempSum = 0
  let tempN = 0
  let humSum = 0
  let humN = 0
  const moodPoints: { at: Date; state: string; score: number }[] = []

  for (const l of inWindow) {
    const ctx = l.context || {}
    const meta = l.metadata || {}

    if (JOURNAL_EVENTS.has(l.event)) {
      const text = cleanJournalText(l.text)
      if (!text) continue
      journal.push({ at: l.at, text })
      words += text.split(' ').length
      journalDays.add(dayKey(l.at))
      activeDays.add(dayKey(l.at))
      timeBands[bandOf(l.at)]++
    } else if (l.event === 'emotional_checkin') {
      const state = String(meta.emotionalState || '').toLowerCase()
      if (!state) continue
      checkins++
      activeDays.add(dayKey(l.at))
      moodCounts[state] = (moodCounts[state] || 0) + 1
      const v = MOOD_VALENCE[state]
      if (v !== undefined) {
        const intensity = typeof meta.intensity === 'number' ? meta.intensity : 5
        const score = v * (0.5 + intensity / 20) // intensity 10 → ×1.0, 0 → ×0.5
        valenceSum += v
        valenceN++
        moodPoints.push({ at: l.at, state, score })
      }
    } else if (SELF_CARE_EVENTS.has(l.event)) {
      selfCare++
      activeDays.add(dayKey(l.at))
      const q = String(meta.question || '')
      const a = String(meta.option || meta.answer || '')
      if (q && a && selfCareNotes.length < 8) selfCareNotes.push(`${q.slice(0, 80)}: ${a.slice(0, 60)}`)
    } else {
      continue
    }

    if (typeof ctx.temperature === 'number' && ctx.temperature > 150) {
      tempSum += ctx.temperature - 273.15 // context stores Kelvin
      tempN++
    }
    if (typeof ctx.humidity === 'number') {
      humSum += ctx.humidity
      humN++
    }
    if (ctx.city) placeCounts[ctx.city] = (placeCounts[ctx.city] || 0) + 1
    if (ctx.astroMoonPhase && !moonSet.includes(ctx.astroMoonPhase)) moonSet.push(ctx.astroMoonPhase)
  }

  // Streak — consecutive journal days ending today (or yesterday, so an
  // evening-less morning does not break the chain).
  let streakDays = 0
  const cursor = new Date(now)
  if (!journalDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1)
  while (journalDays.has(dayKey(cursor))) {
    streakDays++
    cursor.setDate(cursor.getDate() - 1)
  }

  // Peaks — strongest positive and negative mood points in the window.
  const peaks: NarrativePeak[] = []
  if (moodPoints.length > 0) {
    const hi = moodPoints.reduce((a, b) => (b.score > a.score ? b : a))
    const lo = moodPoints.reduce((a, b) => (b.score < a.score ? b : a))
    if (hi.score > 0) {
      peaks.push({ kind: 'high', at: hi.at.toISOString(), label: hi.state.toUpperCase(), excerpt: nearestExcerpt(hi.at, journal) })
    }
    if (lo.score < 0 && lo !== hi) {
      peaks.push({ kind: 'low', at: lo.at.toISOString(), label: lo.state.toUpperCase(), excerpt: nearestExcerpt(lo.at, journal) })
    }
  }
  // Volume spike — a day with ≥3× the mean entries is itself a peak.
  if (journal.length >= 4 && journalDays.size >= 2) {
    const perDay: Record<string, { n: number; at: Date }> = {}
    for (const j of journal) {
      const k = dayKey(j.at)
      perDay[k] = perDay[k] || { n: 0, at: j.at }
      perDay[k].n++
    }
    const mean = journal.length / journalDays.size
    const top = Object.values(perDay).reduce((a, b) => (b.n > a.n ? b : a))
    if (top.n >= Math.max(3, mean * 3)) {
      peaks.push({ kind: 'high', at: top.at.toISOString(), label: `VOLUME ${top.n} ENTRIES`, excerpt: nearestExcerpt(top.at, journal) })
    }
  }

  const bandMax = argmax(timeBands as Record<string, number>) as TimeBand | null

  return {
    scope,
    since: new Date(sinceMs).toISOString(),
    until: now.toISOString(),
    entries: journal.length,
    words,
    checkins,
    selfCare,
    activeDays: activeDays.size,
    streakDays,
    moodCounts,
    dominantMood: argmax(moodCounts),
    moodValence: valenceN ? Math.round((valenceSum / valenceN) * 100) / 100 : null,
    timeBands,
    dominantBand: journal.length ? bandMax : null,
    avgTempC: tempN ? Math.round(tempSum / tempN) : null,
    avgHumidity: humN ? Math.round(humSum / humN) : null,
    places: Object.keys(placeCounts).sort((a, b) => placeCounts[b] - placeCounts[a]).slice(0, 5),
    moonPhases: moonSet.slice(0, 4),
    peaks,
    excerpts: journal.slice(0, 12).map(j => j.text.slice(0, 220)),
    selfCareNotes,
    arcade: computeArcade({ entries: journal.length, words, checkins, selfCare, streakDays }),
  }
}

/** Machine-readable data block for the AI vendor prompt. */
export function frameToPromptBlock(f: NarrativeFrame): string {
  const moods = Object.entries(f.moodCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v]) => `${k}×${v}`)
    .join(', ')
  const peaks = f.peaks
    .map(p => `- ${p.kind.toUpperCase()} ${p.at.slice(0, 16).replace('T', ' ')} ${p.label}${p.excerpt ? ` — "${p.excerpt}"` : ''}`)
    .join('\n')
  return [
    `WINDOW: ${f.scope.toUpperCase()} (${f.since.slice(0, 10)} → ${f.until.slice(0, 10)})`,
    `VOLUME: ${f.entries} journal entries, ${f.words} words, ${f.checkins} mood check-ins, ${f.selfCare} self-care answers, ${f.activeDays} active days, streak ${f.streakDays}d`,
    `MOODS: ${moods || 'NO DATA'}${f.moodValence !== null ? ` (valence ${f.moodValence})` : ''}`,
    `RHYTHM: writes mostly in the ${f.dominantBand || 'unknown'} (${Object.entries(f.timeBands).map(([k, v]) => `${k} ${v}`).join(', ')})`,
    `ENVIRONMENT: ${f.avgTempC !== null ? `${f.avgTempC}°C avg` : 'temp unknown'}, ${f.avgHumidity !== null ? `${f.avgHumidity}% humidity` : 'humidity unknown'}, places: ${f.places.join(', ') || 'unknown'}${f.moonPhases.length ? `, moon: ${f.moonPhases.join(' → ')}` : ''}`,
    `PEAKS:\n${peaks || '- none detected'}`,
    `JOURNAL (newest first):\n${f.excerpts.slice(0, 8).map(e => `- ${e}`).join('\n') || '- (none)'}`,
    `SELF-CARE:\n${f.selfCareNotes.slice(0, 5).map(n => `- ${n}`).join('\n') || '- (none)'}`,
  ].join('\n')
}

/** One-line terminal header shown above the story in the Log. */
export function frameHeader(f: NarrativeFrame): string {
  const parts = [
    `${f.scope.toUpperCase()}`,
    `${f.entries} ENTRIES`,
    `${f.activeDays}D ACTIVE`,
  ]
  if (f.streakDays > 1) parts.push(`STREAK ${f.streakDays}D`)
  if (f.dominantMood) parts.push(f.dominantMood.toUpperCase())
  parts.push(`${f.arcade.rank} ${f.arcade.xp}XP`)
  return parts.join(' · ')
}

const SCOPE_WORD: Record<StoryScope, string> = {
  day: 'today',
  week: 'this week',
  month: 'this month',
  year: 'this year',
}

/**
 * Deterministic story — used when the AI vendor is down, or when the
 * window is too thin to justify a vendor call (< 1 entry and < 1 check-in).
 */
export function fallbackStory(f: NarrativeFrame): string {
  const span = SCOPE_WORD[f.scope]
  if (f.entries === 0 && f.checkins === 0 && f.selfCare === 0) {
    return `Nothing recorded ${span} yet. The page is open — one line is enough to begin the record.`
  }
  const s: string[] = []
  s.push(
    `${span.charAt(0).toUpperCase() + span.slice(1)} you came back ${f.activeDays} ${f.activeDays === 1 ? 'day' : 'days'}` +
      (f.entries ? `, leaving ${f.entries} ${f.entries === 1 ? 'entry' : 'entries'}` : '') +
      (f.dominantBand ? `, mostly in the ${f.dominantBand}` : '') +
      '.'
  )
  if (f.places.length || f.avgTempC !== null) {
    s.push(
      `The record holds ${f.places.length ? f.places.slice(0, 2).join(' and ') : 'your surroundings'}` +
        (f.avgTempC !== null ? ` at around ${f.avgTempC}°C` : '') +
        '.'
    )
  }
  if (f.dominantMood) s.push(`The mood that returned most was ${f.dominantMood}.`)
  const hi = f.peaks.find(p => p.kind === 'high')
  const lo = f.peaks.find(p => p.kind === 'low')
  if (hi && lo) s.push(`There was a high (${hi.label.toLowerCase()}) and a low (${lo.label.toLowerCase()}); both belong to the story.`)
  else if (lo) s.push(`There was a low (${lo.label.toLowerCase()}). It is recorded, not judged.`)
  else if (hi) s.push(`There was a high (${hi.label.toLowerCase()}). It is worth remembering what surrounded it.`)
  if (f.streakDays > 1) s.push(`${f.streakDays} days in a row now.`)
  s.push('The record continues with the next line you write.')
  return s.join(' ')
}
