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
 * Pure, dependency-free module shared by server (/api/story) and client
 * (/story in the Log). It turns a window of raw Log records — journal
 * notes, emotional check-ins, self-care answers, each carrying its
 * environment snapshot (city, temperature, humidity, time zone) — into
 * a deterministic COMPRESSION PACKET:
 *
 *   LOT User data → [SCE packet] → Quantum Intent Engine → Together AI
 *                                                         → LOT store
 *
 * The packet is the only thing the AI vendor sees. It is also rendered
 * into an offline story when the vendor is unreachable, so /story never
 * returns an empty hand.
 *
 * Doctrine:
 *  - Deterministic: same records + same `now` → same packet.
 *  - Minimal: no raw PII beyond the operator's own words, clipped.
 *  - Peaks first: high / low moments surface before averages.
 */

export type StoryHorizon = 'day' | 'week' | 'month' | 'year'

export const STORY_HORIZONS: StoryHorizon[] = ['day', 'week', 'month', 'year']

const DAY_MS = 24 * 60 * 60 * 1000

export const HORIZON_MS: Record<StoryHorizon, number> = {
  day: DAY_MS,
  week: 7 * DAY_MS,
  month: 30 * DAY_MS,
  year: 365 * DAY_MS,
}

/** Minimum journal notes before a horizon is considered "dense enough". */
export const MIN_ENTRIES_FOR_HORIZON = 3

/** Story word budget per horizon — the compression target. */
export const HORIZON_WORD_BUDGET: Record<StoryHorizon, number> = {
  day: 120,
  week: 180,
  month: 220,
  year: 260,
}

/**
 * Emotional valence map for check-in states (−2 … +2). Matches the
 * states served by /api/emotional-checkin.
 */
export const MOOD_VALENCE: Record<string, number> = {
  excited: 2, energized: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, content: 1, peaceful: 1, calm: 1,
  uncertain: -1, restless: -1, tired: -1,
  anxious: -2, overwhelmed: -2, exhausted: -2,
}

export interface StoryRecord {
  event: string
  text?: string | null
  createdAt: string | Date
  context?: {
    city?: string | null
    country?: string | null
    temperature?: number | null // Kelvin, as stored by getLogContext
    humidity?: number | null
    timeZone?: string | null
  } | null
  metadata?: Record<string, any> | null
}

export interface StoryPeak {
  kind: 'high' | 'low'
  at: string // ISO
  source: 'mood' | 'entry'
  label: string
  excerpt: string
}

export interface CompressionPacket {
  horizon: StoryHorizon
  requestedHorizon: StoryHorizon
  widened: boolean
  windowStart: string
  windowEnd: string
  counts: { entries: number; checkins: number; selfCare: number; total: number }
  activeDays: number
  windowDays: number
  coverage: number // 0..1 activeDays / windowDays
  moods: { dominant: string | null; distribution: Record<string, number>; valence: number | null; trend: 'rising' | 'falling' | 'flat' | 'unknown' }
  peaks: StoryPeak[]
  context: {
    cities: string[]
    tempRangeC: [number, number] | null
    humidityAvg: number | null
    timeOfDay: Record<'night' | 'morning' | 'afternoon' | 'evening', number>
    dominantTimeOfDay: string | null
  }
  themes: string[]
  excerpts: string[]
  selfCare: string[]
  rawChars: number
  compressionRatio: number // rawChars : story budget chars
  arcade: { xp: number; rank: string; level: number; nextRankAt: number | null }
}

// ---------------------------------------------------------------------------
// Horizon parsing
// ---------------------------------------------------------------------------

const HORIZON_ALIASES: Record<string, StoryHorizon> = {
  day: 'day', today: 'day', d: 'day', '24h': 'day',
  week: 'week', w: 'week', '7d': 'week',
  month: 'month', m: 'month', '30d': 'month',
  year: 'year', y: 'year', '365d': 'year',
}

/**
 * Parses `/story <horizon>` from free log text. Returns `null` when no
 * explicit horizon is present (caller decides the default / adaptive).
 */
export function parseStoryHorizon(text: string): StoryHorizon | null {
  if (!text) return null
  const m = text.toLowerCase().match(/(?:^|\s)\/story\s+([a-z0-9]+)/)
  if (!m) return null
  return HORIZON_ALIASES[m[1]] || null
}

/** Removes the `/story [horizon]` command and 📖 marker from log text. */
export function stripStoryCommand(text: string): string {
  return (text || '')
    .replace(/(^|\s)\/story(\s+(day|today|d|24h|week|w|7d|month|m|30d|year|y|365d))?\b/gi, ' ')
    .replace(/📖/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const STOPWORDS = new Set((
  'the a an and or but if then so to of in on at for with from by is are was were be been being ' +
  'i me my mine we our you your he she they them it its this that these those there here ' +
  'have has had do does did not no yes just very really about into out up down over again ' +
  'today day week now like get got going go went can could would should will what when where ' +
  'who how all some more most much many one two also than too only am im ive dont didnt its'
).split(/\s+/))

const NOTE_EVENTS = new Set(['note', 'log_entry', 'journal'])
const CHECKIN_EVENTS = new Set(['emotional_checkin'])
const SELFCARE_EVENTS = new Set(['memory_answer', 'self_care_checkin', 'energy_checkin', 'answer'])

function toTs(d: string | Date): number {
  return typeof d === 'string' ? new Date(d).getTime() : d.getTime()
}

function clip(s: string, n: number): string {
  const t = (s || '').replace(/\s+/g, ' ').trim()
  return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t
}

function isCommandOnly(text: string): boolean {
  return /^(\s*(\/[a-z-]+(\s+\S+)?|[📖🎹🎧🌙🕯️🧊❗]))+\s*$/iu.test(text)
}

function timeBucket(ts: number, timeZone?: string | null): 'night' | 'morning' | 'afternoon' | 'evening' {
  let h: number
  try {
    h = timeZone
      ? Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone }).format(new Date(ts)))
      : new Date(ts).getHours()
  } catch {
    h = new Date(ts).getHours()
  }
  if (h < 5) return 'night'
  if (h < 12) return 'morning'
  if (h < 18) return 'afternoon'
  return h < 22 ? 'evening' : 'night'
}

/** Arcade ranks — evolution through self-observation, not competition. */
export const ARCADE_RANKS: Array<{ xp: number; rank: string }> = [
  { xp: 0, rank: 'SIGNAL' },
  { xp: 50, rank: 'OBSERVER' },
  { xp: 150, rank: 'CHRONICLER' },
  { xp: 400, rank: 'NARRATOR' },
  { xp: 900, rank: 'ARCHIVIST' },
  { xp: 2000, rank: 'ORACLE' },
]

/**
 * XP rewards presence and range, never volume alone:
 *   entry 5 · check-in 3 · self-care 2 · active day 10 · peak 8.
 */
export function computeArcade(p: Pick<CompressionPacket, 'counts' | 'activeDays' | 'peaks'>) {
  const xp = p.counts.entries * 5 + p.counts.checkins * 3 + p.counts.selfCare * 2 +
    p.activeDays * 10 + p.peaks.length * 8
  let level = 0
  for (let i = 0; i < ARCADE_RANKS.length; i++) if (xp >= ARCADE_RANKS[i].xp) level = i
  const next = ARCADE_RANKS[level + 1]
  return { xp, rank: ARCADE_RANKS[level].rank, level: level + 1, nextRankAt: next ? next.xp : null }
}

// ---------------------------------------------------------------------------
// Packet builder
// ---------------------------------------------------------------------------

function inWindow(records: StoryRecord[], horizon: StoryHorizon, now: number) {
  const start = now - HORIZON_MS[horizon]
  return records.filter(r => {
    const t = toTs(r.createdAt)
    return t >= start && t <= now
  })
}

function countNotes(records: StoryRecord[]) {
  return records.filter(r => NOTE_EVENTS.has(r.event) && r.text && !isCommandOnly(r.text)).length
}

/**
 * Adaptive horizon: when no horizon is requested, start at `day` and
 * widen until the window holds ≥ MIN_ENTRIES_FOR_HORIZON notes.
 */
export function resolveHorizon(
  records: StoryRecord[],
  requested: StoryHorizon | null,
  now: number = Date.now()
): { horizon: StoryHorizon; widened: boolean } {
  if (requested) return { horizon: requested, widened: false }
  for (const h of STORY_HORIZONS) {
    if (countNotes(inWindow(records, h, now)) >= MIN_ENTRIES_FOR_HORIZON) {
      return { horizon: h, widened: h !== 'day' }
    }
  }
  return { horizon: 'year', widened: true }
}

export function buildCompressionPacket(
  allRecords: StoryRecord[],
  requested: StoryHorizon | null,
  now: number = Date.now()
): CompressionPacket {
  const { horizon, widened } = resolveHorizon(allRecords, requested, now)
  const windowStart = now - HORIZON_MS[horizon]
  const records = inWindow(allRecords, horizon, now).sort((a, b) => toTs(a.createdAt) - toTs(b.createdAt))

  const notes = records.filter(r => NOTE_EVENTS.has(r.event) && r.text && !isCommandOnly(r.text))
  const checkins = records.filter(r => CHECKIN_EVENTS.has(r.event))
  const selfCareRecs = records.filter(r => SELFCARE_EVENTS.has(r.event))

  // Active days
  const days = new Set(records.map(r => new Date(toTs(r.createdAt)).toISOString().slice(0, 10)))
  const windowDays = Math.round(HORIZON_MS[horizon] / DAY_MS)

  // Moods
  const distribution: Record<string, number> = {}
  const valences: Array<{ t: number; v: number }> = []
  for (const c of checkins) {
    const s = String(c.metadata?.emotionalState || '').toLowerCase()
    if (!s) continue
    distribution[s] = (distribution[s] || 0) + 1
    if (s in MOOD_VALENCE) valences.push({ t: toTs(c.createdAt), v: MOOD_VALENCE[s] })
  }
  // Tie-break: the most recently felt state wins (recency is signal).
  const lastSeen: Record<string, number> = {}
  for (const c of checkins) {
    const s = String(c.metadata?.emotionalState || '').toLowerCase()
    if (s) lastSeen[s] = toTs(c.createdAt)
  }
  const dominant = Object.entries(distribution)
    .sort((a, b) => b[1] - a[1] || lastSeen[b[0]] - lastSeen[a[0]])[0]?.[0] || null
  const valence = valences.length ? +(valences.reduce((s, x) => s + x.v, 0) / valences.length).toFixed(2) : null
  let trend: CompressionPacket['moods']['trend'] = 'unknown'
  if (valences.length >= 4) {
    const half = Math.floor(valences.length / 2)
    const a = valences.slice(0, half).reduce((s, x) => s + x.v, 0) / half
    const b = valences.slice(half).reduce((s, x) => s + x.v, 0) / (valences.length - half)
    trend = b - a > 0.5 ? 'rising' : a - b > 0.5 ? 'falling' : 'flat'
  }

  // Peaks — mood extremes + entry-length spikes (≥ 2× median, ≥ 280 chars)
  const peaks: StoryPeak[] = []
  if (valences.length) {
    const hi = checkins.reduce<StoryRecord | null>((best, c) => {
      const v = MOOD_VALENCE[String(c.metadata?.emotionalState || '').toLowerCase()]
      if (v === undefined) return best
      const bv = best ? MOOD_VALENCE[String(best.metadata?.emotionalState).toLowerCase()] : -Infinity
      return v > bv ? c : best
    }, null)
    const lo = checkins.reduce<StoryRecord | null>((worst, c) => {
      const v = MOOD_VALENCE[String(c.metadata?.emotionalState || '').toLowerCase()]
      if (v === undefined) return worst
      const wv = worst ? MOOD_VALENCE[String(worst.metadata?.emotionalState).toLowerCase()] : Infinity
      return v < wv ? c : worst
    }, null)
    if (hi && MOOD_VALENCE[String(hi.metadata?.emotionalState).toLowerCase()] > 0) {
      peaks.push({ kind: 'high', at: new Date(toTs(hi.createdAt)).toISOString(), source: 'mood',
        label: String(hi.metadata?.emotionalState).toUpperCase(), excerpt: clip(String(hi.metadata?.note || ''), 120) })
    }
    if (lo && MOOD_VALENCE[String(lo.metadata?.emotionalState).toLowerCase()] < 0) {
      peaks.push({ kind: 'low', at: new Date(toTs(lo.createdAt)).toISOString(), source: 'mood',
        label: String(lo.metadata?.emotionalState).toUpperCase(), excerpt: clip(String(lo.metadata?.note || ''), 120) })
    }
  }
  if (notes.length >= 3) {
    const lens = notes.map(n => (n.text || '').length).sort((a, b) => a - b)
    const median = lens[Math.floor(lens.length / 2)]
    const spike = notes.reduce((best, n) => ((n.text || '').length > (best.text || '').length ? n : best), notes[0])
    const len = (spike.text || '').length
    if (len >= 280 && len >= median * 2) {
      peaks.push({ kind: 'high', at: new Date(toTs(spike.createdAt)).toISOString(), source: 'entry',
        label: 'LONGEST ENTRY', excerpt: clip(spike.text || '', 160) })
    }
  }

  // Context
  const cities: string[] = []
  const temps: number[] = []
  const hums: number[] = []
  const tod = { night: 0, morning: 0, afternoon: 0, evening: 0 }
  for (const r of records) {
    const c = r.context || {}
    if (c.city && !cities.includes(c.city)) cities.push(c.city)
    if (typeof c.temperature === 'number') temps.push(c.temperature - 273.15)
    if (typeof c.humidity === 'number') hums.push(c.humidity)
  }
  for (const n of notes) tod[timeBucket(toTs(n.createdAt), n.context?.timeZone)]++
  const dominantTimeOfDay = notes.length
    ? (Object.entries(tod).sort((a, b) => b[1] - a[1])[0][0])
    : null

  // Themes — top non-stopword tokens across notes
  const freq: Record<string, number> = {}
  for (const n of notes) {
    const seen = new Set<string>()
    for (const w of (n.text || '').toLowerCase().match(/[\p{L}][\p{L}'-]{3,}/gu) || []) {
      if (STOPWORDS.has(w) || seen.has(w)) continue
      seen.add(w)
      freq[w] = (freq[w] || 0) + 1
    }
  }
  const themes = Object.entries(freq)
    .filter(([, c]) => c >= 2 || notes.length < 3)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([w]) => w)

  // Excerpts — evenly sampled across the window so the arc is preserved
  const sampleN = Math.min(notes.length, horizon === 'day' ? 5 : 8)
  const excerpts: string[] = []
  for (let i = 0; i < sampleN; i++) {
    const idx = sampleN === 1 ? notes.length - 1 : Math.round((i * (notes.length - 1)) / (sampleN - 1))
    excerpts.push(clip(notes[idx].text || '', horizon === 'day' ? 220 : 160))
  }

  const selfCare = selfCareRecs.slice(-6).map(r => {
    const q = String(r.metadata?.question || '')
    const a = String(r.metadata?.option || r.metadata?.answer || '')
    return q && a ? clip(`${q}: ${a}`, 120) : ''
  }).filter(Boolean)

  const rawChars = records.reduce((s, r) => s + (r.text || '').length, 0)
  const budgetChars = HORIZON_WORD_BUDGET[horizon] * 6
  const counts = { entries: notes.length, checkins: checkins.length, selfCare: selfCareRecs.length, total: records.length }

  const base = { counts, activeDays: days.size, peaks }
  return {
    horizon,
    requestedHorizon: requested || horizon,
    widened,
    windowStart: new Date(windowStart).toISOString(),
    windowEnd: new Date(now).toISOString(),
    counts,
    activeDays: days.size,
    windowDays,
    coverage: +(Math.min(1, days.size / windowDays)).toFixed(2),
    moods: { dominant, distribution, valence, trend },
    peaks,
    context: {
      cities: cities.slice(0, 5),
      tempRangeC: temps.length ? [Math.round(Math.min(...temps)), Math.round(Math.max(...temps))] : null,
      humidityAvg: hums.length ? Math.round(hums.reduce((s, x) => s + x, 0) / hums.length) : null,
      timeOfDay: tod,
      dominantTimeOfDay,
    },
    themes,
    excerpts,
    selfCare,
    rawChars,
    compressionRatio: rawChars > 0 ? Math.max(1, Math.round(rawChars / budgetChars)) : 0,
    arcade: computeArcade(base),
  }
}

// ---------------------------------------------------------------------------
// Renderers
// ---------------------------------------------------------------------------

/** One-line terminal header shown above the story in the Log. */
export function renderStoryHeader(p: CompressionPacket): string {
  const parts = [
    `STORY · ${p.horizon.toUpperCase()}${p.widened ? ' (AUTO)' : ''}`,
    `${p.counts.entries} ENTRIES`,
    `${p.activeDays}/${p.windowDays} DAYS`,
  ]
  if (p.compressionRatio > 1) parts.push(`${p.compressionRatio}:1`)
  parts.push(`${p.arcade.rank} L${p.arcade.level}`)
  return parts.join(' · ')
}

/** Structured block handed to the AI vendor. */
export function renderPacketForPrompt(p: CompressionPacket, currentText = ''): string {
  const moodLine = p.moods.dominant
    ? `${p.moods.dominant.toUpperCase()} dominant · valence ${p.moods.valence ?? '—'} · trend ${p.moods.trend}` +
      ` · ${Object.entries(p.moods.distribution).map(([k, v]) => `${k}×${v}`).join(', ')}`
    : 'NO CHECK-INS'
  const ctx = [
    p.context.cities.length ? `places: ${p.context.cities.join(', ')}` : '',
    p.context.tempRangeC ? `temp ${p.context.tempRangeC[0]}…${p.context.tempRangeC[1]}°C` : '',
    p.context.humidityAvg !== null ? `humidity ~${p.context.humidityAvg}%` : '',
    p.context.dominantTimeOfDay ? `writes mostly in the ${p.context.dominantTimeOfDay}` : '',
  ].filter(Boolean).join(' · ') || 'NO CONTEXT'
  return [
    `HORIZON: ${p.horizon.toUpperCase()} (${p.windowStart.slice(0, 10)} → ${p.windowEnd.slice(0, 10)})`,
    `PRESENCE: ${p.counts.entries} journal entries · ${p.counts.checkins} check-ins · ${p.counts.selfCare} self-care · active ${p.activeDays}/${p.windowDays} days`,
    `MOOD: ${moodLine}`,
    `ENVIRONMENT: ${ctx}`,
    `THEMES: ${p.themes.join(', ') || '—'}`,
    `PEAKS:`,
    ...(p.peaks.length ? p.peaks.map(k => `- ${k.kind.toUpperCase()} ${k.at.slice(0, 10)} ${k.label}${k.excerpt ? `: "${k.excerpt}"` : ''}`) : ['- none detected']),
    `ENTRIES (chronological sample):`,
    ...(p.excerpts.length ? p.excerpts.map(e => `- ${e}`) : ['- (none)']),
    `SELF-CARE:`,
    ...(p.selfCare.length ? p.selfCare.map(s => `- ${s}`) : ['- (none)']),
    currentText ? `CURRENT ENTRY: "${clip(currentText, 300)}"` : '',
  ].filter(Boolean).join('\n')
}

export function buildStoryPrompt(p: CompressionPacket, currentText = ''): string {
  const budget = HORIZON_WORD_BUDGET[p.horizon]
  return `You are the Story Compression module of LOT® — a context-based personal operating system.
The operator typed /story in their Log. Compress their ${p.horizon} into a short narrative they can recognise as their own.

RULES:
- Second person ("You..."). Plain, grounded prose. No title, no lists, no preamble.
- Under ${budget} words.
- Use ONLY the data below. Reference concrete details: places, weather, times, their own words.
- Surface the high and low peaks honestly. Name the low with compassion, the high without hype.
- If presence was thin, say so gently — absence is also data.
- Close with exactly one quiet, forward-looking sentence that is a question the machine will hold for tomorrow.

DATA PACKET:
${renderPacketForPrompt(p, currentText)}`
}

/**
 * Offline story — used when the AI vendor fails. Deterministic, built
 * entirely from the packet, so the loop never breaks.
 */
export function renderOfflineStory(p: CompressionPacket): string {
  const span = p.horizon === 'day' ? 'Today' : `This ${p.horizon}`
  if (p.counts.total === 0) {
    return `${span} holds no records yet. The machine is listening — one line is enough to begin the story.`
  }
  const s: string[] = []
  s.push(`${span} you left ${p.counts.entries} ${p.counts.entries === 1 ? 'entry' : 'entries'} across ${p.activeDays} ${p.activeDays === 1 ? 'day' : 'days'}` +
    (p.context.cities.length ? ` in ${p.context.cities.slice(0, 2).join(' and ')}` : '') +
    (p.context.tempRangeC
      ? p.context.tempRangeC[0] === p.context.tempRangeC[1]
        ? `, ${p.context.tempRangeC[0]}°C outside`
        : `, ${p.context.tempRangeC[0]}–${p.context.tempRangeC[1]}°C outside`
      : '') + '.')
  if (p.context.dominantTimeOfDay) s.push(`You wrote mostly in the ${p.context.dominantTimeOfDay}.`)
  if (p.moods.dominant) {
    s.push(`The prevailing state was ${p.moods.dominant}` +
      (p.moods.trend === 'rising' ? ', lifting toward the end.' : p.moods.trend === 'falling' ? ', heavier toward the end.' : '.'))
  }
  if (p.themes.length) s.push(`What kept returning: ${p.themes.slice(0, 3).join(', ')}.`)
  const hi = p.peaks.find(k => k.kind === 'high')
  const lo = p.peaks.find(k => k.kind === 'low')
  if (hi) s.push(`A high on ${hi.at.slice(0, 10)}: ${hi.label.toLowerCase()}.`)
  if (lo) s.push(`A low on ${lo.at.slice(0, 10)}: ${lo.label.toLowerCase()} — noted, not judged.`)
  s.push('What would you like the next entry to hold?')
  return s.join(' ')
}
