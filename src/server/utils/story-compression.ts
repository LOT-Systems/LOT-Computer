/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Story compression — the LOT-side half of /story.
 *
 * LOT user data -> compressStory() -> AI vendor -> stored `generated_story`.
 *
 * Everything here is pure: rows in, digest out. No database, no network, no
 * clock (callers pass `now`). The vendor only ever sees the digest, and when no
 * vendor answers composeLocalStory() writes the story from the same digest.
 *
 * Reference: docs/technical/LOG-ENTRY-SYSTEM.md
 */

import dayjs from '#server/utils/dayjs'
import { toCelsius } from '#shared/utils'
import type { Log } from '#shared/types'

export type StoryPeriod = 'day' | 'week' | 'month' | 'year'

export const STORY_PERIODS: Record<StoryPeriod, { days: number; label: string }> = {
  day: { days: 1, label: 'day' },
  week: { days: 7, label: 'week' },
  month: { days: 30, label: 'month' },
  year: { days: 365, label: 'year' },
}

export const isStoryPeriod = (x: unknown): x is StoryPeriod =>
  typeof x === 'string' && Object.prototype.hasOwnProperty.call(STORY_PERIODS, x)

/** Events the operator personally produced. Background-job output is excluded. */
export const STORY_SOURCE_EVENTS = [
  'note',
  'answer',
  'emotional_checkin',
  'self_care_complete',
  'self_care_completed',
  'plan_set',
  'intention',
]

/** Upper bound on rows read for one story. */
export const STORY_MAX_ROWS = 2000

type StoryLog = Pick<Log, 'event' | 'text' | 'metadata' | 'context' | 'createdAt'>

// Signed weight per check-in state. Covers every EmotionalState in shared/types.
const MOOD_VALENCE: Record<string, number> = {
  energized: 2, excited: 2, fulfilled: 2, grateful: 2,
  hopeful: 1, calm: 1, content: 1, peaceful: 1,
  uncertain: -1, restless: -1, tired: -1,
  anxious: -2, exhausted: -2, overwhelmed: -2,
}

const COMMAND_RE =
  /(^|\s)\/(?:story(?:[ \t]+(?:today|day|week|month|year)\b)?|system|commands|synth|keyboard|scan|ai|silent|quiet|breathe|breath|fast|radio|night|prayer|candle|freeze|pause|qos|os-report|assembly|assemble|phys|cohort-report|sil|silence-check|qi|how)(?![a-z0-9_-])/gi

/** Filler that earlier builds wrote into the note when the engine was down. */
const LEGACY_FILLER =
  'The system holds your data quietly. When the engine returns, your story will be here.'

/**
 * What the operator wrote, without what the machine wrote.
 * Earlier builds appended generated stories and scripture to the note itself.
 * Those exact texts are removed so a story is never compressed from a story.
 */
export function operatorText(text: string | null | undefined, machineTexts: string[] = []): string {
  let out = text || ''
  for (const machine of [LEGACY_FILLER, ...machineTexts]) {
    if (machine && machine.length >= 12) out = out.split(machine).join('')
  }
  return out
    .replace(COMMAND_RE, '$1')
    .replace(/📖|🕯️|🕯/gu, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

const countWords = (s: string) => s.split(/\s+/).filter(Boolean).length

const clip = (s: string, max: number) => {
  const flat = s.replace(/\s+/g, ' ').trim()
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`
}

export interface StoryMoment {
  kind: 'journal' | 'memory' | 'mood' | 'care' | 'plan' | 'intention'
  at: Date
  /** Local calendar day, YYYY-MM-DD */
  day: string
  text: string
  words: number
  mood: string | null
  /** -2..2, only for mood */
  valence: number | null
  /** "12°C, light rain, Lisbon, Full Moon" — whatever was captured at the time */
  scene: string
}

export interface StoryPeak {
  day: string
  mood: string
  scene: string
  note: string
}

export interface SignalShift {
  kind: 'mood-drop' | 'mood-rise' | 'journal-spike' | 'journal-silence'
  /** Plain statement of the measured change */
  evidence: string
  /** The one question LOT asks back */
  question: string
}

export interface StoryDigest {
  period: StoryPeriod
  from: string
  to: string
  moments: StoryMoment[]
  counts: { entries: number; words: number; answers: number; checkins: number; care: number; intentions: number }
  activeDays: number
  dominantMood: string | null
  high: StoryPeak | null
  low: StoryPeak | null
}

function resolveZone(timeZone?: string | null): string {
  if (!timeZone) return 'UTC'
  try {
    new Intl.DateTimeFormat('en-US', { timeZone })
    return timeZone
  } catch {
    return 'UTC'
  }
}

function sceneOf(context: Record<string, any> | null | undefined): string {
  const c = context || {}
  return [
    typeof c.temperature === 'number' && c.temperature > 0
      ? `${Math.round(toCelsius(c.temperature))}°C`
      : '',
    c.weatherDescription,
    c.city,
    c.astroMoonPhase,
  ]
    .filter(Boolean)
    .join(', ')
}

function toMoment(log: StoryLog, zone: string, machineTexts: string[]): StoryMoment | null {
  const meta = log.metadata || {}
  const base = {
    at: new Date(log.createdAt),
    day: dayjs(log.createdAt).tz(zone).format('YYYY-MM-DD'),
    scene: sceneOf(log.context),
    mood: null as string | null,
    valence: null as number | null,
  }
  const make = (kind: StoryMoment['kind'], text: string, extra: Partial<StoryMoment> = {}) =>
    text ? { ...base, kind, text, words: countWords(text), ...extra } : null

  switch (log.event) {
    case 'note':
      return make('journal', operatorText(log.text, machineTexts))
    case 'answer':
      return meta.question && meta.answer
        ? make('memory', `${meta.question} — ${meta.answer}`)
        : null
    case 'emotional_checkin': {
      const mood = String(meta.emotionalState || '').toLowerCase()
      if (!mood) return null
      return make('mood', meta.note ? `${mood}: ${meta.note}` : mood, {
        mood,
        valence: MOOD_VALENCE[mood] ?? 0,
      })
    }
    case 'self_care_complete':
    case 'self_care_completed':
      return make('care', String(meta.action || meta.practice || 'self-care completed'))
    case 'plan_set':
      return make('plan', [meta.intent, meta.today, meta.how].filter(Boolean).join(' / '))
    case 'intention':
      return make('intention', String(meta.intention || log.text || ''))
    default:
      return null
  }
}

/** Oldest first. Rows that hold nothing the operator produced are dropped. */
export function toMoments(
  logs: StoryLog[],
  timeZone?: string | null,
  machineTexts: string[] = []
): StoryMoment[] {
  const zone = resolveZone(timeZone)
  return logs
    .map((l) => toMoment(l, zone, machineTexts))
    .filter((m): m is StoryMoment => m !== null)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
}

/** Strongest check-in on one side of zero. Latest wins a tie. */
function findPeak(moments: StoryMoment[], sign: 1 | -1): StoryPeak | null {
  let best: StoryMoment | null = null
  for (const m of moments) {
    if (m.valence === null || m.valence * sign <= 0) continue
    if (!best || m.valence * sign >= (best.valence as number) * sign) best = m
  }
  if (!best || !best.mood) return null
  const peak = best
  // The longest journal entry of the same day says what the mood alone cannot.
  const sameDay = moments
    .filter((m) => m.kind === 'journal' && m.day === peak.day)
    .sort((a, b) => b.words - a.words)[0]
  const own = peak.text === peak.mood ? '' : peak.text.slice(peak.mood!.length + 2)
  return {
    day: peak.day,
    mood: peak.mood!,
    scene: peak.scene,
    note: clip(own || sameDay?.text || '', 160),
  }
}

export function compressStory(
  logs: StoryLog[],
  opts: { period: StoryPeriod; now: Date; timeZone?: string | null; machineTexts?: string[] }
): StoryDigest {
  const zone = resolveZone(opts.timeZone)
  const since = dayjs(opts.now).subtract(STORY_PERIODS[opts.period].days, 'day')
  const moments = toMoments(logs, zone, opts.machineTexts).filter(
    (m) => m.at.getTime() >= since.valueOf() && m.at.getTime() <= opts.now.getTime()
  )
  const of = (kind: StoryMoment['kind']) => moments.filter((m) => m.kind === kind)

  const moodCounts = new Map<string, number>()
  for (const m of of('mood')) moodCounts.set(m.mood!, (moodCounts.get(m.mood!) || 0) + 1)
  const dominantMood = [...moodCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null

  return {
    period: opts.period,
    from: since.tz(zone).format('YYYY-MM-DD'),
    to: dayjs(opts.now).tz(zone).format('YYYY-MM-DD'),
    moments,
    counts: {
      entries: of('journal').length,
      words: of('journal').reduce((sum, m) => sum + m.words, 0),
      answers: of('memory').length,
      checkins: of('mood').length,
      care: of('care').length,
      intentions: of('intention').length + of('plan').length,
    },
    activeDays: new Set(moments.map((m) => m.day)).size,
    dominantMood,
    high: findPeak(moments, 1),
    low: findPeak(moments, -1),
  }
}

/** Evenly spaced pick that always keeps the first and last item. */
export function sampleEvenly<T>(items: T[], max: number): T[] {
  if (items.length <= max) return items
  if (max <= 1) return items.slice(-max)
  const step = (items.length - 1) / (max - 1)
  return Array.from({ length: max }, (_, i) => items[Math.round(i * step)])
}

const dayLabel = (day: string) => dayjs.utc(day).format('ddd D MMM')

/** The digest as the vendor sees it. Bounded, whatever the period holds. */
export function renderDigest(d: StoryDigest): string {
  const lines = (kind: StoryMoment['kind'], max: number, width: number) =>
    sampleEvenly(d.moments.filter((m) => m.kind === kind), max)
      .map((m) => `- [${dayLabel(m.day)}${m.scene ? ` | ${m.scene}` : ''}] ${clip(m.text, width)}`)
      .join('\n') || '- (none)'
  const peak = (p: StoryPeak | null) =>
    p
      ? `${dayLabel(p.day)}, ${p.mood}${p.scene ? ` (${p.scene})` : ''}${p.note ? ` — "${p.note}"` : ''}`
      : '(none recorded)'

  return [
    `PERIOD: ${d.period} (${d.from} to ${d.to}), ${d.activeDays} active day(s)`,
    `DOMINANT MOOD: ${d.dominantMood || '(none recorded)'}`,
    `HIGH PEAK: ${peak(d.high)}`,
    `LOW PEAK: ${peak(d.low)}`,
    '',
    `JOURNAL (${d.counts.entries} entries, ${d.counts.words} words):`,
    lines('journal', 14, 240),
    '',
    'MOOD CHECK-INS:',
    lines('mood', 10, 120),
    '',
    'MEMORY ANSWERS:',
    lines('memory', 8, 160),
    '',
    'SELF-CARE:',
    lines('care', 6, 80),
    '',
    'PLANS AND INTENTIONS:',
    lines('plan', 4, 120),
    lines('intention', 4, 120),
  ].join('\n')
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Story without a vendor: only facts from the digest, in the operator's words. */
export function composeLocalStory(d: StoryDigest): string {
  const did = [
    d.counts.entries && `wrote ${plural(d.counts.entries, 'entry', 'entries')}`,
    d.counts.checkins && `checked in ${plural(d.counts.checkins, 'time')}`,
    d.counts.answers && `answered ${plural(d.counts.answers, 'question')}`,
    d.counts.care && `completed ${plural(d.counts.care, 'self-care moment')}`,
    d.counts.intentions && `set ${plural(d.counts.intentions, 'intention')}`,
  ].filter(Boolean) as string[]
  const list = did.length > 1 ? `${did.slice(0, -1).join(', ')} and ${did[did.length - 1]}` : did[0]

  const first = [`This ${STORY_PERIODS[d.period].label} you ${list}.`]
  if (d.dominantMood) first.push(`The state you named most was ${d.dominantMood}.`)

  const second: string[] = []
  const tell = (label: string, p: StoryPeak) =>
    `The ${label} point was ${dayLabel(p.day)}: ${p.mood}${p.scene ? `, ${p.scene}` : ''}.${
      p.note ? ` You wrote: "${p.note}"` : ''
    }`
  if (d.high) second.push(tell('high', d.high))
  if (d.low) second.push(tell('low', d.low))
  if (!second.length) {
    const latest = [...d.moments].reverse().find((m) => m.kind === 'journal')
    if (latest) second.push(`Most recently, you wrote: "${clip(latest.text, 200)}"`)
  }
  return [first.join(' '), second.join(' ')].filter(Boolean).join('\n\n')
}

// ─── Signal shift ───────────────────────────────────────────────────────────

const RECENT_DAYS = 3
/** Rows a caller should load for detectShift(). */
export const SHIFT_WINDOW_DAYS = 21

/**
 * Compares the last 3 days with the operator's own previous 18.
 * Returns at most one shift. Thresholds need enough data on both sides, so a
 * new operator gets null rather than a guess. This describes what was logged;
 * it is not a health assessment.
 */
export function detectShift(moments: StoryMoment[], now: Date): SignalShift | null {
  const age = (m: StoryMoment) => (now.getTime() - m.at.getTime()) / 86_400_000
  const windowed = moments.filter((m) => age(m) >= 0 && age(m) < SHIFT_WINDOW_DAYS)
  const recent = windowed.filter((m) => age(m) < RECENT_DAYS)
  const before = windowed.filter((m) => age(m) >= RECENT_DAYS)
  const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length

  const moodsNow = recent.filter((m) => m.valence !== null)
  const moodsBefore = before.filter((m) => m.valence !== null)
  if (moodsNow.length >= 2 && moodsBefore.length >= 4) {
    const delta = mean(moodsNow.map((m) => m.valence!)) - mean(moodsBefore.map((m) => m.valence!))
    if (Math.abs(delta) >= 1.5) {
      const mood = moodsNow[moodsNow.length - 1].mood
      return delta < 0
        ? {
            kind: 'mood-drop',
            evidence: `Check-ins of the last ${RECENT_DAYS} days are heavier than the weeks before. Latest: ${mood}.`,
            question: `Your last few check-ins are heavier than usual, most recently ${mood}. What changed?`,
          }
        : {
            kind: 'mood-rise',
            evidence: `Check-ins of the last ${RECENT_DAYS} days are lighter than the weeks before. Latest: ${mood}.`,
            question: `Your last few check-ins are lighter than usual, most recently ${mood}. What helped?`,
          }
    }
  }

  const notesNow = recent.filter((m) => m.kind === 'journal')
  const notesBefore = before.filter((m) => m.kind === 'journal')
  const daysBefore = new Set(notesBefore.map((m) => m.day)).size
  if (daysBefore >= 4) {
    const wordsPerDay = notesBefore.reduce((s, m) => s + m.words, 0) / daysBefore
    const byDay = new Map<string, number>()
    for (const m of notesNow) byDay.set(m.day, (byDay.get(m.day) || 0) + m.words)
    const [day, words] = [...byDay.entries()].sort((a, b) => b[1] - a[1])[0] || ['', 0]
    if (words >= 80 && words >= wordsPerDay * 2.5) {
      return {
        kind: 'journal-spike',
        evidence: `${words} words on ${dayLabel(day)} against a usual ${Math.round(wordsPerDay)} per writing day.`,
        question: `You wrote far more than usual on ${dayLabel(day)}. What needed the space?`,
      }
    }
    // Silence only counts for someone who was writing most days.
    if (!notesNow.length && daysBefore >= 9) {
      return {
        kind: 'journal-silence',
        evidence: `No journal entry for ${RECENT_DAYS} days after writing on ${daysBefore} of the ${SHIFT_WINDOW_DAYS - RECENT_DAYS} days before.`,
        question: 'Your journal has been quiet for a few days. What have the days been like?',
      }
    }
  }
  return null
}

/** Appended to the Memory Engine prompt so the machine asks first. */
export function renderShiftForPrompt(shift: SignalShift | null): string {
  if (!shift) return ''
  return `

**RECENT SIGNAL SHIFT (measured by LOT, not stated by the user):**
${shift.evidence}
If it fits the task above, let your question gently open this topic. Do not diagnose, label, or alarm. Do not quote numbers. Always include one option that lets the user pass.`
}
