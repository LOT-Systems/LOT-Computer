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

/**
 * Get Japanese zodiac animal for a given year
 */
export function getJapaneseZodiac(year: number): string {
  // 1900 is year of the Rat (index 0)
  const index = (year - 1900) % 12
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
  // Count whole *calendar* days from the date's own wall-clock fields
  // (2026-11-29 fix): the previous getTime() diff against a UTC-midnight
  // anchor rolled the rokuyo over at UTC midnight instead of local
  // midnight, so users west/east of UTC saw the wrong day for part of it.
  const anchor = Date.UTC(2000, 0, 1)
  const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const daysDiff = Math.round((day - anchor) / 86400000)
  const rokuyoIndex = ((daysDiff % 6) + 6) % 6
  return ROKUYO[rokuyoIndex]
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

// ─── Ambient reading v2 (2026-11-29) ─────────────────────────────────────
// One isomorphic entry point shared by the dashboard (System.tsx) and the
// Logs snapshot (server/utils/logs.ts), so both always agree on what the
// "ambient conditions" were. Still ambient-only — no natal chart.

/** Short guidance for each rokuyo day, from the traditional meanings. */
export const ROKUYO_GUIDANCE: Record<string, string> = {
  Sensho: 'Morning favored',
  Tomobiki: 'Shared plans favored',
  Senpu: 'Afternoon favored',
  Butsumetsu: 'Rest, go gently',
  Taian: 'Auspicious all day',
  Shakku: 'Midday only, take care',
}

/** Animals of the 2-hour zodiac clock, in order starting at 23:00 (Rat). */
const HOURLY_ZODIAC_ORDER = [
  'Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake',
  'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig',
] as const

/**
 * Rebuild a Date whose *local* getters (getHours/getDate/...) return the
 * wall-clock time in `timeZone`. Uses Intl only, so it runs on both client
 * and server with no dayjs plugin. Falls back to the input date when the
 * timeZone is missing or invalid.
 */
export function toZonedWallClock(date: Date, timeZone?: string | null): Date {
  if (!timeZone) return date
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
    }).formatToParts(date)
    const get = (t: string) => Number(parts.find(p => p.type === t)?.value)
    return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'))
  } catch {
    return date
  }
}

export type AmbientReading = {
  hourlyZodiac: string
  westernZodiac: string
  rokuyo: string
  rokuyoGuidance: string
  auspicious: boolean
  moonPhase: string
  moonIllumination: number
  /** Next 2-hour zodiac animal and the wall-clock hour (0–23) it begins */
  nextHourlyZodiac: string
  nextHourlyZodiacAt: number
  /** IANA timeZone the calendar fields were read in, or null = device-local */
  timeZone: string | null
}

/**
 * Full ambient reading for an instant, read in the user's saved timeZone.
 * Calendar-bound fields (zodiac hour, sign, rokuyo) use the zoned wall
 * clock; the moon is a global phenomenon, so it uses the true instant.
 */
export function getAmbientReading(date: Date = new Date(), timeZone?: string | null): AmbientReading {
  const local = toZonedWallClock(date, timeZone)
  const hourlyZodiac = getHourlyZodiac(local)
  const idx = HOURLY_ZODIAC_ORDER.indexOf(hourlyZodiac as typeof HOURLY_ZODIAC_ORDER[number])
  const nextIdx = (idx + 1) % 12
  const rokuyo = getRokuyo(local)
  const moon = getMoonPhase(date)
  return {
    hourlyZodiac,
    westernZodiac: getWesternZodiac(local),
    rokuyo,
    rokuyoGuidance: ROKUYO_GUIDANCE[rokuyo] || '',
    auspicious: rokuyo === 'Taian',
    moonPhase: moon.phase,
    moonIllumination: moon.illumination,
    nextHourlyZodiac: HOURLY_ZODIAC_ORDER[nextIdx],
    nextHourlyZodiacAt: (23 + nextIdx * 2) % 24,
    // toZonedWallClock returns the input itself only on missing/invalid zones
    timeZone: timeZone && local !== date ? timeZone : null,
  }
}

/** Log events written by the user themself (not system noise). */
const RESONANCE_EVENTS = new Set(['note', 'answer', 'emotional_checkin'])

export type AstroResonance = {
  /** User-authored logs that carry an ambient astrology snapshot */
  tagged: number
  /** Of those, how many were written under the current moon phase / rokuyo */
  samePhase: number
  sameRokuyo: number
  /** The moon phase / rokuyo the user has logged under most often */
  topPhase: string | null
  topRokuyo: string | null
  /** True when today's moon phase is the user's most-logged phase */
  inPersonalPhase: boolean
}

type LogLike = { event: string; context?: Record<string, any> | null }

/**
 * Personalization from Logs: every log since 2026-07-27 snapshots the
 * ambient reading into `context.astro*`. Tallying them shows under which
 * moon phases / rokuyo days this user actually writes — a behavioral,
 * opt-out-free, ambient form of personalization (no birth data needed).
 */
export function computeAstroResonance(logs: LogLike[], reading: Pick<AmbientReading, 'moonPhase' | 'rokuyo'>): AstroResonance {
  const phaseCounts: Record<string, number> = {}
  const rokuyoCounts: Record<string, number> = {}
  let tagged = 0
  for (const log of logs) {
    if (!RESONANCE_EVENTS.has(log.event)) continue
    const phase = log.context?.astroMoonPhase
    const rokuyo = log.context?.astroRokuyo
    if (!phase && !rokuyo) continue
    tagged++
    if (phase) phaseCounts[phase] = (phaseCounts[phase] || 0) + 1
    if (rokuyo) rokuyoCounts[rokuyo] = (rokuyoCounts[rokuyo] || 0) + 1
  }
  const top = (m: Record<string, number>) => {
    let best: string | null = null
    for (const k of Object.keys(m)) if (best === null || m[k] > m[best]) best = k
    return best
  }
  const topPhase = top(phaseCounts)
  return {
    tagged,
    samePhase: phaseCounts[reading.moonPhase] || 0,
    sameRokuyo: rokuyoCounts[reading.rokuyo] || 0,
    topPhase,
    topRokuyo: top(rokuyoCounts),
    inPersonalPhase: topPhase !== null && topPhase === reading.moonPhase,
  }
}
