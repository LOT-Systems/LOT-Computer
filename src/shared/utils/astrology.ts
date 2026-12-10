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

const DAY_MS = 1000 * 60 * 60 * 24

/** Always-positive modulo — JS `%` keeps the sign of the dividend. */
function mod(n: number, m: number): number {
  return ((n % m) + m) % m
}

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

/**
 * Get Japanese zodiac animal for a given year
 */
export function getJapaneseZodiac(year: number): string {
  // 1900 is year of the Rat (index 0)
  const index = mod(year - 1900, 12)
  return JAPANESE_ZODIAC[index]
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
  // Count whole *calendar* days from the date's own local Y/M/D (2026-12-10
  // fix). The previous version diffed raw timestamps against UTC midnight,
  // so in negative-offset timeZones (the Americas) evenings already rolled
  // over to the next rokuyo, and dates before 2000 produced a negative
  // index -> undefined.
  const knownDayNumber = Date.UTC(2000, 0, 1) / DAY_MS
  const dayNumber = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS
  const daysDiff = Math.round(dayNumber - knownDayNumber)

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
  const phase = mod(daysSinceNewMoon, lunarCycle)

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
// v2 (2026-12-10) — timeZone personalization, rokuyo guidance, full
// reading object, and Logs resonance. Still strictly ambient: nothing here
// reads birth data. "Personal" means *your* timeZone and *your* logs.
// ─────────────────────────────────────────────────────────────────────────

/**
 * Re-express an instant as a Date whose local getters (getHours, getDate…)
 * return the wall-clock time in `timeZone`. Uses Intl only, so it works on
 * both client (no dayjs tz plugin) and server. Falls back to the input date
 * for a missing or invalid timeZone.
 */
export function toZonedWallClock(date: Date, timeZone?: string | null): Date {
  if (!timeZone) return date
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    }).formatToParts(date)
    const get = (type: string) => Number(parts.find(p => p.type === type)?.value ?? 0)
    return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  } catch {
    return date
  }
}

/** Traditional day guidance for each rokuyo, phrased in the LOT register. */
export const ROKUYO_GUIDANCE: Record<string, { hint: string; window: 'morning' | 'afternoon' | 'all-day' | 'midday' | 'rest' }> = {
  Sensho:     { hint: 'Act early', window: 'morning' },
  Tomobiki:   { hint: 'Share with others', window: 'all-day' },
  Senpu:      { hint: 'Act after noon', window: 'afternoon' },
  Butsumetsu: { hint: 'Rest and close loops', window: 'rest' },
  Taian:      { hint: 'Begin something', window: 'all-day' },
  Shakku:     { hint: 'Act at midday', window: 'midday' },
}

export function getRokuyoGuidance(rokuyo: string): string {
  return ROKUYO_GUIDANCE[rokuyo]?.hint ?? ''
}

/**
 * Is the current hour inside this rokuyo's favourable window?
 * Sensho → before 12, Senpu → from 12, Shakku → 11–13 only.
 */
export function isRokuyoWindowOpen(rokuyo: string, date: Date): boolean {
  const h = date.getHours()
  switch (ROKUYO_GUIDANCE[rokuyo]?.window) {
    case 'morning': return h < 12
    case 'afternoon': return h >= 12
    case 'midday': return h >= 11 && h < 13
    case 'rest': return false
    default: return true
  }
}

export interface AstrologyReading {
  hourlyZodiac: string
  westernZodiac: string
  moonPhase: string
  moonIllumination: number
  moonEmoji: string
  rokuyo: string
  guidance: string
  windowOpen: boolean
  timeZone: string | null
  dateKey: string // YYYY-MM-DD in the reading's timeZone
}

/** Single entry point: the full ambient reading for an instant + timeZone. */
export function getAstrologyReading(date: Date, timeZone?: string | null): AstrologyReading {
  const local = toZonedWallClock(date, timeZone)
  // Moon phase is a property of the instant, not of the wall clock.
  const moon = getMoonPhase(date)
  const rokuyo = getRokuyo(local)
  const pad = (n: number) => String(n).padStart(2, '0')
  return {
    hourlyZodiac: getHourlyZodiac(local),
    westernZodiac: getWesternZodiac(local),
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    moonEmoji: getMoonEmoji(moon.phase),
    rokuyo,
    guidance: getRokuyoGuidance(rokuyo),
    windowOpen: isRokuyoWindowOpen(rokuyo, local),
    timeZone: timeZone ?? null,
    dateKey: `${local.getFullYear()}-${pad(local.getMonth() + 1)}-${pad(local.getDate())}`,
  }
}

/** Minimal shape of a log entry this module needs — avoids a types import. */
interface AstroLogLike {
  context?: { astroMoonPhase?: string | null; astroRokuyo?: string | null } | null
}

export interface AstrologyResonance {
  /** Logs that carry an ambient snapshot at all (created after 2026-07-27). */
  stampedCount: number
  /** Logs written under the same moon phase as now. */
  samePhaseCount: number
  /** Logs written under the same rokuyo as today. */
  sameRokuyoCount: number
  /** The moon phase the user has written under most often (null if < 3 stamped). */
  peakPhase: string | null
  /** The rokuyo the user has written under most often (null if < 3 stamped). */
  peakRokuyo: string | null
  /** True when today's moon phase is the user's personal peak. */
  inPeakPhase: boolean
}

/**
 * Personal resonance from the user's own Logs: which ambient conditions
 * they actually write under. This is the personalization layer — derived
 * from behaviour, never from birth data.
 */
export function getAstrologyResonance(logs: AstroLogLike[], reading: Pick<AstrologyReading, 'moonPhase' | 'rokuyo'>): AstrologyResonance {
  const phaseCounts: Record<string, number> = {}
  const rokuyoCounts: Record<string, number> = {}
  let stampedCount = 0
  for (const log of logs) {
    const phase = log.context?.astroMoonPhase
    const rokuyo = log.context?.astroRokuyo
    if (!phase && !rokuyo) continue
    stampedCount++
    if (phase) phaseCounts[phase] = (phaseCounts[phase] ?? 0) + 1
    if (rokuyo) rokuyoCounts[rokuyo] = (rokuyoCounts[rokuyo] ?? 0) + 1
  }
  const peak = (counts: Record<string, number>) => {
    if (stampedCount < 3) return null
    let best: string | null = null
    for (const [k, v] of Object.entries(counts)) if (best === null || v > counts[best]) best = k
    return best
  }
  const peakPhase = peak(phaseCounts)
  return {
    stampedCount,
    samePhaseCount: phaseCounts[reading.moonPhase] ?? 0,
    sameRokuyoCount: rokuyoCounts[reading.rokuyo] ?? 0,
    peakPhase,
    peakRokuyo: peak(rokuyoCounts),
    inPeakPhase: peakPhase !== null && peakPhase === reading.moonPhase,
  }
}
