/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * STORY COMPRESSION ENGINE — LOT® AI / Log `/story`
 *
 * Pipeline position:
 *
 *   LOT User data ──▶ [ THIS MODULE: QIE compression stage ] ──▶ Together AI ──▶ Log(generated_story)
 *
 * Takes the operator's raw records (journal entries, mood check-ins, memory
 * answers, self-care completions, every widget click / context snapshot) for a
 * time horizon (day · week · month · year) and compresses them into a small,
 * deterministic COMPRESSION PACKET:
 *
 *   - record counts per stream
 *   - environment context (cities, temperature range, humidity, sky, moon)
 *   - per-day valence → HIGH PEAK and LOW PEAK days with a representative line
 *   - pattern-change detection vs the previous equal window (spikes / drops)
 *   - follow-up candidates (entries the machine may ask about later)
 *   - Arcade progression (XP, level, rank, streak) — self-care framed
 *
 * The packet is the only thing sent to the AI vendor (never the raw history),
 * which bounds prompt size, keeps the narrative grounded in counted facts, and
 * lets the system produce a deterministic fallback story when the vendor is
 * offline.
 *
 * This module is PURE: no DB, no network, no globals. Everything takes `now`
 * as a parameter so it is fully testable.
 */

import type { Log } from '#shared/types'

// ────────────────────────────────────────────────────────────────────────────
// Horizons
// ────────────────────────────────────────────────────────────────────────────

export type StoryHorizon = 'day' | 'week' | 'month' | 'year'

export const STORY_HORIZONS: StoryHorizon[] = ['day', 'week', 'month', 'year']

const DAY_MS = 24 * 60 * 60 * 1000

export const HORIZON_DAYS: Record<StoryHorizon, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

const HORIZON_ALIASES: Record<string, StoryHorizon> = {
  d: 'day', day: 'day', today: 'day', daily: 'day', '24h': 'day',
  w: 'week', week: 'week', weekly: 'week', '7d': 'week',
  m: 'month', month: 'month', monthly: 'month', '30d': 'month',
  y: 'year', year: 'year', yearly: 'year', annual: 'year', '365d': 'year',
}

/** Normalise any user-supplied horizon token. Unknown / empty → 'day'. */
export function normalizeHorizon(input: unknown): StoryHorizon {
  if (typeof input !== 'string') return 'day'
  return HORIZON_ALIASES[input.trim().toLowerCase()] || 'day'
}

/** Extract the horizon from free text such as "/story week" or "📖 month". */
export function parseStoryHorizon(text: string | null | undefined): StoryHorizon {
  if (!text) return 'day'
  const m = text.match(/(?:\/story|📖)\s+([a-z0-9]+)/i)
  return m ? normalizeHorizon(m[1]) : 'day'
}

/** Rolling window [since, now) for a horizon. */
export function horizonWindow(horizon: StoryHorizon, now: Date): { since: Date; until: Date } {
  return {
    since: new Date(now.getTime() - HORIZON_DAYS[horizon] * DAY_MS),
    until: now,
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Signal lexicon (deliberately small, transparent and auditable)
// ────────────────────────────────────────────────────────────────────────────

/** Mood → valence in [-1, 1]. Keys are lower-case emotional states. */
const MOOD_VALENCE: Record<string, number> = {
  joyful: 1, happy: 0.9, grateful: 0.9, excited: 0.8, energized: 0.8,
  inspired: 0.8, loved: 0.9, content: 0.6, peaceful: 0.7, calm: 0.6,
  hopeful: 0.6, focused: 0.5, good: 0.5, okay: 0.1, neutral: 0,
  tired: -0.3, bored: -0.2, restless: -0.3, confused: -0.3,
  uncertain: -0.2, stressed: -0.6, anxious: -0.6, overwhelmed: -0.7,
  irritated: -0.5, frustrated: -0.6, angry: -0.7, lonely: -0.7,
  sad: -0.7, exhausted: -0.6, hurt: -0.7, depressed: -0.9,
}

const POSITIVE_WORDS = [
  'grateful', 'thankful', 'happy', 'joy', 'love', 'calm', 'peace', 'rested',
  'strong', 'proud', 'clear', 'light', 'better', 'good', 'great', 'beautiful',
  'done', 'finished', 'walked', 'sun', 'laugh', 'hope', 'energy', 'focus',
]

const NEGATIVE_WORDS = [
  'tired', 'exhausted', 'sad', 'angry', 'anxious', 'anxiety', 'stress',
  'stressed', 'lonely', 'alone', 'hurt', 'pain', 'sick', 'lost', 'fear',
  'afraid', 'worried', 'worry', 'cry', 'cried', 'bad', 'heavy', 'insomnia',
  'overwhelmed', 'panic', 'fight', 'broke', 'empty',
]

/** Lexicon valence of a free-text entry in [-1, 1]; 0 when no signal words. */
export function textValence(text: string): number {
  const words = text.toLowerCase().match(/[a-z']+/g) || []
  if (words.length === 0) return 0
  let pos = 0
  let neg = 0
  for (const w of words) {
    if (POSITIVE_WORDS.some(p => w.startsWith(p))) pos++
    if (NEGATIVE_WORDS.some(n => w.startsWith(n))) neg++
  }
  if (pos + neg === 0) return 0
  return round2((pos - neg) / (pos + neg))
}

// ────────────────────────────────────────────────────────────────────────────
// Stream classification
// ────────────────────────────────────────────────────────────────────────────

export type StreamKind = 'journal' | 'mood' | 'answer' | 'selfcare' | 'skip' | 'snapshot'

/** Events that are machine output — never counted as operator signal. */
const MACHINE_EVENTS = new Set([
  'generated_story', 'prayer_scripture', 'assembly_directive', 'qi_rfi',
  'system_feedback', 'badge_unlock', 'settings_change', 'system_snapshot',
  'quantum_intent_signal', 'lot_ai_story',
])

export function classifyLog(log: Pick<Log, 'event' | 'text'>): StreamKind | null {
  const e = log.event
  if (MACHINE_EVENTS.has(e)) return null
  if (e === 'note') return (log.text || '').trim() ? 'journal' : null
  if (e === 'emotional_checkin') return 'mood'
  if (e === 'answer') return 'answer'
  if (e === 'self_care_complete' || e === 'self_care_completed' || e === 'self_care') return 'selfcare'
  if (e === 'self_care_skip') return 'skip'
  // Every other operator event is a click: a context snapshot of the moment.
  return 'snapshot'
}

// ────────────────────────────────────────────────────────────────────────────
// Arcade — self-care progression (no streak shaming, no loss mechanics)
// ────────────────────────────────────────────────────────────────────────────

export const XP_TABLE: Record<StreamKind, number> = {
  journal: 10,
  answer: 8,
  selfcare: 6,
  mood: 5,
  snapshot: 1,
  skip: 1, // honesty about skipping is still a signal
}

/** Rank titles, gentle and observational — a self-care arcade, not a grind. */
export const ARCADE_RANKS: { level: number; title: string }[] = [
  { level: 1, title: 'OBSERVER' },
  { level: 3, title: 'WITNESS' },
  { level: 5, title: 'NAVIGATOR' },
  { level: 8, title: 'ARCHIVIST' },
  { level: 12, title: 'CARTOGRAPHER' },
  { level: 17, title: 'NARRATOR' },
  { level: 23, title: 'ORACLE' },
  { level: 30, title: 'CHRONICLER' },
]

/** level = floor(sqrt(xp / 25)) + 1 — quick early levels, slow late curve. */
export function levelForXp(xp: number): number {
  return Math.floor(Math.sqrt(Math.max(0, xp) / 25)) + 1
}

export function xpForLevel(level: number): number {
  return 25 * Math.pow(Math.max(1, level) - 1, 2)
}

export function rankForLevel(level: number): string {
  let title = ARCADE_RANKS[0].title
  for (const r of ARCADE_RANKS) if (level >= r.level) title = r.title
  return title
}

export interface ArcadeState {
  windowXp: number
  totalXp: number
  level: number
  rank: string
  nextLevelXp: number
  progressPct: number
  journalStreakDays: number
}

// ────────────────────────────────────────────────────────────────────────────
// Packet
// ────────────────────────────────────────────────────────────────────────────

export interface Peak {
  date: string // YYYY-MM-DD (UTC)
  valence: number
  line: string | null // representative journal line or mood
  city: string | null
  weather: string | null
}

export interface PatternShift {
  stream: StreamKind | 'all' | 'valence'
  direction: 'spike' | 'drop'
  current: number
  baseline: number
  note: string
}

export interface FollowUp {
  logId: string
  date: string
  excerpt: string
  reason: string
}

export interface CompressionPacket {
  version: 1
  horizon: StoryHorizon
  since: string
  until: string
  counts: Record<StreamKind, number> & { total: number }
  activeDays: number
  windowDays: number
  context: {
    cities: string[]
    tempMinC: number | null
    tempMaxC: number | null
    humidityAvg: number | null
    sky: string[]
    moonPhases: string[]
    zodiac: string | null
  }
  moods: { top: string[]; avgValence: number | null }
  journal: { avgValence: number | null; excerpts: string[]; themes: string[] }
  peaks: { high: Peak | null; low: Peak | null }
  shifts: PatternShift[]
  followUps: FollowUp[]
  arcade: ArcadeState
  compression: { rawChars: number; packetChars: number; ratio: number }
}

// ────────────────────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────────────────────

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function toDate(d: Date | string): Date {
  return d instanceof Date ? d : new Date(d)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

/** Weather temps are stored in Kelvin (see utils/weather). Accept °C too. */
function toCelsius(t: number): number {
  return t > 150 ? t - 273.15 : t
}

function topN(values: string[], n: number): string[] {
  const counts = new Map<string, number>()
  for (const v of values) {
    if (!v) continue
    counts.set(v, (counts.get(v) || 0) + 1)
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
    .map(([k]) => k)
}

function avg(xs: number[]): number | null {
  if (xs.length === 0) return null
  return round2(xs.reduce((a, b) => a + b, 0) / xs.length)
}

function excerpt(text: string, max = 140): string {
  const t = text.replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

/** Strip slash-commands and machine-appended blocks from a journal entry. */
export function cleanJournalText(text: string): string {
  return text
    .split('\n')
    .filter(line => !/^\s*(📖|🕯️|🕯)/.test(line))
    .join('\n')
    .replace(/(^|\s)\/[a-z][a-z-]*(\s+(day|week|month|year|d|w|m|y))?\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const STOPWORDS = new Set(
  ('the a an and or but if then so to of in on at for with from by is are was were be been ' +
    'i me my mine you your we our it its this that these those just very really not no ' +
    'have has had do did does am im ive dont cant will would could should about into ' +
    'out up down over again today day got get go went like feel felt some more much').split(' ')
)

function themes(texts: string[], n: number): string[] {
  const words: string[] = []
  for (const t of texts) {
    for (const w of t.toLowerCase().match(/[a-z]{4,}/g) || []) {
      if (!STOPWORDS.has(w)) words.push(w)
    }
  }
  return topN(words, n)
}

function moodOf(log: Log): string {
  return String(log.metadata?.emotionalState || '').toLowerCase().trim()
}

function streakDays(journalDays: Set<string>, now: Date): number {
  let streak = 0
  let cursor = new Date(now.getTime())
  // A streak survives if today has no entry yet but yesterday does.
  if (!journalDays.has(dayKey(cursor))) cursor = new Date(cursor.getTime() - DAY_MS)
  while (journalDays.has(dayKey(cursor))) {
    streak++
    cursor = new Date(cursor.getTime() - DAY_MS)
  }
  return streak
}

// ────────────────────────────────────────────────────────────────────────────
// Core
// ────────────────────────────────────────────────────────────────────────────

export interface BuildOptions {
  /** Lifetime XP before `since` (from a cheap count query). Defaults to 0. */
  priorXp?: number
}

/**
 * Build the compression packet.
 *
 * @param logs  Operator logs covering at least [since − windowLength, now).
 *              Records in the earlier half are used only as the BASELINE for
 *              pattern-change detection. Order does not matter.
 */
export function buildCompressionPacket(
  logs: Log[],
  horizon: StoryHorizon,
  now: Date,
  opts: BuildOptions = {}
): CompressionPacket {
  const { since, until } = horizonWindow(horizon, now)
  const windowMs = until.getTime() - since.getTime()
  const baselineSince = new Date(since.getTime() - windowMs)

  const counts: Record<StreamKind, number> = {
    journal: 0, mood: 0, answer: 0, selfcare: 0, skip: 0, snapshot: 0,
  }
  const baseCounts: Record<StreamKind, number> = {
    journal: 0, mood: 0, answer: 0, selfcare: 0, skip: 0, snapshot: 0,
  }

  const cities: string[] = []
  const sky: string[] = []
  const moons: string[] = []
  const zodiacs: string[] = []
  const temps: number[] = []
  const humidities: number[] = []
  const moods: string[] = []
  const moodValences: number[] = []
  const baseValences: number[] = []
  const journalTexts: string[] = []
  const journalValences: number[] = []
  const journalLogs: { log: Log; text: string; valence: number }[] = []
  const activeDays = new Set<string>()
  const allJournalDays = new Set<string>()
  let rawChars = 0

  // Per-day aggregation for peaks
  const days = new Map<
    string,
    { vals: number[]; best: { v: number; line: string } | null; worst: { v: number; line: string } | null; city: string | null; weather: string | null }
  >()

  for (const log of logs) {
    const kind = classifyLog(log)
    if (!kind) continue
    const at = toDate(log.createdAt)
    const t = at.getTime()
    if (kind === 'journal') allJournalDays.add(dayKey(at))

    if (t >= baselineSince.getTime() && t < since.getTime()) {
      baseCounts[kind]++
      if (kind === 'mood') {
        const v = MOOD_VALENCE[moodOf(log)]
        if (v !== undefined) baseValences.push(v)
      } else if (kind === 'journal') {
        const v = textValence(cleanJournalText(log.text || ''))
        if (v !== 0) baseValences.push(v)
      }
      continue
    }
    if (t < since.getTime() || t > until.getTime()) continue

    counts[kind]++
    const dk = dayKey(at)
    activeDays.add(dk)
    rawChars += (log.text || '').length + JSON.stringify(log.context || {}).length

    const ctx = log.context || {}
    if (ctx.city) cities.push(String(ctx.city))
    if (ctx.weatherDescription) sky.push(String(ctx.weatherDescription).toLowerCase())
    if (ctx.astroMoonPhase) moons.push(String(ctx.astroMoonPhase))
    if (ctx.astroWesternZodiac) zodiacs.push(String(ctx.astroWesternZodiac))
    if (typeof ctx.temperature === 'number') temps.push(toCelsius(ctx.temperature))
    if (typeof ctx.humidity === 'number') humidities.push(ctx.humidity)

    if (!days.has(dk)) days.set(dk, { vals: [], best: null, worst: null, city: null, weather: null })
    const day = days.get(dk)!
    if (ctx.city && !day.city) day.city = String(ctx.city)
    if (ctx.weatherDescription && !day.weather) day.weather = String(ctx.weatherDescription).toLowerCase()

    let v: number | null = null
    let line = ''
    if (kind === 'mood') {
      const m = moodOf(log)
      if (m) moods.push(m)
      if (MOOD_VALENCE[m] !== undefined) {
        v = MOOD_VALENCE[m]
        moodValences.push(v)
        line = `mood: ${m}`
      }
    } else if (kind === 'journal') {
      const text = cleanJournalText(log.text || '')
      if (text) {
        journalTexts.push(text)
        const jv = textValence(text)
        journalLogs.push({ log, text, valence: jv })
        if (jv !== 0) {
          v = jv
          journalValences.push(jv)
        }
        line = excerpt(text, 120)
      }
    } else if (kind === 'selfcare') {
      v = 0.3
      line = 'self-care completed'
    }
    if (v !== null) {
      day.vals.push(v)
      if (!day.best || v > day.best.v) day.best = { v, line }
      if (!day.worst || v < day.worst.v) day.worst = { v, line }
    }
  }

  // Peaks — only meaningful when at least one scored day exists.
  let high: Peak | null = null
  let low: Peak | null = null
  for (const [date, d] of days) {
    const dv = avg(d.vals)
    if (dv === null) continue
    if (!high || dv > high.valence) high = { date, valence: dv, line: d.best?.line || null, city: d.city, weather: d.weather }
    if (!low || dv < low.valence) low = { date, valence: dv, line: d.worst?.line || null, city: d.city, weather: d.weather }
  }
  // A single flat day is not two peaks.
  if (high && low && high.date === low.date && horizon !== 'day') low = null
  if (high && high.valence <= 0) high = null
  if (low && low.valence >= 0) low = null

  // Pattern-change detection vs previous equal window.
  const shifts: PatternShift[] = []
  const baseTotal = Object.values(baseCounts).reduce((a, b) => a + b, 0)
  const curTotal = Object.values(counts).reduce((a, b) => a + b, 0)
  const pushRate = (stream: StreamKind | 'all', cur: number, base: number) => {
    // Require a minimum volume so one stray click is not a "spike".
    if (Math.max(cur, base) < 3) return
    if (base === 0 && cur >= 3) {
      shifts.push({ stream, direction: 'spike', current: cur, baseline: base, note: `${stream} appeared (${cur}) after a silent previous ${horizon}` })
    } else if (base > 0 && cur >= base * 2) {
      shifts.push({ stream, direction: 'spike', current: cur, baseline: base, note: `${stream} ×${round2(cur / base)} vs previous ${horizon}` })
    } else if (base > 0 && cur <= base * 0.5) {
      shifts.push({ stream, direction: 'drop', current: cur, baseline: base, note: `${stream} ${Math.round((1 - cur / base) * 100)}% below previous ${horizon}` })
    }
  }
  pushRate('all', curTotal, baseTotal)
  pushRate('journal', counts.journal, baseCounts.journal)
  pushRate('mood', counts.mood, baseCounts.mood)
  pushRate('selfcare', counts.selfcare, baseCounts.selfcare)

  const curVal = avg([...moodValences, ...journalValences])
  const baseVal = avg(baseValences)
  if (curVal !== null && baseVal !== null && Math.abs(curVal - baseVal) >= 0.5) {
    shifts.push({
      stream: 'valence',
      direction: curVal > baseVal ? 'spike' : 'drop',
      current: curVal,
      baseline: baseVal,
      note: `emotional tone moved ${curVal > baseVal ? 'up' : 'down'} (${baseVal} → ${curVal})`,
    })
  }

  // Follow-up candidates: the machine may ask about these later.
  const followUps: FollowUp[] = journalLogs
    .filter(j => j.valence <= -0.5 || j.text.length >= 400)
    .sort((a, b) => a.valence - b.valence)
    .slice(0, 3)
    .map(j => ({
      logId: j.log.id,
      date: dayKey(toDate(j.log.createdAt)),
      excerpt: excerpt(j.text, 100),
      reason: j.valence <= -0.5 ? 'low-valence entry' : 'long-form entry',
    }))

  // Arcade.
  let windowXp = 0
  for (const k of Object.keys(counts) as StreamKind[]) windowXp += counts[k] * XP_TABLE[k]
  const totalXp = Math.max(0, opts.priorXp || 0) + windowXp
  const level = levelForXp(totalXp)
  const curLvlXp = xpForLevel(level)
  const nextLevelXp = xpForLevel(level + 1)
  const arcade: ArcadeState = {
    windowXp,
    totalXp,
    level,
    rank: rankForLevel(level),
    nextLevelXp,
    progressPct: Math.round(((totalXp - curLvlXp) / Math.max(1, nextLevelXp - curLvlXp)) * 100),
    journalStreakDays: streakDays(allJournalDays, now),
  }

  // Journal excerpts — most recent first, de-duplicated, capped.
  const excerpts = [...new Set(
    journalLogs
      .slice()
      .sort((a, b) => toDate(b.log.createdAt).getTime() - toDate(a.log.createdAt).getTime())
      .map(j => excerpt(j.text, 160))
  )].slice(0, horizon === 'day' ? 6 : 8)

  const packet: CompressionPacket = {
    version: 1,
    horizon,
    since: since.toISOString(),
    until: until.toISOString(),
    counts: { ...counts, total: curTotal },
    activeDays: activeDays.size,
    windowDays: HORIZON_DAYS[horizon],
    context: {
      cities: topN(cities, 3),
      tempMinC: temps.length ? Math.round(Math.min(...temps)) : null,
      tempMaxC: temps.length ? Math.round(Math.max(...temps)) : null,
      humidityAvg: humidities.length ? Math.round(avg(humidities)!) : null,
      sky: topN(sky, 3),
      moonPhases: topN(moons, 2),
      zodiac: topN(zodiacs, 1)[0] || null,
    },
    moods: { top: topN(moods, 3), avgValence: avg(moodValences) },
    journal: { avgValence: avg(journalValences), excerpts, themes: themes(journalTexts, 5) },
    peaks: { high, low },
    shifts,
    followUps,
    arcade,
    compression: { rawChars, packetChars: 0, ratio: 0 },
  }
  const packetChars = renderPacketForPrompt(packet).length
  packet.compression = {
    rawChars,
    packetChars,
    ratio: packetChars > 0 ? round2(rawChars / packetChars) : 0,
  }
  return packet
}

// ────────────────────────────────────────────────────────────────────────────
// Renderers
// ────────────────────────────────────────────────────────────────────────────

const HORIZON_LABEL: Record<StoryHorizon, string> = {
  day: 'LAST 24 HOURS',
  week: 'LAST 7 DAYS',
  month: 'LAST 30 DAYS',
  year: 'LAST 365 DAYS',
}

/** Compact, line-oriented packet for the AI vendor prompt. */
export function renderPacketForPrompt(p: CompressionPacket): string {
  const c = p.counts
  const ctx = p.context
  const lines: string[] = [
    `HORIZON: ${p.horizon.toUpperCase()} (${HORIZON_LABEL[p.horizon]})`,
    `RECORDS: ${c.total} total · ${c.journal} journal · ${c.mood} mood · ${c.answer} answers · ${c.selfcare} self-care done · ${c.skip} skipped · ${c.snapshot} context snapshots`,
    `ACTIVE DAYS: ${p.activeDays}/${p.windowDays}`,
  ]
  const env: string[] = []
  if (ctx.cities.length) env.push(`places: ${ctx.cities.join(', ')}`)
  if (ctx.tempMinC !== null) env.push(`temp ${ctx.tempMinC}…${ctx.tempMaxC}°C`)
  if (ctx.humidityAvg !== null) env.push(`humidity ~${ctx.humidityAvg}%`)
  if (ctx.sky.length) env.push(`sky: ${ctx.sky.join(', ')}`)
  if (ctx.moonPhases.length) env.push(`moon: ${ctx.moonPhases.join(', ')}`)
  if (ctx.zodiac) env.push(`sun sign: ${ctx.zodiac}`)
  lines.push(`ENVIRONMENT: ${env.join(' · ') || 'no context captured'}`)
  lines.push(`MOODS: ${p.moods.top.join(', ') || 'none'}${p.moods.avgValence !== null ? ` (avg valence ${p.moods.avgValence})` : ''}`)
  if (p.journal.themes.length) lines.push(`JOURNAL THEMES: ${p.journal.themes.join(', ')}`)
  if (p.peaks.high) lines.push(`HIGH PEAK: ${p.peaks.high.date} (${p.peaks.high.valence})${p.peaks.high.line ? ` — "${p.peaks.high.line}"` : ''}${p.peaks.high.city ? ` @ ${p.peaks.high.city}` : ''}`)
  if (p.peaks.low) lines.push(`LOW PEAK: ${p.peaks.low.date} (${p.peaks.low.valence})${p.peaks.low.line ? ` — "${p.peaks.low.line}"` : ''}${p.peaks.low.city ? ` @ ${p.peaks.low.city}` : ''}`)
  if (p.shifts.length) lines.push(`PATTERN CHANGES: ${p.shifts.map(s => s.note).join('; ')}`)
  lines.push(`ARCADE: LVL ${p.arcade.level} ${p.arcade.rank} · +${p.arcade.windowXp} XP this ${p.horizon} · journal streak ${p.arcade.journalStreakDays}d`)
  if (p.journal.excerpts.length) {
    lines.push('JOURNAL EXCERPTS:')
    for (const e of p.journal.excerpts) lines.push(`- ${e}`)
  }
  return lines.join('\n')
}

/** Short Terminal-Grid header shown above the story in the Log UI. */
export function renderPacketHeader(p: CompressionPacket): string[] {
  const c = p.counts
  const out = [
    `HORIZON         ${HORIZON_LABEL[p.horizon]}`,
    `RECORDS         ${c.total} · ${c.journal} LOG · ${c.mood} MOOD · ${c.selfcare} CARE`,
    `ACTIVE DAYS     ${p.activeDays}/${p.windowDays}`,
  ]
  if (p.peaks.high) out.push(`PEAK ▲          ${p.peaks.high.date}`)
  if (p.peaks.low) out.push(`PEAK ▼          ${p.peaks.low.date}`)
  if (p.shifts.length) out.push(`SHIFT           ${p.shifts[0].note.toUpperCase()}`)
  out.push(`ARCADE          LVL ${p.arcade.level} ${p.arcade.rank} · +${p.arcade.windowXp} XP`)
  if (p.compression.ratio > 1) out.push(`COMPRESSION     ${p.compression.ratio}:1`)
  return out
}

/** System prompt for the AI vendor. Kept here so it is versioned with the packet. */
export function buildStorySystemPrompt(horizon: StoryHorizon): string {
  const length: Record<StoryHorizon, string> = {
    day: '1 short paragraph (60-110 words)',
    week: '2 short paragraphs (110-170 words)',
    month: '2-3 short paragraphs (150-220 words)',
    year: '3 short paragraphs (180-260 words)',
  }
  return `You are the Story module of LOT® AI — a context-based personal operating system.
You receive a COMPRESSION PACKET: counted facts about the operator's ${horizon}, built from their journal (Log), mood check-ins, self-care, and environment snapshots (weather, place, moon). Compress it into their story.

Write ${length[horizon]}.

RULES:
- Second person ("You..."). Plain, calm, specific. No superlatives, no exclamation marks, no emoji.
- Use only facts in the packet. Never invent events, people, or places.
- Name the HIGH PEAK and LOW PEAK if present, with their context (place, sky) when given.
- If PATTERN CHANGES are present, name the most important one plainly.
- If data is thin, say so honestly in one sentence and keep the story short.
- Do not diagnose. Do not give medical advice. Do not lecture.
- End with exactly one quiet question the operator could answer in their next Log entry.
- Return ONLY the story. No title, no preamble, no lists.`
}

/** Deterministic story used when the AI vendor is unavailable. */
export function renderFallbackStory(p: CompressionPacket): string {
  const c = p.counts
  const span = { day: 'today', week: 'this week', month: 'this month', year: 'this year' }[p.horizon]
  if (c.total === 0) {
    return `The record is quiet ${span}. Nothing has been logged yet, and that is information too.\n\nWhat is one thing about right now that you would want to remember?`
  }
  const parts: string[] = []
  const where = p.context.cities.length ? ` in ${p.context.cities.join(' and ')}` : ''
  const sky = p.context.sky.length ? ` under ${p.context.sky[0]} skies` : ''
  parts.push(
    `${span.charAt(0).toUpperCase() + span.slice(1)} you left ${c.total} marks${where}${sky}: ${c.journal} journal ${c.journal === 1 ? 'entry' : 'entries'}, ${c.mood} mood ${c.mood === 1 ? 'check-in' : 'check-ins'}, ${c.selfcare} self-care ${c.selfcare === 1 ? 'practice' : 'practices'} completed.`
  )
  if (p.moods.top.length) parts.push(`The mood that returned most was ${p.moods.top[0]}.`)
  if (p.peaks.high) parts.push(`The brightest point was ${p.peaks.high.date}${p.peaks.high.line ? ` — "${p.peaks.high.line}"` : ''}.`)
  if (p.peaks.low) parts.push(`The heaviest was ${p.peaks.low.date}${p.peaks.low.line ? ` — "${p.peaks.low.line}"` : ''}.`)
  if (p.shifts.length) parts.push(`Something shifted: ${p.shifts[0].note}.`)
  const question = p.peaks.low
    ? `What would you tell yourself on ${p.peaks.low.date}, knowing what you know now?`
    : p.journal.themes.length
      ? `What does "${p.journal.themes[0]}" mean to you right now?`
      : 'What do you want the next entry to hold?'
  return `${parts.join(' ')}\n\n${question}`
}

/**
 * Lifetime XP from per-event counts (cheap GROUP BY query). Notes are counted
 * as journal entries; empty notes are already purged by cleanup-empty-logs.
 */
export function xpFromEventCounts(counts: Record<string, number>): number {
  let xp = 0
  for (const [event, n] of Object.entries(counts)) {
    const kind = classifyLog({ event, text: event === 'note' ? 'x' : null })
    if (kind) xp += XP_TABLE[kind] * (Number(n) || 0)
  }
  return xp
}
