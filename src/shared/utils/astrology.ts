/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Astrology utility functions for Japanese zodiac, moon phase, and Western zodiac
 */

// Japanese zodiac animals (12-year cycle starting from 1900 = Rat)
const JAPANESE_ZODIAC = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'
] as const

// Rokuyo (六曜) - Six-day cycle used in Japanese calendars
const ROKUYO = [
  'Sensho',      // 先勝 - Morning is better
  'Tomobiki',    // 友引 - Good day (avoid funerals)
  'Senpu',       // 先負 - Afternoon is better
  'Butsumetsu',  // 仏滅 - Inauspicious day
  'Taian',       // 大安 - Very auspicious day
  'Shakku',      // 赤口 - Caution needed
] as const

// Western zodiac signs with date ranges
const WESTERN_ZODIAC = [
  { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
  { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
  { sign: 'Pisces', start: [2, 19], end: [3, 20] },
  { sign: 'Aries', start: [3, 21], end: [4, 19] },
  { sign: 'Taurus', start: [4, 20], end: [5, 20] },
  { sign: 'Gemini', start: [5, 21], end: [6, 20] },
  { sign: 'Cancer', start: [6, 21], end: [7, 22] },
  { sign: 'Leo', start: [7, 23], end: [8, 22] },
  { sign: 'Virgo', start: [8, 23], end: [9, 22] },
  { sign: 'Libra', start: [9, 23], end: [10, 22] },
  { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
  { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
] as const

// Non-negative modulo — JS % keeps the dividend's sign.
function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

/**
 * Get Japanese zodiac animal for a given year
 */
export function getJapaneseZodiac(year: number): string {
  // 1900 is year of the Rat (index 0)
  return JAPANESE_ZODIAC[mod(year - 1900, 12)]
}

/**
 * Get hourly Japanese zodiac animal based on time of day
 * Each animal governs a 2-hour period
 */
export function getHourlyZodiac(date: Date): string {
  const hour = date.getHours()

  // Map hours to zodiac animals (2-hour periods)
  if (hour >= 23 || hour < 1) return 'Rat'      // 11 PM - 1 AM
  if (hour >= 1 && hour < 3) return 'Ox'        // 1 AM - 3 AM
  if (hour >= 3 && hour < 5) return 'Tiger'     // 3 AM - 5 AM
  if (hour >= 5 && hour < 7) return 'Rabbit'    // 5 AM - 7 AM
  if (hour >= 7 && hour < 9) return 'Dragon'    // 7 AM - 9 AM
  if (hour >= 9 && hour < 11) return 'Snake'    // 9 AM - 11 AM
  if (hour >= 11 && hour < 13) return 'Horse'   // 11 AM - 1 PM
  if (hour >= 13 && hour < 15) return 'Goat'    // 1 PM - 3 PM
  if (hour >= 15 && hour < 17) return 'Monkey'  // 3 PM - 5 PM
  if (hour >= 17 && hour < 19) return 'Rooster' // 5 PM - 7 PM
  if (hour >= 19 && hour < 21) return 'Dog'     // 7 PM - 9 PM
  if (hour >= 21 && hour < 23) return 'Pig'     // 9 PM - 11 PM

  return 'Rat'
}

/**
 * Get Rokuyo (六曜) - Japanese six-day cycle for determining auspicious days
 * Simplified calculation based on Gregorian calendar
 */
export function getRokuyo(date: Date): string {
  // Known starting point: January 1, 2000 was Sensho (index 0).
  // Count whole *calendar* days using the date's own wall-clock fields
  // (getFullYear/getMonth/getDate), not raw epoch ms against a UTC-midnight
  // anchor. The old epoch subtraction flipped the rokuyo several hours late
  // for every timeZone east of UTC (e.g. Asia/Tokyo saw yesterday's rokuyo
  // until 09:00), and broke for pre-2000 dates (negative modulo).
  const knownDay = Date.UTC(2000, 0, 1)
  const thisDay = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((thisDay - knownDay) / 86400000)

  return ROKUYO[mod(daysDiff, 6)]
}

/**
 * Get Western zodiac sign for a given date
 */
export function getWesternZodiac(date: Date): string {
  const month = date.getMonth() + 1 // 1-12
  const day = date.getDate()

  for (const zodiac of WESTERN_ZODIAC) {
    const [startMonth, startDay] = zodiac.start
    const [endMonth, endDay] = zodiac.end

    // Handle zodiac signs that span across year boundary (Capricorn)
    if (startMonth > endMonth) {
      if (month === startMonth && day >= startDay) return zodiac.sign
      if (month === endMonth && day <= endDay) return zodiac.sign
    } else {
      // Normal case
      if (month === startMonth && day >= startDay) return zodiac.sign
      if (month === endMonth && day <= endDay) return zodiac.sign
      if (month > startMonth && month < endMonth) return zodiac.sign
    }
  }

  return 'Unknown'
}

/**
 * Calculate moon phase for a given date
 * Returns phase name and illumination percentage
 */
export function getMoonPhase(date: Date): { phase: string; illumination: number } {
  // Known new moon: January 6, 2000, 18:14 UTC
  const knownNewMoon = new Date('2000-01-06T18:14:00Z').getTime()
  const secondsInDay = 86400000
  const lunarCycle = 29.53058770576 // days in lunar cycle

  // Calculate days since known new moon
  const daysSinceNewMoon = (date.getTime() - knownNewMoon) / secondsInDay
  const phase = daysSinceNewMoon % lunarCycle

  // Calculate illumination (0-100%)
  const illumination = Math.round(50 * (1 - Math.cos((phase / lunarCycle) * 2 * Math.PI)))

  // Determine phase name
  let phaseName: string
  if (phase < 1.84566) {
    phaseName = 'New Moon'
  } else if (phase < 7.38264) {
    phaseName = 'Waxing Crescent'
  } else if (phase < 8.84566) {
    phaseName = 'First Quarter'
  } else if (phase < 14.76529) {
    phaseName = 'Waxing Gibbous'
  } else if (phase < 16.22892) {
    phaseName = 'Full Moon'
  } else if (phase < 22.14855) {
    phaseName = 'Waning Gibbous'
  } else if (phase < 23.61224) {
    phaseName = 'Last Quarter'
  } else if (phase < 29.53059) {
    phaseName = 'Waning Crescent'
  } else {
    phaseName = 'New Moon'
  }

  return { phase: phaseName, illumination }
}

/**
 * Get moon emoji based on phase
 */
export function getMoonEmoji(phaseName: string): string {
  const emojiMap: Record<string, string> = {
    'New Moon': '🌑',
    'Waxing Crescent': '🌒',
    'First Quarter': '🌓',
    'Waxing Gibbous': '🌔',
    'Full Moon': '🌕',
    'Waning Gibbous': '🌖',
    'Last Quarter': '🌗',
    'Waning Crescent': '🌘',
  }
  return emojiMap[phaseName] || '🌑'
}

// ─────────────────────────────────────────────────────────────────────────
// v2 (2026-12-12) — personalization + synchronization layer.
// Still strictly ambient: everything below derives from the clock, the
// user's saved timeZone, and the user's own Logs — never a natal chart.
// ─────────────────────────────────────────────────────────────────────────

/**
 * Re-express an instant as a Date whose *local* wall-clock fields
 * (getHours/getDate/...) match the given IANA timeZone. Lets every reader in
 * this file stay timeZone-naive while the reading follows the user's saved
 * profile timeZone instead of the device's. Falls back to the input on a
 * missing/invalid timeZone. Isomorphic (Intl only, no dayjs).
 */
export function toWallClockInTimeZone(date: Date, timeZone?: string | null): Date {
  if (!timeZone) return date
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }).formatToParts(date)
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
    const wall = new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
    return isNaN(wall.getTime()) ? date : wall
  } catch {
    return date
  }
}

/** One-line meaning of each rokuyo day, in LOT's plain register. */
export const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Act early',
  Tomobiki: 'Shared plans favored',
  Senpu: 'Ease in, act later',
  Butsumetsu: 'Rest, avoid launches',
  Taian: 'Good day to begin',
  Shakku: 'Midday only, take care',
}

/** Moon phase → broad energy bucket used for cross-widget sync. */
export type MoonBucket = 'new' | 'waxing' | 'full' | 'waning'

export function getMoonBucket(phaseName: string): MoonBucket {
  if (phaseName === 'New Moon') return 'new'
  if (phaseName === 'Full Moon') return 'full'
  if (phaseName.startsWith('Waxing') || phaseName === 'First Quarter') return 'waxing'
  return 'waning'
}

const MOON_GUIDANCE: Record<MoonBucket, string> = {
  new: 'set intentions',
  waxing: 'build',
  full: 'review',
  waning: 'release',
}

/** Is the current zodiac hour a "morning" or "afternoon" rokuyo window? */
function rokuyoWindowNote(rokuyo: string, hour: number): string | null {
  if (rokuyo === 'Sensho') return hour < 12 ? 'window open' : 'window passed'
  if (rokuyo === 'Senpu') return hour >= 12 ? 'window open' : 'window ahead'
  if (rokuyo === 'Shakku') return hour >= 11 && hour < 13 ? 'window open' : null
  return null
}

export interface AstrologyReading {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  moonPhase: string
  moonIllumination: number
  moonBucket: MoonBucket
  moonEmoji: string
  auspicious: boolean
  /** e.g. "Good day to begin · build" */
  guidance: string
  /** e.g. "window open" for time-sensitive rokuyo, else null */
  windowNote: string | null
  /** YYYY-MM-DD in the reading's timeZone — the day key for sync */
  dayKey: string
}

/**
 * Full ambient reading for an instant, in the user's timeZone when given.
 * Single source of truth for the dashboard, the QIE signal, and Logs.
 */
export function getAstrologyReading(now: Date = new Date(), timeZone?: string | null): AstrologyReading {
  const local = toWallClockInTimeZone(now, timeZone)
  const moon = getMoonPhase(now) // moon age is an absolute instant, tz-independent
  const rokuyo = getRokuyo(local)
  const moonBucket = getMoonBucket(moon.phase)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hourlyZodiac: getHourlyZodiac(local),
    westernZodiac: getWesternZodiac(local),
    rokuyo,
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonBucket,
    moonEmoji: getMoonEmoji(moon.phase),
    auspicious: rokuyo === 'Taian',
    guidance: `${ROKUYO_GUIDANCE[rokuyo] ?? rokuyo} · ${MOON_GUIDANCE[moonBucket]}`,
    windowNote: rokuyoWindowNote(rokuyo, local.getHours()),
    dayKey: `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`,
  }
}

/** Minimal shape of a log's astrology context (see LogContext.astro*). */
export interface LogAstroContext {
  astroRokuyo?: string | null
  astroMoonPhase?: string | null
}

export interface LogAstrologyResonance {
  /** Logs that carry an astrology snapshot at all */
  total: number
  /** Logs written under today's rokuyo */
  sameRokuyo: number
  /** Logs written under today's moon bucket (new/waxing/full/waning) */
  sameMoonBucket: number
  /** Moon bucket the user writes most under, or null if too little data */
  peakMoonBucket: MoonBucket | null
  /** Rokuyo the user writes most under, or null if too little data */
  peakRokuyo: string | null
  /** Short human line, or null when there is nothing worth saying */
  summary: string | null
}

const MIN_LOGS_FOR_PEAK = 6

function argmax(counts: Record<string, number>): string | null {
  let best: string | null = null
  let bestN = 0
  let tie = false
  for (const [k, n] of Object.entries(counts)) {
    if (n > bestN) { best = k; bestN = n; tie = false }
    else if (n === bestN && n > 0) tie = true
  }
  return tie ? null : best
}

/**
 * Read the ambient snapshots already stamped onto the user's Logs and relate
 * them to today's reading — the Logs → Astrology half of the sync (the
 * Astrology → Logs half is getLogContext on the server).
 */
export function getLogAstrologyResonance(
  contexts: Array<LogAstroContext | null | undefined>,
  today: Pick<AstrologyReading, 'rokuyo' | 'moonBucket'>
): LogAstrologyResonance {
  const rokuyoCounts: Record<string, number> = {}
  const bucketCounts: Record<string, number> = {}
  let total = 0
  for (const c of contexts) {
    if (!c?.astroRokuyo || !c.astroMoonPhase) continue
    total++
    rokuyoCounts[c.astroRokuyo] = (rokuyoCounts[c.astroRokuyo] ?? 0) + 1
    const b = getMoonBucket(c.astroMoonPhase)
    bucketCounts[b] = (bucketCounts[b] ?? 0) + 1
  }
  const enough = total >= MIN_LOGS_FOR_PEAK
  const peakMoonBucket = enough ? (argmax(bucketCounts) as MoonBucket | null) : null
  const peakRokuyo = enough ? argmax(rokuyoCounts) : null
  const sameRokuyo = rokuyoCounts[today.rokuyo] ?? 0
  const sameMoonBucket = bucketCounts[today.moonBucket] ?? 0

  let summary: string | null = null
  if (enough) {
    if (peakMoonBucket === today.moonBucket) summary = `Your peak ${today.moonBucket} phase`
    else if (peakRokuyo === today.rokuyo) summary = `Your most-logged ${today.rokuyo} day`
    else summary = `${sameMoonBucket} of ${total} logs in ${today.moonBucket} phase`
  } else if (total > 0) {
    summary = `${total} ${total === 1 ? 'log' : 'logs'} with sky context`
  }

  return { total, sameRokuyo, sameMoonBucket, peakMoonBucket, peakRokuyo, summary }
}
