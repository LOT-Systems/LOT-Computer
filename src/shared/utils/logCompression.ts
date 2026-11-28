/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * LOG COMPRESSION ENGINE (LCE)
 *
 * Pure, deterministic functions shared by client and server:
 *
 *   1. parseStoryScope()   — "/story week" → 'week'
 *   2. compressLogs()      — raw Log[] for a scope → a compact CompressionPacket
 *                            (counts, mood distribution, high / low peaks,
 *                            busiest day, context ranges). This packet is what
 *                            gets sent to the AI vendor instead of raw text,
 *                            so the vendor only ever sees a bounded summary.
 *   3. computeArcade()     — Log[] → Arcade progression (XP / level / rank)
 *
 * Pipeline position:
 *   LOT user data → [LCE compressLogs] → Quantum Intent Engine context
 *     → AI vendor (Together AI) → generated_story Log (stored)
 *
 * No stores, no DOM, no DB. Safe to unit-test with plain objects.
 */

export type StoryScope = 'day' | 'week' | 'month' | 'year'

export interface StoryScopeSpec {
  scope: StoryScope
  label: string
  windowMs: number
  /** Target word range for the generated story */
  words: [number, number]
  /** Max entries quoted verbatim in the AI packet */
  quoteLimit: number
  /** Max log rows fetched from DB for this scope */
  fetchLimit: number
}

const DAY_MS = 24 * 60 * 60 * 1000

export const STORY_SCOPES: Record<StoryScope, StoryScopeSpec> = {
  day:   { scope: 'day',   label: 'DAY',   windowMs: DAY_MS,       words: [60, 110],  quoteLimit: 6,  fetchLimit: 300 },
  week:  { scope: 'week',  label: 'WEEK',  windowMs: 7 * DAY_MS,   words: [100, 170], quoteLimit: 8,  fetchLimit: 800 },
  month: { scope: 'month', label: 'MONTH', windowMs: 30 * DAY_MS,  words: [150, 230], quoteLimit: 10, fetchLimit: 2000 },
  year:  { scope: 'year',  label: 'YEAR',  windowMs: 365 * DAY_MS, words: [200, 320], quoteLimit: 12, fetchLimit: 5000 },
}

export const DEFAULT_STORY_SCOPE: StoryScope = 'week'

const SCOPE_ALIASES: Record<string, StoryScope> = {
  day: 'day', d: 'day', today: 'day', daily: 'day',
  week: 'week', w: 'week', weekly: 'week',
  month: 'month', m: 'month', monthly: 'month',
  year: 'year', y: 'year', yearly: 'year', annual: 'year',
}

/**
 * Reads the scope argument after "/story". Unknown or missing → default.
 * "/story", "/story week", "/story  M", "/story year and more text"
 */
export function parseStoryScope(text: string): StoryScope {
  if (!text) return DEFAULT_STORY_SCOPE
  const m = text.match(/(?:^|\s)\/story(?:\s+([a-z]+))?/i)
  const arg = m?.[1]?.toLowerCase()
  return (arg && SCOPE_ALIASES[arg]) || DEFAULT_STORY_SCOPE
}

/** Removes the "/story [scope]" command (and 📖) from user text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(\s+(day|d|today|daily|week|w|weekly|month|m|monthly|year|y|yearly|annual)\b)?/gi, '$1')
    .replace(/📖/g, '')
    .trim()
}

// ─── Mood valence ────────────────────────────────────────────────────────────
// +2 high … −2 low. Unknown moods are 0 (neutral) and never form a peak.

export const MOOD_VALENCE: Record<string, number> = {
  energized: 2, excited: 2, fulfilled: 2, grateful: 2, joyful: 2,
  hopeful: 1, calm: 1, content: 1, peaceful: 1, grounded: 1, focused: 1,
  tired: -1, restless: -1, uncertain: -1, scattered: -1,
  anxious: -2, overwhelmed: -2, sad: -2, exhausted: -2, lonely: -2, stressed: -2,
}

export function moodValence(mood: string | null | undefined): number {
  if (!mood) return 0
  return MOOD_VALENCE[mood.toLowerCase().trim()] ?? 0
}

// ─── Packet ──────────────────────────────────────────────────────────────────

/** Minimal Log shape — compatible with both Sequelize rows and client Log */
export interface CompressibleLog {
  id?: string
  text?: string | null
  event: string
  metadata?: Record<string, any> | null
  context?: Record<string, any> | null
  createdAt: Date | string
}

export interface Peak {
  kind: 'high' | 'low'
  date: string // YYYY-MM-DD
  mood: string
  valence: number
  note: string | null
}

export interface CompressionPacket {
  scope: StoryScope
  from: string
  to: string
  journalEntries: number
  journalWords: number
  checkins: number
  selfCareAnswers: number
  activeDays: number
  windowDays: number
  /** activeDays / windowDays, 0–1 */
  coverage: number
  moodCounts: Record<string, number>
  dominantMood: string | null
  /** mean valence of all mood check-ins, −2..+2, null when none */
  meanValence: number | null
  /** 'rising' | 'falling' | 'steady' | null — first half vs second half */
  moodTrend: 'rising' | 'falling' | 'steady' | null
  high: Peak | null
  low: Peak | null
  busiestDay: { date: string; entries: number } | null
  cities: string[]
  tempRangeC: [number, number] | null
  quotes: string[]
  selfCareNotes: string[]
}

/** Events that count as Journal (Log) entries typed by the user */
export const JOURNAL_EVENTS = new Set(['note', 'log_entry', 'journal'])
export const SELF_CARE_EVENTS = new Set(['memory_answer', 'self_care_checkin', 'energy_checkin'])

function toDate(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function fToC(f: number): number {
  return ((f - 32) * 5) / 9
}

/**
 * Strips machine-appended blocks (📖 story, 🕯️ scripture) and slash commands
 * from a journal entry so only the operator's own words reach the packet.
 */
export function cleanJournalText(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .split(/\n{2,}/)
    .filter(par => !/^\s*(📖|🕯️|🕯)/.test(par))
    .join('\n\n')
    .replace(/(^|\s)\/[a-z][a-z-]*(\s+(day|d|today|daily|week|w|weekly|month|m|monthly|year|y|yearly|annual)\b)?/gi, '$1')
    .trim()
}

function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1) + '…' : t
}

/**
 * Compresses the logs inside `scope`'s window (ending at `now`) into a
 * bounded packet. Generated stories are excluded so the loop never feeds on
 * its own output (no recursive drift).
 */
export function compressLogs(
  logs: CompressibleLog[],
  scope: StoryScope,
  now: Date = new Date()
): CompressionPacket {
  const spec = STORY_SCOPES[scope]
  const fromMs = now.getTime() - spec.windowMs
  const inWindow = logs
    .map(l => ({ ...l, _d: toDate(l.createdAt) }))
    .filter(l => !isNaN(l._d.getTime()) && l._d.getTime() >= fromMs && l._d.getTime() <= now.getTime())
    .filter(l => l.event !== 'generated_story')
    .sort((a, b) => a._d.getTime() - b._d.getTime())

  const journal = inWindow
    .filter(l => JOURNAL_EVENTS.has(l.event))
    .map(l => ({ ...l, text: cleanJournalText(l.text) }))
    .filter(l => l.text.length > 0)
  const moods = inWindow.filter(l => l.event === 'emotional_checkin' && l.metadata?.emotionalState)
  const care = inWindow.filter(l => SELF_CARE_EVENTS.has(l.event))

  const days = new Map<string, number>()
  for (const l of inWindow) {
    if (JOURNAL_EVENTS.has(l.event) && !cleanJournalText(l.text)) continue
    const k = dayKey(l._d)
    days.set(k, (days.get(k) || 0) + 1)
  }

  const moodCounts: Record<string, number> = {}
  for (const l of moods) {
    const m = String(l.metadata!.emotionalState).toLowerCase()
    moodCounts[m] = (moodCounts[m] || 0) + 1
  }
  const dominantMood =
    Object.entries(moodCounts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0] ?? null

  const valences = moods.map(l => moodValence(l.metadata!.emotionalState))
  const meanValence = valences.length
    ? Math.round((valences.reduce((s, v) => s + v, 0) / valences.length) * 100) / 100
    : null

  let moodTrend: CompressionPacket['moodTrend'] = null
  if (valences.length >= 4) {
    const half = Math.floor(valences.length / 2)
    const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length
    const delta = avg(valences.slice(half)) - avg(valences.slice(0, half))
    moodTrend = delta > 0.25 ? 'rising' : delta < -0.25 ? 'falling' : 'steady'
  }

  // Peaks — strongest positive / negative check-in. Latest wins ties.
  let high: Peak | null = null
  let low: Peak | null = null
  for (const l of moods) {
    const mood = String(l.metadata!.emotionalState).toLowerCase()
    const v = moodValence(mood)
    const note = (l.metadata?.note as string) || null
    const peak = (kind: 'high' | 'low'): Peak => ({
      kind, date: dayKey(l._d), mood, valence: v, note: note ? clip(note, 120) : null,
    })
    if (v > 0 && (!high || v >= high.valence)) high = peak('high')
    if (v < 0 && (!low || v <= low.valence)) low = peak('low')
  }

  let busiestDay: CompressionPacket['busiestDay'] = null
  days.forEach((entries, date) => {
    if (!busiestDay || entries > busiestDay.entries) busiestDay = { date, entries }
  })

  const cities = Array.from(
    new Set(inWindow.map(l => l.context?.city).filter((c): c is string => typeof c === 'string' && !!c))
  ).slice(0, 5)

  const temps = inWindow
    .map(l => l.context?.temperature)
    .filter((t): t is number => typeof t === 'number' && isFinite(t))
    .map(fToC)
  const tempRangeC: [number, number] | null = temps.length
    ? [Math.round(Math.min(...temps)), Math.round(Math.max(...temps))]
    : null

  // Quotes: spread evenly across the window instead of "latest N" so a year
  // story sees January as well as December.
  const pickSpread = <T,>(arr: T[], n: number): T[] => {
    if (arr.length <= n) return arr
    const step = arr.length / n
    return Array.from({ length: n }, (_, i) => arr[Math.floor(i * step + step / 2)])
  }
  const quotes = pickSpread(journal, spec.quoteLimit).map(l => `[${dayKey(l._d)}] ${clip(l.text || '', 180)}`)

  const selfCareNotes = pickSpread(care, Math.min(6, spec.quoteLimit))
    .map(l => {
      const q = (l.metadata?.question as string) || ''
      const a = (l.metadata?.option as string) || (l.metadata?.answer as string) || ''
      return q && a ? clip(`${q}: ${a}`, 140) : ''
    })
    .filter(Boolean)

  const windowDays = Math.max(1, Math.round(spec.windowMs / DAY_MS))

  return {
    scope,
    from: dayKey(new Date(fromMs)),
    to: dayKey(now),
    journalEntries: journal.length,
    journalWords: journal.reduce((s, l) => s + (l.text || '').split(/\s+/).filter(Boolean).length, 0),
    checkins: moods.length,
    selfCareAnswers: care.length,
    activeDays: days.size,
    windowDays,
    coverage: Math.round((Math.min(days.size, windowDays) / windowDays) * 100) / 100,
    moodCounts,
    dominantMood,
    meanValence,
    moodTrend,
    high,
    low,
    busiestDay,
    cities,
    tempRangeC,
    quotes,
    selfCareNotes,
  }
}

/** Renders a packet as the plain-text block sent to the AI vendor. */
export function formatPacketForPrompt(p: CompressionPacket): string {
  const moods = Object.entries(p.moodCounts).map(([m, c]) => `${m}×${c}`).join(', ') || 'NO DATA'
  const peak = (x: Peak | null) => (x ? `${x.date} ${x.mood.toUpperCase()}${x.note ? ` — "${x.note}"` : ''}` : 'NONE')
  return [
    `WINDOW: ${p.scope.toUpperCase()} (${p.from} → ${p.to})`,
    `ACTIVITY: ${p.journalEntries} journal entries (${p.journalWords} words), ${p.checkins} mood check-ins, ${p.selfCareAnswers} self-care answers, active ${p.activeDays}/${p.windowDays} days`,
    `MOODS: ${moods}${p.dominantMood ? ` — dominant ${p.dominantMood}` : ''}${p.moodTrend ? `, trend ${p.moodTrend}` : ''}`,
    `HIGH PEAK: ${peak(p.high)}`,
    `LOW PEAK: ${peak(p.low)}`,
    p.busiestDay ? `BUSIEST DAY: ${p.busiestDay.date} (${p.busiestDay.entries} records)` : 'BUSIEST DAY: NONE',
    `PLACES: ${p.cities.join(', ') || 'UNKNOWN'}${p.tempRangeC ? ` · ${p.tempRangeC[0]}–${p.tempRangeC[1]}°C` : ''}`,
    '',
    'JOURNAL EXCERPTS (chronological):',
    p.quotes.map(q => `- ${q}`).join('\n') || '- (none)',
    '',
    'SELF-CARE:',
    p.selfCareNotes.map(n => `- ${n}`).join('\n') || '- (none)',
  ].join('\n')
}

/** Terminal-grid header lines shown above the story in the Log. */
export function formatPacketSummary(p: CompressionPacket): string[] {
  const pad = (k: string) => k.padEnd(16)
  const lines = [
    `${pad('STORY')}${p.scope.toUpperCase()} · ${p.from} → ${p.to}`,
    `${pad('ENTRIES')}${p.journalEntries} LOG · ${p.checkins} MOOD · ${p.selfCareAnswers} CARE`,
    `${pad('COVERAGE')}${p.activeDays}/${p.windowDays} DAYS`,
  ]
  if (p.high) lines.push(`${pad('HIGH')}${p.high.date} ${p.high.mood.toUpperCase()}`)
  if (p.low) lines.push(`${pad('LOW')}${p.low.date} ${p.low.mood.toUpperCase()}`)
  if (p.moodTrend) lines.push(`${pad('TREND')}${p.moodTrend.toUpperCase()}`)
  return lines
}

// ─── Arcade evolution ────────────────────────────────────────────────────────
// Self-care, not a slot machine: XP rewards *showing up*, with daily caps so
// volume can't be farmed, and no XP is ever taken away for missed days.

export const ARCADE_XP = {
  journalEntry: 10,
  journalDailyCap: 5,  // entries per day that earn XP
  checkin: 5,
  checkinDailyCap: 3,
  selfCare: 5,
  selfCareDailyCap: 3,
  activeDay: 15,       // any record on a given day
  streakBonusPerDay: 5, // × current streak length, capped
  streakBonusCap: 150,
}

export const ARCADE_RANKS: { level: number; title: string }[] = [
  { level: 1, title: 'INITIATE' },
  { level: 3, title: 'OBSERVER' },
  { level: 5, title: 'KEEPER' },
  { level: 8, title: 'NAVIGATOR' },
  { level: 12, title: 'ARCHIVIST' },
  { level: 17, title: 'CARTOGRAPHER' },
  { level: 23, title: 'SAGE' },
  { level: 30, title: 'ORACLE' },
]

/** Total XP needed to reach `level` (level 1 = 0). Quadratic: 50·(L−1)·L */
export function xpForLevel(level: number): number {
  const l = Math.max(1, Math.floor(level))
  return 50 * (l - 1) * l
}

export function levelForXp(xp: number): number {
  let level = 1
  while (xpForLevel(level + 1) <= xp) level++
  return level
}

export function rankForLevel(level: number): string {
  let title = ARCADE_RANKS[0].title
  for (const r of ARCADE_RANKS) if (level >= r.level) title = r.title
  return title
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  nextRank: string | null
  xpIntoLevel: number
  xpForNext: number
  currentStreak: number
  longestStreak: number
  activeDays: number
  journalEntries: number
}

/**
 * Full-history Arcade progression. `now` is used for the "current streak"
 * (a streak is alive if the last active day is today or yesterday).
 */
export function computeArcade(logs: CompressibleLog[], now: Date = new Date()): ArcadeState {
  const perDay = new Map<string, { j: number; c: number; s: number }>()
  let journalEntries = 0
  for (const l of logs) {
    if (l.event === 'generated_story') continue
    const isJournal = JOURNAL_EVENTS.has(l.event)
    if (isJournal && !cleanJournalText(l.text)) continue
    const d = toDate(l.createdAt)
    if (isNaN(d.getTime())) continue
    const k = dayKey(d)
    const slot = perDay.get(k) || { j: 0, c: 0, s: 0 }
    if (isJournal) { slot.j++; journalEntries++ }
    else if (l.event === 'emotional_checkin') slot.c++
    else if (SELF_CARE_EVENTS.has(l.event)) slot.s++
    else continue // system/generated events don't count as presence
    perDay.set(k, slot)
  }

  const X = ARCADE_XP
  const sortedDays = Array.from(perDay.keys()).sort()
  let xp = 0
  let run = 0
  let longest = 0
  let prev: string | null = null
  for (const k of sortedDays) {
    const s = perDay.get(k)!
    run = prev && dayKey(new Date(new Date(prev).getTime() + DAY_MS)) === k ? run + 1 : 1
    longest = Math.max(longest, run)
    xp += X.activeDay
    xp += Math.min(s.j, X.journalDailyCap) * X.journalEntry
    xp += Math.min(s.c, X.checkinDailyCap) * X.checkin
    xp += Math.min(s.s, X.selfCareDailyCap) * X.selfCare
    xp += Math.min((run - 1) * X.streakBonusPerDay, X.streakBonusCap)
    prev = k
  }

  const today = dayKey(now)
  const yesterday = dayKey(new Date(now.getTime() - DAY_MS))
  const currentStreak = prev === today || prev === yesterday ? run : 0

  const level = levelForXp(xp)
  const rank = rankForLevel(level)
  const next = ARCADE_RANKS.find(r => r.level > level)
  return {
    xp,
    level,
    rank,
    nextRank: next ? `${next.title} @ L${next.level}` : null,
    xpIntoLevel: xp - xpForLevel(level),
    xpForNext: xpForLevel(level + 1) - xpForLevel(level),
    currentStreak,
    longestStreak: longest,
    activeDays: sortedDays.length,
    journalEntries,
  }
}

export function formatArcade(a: ArcadeState): string[] {
  const pad = (k: string) => k.padEnd(16)
  const width = 20
  const filled = a.xpForNext > 0 ? Math.min(width, Math.round((a.xpIntoLevel / a.xpForNext) * width)) : width
  return [
    `${pad('RANK')}${a.rank} · LEVEL ${a.level}`,
    `${pad('XP')}${a.xp}  [${'■'.repeat(filled)}${'·'.repeat(width - filled)}]  ${a.xpIntoLevel}/${a.xpForNext}`,
    `${pad('STREAK')}${a.currentStreak}D (BEST ${a.longestStreak}D)`,
    `${pad('PRESENCE')}${a.activeDays} DAYS · ${a.journalEntries} ENTRIES`,
    `${pad('NEXT RANK')}${a.nextRank || 'MAX RANK HELD'}`,
    '',
    'XP REWARDS PRESENCE, NOT VOLUME. NOTHING IS LOST FOR REST DAYS.',
  ]
}
