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
 * Pure, dependency-free compression of a user's Log stream into a
 * "Story Packet": the deterministic, context-rich summary that is
 * handed to the AI vendor (Together AI) for narrative rendering.
 *
 *   LOT User data → [SCE packet] → Quantum Intent Engine → Together AI → stored story
 *
 * Design rules:
 *  - PURE. No DB, no network, no Date.now() unless `now` is omitted.
 *  - DETERMINISTIC. Same logs + same `now` → same packet → same fallback story.
 *  - FAIL-SAFE. If the AI vendor is down, `renderFallbackStory()` still
 *    returns a truthful, data-derived story. The user never sees a blank.
 *  - PRIVACY. Only excerpts (≤160 chars each, ≤8 total) leave the packet
 *    for the prompt. Raw journal text is never echoed in full.
 *
 * Used by: POST /api/story (server), Log /story command (client).
 */

export type StoryHorizon = 'day' | 'week' | 'month' | 'year'

export const STORY_HORIZONS: StoryHorizon[] = ['day', 'week', 'month', 'year']
export const DEFAULT_STORY_HORIZON: StoryHorizon = 'week'

const DAY_MS = 24 * 60 * 60 * 1000

export const HORIZON_DAYS: Record<StoryHorizon, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

/** Single-letter code used in story signatures: LOT-STORY-W-20261201 */
const HORIZON_CODE: Record<StoryHorizon, string> = {
  day: 'D',
  week: 'W',
  month: 'M',
  year: 'Y',
}

/** Alias table — accepts natural shorthand after /story. */
const HORIZON_ALIASES: Record<string, StoryHorizon> = {
  day: 'day', d: 'day', today: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year', annual: 'year',
}

export function normalizeHorizon(input: unknown): StoryHorizon {
  if (typeof input !== 'string') return DEFAULT_STORY_HORIZON
  return HORIZON_ALIASES[input.trim().toLowerCase()] || DEFAULT_STORY_HORIZON
}

export interface ParsedStoryCommand {
  horizon: StoryHorizon
  /** true when the user typed a horizon explicitly (/story month) */
  explicit: boolean
  /** Remaining free text in the entry, with the command stripped */
  logText: string
  /** Stable key: changes only when the command itself changes */
  key: string
}

/**
 * Parses `/story`, `/story week`, `/story y`, or 📖 out of Log text.
 * Returns null when no story command is present.
 */
export function parseStoryCommand(text: string): ParsedStoryCommand | null {
  if (!text) return null
  const m = text.match(/(^|\s)\/story(?:\s+([a-z0-9]+))?(?=\s|$|[^a-z0-9_])/i)
  const hasEmoji = text.includes('📖')
  if (!m && !hasEmoji) return null

  const rawArg = m?.[2]?.toLowerCase()
  const aliased = rawArg ? HORIZON_ALIASES[rawArg] : undefined
  const horizon = aliased || DEFAULT_STORY_HORIZON
  const explicit = !!aliased

  let logText = text
  if (m) {
    // Only strip the argument when it was a recognised horizon — otherwise
    // it is part of the user's own sentence ("/story about today").
    const stripRe = explicit
      ? /(^|\s)\/story\s+[a-z0-9]+/i
      : /(^|\s)\/story/i
    logText = logText.replace(stripRe, ' ')
  }
  logText = logText.replace(/📖/g, '').replace(/\s+/g, ' ').trim()

  return { horizon, explicit, logText, key: `story:${horizon}` }
}

// ---------------------------------------------------------------------------
// Input shape — a structural subset of the Log model so both Sequelize
// instances and plain JSON rows are accepted.
// ---------------------------------------------------------------------------

export interface StoryLogInput {
  event: string
  text?: string | null
  createdAt: Date | string | number
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

// ---------------------------------------------------------------------------
// Emotional valence — used to locate HIGH and LOW peaks.
// ---------------------------------------------------------------------------

export const MOOD_VALENCE: Record<string, number> = {
  energized: 2, excited: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, peaceful: 1, content: 1, calm: 1,
  uncertain: -1, tired: -1, restless: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

// ---------------------------------------------------------------------------
// LOT® Arcade — the gamified evolution layer. Self-care first: XP is
// earned for *showing up* (writing, checking in, caring), never for
// volume of distress or for streak-shaming. Levels are generous early
// and slow later, like any good arcade cabinet.
// ---------------------------------------------------------------------------

export const ARCADE_XP = {
  note: 10,          // a journal entry
  noteDepthBonus: 1, // +1 per 40 words, capped at +5
  checkin: 5,        // emotional check-in
  selfCare: 8,       // completed self-care action
  answer: 6,         // Memory answer
  streakDay: 3,      // per consecutive active day (current streak)
  story: 2,          // reading your own compressed story
} as const

export const ARCADE_RANKS = [
  'RECRUIT',
  'SCOUT',
  'OPERATOR',
  'FIELD AGENT',
  'NAVIGATOR',
  'CARTOGRAPHER',
  'ARCHIVIST',
  'SENTINEL',
  'ORACLE',
  'LOT® PRIME',
] as const

/** Cumulative XP required to *reach* level n (level 1 = 0 XP). */
export function xpForLevel(level: number): number {
  const n = Math.max(1, Math.floor(level)) - 1
  return 25 * n * (n + 1)
}

export interface ArcadeState {
  xp: number
  level: number
  rank: string
  xpIntoLevel: number
  xpForNext: number
  /** 0..1 progress toward next level */
  progress: number
}

export function computeArcade(xp: number): ArcadeState {
  const safe = Math.max(0, Math.floor(xp || 0))
  let level = 1
  while (xpForLevel(level + 1) <= safe && level < 99) level++
  const base = xpForLevel(level)
  const next = xpForLevel(level + 1)
  const rankIdx = Math.min(ARCADE_RANKS.length - 1, Math.floor((level - 1) / 2))
  return {
    xp: safe,
    level,
    rank: ARCADE_RANKS[rankIdx],
    xpIntoLevel: safe - base,
    xpForNext: next - base,
    progress: next > base ? (safe - base) / (next - base) : 1,
  }
}

/** Renders a 10-cell arcade bar: ▰▰▰▱▱▱▱▱▱▱ */
export function arcadeBar(progress: number, cells = 10): string {
  const filled = Math.max(0, Math.min(cells, Math.round(progress * cells)))
  return '▰'.repeat(filled) + '▱'.repeat(cells - filled)
}

// ---------------------------------------------------------------------------
// Story Packet
// ---------------------------------------------------------------------------

export interface StoryPeak {
  at: string // ISO
  mood: string
  score: number
  note: string | null
  city: string | null
}

export interface StoryPacket {
  signature: string
  horizon: StoryHorizon
  windowStart: string
  windowEnd: string
  entries: number
  words: number
  activeDays: number
  spanDays: number
  streakDays: number
  busiestDay: { date: string; entries: number } | null
  moods: Array<{ state: string; count: number }>
  dominantMood: string | null
  moodTrend: 'rising' | 'falling' | 'steady' | 'unknown'
  peaks: { high: StoryPeak | null; low: StoryPeak | null }
  checkins: number
  selfCare: number
  answers: Array<{ q: string; a: string }>
  places: string[]
  tempRangeC: [number, number] | null
  sky: string[]
  moonPhases: string[]
  zodiac: string | null
  dayparts: Record<'night' | 'morning' | 'afternoon' | 'evening', number>
  excerpts: Array<{ at: string; text: string }>
  arcade: ArcadeState & { horizonXp: number }
}

function toDate(v: Date | string | number): Date {
  return v instanceof Date ? v : new Date(v)
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10)
}

function daypart(d: Date, tzOffsetMin = 0): 'night' | 'morning' | 'afternoon' | 'evening' {
  const h = new Date(d.getTime() + tzOffsetMin * 60000).getUTCHours()
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  if (h < 22) return 'evening'
  return 'night'
}

function wordCount(s: string): number {
  const t = s.trim()
  return t ? t.split(/\s+/).length : 0
}

function topN(counts: Map<string, number>, n: number): Array<[string, number]> {
  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, n)
}

function clip(s: string, max: number): string {
  const t = s.replace(/\s+/g, ' ').trim()
  return t.length > max ? t.slice(0, max - 1).trimEnd() + '…' : t
}

/** Story outputs and command residue are not user narrative — exclude them. */
function isNarrativeNote(l: StoryLogInput): boolean {
  if (l.event !== 'note') return false
  const t = (l.text || '').trim()
  if (!t) return false
  // A note that is ONLY slash commands carries no narrative.
  const stripped = t.replace(/(^|\s)\/[a-z-]+(\s+[a-z0-9]+)?/gi, ' ').replace(/📖[\s\S]*$/, '').trim()
  return stripped.length > 0
}

function narrativeText(t: string): string {
  // Drop previously appended AI outputs (📖 story, 🕯️ scripture) and commands.
  return t
    .replace(/📖[\s\S]*$/, '')
    .replace(/🕯️?[\s\S]*$/, '')
    .replace(/(^|\s)\/[a-z-]+(\s+(day|week|month|year|d|w|m|y))?(?=\s|$)/gi, ' ')
    .trim()
}

export interface BuildStoryPacketOptions {
  now?: Date
  /** Lifetime XP computed elsewhere (e.g. COUNT queries). Optional. */
  lifetimeXp?: number
  /** Minutes east of UTC used for daypart bucketing. */
  tzOffsetMin?: number
  maxExcerpts?: number
}

/**
 * Compresses a log stream into a Story Packet for the given horizon.
 * Logs outside [now - horizon, now] are ignored, so callers may pass
 * a superset safely.
 */
export function buildStoryPacket(
  logs: StoryLogInput[],
  horizon: StoryHorizon,
  opts: BuildStoryPacketOptions = {}
): StoryPacket {
  const now = opts.now || new Date()
  const maxExcerpts = opts.maxExcerpts ?? 8
  const start = new Date(now.getTime() - HORIZON_DAYS[horizon] * DAY_MS)

  const inWindow = logs
    .map(l => ({ ...l, _at: toDate(l.createdAt) }))
    .filter(l => !isNaN(l._at.getTime()) && l._at >= start && l._at <= now)
    .sort((a, b) => a._at.getTime() - b._at.getTime())

  const notes = inWindow.filter(isNarrativeNote)
  const checkins = inWindow.filter(l => l.event === 'emotional_checkin')
  const selfCare = inWindow.filter(l => /^self_care/.test(l.event) && l.event !== 'self_care_skip')
  const answers = inWindow.filter(l => l.event === 'answer')

  // ---- Activity footprint -------------------------------------------------
  const perDay = new Map<string, number>()
  const activeSet = new Set<string>()
  for (const l of inWindow) {
    if (l.event === 'note' && !isNarrativeNote(l)) continue
    if (!['note', 'emotional_checkin', 'answer'].includes(l.event) && !/^self_care/.test(l.event)) continue
    const k = dayKey(l._at)
    activeSet.add(k)
    if (l.event === 'note') perDay.set(k, (perDay.get(k) || 0) + 1)
  }
  const busiest = topN(perDay, 1)[0]

  // Current streak: consecutive active days ending today or yesterday.
  let streakDays = 0
  {
    let cursor = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()))
    if (!activeSet.has(dayKey(cursor))) cursor = new Date(cursor.getTime() - DAY_MS)
    while (activeSet.has(dayKey(cursor))) {
      streakDays++
      cursor = new Date(cursor.getTime() - DAY_MS)
    }
  }

  // ---- Mood map + peaks ---------------------------------------------------
  const moodCounts = new Map<string, number>()
  let high: StoryPeak | null = null
  let low: StoryPeak | null = null
  const scored: number[] = []
  for (const c of checkins) {
    const state = String(c.metadata?.emotionalState || '').toLowerCase()
    if (!state) continue
    moodCounts.set(state, (moodCounts.get(state) || 0) + 1)
    const valence = MOOD_VALENCE[state] ?? 0
    const intensity = Number(c.metadata?.intensity) || 5
    const score = valence * intensity
    scored.push(score)
    const peak: StoryPeak = {
      at: c._at.toISOString(),
      mood: state,
      score,
      note: c.metadata?.note ? clip(String(c.metadata.note), 120) : null,
      city: c.context?.city || null,
    }
    if (valence > 0 && (!high || score > high.score)) high = peak
    if (valence < 0 && (!low || score < low.score)) low = peak
  }
  const moods = topN(moodCounts, 5).map(([state, count]) => ({ state, count }))

  let moodTrend: StoryPacket['moodTrend'] = 'unknown'
  if (scored.length >= 4) {
    const half = Math.floor(scored.length / 2)
    const avg = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length
    const delta = avg(scored.slice(half)) - avg(scored.slice(0, half))
    moodTrend = delta > 1.5 ? 'rising' : delta < -1.5 ? 'falling' : 'steady'
  } else if (scored.length > 0) {
    moodTrend = 'steady'
  }

  // ---- Environment context ------------------------------------------------
  const cityCounts = new Map<string, number>()
  const skyCounts = new Map<string, number>()
  const moonCounts = new Map<string, number>()
  const zodiacCounts = new Map<string, number>()
  let tMin = Infinity
  let tMax = -Infinity
  const parts = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  for (const l of [...notes, ...checkins]) {
    const ctx = l.context || {}
    if (ctx.city) cityCounts.set(ctx.city, (cityCounts.get(ctx.city) || 0) + 1)
    if (ctx.weatherDescription) {
      const w = String(ctx.weatherDescription).toLowerCase()
      skyCounts.set(w, (skyCounts.get(w) || 0) + 1)
    }
    if (ctx.astroMoonPhase) moonCounts.set(ctx.astroMoonPhase, (moonCounts.get(ctx.astroMoonPhase) || 0) + 1)
    if (ctx.astroWesternZodiac) zodiacCounts.set(ctx.astroWesternZodiac, (zodiacCounts.get(ctx.astroWesternZodiac) || 0) + 1)
    if (typeof ctx.temperature === 'number' && ctx.temperature > 150) {
      const c = Math.round(ctx.temperature - 273.15) // stored as Kelvin
      tMin = Math.min(tMin, c)
      tMax = Math.max(tMax, c)
    }
    if (l.event === 'note') parts[daypart(l._at, opts.tzOffsetMin)]++
  }

  // ---- Excerpts: evenly sampled across the window, not just the latest --
  const excerpts: StoryPacket['excerpts'] = []
  const usable = notes
    .map(n => ({ at: n._at.toISOString(), text: narrativeText(n.text || '') }))
    .filter(n => n.text.length > 0)
  if (usable.length > 0) {
    const k = Math.min(maxExcerpts, usable.length)
    const step = usable.length / k
    for (let i = 0; i < k; i++) {
      const n = usable[Math.min(usable.length - 1, Math.floor(i * step + step / 2))]
      excerpts.push({ at: n.at, text: clip(n.text, 160) })
    }
  }

  const words = notes.reduce((s, n) => s + wordCount(narrativeText(n.text || '')), 0)

  // ---- Arcade -------------------------------------------------------------
  const horizonXp =
    notes.reduce((s, n) => {
      const depth = Math.min(5, Math.floor(wordCount(narrativeText(n.text || '')) / 40))
      return s + ARCADE_XP.note + depth * ARCADE_XP.noteDepthBonus
    }, 0) +
    checkins.length * ARCADE_XP.checkin +
    selfCare.length * ARCADE_XP.selfCare +
    answers.length * ARCADE_XP.answer +
    streakDays * ARCADE_XP.streakDay
  const arcade = { ...computeArcade(opts.lifetimeXp ?? horizonXp), horizonXp }

  const stamp = now.toISOString().slice(0, 10).replace(/-/g, '')

  return {
    signature: `LOT-STORY-${HORIZON_CODE[horizon]}-${stamp}`,
    horizon,
    windowStart: start.toISOString(),
    windowEnd: now.toISOString(),
    entries: notes.length,
    words,
    activeDays: activeSet.size,
    spanDays: HORIZON_DAYS[horizon],
    streakDays,
    busiestDay: busiest ? { date: busiest[0], entries: busiest[1] } : null,
    moods,
    dominantMood: moods[0]?.state || null,
    moodTrend,
    peaks: { high, low },
    checkins: checkins.length,
    selfCare: selfCare.length,
    answers: answers
      .slice(-5)
      .map(a => ({ q: clip(String(a.metadata?.question || ''), 100), a: clip(String(a.metadata?.answer || ''), 80) }))
      .filter(x => x.q && x.a),
    places: topN(cityCounts, 3).map(([c]) => c),
    tempRangeC: isFinite(tMin) ? [tMin, tMax] : null,
    sky: topN(skyCounts, 3).map(([s]) => s),
    moonPhases: topN(moonCounts, 2).map(([m]) => m),
    zodiac: topN(zodiacCounts, 1)[0]?.[0] || null,
    dayparts: parts,
    excerpts,
    arcade,
  }
}

/** Lifetime XP from aggregate counts (cheap COUNT(*) queries server-side). */
export function lifetimeXpFromCounts(c: {
  notes: number
  checkins: number
  selfCare: number
  answers: number
  stories?: number
  streakDays?: number
}): number {
  return (
    (c.notes || 0) * ARCADE_XP.note +
    (c.checkins || 0) * ARCADE_XP.checkin +
    (c.selfCare || 0) * ARCADE_XP.selfCare +
    (c.answers || 0) * ARCADE_XP.answer +
    (c.stories || 0) * ARCADE_XP.story +
    (c.streakDays || 0) * ARCADE_XP.streakDay
  )
}

// ---------------------------------------------------------------------------
// Renderers
// ---------------------------------------------------------------------------

const HORIZON_WORD: Record<StoryHorizon, string> = {
  day: 'today',
  week: 'this week',
  month: 'this month',
  year: 'this year',
}

function fmtDay(iso: string): string {
  const d = new Date(iso)
  const mon = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getUTCMonth()]
  return `${mon} ${d.getUTCDate()}`
}

/** Terminal-grid header shown above the story in the Log. */
export function renderStoryHeader(p: StoryPacket): string[] {
  const pad = (k: string) => k.padEnd(12)
  const lines = [
    `${pad('SIGNATURE')}${p.signature}`,
    `${pad('HORIZON')}${p.horizon.toUpperCase()} · ${p.activeDays}/${p.spanDays} ACTIVE DAYS`,
    `${pad('ENTRIES')}${p.entries} · ${p.words} WORDS · ${p.checkins} CHECK-INS · ${p.selfCare} CARE`,
  ]
  if (p.dominantMood) lines.push(`${pad('MOOD')}${p.dominantMood.toUpperCase()} · ${p.moodTrend.toUpperCase()}`)
  if (p.peaks.high) lines.push(`${pad('HIGH')}${fmtDay(p.peaks.high.at)} · ${p.peaks.high.mood.toUpperCase()}`)
  if (p.peaks.low) lines.push(`${pad('LOW')}${fmtDay(p.peaks.low.at)} · ${p.peaks.low.mood.toUpperCase()}`)
  if (p.places.length) lines.push(`${pad('FIELD')}${p.places.join(' · ').toUpperCase()}`)
  lines.push(
    `${pad('ARCADE')}LV ${p.arcade.level} ${p.arcade.rank} ${arcadeBar(p.arcade.progress)} ${p.arcade.xpIntoLevel}/${p.arcade.xpForNext} XP`
  )
  return lines
}

/**
 * Deterministic story used when the AI vendor is unavailable or the
 * user is outside Usership. Always truthful to the packet.
 */
export function renderFallbackStory(p: StoryPacket): string {
  const when = HORIZON_WORD[p.horizon]
  if (p.entries === 0 && p.checkins === 0 && p.selfCare === 0) {
    return `The record is quiet ${when}. Nothing is missing — the machine simply has not heard from you yet. One line is enough to begin the thread.`
  }

  const s: string[] = []
  const place = p.places[0] ? ` from ${p.places[0]}` : ''
  s.push(
    `${when.charAt(0).toUpperCase() + when.slice(1)} you wrote ${p.entries} ${p.entries === 1 ? 'entry' : 'entries'}${place}, across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}.`
  )
  if (p.dominantMood) {
    const trend = p.moodTrend === 'rising' ? ', and it lifted as time went on'
      : p.moodTrend === 'falling' ? ', and it grew heavier toward the end'
      : ''
    s.push(`The weather inside read mostly ${p.dominantMood}${trend}.`)
  }
  if (p.peaks.high) s.push(`Your brightest point came on ${fmtDay(p.peaks.high.at)}, when you felt ${p.peaks.high.mood}.`)
  if (p.peaks.low) s.push(`The lowest came on ${fmtDay(p.peaks.low.at)} — ${p.peaks.low.mood}. You still logged it, and that counts.`)
  if (p.selfCare > 0) s.push(`You chose care ${p.selfCare} ${p.selfCare === 1 ? 'time' : 'times'}.`)
  if (p.tempRangeC) {
    const [lo, hi] = p.tempRangeC
    const temp = lo === hi ? `held at ${lo}°C` : `ranged ${lo}° to ${hi}°C`
    s.push(`Outside it ${temp}${p.sky[0] ? `, mostly ${p.sky[0]}` : ''}.`)
  }
  const dp = Object.entries(p.dayparts).sort((a, b) => b[1] - a[1])[0]
  if (dp && dp[1] > 0) s.push(`You tend to write in the ${dp[0]}.`)
  s.push(p.streakDays > 1 ? `The thread is ${p.streakDays} days unbroken.` : 'The thread continues with the next line.')
  return s.join(' ')
}

/**
 * Builds the prompt handed to the AI vendor. The packet is serialised
 * as a compact block so the model works from facts, not vibes.
 */
export function packetToPrompt(p: StoryPacket, liveText: string, state?: string): string {
  const words = p.horizon === 'day' ? '80-130' : p.horizon === 'week' ? '120-180' : p.horizon === 'month' ? '150-220' : '180-260'
  const system = `You are the Story Compression module of LOT® — a personal, context-based operating system. The user invoked /story ${p.horizon}. Compress their ${p.horizon} into one short narrative (${words} words) built ONLY from the packet below.

RULES:
- Second person ("You..."). Grounded, intimate, specific. No generic motivation.
- Name the HIGH peak and the LOW peak if present, with their day. Treat lows with care.
- Weave in environment context (place, weather, moon) only where it adds meaning.
- If the record is thin, say so honestly and briefly.
- End with one forward-looking sentence — a quiet truth, not a pep talk.
- Plain paragraphs only. No title, no lists, no preamble, no quotation marks around the story.`

  const lines: string[] = [
    `PACKET ${p.signature}`,
    `WINDOW ${p.windowStart.slice(0, 10)} → ${p.windowEnd.slice(0, 10)} (${p.horizon})`,
    `ACTIVITY ${p.entries} entries, ${p.words} words, ${p.activeDays}/${p.spanDays} active days, streak ${p.streakDays}`,
    p.busiestDay ? `BUSIEST ${p.busiestDay.date} (${p.busiestDay.entries} entries)` : '',
    `MOODS ${p.moods.map(m => `${m.state}×${m.count}`).join(', ') || 'none'} · trend ${p.moodTrend}`,
    p.peaks.high ? `HIGH ${p.peaks.high.at.slice(0, 10)} ${p.peaks.high.mood}${p.peaks.high.note ? ` — "${p.peaks.high.note}"` : ''}` : '',
    p.peaks.low ? `LOW ${p.peaks.low.at.slice(0, 10)} ${p.peaks.low.mood}${p.peaks.low.note ? ` — "${p.peaks.low.note}"` : ''}` : '',
    `SELF-CARE ${p.selfCare} · CHECK-INS ${p.checkins}`,
    p.places.length ? `PLACES ${p.places.join(', ')}` : '',
    p.tempRangeC ? `TEMP ${p.tempRangeC[0]}..${p.tempRangeC[1]}°C · SKY ${p.sky.join(', ') || '—'}` : '',
    p.moonPhases.length ? `MOON ${p.moonPhases.join(', ')}${p.zodiac ? ` · SUN ${p.zodiac}` : ''}` : '',
    `DAYPARTS night ${p.dayparts.night} · morning ${p.dayparts.morning} · afternoon ${p.dayparts.afternoon} · evening ${p.dayparts.evening}`,
    state ? `STATE ${state}` : '',
    liveText ? `LIVE ENTRY "${clip(liveText, 240)}"` : '',
    'MEMORY',
    ...(p.answers.length ? p.answers.map(a => `- ${a.q} → ${a.a}`) : ['- (none)']),
    'EXCERPTS',
    ...(p.excerpts.length ? p.excerpts.map(e => `- [${e.at.slice(0, 10)}] ${e.text}`) : ['- (none)']),
  ].filter(Boolean)

  return `${system}\n\n${lines.join('\n')}`
}
