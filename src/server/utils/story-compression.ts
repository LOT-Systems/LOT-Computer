/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Story Compression — pure pre-processor for POST /api/story.
 *
 * Turns a window of raw Log rows (journal notes, mood check-ins,
 * self-care answers, each carrying environment context) into a compact
 * data block the AI vendor can narrate. Everything numeric — peaks,
 * mood shift, active days — is computed HERE, deterministically, so the
 * model narrates facts instead of inventing them.
 *
 *   Log rows ─▶ window filter ─▶ valence series ─▶ peaks / shift
 *            └▶ even sampling of journal notes (with context stamp)
 *
 * No DB, no network, no Date.now() — `now` is injected for testability.
 */

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: StoryPeriod[] = ['day', 'week', 'month', 'year']

export const PERIOD_DAYS: Record<StoryPeriod, number> = {
  day: 1,
  week: 7,
  month: 30,
  year: 365,
}

/** How many journal notes reach the prompt per period (even-sampled). */
export const PERIOD_SAMPLE: Record<StoryPeriod, number> = {
  day: 10,
  week: 14,
  month: 20,
  year: 24,
}

/** Target story length per period (words). */
export const PERIOD_WORDS: Record<StoryPeriod, [number, number]> = {
  day: [80, 150],
  week: [120, 220],
  month: [160, 260],
  year: [200, 320],
}

/** Max DB rows fetched per period — bounds memory on long windows. */
export const PERIOD_ROW_LIMIT: Record<StoryPeriod, number> = {
  day: 300,
  week: 800,
  month: 2000,
  year: 5000,
}

/** Mood valence: -2 (heavy) … +2 (bright). Mirrors shared EmotionalState. */
export const MOOD_VALENCE: Record<string, number> = {
  energized: 2,
  fulfilled: 2,
  grateful: 2,
  excited: 2,
  calm: 1,
  hopeful: 1,
  content: 1,
  peaceful: 1,
  tired: -1,
  restless: -1,
  uncertain: -1,
  anxious: -2,
  exhausted: -2,
  overwhelmed: -2,
}

export const JOURNAL_EVENTS = ['note', 'log_entry', 'journal']
export const SELF_CARE_EVENTS = ['memory_answer', 'self_care_checkin', 'energy_checkin']

export interface StoryLogRow {
  event: string
  text?: string | null
  createdAt: Date | string
  context?: Record<string, any> | null
  metadata?: Record<string, any> | null
}

export interface StoryPeak {
  at: string // YYYY-MM-DD
  mood: string
  score: number
  note: string | null
}

export interface CompressedStory {
  period: StoryPeriod
  since: string
  entries: number
  activeDays: number
  journal: string[]
  moods: string[]
  selfCare: string[]
  high: StoryPeak | null
  low: StoryPeak | null
  shift: { direction: 'RISING' | 'FALLING' | 'STEADY'; delta: number } | null
}

export function normalizePeriod(input: unknown): StoryPeriod {
  return STORY_PERIODS.includes(input as StoryPeriod) ? (input as StoryPeriod) : 'day'
}

export function windowStart(period: StoryPeriod, now: Date): Date {
  return new Date(now.getTime() - PERIOD_DAYS[period] * 24 * 60 * 60 * 1000)
}

function ymd(d: Date | string): string {
  return new Date(d).toISOString().slice(0, 10)
}

/** "12-11 · Berlin 4°C" — compact context stamp. Temperature is Kelvin in DB. */
export function contextStamp(row: StoryLogRow): string {
  const parts: string[] = [ymd(row.createdAt).slice(5)]
  const c = row.context || {}
  const place = c.city ? String(c.city) : ''
  const temp = typeof c.temperature === 'number' ? `${Math.round(c.temperature - 273.15)}°C` : ''
  const env = [place, temp].filter(Boolean).join(' ')
  if (env) parts.push(env)
  return parts.join(' · ')
}

/** Even sampling that always keeps first and last. Input order preserved. */
export function evenSample<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items.slice()
  if (n <= 1) return [items[items.length - 1]]
  const out: T[] = []
  for (let i = 0; i < n; i++) {
    out.push(items[Math.round((i * (items.length - 1)) / (n - 1))])
  }
  return out
}

function moodScore(row: StoryLogRow): { mood: string; score: number } | null {
  const mood = String(row.metadata?.emotionalState || '').toLowerCase()
  if (!(mood in MOOD_VALENCE)) return null
  const intensity = Number(row.metadata?.intensity)
  const weight = Number.isFinite(intensity) && intensity > 0 ? Math.min(intensity, 10) / 5 : 1
  return { mood, score: MOOD_VALENCE[mood] * weight }
}

export function compressStoryWindow(
  rows: StoryLogRow[],
  period: StoryPeriod,
  now: Date
): CompressedStory {
  const since = windowStart(period, now)
  const inWindow = rows
    .filter(r => {
      const t = new Date(r.createdAt).getTime()
      return t >= since.getTime() && t <= now.getTime()
    })
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())

  const journalRows = inWindow.filter(r => JOURNAL_EVENTS.includes(r.event) && (r.text || '').trim())
  const moodRows = inWindow.filter(r => r.event === 'emotional_checkin')
  const careRows = inWindow.filter(r => SELF_CARE_EVENTS.includes(r.event))

  const journal = evenSample(journalRows, PERIOD_SAMPLE[period]).map(
    r => `[${contextStamp(r)}] ${(r.text || '').replace(/\s+/g, ' ').trim().slice(0, 160)}`
  )

  const scored = moodRows
    .map(r => ({ row: r, s: moodScore(r) }))
    .filter((x): x is { row: StoryLogRow; s: { mood: string; score: number } } => !!x.s)

  const toPeak = (x: { row: StoryLogRow; s: { mood: string; score: number } }): StoryPeak => ({
    at: ymd(x.row.createdAt),
    mood: x.s.mood.toUpperCase(),
    score: Math.round(x.s.score * 10) / 10,
    note: x.row.metadata?.note ? String(x.row.metadata.note).slice(0, 120) : null,
  })

  let high: StoryPeak | null = null
  let low: StoryPeak | null = null
  if (scored.length) {
    const hi = scored.reduce((a, b) => (b.s.score > a.s.score ? b : a))
    const lo = scored.reduce((a, b) => (b.s.score < a.s.score ? b : a))
    if (hi.s.score > 0) high = toPeak(hi)
    if (lo.s.score < 0) low = toPeak(lo)
  }

  let shift: CompressedStory['shift'] = null
  if (scored.length >= 4) {
    const mid = Math.floor(scored.length / 2)
    const avg = (xs: typeof scored) => xs.reduce((s, x) => s + x.s.score, 0) / xs.length
    const delta = Math.round((avg(scored.slice(mid)) - avg(scored.slice(0, mid))) * 10) / 10
    shift = {
      direction: delta >= 0.75 ? 'RISING' : delta <= -0.75 ? 'FALLING' : 'STEADY',
      delta,
    }
  }

  const selfCare = evenSample(careRows, 6)
    .map(r => {
      const q = String(r.metadata?.question || '')
      const a = String(r.metadata?.option || r.metadata?.answer || '')
      return q && a ? `${q.slice(0, 80)}: ${a.slice(0, 80)}` : ''
    })
    .filter(Boolean)

  const activeDays = new Set(
    inWindow
      .filter(r => JOURNAL_EVENTS.includes(r.event) || r.event === 'emotional_checkin' || SELF_CARE_EVENTS.includes(r.event))
      .map(r => ymd(r.createdAt))
  ).size

  return {
    period,
    since: since.toISOString(),
    entries: journalRows.length,
    activeDays,
    journal,
    moods: evenSample(scored, 8).map(x => x.s.mood.toUpperCase()),
    selfCare,
    high,
    low,
    shift,
  }
}

export function formatPeak(p: StoryPeak | null): string | null {
  if (!p) return null
  return `${p.at} ${p.mood}${p.note ? ` — "${p.note}"` : ''}`
}

/** COCKPIT-RULE data block injected into the AI prompt. */
export function renderStoryDataBlock(c: CompressedStory, logText: string, stateBlock: string): string {
  const shift = c.shift ? `${c.shift.direction} (${c.shift.delta >= 0 ? '+' : ''}${c.shift.delta})` : 'INSUFFICIENT DATA'
  return [
    `WINDOW: last ${PERIOD_DAYS[c.period]} day(s) — ${c.entries} journal entries, ${c.activeDays} active days`,
    `OPERATOR LOG ENTRY (current): "${logText || '(no text)'}"`,
    stateBlock || 'STATE: unknown',
    `MOOD SEQUENCE: ${c.moods.join(' → ') || 'NO DATA'}`,
    `HIGH PEAK: ${formatPeak(c.high) || 'none recorded'}`,
    `LOW PEAK: ${formatPeak(c.low) || 'none recorded'}`,
    `MOOD SHIFT: ${shift}`,
    '',
    'JOURNAL (chronological, [date · place temp]):',
    ...(c.journal.length ? c.journal.map(j => `- ${j}`) : ['- (none)']),
    '',
    'SELF-CARE:',
    ...(c.selfCare.length ? c.selfCare.map(s => `- ${s}`) : ['- (none)']),
  ].join('\n')
}

export function buildStorySystemPrompt(period: StoryPeriod): string {
  const [minW, maxW] = PERIOD_WORDS[period]
  const scope = period === 'day' ? 'today' : `the last ${PERIOD_DAYS[period]} days`
  return `You are the Story module of LOT Systems — a personal operating system that compresses the operator's own records into a short narrative.

The operator invoked /story${period === 'day' ? '' : ' ' + period}. Compress ${scope} into ${minW}-${maxW} words.

RULES:
- Second person ("You...").
- Use ONLY the data below. Never invent events, people, or places.
- Name the HIGH and LOW peaks if present — they are the spine of the story.
- If MOOD SHIFT is RISING or FALLING, let the arc follow it.
- Reference place or weather only when it appears in the journal stamps.
- Gaps or struggle: acknowledge with compassion, no diagnosis, no advice lists.
- End with one quiet forward-looking sentence. No pep talk.
- Return ONLY the story. No title, no preamble, no commentary.`
}
